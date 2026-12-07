# 03 — Conversations, messages and proposals (G3–G6)

> **Owner:** TV3 Lê Công Minh Nhựt. Uses Message, Proposal, ScheduleItemInput and the error shape from [README.md](README.md).
> **PA#4 review draft, 03/12/2026.** Start from a fresh seed for this file. Run its HTTP examples top to bottom. No other contract has to run first.

| Method | Path | Roles |
|---|---|---|
| GET | /api/conversations | customer (own), admin |
| POST | /api/conversations | customer |
| GET | /api/conversations/:id | customer (own), admin |
| POST | /api/conversations/:id/messages | customer (own), admin |
| POST | /api/conversations/:id/proposals | admin |
| PATCH | /api/conversations/:id/proposals/:proposalId | customer (own) |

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

## Response objects

Conversation summary (TV3 plan 5.1): `id` string, `customer` PersonRef, `topic` string, `status` conversation code, `lastMessage` object with `text` string and `at` ISO moment, `bookingCode` string or null, `updatedAt` ISO moment. Detail adds `messages: Message[]` and `acceptedProposalId: string or null`. Read detail for `acceptedProposalId` and the Admin's current create lock. The message write returns the actual destination summary even when it differs from the selected thread.

Message has exactly `id, from, author, type, text, request, proposal, at`. The API derives author and from from the token, request display names from catalogue IDs, and type from the operation. Text messages have request and proposal null; requests have proposal null; proposal messages have request null. Proposal has exactly `id, status, date, items, note`; items are ScheduleItem, not ScheduleItemInput.

### Seed and shared fields for review

Keep the Linh and Thảo accounts, the `c-linh` thread with `m-1` and `m-2` in `consulting`, and Hân's `c-han` linked to `GS-1023`. Neither customer starts with a second open thread. Use the resources and hours in [04](04-availability.md) and the catalog IDs in [02](02-catalog.md). The first proposal IDs in this file are `p-1`, `p-2` and `p-3`. Hưng still needs to confirm deterministic proposal IDs for the checker. For manual use, take IDs from responses.

