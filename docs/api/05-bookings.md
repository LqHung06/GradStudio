# 05 — Create, list and read bookings (G6, G7, G10)

> **Owner:** TV3 Lê Công Minh Nhựt. Every booking response uses the complete Booking from [README.md](README.md#booking).
> **PA#4 review draft, 03/12/2026.** Start this file on a fresh seed. Its example creates the proposals, responses and `GS-1024` in order.

| Method | Path | Roles |
|---|---|---|
| POST | /api/bookings | admin |
| GET | /api/bookings | customer (own), admin |
| GET | /api/bookings/:code | customer (own), admin, staff (assigned) |

## Conventions and errors

All bodies and answers are JSON. All fields of shared objects, including nulls, remain present. All endpoints below inherit these errors from [README](README.md#error-shape):

| Status | error.code | When |
|---|---|---|
| 401 | UNAUTHENTICATED | Missing or invalid token |
| 403 | FORBIDDEN | The signed-in role is not allowed |
| 500 | SERVER_ERROR | Unexpected failure, including MOCK_MODE=error |

Every error is `{"error": {"code": string, "message": string, "fields": object, "details": object or null}}`. Messages are Vietnamese; `fields` has one message per invalid field (dot/index paths), otherwise `{}`. `details` is null except CLASH, where it is `{clashes: Clash[], suggestions: Suggestion[]}`. Errors never change data or consume IDs. Unknown records return 404 NOT_FOUND; customers asking for another customer's item also get 404.

Empty list reads return 200 with `[]`. Past dates are valid. `MOCK_MODE` and its delays refer to the PA#3 mock.

### Validation proposals awaiting team confirmation

The following limits are review proposals, **not product-owner decisions**: IDs are non-empty strings of at most 100 characters; shootType is 1–120 characters; note is optional, at most 1000 characters (omitted means an empty string); extraIds is a required array of 0–20 distinct existing extra IDs. Text is 1–1000 characters as in the TV3 plan. Confirm these limits with Hưng and Kiệt before implementing validation; do not add fields to shared objects.

## Booking and price snapshot

- The booking owner is the customer owning the conversation. The server copies that customer and `conversationId` from the conversation. Thảo creates the record as Admin. Only the customer owner can accept its proposal or use G7/G9 customer actions. Staff access to detail requires an assigned job.
- Copy the date and ordered items from the conversation's current proposal accepted by its owner. With the conversation locked, recheck the linked booking, the proposal's status and `acceptedProposalId`, and validate the schedule against current opening hours. Create the booking and link the thread in one transaction. A second create conflicts even if the first booking was cancelled. A rejected create leaves the thread and its schedule intact.
- Read the catalog on the server and snapshot package ID, name, duration, edited-photo limit and price at creation. Keep the same VND amounts through catalog updates, payments and G10 changes. `deposit = Math.round(price * 0.30)` and `remaining = price - deposit`. `remaining` is the original 70% amount. `paymentStatus` indicates progress. Premium snapshots 1,800,000 VND with 540,000 VND deposit, 1,260,000 VND remaining and a limit of 30 edited photos. The create body carries catalog IDs and assignment only.
- Merge extras in the latest structured request with Admin's `extraIds`. Keep one entry per ID, with the customer's order followed by Admin's new IDs. Each entry uses the catalog ID/name. All extras are included in the package price. Thuê trang phục is recorded on the booking and has no timed resource.
- Keep the selected photo-skilled `editorId` separately from the photographer. It is visible in Admin detail and supplies the edit job. Use an explicit assignment for newly created bookings. The PA3 fallback to the photographer is for legacy bookings without an editor reference.

### Schedule and deposit handoff

The final package's `includesMakeup === true` or the effective `ex-makeup` requires a makeup slot with a qualified artist starting no later than the first shoot. Without that requirement, the booking has only shoot service on the schedule. Snapshot the resolved makeup requirement with the booking so later catalog edits cannot change what G10 must preserve. This is persisted data for G7/G8/G10. The shared Booking response still returns its full regular shape, including `requestedTime`, nullable rooms and `finalLink`. `requestedTime` records the latest structured preference when its date or start differs from the appointment's scheduled start. In that case use `{start, note}`. Use null when there is no structured preference or it matches. Earlier requests remain in the conversation history.

One booking has one shoot and, if needed, one makeup slot. Hưng confirmed the job ID `J-<code>-<kind>` for this mapping. A schedule with no shoot, a missing required makeup slot, an incompatible makeup slot or repeated kinds that cannot be mapped to jobs returns `409 CONFLICT` with instructions to send a new proposal and get agreement. This applies when Admin chooses a different package or adds an extra at G6 and the accepted schedule no longer covers it. [PR #44 review](https://github.com/LqHung06/GradStudio/pull/44#pullrequestreview-6172368182)

G6 yields `awaiting_deposit` and `unpaid`. It creates a price and schedule snapshot. A timely verified deposit triggers the resource recheck and reservation in [10](10-admin-bookings.md#reservation-transaction-and-handoffs) via [06](06-payments.md). Those operations reserve the staff and room and create jobs plus a reminder only after acquiring the slot.

The accepted date, ordered slot kind/start/end/staff/room, selected editor and resolved makeup requirement form the handoff to [08](08-jobs.md). The internal slot ID and any future `schedule_item_id` mapping for repeated kinds still need a decision. The examples use the existing ScheduleItem response.

## POST /api/bookings

- **Roles:** admin. **Path/query:** none.
- **Body:**

| Field | Type | Required | Limits |
|---|---|---|---|
| `conversationId` | string | yes | Existing conversation; proposed maximum 100 characters |
| `proposalId` | string | yes | Proposal of that conversation; proposed maximum 100 characters |
| `shootType` | string | yes | Non-blank; proposed 1–120 characters |
| `packageId` | string | yes | Existing package; proposed maximum 100 characters |
| `extraIds` | string[] | yes | Proposed 0–20 distinct existing IDs; [] allowed |
| `editorId` | string | yes | Existing staff ID with photo skill from GET /api/resources |

- **201 Created** returns `{booking: Booking}`. The booking starts `awaiting_deposit` and `unpaid`. Save its code on the conversation and preserve the accepted proposal in the history.
- **400 VALIDATION** for invalid body fields such as `editorId`, or `items.N.start/end` when opening hours no longer cover the accepted slots.
- **404 NOT_FOUND** for a missing conversation or proposal.
- **409 CONFLICT** for a linked or completed thread, a proposal belonging to a different thread, a pending/declined/superseded proposal, a non-current agreement, or a schedule incompatible with the effective services. If the customer invalidated the proposal with a structured change and no replacement has been issued, report the reason described in [03](03-conversations.md#when-a-customer-request-changes-an-agreement). An incompatible accepted schedule explains what is missing and asks for a new proposal. Inherited 401/403/500 also apply.

### Example — from a fresh seed

Use the accounts Linh and Thảo, open `c-linh` in `consulting` with no booking or proposal, and the catalog and hours in [02](02-catalog.md) and [04](04-availability.md). Hưng to keep legacy codes through GS-1023, with any new historical fixtures below that range. The first new booking is GS-1024. Manual runs use proposal IDs from their POST responses. The checker examples assume first IDs `p-1` and `p-2` from reset. Extra history for Linh may exist on other threads with bookings.

Linh first requests CV with Thuê trang phục. Thảo proposes a shoot-only schedule. The request to create from this pending proposal returns `409`.

```http
POST /api/conversations/c-linh/messages
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"text":"Mình muốn tư vấn gói CV và thuê áo cử nhân.","request":{"shootType":"Chân dung cá nhân","packageId":"pkg-cv","preferredDate":"2026-10-24","preferredTime":"09:00","extraIds":["ex-costume"]}}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"message":{"id":"…","from":"customer","author":{"id":"u-linh","name":"Linh"},"type":"request","text":"Mình muốn tư vấn gói CV và thuê áo cử nhân.","request":{"shootType":"Chân dung cá nhân","packageId":"pkg-cv","packageName":"Gói Chân dung / CV Studio","preferredDate":"2026-10-24","preferredTime":"09:00","extraIds":["ex-costume"],"extraNames":["Thuê áo cử nhân"]},"proposal":null,"at":"…"},"conversation":{"id":"c-linh","customer":{"id":"u-linh","name":"Linh"},"topic":"Gói Tốt nghiệp","status":"consulting","lastMessage":{"text":"Mình muốn tư vấn gói CV và thuê áo cử nhân.","at":"…"},"bookingCode":null,"updatedAt":"…"}}
```

```http
POST /api/conversations/c-linh/proposals
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date":"2026-10-24","items":[{"kind":"shoot","start":"14:00","end":"15:30","staffId":"u-tuan","roomId":"r-b"}],"note":"Chụp CV 14:00–15:30 với Tuấn tại Phòng B."}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"proposal":{"id":"p-1","status":"pending","date":"2026-10-24","items":[{"kind":"shoot","start":"14:00","end":"15:30","staff":{"id":"u-tuan","name":"Tuấn"},"room":{"id":"r-b","name":"Phòng B"}}],"note":"Chụp CV 14:00–15:30 với Tuấn tại Phòng B."},"message":{"id":"…","from":"studio","author":{"id":"u-thao","name":"Thảo"},"type":"proposal","text":"Chụp CV 14:00–15:30 với Tuấn tại Phòng B.","request":null,"proposal":{"id":"p-1","status":"pending","date":"2026-10-24","items":[{"kind":"shoot","start":"14:00","end":"15:30","staff":{"id":"u-tuan","name":"Tuấn"},"room":{"id":"r-b","name":"Phòng B"}}],"note":"Chụp CV 14:00–15:30 với Tuấn tại Phòng B."},"at":"…"}}
```

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"conversationId":"c-linh","proposalId":"p-1","editorId":"u-tuan","shootType":"Chân dung cá nhân","packageId":"pkg-cv","extraIds":[]}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"CONFLICT","message":"Khách chưa đồng ý giờ đề xuất này","fields":{},"details":null}}
```

After Linh accepts the shoot-only schedule, using it for either Premium with no Makeup extra or CV with the Admin adding `ex-makeup` returns the same scope error. Neither attempt consumes a booking code.

```http
PATCH /api/conversations/c-linh/proposals/p-1
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"decision":"accepted"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"proposal":{"id":"p-1","status":"accepted","date":"2026-10-24","items":[{"kind":"shoot","start":"14:00","end":"15:30","staff":{"id":"u-tuan","name":"Tuấn"},"room":{"id":"r-b","name":"Phòng B"}}],"note":"Chụp CV 14:00–15:30 với Tuấn tại Phòng B."},"conversation":{"id":"c-linh","customer":{"id":"u-linh","name":"Linh"},"topic":"Gói Tốt nghiệp","status":"scheduled","lastMessage":{"text":"Chụp CV 14:00–15:30 với Tuấn tại Phòng B.","at":"…"},"bookingCode":null,"updatedAt":"…"}}
```

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"conversationId":"c-linh","proposalId":"p-1","editorId":"u-tuan","shootType":"Tốt nghiệp cá nhân","packageId":"pkg-tn-premium","extraIds":[]}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"CONFLICT","message":"Dịch vụ đã chọn cần có ca makeup và thợ makeup. Hãy gửi đề xuất mới để khách đồng ý.","fields":{},"details":null}}
```

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"conversationId":"c-linh","proposalId":"p-1","editorId":"u-tuan","shootType":"Chân dung cá nhân","packageId":"pkg-cv","extraIds":["ex-makeup"]}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"CONFLICT","message":"Dịch vụ đã chọn cần có ca makeup và thợ makeup. Hãy gửi đề xuất mới để khách đồng ý.","fields":{},"details":null}}
```

Linh now sends a structured request for Premium at the same preferred date/time. The changed package invalidates `p-1` immediately. Thảo must use a proposal matching the new request.

```http
POST /api/conversations/c-linh/messages
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"text":"Mình đổi sang gói Tốt nghiệp Premium, có Makeup và thuê áo cử nhân.","request":{"shootType":"Tốt nghiệp cá nhân","packageId":"pkg-tn-premium","preferredDate":"2026-10-24","preferredTime":"09:00","extraIds":["ex-makeup","ex-costume"]}}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"message":{"id":"…","from":"customer","author":{"id":"u-linh","name":"Linh"},"type":"request","text":"Mình đổi sang gói Tốt nghiệp Premium, có Makeup và thuê áo cử nhân.","request":{"shootType":"Tốt nghiệp cá nhân","packageId":"pkg-tn-premium","packageName":"Gói Tốt nghiệp Premium","preferredDate":"2026-10-24","preferredTime":"09:00","extraIds":["ex-makeup","ex-costume"],"extraNames":["Makeup","Thuê áo cử nhân"]},"proposal":null,"at":"…"},"conversation":{"id":"c-linh","customer":{"id":"u-linh","name":"Linh"},"topic":"Gói Tốt nghiệp","status":"consulting","lastMessage":{"text":"Mình đổi sang gói Tốt nghiệp Premium, có Makeup và thuê áo cử nhân.","at":"…"},"bookingCode":null,"updatedAt":"…"}}
```

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"conversationId":"c-linh","proposalId":"p-1","editorId":"u-tuan","shootType":"Tốt nghiệp cá nhân","packageId":"pkg-tn-premium","extraIds":["ex-makeup"]}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"CONFLICT","message":"Khách đã gửi yêu cầu đổi giờ","fields":{},"details":null}}
```

