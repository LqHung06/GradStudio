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

- Use the VNPAY sandbox configuration in TV2's PA4 contract 06 at `8a6aca6`. Both `deposit` and `remaining` attempts use 15 minutes from creation. `Payment.expiresAt` and `vnp_ExpireDate` sent to the gateway represent the same instant in Asia/Ho_Chi_Minh. Kiệt's standalone M1 script exercised that configuration on `sandbox.vnpaytest.vn` with return URL `http://localhost:4173/thanh-toan/ket-qua`. It recorded a 540,000 VND deposit success with response and transaction status `00`, matching merchant and valid signature, and a customer cancellation with response `24`. HTTP integration with Express, an actual 70% capture, the expiry boundary, repeated results and late reconciliation remain to verify. Hưng still needs to confirm the preview/proxy return with the PA4 server. [Kiệt's spike log at `8a6aca6`](https://github.com/LqHung06/GradStudio/blob/8a6aca606621ff6f54e0d8c79b7d68769bb82375/AI-LOG.md#L1304)
- A pending attempt is active while server time is strictly before `expiresAt`. For `PATCH /api/bookings/:code`, use `rescheduleBlockedReason` as the primary `409` message when booking state or shoot progress already blocks the write. Otherwise the active-payment lock supplies the reason. Include `details.retryAt` whenever a payment lock is also active, even if the message describes the booking or shoot. It is the same instant as `Payment.expiresAt`. If several active legacy attempts remain, report the last deadline. At expiry or earlier settlement/failure only the payment lock ends. If shoot progress still blocks the move, PATCH uses the same reason and returns `details: null`. Kiệt to confirm this combined response in 06. Hưng to confirm the `details` shape in the shared README and how [08](08-jobs.md) reads that deadline. [TV2 lock handoff](https://github.com/LqHung06/GradStudio/blob/8a6aca606621ff6f54e0d8c79b7d68769bb82375/docs/api/06-payments.md#cross-member-locks-tv1--tv3-handoff)
- The draft Admin detail in [05](05-bookings.md#admin-payment-data-for-pa4-review) exposes the primary reasons and the current payment deadline. G10 write handlers evaluate both guards at request time.
- Use the server receipt time of a result that passes verification. A newly verified capture for an unapplied attempt goes to reconciliation if the result arrives at or after `expiresAt` or the booking has already been cancelled. For example, capture at 14:14 with expiry at 14:15 and verified receipt at 14:17 leaves the payment `failed`. An on-time result already applied stays settled if replayed after expiry. A repeated late result reuses the saved capture. [TV2 payment confirmation contract](https://github.com/LqHung06/GradStudio/blob/8a6aca606621ff6f54e0d8c79b7d68769bb82375/docs/api/06-payments.md#post-apipaymentsconfirm)
- Record actual verified money once and leave booking state and applied totals intact, including after cancellation. The late capture creates no reservation, jobs or reminders and does not lock photo selection or open editing. The customer can start another attempt if still eligible. For `received_after_expiry`, Admin detail shows **Nhận sau hạn**, the receipt amount and the note **Studio xử lý hoàn tiền ngoài hệ thống** for both 30% and 70%. **Tổng đã thanh toán** follows the booking's applied payment status and snapshot amounts. Admin reads the receipts from the `lateCaptures` array in booking detail. The array projects the same `Payment.lateCapture` that Admin can inspect via `GET /api/payments/:id`. The receipt time and the gateway's payment time are distinct fields.

## Reservation transaction and handoffs

- G7 supplies a timely, verified 30% result to the reservation operation. G10 uses the same operation when Admin gives an existing paid-but-clashed booking a new schedule. Pass the booking code, owner, date, ordered slot IDs/kinds with start/end and assigned staff/room IDs, editor ID, snapshotted makeup requirement and deposit reference. Hưng and Kiệt to confirm the internal slot IDs and transaction interface. The HTTP items keep the documented schedule shapes.
- In the same database transaction, serialize writes to the booking/payment state and take locks on affected staff and room keys for the relevant studio dates in a stable order. Use a lock key that exists even for a free slot, and take the old and new keys for moves. Recheck half-open overlaps under the locks before committing. The M2 proposal commits booking and payment changes, resource reservations, jobs and reminder queue writes together. Hưng and Kiệt still need to confirm the database boundary and lock order shared by reschedule, cancel and attempt creation/settlement. Send email through [07](07-reminders.md) after commit.
- **Slot held.** Commit `booked` and `deposit_paid`, consume the verified payment once, create one assigned shoot job and one edit job, add exactly one makeup job when the service requires it, and enqueue one reminder. The edit job uses the recorded editor and has null times and room. The reminder uses the makeup start when applicable and the shoot start otherwise.
- **Timely deposit verified but slot taken.** Keep payment `succeeded` and booking `awaiting_deposit / deposit_paid`. Preserve the deposit and expose `reservationFailure` with a readable clash reason in [06](06-payments.md). This case creates zero slots, jobs or reminders. Admin can recover the same booking. The reservation failure remains useful as payment history after recovery. Show it as an unresolved booking problem only while the booking still awaits a slot.
- **Paid recovery.** Apply a free G10 schedule directly once the customer and Admin have discussed the move. Use the same booking code, package/price snapshot, recorded extras, makeup requirement, editor and original deposit. Commit `booked` with jobs and reminder once. On `409 CLASH`, keep the prior date, state and deposit. A repeated request and a repeated payment result must not add money, jobs or reminders. A requested change of package follows cancellation and a new consultation/booking. The studio handles any refund separately.

### Remaining-payment interface with Staff and gallery

TV2 contract 06 opens the remaining payment for a `booked / deposit_paid` booking with a saved nonempty selection and all shoot jobs `done`. When the booking's snapshotted service requires makeup, all makeup jobs must also be `done`. A shoot-only booking requires only its shoot jobs to be `done`. Starting an attempt before these conditions hold returns `409 CONFLICT`. [TV2 remaining-payment eligibility](https://github.com/LqHung06/GradStudio/blob/8a6aca606621ff6f54e0d8c79b7d68769bb82375/docs/api/06-payments.md#post-apibookingscodepayments)

A pending 70% attempt before `expiresAt` blocks moving a shoot or makeup job out of `done`. [08](08-jobs.md) returns `409 CONFLICT` and `details.retryAt` for that transition. After failure or expiry, backward transitions are again available subject to the existing Staff guards. A new attempt is blocked if a required job goes back below `done`. Timely settlement locks those jobs and the most recent saved selection and opens editing. Hưng to align the Staff guard and post-expiry transitions in 08 with the eligibility in 06.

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
| `GS-1017` | Planned PA4 fixture for Linh on a separate date (proposed 17/10). Use Premium with makeup, `booked / deposit_paid`, seeded previews and `selectedCount: 0` at reset as in 06/09. For the 70% lock case use Mai's makeup and Tuấn's shoot in `done`, and Tuấn's edit in `todo`. Final link is null. |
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
| 70% eligibility with makeup | As Linh, save `{"photoIds":["ph-1017-01"]}` via `PUT /api/bookings/GS-1017/selection`. As Mai, `PATCH /api/jobs/:id` on her assigned makeup job with `{"status":"in_progress"}` while the shoot stays `done`. Linh sends `POST /api/bookings/GS-1017/payments` with `{"kind":"remaining"}` and receives `409 CONFLICT`. Mai sets the makeup job back to `done`. Linh retries and receives `201`. Use a shoot-only booking with a saved selection and done shoot as a separate positive control. |
| 70% lock and expiry | As Linh, first save `{"photoIds":["ph-1017-01"]}` via `PUT /api/bookings/GS-1017/selection`, then `POST /api/bookings/GS-1017/payments` with `{"kind":"remaining"}`. As Thảo, send the valid 25/10 PATCH body above to GS-1017 and use the same cancellation body. Both return `409` with `details.retryAt`. PATCH explains that the shoot job is done and cancellation explains the active payment. As Tuấn or Mai, `PATCH /api/jobs/:id` with `{"status":"in_progress"}` on the assigned done shoot or makeup job of GS-1017 also returns `409` with that deadline. At expiry/failure, with the shoot still done, G10 PATCH returns `409` for that reason with null details. The cancellation can succeed if the booking remains eligible. In separate runs, reverse either required job after expiry/failure and check that another 70% attempt returns `409` until that job is done again. |
| Late capture of either kind | Start the applicable attempt above. In a controlled 15-minute example, create at 14:00, use a verified gateway capture at 14:14, then receive the result at 14:17 for `expiresAt` 14:15. Also run with receipt at exactly 14:15. Read `GET /api/payments/:id` for `failed` and Admin booking detail for an entry labeled **Nhận sau hạn**. Replay the result and check that only one reconciliation item exists. Open Admin detail for each kind and verify the receipt amount, the refund note and the unchanged applied total. For GS-1023 a late deposit leaves 0 VND applied. For GS-1017 a late 70% attempt leaves only the seeded 540,000 VND deposit applied. Read both bookings as their owners and GS-1017 as its assigned Staff member Tuấn. Confirm the reconciliation array is absent. GS-1023 still has no Staff jobs at this point, so Tuấn gets `404`. Repeat after cancellation at expiry. The booking stays cancelled and keeps its prior applied totals. |
| Recovery after a timely verified deposit with a clash | Start Hân's GS-1023 deposit. Before confirming it, as Thảo `PATCH /api/bookings/GS-1021` using contender body A below. The other booking is awaiting deposit, so the move can occupy Mai. Confirm Hân's deposit within its deadline. Read the payment by its returned ID for `succeeded` and `reservationFailure`, and read GS-1023 for `awaiting_deposit / deposit_paid`. Send body B to GS-1023 for `409 CLASH`, then body C for `200` and `booked / deposit_paid` on GS-1023 with the same amount, package, extras and editor. Check three jobs and one reminder on GS-1023 after C and no new rows after repeating C. Use Tuấn as the stored GS-1023 editor in the seeded history. Hưng to confirm this assignment for the recovery fixture. |

For the 70% fixture, use its seeded job IDs discovered through the assignees' [job lists](08-jobs.md#get-apijobs). TV2's PA4 contract 06 at `8a6aca6` defines the create, result read and server confirmation requests for both payment kinds. An isolated HTTP runner may use a controlled clock. Verify these sequences with the PA4 server and seed once integrated. [TV2 payment handoff](https://github.com/LqHung06/GradStudio/blob/8a6aca606621ff6f54e0d8c79b7d68769bb82375/docs/api/06-payments.md)

Example `409` for a cancellation blocked by an open payment through the controlled 14:15 deadline.

```json
{"error":{"code":"CONFLICT","message":"Khách đang thanh toán. Vui lòng thử lại sau khi giao dịch hết hạn.","fields":{},"details":{"retryAt":"2026-12-03T14:15:00+07:00"}}}
```

Example `409` for a reschedule blocked by both a done shoot and the same open payment. When the attempt expires and the shoot still blocks the move, the message stays the same and `details` is null.

```json
{"error":{"code":"CONFLICT","message":"Việc chụp ảnh đã bắt đầu hoặc đã hoàn thành.","fields":{},"details":{"retryAt":"2026-12-03T14:15:00+07:00"}}}
```

Proposed Admin booking-detail field after the late 30% result. The entry uses the authenticated Admin payment view's `lateCapture` object.

```json
{
  "lateCaptures": [
    {
      "paymentId": "PAY-1",
      "kind": "deposit",
      "expiresAt": "2026-12-03T14:15:00+07:00",
      "lateCapture": {
        "status": "received_after_expiry",
        "label": "Nhận sau hạn",
        "amount": 540000,
        "gatewayTransactionNo": "12345678",
        "gatewayPayDate": "20261203141400",
        "receivedAt": "2026-12-03T14:17:00+07:00"
      }
    }
  ]
}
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

- 2026-12-10 — PO confirmed that Studio handles expired captures outside the app. Show the existing Admin-only receipt, amount and reimbursement note for both payment kinds. Verify receipt deduplication and the unchanged applied total on seeded GS-1023 and GS-1017. Keep the original deposit and booking code through recovery of an on-time capture with a scheduling clash.

- 2026-12-03 — Match the TV2 handoff at `8a6aca6`. Use 15 minutes for both payment kinds and cite the scope of the M1 sandbox spike. Check makeup completion before 70% when the booking calls for it, preserve the primary shoot reason plus the active payment deadline, and project TV2's late-capture record for Admin. Prepare GS-1017 with a saved selection through the API before the payment scenario. Kiệt to confirm the combined lock and Admin projection. Hưng to confirm the shared response, Staff guard and PA4 seed.

- 2026-12-03 — PR #44 follow-up. Record the confirmed order of the two PATCH guards and reuse `J-<code>-<kind>` through reschedule and paid recovery. Keep cancelled jobs readable. Review the shared transaction and 70% job-lock contract with Hưng and Kiệt before implementation. Use a paid-but-clashed fixture for recovery and an active 70% attempt with a done shoot to verify both reasons.

- 2026-12-03 — PA4 M1/M2 draft for B4.1–3, B4.7–8, B4.11–13, BS.1 and the 03/12 payment decisions. Specify both payment locks and the receipt-time cutoff, preserve Kiệt's priority for booking/shoot reasons, separate the Admin late capture from applied totals, and define same-code paid recovery, job/reminder effects and final-link eligibility. Use GS-1021/1023 from seed and the planned GS-1017/1018 fixtures. Kiệt to confirm gateway TTL, the shared 06 fields and reminders. Hưng to confirm fixtures, Admin detail and stable slot/job IDs with Kiệt.

- 2026-11-30: PO resubmission §§1, 3, 4. Keep the booking's makeup/shoot requirements during rescheduling and paid recovery, and recalculate the reminder from the new schedule.

- 2026-11-27: Integrate B4.1 paid-deposit recovery with QA9 confirmation on the new schedule. Document atomic failure behavior, retry behavior and the PA#3 job mapping limitation.

- 2026-11-27: QA10 integration review after QA8. Describe the pending payment and confirmation handoffs and distinguish their API acceptance scenarios from the current interim guards.

- 2026-11-27: QA10. B2.2 keeps one booking per conversation. B4.1 supersedes the earlier B1.8 recovery path. B4.2–4/B4.7 and BS.1 specify payment and schedule guards. B4.11 requires full payment and a completed edit job before final-link delivery.

- 2026-11-24: integrate TV2 reminder helpers for R04 and R05 after validation; retain sent history on reschedule and cancellation. (TV3)

- 2026-11-23: R03 direct date/items rescheduling (PO decision, plan 2.5); R05 retain jobs/payments, repeated cancel 409 and scheduled conversation; R07 fresh replacement (group choices, plan 2.7). Record pending TV1 job mapping and TV2 reminder handoff; shared shapes unchanged.


- 2026-11-20: first version: three admin endpoints; p-3 acceptance before apply; recheck and job synchronization; cancel and HTTPS final link. Owner: TV3 Lê Công Minh Nhựt (24120211).
