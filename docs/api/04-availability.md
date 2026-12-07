# 04 — Resources, day schedule and availability (G5, G10)

> **Owner:** TV3 Lê Công Minh Nhựt. Uses ScheduleItemInput, Clash and Suggestion from [README.md](README.md).
> **PA#4 review draft, 03/12/2026.** Run the examples from a fresh seed. The requests are read-only and need no conversation or proposal setup.

| Method | Path | Roles |
|---|---|---|
| GET | /api/resources | admin |
| GET | /api/schedule | admin |
| POST | /api/availability/check | admin |

## Conventions and errors

All bodies and answers are JSON. All fields of shared objects, including nulls, remain present. All endpoints below inherit these errors from [README](README.md#error-shape):

| Status | error.code | When |
|---|---|---|
| 401 | UNAUTHENTICATED | Missing or invalid token |
| 403 | FORBIDDEN | The signed-in role is not allowed |
| 500 | SERVER_ERROR | Unexpected failure, including MOCK_MODE=error |

Every error is `{"error": {"code": string, "message": string, "fields": object, "details": object or null}}`. Messages are Vietnamese; `fields` has one message per invalid field (dot/index paths), otherwise `{}`. `details` is null except CLASH, where it is `{clashes: Clash[], suggestions: Suggestion[]}`. Errors never change data or consume IDs. Unknown records return 404 NOT_FOUND; customers asking for another customer's item also get 404.

Empty list reads return 200 with `[]`. `MOCK_MODE` and its delays refer to the PA#3 mock.

### Seed needed for these examples

Seed `GS-1021` as `booked` on Saturday 24/10/2026 with Mai (`u-mai`), Hà (`u-ha`) and Phòng A (`r-a`) busy from 08:00 to 12:00. Keep Tuấn (`u-tuan`) and Phòng B (`r-b`) free for the examples. These are the PA3 baseline resources and busy intervals. The baseline settings are 08:00–20:00 on weekdays and weekends. Hưng to carry the intervals and settings into the PA4 seed. The reference checks use Thảo's Admin account.

## GET /api/resources

- **Roles:** admin.
- **Path/query:** none. **Body:** none.
- **200 OK:** `{staff, rooms, costumes}`. Staff entries have `id`, `name` and `skill` (makeup or photo). Rooms have `id` and `name`. PA4 returns `costumes: []` and records costume rental as the `ex-costume` booking extra, with no inventory or time allocation.
- **Errors:** inherited 401/403/500; no 400, 404 or 409 for this unparameterized read.

### Example

```http
GET /api/resources
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "staff": [
    {
      "id": "u-mai",
      "name": "Mai",
      "skill": "makeup"
    },
    {
      "id": "u-tuan",
      "name": "Tuấn",
      "skill": "photo"
    },
    {
      "id": "u-ha",
      "name": "Hà",
      "skill": "photo"
    }
  ],
  "rooms": [
    {
      "id": "r-a",
      "name": "Phòng A"
    },
    {
      "id": "r-b",
      "name": "Phòng B"
    }
  ],
  "costumes": []
}
```

## GET /api/schedule

- **Roles:** admin.
- **Path:** none. **Query:** required date, a real calendar date YYYY-MM-DD; past dates allowed. **Body:** none.
- **200 OK:** `{date: string, rows: [{resource: {id, name, type}, busy: [{start, end, label, bookingCode}]}]}`. type is staff or room; times are HH:mm; label explains the busy interval in Vietnamese; bookingCode identifies its booking. Free resources have busy: []. Schedule rows cover staff and rooms; costumes have no time allocation in the current spec.
- **Errors:** inherited 401/403/500; 400 VALIDATION with fields.date if missing/invalid. No 404 for an empty day; no 409.
- Busy intervals come from `booked` bookings on the selected date. Proposals and `awaiting_deposit`, `completed` or `cancelled` bookings contribute no busy time. This includes an `awaiting_deposit` booking with a collected deposit whose reservation failed. Return one interval for the same resource, booking and identical time range when reading historical data such as GS-1021.

### Example

```http
GET /api/schedule?date=2026-10-24
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "date": "2026-10-24",
  "rows": [
    {
      "resource": {
        "id": "u-mai",
        "name": "Mai",
        "type": "staff"
      },
      "busy": [
        {
          "start": "08:00",
          "end": "12:00",
          "label": "Makeup kỷ yếu Lớp 12A3",
          "bookingCode": "GS-1021"
        }
      ]
    },
    {
      "resource": {
        "id": "u-tuan",
        "name": "Tuấn",
        "type": "staff"
      },
      "busy": []
    },
    {
      "resource": {
        "id": "u-ha",
        "name": "Hà",
        "type": "staff"
      },
      "busy": [
        {
          "start": "08:00",
          "end": "12:00",
          "label": "Chụp kỷ yếu Lớp 12A3",
          "bookingCode": "GS-1021"
        }
      ]
    },
    {
      "resource": {
        "id": "r-a",
        "name": "Phòng A",
        "type": "room"
      },
      "busy": [
        {
          "start": "08:00",
          "end": "12:00",
          "label": "Chụp kỷ yếu Lớp 12A3",
          "bookingCode": "GS-1021"
        }
      ]
    },
    {
      "resource": {
        "id": "r-b",
        "name": "Phòng B",
        "type": "room"
      },
      "busy": []
    }
  ]
}
```

## POST /api/availability/check

Use the studio date and local HH:mm values in Asia/Ho_Chi_Minh (UTC+7). Select Superadmin's configured weekday interval for Monday–Friday and weekend interval for Saturday–Sunday. Every item must start at or after opening and end at or before closing, with start earlier than end on the same date. Past dates and same-day bookings are valid. Report `400 VALIDATION` on `items.N.start` or `items.N.end` with the hours for that date. Check opening hours at availability check, proposal, booking creation and reschedule. A customer's preferred time is a consultation input.

Opening-hours updates apply to subsequent schedule writes and suggestions. Existing bookings keep their schedule. The timely deposit recheck uses only people and rooms at the schedule being paid for, even if studio hours changed since creation.

- **Roles:** admin. **Path/query:** none.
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

- **200 OK** returns `{available: boolean, clashes: Clash[], suggestions: Suggestion[]}`. A clash returns `available: false`. A free schedule returns `true` and two empty arrays. Each clash has a readable Vietnamese `reason`. Each suggestion has its own date, label and complete `ScheduleItemInput[]` that can be sent back for another check or proposed. Alternatives preserve duration, sequence, gaps and assignments, and must pass both availability and hours for their own date. The exact list may vary with the seed and settings.
- Check each requested staff and non-null room by ID, against booked intervals on the same date and against other submitted items. Either a shared person or a shared room can cause a clash. Intervals are half open `[start, end)` and overlap exactly when `a.start < b.end && b.start < a.end`. Adjacent items can use the same resources without a buffer. Makeup uses a qualified makeup artist and may have a null room. A shoot-only check uses its assigned people and rooms. Thuê trang phục is an extra recorded at G6 and has no time or inventory allocation.
- **Errors:** inherited 401/403/500; 400 VALIDATION on date/items/items.N.* for invalid values or unknown staff/room IDs. No 404 for an unknown body resource (field error); no 409 for an availability result.
- The standalone check takes only `date` and `items`. G10 and deposit rechecks exclude the same booking internally. The proposed ID length limit of 100 characters remains for team review.

### Examples

Mai's 08:00–12:00 booking conflicts with the 09:00 makeup request. Rechecking the suggested 13:00 makeup and 14:00 shoot returns `available: true`.

```http
POST /api/availability/check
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
HTTP/1.1 200 OK
Content-Type: application/json

{
  "available": false,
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
```

```http
POST /api/availability/check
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
  ]
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "available": true,
  "clashes": [],
  "suggestions": []
}
```

### Room-only conflict and adjoining intervals

Tuấn is free at 09:00. Phòng A alone causes the clash. The first suggested alternative keeps Tuấn and Phòng A. The standalone check is independent of consultation. To reproduce `409 CLASH` for the same shoot-only **proposal**, follow [03's fresh-seed reproduction](03-conversations.md#g5-room-only-reproduction-from-fresh-seed). A thread with a structured Makeup requirement rejects that proposal for missing makeup with `400` before checking resources.

```http
POST /api/availability/check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date":"2026-10-24","items":[{"kind":"shoot","start":"09:00","end":"10:00","staffId":"u-tuan","roomId":"r-a"}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "available": false,
  "clashes": [
    {
      "itemIndex": 0,
      "resource": {
        "id": "r-a",
        "name": "Phòng A",
        "type": "room"
      },
      "busyFrom": "08:00",
      "busyTo": "12:00",
      "reason": "Phòng A bận 08:00–12:00 nên chụp 09:00–10:00 bị trùng"
    }
  ],
  "suggestions": [
    {
      "date": "2026-10-24",
      "label": "Chụp 13:00–14:00 với Tuấn · Phòng A",
      "items": [
        {
          "kind": "shoot",
          "start": "13:00",
          "end": "14:00",
          "staffId": "u-tuan",
          "roomId": "r-a"
        }
      ]
    },
    {
      "date": "2026-10-24",
      "label": "Chụp 14:00–15:00 với Tuấn · Phòng A",
      "items": [
        {
          "kind": "shoot",
          "start": "14:00",
          "end": "15:00",
          "staffId": "u-tuan",
          "roomId": "r-a"
        }
      ]
    },
    {
      "date": "2026-10-25",
      "label": "25/10 · Chụp 09:00–10:00 với Tuấn · Phòng A",
      "items": [
        {
          "kind": "shoot",
          "start": "09:00",
          "end": "10:00",
          "staffId": "u-tuan",
          "roomId": "r-a"
        }
      ]
    }
  ]
}
```

```http
POST /api/availability/check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date":"2026-10-24","items":[{"kind":"shoot","start":"13:00","end":"14:00","staffId":"u-tuan","roomId":"r-a"}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"available":true,"clashes":[],"suggestions":[]}
```

At 12:00 on the same date, Hà and Phòng A are free at the exact end of GS-1021. At 19:00, a one-hour appointment ending exactly at closing is valid.

```http
POST /api/availability/check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date":"2026-10-24","items":[{"kind":"shoot","start":"12:00","end":"13:00","staffId":"u-ha","roomId":"r-a"}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"available":true,"clashes":[],"suggestions":[]}
```

```http
POST /api/availability/check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date":"2026-10-24","items":[{"kind":"shoot","start":"19:00","end":"20:00","staffId":"u-tuan","roomId":"r-b"}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"available":true,"clashes":[],"suggestions":[]}
```

07:59 is outside the seeded Saturday interval. The `fields` message shows the applicable hours.

```http
POST /api/availability/check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"date":"2026-10-24","items":[{"kind":"shoot","start":"07:59","end":"09:00","staffId":"u-tuan","roomId":"r-b"}]}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION","message":"Dữ liệu chưa hợp lệ","fields":{"items.0.start":"Thứ Bảy studio mở 08:00–20:00."},"details":null}}
```

Proposal and G10 writes that encounter a clash return `409 CLASH` with the same clash and suggestion shapes in `error.details`. A free check is a point-in-time result. It allocates no reservation, proposal, booking or job.

## Changes

- 2026-12-07. Show `costumes: []` in the PA4 resources example. The seed records costume rental through `ex-costume`, per the PO rule, and provides no costume inventory. [PR #56 review](https://github.com/LqHung06/GradStudio/pull/56#pullrequestreview-6217178733)

- 2026-12-03 — PA4 M2 draft for PO B4.4 and R1. Define staff/room overlap, exact boundaries, hours by studio date and the resource-only deposit recheck. Seed GS-1021 and the weekday/weekend settings above. Check Mai's clash, the isolated room clash, the end-to-start and closing boundaries and the free suggestions without any writes. Hưng to confirm the PA4 seed and settings shape.

- 2026-11-30: PO resubmission §§1, 2, 4. Validate the staff skill on makeup slots and keep clash checks scoped to people and rooms in the proposed schedule.

- 2026-11-28: Backfill traceability for `34e8e14` and its integration in `700ebab`. Clash suggestions use the configured opening hours of the candidate date, including alternatives on the next day. The integration shares the same date-specific helper with schedule validation.

- 2026-11-27: QA10, B4.4. Validate configured opening hours in scheduling operations, keep the past-date example and use half-open intervals.

- 2026-11-20: first version: resources, readable daily schedule, read-only clash check and complete alternatives. Owner: TV3 Lê Công Minh Nhựt (24120211).