Hưng confirmed that the PA4 seed will use `customer2` for Hân's existing identity `u-han`. The HTTP blocks use the PA3 checker's registered `han` alias. Use `customer2` to run these requests manually on PA4 once the seed is available. [PR #44 review](https://github.com/LqHung06/GradStudio/pull/44#pullrequestreview-6172368182)

For Admin `GET /api/conversations/:id`, the M2 proposal adds `conversation.createBookingBlockedReason: string | null`. It is null when the current agreement permits opening the G6 form. When a structured request invalidates it, return `Khách đã gửi yêu cầu đổi giờ` until a new proposal is issued. While that proposal is pending, report that the customer has yet to agree. An already linked thread reports that a new conversation is required. Customer detail and summary bodies keep their existing fields. Kiệt and Hưng to confirm the field name and register `superseded` in the shared README. `superseded` already exists in the PA3 conversation contract.

## Choosing the destination

A customer has at most one non-`done` conversation without a booking. A booking has its own thread, and a thread can be linked to only one booking over its lifetime. Cancellation preserves the link and history. Select the destination and append or create under one database transaction so simultaneous first requests cannot open two consultations for the same customer.

| Customer entry point | Destination |
|---|---|
| Service page with no selected thread, ordinary text or structured request | Prefer the customer's open thread with no booking. If legacy data has multiple matches, choose by newest `lastMessage.at`, using ascending `id` to break a tie. |
| Service page, no unbooked open thread | A request starts a new thread. Ordinary text uses the most recently messaged non-`done` thread, or starts a new one if none exists. |
| Explicitly selected non-`done` thread, ordinary text | Append to that thread, even if linked to a booking. |
| Explicitly selected non-`done` thread without a booking, structured request | Append there and apply the agreement rules below. |
| Structured request in a thread with a booking, or any customer message in a `done` thread | Use a separate open thread without a booking if available, otherwise create one. Older threads retain their bookings, history and status. |

Resolve ownership of an explicit ID before trying another destination. Admin text replies stay on the selected thread. In both POST endpoints, the client opens the returned `conversation.id`.

## GET /api/conversations

- **Roles:** customer (own only), admin (all).
- **Path:** no parameters. **Query:** optional `status`, one of unanswered, consulting, scheduled, done. Omit for all visible conversations. No pagination or other filters are specified.
- **Body:** none.
- **200 OK:** `{conversations: ConversationSummary[]}`.
- **Errors:** inherited 401/403/500; 400 VALIDATION with fields.status for an unknown status. No 404 or 409 for a list.

### Examples

```http
GET /api/conversations
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "conversations": [
    {
      "id": "c-linh",
      "customer": {
        "id": "u-linh",
        "name": "Linh"
      },
      "topic": "Gói Tốt nghiệp",
      "status": "consulting",
      "lastMessage": {
        "text": "Để mình kiểm tra lịch cho bạn nhé",
        "at": "2026-10-20T17:25:00+07:00"
      },
      "bookingCode": null,
      "updatedAt": "2026-10-20T17:25:00+07:00"
    }
  ]
}
```

## POST /api/conversations

- **Roles:** customer; customer identity comes from token.
- **Path/query:** none.
- **Body:**

| Field | Type | Required | Limits |
|---|---|---|---|
| `text` | string | yes | 1–1000 characters; non-blank |
| `request` | BookingRequestInput | no | Same fields and validation as POST /api/conversations/:id/messages |

- This is the service-page entry point with no selected thread. Apply the destination and agreement rules in this file to the thread receiving the message.
- **200 OK** when appending and **201 Created** when opening a thread. Both return `{conversation: ConversationDetail}` with the destination in `conversation.id` and the new message in its history. New threads start unanswered with null bookingCode and acceptedProposalId. Numbering uses the largest numeric c-* suffix plus one. The token supplies the owner, and validation failures consume no IDs.
- **Errors:** inherited 401/403/500; 400 VALIDATION with fields.text or request and its child fields.

### Example

The validation example leaves the seed unchanged. The destination examples below exercise successful appends and creation.

```http
POST /api/conversations
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "text": ""
}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION",
    "message": "Dữ liệu chưa hợp lệ",
    "fields": {
      "text": "Vui lòng nhập tin nhắn"
    },
    "details": null
  }
}
```

## GET /api/conversations/:id

- **Roles:** customer (own), admin.
- **Path:** id, required non-empty conversation ID (proposed maximum 100 characters). **Query:** none. **Body:** none.
- **200 OK** returns `{conversation: ConversationDetail}` with messages in chronological order. The Admin detail example below shows the proposed create-lock field.
- **Errors:** inherited 401/403/500; 404 NOT_FOUND when absent or owned by another customer. No body validation (400) or state mutation (409).

### Example

```http
GET /api/conversations/c-linh
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "conversation": {
    "id": "c-linh",
    "customer": {
      "id": "u-linh",
      "name": "Linh"
    },
    "topic": "Gói Tốt nghiệp",
    "status": "consulting",
    "lastMessage": {
      "text": "Để mình kiểm tra lịch cho bạn nhé",
      "at": "2026-10-20T17:25:00+07:00"
    },
    "bookingCode": null,
    "updatedAt": "2026-10-20T17:25:00+07:00",
    "messages": [
      {
        "id": "m-1",
        "from": "customer",
        "author": {
          "id": "u-linh",
          "name": "Linh"
        },
        "type": "text",
        "text": "Gói tốt nghiệp có makeup còn lịch 24/10 lúc 09:00 không?",
        "request": null,
        "proposal": null,
        "at": "2026-10-20T17:25:00+07:00"
      },
      {
        "id": "m-2",
        "from": "studio",
        "author": {
          "id": "u-thao",
          "name": "Thảo"
        },
        "type": "text",
        "text": "Để mình kiểm tra lịch cho bạn nhé",
        "request": null,
        "proposal": null,
        "at": "2026-10-20T17:25:00+07:00"
      }
    ],
    "acceptedProposalId": null
  }
}
```

## G5 room-only reproduction from fresh seed

Run this before the structured request below. The seeded `c-linh` history has ordinary text only, so the shoot-only payload reaches the clash check. Tuấn is free at 09:00 and Phòng A is busy through GS-1021. A different thread with an explicit shoot-only request also works. This rejected proposal leaves the first proposal ID available.

```http
POST /api/conversations/c-linh/proposals
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date":"2026-10-24","items":[{"kind":"shoot","start":"09:00","end":"10:00","staffId":"u-tuan","roomId":"r-a"}]}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"CLASH","message":"Phòng A bận 08:00–12:00 nên chụp 09:00–10:00 bị trùng","fields":{},"details":{"clashes":[{"itemIndex":0,"resource":{"id":"r-a","name":"Phòng A","type":"room"},"busyFrom":"08:00","busyTo":"12:00","reason":"Phòng A bận 08:00–12:00 nên chụp 09:00–10:00 bị trùng"}],"suggestions":[{"date":"2026-10-24","label":"Chụp 13:00–14:00 với Tuấn · Phòng A","items":[{"kind":"shoot","start":"13:00","end":"14:00","staffId":"u-tuan","roomId":"r-a"}]},{"date":"2026-10-24","label":"Chụp 14:00–15:00 với Tuấn · Phòng A","items":[{"kind":"shoot","start":"14:00","end":"15:00","staffId":"u-tuan","roomId":"r-a"}]},{"date":"2026-10-25","label":"25/10 · Chụp 09:00–10:00 với Tuấn · Phòng A","items":[{"kind":"shoot","start":"09:00","end":"10:00","staffId":"u-tuan","roomId":"r-a"}]}]}}}
```

After the structured Makeup request below, the same proposal body reaches the service validation first and returns `400 VALIDATION` on `items`. [04](04-availability.md#room-only-conflict-and-adjoining-intervals) still reports the room clash independently of the conversation.

## POST /api/conversations/:id/messages

Apply the destination rules above. Only a customer sends structured requests. Preferred date/time record what the customer asks for. Opening hours apply to schedules proposed or booked by Admin.

### When a customer request changes an agreement

Apply these invalidation rules when an open thread has a current pending or accepted proposal and no booking. For date/time, the request may repeat its last structured preference or the offer's date and first shoot start without changing the agreement. Other date/time pairs replace the preference. Compare `packageId` to the last structured request. In a text-only history the offered date and first shoot start are the time reference. If the agreement had no recorded package, the first structured package selection needs Admin review. Kiệt to review these comparison rules.

| New message | Effect before booking creation |
|---|---|
| Structured request changes date, preferred time or package | In the same write that appends the request, mark the current `pending` or `accepted` proposal `superseded`, set `acceptedProposalId` to null and set the thread to `consulting` (Đang tư vấn). Record the reason `Khách đã gửi yêu cầu đổi giờ` for Admin. |
| Customer sends ordinary text, including a question about a different time | Append text and keep the current agreement and status. The first Admin reply still changes `unanswered` to `consulting`. |
| Customer only adds `ex-costume` (Thuê trang phục) | Save the extra on the request and carry it into G6. Keep the agreed proposal, its `scheduled` state and the package price. Availability has no costume allocation. |
| Customer adds `ex-makeup` and the existing plan needs another person or different hours | Invalidate the proposal immediately and return to `consulting`. Admin checks availability and gets the customer's agreement on a revised schedule. An existing valid makeup slot satisfies a redundant extra selection. |

Admin can propose a new time or offer 14:00 again after rechecking it. Only acceptance of that new proposal reopens G6. Both a stale reply and a G6 request using the superseded proposal return `409 CONFLICT`. Serialize request invalidation, proposal replies and booking creation on the same conversation. If booking creation commits first, the structured request follows the destination rule for a thread that already has a booking.

- **Roles:** customer (own), admin.
- **Path:** id, required conversation ID (proposed maximum 100 characters). **Query:** none.
- **Body:** text alone sends a text message; adding request sends a booking request. Do not send response-only type, author, packageName or extraNames.

| Field | Type | Required | Limits |
|---|---|---|---|
| `text` | string | yes | 1–1000 characters; non-blank |
| `request` | object | no | If present, all five fields below are required |
| `request.shootType` | string | if request | 1–120 characters proposed |
| `request.packageId` | string | if request | Existing package ID; maximum 100 characters proposed |
| `request.preferredDate` | string | if request | Real date YYYY-MM-DD, including past dates |
| `request.preferredTime` | string | if request | HH:mm, 24-hour |
| `request.extraIds` | string[] | if request | 0–20 distinct existing IDs proposed; [] for none |

- **201 Created:** `{message: Message, conversation: ConversationSummary}`; lastMessage and updatedAt reflect this message. An admin reply to unanswered changes it to consulting.
- **Errors:** inherited 401/403/500; 404 NOT_FOUND for absent/hidden conversation; 400 VALIDATION with text or request.* paths for invalid values, unknown package/extra IDs. No 409 is specified for sending a message.

### Examples

Linh sends the canonical request.

```http
POST /api/conversations/c-linh/messages
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "text": "Mình muốn đặt lịch chụp tốt nghiệp",
  "request": {
    "shootType": "Tốt nghiệp cá nhân",
    "packageId": "pkg-tn-premium",
    "preferredDate": "2026-10-24",
    "preferredTime": "09:00",
    "extraIds": [
      "ex-makeup"
    ]
  }
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "message": {
    "id": "m-3",
    "from": "customer",
    "author": {
      "id": "u-linh",
      "name": "Linh"
    },
    "type": "request",
    "text": "Mình muốn đặt lịch chụp tốt nghiệp",
    "request": {
      "shootType": "Tốt nghiệp cá nhân",
      "packageId": "pkg-tn-premium",
      "packageName": "Gói Tốt nghiệp Premium",
      "preferredDate": "2026-10-24",
      "preferredTime": "09:00",
      "extraIds": [
        "ex-makeup"
      ],
      "extraNames": [
        "Makeup"
      ]
    },
    "proposal": null,
    "at": "2026-10-20T17:25:00+07:00"
  },
  "conversation": {
    "id": "c-linh",
    "customer": {
      "id": "u-linh",
      "name": "Linh"
    },
    "topic": "Gói Tốt nghiệp",
    "status": "consulting",
    "lastMessage": {
      "text": "Mình muốn đặt lịch chụp tốt nghiệp",
      "at": "2026-10-20T17:25:00+07:00"
    },
    "bookingCode": null,
    "updatedAt": "2026-10-20T17:25:00+07:00"
  }
}
```

Thảo filters consulting conversations after Linh sends the request.

```http
GET /api/conversations?status=consulting
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "conversations": [
    {
      "id": "c-linh",
      "customer": {
        "id": "u-linh",
        "name": "Linh"
      },
      "topic": "Gói Tốt nghiệp",
      "status": "consulting",
      "lastMessage": {
        "text": "Mình muốn đặt lịch chụp tốt nghiệp",
        "at": "2026-10-20T17:25:00+07:00"
      },
      "bookingCode": null,
      "updatedAt": "2026-10-20T17:25:00+07:00"
    }
  ]
}
```

```http
POST /api/conversations/c-linh/messages
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "text": "Studio sẽ kiểm tra lịch makeup của Mai và giờ chụp cho bạn."
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "message": {
    "id": "m-4",
    "from": "studio",
    "author": {
      "id": "u-thao",
      "name": "Thảo"
    },
    "type": "text",
    "text": "Studio sẽ kiểm tra lịch makeup của Mai và giờ chụp cho bạn.",
    "request": null,
    "proposal": null,
    "at": "2026-10-20T17:25:00+07:00"
  },
  "conversation": {
    "id": "c-linh",
    "customer": {
      "id": "u-linh",
      "name": "Linh"
    },
    "topic": "Gói Tốt nghiệp",
    "status": "consulting",
    "lastMessage": {
      "text": "Studio sẽ kiểm tra lịch makeup của Mai và giờ chụp cho bạn.",
      "at": "2026-10-20T17:25:00+07:00"
    },
    "bookingCode": null,
    "updatedAt": "2026-10-20T17:25:00+07:00"
  }
}
```

## POST /api/conversations/:id/proposals

- **Roles:** admin.
- **Path:** id, required existing conversation ID (proposed maximum 100 characters). **Query:** none.
- **Body:**

| Field | Type | Required | Limits |
|---|---|---|---|
| `date` | string | yes | Real calendar date YYYY-MM-DD; past dates allowed |
| `items` | ScheduleItemInput[] | yes | 1–4 items, all on date |
| `items[].kind` | string | yes | makeup or shoot |
| `items[].start` | string | yes | HH:mm, 24-hour |
| `items[].end` | string | yes | HH:mm; later than start; no overnight interval |
| `items[].staffId` | string | yes | Existing staff ID; proposed maximum 100 characters |
| `items[].roomId` | string or null | yes | Existing room for shoot; null allowed for makeup; proposed maximum 100 characters |

| Field | Type | Required | Limits |
|---|---|---|---|
| `note` | string | no | Proposed 0–1000 characters; default empty string |

- **201 Created:** `{proposal: Proposal, message: Message}`; the proposal is pending, and a studio Message of type proposal is appended. Its text is the proposal note; request is null. This does not hold a slot.
- Proposals are for conversations without a booking. G10 changes a booking schedule directly. Sending a valid proposal marks earlier pending or accepted proposals `superseded` (Đã bị thay thế), clears acceptedProposalId and changes the conversation to consulting. Earlier declined proposals remain in history. Validate opening hours (04) and clashes before changing any existing proposal.
- If the latest structured request requires makeup through its package or options, include a makeup slot with a makeup artist starting no later than the first shoot. A text-only conversation can still be consulted before a package is chosen. G6 rechecks the final package and options. For M2 review, the bookable schedule in [05](05-bookings.md) has one shoot and at most one makeup slot. G5 reports `400 VALIDATION` on `items` when a proposal has repeated kinds or lacks its shoot under that mapping.
- **Errors:** inherited 401/403/500; 404 NOT_FOUND for missing conversation; 400 VALIDATION for date, items, items.N.kind/start/end/staffId/roomId or note, including a missing or late makeup slot when the request requires one; 409 CLASH with clashes and suggestions; 409 CONFLICT if the conversation is completed or has any linked booking. A failed proposal allocates neither proposal nor message ID.

### Examples

After Linh's structured Makeup request, try the room-only payload again. The reason is now the missing makeup slot.

```http
POST /api/conversations/c-linh/proposals
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date":"2026-10-24","items":[{"kind":"shoot","start":"09:00","end":"10:00","staffId":"u-tuan","roomId":"r-a"}]}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION","message":"Dữ liệu chưa hợp lệ","fields":{"items":"Dịch vụ đã chọn cần có ca makeup và thợ makeup."},"details":null}}
```

With a valid makeup slot in the request, the 09:00 proposal reaches the clash check. The failed proposals consume no p-* ID.

```http
POST /api/conversations/c-linh/proposals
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
  ],
  "note": "Kiểm tra giờ 09:00"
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
POST /api/conversations/c-linh/proposals
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "date": "2026-10-24",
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
  ],
  "note": "09:00 bị trùng vì Mai bận 08:00–12:00"
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "proposal": {
    "id": "p-1",
    "status": "pending",
    "date": "2026-10-24",
    "items": [
      {
        "kind": "makeup",
        "start": "14:00",
        "end": "15:00",
        "staff": {
          "id": "u-mai",
          "name": "Mai"
        },
        "room": null
      },
      {
        "kind": "shoot",
        "start": "15:00",
        "end": "17:00",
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
    "note": "09:00 bị trùng vì Mai bận 08:00–12:00"
  },
  "message": {
    "id": "m-5",
    "from": "studio",
    "author": {
      "id": "u-thao",
      "name": "Thảo"
    },
    "type": "proposal",
    "text": "09:00 bị trùng vì Mai bận 08:00–12:00",
    "request": null,
    "proposal": {
      "id": "p-1",
      "status": "pending",
      "date": "2026-10-24",
      "items": [
        {
          "kind": "makeup",
          "start": "14:00",
          "end": "15:00",
          "staff": {
            "id": "u-mai",
            "name": "Mai"
          },
          "room": null
        },
        {
          "kind": "shoot",
          "start": "15:00",
          "end": "17:00",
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
      "note": "09:00 bị trùng vì Mai bận 08:00–12:00"
    },
    "at": "2026-10-20T17:25:00+07:00"
  }
}
```

## PATCH /api/conversations/:id/proposals/:proposalId

Only the latest pending proposal in a conversation without a booking can be answered. An earlier proposal or an already linked booking returns 409 CONFLICT. Accepting sets acceptedProposalId and scheduled. Declining keeps consulting.

- **Roles:** customer (own). Admin, staff and superadmin receive 403.
- **Path:** id and proposalId, required non-empty IDs (proposed maximum 100 characters each); proposal must belong to this conversation. **Query:** none.
- **Body:**

| Field | Type | Required | Limits |
|---|---|---|---|
| `decision` | string | yes | accepted or declined |

- **200 OK:** `{proposal: Proposal, conversation: ConversationSummary}`. Updates the embedded proposal in the existing message without allocating IDs. Accepting sets acceptedProposalId and scheduled. Declining keeps consulting and acceptedProposalId null. Acceptance does not hold a slot.
- **Errors:** inherited 401/403/500; 400 VALIDATION with fields.decision; 404 NOT_FOUND for missing/hidden conversation or proposal not in that conversation; 409 CONFLICT if the proposal is no longer pending.

### Examples (continue from this file's proposal)

```http
PATCH /api/conversations/c-linh/proposals/p-1
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "decision": "declined"
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "proposal": {
    "id": "p-1",
    "status": "declined",
    "date": "2026-10-24",
    "items": [
      {
        "kind": "makeup",
        "start": "14:00",
        "end": "15:00",
        "staff": {
          "id": "u-mai",
          "name": "Mai"
        },
        "room": null
      },
      {
        "kind": "shoot",
        "start": "15:00",
        "end": "17:00",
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
    "note": "09:00 bị trùng vì Mai bận 08:00–12:00"
  },
  "conversation": {
    "id": "c-linh",
    "customer": {
      "id": "u-linh",
      "name": "Linh"
    },
    "topic": "Gói Tốt nghiệp",
    "status": "consulting",
    "lastMessage": {
      "text": "09:00 bị trùng vì Mai bận 08:00–12:00",
      "at": "2026-10-20T17:25:00+07:00"
    },
    "bookingCode": null,
    "updatedAt": "2026-10-20T17:25:00+07:00"
  }
}
```

```http
POST /api/conversations/c-linh/proposals
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "date": "2026-10-24",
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
  ],
  "note": "09:00 bị trùng vì Mai bận 08:00–12:00"
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "proposal": {
    "id": "p-2",
    "status": "pending",
    "date": "2026-10-24",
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
    "note": "09:00 bị trùng vì Mai bận 08:00–12:00"
  },
  "message": {
    "id": "m-6",
    "from": "studio",
    "author": {
      "id": "u-thao",
      "name": "Thảo"
    },
    "type": "proposal",
    "text": "09:00 bị trùng vì Mai bận 08:00–12:00",
    "request": null,
    "proposal": {
      "id": "p-2",
      "status": "pending",
      "date": "2026-10-24",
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
      "note": "09:00 bị trùng vì Mai bận 08:00–12:00"
    },
    "at": "2026-10-20T17:25:00+07:00"
  }
}
```

```http
PATCH /api/conversations/c-linh/proposals/p-2
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "decision": "accepted"
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "proposal": {
    "id": "p-2",
    "status": "accepted",
    "date": "2026-10-24",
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
    "note": "09:00 bị trùng vì Mai bận 08:00–12:00"
  },
  "conversation": {
    "id": "c-linh",
    "customer": {
      "id": "u-linh",
      "name": "Linh"
    },
    "topic": "Gói Tốt nghiệp",
    "status": "scheduled",
    "lastMessage": {
      "text": "09:00 bị trùng vì Mai bận 08:00–12:00",
      "at": "2026-10-20T17:25:00+07:00"
    },
    "bookingCode": null,
    "updatedAt": "2026-10-20T17:25:00+07:00"
  }
}
```

### A changed structured request supersedes the 14:00 agreement

Continue here after Linh accepts `p-2` for the 14:00 shoot. Send an ordinary message and then a structured request that only adds Thuê trang phục. Both responses stay `scheduled`. In the extra-only request, Linh repeats her original preferred date/time of 24/10 at 09:00 while keeping the agreed shoot at 14:00. Admin uses `p-2` until a request changes the agreement.

```http
POST /api/conversations/c-linh/messages
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"text":"Cho mình hỏi studio có chỗ đậu xe không?"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"message":{"id":"…","from":"customer","author":{"id":"u-linh","name":"Linh"},"type":"text","text":"Cho mình hỏi studio có chỗ đậu xe không?","request":null,"proposal":null,"at":"…"},"conversation":{"id":"c-linh","customer":{"id":"u-linh","name":"Linh"},"topic":"Gói Tốt nghiệp","status":"scheduled","lastMessage":{"text":"Cho mình hỏi studio có chỗ đậu xe không?","at":"…"},"bookingCode":null,"updatedAt":"…"}}
```

```http
POST /api/conversations/c-linh/messages
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"text":"Mình muốn thuê thêm áo cử nhân, vẫn theo lịch đã đồng ý.","request":{"shootType":"Tốt nghiệp cá nhân","packageId":"pkg-tn-premium","preferredDate":"2026-10-24","preferredTime":"09:00","extraIds":["ex-makeup","ex-costume"]}}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"message":{"id":"…","from":"customer","author":{"id":"u-linh","name":"Linh"},"type":"request","text":"Mình muốn thuê thêm áo cử nhân, vẫn theo lịch đã đồng ý.","request":{"shootType":"Tốt nghiệp cá nhân","packageId":"pkg-tn-premium","packageName":"Gói Tốt nghiệp Premium","preferredDate":"2026-10-24","preferredTime":"09:00","extraIds":["ex-makeup","ex-costume"],"extraNames":["Makeup","Thuê áo cử nhân"]},"proposal":null,"at":"…"},"conversation":{"id":"c-linh","customer":{"id":"u-linh","name":"Linh"},"topic":"Gói Tốt nghiệp","status":"scheduled","lastMessage":{"text":"Mình muốn thuê thêm áo cử nhân, vẫn theo lịch đã đồng ý.","at":"…"},"bookingCode":null,"updatedAt":"…"}}
```

Linh now submits a structured request to move the shoot to 16:00. The message write itself returns `consulting`. In Admin detail, the historical `p-2` proposal is `superseded` and `acceptedProposalId` is null. The example uses the M2 Admin reason field above. The history array varies with the messages and retains every previous entry.

```http
POST /api/conversations/c-linh/messages
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"text":"Mình muốn đổi giờ chụp từ 14:00 sang 16:00.","request":{"shootType":"Tốt nghiệp cá nhân","packageId":"pkg-tn-premium","preferredDate":"2026-10-24","preferredTime":"16:00","extraIds":["ex-makeup","ex-costume"]}}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"message":{"id":"…","from":"customer","author":{"id":"u-linh","name":"Linh"},"type":"request","text":"Mình muốn đổi giờ chụp từ 14:00 sang 16:00.","request":{"shootType":"Tốt nghiệp cá nhân","packageId":"pkg-tn-premium","packageName":"Gói Tốt nghiệp Premium","preferredDate":"2026-10-24","preferredTime":"16:00","extraIds":["ex-makeup","ex-costume"],"extraNames":["Makeup","Thuê áo cử nhân"]},"proposal":null,"at":"…"},"conversation":{"id":"c-linh","customer":{"id":"u-linh","name":"Linh"},"topic":"Gói Tốt nghiệp","status":"consulting","lastMessage":{"text":"Mình muốn đổi giờ chụp từ 14:00 sang 16:00.","at":"…"},"bookingCode":null,"updatedAt":"…"}}
```

```http
GET /api/conversations/c-linh
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"conversation":{"id":"c-linh","customer":{"id":"u-linh","name":"Linh"},"topic":"Gói Tốt nghiệp","status":"consulting","lastMessage":{"text":"Mình muốn đổi giờ chụp từ 14:00 sang 16:00.","at":"…"},"bookingCode":null,"updatedAt":"…","messages":[…],"acceptedProposalId":null,"createBookingBlockedReason":"Khách đã gửi yêu cầu đổi giờ"}}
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

{"error":{"code":"CONFLICT","message":"Khách đã gửi yêu cầu đổi giờ","fields":{},"details":null}}
```

```http
PATCH /api/conversations/c-linh/proposals/p-2
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"decision":"accepted"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"CONFLICT","message":"Đề xuất đã bị thay thế. Vui lòng xem đề xuất mới nhất.","fields":{},"details":null}}
```

Thảo checks the moved schedule and sends a new proposal. Linh accepts it, then Thảo creates the booking with G6. The seed's first booking code is `GS-1024` in this isolated run, with the newly agreed schedule and both extras.

```http
POST /api/conversations/c-linh/proposals
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date":"2026-10-24","items":[{"kind":"makeup","start":"15:00","end":"16:00","staffId":"u-mai","roomId":null},{"kind":"shoot","start":"16:00","end":"18:00","staffId":"u-tuan","roomId":"r-b"}],"note":"Makeup 15:00–16:00 với Mai, chụp 16:00–18:00 với Tuấn tại Phòng B."}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"proposal":{"id":"p-3","status":"pending","date":"2026-10-24","items":[{"kind":"makeup","start":"15:00","end":"16:00","staff":{"id":"u-mai","name":"Mai"},"room":null},{"kind":"shoot","start":"16:00","end":"18:00","staff":{"id":"u-tuan","name":"Tuấn"},"room":{"id":"r-b","name":"Phòng B"}}],"note":"Makeup 15:00–16:00 với Mai, chụp 16:00–18:00 với Tuấn tại Phòng B."},"message":{"id":"…","from":"studio","author":{"id":"u-thao","name":"Thảo"},"type":"proposal","text":"Makeup 15:00–16:00 với Mai, chụp 16:00–18:00 với Tuấn tại Phòng B.","request":null,"proposal":{"id":"p-3","status":"pending","date":"2026-10-24","items":[{"kind":"makeup","start":"15:00","end":"16:00","staff":{"id":"u-mai","name":"Mai"},"room":null},{"kind":"shoot","start":"16:00","end":"18:00","staff":{"id":"u-tuan","name":"Tuấn"},"room":{"id":"r-b","name":"Phòng B"}}],"note":"Makeup 15:00–16:00 với Mai, chụp 16:00–18:00 với Tuấn tại Phòng B."},"at":"…"}}
```

```http
PATCH /api/conversations/c-linh/proposals/p-3
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"decision":"accepted"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"proposal":{"id":"p-3","status":"accepted","date":"2026-10-24","items":[{"kind":"makeup","start":"15:00","end":"16:00","staff":{"id":"u-mai","name":"Mai"},"room":null},{"kind":"shoot","start":"16:00","end":"18:00","staff":{"id":"u-tuan","name":"Tuấn"},"room":{"id":"r-b","name":"Phòng B"}}],"note":"Makeup 15:00–16:00 với Mai, chụp 16:00–18:00 với Tuấn tại Phòng B."},"conversation":{"id":"c-linh","customer":{"id":"u-linh","name":"Linh"},"topic":"Gói Tốt nghiệp","status":"scheduled","lastMessage":{"text":"Makeup 15:00–16:00 với Mai, chụp 16:00–18:00 với Tuấn tại Phòng B.","at":"…"},"bookingCode":null,"updatedAt":"…"}}
```

Linh's latest requested date and start time match the agreed shoot. The booking returns `requestedTime: null`. [Booking rules](05-bookings.md#schedule-and-deposit-handoff)

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"conversationId":"c-linh","proposalId":"p-3","editorId":"u-tuan","shootType":"Tốt nghiệp cá nhân","packageId":"pkg-tn-premium","extraIds":["ex-makeup"]}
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
    "requestedTime": null,
    "items": [
      {
        "kind": "makeup",
        "start": "15:00",
        "end": "16:00",
        "staff": {
          "id": "u-mai",
          "name": "Mai"
        },
        "room": null
      },
      {
        "kind": "shoot",
        "start": "16:00",
        "end": "18:00",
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

{"conversationId":"c-linh","proposalId":"p-3","editorId":"u-tuan","shootType":"Tốt nghiệp cá nhân","packageId":"pkg-tn-premium","extraIds":["ex-makeup"]}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"CONFLICT","message":"Hội thoại này đã có booking hoặc đã hoàn thành. Cần yêu cầu đặt lịch mới.","fields":{},"details":null}}
```

For isolated variants, restart from the same seed and stop after the applicable acceptance. The request endpoint and the create/re-propose/accept steps are the same as above.

| Variation | Structured request values and expected result |
|---|---|
| Date change | After accepting `p-2`, keep the original `09:00`, package and extras and send `preferredDate: "2026-10-25"`. Expect `consulting`, old proposal `superseded` and G6 `409`. |
| Package change | After accepting `p-2`, keep the original date/time and send `packageId: "pkg-cv"`, `shootType: "Chân dung cá nhân"` and `extraIds: []`. Expect the same lock. A new proposal for CV can use only a shoot. |
| Makeup changes the plan | Set up `pkg-cv` with an agreed shoot-only proposal as in [05](05-bookings.md#example--from-a-fresh-seed). Send the same date/time/package with `extraIds: ["ex-costume", "ex-makeup"]`. Expect `consulting` and G6 `409` until Linh agrees to a new schedule with Mai and the shoot. |
| Makeup is already scheduled | Send the first Premium request with `extraIds: []` and accept `p-2`. Then send the same date/time/package with `extraIds: ["ex-makeup"]`. The existing valid makeup slot preserves `scheduled` and yields one makeup job on confirmation. |
| Costume-only create | Stop after the costume-only request above and create with the still-current `p-2`. Expect `201` with the 14:00 shoot, `ex-costume` and the original package price of 1,800,000 VND. |
| Admin reoffers 14:00 | In the 16:00-change scenario, use the original 13:00 makeup and 14:00 shoot in the new `p-3`. Only acceptance of `p-3` restores the ability to create. |

### Customer destination with an existing booking

When Hân has only the `c-han` conversation, an ordinary service-page chat appends there. A structured service-page request creates an unbooked consultation. The preferred 07:00 is accepted for consultation even though it is outside opening hours.

```http
POST /api/conversations
Authorization: Bearer {{token:han}}
Content-Type: application/json

{"text":"Mình hỏi thêm về booking GS-1023."}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"conversation":{"id":"c-han","customer":{"id":"u-han","name":"Lê Ngọc Hân"},"topic":"Gói Tốt nghiệp","status":"scheduled","lastMessage":{"text":"Mình hỏi thêm về booking GS-1023.","at":"…"},"bookingCode":"GS-1023","updatedAt":"…","messages":[…],"acceptedProposalId":null}}
```

```http
POST /api/conversations
Authorization: Bearer {{token:han}}
Content-Type: application/json