```http
POST /api/conversations/c-linh/proposals
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date":"2026-10-24","items":[{"kind":"makeup","start":"13:00","end":"14:00","staffId":"u-mai","roomId":null},{"kind":"shoot","start":"14:00","end":"16:00","staffId":"u-tuan","roomId":"r-b"}],"note":"Mai bận 08:00–12:00. Makeup 13:00–14:00 và chụp 14:00–16:00 tại Phòng B."}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"proposal":{"id":"p-2","status":"pending","date":"2026-10-24","items":[{"kind":"makeup","start":"13:00","end":"14:00","staff":{"id":"u-mai","name":"Mai"},"room":null},{"kind":"shoot","start":"14:00","end":"16:00","staff":{"id":"u-tuan","name":"Tuấn"},"room":{"id":"r-b","name":"Phòng B"}}],"note":"Mai bận 08:00–12:00. Makeup 13:00–14:00 và chụp 14:00–16:00 tại Phòng B."},"message":{"id":"…","from":"studio","author":{"id":"u-thao","name":"Thảo"},"type":"proposal","text":"Mai bận 08:00–12:00. Makeup 13:00–14:00 và chụp 14:00–16:00 tại Phòng B.","request":null,"proposal":{"id":"p-2","status":"pending","date":"2026-10-24","items":[{"kind":"makeup","start":"13:00","end":"14:00","staff":{"id":"u-mai","name":"Mai"},"room":null},{"kind":"shoot","start":"14:00","end":"16:00","staff":{"id":"u-tuan","name":"Tuấn"},"room":{"id":"r-b","name":"Phòng B"}}],"note":"Mai bận 08:00–12:00. Makeup 13:00–14:00 và chụp 14:00–16:00 tại Phòng B."},"at":"…"}}
```

