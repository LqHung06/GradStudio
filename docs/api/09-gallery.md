# 09 — Gallery: booking photos and selection (G8, G9)

> **Owner:** TV2 Đặng Hoàng Tuấn Kiệt. This file uses the conventions, the error shape and the **Photo** object defined in [`README.md`](README.md).
> **Seed requirement (PA#4):** Self-contained from a fresh seed (`npm run seed`). Uses Linh's seeded historical fixtures:
> - `GS-1017` (`booked`, `deposit_paid`, `shoot` `done`, 36 seeded preview photos `ph-1017-01` … `ph-1017-36`, selection limit `30`) for reading and updating selection.
> - `GS-1018` (`booked`, `paid_in_full`, selection locked) for verifying the `409` post-payment lock without invoking any mock payment endpoint.
> - `GS-1022` (Khoa's booking) for verifying `404` ownership isolation (`S4`). Note: examples use alias `han` (`u-han`) matching `FRONTEND.md` until PA#4 setup adds `customer2`.

| Method | Path | Roles |
|---|---|---|
| GET | `/api/bookings/:code/photos` | customer (own), admin, staff (assigned) |
| PUT | `/api/bookings/:code/selection` | customer (own) |

## Protected preview URLs (PA#4 · S4, S5)

- Every `Photo.url` points to the authenticated download endpoint `GET /api/bookings/:code/previews/:photoId` (owned by TV1; **pending registration in `08-jobs.md` and `docs/api/README.md`** during TV1's M2/M3 update).
- The React UI fetches preview bytes with `Authorization: Bearer <token>` and renders them via `URL.createObjectURL(blob)` (revoking object URLs on unmount). Public static preview URLs under `/samples/` are no longer used for booking previews.

---

## GET /api/bookings/:code/photos

Returns the preview photos and current selection for a booking.

- **Roles:** `customer` (own booking), `admin`, or `staff` (assigned to a job on this booking).
- **Path parameters:** `code` (booking code).
- **200 OK:** `{"bookingCode": string, "limit": number, "selectedIds": [string…], "photos": [Photo…]}` (in PA#4, `Photo.url` points to authenticated `/api/bookings/:code/previews/:photoId` fetched with `Authorization: Bearer`).
- **Errors:** `401 UNAUTHENTICATED`, `403 FORBIDDEN`, `404 NOT_FOUND`.

---

## PUT /api/bookings/:code/selection

Saves the customer's chosen photo IDs for editing, up to `booking.selection.limit`. Updates `booking.selection.selectedCount` on the booking inside a transaction (`R5`). Selection can be updated freely until the remaining 70% payment is confirmed (`paid_in_full`), at which point the latest saved selection is locked (`B4.10`).

- **Roles:** `customer` (own booking).
- **Path parameters:** `code` (booking code).
- **Body:**

| Field | Type | Required | Limits |
|---|---|---|---|
| `photoIds` | array of strings | yes | `1` to `booking.selection.limit` (30 for Premium) **unique** photo IDs belonging to this booking. Empty array, duplicate IDs, exceeding `limit`, or IDs from another booking all return `400 VALIDATION` without modifying the saved selection. |

- **200 OK:** `{"bookingCode": string, "limit": number, "selectedIds": [string…]}`.
- **Errors:**

| Status | `error.code` | When | `error.fields` |
|---|---|---|---|
| 400 | `VALIDATION` | `photoIds` is empty, contains duplicate IDs, exceeds `limit`, or contains an ID not belonging to this booking | `fields.photoIds` |
| 401 | `UNAUTHENTICATED` | Missing or invalid token | `{}` |
| 403 | `FORBIDDEN` | Caller is not a `customer` | `{}` |
| 404 | `NOT_FOUND` | Booking does not exist or belongs to another customer | `{}` |
| 409 | `CONFLICT` | Booking is not `booked`, or remaining 70% has already been paid (`paid_in_full`) | `{}` |

---

### Examples (self-contained from fresh seed)

1. Linh reads the preview photos of `GS-1017`:

```http
GET /api/bookings/GS-1017/photos
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "bookingCode": "GS-1017",
  "limit": 30,
  "selectedIds": [],
  "photos": [
    {
      "id": "ph-1017-01",
      "bookingCode": "GS-1017",
      "url": "/api/bookings/GS-1017/previews/ph-1017-01",
      "alt": "Ảnh xem trước số 1",
      "uploadedBy": {"id": "u-tuan", "name": "Tuấn"},
      "uploadedAt": "…"
    },
    …
  ]
}
```

2. Error — Linh tries to select 31 photos (exceeds the package limit of 30):

```http
PUT /api/bookings/GS-1017/selection
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "photoIds": [
    "ph-1017-01", "ph-1017-02", "ph-1017-03", "ph-1017-04", "ph-1017-05",
    "ph-1017-06", "ph-1017-07", "ph-1017-08", "ph-1017-09", "ph-1017-10",
    "ph-1017-11", "ph-1017-12", "ph-1017-13", "ph-1017-14", "ph-1017-15",
    "ph-1017-16", "ph-1017-17", "ph-1017-18", "ph-1017-19", "ph-1017-20",
    "ph-1017-21", "ph-1017-22", "ph-1017-23", "ph-1017-24", "ph-1017-25",
    "ph-1017-26", "ph-1017-27", "ph-1017-28", "ph-1017-29", "ph-1017-30",
    "ph-1017-31"
  ]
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
      "photoIds": "Gói Tốt nghiệp Premium cho chọn tối đa 30 ảnh"
    },
    "details": null
  }
}
```

3. Error — Linh tries to send a photo ID belonging to another booking (`ph-101` from `GS-1022`):

```http
PUT /api/bookings/GS-1017/selection
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"photoIds": ["ph-101"]}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION",
    "message": "Dữ liệu chưa hợp lệ",
    "fields": {
      "photoIds": "Ảnh ph-101 không thuộc booking GS-1017"
    },
    "details": null
  }
}
```

4. Error — Linh sends an empty selection (`B4.9`):

```http
PUT /api/bookings/GS-1017/selection
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"photoIds": []}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION",
    "message": "Dữ liệu chưa hợp lệ",
    "fields": {
      "photoIds": "Vui lòng chọn ít nhất 1 ảnh"
    },
    "details": null
  }
}
```

5. Linh saves a valid selection (2 photos) on `GS-1017` before paying 70%:

```http
PUT /api/bookings/GS-1017/selection
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"photoIds": ["ph-1017-01", "ph-1017-02"]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "bookingCode": "GS-1017",
  "limit": 30,
  "selectedIds": ["ph-1017-01", "ph-1017-02"]
}
```

6. Error — Linh tries to change selection on `GS-1018`, which is already `paid_in_full` (`B4.10`):

```http
PUT /api/bookings/GS-1018/selection
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"photoIds": ["ph-1018-01"]}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": {
    "code": "CONFLICT",
    "message": "Không thể thay đổi lựa chọn ảnh sau khi đã thanh toán 70% còn lại",
    "fields": {},
    "details": null
  }
}
```

7. Error — `han` (Hân) tries to read Linh's booking photos (`GS-1017`):

```http
GET /api/bookings/GS-1017/photos
Authorization: Bearer {{token:han}}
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

- 2026-12-03 (review fix): mark `GET /api/bookings/:code/previews/:photoId` as pending registration in `08-jobs.md` and `docs/api/README.md` (TV1). (TV2, per TV3 PR #46 review)
- 2026-12-03: PA#4 M2 — make file self-contained from fresh seed using Linh's historical fixtures (`GS-1017` for selection, `GS-1018` for `paid_in_full` lock), switch `Photo.url` to authenticated `/api/bookings/:code/previews/:photoId` (`S4`/`S5`), reject duplicate/empty/foreign photo IDs (`400`), and remove PA#3 `POST /api/test-gateway/PAY-3` example. (TV2)
- 2026-11-20: initial version: booking photos, 30-photo selection limit, remaining 70% payment chain. (TV2)
- 2026-11-23: aligned `PAY-3` with `reservationFailure` field, added unknown photo ID (`400`) and post-70%-payment selection lock (`409`) examples (PO #9). (TV2)
- 2026-11-27: QA9 added `expiresAt` to `PAY-3` Payment examples (`B4.2`) and clarified `1..selectionLimit` empty selection (`400`) and locked selection rules (`B4.9`, `B4.10`). (TV2)