{"text":"Tôi muốn tư vấn một lịch chụp mới","request":{"shootType":"Tốt nghiệp cá nhân","packageId":"pkg-tn-premium","preferredDate":"2026-10-24","preferredTime":"07:00","extraIds":[]}}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"conversation":{"id":"c-1","customer":{"id":"u-han","name":"Lê Ngọc Hân"},"topic":"Tôi muốn tư vấn một lịch chụp mới","status":"unanswered","lastMessage":{"text":"Tôi muốn tư vấn một lịch chụp mới","at":"…"},"bookingCode":null,"updatedAt":"…","messages":[{"id":"…","from":"customer","author":{"id":"u-han","name":"Lê Ngọc Hân"},"type":"request","text":"Tôi muốn tư vấn một lịch chụp mới","request":{"shootType":"Tốt nghiệp cá nhân","packageId":"pkg-tn-premium","packageName":"Gói Tốt nghiệp Premium","preferredDate":"2026-10-24","preferredTime":"07:00","extraIds":[],"extraNames":[]},"proposal":null,"at":"…"}],"acceptedProposalId":null}}
```

An ordinary message in the explicitly selected booking thread still appends there. Sending a booking request from that same thread uses Hân's separate unbooked consultation. The stored booking link remains on `c-han`.

```http
POST /api/conversations/c-han/messages
Authorization: Bearer {{token:han}}
Content-Type: application/json

