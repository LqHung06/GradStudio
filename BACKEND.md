# BACKEND.md — GradStudio PA#4

> Bản khung khởi tạo PA#4 (M0/M2). Các mục triển khai, test và bằng chứng sẽ được cập nhật đầy đủ theo từng mốc trước khi khóa bản nộp.

## 1. Team

| Vai trò | Họ tên | MSSV | Phụ trách |
|---|---|---|---|
| TV1 | Lê Quốc Hưng | 24120184 | Nền Express/DB/seed, JWT & auth (`G2`), `jobs` & `previews` (`G8`), `admins` & `settings` (`G11`), môi trường return sandbox, `AGENTS.md`, `BACKEND.md` |
| TV2 | Đặng Hoàng Tuấn Kiệt | 24120354 | Catalog (`G1`), giao diện khách (`G3`, `G6`, `G7`, `G9`), cổng thanh toán sandbox (`R8`), nhắc lịch SMTP (`R9`), chọn & nhận ảnh (`R5`, `R6`) |
| TV3 | Lê Công Minh Nhựt | 24120211 | Hội thoại & đề xuất (`G3–G5`), kiểm trùng tài nguyên (`R1`), tạo/giữ chỗ booking (`R2–R4`), quản lý đổi/hủy/giao link Admin (`G10`, `R7`) |

## 2. How to run it

- **Runtime:** Node.js 22 (`v22.23.4` / `node:22-slim`)
- **Database:** PostgreSQL 17 (`postgres:17`)

```sh
cd server
npm ci --ignore-scripts
cp .env.example .env   # điền DATABASE_URL, JWT_SECRET và thông số SMTP/sandbox
npm run seed
npm start
npm test
```

Biến môi trường trong `server/.env.example`:

| Biến | Ý nghĩa | Giá trị mẫu trong `.env.example` |
|---|---|---|
| `PORT` | Cổng Express server lắng nghe trên mọi interface | `3001` |
| `DATABASE_URL` | Chuỗi kết nối duy nhất tới PostgreSQL 17 | `postgres://postgres:postgres@localhost:5432/gradstudio` |
| `JWT_SECRET` | Khóa ký JWT (placeholder, bắt buộc thay bằng chuỗi ngẫu nhiên khi chạy) | `replace-with-random-secret` |
| `APP_NOW` | Mốc thời gian nghiệp vụ cho nhắc lịch / dữ liệu tháng 10/2026 | `2026-10-23T14:00:00+07:00` |
| `UPLOAD_DIR` | Thư mục lưu file preview ngoài `server/src/` | `./uploads` |
| `SMTP_HOST` | Host máy chủ SMTP (Mailpit khi chấm) | `localhost` |
| `SMTP_PORT` | Cổng SMTP | `1025` |
| `SMTP_USER` | Tên đăng nhập SMTP (để trống nếu không xác thực) | *(trống)* |
| `SMTP_PASS` | Mật khẩu SMTP (để trống nếu không xác thực) | *(trống)* |
| `MAIL_FROM` | Địa chỉ người gửi e-mail nhắc lịch | `studio@gradstudio.test` |
| `CORS_ORIGIN` | Origin được phép nếu cần bật CORS (mặc định tắt, dùng same-origin Vite proxy) | *(trống)* |
| `PAYMENT_PROVIDER` | Cổng thanh toán sandbox | `vnpay` |
| `PAYMENT_TTL_MINUTES` | Thời hạn giao dịch thanh toán tính bằng phút (cọc 30% và 70%) | `15` |
| `VNP_TMN_CODE` | Mã terminal sandbox cổng thanh toán (nộp thật trong `marking.env`) | `replace-with-tmn-code` |
| `VNP_HASH_SECRET` | Khóa bí mật ký sandbox cổng thanh toán (nộp thật trong `marking.env`) | `replace-with-hash-secret` |
| `VNP_PAY_URL` | URL trang thanh toán sandbox | `https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html` |
| `VNP_RETURN_URL` | URL trình duyệt quay về trên static server chấm | `http://localhost:4173/thanh-toan/ket-qua` |

