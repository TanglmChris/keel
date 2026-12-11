## Purpose

Define what Keel guarantees about the output it writes for a program to read.

## Requirements
### Requirement: Output written for a program arrives complete

Keel MUST deliver every byte written to stdout, regardless of payload size or channel capacity. It MUST let the operating system accept all output before exit. The guarantee is complete delivery even when Keel could not detect a truncation. Keel MUST still report its result through the process exit code and preserve every command's exit codes.

#### Scenario: A payload larger than the channel still arrives

- **WHEN** a Keel command writing a payload larger than the receiving pipe's buffer is read by a consumer that begins reading only after the command has finished
- **THEN** the consumer receives the whole payload
- **AND THEN** the payload parses as the document its `--json` contract describes

#### Scenario: The exit code survives the change

- **WHEN** a command succeeds, fails a gate, or is given an invalid argument
- **THEN** Keel returns its documented exit code in each case
- **AND THEN** the process terminates rather than remaining alive
