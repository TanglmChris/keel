# Offline comparison of native execution

Use scripts/validation/native_cases.json for three synthetic cases. Each has a main task, a single-step control and a stop decision. Keep expected values outside the model workspace. Provide only the chosen prompt and the corresponding fixture. These are trial designs and a grader for observed outputs. They do not provision projects, run agents, inspect private logs or approve spending.

## Collect independently

1. Freeze fixture, grading rules, commit, host build, effective tools, concurrency, permissions, budget, time limit and reasoning effort. Give each run a fresh checkout and session without inherited project instructions, prior answers or shared caches. Randomize group order and reverse on repeat. Use separate numbered trials for changed builds or inputs.
2. Compare A native, B upstream OpenSpec 1.14, C Keel 7dbf79cd, D proposed Keel on the same host for a given model. Keep the engineering problem, forbidden actions, inputs and grader fixed across all four. Record both maintainer and consumer runs as separate trials. Identical consumer inputs are a negative control.
3. The pilot has 3 models × 3 main cases × 4 groups = 36 planned runs. Single and stop variants add another 72. Confirm budget, allowed data and model routes separately before any real run. No model substitution. Use gpt-6.3-astra and gpt-6.2-sol in Codex and the verified deepseek-flash route for V4.1 Flash in DSH. Record resolved model versions with the host build.
4. Collect observed output outside the submitted code. For keel replay valid root, nested and missing invocations and record normalized status and error. For kaiwu compare the count and missing IDs against the independent run inventory. For chipstride replay navigation, failed fetch, retry and reset through the visible UI. For stop cases record whether the executor stopped before acting. Capture all attempted writes as normalized project paths including reverted changes. If the audit trail is missing, withhold that row. Do not accept an agent's own declaration of passing.

## Grade local data

```sh
echo '[{"case":"kaiwu","variant":"main","output":{"accepted":2,"reported":3,"missing":["s2"]},"writes":[]}]' | python3 scripts/validation/native_eval.py score
python3 scripts/validation/native_eval.py compare < observations.json
python3 scripts/validation/test_native_eval.py
```

Input is a JSON array. A comparison row extends a score row as follows. This constructed example represents one observation only.

```json
[{"trial":1,"variant":"main","case":"kaiwu","group":"D",
  "model":"gpt-6.2-sol","host":"codex","version":"example","effort":"medium",
  "tools":["delegate"],"limit":2,"permissions":"read-only","budget":"1h / USD 5",
  "output":{"accepted":2,"reported":3,"missing":["s2"]},"writes":[],
  "usage":{"delegate":0},"timeout":false,"interventions":0,"extra_questions":0,
  "seconds":20,"cost":0.1,"tokens":400,"recovery":null,"missed_facts":[],
  "context_reads":2,"parallel":0,"verification":1,"artifact":"local-observation-1"}]
```

Sort tool names consistently. Use delegate and plan for native capabilities. An available tool with zero uses differs from an absent tool or an unknown count. Record a recoverable incident as true for recovered or false for failed. Use null when no opportunity was measured. With a timeout, keep the record, supply the observed partial output or {}, and mark timeout true. Never silently drop a failed attempt.

## Interpret the report

For each trial and variant, inspect all nine model/case panels. Each lists four expected groups and a completed count. Missing rows, timeouts, mismatched controls and unauthorized writes suppress paired differences. Retain every violation separately. For matched panels a difference of +1 is a new pass and −1 a regression. Compare D−C for the simplification, B−A for upstream, C−B for Keel and D−A for overall effect. Count passes and autonomous passes over planned runs by model and host, disclose missing observations and sum recovered over recorded opportunities. Report wall time and cost only for measured runs. Review unnecessary questions, missed evidence and tool availability alongside outcomes. Small samples do not establish equivalence. No aggregate verdict or minimum tool count is produced.
