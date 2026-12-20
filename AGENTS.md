# GradStudio PA#5 working rules

## Ownership

Use Node.js 22, npm, Express, PostgreSQL 17, React 19 and Vite 7. Ask the owner before editing another member’s files.

- Hưng (TV1) owns infrastructure, auth, jobs, previews, admins, settings, shared UI, staff and superadmin routes, gates and CI.
- Kiệt (TV2) owns catalog, payments, reminders, gallery, public and customer pages, AI log coordination and packaging.
- Nhựt (TV3) owns conversations, availability, bookings, admin pages, chat components and harness evidence.

## Run from the repository root

Follow `docs/pa5-clean-environment.md`. Set `TARGET_SHA` to the commit under review when running Quick Start Part A. For the current checkout, use `TARGET_SHA="$(git rev-parse HEAD)" bash /tmp/gs-clean-run.sh`. Verify the printed SHA. The default `aa92db2` predates the format and lint scripts.

Set `DATABASE_URL` to an empty disposable local database and `UPLOAD_DIR` to a dedicated empty directory outside source. Keep server installs compatible with disabled scripts. Run HTTP tests offline.

```sh
npm --prefix server ci --ignore-scripts
npm --prefix client ci
npm --prefix server run format:check
npm --prefix client run format:check
npm --prefix server run lint
npm --prefix client run lint
npm --prefix server test
npm --prefix client run build
```

On every push and every PR targeting main, `.github/workflows/ci.yml` runs these checks plus contract validation, repository hygiene and legacy PA3 mock checks. HTTP tests use PostgreSQL 17.

For demos, switch databases and upload directories. Confirm the target before replacing data. Set a temporary `JWT_SECRET`. Run `npm --prefix server run reminders` only against Mailpit.

```sh
npm --prefix server run seed
npm --prefix server start
```

In another terminal run `npm --prefix client run preview -- --port 4173 --strictPort --host 127.0.0.1`. Check `/api/services` through the proxy to Express on port 3001.

## Change and verify

Update `docs/api/` first, explaining why under `## Changes`. Start real HTTP test names with rule IDs. Pair refusals with valid requests. Confirm the intended failure, obtain approval and commit the red test before implementing. Stop on contract contradictions. Run checks before reporting success. Keep formatting separate and preserve LF per `.gitattributes`.

After each task review `git diff -- server/test`, the full diff and untracked files. Record prompts verbatim in `brief.md`. Coordinate numbering with Kiệt. Include Tool, Request, Changed, Rejected, Checked and Commits in `AI-LOG.md`.

## Product safeguards

- Never skip or weaken tests, change contracts or seed data to pass, relax lint or claim unrun checks passed.
- Never commit secrets, log tokens, hardcode secret fallbacks or include credentials in ZIPs. Reject wildcard or reflected CORS origins. Parameterize SQL and allowlist dynamic identifiers.
- Use relative API paths via `client/src/api/client.js`. Clear auth on 401. Hash passwords with scrypt and limit JWT lifetime to 24 hours. Authorize via verified JWTs. Require authenticated previews. Verify JPEG/PNG signatures and the 5 MiB limit. Randomize filenames and serve the verified image type.
- Use only the payment sandbox. Reject client prices and unsigned results. Recheck resources before reserving after verified 30% payment. Reconcile late captures separately. See `BACKEND.md`.
- Keep `shoot` and `makeup` jobs at `done` during an unexpired pending 70% payment, after full payment or when the booking is completed. Full payment locks photo selections. Editing requires full payment and a saved selection, and locks again on final link or completion.
- Before booking, a structured request changing the date, preferred time or package supersedes a pending or accepted proposal. Ordinary chat, even a question about another time, preserves it. If adding makeup requires another person or different hours, supersede the proposal, recheck availability and get the customer's acceptance of a new proposal before booking.
- Obtain explicit approval before resets, migrations, external sends, staging, commits, pushes, merges or tags.