{"text":"Mình hỏi thêm về booking GS-1023."}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"message":{"id":"…","from":"customer","author":{"id":"u-han","name":"Lê Ngọc Hân"},"type":"text","text":"Mình hỏi thêm về booking GS-1023.","request":null,"proposal":null,"at":"…"},"conversation":{"id":"c-han","customer":{"id":"u-han","name":"Lê Ngọc Hân"},"topic":"Gói Tốt nghiệp","status":"scheduled","lastMessage":{"text":"Mình hỏi thêm về booking GS-1023.","at":"…"},"bookingCode":"GS-1023","updatedAt":"…"}}
```

```http
POST /api/conversations/c-han/messages
Authorization: Bearer {{token:han}}
Content-Type: application/json

{"text":"Mình muốn tư vấn thêm về lịch mới.","request":{"shootType":"Tốt nghiệp cá nhân","packageId":"pkg-tn-premium","preferredDate":"2026-10-24","preferredTime":"07:00","extraIds":[]}}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"message":{"id":"…","from":"customer","author":{"id":"u-han","name":"Lê Ngọc Hân"},"type":"request","text":"Mình muốn tư vấn thêm về lịch mới.","request":{"shootType":"Tốt nghiệp cá nhân","packageId":"pkg-tn-premium","packageName":"Gói Tốt nghiệp Premium","preferredDate":"2026-10-24","preferredTime":"07:00","extraIds":[],"extraNames":[]},"proposal":null,"at":"…"},"conversation":{"id":"c-1","customer":{"id":"u-han","name":"Lê Ngọc Hân"},"topic":"Tôi muốn tư vấn một lịch chụp mới","status":"unanswered","lastMessage":{"text":"Mình muốn tư vấn thêm về lịch mới.","at":"…"},"bookingCode":null,"updatedAt":"…"}}
```

```http
POST /api/conversations
Authorization: Bearer {{token:han}}
Content-Type: application/json

