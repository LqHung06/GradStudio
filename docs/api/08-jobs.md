# 08 — Staff jobs and protected previews (G8, R4, R6, S4, S5)

> **Owner:** TV1 Lê Quốc Hưng. This file uses the conventions, the error shape and the **Job** and **Photo** objects defined in [`README.md`](README.md).
> **Seed requirement (PA#4):** Self-contained from a fresh seed (`npm run seed`). Uses seeded historical bookings `GS-1017`, `GS-1018`, `GS-1021`, and `GS-1022` so examples run independently without waiting for `05-bookings.md` or `06-payments.md`.

| Method | Path | Roles |
|---|---|---|
| GET | `/api/jobs` | staff |
| GET | `/api/jobs/:id` | staff (assigned) |
| PATCH | `/api/jobs/:id` | staff (assigned) |
| POST | `/api/bookings/:code/previews` | staff (assigned: `shoot` or `edit`) |
| GET | `/api/bookings/:code/previews/:photoId` | customer (own), admin, staff (assigned) |

## What a job is

A job is one piece of work for one staff member on one booking: `makeup`, `shoot` or `edit`. When a 30% deposit is verified on time without a slot clash (or an Admin recovers a clashed deposit onto a free slot), a booking atomically gets `shoot` + `edit` jobs, plus at most one `makeup` job when the snapshotted package (`includesMakeup`) or extras (`ex-makeup`) require makeup (`R4`). The `edit` job uses the explicit `editorId` recorded at booking creation (legacy fixtures without `editorId` fall back to the shoot staff).

- `id` is always `J-<booking code>-<kind>`.
- An `edit` job has no time or room (`date`, `start`, `end`, `room` are `null`). It may only be updated after the customer has saved a photo selection (`selectedCount > 0`) and paid the remaining 70% (`paid_in_full`), and is locked once the Admin attaches `finalLink` (R6, B4.8, B4.11).
- `previewCount` is the number of photos the booking has (see `GET /api/bookings/:code/photos`). It is the same on every job of a booking.
- A staff member sees only their own jobs (`S4`).
- Updating a job never changes the booking or conversation status. Completing all `shoot` jobs and any required `makeup` jobs (`done`), together with a saved nonempty photo selection, is checked by `06-payments.md` before starting the remaining 70% payment (`R6`, PO `03/12/2026` rule #1).
- While unlocked, a staff member may change their job status in any order, including stepping backward (`done` → `in_progress` or `todo`).
- **Locking rules (`409 CONFLICT` on `PATCH /api/jobs/:id` without mutating status or note; `GET` history always stays readable):**
  - **Cancelled booking:** all jobs are read-only history; `PATCH /api/jobs/:id` and `POST /api/bookings/:code/previews` return `409 CONFLICT`.
  - **Active pending 70% payment (`R6`, PO `03/12/2026` rule #1):** while a `remaining` (70%) payment on this booking is `pending` and `serverNow < Date.parse(expiresAt)`, `PATCH /api/jobs/:id` refuses moving `shoot` or `makeup` jobs out of `done` with `409 CONFLICT` and `details: {"retryAt": payment.expiresAt}`. Once the attempt expires (`serverNow >= Date.parse(expiresAt)`) or fails, backward transitions unlock again (subject to the remaining guards); moving a required job back below `done` then blocks starting a new 70% attempt in `06-payments.md`.
  - **Paid in full / completed (`R6`, B4.8):** once `booking.paymentStatus === "paid_in_full"` or `booking.status === "completed"`, `makeup` and `shoot` jobs are locked at `done` (`details: null`).
  - **Edit job (`R6`, B4.8, B4.11):** locked until `booking.selection.selectedCount > 0` **and** `booking.paymentStatus === "paid_in_full"`; locked again once `booking.finalLink` is set or `booking.status === "completed"`.

## Fresh-seed fixtures used in this file

| Booking | Status / Payment | Seeded jobs & previews |
|---|---|---|
| `GS-1017` | `booked` / `deposit_paid`, `selectedCount: 0`, `finalLink: null` | `J-GS-1017-makeup` (Mai, `done`), `J-GS-1017-shoot` (Tuấn, `done`), `J-GS-1017-edit` (Tuấn, `todo`); 36 previews (`ph-1017-01` … `ph-1017-36`). |
| `GS-1018` | `booked` / `paid_in_full`, `selectedCount: 30`, `finalLink: null` | `J-GS-1018-makeup` (Mai, `done`), `J-GS-1018-shoot` (Tuấn, `done`), `J-GS-1018-edit` (Tuấn, `done`); 36 previews (`ph-1018-01` … `ph-1018-36`). |
| `GS-1021` | `booked` / `deposit_paid` (24/10 `08:00–12:00`, Phòng A) | `J-GS-1021-makeup` (Mai, `todo`), `J-GS-1021-shoot` (`staff3` Hà, `todo`), `J-GS-1021-edit` (`staff3` Hà, `todo`), 0 previews. |
| `GS-1022` | `booked` / `deposit_paid` (20/10 `09:00–10:30`, Phòng B) | `J-GS-1022-shoot` (Tuấn, `done`), `J-GS-1022-edit` (Tuấn, `todo`); 36 previews (`ph-101` … `ph-136`). |

**Ordering:** jobs are sorted by `date`, then `start`. Jobs with no date (`edit`) come last, ordered by booking code.

---

## GET /api/jobs

The signed-in staff member's jobs.

- **Roles:** staff. A staff member gets only their own jobs.
- **Query:**

| Parameter | Required | Values |
|---|---|---|
| `status` | no | `todo`, `in_progress` or `done`. Returns only jobs in that status. |

- **200 OK:** `{"jobs": [Job…]}`. The list is `[]` when the staff member has no job (or in `MOCK_MODE=empty`).
- **Errors:**

| Status | `error.code` | When |
|---|---|---|
| 400 | `VALIDATION` | `status` is not one of the values. `fields.status` is set. |
| 401 | `UNAUTHENTICATED` | No token |
| 403 | `FORBIDDEN` | The caller is not staff |

### Examples (self-contained from fresh seed)

Tuấn's jobs from a fresh seed. Shoots have a room object. Edit jobs appear last with `date`, `start`, `end` and `room` set to `null`.

```http
GET /api/jobs
Authorization: Bearer {{token:tuan}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"jobs": [
  {"id": "…", "bookingCode": "…", "kind": "…", "date": "…", "start": "…", "end": "…",
   "room": "…", "staff": {"id": "u-tuan", "name": "Tuấn"},
   "customer": {"id": "…", "name": "…"}, "packageName": "…",
   "status": "done", "note": "…", "previewCount": 36},
  …
]}
```

Mai's seeded make-up jobs (including GS-1021 08:00–12:00):

```http
GET /api/jobs
Authorization: Bearer {{token:mai}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"jobs": [
  {"id": "…", "bookingCode": "…", "kind": "makeup", "date": "…", "start": "…", "end": "…",
   "room": "…", "staff": {"id": "u-mai", "name": "Mai"},
   "customer": {"id": "…", "name": "…"}, "packageName": "…",
   "status": "…", "note": "…", "previewCount": 0},
  …
]}
```

Tuấn's finished jobs include both shoots and edits. Finished edits have a null schedule and room.

```http
GET /api/jobs?status=done
Authorization: Bearer {{token:tuan}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"jobs": [
  {"id": "…", "bookingCode": "…", "kind": "…", "date": "…", "start": "…", "end": "…",
   "room": "…", "staff": {"id": "u-tuan", "name": "Tuấn"},
   "customer": {"id": "…", "name": "…"}, "packageName": "…",
   "status": "done", "note": "…", "previewCount": 36},
  …
]}
```

An unknown status:

```http
GET /api/jobs?status=finished
Authorization: Bearer {{token:tuan}}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ", "fields": {"status": "Trạng thái không hợp lệ"}, "details": null}}
```

A customer cannot read jobs:

```http
GET /api/jobs
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Bạn không có quyền truy cập chức năng này", "fields": {}, "details": null}}
```

---

## GET /api/jobs/:id

One job of the signed-in staff member.

- **Roles:** staff (assigned): only the staff member the job belongs to.
- **Path:** `id`, a job id such as `J-GS-1024-shoot`.
- **200 OK:** `{"job": Job}`.
- **Errors:**

| Status | `error.code` | When |
|---|---|---|
| 401 | `UNAUTHENTICATED` | No token |
| 403 | `FORBIDDEN` | The caller is not staff |
| 404 | `NOT_FOUND` | No such job, or it belongs to another staff member |

### Examples (self-contained from fresh seed)

```http
GET /api/jobs/J-GS-1022-shoot
Authorization: Bearer {{token:tuan}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"job": {"id": "J-GS-1022-shoot", "bookingCode": "GS-1022", "kind": "shoot", "date": "2026-10-20", "start": "09:00", "end": "10:30",
  "room": {"id": "r-b", "name": "Phòng B"}, "staff": {"id": "u-tuan", "name": "Tuấn"},
  "customer": {"id": "u-khoa", "name": "Trần Minh Khoa"}, "packageName": "Gói Chân dung CV",
  "status": "done", "note": "", "previewCount": 36}}
```

Tuấn reads his finished edit job for `GS-1018`.

```http
GET /api/jobs/J-GS-1018-edit
Authorization: Bearer {{token:tuan}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"job": {"id": "J-GS-1018-edit", "bookingCode": "GS-1018", "kind": "edit", "date": null, "start": null, "end": null,
  "room": null, "staff": {"id": "u-tuan", "name": "Tuấn"},
  "customer": {"id": "u-linh", "name": "Linh"}, "packageName": "Gói Tốt nghiệp Premium",
  "status": "done", "note": "", "previewCount": 36}}
```

`staff3` (Hà) reads her assigned `GS-1021` shoot job:

```http
GET /api/jobs/J-GS-1021-shoot
Authorization: Bearer {{token:staff3}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"job": {"id": "J-GS-1021-shoot", "bookingCode": "GS-1021", "kind": "shoot", "date": "2026-10-24", "start": "08:00", "end": "12:00",
  "room": {"id": "r-a", "name": "Phòng A"}, "staff": {"id": "u-ha", "name": "Hà"},
  "customer": {"id": "u-bao", "name": "Hồ Gia Bảo"}, "packageName": "Gói Kỷ yếu lớp",
  "status": "todo", "note": "", "previewCount": 0}}
```

Mai's job, asked for by Tuấn:

```http
GET /api/jobs/J-GS-1021-makeup
Authorization: Bearer {{token:tuan}}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error": {"code": "NOT_FOUND", "message": "Không tìm thấy việc này", "fields": {}, "details": null}}
```

---

## PATCH /api/jobs/:id

Updates the status of one's own job, and optionally its note.

- **Roles:** staff (assigned).
- **Path:** `id`, a job id.
- **Body:**

| Field | Type | Required | Limits |
|---|---|---|---|
| `status` | string | yes | `todo`, `in_progress` or `done` |
| `note` | string | no | At most 500 characters. Left out: the note does not change. `""` clears it. |

- **200 OK:** `{"job": Job}`, the job after the change. The front end shows this answer without reloading the list.
- **Errors:**

| Status | `error.code` | When |
|---|---|---|
| 400 | `VALIDATION` | `status` is missing or unknown, or `note` is too long. `fields` names the field. |
| 401 | `UNAUTHENTICATED` | No token |
| 403 | `FORBIDDEN` | The caller is not staff |
| 404 | `NOT_FOUND` | No such job, or it belongs to another staff member |
| 409 | `CONFLICT` | Job is locked by booking/payment state (status and note remain unchanged): booking is `cancelled` (`"Booking đã hủy, không thể cập nhật công việc"`); a `remaining` (70%) payment is `pending` and `serverNow < Date.parse(expiresAt)` blocking backward transitions of `shoot`/`makeup` out of `done` (`details: {"retryAt": payment.expiresAt}`); `makeup`/`shoot` after `paid_in_full` or `completed` (`"Khách đã thanh toán đủ 70%, không thể cập nhật việc makeup/chụp ảnh"`, `details: null`); `edit` before photo selection is saved and `paid_in_full` (`"Chỉ được cập nhật việc chỉnh ảnh sau khi khách đã lưu danh sách ảnh và thanh toán đủ 70%"`, `details: null`); or `edit` after `finalLink` is attached / `completed` (`"Booking đã gắn link ảnh hoàn chỉnh, không thể cập nhật việc chỉnh ảnh"`, `details: null`). |

While unlocked, any status may follow any other (including stepping backward).

### Examples (self-contained from fresh seed)

`staff3` (Hà) starts and completes `J-GS-1021-shoot`:

```http
PATCH /api/jobs/J-GS-1021-shoot
Authorization: Bearer {{token:staff3}}
Content-Type: application/json

{"status": "done", "note": "Đã chụp xong lớp 12A3, chuẩn bị đăng ảnh xem trước"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"job": {"id": "J-GS-1021-shoot", "bookingCode": "GS-1021", "kind": "shoot", "date": "2026-10-24", "start": "08:00", "end": "12:00",
  "room": {"id": "r-a", "name": "Phòng A"}, "staff": {"id": "u-ha", "name": "Hà"},
  "customer": {"id": "u-bao", "name": "Hồ Gia Bảo"}, "packageName": "Gói Kỷ yếu lớp",
  "status": "done", "note": "Đã chụp xong lớp 12A3, chuẩn bị đăng ảnh xem trước", "previewCount": 0}}
```

An unknown status:

```http
PATCH /api/jobs/J-GS-1022-shoot
Authorization: Bearer {{token:tuan}}
Content-Type: application/json

{"status": "finished"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ", "fields": {"status": "Trạng thái không hợp lệ"}, "details": null}}
```

Mai cannot change Tuấn's job:

```http
PATCH /api/jobs/J-GS-1022-shoot
Authorization: Bearer {{token:mai}}
Content-Type: application/json

{"status": "in_progress"}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error": {"code": "NOT_FOUND", "message": "Không tìm thấy việc này", "fields": {}, "details": null}}
```

Tuấn tries to start `J-GS-1022-edit` before Khoa saves a photo selection and pays the remaining 70% (B4.11):

```http
PATCH /api/jobs/J-GS-1022-edit
Authorization: Bearer {{token:tuan}}
Content-Type: application/json

{"status": "in_progress"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "Chỉ được cập nhật việc chỉnh ảnh sau khi khách đã lưu danh sách ảnh và thanh toán đủ 70%", "fields": {}, "details": null}}
```

Tuấn cannot move `J-GS-1018-shoot` back once `GS-1018` is already `paid_in_full`:

```http
PATCH /api/jobs/J-GS-1018-shoot
Authorization: Bearer {{token:tuan}}
Content-Type: application/json

{"status": "in_progress"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "Khách đã thanh toán đủ 70%, không thể cập nhật việc makeup/chụp ảnh", "fields": {}, "details": null}}
```

PO `03/12/2026` rule #1 — when Linh saves a selection and starts an unexpired pending 70% payment on `GS-1017`, moving either `shoot` or `makeup` out of `done` returns `409 CONFLICT` with `details.retryAt`:

```http
PUT /api/bookings/GS-1017/selection
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"photoIds": ["ph-1017-01"]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"bookingCode": "GS-1017", "limit": 30, "selectedIds": ["ph-1017-01"]}
```

```http
POST /api/bookings/GS-1017/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"kind": "remaining"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "payment": {
    "id": "PAY-1",
    "bookingCode": "GS-1017",
    "kind": "remaining",
    "amount": 1260000,
    "status": "pending",
    "provider": "vnpay",
    "gatewayRef": "…",
    "failureReason": null,
    "reservationFailure": null,
    "lateCapture": null,
    "createdAt": "…",
    "expiresAt": "…",
    "receivedAt": null
  },
  "redirectUrl": "…"
}
```

```http
PATCH /api/jobs/J-GS-1017-shoot
Authorization: Bearer {{token:tuan}}
Content-Type: application/json

{"status": "in_progress"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "Khách đang thanh toán 70% còn lại, tạm khóa chuyển trạng thái việc chụp ảnh.", "fields": {}, "details": {"retryAt": "…"}}}
```

```http
PATCH /api/jobs/J-GS-1017-makeup
Authorization: Bearer {{token:mai}}
Content-Type: application/json

{"status": "in_progress"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "Khách đang thanh toán 70% còn lại, tạm khóa chuyển trạng thái việc makeup.", "fields": {}, "details": {"retryAt": "…"}}}
```

---

## POST /api/bookings/:code/previews

Adds one low-resolution preview photo to a booking's gallery.

- **Roles:** staff (assigned): the photographer or editor of the booking (`shoot` or `edit` job on it). The make-up artist cannot upload (`403 FORBIDDEN`).
- **Path:** `code`, a booking code such as `GS-1022`.
- **Body:** `multipart/form-data` with one field:

| Field | Type | Required | Limits |
|---|---|---|---|
| `file` | file | yes | Real JPEG (`FF D8 FF`) or PNG (`89 50 4E 47 0D 0A 1A 0A`) verified by file magic bytes (`image/jpeg`, `image/png`), at most **5 MiB (`5 242 880` bytes)**. One file per request (`S5`). |

  The front end checks `file.type` and `file.size <= 5242880` before sending and shows the message next to the file input. On the server (`S5`), client filenames (such as `../../evil.png`) and declared MIME headers alone are never trusted: the server inspects the uploaded magic bytes, rejects spoofed files (`HTML`/`SVG`/`PDF` renamed to `.jpg`/`.png`) with `400 VALIDATION`, stores accepted files under `UPLOAD_DIR` (outside `server/src/`) using a server-generated random filename with extension derived from the verified bytes, and removes any temporary/stored file if validation or DB insertion fails.
- **201 Created:** `{"photo": Photo, "totalPhotos": number}`. `totalPhotos` is the number of photos the booking has after this upload, and `photo.url` is `/api/bookings/<code>/previews/<photoId>`.
- **Errors:**

| Status | `error.code` | When | `error.fields` |
|---|---|---|---|
| 400 | `VALIDATION` | No `file` field | `{"file": "Vui lòng chọn ảnh"}` |
| 400 | `VALIDATION` | Invalid magic bytes or unsupported file type | `{"file": "Chỉ nhận ảnh JPEG hoặc PNG"}` |
| 400 | `VALIDATION` | File content larger than 5 MiB (`5 242 880` bytes) | `{"file": "Ảnh tối đa 5 MiB"}` |
| 401 | `UNAUTHENTICATED` | No token | `{}` |
| 403 | `FORBIDDEN` | The caller is not staff, or is staff on this booking without a `shoot` or `edit` job | `{}` |
| 404 | `NOT_FOUND` | No such booking, or the caller has no job on it | `{}` |
| 409 | `CONFLICT` | The booking is `cancelled` (history is read-only; message: `"Booking đã hủy, không thể đăng ảnh xem trước"`). No photo is added. | `{}` |

**Order of checks (nothing stored on disk or DB if refused):**
1. token (`401`);
2. role (`403` if not staff);
3. booking & job ownership (`404` if not assigned, `403` if assigned only as make-up artist);
4. booking status (`409` if `cancelled`);
5. multipart `file` present (`400`);
6. file size `<= 5 242 880` bytes (`400`);
7. magic bytes JPEG/PNG (`400`).

### Examples (self-contained from fresh seed)

Tuấn uploads a preview to seeded `GS-1022` (36 seeded photos) at the exact 5 MiB (`5 242 880` bytes) PNG boundary:

```sh
curl -i http://localhost:3001/api/bookings/GS-1022/previews \
  -H "Authorization: Bearer {{token:tuan}}" \
  -F "file=@{{file:preview-37.png:5242880B}};type=image/png"
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"photo": {"id": "…", "bookingCode": "GS-1022", "url": "…", "alt": "…",
  "uploadedBy": {"id": "u-tuan", "name": "Tuấn"}, "uploadedAt": "…"},
 "totalPhotos": 37}
```

A file exceeding 5 MiB by 1 byte (`5 242 881` bytes):

```sh
curl -i http://localhost:3001/api/bookings/GS-1022/previews \
  -H "Authorization: Bearer {{token:tuan}}" \
  -F "file=@{{file:over-limit.png:5242881B}};type=image/png"
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ", "fields": {"file": "Ảnh tối đa 5 MiB"}, "details": null}}
```

A PDF instead of a photo (magic bytes `%PDF-` rejected):

```sh
curl -i http://localhost:3001/api/bookings/GS-1022/previews \
  -H "Authorization: Bearer {{token:tuan}}" \
  -F "file=@{{file:cv.pdf:200KB}};type=application/pdf"
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ", "fields": {"file": "Chỉ nhận ảnh JPEG hoặc PNG"}, "details": null}}
```

The make-up artist of `GS-1017` cannot upload previews:

```sh
curl -i http://localhost:3001/api/bookings/GS-1017/previews \
  -H "Authorization: Bearer {{token:mai}}" \
  -F "file=@{{file:preview-02.png:300KB}};type=image/png"
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "FORBIDDEN", "message": "Chỉ thợ chụp hoặc chỉnh ảnh của booking này được đăng ảnh xem trước", "fields": {}, "details": null}}
```

A booking Tuấn has no job on:

```sh
curl -i http://localhost:3001/api/bookings/GS-1021/previews \
  -H "Authorization: Bearer {{token:tuan}}" \
  -F "file=@{{file:preview-03.png:300KB}};type=image/png"
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error": {"code": "NOT_FOUND", "message": "Không tìm thấy booking này", "fields": {}, "details": null}}
```

---

## GET /api/bookings/:code/previews/:photoId

Streams the stored preview image bytes for a single photo after enforcing authentication and booking-level scope (`S4`, `S5`). Replaces PA#3's unauthenticated `/samples/*.svg` paths.

- **Roles:** `customer` (own booking), `admin` (all), or `staff` (assigned to any job on that booking, including make-up artist).
- **Path:** `code` (`GS-...`), `photoId` (photo belonging to `bookingCode === code`).
- **200 OK:** Raw binary image payload matching the stored verified `mime_type` (`image/jpeg` or `image/png`), with `Content-Type: image/jpeg` or `image/png` and `Cache-Control: private, no-store`.
- **Errors:**

| Status | `error.code` | When |
|---|---|---|
| 401 | `UNAUTHENTICATED` | Missing, invalid, expired, or revoked token |
| 403 | `FORBIDDEN` | Caller's role is outside `customer` / `admin` / `staff` |
| 404 | `NOT_FOUND` | Unknown booking/photo, `photoId` belongs to another booking, or caller lacks ownership/assignment on `code` |

### Examples (self-contained from fresh seed)

Linh (owner) and Mai (assigned make-up artist on `GS-1017`) download `ph-1017-01`; responses stream raw image bytes with the headers shown below (body omitted from the static HTTP block):

```http
GET /api/bookings/GS-1017/previews/ph-1017-01
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: image/png
Cache-Control: private, no-store
```

```http
GET /api/bookings/GS-1017/previews/ph-1017-01
Authorization: Bearer {{token:mai}}
```

```http
HTTP/1.1 200 OK
Content-Type: image/png
Cache-Control: private, no-store
```

Unauthenticated request:

```http
GET /api/bookings/GS-1017/previews/ph-1017-01
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error": {"code": "UNAUTHENTICATED", "message": "Vui lòng đăng nhập để tiếp tục", "fields": {}, "details": null}}
```

Another customer (`customer2`), an unassigned staff member (`staff3`), or a `photoId` belonging to another booking (`ph-101` belongs to `GS-1022`) all receive `404 NOT_FOUND`:

```http
GET /api/bookings/GS-1017/previews/ph-1017-01
Authorization: Bearer {{token:customer2}}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error": {"code": "NOT_FOUND", "message": "Không tìm thấy ảnh này", "fields": {}, "details": null}}
```

```http
GET /api/bookings/GS-1017/previews/ph-1017-01
Authorization: Bearer {{token:staff3}}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error": {"code": "NOT_FOUND", "message": "Không tìm thấy ảnh này", "fields": {}, "details": null}}
```

```http
GET /api/bookings/GS-1017/previews/ph-101
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error": {"code": "NOT_FOUND", "message": "Không tìm thấy ảnh này", "fields": {}, "details": null}}
```

## Historical PA#3 mock reference (`mock/`)

- **Legacy PA#3 mock:** `mock/server.mjs` did not write uploaded files to disk and returned `/samples/preview-NN.svg` (expanding the first upload on a booking to 36 synthetic entries). Those behaviors applied only to PA#3 (`2526dc5`). PA#4 Express stores single uploaded files on disk in `UPLOAD_DIR`, checks magic bytes (`S5`), and serves bytes through `GET /api/bookings/:code/previews/:photoId` (`S4`).

## Changes

Every change to this file gets a line here: the date, what changed and why.

- 2026-12-29 · PA6 client recovery. A dropped PATCH or preview POST response can hide a successful write. Re-read the assigned job or gallery and require reconciliation before another write. A higher photo count alone cannot identify the upload. Rechecks also need the booking fields that govern Staff permissions. API unchanged. (TV1)

- 2026-12-07. Describe the mixed shoot/edit job lists and add the seeded `J-GS-1018-edit` response with null `date`, `start`, `end` and `room`. [PR #56 review](https://github.com/LqHung06/GradStudio/pull/56#pullrequestreview-6217178733)

- 2026-12-04: PA#4 M2 — add `GET /api/bookings/:code/previews/:photoId` (`S4`, `S5` with `Content-Type` image and `Cache-Control: private, no-store`); specify S5 magic-byte JPEG/PNG verification, random UUID disk storage outside `server/src/`, and orphan cleanup on error; document PO `03/12/2026` rule #1 locking `shoot`/`makeup` backward transitions out of `done` during an active pending 70% payment (`409 CONFLICT` with `details.retryAt`, reopening after expiry/failure) and locking both at `paid_in_full`; rewrite examples to run self-contained from fresh seed (`GS-1017`, `GS-1018`, `GS-1021`, `GS-1022`). (TV1)

- 2026-11-19: first version. (TV1)
- 2026-11-23: align with PO #2/#3 and 23/11 plan (R02, R06, R11): refuse `PATCH /api/jobs/:id` and `POST /api/bookings/:code/previews` with `409 CONFLICT` when the booking is `cancelled` while keeping `GET` history; measure exact file part payload against 5 MiB (`5 242 880` bytes) instead of total `Content-Length`, update error text to `"Ảnh tối đa 5 MiB"`, and test exact `5242880B` / `5242881B` boundaries. (TV1)
- 2026-11-27: align with PO B2.1, B4.8 and B4.11 (QA8): lock `makeup`/`shoot` updates (`409 CONFLICT`) once the booking is `paid_in_full` or `completed`; lock `edit` updates until the customer has saved at least 1 selected photo and paid 70% (`paid_in_full`), and lock `edit` again once `finalLink` is attached or `completed`; preserve free status transitions (including backward) while unlocked and add `409` example on `J-GS-1024-edit`. (TV1)