## 3. Demo accounts

*(Mật khẩu được lưu dạng hash trong bảng `users`; danh sách tài khoản seed dự kiến cho M2:)*

| Name in examples | Role | User ID | E-mail | Password (demo) | Ghi chú |
|---|---|---|---|---|---|
| `linh` | `customer` | `u-linh` | `linh@gradstudio.test` | `linh-demo` | Khách hàng chính (`c-linh`), hỏi lịch 09:00 |
| `customer2` | `customer` | `u-han` | `han@gradstudio.test` | `han-demo` | Khách thứ hai (`c-han`, `GS-1023`), alias `han` trong PA#3 |
| `thao` | `admin` | `u-thao` | `thao@gradstudio.test` | `thao-demo` | Admin tư vấn, tạo, đổi/hủy booking, gắn link |
| `mai` | `staff` | `u-mai` | `mai@gradstudio.test` | `mai-demo` | Thợ makeup, bận 08:00–12:00 ngày 24/10 (`GS-1021`) |
| `tuan` | `staff` | `u-tuan` | `tuan@gradstudio.test` | `tuan-demo` | Thợ chụp/chỉnh ảnh (`GS-1022`) |
| `staff3` | `staff` | `u-ha` | `ha@gradstudio.test` | `staff3-demo` | Nhân viên không thuộc `GS-1024` (kiểm tra S4) |
| `superadmin` | `superadmin` | `u-superadmin` | `superadmin@gradstudio.test` | `superadmin-demo` | Quản trị tài khoản Admin và cài đặt hệ thống |

## 4. Data model

Schema đề xuất trong `server/db/schema.sql` (đang ở mức khung thiết kế cho phiên chốt M2):

- **Nhân sự, phiên và cài đặt:** `users`, `sessions` (theo dõi `jti`/hạn để hỗ trợ thu hồi logout & khóa Admin), `settings` (giờ mở cửa `weekday` / `weekend`, `reminder_hours_before`), `rooms`, `staff_profiles` (`skill`).
- **Catalog:** `services`, `packages` (`includes_makeup`, `duration_hours`, `edited_photos`, `price`), `extras` (`ex-makeup`, `ex-costume`), `portfolio`, `reviews`.
- **Tư vấn & Booking:** `conversations` → `messages` → `proposals` + `proposal_items` (`pending`/`accepted`/`declined`/`superseded`) → `bookings` (ràng buộc `UNIQUE(conversation_id)` một booking/thread, snapshot `price`/`deposit`/`remaining`, `editor_id`, `selection_locked_at`) + `booking_items` + `resource_reservations` (khoảng nửa mở theo `date`, `start_time`, `end_time`).
- **Công việc & Ảnh:** `jobs` (`makeup`/`shoot`/`edit`, duy nhất theo booking + loại ca hoặc item), `photos` (metadata file do server sinh dưới `UPLOAD_DIR`), `photo_selections` (khóa ngoại về `bookings` và `photos`).
- **Thanh toán & Nhắc lịch:** `payments` (`deposit`/`remaining`, `pending`/`succeeded`/`failed`, `expires_at`, `gateway_ref` unique, `reservation_failure` JSONB), `late_payment_receipts` (tách riêng tiền cổng thực thu nhận sau `expires_at` để Admin đối soát mà không cộng vào booking), `reminders` (`queued`/`sent`/`failed`, `claiming_at` để khóa gửi đồng thời chống gửi trùng).

## 5. Rules and checks

