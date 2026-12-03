# 07 — Reminders and SMTP delivery (G7)

> **Owner:** TV2 Đặng Hoàng Tuấn Kiệt. This file uses the conventions and the error shape defined in [`README.md`](README.md).
> **Seed requirement (PA#4):** Self-contained from a fresh seed (`npm run seed`). Uses Linh's seeded historical fixture `GS-1017` (`booked`) so `GET /api/reminders` returns data immediately without waiting for `06-payments.md`.

| Method | Path | Roles |
|---|---|---|
| GET | `/api/reminders` | customer |

## Reminder lifecycle (PA#4)

- When a booking is confirmed (`06-payments.md` on-time deposit or `10-admin-bookings.md` `B4.1` reschedule recovery), the server creates a reminder in the same DB transaction, scheduled `settings.reminderHoursBefore` hours before the earliest milestone of the booking, with `emailStatus: "queued"` (`B4.12`).
- **Earliest milestone (`R9`, PO §3):** start of `makeup` if the booking includes makeup, otherwise start of `shoot`. Example with `reminderHoursBefore = 24` on `2026-10-24`:
  - Makeup `13:00–14:00`, shoot `14:00–16:00` → `sendAt = "2026-10-23T13:00:00+07:00"`.
  - Shoot-only `14:00–16:00` → `sendAt = "2026-10-23T14:00:00+07:00"`.
- **Content (`R9`, PO §3):** account notification `text` and SMTP email body both state the booking code, shoot date, milestone names and start times in time order. The email also includes the studio location/room.
- **SMTP dispatch (`npm run reminders`):**
  - `GET /api/reminders` is strictly **read-only** in PA#4 (it never sends email as a side effect).
  - Running `npm run reminders` queries `queued` reminders where `sendAt <= now` (using `APP_NOW` when configured, or current server time) on non-cancelled bookings, atomically claims each row in PostgreSQL using an internal in-flight claim state (never exposed publicly; public `emailStatus` stays `"queued" | "sent" | "failed"`) so concurrent/repeated runs never send duplicate emails, sends via SMTP (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` → Mailpit in marking environment), and updates `emailStatus` to `"sent"` (or `"failed"` on SMTP error). If a worker process crashes mid-dispatch, ambiguous claimed rows are reconciled before any retry to prevent duplicate delivery.
  - `"sent"` and `"failed"` reminders are never re-sent; `"failed"` reminders remain visible in the customer's account (`B4.13`).
- **Rescheduling (`10-admin-bookings.md`):** any `queued` reminder for that booking is recalculated from the new earliest milestone minus current `settings.reminderHoursBefore` (updating `sendAt` and `text`); existing `sent`/`failed` history is preserved (`B4.12`, `B4.13`). If no `queued` reminder exists (for example, the previous reminder was already `sent`), a new `queued` reminder is created for the new schedule while keeping the prior `sent`/`failed` record intact.
- **Cancellation (`10-admin-bookings.md`):** any `queued` reminder for that booking is stopped/marked inactive internally so `npm run reminders` will not send it; existing `sent`/`failed` history is preserved. Public API `emailStatus` remains strictly `"queued" | "sent" | "failed"`.

---

## GET /api/reminders

Returns all reminders belonging to the signed-in customer.

- **Roles:** `customer`.
- **200 OK:** `{"reminders": [Reminder…]}`.
- **Errors:**

| Status | `error.code` | When | `error.fields` |
|---|---|---|---|
| 401 | `UNAUTHENTICATED` | Missing or invalid token | `{}` |
| 403 | `FORBIDDEN` | Caller is not a `customer` | `{}` |

### Examples (self-contained from fresh seed)

1. Linh reads her reminders from fresh seed (seeded fixture `GS-1017`):

```http
GET /api/reminders
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "reminders": [
    {
      "id": "rm-1017",
      "bookingCode": "GS-1017",
      "sendAt": "…",
      "channels": ["email", "account"],
      "emailStatus": "sent",
      "text": "…"
    }
  ]
}
```

2. Unauthenticated request:

```http
GET /api/reminders
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{
  "error": {
    "code": "UNAUTHENTICATED",
    "message": "Vui lòng đăng nhập để tiếp tục",
    "fields": {},
    "details": null
  }
}
```

3. Admin tries to call `GET /api/reminders`:

```http
GET /api/reminders
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{
  "error": {
    "code": "FORBIDDEN",
    "message": "Bạn không có quyền truy cập mục này",
    "fields": {},
    "details": null
  }
}
```

## Changes

- 2026-12-03: PA#4 M2 — make file self-contained from fresh seed (using Linh's seeded fixture `GS-1017`), separate read-only `GET /api/reminders` from atomic SMTP dispatch command `npm run reminders` (Mailpit, internal in-flight claim state & crash-safe reconciliation), document `APP_NOW` & studio location in email (`R9`), clarify reschedule-after-`sent` creating a new `queued` reminder while preserving history, and clarify 13:00 makeup vs 14:00 shoot-only milestones. (TV2)
- 2026-11-30: PO resubmission §§1, 3. Share reminder text for account and simulated email, showing the booking, date and scheduled milestones in time order.
- 2026-11-20: initial version: customer reminders list with emailStatus. (TV2)
- 2026-11-23: documented reminder recalculation on reschedule (R04) and stopping queued reminders on cancel while preserving sent history (R05). (TV2)
- 2026-11-25: `84a9c34` (`mock/lib/reminders.mjs`) allocated reminder IDs from the max numeric `rm-N` suffix and ignored null/malformed item times so cancelling queued reminders never collides on subsequent IDs. (TV2)
- 2026-11-27: QA9 reminder lifecycle (`B4.12`, `B4.13`): start booking reminders as `queued`, dispatch due reminders at most once on delivery pass, keep future reminders `queued`, preserve `sent`/`failed` history, and apply `reminderHoursBefore` changes only to new/recalculated reminders. (TV2)
