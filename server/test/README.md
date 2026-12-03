# Server HTTP Tests (`server/test/`)

Tests in this directory use Node's built-in test runner (`node --test`) and send real HTTP requests against the Express app and an empty PostgreSQL test database (`DATABASE_URL`).

## Naming & Workflow Rules

- Name every rule/flaw test starting with its ID (`R1 ...` through `R9 ...`, `S1 ...` through `S5 ...`).
- Write the test first, run it to observe it failing for the intended missing rule, and commit the red test **before** writing the code that makes it pass.
- Include a matching valid/succeeding HTTP check inside refusal tests where an unimplemented route (`404` or missing header) would otherwise pass accidentally.
- Never weaken assertions or leave `.skip`, `.only`, or `todo` tests behind.