| Rule | Enforced in (`server/src/`) | Test (`server/test/`) | Requests / Commands |
|---|---|---|---|
| R1 — Clash check by person and room | *Pending M4* | *Pending M3* | *Pending M4* |
| R2 — Booking only after customer agrees | *Pending M4* | *Pending M3* | *Pending M4* |
| R3 — Server decides the money | *Pending M4* | *Pending M3* | *Pending M4* |
| R4 — Deposit holds slot, and only then | *Pending M4* | *Pending M3* | *Pending M4* |
| R5 — Photo choice | *Pending M4* | *Pending M3* | *Pending M4* |
| R6 — Steps in order | *Pending M4* | *Pending M3* | *Pending M4* |
| R7 — Changes and cancellations | *Pending M4* | *Pending M3* | *Pending M4* |
| R8 — Real payment gateway | *Pending M4* | *Pending M3* | *Pending M4* |
| R9 — Reminder e-mails | *Pending M4* | *Pending M3* | *Pending M4* |
| S1 — Parameterized queries | *Pending M4* | *Pending M3* | *Pending M4* |
| S2 — No secret in code or Git | *Pending M4* | *Pending M3* | *Pending M4* |
| S3 — CORS locked down | *Pending M4* | *Pending M3* | *Pending M4* |
| S4 — Ownership & role checks | *Pending M4* | *Pending M3* | *Pending M4* |
| S5 — Upload bounds & magic bytes | *Pending M4* | *Pending M3* | *Pending M4* |

## 6. Uploads

- **Định dạng & giới hạn dự kiến:** chỉ nhận JPEG (`image/jpeg`) và PNG (`image/png`) kiểm bằng **magic bytes** đầu file, mỗi lần 1 file dưới field `file`, tối đa **5 MiB (`5242880` bytes)**.
- **Nơi lưu:** thư mục cấu hình bởi `UPLOAD_DIR` (mặc định `./uploads`, nằm ngoài `server/src/`) với tên file ngẫu nhiên do server sinh, bỏ qua tên file do client gửi.
- **Quyền mở:** chỉ người dùng đăng nhập có quyền truy cập booking (`customer` chủ sở hữu, `staff` được phân công vào booking, `admin`) thông qua endpoint tải ảnh có `Authorization: Bearer <token>`, trả đúng `Content-Type` ảnh.

## 7. Sign-in

- Front end giữ JWT ở `localStorage` qua `AuthContext` (`client/src/auth/AuthContext.jsx`) để duy trì phiên khi reload trang hoặc quay về từ cổng thanh toán ngoài trình duyệt; khi đăng xuất hoặc gặp `401`, front end xóa token/user khỏi `localStorage` và chuyển về `/sign-in` kèm thông báo.
- Server ký JWT bằng `JWT_SECRET` với `exp <= 24h`, đọc `role` từ token đã verify và đối chiếu trạng thái `active` / `sessions` trong PostgreSQL.

## 8. Payments and reminders

- *Pending M1–M2 sandbox verification & M4–M5 implementation.*
- Cổng thanh toán dự kiến kiểm thử sandbox (ví dụ VNPAY) quay về `http://localhost:4173/thanh-toan/ket-qua`, xác minh chữ ký / truy vấn trạng thái từ server, không tin trường query chưa ký.
- Nhắc lịch gửi qua SMTP theo các biến `SMTP_*` và `MAIL_FROM` bằng lệnh `npm run reminders`.

## 9. Product owner decisions

- Áp dụng đầy đủ bảng quyết định PO PA#3 (`FRONTEND.md` §5, `docs/po-requirements-pa3.md`) cùng 3 quyết định bổ sung ngày 03/12/2026 (khóa chuyển ngược `shoot`/`makeup` khi 70% còn hạn, đối soát riêng khoản nhận sau hạn, và vô hiệu đề xuất ngay khi khách gửi yêu cầu có cấu trúc đổi ngày/giờ/gói). *(Sẽ bổ sung link bài đăng/comment cụ thể trước M7.)*

## 10. Not done

- Khung khởi tạo PA#4 (`chore/pa4-setup`): mới dựng cấu trúc, `AGENTS.md`, `server/package.json`, `server/.env.example` và khung thiết kế `server/db/schema.sql`.
- Chưa triển khai `npm run seed`, các module nghiệp vụ/bảo mật trong `server/src/`, bộ test `server/test/`, xác nhận giao dịch cổng thanh toán sandbox và luồng SMTP.
