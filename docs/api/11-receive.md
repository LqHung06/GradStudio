# 11 — Receive: customer confirms receiving final photos (G9)

> **Owner:** TV2 Đặng Hoàng Tuấn Kiệt. This file uses the conventions, the error shape and the **Booking** object defined in [`README.md`](README.md).
> **Seed requirement (PA#4):** Self-contained from a fresh seed (`npm run seed`). Uses Linh's seeded historical fixtures:
> - `GS-1018` (`booked`, `paid_in_full`, `finalLink: null`) for verifying `409` before link delivery.
> - `GS-1019` (`booked`, `paid_in_full`, `finalLink` already set) for verifying `200 OK` completion and repeat `409`.
> - `GS-1022` (Khoa's booking) for verifying `404` ownership isolation (`S4`).

| Method | Path | Roles |
|---|---|---|
| POST | `/api/bookings/:code/receive` | customer (own) |

---

## POST /api/bookings/:code/receive

Marks the booking as `completed` once the customer has paid in full (`paymentStatus: "paid_in_full"`) and the Admin has added `finalLink`. Atomically updates both the booking (`status: "completed"`) and its linked conversation (`status: "done"`) inside a database transaction (`R6`).

- **Roles:** `customer` (only for their own booking).
- **Path parameters:** `code` (booking code, e.g. `GS-1019`, `GS-1024`).
- **Body:** none.
- **200 OK:** `{"booking": Booking}` with `status: "completed"`.
- **Errors:**

| Status | `error.code` | When | `error.fields` |
|---|---|---|---|
| 401 | `UNAUTHENTICATED` | Missing or invalid token | `{}` |
| 403 | `FORBIDDEN` | Caller is not a `customer` | `{}` |
| 404 | `NOT_FOUND` | Booking does not exist or belongs to another customer | `{}` |
| 409 | `CONFLICT` | Remaining 70% is not paid yet, `finalLink` is not set yet, or booking is already `completed` / `cancelled` | `{}` |

### Examples (self-contained from fresh seed)

1. Error — Linh tries to receive `GS-1018` before Admin attaches `finalLink`:

```http
POST /api/bookings/GS-1018/receive
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": {
    "code": "CONFLICT",
    "message": "Studio chưa gửi link ảnh hoàn chỉnh cho booking này",
    "fields": {},
    "details": null
  }
}
```

2. Linh clicks *Nhận ảnh* on `GS-1019` (`paid_in_full` and `finalLink` is set):

```http
POST /api/bookings/GS-1019/receive
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "booking": {
    "code": "GS-1019",
    "customer": {"id": "u-linh", "name": "Linh"},
    "conversationId": "…",
    "serviceName": "Tốt nghiệp",
    "shootType": "Tốt nghiệp cá nhân",
    "package": {
      "id": "pkg-tn-premium",
      "name": "Gói Tốt nghiệp Premium",
      "durationHours": 2,
      "editedPhotos": 30
    },
    "extras": [{"id": "ex-makeup", "name": "Makeup"}],
    "date": "…",
    "requestedTime": null,
    "items": [
      {
        "kind": "makeup",
        "start": "13:00",
        "end": "14:00",
        "staff": {"id": "u-mai", "name": "Mai"},
        "room": null
      },
      {
        "kind": "shoot",
        "start": "14:00",
        "end": "16:00",
        "staff": {"id": "u-tuan", "name": "Tuấn"},
        "room": {"id": "r-b", "name": "Phòng B"}
      }
    ],
    "price": 1800000,
    "deposit": 540000,
    "remaining": 1260000,
    "status": "completed",
    "paymentStatus": "paid_in_full",
    "selection": {"limit": 30, "selectedCount": 30},
    "finalLink": "…",
    "createdAt": "…"
  }
}
```

3. Error — Linh clicks *Nhận ảnh* again on already completed `GS-1019`:

```http
POST /api/bookings/GS-1019/receive
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": {
    "code": "CONFLICT",
    "message": "Booking này đã hoàn thành nhận ảnh",
    "fields": {},
    "details": null
  }
}
```

4. Error — Linh tries to receive Khoa's booking (`GS-1022`):

```http
POST /api/bookings/GS-1022/receive
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{
  "error": {
    "code": "NOT_FOUND",
    "message": "Không tìm thấy booking",
    "fields": {},
    "details": null
  }
}
```

## Changes

- 2026-12-09: PA#4 M6 — align `GS-1019.requestedTime` in Example 2 with the seeded historical fixture (`null`, matching nullable `requestedTime` in `05-bookings.md`) so `11-receive.md` passes `4/4` from a fresh seed (`153/153` across all 13 contract files). (TV2)
- 2026-12-03: PA#4 M2 — make file self-contained from fresh seed using Linh's seeded historical fixtures (`GS-1018` missing `finalLink` → `409`, `GS-1019` ready → `200` + repeat `409`), and clarify atomic transaction updating both booking (`completed`) and conversation (`done`). (TV2)
- 2026-11-20: initial version: receive final photos and complete booking + conversation. (TV2)
