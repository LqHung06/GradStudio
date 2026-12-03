# 10 — Admin booking changes, cancellation and final link (G10)

> **Owner:** TV3 Lê Công Minh Nhựt. Uses Booking, ScheduleItemInput and Clash/Suggestion unchanged from [README.md](README.md).
> **PA#4 review draft, 03/12/2026.** Start the main HTTP examples from a fresh seed with the fixtures below. Start each supplemental payment scenario on its own fresh seed.

| Method | Path | Roles |
|---|---|---|
| PATCH | /api/bookings/:code | admin |
| POST | /api/bookings/:code/cancel | admin |
| PUT | /api/bookings/:code/final-link | admin |

## Conventions and errors

All bodies and answers are JSON. All fields of shared objects, including nulls, remain present. All endpoints below inherit these errors from [README](README.md#error-shape):

| Status | error.code | When |
|---|---|---|
| 401 | UNAUTHENTICATED | Missing or invalid token |
| 403 | FORBIDDEN | The signed-in role is not allowed |
| 500 | SERVER_ERROR | Unexpected failure, including MOCK_MODE=error |

Every error is `{"error":{"code":string,"message":string,"fields":object,"details":object|null}}`. Return Vietnamese explanations. Validation adds messages to `fields`. `409 CLASH` returns `details.clashes` and `details.suggestions`. An active payment blocks both date changes and cancellation with `409 CONFLICT` and `details.retryAt`. A rejected G10 write leaves the booking, payment amounts, reservations, jobs and reminders intact.

## Payment lock and Admin read

- Apply the same TTL to `deposit` and `remaining` from attempt creation. Use 15 minutes if the sandbox supports it, or the shortest permitted TTL for both if the gateway minimum is longer (PO BS.1). Persist `expiresAt` as the exact ISO 8601 deadline sent to the gateway. Kiệt confirmed this policy in his [PR #44 review](https://github.com/LqHung06/GradStudio/pull/44#pullrequestreview-6168081584). **Actual sandbox TTL awaits Kiệt's trace and Hưng's confirmation of the verified return.**
- A pending attempt is active while server time is strictly before `expiresAt`. For `PATCH /api/bookings/:code`, check `rescheduleBlockedReason` before `activePaymentLock`. If the booking state or shoot job already blocks the reschedule, use that reason for the `409` message. Otherwise use the active-payment reason when it applies. The PA4 contract includes `details.retryAt` whenever the payment lock is active, even if the message describes the booking or shoot. It is the same instant as the active attempt's `expiresAt`. If several active legacy attempts remain, report the last deadline. At expiry or earlier settlement/failure, the payment lock ends. A booking or shoot restriction can still block the request. Kiệt and Hưng to ensure PA4 pending records have deadlines, including any imported pending fixture. [PR #44 review](https://github.com/LqHung06/GradStudio/pull/44#pullrequestreview-6172368182)
- Draft shared shape for review in [05](05-bookings.md#get-apibookingscode). Admin reads `GET /api/bookings/:code` for the reason and time. `adminActions.rescheduleBlockedReason` and proposed `cancelBlockedReason` explain the primary restriction for each action with the same ordering as the write. Proposed `adminActions.paymentRetryAt` is the active deadline, or null when no payment locks G10. Once it is null, a permanent restriction can still have a reason. Existing `adminActions.editor` and `finalLinkBlockedReason` also remain. The write recomputes every guard on the server.
- Compare `expiresAt` to the server receipt time of a result which passes gateway verification in [06](06-payments.md). The provider's capture timestamp and the browser return time do not set the cutoff. From `expiresAt` onward the attempt is `failed`. For example, gateway capture at 14:14 with expiry at 14:15 and verified-result receipt at 14:17 produces a failed attempt and a separate reconciliation record if the capture is verified.
- In that case record the verified captured amount once against the gateway transaction and payment ID. Admin sees it in the booking detail with label **Nhận sau hạn**, the payment kind, amount, server receipt time, deadline and reconciliation reference. Proposed top-level `lateCaptures: LateCapture[]` is Admin-only, empty when there is nothing to reconcile. Keep the attempt `failed` and keep the old booking/payment status and applied totals, including after cancellation. No slot, job, reminder, photo lock or edit eligibility is granted by this receipt. Customer can create a new attempt if the booking still permits payment. The studio handles reimbursement outside the app. The 03/12 PO decision supersedes the PA3 behavior in 06 that applied a captured amount after cancellation.
- Kiệt and Hưng to confirm the Admin fields and the authority for the reconciliation data. The candidate `LateCapture` object has `paymentId`, `kind`, `amount` (actual integer VND), `receivedAt`, `expiresAt` and `gatewayTransactionId`. This is an entry for the booking in the URL, separate from `Booking` and the payment's booking totals. The Admin can also look up the normal attempt by its ID via `GET /api/payments/:id`.

## Reservation transaction and handoffs

- G7 supplies a timely, verified 30% result to the reservation operation. G10 uses the same operation when Admin gives an existing paid-but-clashed booking a new schedule. Pass the booking code, owner, date, ordered slot IDs/kinds with start/end and assigned staff/room IDs, editor ID, snapshotted makeup requirement and deposit reference. Hưng and Kiệt to confirm the internal slot IDs and transaction interface. The HTTP items keep the documented schedule shapes.
- In the same database transaction, serialize writes to the booking/payment state and take locks on affected staff and room keys for the relevant studio dates in a stable order. Use a lock key that exists even for a free slot, and take the old and new keys for moves. Recheck half-open overlaps under the locks before committing. The M2 proposal commits booking and payment changes, resource reservations, jobs and reminder queue writes together. Hưng and Kiệt still need to confirm the database boundary and lock order shared by reschedule, cancel and attempt creation/settlement. Send email through [07](07-reminders.md) after commit.
- **Slot held.** Commit `booked` and `deposit_paid`, consume the verified payment once, create one assigned shoot job and one edit job, add exactly one makeup job when the service requires it, and enqueue one reminder. The edit job uses the recorded editor and has null times and room. The reminder uses the makeup start when applicable and the shoot start otherwise.
- **Timely deposit verified but slot taken.** Keep payment `succeeded` and booking `awaiting_deposit / deposit_paid`. Preserve the deposit and expose `reservationFailure` with a readable clash reason in [06](06-payments.md). This case creates zero slots, jobs or reminders. Admin can recover the same booking. The reservation failure remains useful as payment history after recovery. Show it as an unresolved booking problem only while the booking still awaits a slot.
- **Paid recovery.** Apply a free G10 schedule directly once the customer and Admin have discussed the move. Use the same booking code, package/price snapshot, recorded extras, makeup requirement, editor and original deposit. Commit `booked` with jobs and reminder once. On `409 CLASH`, keep the prior date, state and deposit. A repeated request and a repeated payment result must not add money, jobs or reminders. A requested change of package follows cancellation and a new consultation/booking. The studio handles any refund separately.

### Remaining-payment interface with Staff and gallery

[06](06-payments.md) uses a saved nonempty selection and all shoot jobs `done` to open the remaining payment on a booked, deposit-paid booking. A pending 70% attempt before `expiresAt` blocks moving a shoot or makeup job from `done` to another status. [08](08-jobs.md) will return `409 CONFLICT` with a reason and `details.retryAt` for that transition. When the attempt fails or expires, backward transitions are again available subject to the existing job guards. Moving a shoot job back below `done` blocks another 70% initiation.

A timely success locks shoot/makeup updates and the photo selection saved most recently at settlement. Staff can start the edit then. Kiệt and Hưng to confirm eligibility when makeup is still unfinished, exact Staff lock data in 08 and how 06 and 08 share the pending deadline. Late verified receipts do not count as settlement for these rules.

## PATCH /api/bookings/:code

- **Roles:** admin.
- **Path:** code, required booking code GS- followed by digits. **Query:** none.
- **Body:**

| Field | Type | Required | Limits |
|---|---|---|---|
| `date` | string | yes | Real YYYY-MM-DD; past dates allowed |
| `items` | ScheduleItemInput[] | yes | 1–4 items, validated exactly as file 04: kind makeup/shoot, HH:mm end > start, existing staffId and roomId (null allowed for makeup) |

- **200 OK** returns `{booking: Booking}`. Write date/items directly, with no new proposal or acceptance through the API. Apply current opening hours and the resource check from [04](04-availability.md), excluding only the same booking internally. Existing job IDs, status, notes and progress are preserved. Update scheduled jobs' date/time and assignments, and preserve the edit job's assignment and null schedule fields.
- Allow a move on `awaiting_deposit` or `booked` before the shoot starts and before full payment, subject to the active-payment guard. An unpaid booking keeps its unreserved status. A paid-but-clashed booking follows paid recovery. An already reserved booking replaces its schedule and associated jobs/reminder atomically.
- **Errors** include inherited 401/403/500, `400 VALIDATION` with date/items.*, `404 NOT_FOUND` for a missing booking, `409 CONFLICT` for the payment lock, cancelled/completed, paid_in_full, a shoot job in_progress/done, or a mismatch with the agreed service scope. Resource conflicts return `409 CLASH` with details.
- For the mapping in [05](05-bookings.md#schedule-and-deposit-handoff), keep one slot per scheduled kind. A move preserves the existing `J-<code>-<kind>` IDs and progress. A paid recovery provisions any jobs that had not been created, using those same deterministic IDs. Reject changes that add, remove or repeat a kind with `409 CONFLICT`, including during recovery. Supporting repeated kinds would require a `schedule_item_id` or another stable slot key agreed at M2. Staff and room changes on those slots go through the same skill, hours and clash rules.
- A reschedule keeps the service scope defined by the booking's package and recorded extras, whether unpaid, paid but waiting for a free slot, or already booked. A mismatch with the makeup/shoot requirements in file 05 returns 409 CONFLICT before checking for clashes. A valid move recalculates the reminder using the new actual start.

## POST /api/bookings/:code/cancel

- **Roles:** admin.
- **Path:** code, required booking code GS- followed by digits. **Query:** none.
- **Body:**

| Field | Type | Required | Limits |
|---|---|---|---|
| `reason` | string | yes | 5–500 characters; non-blank |

- **200 OK** returns `{booking: Booking}` with `status: "cancelled"` and releases its occupied resources. Preserve recorded payments and amounts. The studio handles refunds outside the app. `reason` is input. The Booking response keeps its existing shape.
- Only awaiting_deposit/booked may become cancelled, subject to the live-payment guard. Keep jobs, their progress/notes and all payments/amounts. The conversation remains scheduled with the same booking code and message/proposal history. A new booking requires a new request in a separate conversation. Staff reads remain available while writes after cancellation are blocked.
- **Errors** include inherited 401/403/500, `400 VALIDATION` with `fields.reason`, `404 NOT_FOUND` for a missing booking and `409 CONFLICT` for an active payment or a cancelled/completed booking. An active payment supplies `details.retryAt` as above.

## PUT /api/bookings/:code/final-link

- **Roles:** admin.
- **Path:** code, required booking code GS- followed by digits. **Query:** none.
- **Body:**

| Field | Type | Required | Limits |
|---|---|---|---|
| `url` | string | yes | Absolute https:// URL, maximum 500 characters (TV3 plan; confirm with team) |

- **200 OK** returns `{booking: Booking}` with `finalLink` set to `url`. The booking stays `booked` and `paid_in_full` until the customer receives the photos via [11](11-receive.md).
- **Errors:** inherited 401/403/500; 400 VALIDATION with fields.url; 404 NOT_FOUND for missing booking; 409 CONFLICT with a reason unless booking is booked, paid_in_full and its edit job is done. Admin reads the reasons through GET booking detail (05). Saving never completes the booking or conversation.

## Reminder updates (R04 / cancellation part of R05)

For a newly reserved or changed booking, use makeup start if required and shoot start otherwise. Subtract `reminderHoursBefore` in [07](07-reminders.md) from that local milestone. With lead 24 hours and the date 24/10/2026, makeup at 13:00 gives `2026-10-23T13:00:00+07:00` and a shoot-only booking at 14:00 gives `2026-10-23T14:00:00+07:00`. Use the booking code, date and time in the account and email copy. Include the location in the email. A due reminder is available in the account and queued for the next dispatch run.

A reschedule replaces any queued reminder with one based on the new appointment and current settings. Keep `sent` and `failed` history. When the time has passed, the next dispatch handles the new due reminder. Repeating the same schedule keeps one reminder for that version. Cancellation stops queued reminders and preserves history. Commit the changes with the schedule update. Kiệt to confirm the schedule-version key and idempotent SMTP dispatch in [07](07-reminders.md).

### Seed needed for these examples

| Fixture | Required state on reset |
|---|---|
| `GS-1021` | Existing booked 24/10 fixture from [04](04-availability.md). For the paid-recovery scenario, its shoot job is `todo` and it has no active payment. |
| `GS-1023` | Hân's Premium booking on 25/10, makeup 13:00–14:00 with Mai and shoot 14:00–16:00 with Tuấn/Phòng B. Starts `awaiting_deposit / unpaid`, no jobs, no pending payment. |
| `GS-1017` | Planned PA4 fixture for Linh on a separate date (proposed 17/10). Use Premium with makeup. Seed `booked / deposit_paid`, a nonempty saved selection from valid previews, Mai's makeup and Tuấn's shoot `done`, and Tuấn's edit `todo`. Final link is null. |
| `GS-1018` | Planned PA4 fixture for Linh on a separate date (proposed 16/10). Premium with `ex-makeup`, `booked / paid_in_full`, 30 selected photos, all three jobs `done` and final link null. Use Mai 13:00–14:00 and Tuấn/Phòng B 14:00–16:00. |

Hưng to confirm GS-1017/1018, their distinct booked threads, assignments and consistent payment/selection histories. These two fixtures are in the PA4 plan and absent from the PA3 seed. Keep their codes below GS-1024 and dates away from the story's slot. Run the GS-1023 examples on their own from existing data until the delivery fixtures are available. A paid-but-unedited delivery case requires a separate runner fixture or a verified 70% payment starting from GS-1017.

## Examples — direct Admin changes

The first schedule request conflicts with Mai's GS-1021 interval. The next uses a free time for GS-1023. Cancel it and retry cancellation in this file's own sequence.

```http
PATCH /api/bookings/GS-1023
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "date": "2026-10-24",
  "items": [
    {
      "kind": "makeup",
      "start": "09:00",
      "end": "10:00",
      "staffId": "u-mai",
      "roomId": null
    },
    {
      "kind": "shoot",
      "start": "10:00",
      "end": "12:00",
      "staffId": "u-tuan",
      "roomId": "r-b"
    }
  ]
}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": {
    "code": "CLASH",
    "message": "Mai bận 08:00–12:00 nên makeup 09:00–10:00 bị trùng",
    "fields": {},
    "details": {
      "clashes": [
        {
          "itemIndex": 0,
          "resource": {
            "id": "u-mai",
            "name": "Mai",
            "type": "staff"
          },
          "busyFrom": "08:00",
          "busyTo": "12:00",
          "reason": "Mai bận 08:00–12:00 nên makeup 09:00–10:00 bị trùng"
        }
      ],
      "suggestions": [
        {
          "date": "2026-10-24",
          "label": "Makeup 13:00–14:00 với Mai · Chụp 14:00–16:00 với Tuấn · Phòng B",
          "items": [
            {
              "kind": "makeup",
              "start": "13:00",
              "end": "14:00",
              "staffId": "u-mai",
              "roomId": null
            },
            {
              "kind": "shoot",
              "start": "14:00",
              "end": "16:00",
              "staffId": "u-tuan",
              "roomId": "r-b"
            }
          ]
        },
        {
          "date": "2026-10-24",
          "label": "Makeup 14:00–15:00 với Mai · Chụp 15:00–17:00 với Tuấn · Phòng B",
          "items": [
            {
              "kind": "makeup",
              "start": "14:00",
              "end": "15:00",
              "staffId": "u-mai",
              "roomId": null
            },
            {
              "kind": "shoot",
              "start": "15:00",
              "end": "17:00",
              "staffId": "u-tuan",
              "roomId": "r-b"
            }
          ]
        },
        {
          "date": "2026-10-25",
          "label": "25/10 · Makeup 09:00–10:00 với Mai · Chụp 10:00–12:00 với Tuấn · Phòng B",
          "items": [
            {
              "kind": "makeup",
              "start": "09:00",
              "end": "10:00",
              "staffId": "u-mai",
              "roomId": null
            },
            {
              "kind": "shoot",
              "start": "10:00",
              "end": "12:00",
              "staffId": "u-tuan",
              "roomId": "r-b"
            }
          ]
        }
      ]
    }
  }
}
```

```http
PATCH /api/bookings/GS-1023
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "date": "2026-10-25",
  "items": [
    {
      "kind": "makeup",
      "start": "09:00",
      "end": "10:00",
      "staffId": "u-mai",
      "roomId": null
    },
    {
      "kind": "shoot",
      "start": "10:00",
      "end": "12:00",
      "staffId": "u-tuan",
      "roomId": "r-b"
    }
  ]
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "booking": {
    "code": "GS-1023",
    "customer": {
      "id": "u-han",
      "name": "Lê Ngọc Hân"
    },
    "conversationId": "c-han",
    "serviceName": "Tốt nghiệp",
    "shootType": "Tốt nghiệp cá nhân",
    "package": {
      "id": "pkg-tn-premium",
      "name": "Gói Tốt nghiệp Premium",
      "durationHours": 2,
      "editedPhotos": 30
    },
    "extras": [
      {
        "id": "ex-makeup",
        "name": "Makeup"
      }
    ],
    "date": "2026-10-25",
    "requestedTime": null,
    "items": [
      {
        "kind": "makeup",
        "start": "09:00",
        "end": "10:00",
        "staff": {
          "id": "u-mai",
          "name": "Mai"
        },
        "room": null
      },
      {
        "kind": "shoot",
        "start": "10:00",
        "end": "12:00",
        "staff": {
          "id": "u-tuan",
          "name": "Tuấn"
        },
        "room": {
          "id": "r-b",
          "name": "Phòng B"
        }
      }
    ],
    "price": 1800000,
    "deposit": 540000,
    "remaining": 1260000,
    "status": "awaiting_deposit",
    "paymentStatus": "unpaid",
    "selection": {
      "limit": 30,
      "selectedCount": 0
    },
    "finalLink": null,
    "createdAt": "2026-10-20T16:00:00+07:00"
  }
}
```

```http
POST /api/bookings/GS-1023/cancel
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "reason": "Khách xin hủy vì thay đổi kế hoạch cá nhân."
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "booking": {
    "code": "GS-1023",
    "customer": {
      "id": "u-han",
      "name": "Lê Ngọc Hân"
    },
    "conversationId": "c-han",
    "serviceName": "Tốt nghiệp",
    "shootType": "Tốt nghiệp cá nhân",
    "package": {
      "id": "pkg-tn-premium",
      "name": "Gói Tốt nghiệp Premium",
      "durationHours": 2,
      "editedPhotos": 30
    },
    "extras": [
      {
        "id": "ex-makeup",
        "name": "Makeup"
      }
    ],
    "date": "2026-10-25",
    "requestedTime": null,
    "items": [
      {
        "kind": "makeup",
        "start": "09:00",
        "end": "10:00",
        "staff": {
          "id": "u-mai",
          "name": "Mai"
        },
        "room": null
      },
      {
        "kind": "shoot",
        "start": "10:00",
        "end": "12:00",
        "staff": {
          "id": "u-tuan",
          "name": "Tuấn"
        },
        "room": {
          "id": "r-b",
          "name": "Phòng B"
        }
      }
    ],
    "price": 1800000,
    "deposit": 540000,
    "remaining": 1260000,
    "status": "cancelled",
    "paymentStatus": "unpaid",
    "selection": {
      "limit": 30,
      "selectedCount": 0
    },
    "finalLink": null,
    "createdAt": "2026-10-20T16:00:00+07:00"
  }
}
```

### Final-link fixture examples

GS-1017 still owes the remaining payment. GS-1018 is ready for delivery. An authenticated customer cannot put a link, even on their own booking.

```http
PUT /api/bookings/GS-1017/final-link
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"url":"https://drive.example.com/gs-1017"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"CONFLICT","message":"Chờ khách thanh toán đủ trước khi lưu link.","fields":{},"details":null}}
```

```http
PUT /api/bookings/GS-1018/final-link
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"url":"https://drive.example.com/gs-1018"}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"Bạn không có quyền truy cập mục này","fields":{},"details":null}}
```

```http
PUT /api/bookings/GS-1018/final-link
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"url":"https://drive.example.com/gs-1018"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "booking": {
    "code": "GS-1018",
    "customer": {
      "id": "u-linh",
      "name": "Linh"
    },
    "conversationId": "…",
    "serviceName": "Tốt nghiệp",
    "shootType": "Tốt nghiệp cá nhân",
    "package": {
      "id": "pkg-tn-premium",
      "name": "Gói Tốt nghiệp Premium",
      "durationHours": 2,
      "editedPhotos": 30
    },
    "extras": [
      {
        "id": "ex-makeup",
        "name": "Makeup"
      }
    ],
    "date": "2026-10-16",
    "requestedTime": null,
    "items": [
      {
        "kind": "makeup",
        "start": "13:00",
        "end": "14:00",
        "staff": {
          "id": "u-mai",
          "name": "Mai"
        },
        "room": null
      },
      {
        "kind": "shoot",
        "start": "14:00",
        "end": "16:00",
        "staff": {
          "id": "u-tuan",
          "name": "Tuấn"
        },
        "room": {
          "id": "r-b",
          "name": "Phòng B"
        }
      }
    ],
    "price": 1800000,
    "deposit": 540000,
    "remaining": 1260000,
    "status": "booked",
    "paymentStatus": "paid_in_full",
    "selection": {
      "limit": 30,
      "selectedCount": 30
    },
    "finalLink": "https://drive.example.com/gs-1018",
    "createdAt": "…"
  }
}
```

On a separate run where the fixture is paid in full and its edit job is still `todo` or `in_progress`, the same valid PUT returns `409 CONFLICT` with `Chờ việc chỉnh ảnh hoàn thành trước khi lưu link.` After Staff completes the job through [08](08-jobs.md), the Admin request succeeds. The link is used by [11](11-receive.md) when the customer receives the photos.

### Repeated cancellation

```http
POST /api/bookings/GS-1023/cancel
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "reason": "Khách xin hủy vì thay đổi kế hoạch cá nhân."
}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": {
    "code": "CONFLICT",
    "message": "Booking đã hoàn thành hoặc đã hủy",
    "fields": {},
    "details": null
  }
}
```


### Payment scenarios after separate resets

Use these scenarios with the PA4 payment adapter in the test runner or the verified sandbox flow in 06. Complete the starting attempts with the real sandbox verification path for the later integration check. The core examples above require no gateway. Each row starts from the fixture table and does not inherit any earlier terminal state.

| Case | Setup, requests and expected result |
|---|---|
| 30% lock and expiry | As Hân, `POST /api/bookings/GS-1023/payments` with `{"kind":"deposit"}`. Capture the returned payment ID and deadline. Before expiry, repeat the valid 25/10 PATCH above and send `POST /api/bookings/GS-1023/cancel` with `{"reason":"Khách xin hủy vì đổi kế hoạch."}`. Both return `409 CONFLICT` with the same `details.retryAt`. At the deadline, the PATCH is eligible under the ordinary rules. Cancel then succeeds on the unpaid booking. An early gateway failure also removes the payment lock. |
| 70% lock and expiry | As Linh, `POST /api/bookings/GS-1017/payments` with `{"kind":"remaining"}`. As Thảo, send the valid 25/10 PATCH body above to GS-1017 and use the same cancellation body. Both return `409` with `details.retryAt`. PATCH explains that the shoot job is done and cancellation explains the active payment. As Tuấn or Mai, `PATCH /api/jobs/:id` with `{"status":"in_progress"}` on the assigned done shoot or makeup job of GS-1017 also returns `409` with that deadline. At expiry/failure, with the shoot still done, G10 PATCH returns `409` for that reason with null details. The cancellation can succeed if the booking remains eligible. In a separate run, reverse the shoot job after expiry/failure to verify another 70% attempt is blocked until the shoot is done again. |
| Late capture of either kind | Start the applicable attempt above. In a controlled 15-minute example, create at 14:00, use a verified gateway capture at 14:14, then receive the result at 14:17 for `expiresAt` 14:15. Also run with receipt at exactly 14:15. Read `GET /api/payments/:id` for `failed` and Admin booking detail for an entry labeled **Nhận sau hạn**. Replay the result and check that only one reconciliation item exists. Repeat after cancellation at expiry. The booking stays cancelled and keeps its prior applied totals. |
| Recovery after a timely verified deposit with a clash | Start Hân's GS-1023 deposit. Before confirming it, as Thảo `PATCH /api/bookings/GS-1021` using contender body A below. The other booking is awaiting deposit, so the move can occupy Mai. Confirm Hân's deposit within its deadline. Read the payment by its returned ID for `succeeded` and `reservationFailure`, and read GS-1023 for `awaiting_deposit / deposit_paid`. Send body B to GS-1023 for `409 CLASH`, then body C for `200` and `booked / deposit_paid` on GS-1023 with the same amount, package, extras and editor. Check three jobs and one reminder on GS-1023 after C and no new rows after repeating C. Use Tuấn as the stored GS-1023 editor in the seeded history. Hưng to confirm this assignment for the recovery fixture. |

For the 70% fixture, use its seeded job IDs discovered through the assignees' [job lists](08-jobs.md#get-apijobs). For both attempts, the payment create route and result read already exist in [06](06-payments.md). Kiệt owns the sandbox verification request shape. The server's actual response to any verified result and exact trace still await that contract. An isolated HTTP runner may use a controlled clock. These sequences require no PA3 simulation route.

Example response for a cancellation blocked by an open payment through the controlled 14:15 deadline. For a reschedule that is also blocked by a done shoot, the response keeps the same deadline and `409` while its message explains `Việc chụp ảnh đã bắt đầu hoặc đã hoàn thành.`

```json
{"error":{"code":"CONFLICT","message":"Khách đang thanh toán. Vui lòng thử lại sau khi giao dịch hết hạn.","fields":{},"details":{"retryAt":"2026-12-03T14:15:00+07:00"}}}
```

Illustrative entry in the proposed Admin-only `lateCaptures` array after the late 30% result.

```json
{"paymentId":"PAY-1","gatewayTransactionId":"txn-DEMO-001","kind":"deposit","amount":540000,"expiresAt":"2026-12-03T14:15:00+07:00","receivedAt":"2026-12-03T14:17:00+07:00"}
```

Recovery body A for `PATCH /api/bookings/GS-1021`.

```json
{"date":"2026-10-25","items":[{"kind":"makeup","start":"13:00","end":"17:00","staffId":"u-mai","roomId":null},{"kind":"shoot","start":"13:00","end":"17:00","staffId":"u-ha","roomId":"r-a"}]}
```

Recovery bodies B and C, in that order, for `PATCH /api/bookings/GS-1023`.

```json
{"date":"2026-10-25","items":[{"kind":"makeup","start":"13:00","end":"14:00","staffId":"u-mai","roomId":null},{"kind":"shoot","start":"14:00","end":"16:00","staffId":"u-tuan","roomId":"r-b"}]}
```

```json
{"date":"2026-10-25","items":[{"kind":"makeup","start":"17:00","end":"18:00","staffId":"u-mai","roomId":null},{"kind":"shoot","start":"18:00","end":"20:00","staffId":"u-tuan","roomId":"r-b"}]}
```

## Changes

- 2026-12-03 — PR #44 follow-up. Record the confirmed order of the two PATCH guards and reuse `J-<code>-<kind>` through reschedule and paid recovery. Keep cancelled jobs readable. Review the shared transaction and 70% job-lock contract with Hưng and Kiệt before implementation. Use a paid-but-clashed fixture for recovery and an active 70% attempt with a done shoot to verify both reasons.

- 2026-12-03 — PA4 M1/M2 draft for B4.1–3, B4.7–8, B4.11–13, BS.1 and the 03/12 payment decisions. Specify both payment locks and the receipt-time cutoff, preserve Kiệt's priority for booking/shoot reasons, separate the Admin late capture from applied totals, and define same-code paid recovery, job/reminder effects and final-link eligibility. Use GS-1021/1023 from seed and the planned GS-1017/1018 fixtures. Kiệt to confirm gateway TTL, the shared 06 fields and reminders. Hưng to confirm fixtures, Admin detail and stable slot/job IDs with Kiệt.

- 2026-11-30: PO resubmission §§1, 3, 4. Keep the booking's makeup/shoot requirements during rescheduling and paid recovery, and recalculate the reminder from the new schedule.

- 2026-11-27: Integrate B4.1 paid-deposit recovery with QA9 confirmation on the new schedule. Document atomic failure behavior, retry behavior and the PA#3 job mapping limitation.

- 2026-11-27: QA10 integration review after QA8. Describe the pending payment and confirmation handoffs and distinguish their API acceptance scenarios from the current interim guards.

- 2026-11-27: QA10. B2.2 keeps one booking per conversation. B4.1 supersedes the earlier B1.8 recovery path. B4.2–4/B4.7 and BS.1 specify payment and schedule guards. B4.11 requires full payment and a completed edit job before final-link delivery.

- 2026-11-24: integrate TV2 reminder helpers for R04 and R05 after validation; retain sent history on reschedule and cancellation. (TV3)

- 2026-11-23: R03 direct date/items rescheduling (PO decision, plan 2.5); R05 retain jobs/payments, repeated cancel 409 and scheduled conversation; R07 fresh replacement (group choices, plan 2.7). Record pending TV1 job mapping and TV2 reminder handoff; shared shapes unchanged.


- 2026-11-20: first version: three admin endpoints; p-3 acceptance before apply; recheck and job synchronization; cancel and HTTPS final link. Owner: TV3 Lê Công Minh Nhựt (24120211).
