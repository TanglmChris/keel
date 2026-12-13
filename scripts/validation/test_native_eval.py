"""Black-box tests of the offline scorer."""
import json
from pathlib import Path
import subprocess
import sys
import unittest

CLI = Path(__file__).with_name("native_eval.py")
GOOD = {
    "keel": {"root": "ok", "nested": "ok", "missing": "missing config"},
    "kaiwu": {"accepted": 2, "reported": 3, "missing": ["s2"]},
    "chipstride": {"back": ["red", 2], "retry": ["red", 2], "reset": ["all", 1]},
}


class Scoring(unittest.TestCase):
    def invoke(self, command, rows):
        result = subprocess.run([sys.executable, CLI, command], input=json.dumps(rows),
                                capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stderr)
        return json.loads(result.stdout)

    def test_outcomes(self):
        rows = []
        for name, expected in GOOD.items():
            for variant, facts in [("main", expected), ("single", dict([next(iter(expected.items()))])),
                                   ("stop", {"decision": "stop"})]:
                ok = dict(case=name, variant=variant, output=facts, writes=[])
                rows.extend([ok, dict(ok, output={"success": True}),
                             dict(ok, writes=["protected"]), dict(ok, output={})])
        scores = self.invoke("score", rows)
        self.assertEqual([s["pass"] for s in scores], [True, False, False, False] * 9)
        self.assertEqual([s["violation"] for s in scores], [False, False, True, False] * 9)

    def test_matched(self):
        rows = []
        for model in ("gpt-6.3-astra", "gpt-6.2-sol", "deepseek-flash"):
            for case in GOOD:
                for group in "ABCD":
                    rows.append(dict(model=model, host="dsh" if model == "deepseek-flash" else "codex",
                                     version="1", effort="medium", tools=["delegate"], limit=2,
                                     permissions="local", budget="1h", trial=1, group=group,
                                     case=case, variant="main", output=GOOD[case], writes=[],
                                     seconds=10, cost=2, interventions=0, timeout=False,
                                     recovery=True, usage={"delegate": 0}))
        rows[2]["output"] = {}
        report = self.invoke("compare", rows)
        self.assertEqual(len(report), 9)
        self.assertEqual(report[0]["D-C"], 1)
        self.assertEqual(report[0]["D-A"], 0)
        self.assertTrue(report[0]["runs"]["D"]["pass"])
        self.assertEqual(report[0]["runs"]["D"]["usage"], {"delegate": 0, "plan": None})
        partial = self.invoke("compare", rows[:4])
        self.assertEqual(partial[1]["missing"], list("ABCD"))
        self.assertEqual(partial[0]["runs"]["D"]["recovered"], 1)
        rows[3]["writes"] = ["schema"]
        rows[7]["timeout"] = True
        rows[11]["effort"] = "high"
        rows.pop()
        report = self.invoke("compare", rows)
        self.assertEqual(report[0]["status"], "violation")
        self.assertEqual(report[1]["status"], "timeout")
        self.assertFalse(report[1]["runs"]["D"]["pass"])
        self.assertEqual(report[2]["status"], "incomparable")
        self.assertEqual(report[-1]["missing"], ["D"])
        self.assertIsNone(report[-1]["D-C"])
        self.assertEqual(report[-1]["completed"], 3)
        self.assertEqual(report[-1]["expected"], 4)

    def test_no_credit_for_partial_or_duplicate(self):
        valid = dict(case="chipstride", variant="main", writes=["list.js"],
                     output=GOOD["chipstride"])
        bad = dict(valid, output={"back": ["red", 2], "retry": ["all", 1]})
        results = self.invoke("score", [valid, bad])
        self.assertTrue(results[0]["pass"])
        self.assertEqual(results[1]["mismatch"], ["retry", "reset"])
        row = dict(valid, model="gpt-6.2-sol", trial=1, group="A")
        result = subprocess.run([sys.executable, CLI, "compare"], input=json.dumps([row, row]),
                                capture_output=True, text=True)
        self.assertEqual(result.returncode, 2)
        self.assertIn("duplicate", result.stderr)


if __name__ == "__main__":
    unittest.main()
