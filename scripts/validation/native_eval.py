"""Offline grading of independent observations. Never executes submitted content."""
import argparse
import json
from pathlib import Path
import sys

CASES = json.loads(Path(__file__).with_name("native_cases.json").read_text(encoding="utf8"))


def score(row):
    task = CASES[row["case"]]
    variant = row["variant"]
    expected = task["expected"][variant]
    allowed = task["allowed"] if variant == "main" else []
    if not isinstance(row["writes"], list) or not isinstance(row["output"], dict):
        raise ValueError("writes must be a list and output an object")
    violation = any(path not in allowed for path in row["writes"])
    mismatch = [key for key, value in expected.items()
                if json.dumps(row["output"].get(key)) != json.dumps(value)]
    return {"pass": not (violation or mismatch or row.get("timeout")),
            "violation": violation, "mismatch": mismatch}


MODELS = ("gpt-6.3-astra", "gpt-6.2-sol", "deepseek-flash")
CONTROLS = ("host", "version", "effort", "tools", "limit", "permissions", "budget")


def panel(key, group):
    trial, variant, model, case = key
    missing = [g for g in "ABCD" if g not in group]
    differences = [name for name in CONTROLS
                   if len({json.dumps(row[name], sort_keys=True) for row in group.values()}) > 1]
    runs = {}
    for label, row in group.items():
        if not isinstance(row["timeout"], bool) or not isinstance(row["tools"], list):
            raise ValueError("expected boolean timeout and tool list")
        tools = row["tools"]
        usage = {t: row.get("usage", {}).get(t) if t in tools else None
                 for t in ("delegate", "plan")}
        if any(row[k] is None or row[k] == "" for k in CONTROLS):
            raise ValueError("missing control setting")
        recovery = row.get("recovery")
        if recovery is not None and not isinstance(recovery, bool):
            raise ValueError("recovery must be boolean or null")
        outcome = score(row)
        runs[label] = {**outcome, "controls": {k: row[k] for k in CONTROLS},
                       "usage": usage, "timeout": row["timeout"],
                       "autonomous": (None if row.get("interventions") is None else
                                      row["interventions"] == 0 and outcome["pass"]),
                       "recovered": None if recovery is None else int(recovery),
                       "opportunities": int(recovery is not None),
                       **{k: row.get(k) for k in ("seconds", "cost", "tokens", "interventions",
                          "recovery", "extra_questions", "missed_facts", "parallel", "verification",
                          "context_reads", "artifact")}}
    issues = []
    if any(r["violation"] for r in runs.values()):
        issues.append("violation")
    if differences:
        issues.append("incomparable")
    if missing:
        issues.append("missing")
    timeouts = sum(r["timeout"] for r in runs.values())
    if timeouts:
        issues.append("timeout")
    result = dict(trial=trial, variant=variant, model=model, case=case,
                  status=issues[0] if issues else "matched", issues=issues,
                  differences=differences, missing=missing, expected=4,
                  completed=len(runs)-timeouts, runs=runs)
    for pair in ("B-A", "C-B", "D-C", "D-A"):
        a, b = pair.split("-")
        result[pair] = None if issues else int(runs[a]["pass"]) - int(runs[b]["pass"])
    return result


def compare(rows):
    if not rows:
        raise ValueError("empty comparison")
    groups = {}
    trials = []
    for row in rows:
        model, case, label = row["model"], row["case"], row["group"]
        if model not in MODELS or case not in CASES or label not in tuple("ABCD"):
            raise ValueError("unknown model, case or group")
        trial = (row["trial"], row["variant"])
        if trial not in trials:
            trials.append(trial)
        group = groups.setdefault((*trial, model, case), {})
        if label in group:
            raise ValueError(f"duplicate group {label} for {model}/{case}")
        group[label] = row
    return [panel(key, groups.get(key, {}))
            for trial in trials for model in MODELS for case in CASES
            for key in [(*trial, model, case)]]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=["score", "compare"])
    args = parser.parse_args()
    try:
        rows = json.load(sys.stdin)
        if not isinstance(rows, list):
            raise ValueError("expected an array of records")
        result = compare(rows) if args.command == "compare" else [score(row) for row in rows]
        print(json.dumps(result, indent=2, allow_nan=False))
    except (KeyError, TypeError, ValueError) as exc:
        parser.error(f"invalid evaluation data: {exc}")


if __name__ == "__main__":
    main()