{"text":"Mình muốn tư vấn thêm về lịch mới."}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"conversation":{"id":"c-1","customer":{"id":"u-han","name":"Lê Ngọc Hân"},"topic":"Tôi muốn tư vấn một lịch chụp mới","status":"unanswered","lastMessage":{"text":"Mình muốn tư vấn thêm về lịch mới.","at":"…"},"bookingCode":null,"updatedAt":"…","messages":[…],"acceptedProposalId":null}}
```

From that same state, a service-page structured request also appends to the unbooked thread with `200` and its destination ID. When no open thread exists, service-page ordinary chat creates one with `201`. The `done`-thread and simultaneous creation cases are listed for M3 in AI-LOG.md.

## Changes

- 2026-12-07. Correct the booking response after Linh accepts the new 16:00 proposal. Use `requestedTime: null` when the latest structured preference matches the scheduled shoot, as specified in 05. [PR #56 review](https://github.com/LqHung06/GradStudio/pull/56#pullrequestreview-6217178733)

- 2026-12-03 — PR #44 follow-up. Record the confirmed PA4 demo identity `customer2` for `u-han`. Keep the G5 room-only reproduction on `c-linh` from fresh seed and the agreement invalidation examples in M2. Hưng will supply the PA4 seed and confirm deterministic proposal IDs.

- 2026-12-03 — PA4 M2 draft for PO B2.2, B4.5–6 and the 03/12 change-of-request decision. Specify the destination, one lifetime booking per thread, immediate supersession and the G6 lock. Address the PR #44 review by reproducing room-only `409` before the structured Makeup request and service validation `400` after it. From fresh seed retain `c-linh`, `c-han`, GS-1021, GS-1023, the opening hours and the catalog IDs. Kiệt and Hưng to confirm the Admin reason field, text-only comparison and deterministic IDs/alias in the shared contract.

- 2026-11-30: PO resubmission §§2, 4. When the latest structured request requires makeup, validate the makeup slot before sending a proposal.

- 2026-11-28: Backfill traceability for `b4a5277`. A new booking request sent from a linked thread follows the unbooked-thread rule, and the response identifies the destination thread. A stale tab cannot respond to a superseded proposal.

- 2026-11-27: QA10. B4.6 clarifies B2.5/B3.2 for destination selection. B3.3 and B4.5 replace earlier pending/accepted proposals. B2.2 supersedes the previous same-thread replacement rule.

- 2026-11-23: R15: numeric conversation IDs and executable 201 (group implementation choice, plan 2.7); R07: new proposals after cancellation (group choice), G10 direct changes (PO, plan 2.5).

- 2026-11-20: first version: six endpoints, booking request, clash, decline p-1 and accept p-2; shared objects unchanged. Owner: TV3 Lê Công Minh Nhựt (24120211).
