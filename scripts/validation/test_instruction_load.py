"""Exercise the measurement CLI with real files, without loading any model."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[2]
CLI = Path(__file__).with_name("instruction_load.py")


class LoadTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)

    def run_cli(self, *args, error=None):
        result = subprocess.run([sys.executable, CLI, *args], capture_output=True, text=True)
        if error:
            self.assertEqual(result.returncode, 2, result)
            self.assertIn(error, result.stderr)
            self.assertEqual(result.stdout, "")
            return
        self.assertEqual(result.returncode, 0, result.stderr)
        return json.loads(result.stdout)

    def test_moved_and_repeated(self):
        main = self.root / "AGENTS.md"
        extra = self.root / "rules.md"
        main.write_text("甲乙", encoding="utf8")
        args = ["--root", self.root, "--through", "lite"]
        before = self.run_cli(*args)
        main.write_text("甲", encoding="utf8")
        extra.write_text("乙", encoding="utf8")
        after = self.run_cli(*args, "--read", "startup=rules.md", "--read", "lite=rules.md")
        self.assertEqual(before["phases"]["startup"]["bytes"], 6)
        self.assertEqual(after["phases"]["startup"]["bytes"], 6)
        self.assertEqual(after["phases"]["lite"]["unique_bytes"], 6)
        self.assertEqual(after["phases"]["lite"]["bytes"], 9)
        self.assertEqual(after["phases"]["lite"]["chars"], 3)
        self.assertEqual(after["phases"]["lite"]["reads"], 3)

    def test_consumer_and_reference(self):
        subprocess.run([sys.executable, ROOT / "scripts/install_to_repo.py", self.root,
                        "--target", "codex"], check=True, capture_output=True)
        consumer = self.run_cli("--consumer", self.root, "--through", "startup")
        self.assertEqual(consumer["phases"]["startup"]["bytes"], 1672)
        baseline = self.run_cli("--baseline")
        self.assertEqual(baseline["files"]["AGENTS.md"]["chars"], 21320)
        self.assertEqual(baseline["upstream_chars"], 11321)
        self.assertEqual(baseline["overlay_chars"], 2421)
        self.assertEqual(baseline["phases"]["startup"]["bytes"], 21360)
        self.assertEqual(self.run_cli("--baseline", "--installed")["phases"]["startup"]["bytes"], 1672)
        self.run_cli("--expect", "0"*64, error="digest mismatch")
        self.run_cli("--root", self.root, "--read", "startup=lost.md", error="lost.md")

    def test_paths_and_tiers(self):
        high = self.run_cli("--tier", "high")
        standard = self.run_cli()
        conditional = self.run_cli("--conditional")
        self.assertEqual(high["phases"]["lite"], standard["phases"]["lite"])
        guidance = "plugins/keel/skills/tdd-or-test-first/guidance.md"
        self.assertNotIn(guidance, high["files"])
        self.assertEqual(standard["phases"]["full"]["bytes"] - high["phases"]["full"]["bytes"],
                         (ROOT / guidance).stat().st_size)
        self.assertGreater(conditional["phases"]["review"]["bytes"],
                           standard["phases"]["review"]["bytes"])
        self.assertEqual(conditional["phases"]["diagnosis"], standard["phases"]["diagnosis"])

    def test_decision_points(self):
        sys.path.insert(0, str(ROOT / "scripts"))
        from validation.common import validate_instruction_routes, INSTRUCTION_ROUTES

        originals = {}
        for path, section in INSTRUCTION_ROUTES:
            target = self.root / path
            target.parent.mkdir(exist_ok=True)
            originals[path] = (ROOT / path).read_text()
            target.write_text(originals[path])
        self.assertEqual(validate_instruction_routes(self.root), [])
        for (path, section), anchors in INSTRUCTION_ROUTES.items():
            for anchor in anchors:
                with self.subTest(path=path, section=section, anchor=anchor):
                    before, marker, after = originals[path].partition("## " + section + "\n")
                    target = self.root / path
                    target.write_text(before + marker + after.replace(anchor, "")
                                      + "\n## After execution\n" + anchor)
                    self.assertIn(anchor, " ".join(validate_instruction_routes(self.root)))
                    target.write_text(originals[path])
        (self.root / "docs/keel-full-execution.md").unlink()
        self.assertIn("keel-full-execution.md", " ".join(validate_instruction_routes(self.root)))

    def test_candidate_load(self):
        root = (ROOT / "AGENTS.md").read_bytes()
        base = subprocess.check_output(["git", "show",
            "7dbf79cd0a265d71fe96315ac986ea73a4a9033c:AGENTS.md"], cwd=ROOT)
        self.assertEqual(root.split(b"<!-- keel:end -->")[1], base.split(b"<!-- keel:end -->")[1])
        for tier in ("standard", "high"):
            before = self.run_cli("--baseline", "--tier", tier)["phases"]
            after = self.run_cli("--tier", tier, "--read", "full=docs/keel-full-execution.md")["phases"]
            for phase in before:
                self.assertLess(after[phase]["bytes"], before[phase]["bytes"])
            self.assertEqual(self.run_cli("--installed", "--tier", tier)["phases"]["startup"],
                             self.run_cli("--baseline", "--installed", "--tier", tier)["phases"]["startup"])

    def test_activated_skill_paths(self):
        for tier in ("standard", "high"):
            options = ["--installed", "--conditional", "--tier", tier]
            reference = self.run_cli("--baseline", *options)
            candidate = self.run_cli(*options)
            for stage in ("full", "diagnosis", "review"):
                files = candidate["phases"][stage]["paths"]
                for path in files:
                    self.assertLessEqual(candidate["files"][path]["bytes"],
                                         reference["files"][path]["bytes"])
                self.assertLess(candidate["phases"][stage]["bytes"],
                                reference["phases"][stage]["bytes"])

    def test_ordinary_feature(self):
        self.run_cli("--baseline", "--route", "behavior", error="predates explicit behavior")
        for tier in ("standard", "high"):
            for source in (["--installed"], ["--read", "full=docs/keel-full-execution.md"]):
                args = ["--tier", tier, *source]
                specialist = self.run_cli(*args)["phases"]
                ordinary = self.run_cli(*args, "--route", "behavior")["phases"]
                self.assertEqual(ordinary["startup"], specialist["startup"])
                self.assertLess(ordinary["full"]["bytes"], specialist["full"]["bytes"])
                self.assertFalse(any("tdd-or-test-first" in p for p in ordinary["full"]["paths"]))
                self.assertIn(".agents/skills/openspec-apply-change/SKILL.md", ordinary["full"]["paths"])
                self.assertEqual(ordinary["diagnosis"]["paths"], [])
                self.assertEqual(ordinary["review"]["paths"], specialist["review"]["paths"])
                self.assertIn("plugins/keel/skills/review-checklist/SKILL.md", ordinary["review"]["paths"])

    def test_retry_preserves_input(self):
        args = ["--root", self.root, "--through", "lite", "--read", "startup=rules.md"]
        main = self.root / "AGENTS.md"
        main.write_text("原始内容")
        self.run_cli(*args, error="rules.md")
        self.assertEqual(main.read_text(), "原始内容")
        help_text = subprocess.check_output([sys.executable, CLI, "--help"], text=True)
        self.assertIn("--read", help_text)
        (self.root / "rules.md").write_text("补充")
        self.assertEqual(self.run_cli(*args)["phases"]["lite"]["chars"], 6)


if __name__ == "__main__":
    unittest.main()
