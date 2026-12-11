## Decisions

- D1 — Preserve runtime and doctor output. Identify the version pair from the trailing doctor field and exercise the check through the actual CLI in a version-bearing checkout. The report must still name real version disagreement. Basis: #587 and F1.
- D2 — Keep the production one-shot wake unchanged. The test must observe the fixture's exact waiter PID finish, including a controlled write after the wake record is visible, before deleting its temporary checkout. Basis: #588 and F2.

## Facts

- F1 — The existing host validation takes the first number shaped like a version anywhere in the doctor line. The CLI includes its executable path before the parenthesized version pair.
- F2 — The public JSON form of shift ready returns the detached waiter's PID. The wake record is written before the rest of the writeRecord side effects finish. The existing scenario proceeds to its final assertion and exits the temporary directory as soon as it sees the record.

The two fixes verify independently. Neither changes runtime behavior or downstream rollout.