```http
PATCH /api/conversations/c-linh/proposals/p-2
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"decision":"accepted"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"proposal":{"id":"p-2","status":"accepted","date":"2026-10-24","items":[{"kind":"makeup","start":"13:00","end":"14:00","staff":{"id":"u-mai","name":"Mai"},"room":null},{"kind":"shoot","start":"14:00","end":"16:00","staff":{"id":"u-tuan","name":"Tuấn"},"room":{"id":"r-b","name":"Phòng B"}}],"note":"Mai bận 08:00–12:00. Makeup 13:00–14:00 và chụp 14:00–16:00 tại Phòng B."},"conversation":{"id":"c-linh","customer":{"id":"u-linh","name":"Linh"},"topic":"Gói Tốt nghiệp","status":"scheduled","lastMessage":{"text":"Mai bận 08:00–12:00. Makeup 13:00–14:00 và chụp 14:00–16:00 tại Phòng B.","at":"…"},"bookingCode":null,"updatedAt":"…"}}
```

Thảo sends one Makeup extra that Linh already selected, but omits the customer's costume extra from the Admin list. The booking contains exactly one of each. Tuấn is selected as editor here. The assignments and money are captured before any deposit attempt.

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"conversationId":"c-linh","proposalId":"p-2","editorId":"u-tuan","shootType":"Tốt nghiệp cá nhân","packageId":"pkg-tn-premium","extraIds":["ex-makeup"]}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "booking": {
    "code": "GS-1024",
    "customer": {
      "id": "u-linh",
      "name": "Linh"
    },
    "conversationId": "c-linh",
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
      },
      {
        "id": "ex-costume",
        "name": "Thuê áo cử nhân"
      }
    ],
    "date": "2026-10-24",
    "requestedTime": {
      "start": "09:00",
      "note": "Mai bận 08:00–12:00"
    },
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
    "status": "awaiting_deposit",
    "paymentStatus": "unpaid",
    "selection": {
      "limit": 30,
      "selectedCount": 0
    },
    "finalLink": null,
    "createdAt": "…"
  }
}
```

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"conversationId":"c-linh","proposalId":"p-2","editorId":"u-tuan","shootType":"Tốt nghiệp cá nhân","packageId":"pkg-tn-premium","extraIds":["ex-makeup"]}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"CONFLICT","message":"Hội thoại này đã có booking hoặc đã hoàn thành. Cần yêu cầu đặt lịch mới.","fields":{},"details":null}}
```

