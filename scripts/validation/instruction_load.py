"""Count instruction files on an explicit Codex route, not tokens or model usage."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[2]
BASE = "7dbf79cd0a265d71fe96315ac986ea73a4a9033c"
PHASES = ("startup", "lite", "full", "diagnosis", "review")


APPLY = ".agents/skills/openspec-apply-change/SKILL.md"
SKILLS = "plugins/keel/skills/"


def read_source(args, path):
    if Path(path).is_absolute() or ".." in Path(path).parts:
        raise ValueError(f"expected a relative input: {path}")
    if args.baseline:
        result = subprocess.run(["git", "show", f"{BASE}:{path}"], cwd=ROOT,
                                capture_output=True)
        if result.returncode:
            raise ValueError(f"missing baseline {BASE}:{path}")
        return result.stdout
    root = args.consumer if args.consumer and not path.startswith(SKILLS) else args.root
    return (root / path).read_bytes()


def measure(args):
    files, phases = {}, {}
    reads = []
    route = {"startup": ["assets/bootstrap/AGENTS.md" if args.installed else "AGENTS.md"],
             "lite": [], "full": [APPLY, SKILLS + "tdd-or-test-first/SKILL.md"],
             "diagnosis": [SKILLS + "debug-failure/SKILL.md"],
             "review": [SKILLS + "review-checklist/SKILL.md"]}
    if args.route == "behavior":
        route["full"] = [APPLY]
        route["diagnosis"] = []
    elif args.tier == "standard":
        route["full"].append(SKILLS + "tdd-or-test-first/guidance.md")
    if args.conditional:
        route["review"].append(SKILLS + "review-checklist/conditional-checks.md")
    report = dict(revision=BASE if args.baseline else "working tree",
                  tier=args.tier, conditional=args.conditional,
                  consumer=bool(args.consumer or args.installed),
                  observed_reads=None, host_injection=None)
    for phase in PHASES:
        paths = route[phase]
        for entry in args.read:
            stage, _, path = entry.partition("=")
            if stage not in PHASES or not path:
                raise ValueError(f"invalid phase=path: {entry}")
            if stage == phase:
                paths.append(path)
        for path in paths:
            if path not in files:
                data = read_source(args, path)
                if path == APPLY:
                    upstream, marker, overlay = data.decode().partition("<!-- keel:openspec-surface-overlay ")
                    if not marker or "<!-- keel:openspec-surface-overlay:end -->" not in overlay:
                        raise ValueError(f"incomplete overlay in {path}")
                    report.update(upstream_chars=len(upstream), overlay_chars=len(marker + overlay))
                files[path] = dict(bytes=len(data), chars=len(data.decode()),
                                   sha256=sha256(data).hexdigest())
            reads.append(path)
        phases[phase] = dict(paths=paths, reads=len(reads),
                             bytes=sum(files[p]["bytes"] for p in reads),
                             chars=sum(files[p]["chars"] for p in reads),
                             unique_bytes=sum(f["bytes"] for f in files.values()))
        if phase == args.through:
            break
    report.update(files=files, phases=phases)
    digest = sha256(json.dumps(report, sort_keys=True).encode()).hexdigest()
    if args.expect and args.expect != digest:
        raise ValueError(f"digest mismatch: expected {args.expect}, got {digest}")
    return dict(report, digest=digest)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=ROOT)
    parser.add_argument("--through", choices=PHASES, default="review")
    parser.add_argument("--read", action="append", default=[], metavar="PHASE=PATH")
    source = parser.add_mutually_exclusive_group()
    source.add_argument("--consumer", type=Path, help="installed Codex project (skills from --root)")
    source.add_argument("--installed", action="store_true", help="model an empty consumer from templates")
    parser.add_argument("--baseline", action="store_true", help="read pinned Git objects")
    parser.add_argument("--tier", choices=("standard", "high"), default="standard")
    parser.add_argument("--route", choices=("specialist", "behavior"), default="specialist",
                        help="model specialist work with diagnosis or an ordinary feature without failure")
    parser.add_argument("--conditional", action="store_true")
    parser.add_argument("--expect", help="require a matching report SHA-256")
    args = parser.parse_args()
    if args.baseline and args.consumer:
        parser.error("use --installed with --baseline")
    if args.baseline and args.route == "behavior":
        parser.error("the pinned baseline predates explicit behavior")
    try:
        print(json.dumps(measure(args), indent=2))
    except (OSError, ValueError) as exc:
        parser.error(str(exc))
