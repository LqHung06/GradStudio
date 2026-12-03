# Project Rules — GradStudio PA#4 (Express back end + React front end)

These rules apply to every assistant working in this repository. They are targets, not claims that a check has passed. The user's explicit, later instructions take precedence over this file. When sources disagree, the order is: PA#4 rubric → GradStudio final project brief & confirmed Product Owner decisions → `docs/api/` → this file.

PA#4 replaces `mock/server.mjs` with an **Express + PostgreSQL 17** server in `server/` that implements `docs/api/`, authenticates with JWT, stores uploads safely on disk, enforces business rules **R1–R9**, prevents security flaws **S1–S5**, and serves the rebuilt React app in `client/dist/` through the `/api` proxy.

## Repository layout

- `server/` — Express API server (PA#4).
  - `server/package.json` & `server/package-lock.json` — committed lockfile, installed with `npm ci --ignore-scripts`.
  - `server/.env.example` — every environment variable the server reads, with placeholders and explanations.
  - `server/db/schema.sql` — PostgreSQL 17 schema (tables, foreign keys, constraints, indexes).
  - `server/src/config.mjs` — the single module that reads `process.env`.
  - `server/src/db/` — PostgreSQL pool (`DATABASE_URL` only) and transaction helpers.
  - `server/src/app.mjs` — Express app wiring, validation, centralized error handler (no stack traces).
  - `server/src/start.mjs` — binds `PORT` on all interfaces (`app.listen(PORT)`).
  - `server/src/seed.mjs` — idempotent seed (`npm run seed`) creating tables/data cleanly on empty or already-seeded DB.
  - `server/src/<module>/` — split into modules (`auth`, `catalog`, `conversations`, `availability`, `bookings`, `payments`, `reminders`, `jobs`, `previews`, `gallery`, `admins`, `settings`), separating routes, business logic, and parameterized data access.
  - `server/test/` — HTTP tests (`node:test`) sending real requests against the app and empty test DB.
- `docs/api/` — the API contract (`README.md` + `01`–`13`). Every endpoint, status, field limit, and `## Changes` line is updated and committed **before** tests and implementation.
- `client/` — React 19 + Vite 7 front end calling relative `/api/...` paths only. `client/dist/` is ignored in Git and rebuilt before packaging/submission.
- `mock/` — legacy PA#3 mock kept for reference; not marked in PA#4.
- `BACKEND.md` (10 required sections) · `brief.md` (PA#4 verbatim prompts; PA#3 prompts remain in Git history) · `AI-LOG.md` (PA#4 entries under `## PA#4`, keeping earlier PA#2/PA#3 entries above) · `SELF_ASSESSMENT_REPORT.md`.

## Ownership — ask before editing a file another member owns

| Member | Steps | Contract (`docs/api/`) | Server (`server/src/`) & Client (`client/src/`) |
|---|---|---|---|
| TV1 Lê Quốc Hưng (`24120184`) | G2, G8, G11, foundation | `README.md`, `01-auth`, `08-jobs`, `12-admins`, `13-settings` | `config.mjs`, `app.mjs`, `start.mjs`, `db/`, `seed.mjs`, `auth/`, `jobs/`, `previews/`, `admins/`, `settings/`; `client`: `api/`, `auth/`, `hooks/`, shared `components/`, `constants/status.js`, `routes/{staff,superadmin}.jsx` |
| TV2 Đặng Hoàng Tuấn Kiệt (`24120354`) | G1, G3, G6 (customer), G7, G9 | `02-catalog`, `06-payments`, `07-reminders`, `09-gallery`, `11-receive` | `catalog/`, `payments/`, `reminders/`, `gallery/`; `client`: `routes/{public,customer}.jsx`, `pages/{public,customer}/` |
| TV3 Lê Công Minh Nhựt (`24120211`) | G4, G5, G6 (admin), G10 | `03-conversations`, `04-availability`, `05-bookings`, `10-admin-bookings` | `conversations/`, `availability/`, `bookings/`; `client`: `routes/admin.jsx`, `pages/admin/`, `components/chat/` |

## Server tech stack & constraints

- **Runtime & DB:** Node 22 (`v22.23.4`), Express, PostgreSQL 17 (`DATABASE_URL` only; no cloud DB, no SQLite/DB file in repo).
- **Approved packages:** `express`, `pg`, `zod`, `jsonwebtoken`, `multer`, `nodemailer`, plus Node built-ins (`node:crypto` for `scrypt` password hashing and HMAC verification, `node:test`, `node:assert`, `fetch`).
- **No install-script packages:** `npm ci --ignore-scripts` runs in grading; never add `bcrypt`, `sharp`, `better-sqlite3`, or ORMs that download engines during install.
- **Environment variables (`server/.env.example`):**
  - `PORT`, `DATABASE_URL`, `JWT_SECRET`, `APP_NOW`, `UPLOAD_DIR` (outside `server/src/`),
  - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`,
  - `CORS_ORIGIN` (optional; same-origin Vite proxy needs no CORS),
  - Gateway sandbox variables (`PAYMENT_PROVIDER`, `PAYMENT_TTL_MINUTES`, `VNP_TMN_CODE`, `VNP_HASH_SECRET`, `VNP_PAY_URL`, `VNP_RETURN_URL`).
  - Sandbox & object-store secrets live only in local `.env` and `marking.env` (kept outside Git and outside the zip).
- **Auth & errors:** Passwords stored hashed (`crypto.scrypt`); JWT signed with `JWT_SECRET` (`exp <= 24h`), role read from verified JWT only (never from request body). Wrong password and unknown e-mail return the same `401`. One error handler for the whole app returning `{"error":{"code","message","fields","details"}}` without stack traces (`400` for validation & malformed JSON, `401` for missing/invalid/expired/revoked tokens, `403` for wrong role/locked login, `404` for missing or hidden out-of-scope resources, `409` for state conflicts/clashes).

## Development workflow (Contract → Red test → Green code)

1. **Contract first:** Update `docs/api/` and record the reason under `## Changes` before writing tests or code. Every file in `docs/api/` must run independently from a fresh seed.
2. **Test first, red, committed:** Write HTTP tests in `server/test/` named starting with the rule/flaw ID (`R1 ...`, ..., `R9 ...`, `S1 ...`, ..., `S5 ...`). Each test sends real HTTP requests to the Express app against an empty test DB and pairs any refusal with a valid succeeding request where a missing endpoint would otherwise pass accidentally. Run the test, confirm it fails for the intended missing rule, and commit the red test **before** implementing the rule.
3. **Implement cleanly:** Edit only the assigned modules. Keep `server/test/`, `docs/api/`, and `seed.mjs` unchanged while making a red test pass — if a contradiction appears, **stop and report it**.
4. **Verify diff & logs:** Run `git diff -- server/test` after every request. Never weaken or skip assertions (`skip`, `only`, `todo`) unless the contract rule changed in `docs/api/## Changes` and `AI-LOG.md`. Record every prompt verbatim in `brief.md` and every task under `## PA#4` in `AI-LOG.md` (`Tool`, `Request`, `Changed`, `Rejected`, `Checked`, `Commits`).

## Commands

- Server install (grading-compatible): `cd server && npm ci --ignore-scripts`
- Seed DB (idempotent): `cd server && npm run seed`
- Start API server (port `PORT`): `cd server && npm start`
- Run HTTP test suite (offline, empty DB): `cd server && npm test`
- Dispatch due reminder e-mails: `cd server && npm run reminders`
- Build & preview front end (`/api` proxied to `http://localhost:3001`): `cd client && npm ci && npm run build && npx vite preview --port 4173`

## Front-end rules (kept from PA#3, connected to real API in PA#4)

- React 19 + Vite 7 + `react-router-dom` (`BrowserRouter`), plain CSS in `client/src/styles/` using Blue Theme tokens, `useFetch`, `AsyncState`, `useForm`, `FormField`, `constants/status.js`.
- Call only relative `/api/...` paths through `src/api/client.js`; never hard-code `http://localhost...` or business data in components.
- Handle `401` by clearing stored auth and sending the user to `/sign-in` with a clear message; surface server conflict/validation reasons (`clash`, refused steps, `retryAt`) on screen.
- Preview images in G8/G9 must be fetched with `Authorization: Bearer <token>` (e.g., Blob URL revoked on cleanup), never exposed publicly without auth.
- Payment flow redirects to the configured real sandbox gateway and confirms via the server upon return (`http://localhost:4173/thanh-toan/ket-qua`); never trust unsigned URL parameters.
- Accessibility & layout: 360px / 768px / 1280px with zero horizontal overflow, ≥44px tap targets, semantic landmarks, single `<h1>`, 0 W3C Nu HTML errors, 0 console errors.

## Canonical story & Product Owner rules

- **Linh** asks for Sat `24/10/2026` at `09:00` with make-up; **Mai** is busy `08:00–12:00` (`GS-1021`). Agreed schedule: make-up `13:00–14:00` (Mai) + shoot `14:00–16:00` (Tuấn, Phòng B). Admin **Thảo** creates **GS-1024** (`pkg-tn-premium`, 1.800.000đ, deposit 540.000đ, remaining 1.260.000đ).
- **Demo accounts (7 minimum):** `linh` (`u-linh`), `customer2` (`u-han`), `thao` (`u-thao`), `mai` (`u-mai`), `tuan` (`u-tuan`), `staff3` (`u-ha`), `superadmin` (`u-superadmin`).
- **Confirmed PO rules (`FRONTEND.md` §5, `docs/po-requirements-pa3.md`) plus 03/12 updates:**
  - Slot is held **only after verified 30% deposit** + resource re-check; booking `booked` blocks people/rooms (`[start, end)` half-open, weekday/weekend opening hours); `awaiting_deposit` does not.
  - `includesMakeup` or `ex-makeup` determines if 1 `makeup` job is created alongside `shoot` and `edit`; costume is recorded without stock clash checks and adds no fee.
  - In an unbooked conversation, a new structured request changing date/time/package immediately invalidates any accepted proposal and returns the conversation to `consulting` (plain text messages do not; adding costume only keeps time/price; adding make-up requires schedule re-check and new proposal).
  - While a 70% payment is `pending` and unexpired, `shoot`/`makeup` cannot move backward out of `done` (`409` with unlock time); expired/failed attempts unlock transitions; paying 70% in full locks `shoot`/`makeup` and latest saved selection, then unlocks `edit`.
  - Payment results verified at or after `expiresAt` (by server receive time) stay `failed`; any funds captured by the gateway after expiry are recorded separately for Admin reconciliation (*Nhận sau hạn*) without updating the booking, reserving slots, or locking gallery selection.

## NEVER

- Never run `git add`, `git commit` or `git push` unless explicitly instructed; the member commits after reviewing the diff.
- Never commit `.env`, `server/.env`, `marking.env`, database passwords, or real secrets on any branch, and never write secret fallbacks in code (`process.env.JWT_SECRET || 'secret'`).
- Never use `cors()` with no options, `Access-Control-Allow-Origin: *`, or echo arbitrary `Origin` headers.
- Never build SQL queries from template strings or `+`; always parameterize values and allowlist dynamic column/sort names.
- Never edit a test in `server/test/`, a contract in `docs/api/`, or `seed.mjs` to force a failing test to pass.
- Never add an npm dependency that requires an install script (`bcrypt`, `sharp`, `better-sqlite3`, engine-downloading ORMs) or relies on external non-sanctioned network access during `npm test`.
- Never trust client-supplied prices, payment amounts, roles, or unsigned payment return status flags (`status=success`).
- Never accept uploads by filename or declared MIME type alone: verify magic bytes (JPEG/PNG) and byte limit (5 MiB), generate random filenames under `UPLOAD_DIR`, and serve images with safe image `Content-Type`.
- Never report unrun tests, builds, or checks as passed.