## GET /api/bookings

- **Roles:** customer (own only), admin (all).
- **Path:** none. **Query:** optional status, one of awaiting_deposit, booked, completed, cancelled; omit for all visible bookings. **Body:** none.
- **200 OK:** `{bookings: Booking[]}`, every item is complete.
- **Errors:** inherited 401/403/500; 400 VALIDATION with fields.status for an unknown value. No 404/409 for lists.

### Examples

Continue from the successful GS-1024 create in this file. The status filter keeps the example independent of Linh's historical bookings.

```http
GET /api/bookings?status=awaiting_deposit
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"bookings":[{"code":"GS-1024","customer":{"id":"u-linh","name":"Linh"},"conversationId":"c-linh","serviceName":"Tốt nghiệp","shootType":"Tốt nghiệp cá nhân","package":{"id":"pkg-tn-premium","name":"Gói Tốt nghiệp Premium","durationHours":2,"editedPhotos":30},"extras":[{"id":"ex-makeup","name":"Makeup"},{"id":"ex-costume","name":"Thuê áo cử nhân"}],"date":"2026-10-24","requestedTime":{"start":"09:00","note":"Mai bận 08:00–12:00"},"items":[{"kind":"makeup","start":"13:00","end":"14:00","staff":{"id":"u-mai","name":"Mai"},"room":null},{"kind":"shoot","start":"14:00","end":"16:00","staff":{"id":"u-tuan","name":"Tuấn"},"room":{"id":"r-b","name":"Phòng B"}}],"price":1800000,"deposit":540000,"remaining":1260000,"status":"awaiting_deposit","paymentStatus":"unpaid","selection":{"limit":30,"selectedCount":0},"finalLink":null,"createdAt":"…"}]}
```

```http
GET /api/bookings
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error":{"code":"UNAUTHENTICATED","message":"Vui lòng đăng nhập để tiếp tục","fields":{},"details":null}}
```

## GET /api/bookings/:code

- **Roles:** customer (own), admin (all), staff (assigned). Other roles receive 403.
- **Path:** code, required booking code GS- followed by digits. **Query:** none. **Body:** none.
- **200 OK** returns `{booking: Booking}` to its customer and assigned staff. Admin also receives `adminActions` with `rescheduleBlockedReason`, `finalLinkBlockedReason` and `editor: {id, name} | null`. A null reason allows opening the corresponding form, subject to revalidation at write time.
- **Errors:** inherited 401/403/500; 404 NOT_FOUND for unknown code or an existing booking outside the customer's ownership/staff assignment. An unrecognized path code is a missing resource, not a 400 field error. No 409 for a read.

### Deposit received before a scheduling clash

When the booking is `awaiting_deposit / deposit_paid`, the server value `booking.deposit` is the amount already received. The customer's booking list and detail display that amount with the clash notice and hide the deposit action. The payment result displays the confirmed `payment.amount` with its clash notice. G10 can recover the schedule on the same booking code. [06 Payments](06-payments.md) · [10 Admin bookings](10-admin-bookings.md#reservation-transaction-and-handoffs)

### Admin payment data for PA4 review

- In Admin detail, `adminActions.rescheduleBlockedReason` gives priority to the booking or shoot restriction and otherwise reports the active payment lock. The proposed `adminActions.cancelBlockedReason` reports why cancellation is blocked. The proposed `adminActions.paymentRetryAt` reports the active attempt's `expiresAt` even when a booking or shoot restriction also applies. It is null when the payment lock ends. [G10 write response](10-admin-bookings.md#payment-lock-and-admin-read)
- Add a top-level `lateCaptures` array next to `booking` and `adminActions` for Admin. Each entry has `paymentId`, `kind` and `expiresAt` from the attempt and its non-null `lateCapture` object from TV2. An entry preserves the payment object's `status`, `label`, `amount`, `gatewayTransactionNo`, `gatewayPayDate` and `receivedAt` inside `lateCapture`. Return `[]` when there is nothing to reconcile. Only Admin receives the array. The ordinary booking response to its customer and assigned staff is `{booking: Booking}`. The customer payment response keeps `payment.lateCapture: null`. [TV2 payment handoff at `8a6aca6`](https://github.com/LqHung06/GradStudio/blob/8a6aca606621ff6f54e0d8c79b7d68769bb82375/docs/api/06-payments.md#payment-object)
- For an entry with `lateCapture.status: received_after_expiry`, Admin detail shows the server label **Nhận sau hạn**, the receipt amount and **Studio xử lý hoàn tiền ngoài hệ thống** for both `deposit` and `remaining`. The detail shows **Tổng đã thanh toán** as zero for `unpaid`, `booking.deposit` for `deposit_paid`, or `booking.price` for `paid_in_full`. A preserved deposit still counts after cancellation or a scheduling clash. Reconciliation entries are displayed separately. [G10 late-capture fixture](10-admin-bookings.md#payment-scenarios-after-separate-resets)
- Kiệt to confirm the projection from payment reconciliation into booking detail and the deadline field when both locks apply. Hưng to confirm the shared README shape, including `adminActions` field names and the Admin-only projection. An older booking with no stored assignment may return `adminActions.editor: null`.

### Examples

```http
GET /api/bookings/GS-1024
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"booking":{"code":"GS-1024","customer":{"id":"u-linh","name":"Linh"},"conversationId":"c-linh","serviceName":"Tốt nghiệp","shootType":"Tốt nghiệp cá nhân","package":{"id":"pkg-tn-premium","name":"Gói Tốt nghiệp Premium","durationHours":2,"editedPhotos":30},"extras":[{"id":"ex-makeup","name":"Makeup"},{"id":"ex-costume","name":"Thuê áo cử nhân"}],"date":"2026-10-24","requestedTime":{"start":"09:00","note":"Mai bận 08:00–12:00"},"items":[{"kind":"makeup","start":"13:00","end":"14:00","staff":{"id":"u-mai","name":"Mai"},"room":null},{"kind":"shoot","start":"14:00","end":"16:00","staff":{"id":"u-tuan","name":"Tuấn"},"room":{"id":"r-b","name":"Phòng B"}}],"price":1800000,"deposit":540000,"remaining":1260000,"status":"awaiting_deposit","paymentStatus":"unpaid","selection":{"limit":30,"selectedCount":0},"finalLink":null,"createdAt":"…"}}
```

For the same existing booking, Hân's token receives `404` because Linh owns it. Hưng confirmed the PA4 alias `customer2` for Hân (`u-han`). The HTTP block uses the PA3 checker's `han` alias.

```http
GET /api/bookings/GS-1024
Authorization: Bearer {{token:han}}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error":{"code":"NOT_FOUND","message":"Không tìm thấy booking","fields":{},"details":null}}
```

For PA4 S4, Hưng will seed `staff3` (Hà, `u-ha`, `ha@gradstudio.test`). After deposit confirmation generates the jobs for GS-1024, assign Mai and Tuấn as in the example and leave Hà unassigned. Hà receives `404 NOT_FOUND` for GS-1024. Use the shoot assignment on seeded GS-1021 as the positive control for Hà's booking read. Use Hân's GS-1023 as the positive ownership control for `customer2`. Both PA4 account fixtures are part of Hưng's setup. [PR #44 review](https://github.com/LqHung06/GradStudio/pull/44#pullrequestreview-6172368182)

## Changes

- 2026-12-31 — G6 Admin recovery. A partial booking response can omit the shoot room even when the server has saved it. Validate the shoot room ID and name before showing the booking as verified. Makeup may still have a null room. If the create response is incomplete, use the existing conversation and booking-list reads. The API response and retry rules are unchanged.

- 2026-12-29 — G6 Admin review. Reloading the page can interrupt a create before the server finishes. Keep the pending check across reloads in the same tab for that Admin and conversation. A partial 201 or list entry must not display missing amounts as zero. Reconcile the complete booking using both reads. No API change.

- 2026-12-29 — G6 Admin UI. A lost response can hide a committed booking. Before offering another create, compare the conversation's booking code with the booking list for that conversation. Recheck with GET only. The API and one-booking-per-thread rule are unchanged.

- 2026-12-10 — PO clarified paid-clash messaging and Admin reimbursement. Customer views use the received deposit from the server. Admin detail uses the existing `lateCaptures[]` and shows the reimbursement note for both expired payment kinds. Compare Admin, owner and assigned Staff reads using an on-time paid clash and fresh GS-1023/GS-1017 late-capture fixtures from [10](10-admin-bookings.md#payment-scenarios-after-separate-resets). Kiệt owns the customer views and payment attempt flow in [06](06-payments.md).

- 2026-12-03 — M2 payment handoff review. Propose projecting TV2's `Payment.lateCapture` into Admin booking detail with the parent attempt's ID, kind and deadline. Compare Admin, customer owner and assigned staff reads for the same booking after a verified late result. Kiệt to confirm the projection and Hưng to confirm the shared response and role visibility.

- 2026-12-03 — PR #44 follow-up. Record the confirmed job ID per booking and kind, and identify the S4 demo accounts and their positive controls. The PA4 seed needs `customer2` on GS-1023 and `staff3` on GS-1021, with no assignment for `staff3` on GS-1024.

- 2026-12-03 — PA4 M2 draft for PO 03/12, B4.5, B4.7, B4.11 and R2/R3. Define ownership, current agreement, price and service snapshots, editor and merged extras. From fresh seed use Linh's unbooked thread, CV and Premium, Mai/Tuấn/Phòng B and codes through GS-1023. Reject pending, stale and makeup-incompatible proposals before a valid GS-1024 create. Kiệt to confirm catalog and money handoff. Hưng to confirm seed IDs, slot/job mapping and shared fields with Kiệt.

- 2026-11-30: PO resubmission §§1, 2, 4. Preserve selected customer extras and reject an accepted schedule that does not match the package and extras. Keep the accepted schedule and package-only pricing.

- 2026-11-27: B4.1 integration uses the QA9 confirmation helper and retains the editor selected at booking creation.

- 2026-11-27: Clarify the B4.11 editor data handoff and preservation of the editor when shoot staff changes. The shared Booking response shape stays the same.

- 2026-11-27: QA10, B2.2/B3.3/B4.4–5/B4.7/B4.11. One booking per thread, latest accepted proposal, configured hours, explicit editor and Admin eligibility.

- 2026-11-23: R07: replacement after cancellation with a fresh accepted proposal and preserved history (group choice, plan 2.7); package-only price (PO R3), one-VND deposit rounding (group choice).

- 2026-11-20: first version: complete Booking responses, p-1 rejection, GS-1024 creation, ownership and deposit reservation boundary. Owner: TV3 Lê Công Minh Nhựt (24120211).
