# BACKEND.md — GradStudio PA#4

> Bản chốt nộp bài ngày 14/12/2026 (nền `00f5512` sau PR #67–#69 + cập nhật Option B3 `APP_NOW=` trống mặc định trong `server/.env.example`): tích hợp đầy đủ backend Express/PostgreSQL 17, client React M5, sửa PO 10/12 (`R4`, `R8`), 14 khối check độc lập từ seed mới (§5), bằng chứng VNPAY Sandbox + Sandbox hosts + Mailpit (§8), và kiểm chứng trực tiếp trên gói nộp cuối. Các giới hạn đã biết ghi tại [mục 10](#10-not-done).

## 1. Team

| Vai trò | Họ tên | MSSV | Phụ trách |
|---|---|---|---|
| TV1 | Lê Quốc Hưng | 24120184 | Nền Express/DB/seed, JWT & auth (`G2`), `jobs` & `previews` (`G8`), `admins` & `settings` (`G11`), môi trường return sandbox, `AGENTS.md`, `BACKEND.md` |
| TV2 | Đặng Hoàng Tuấn Kiệt | 24120354 | Catalog (`G1`), giao diện khách (`G3`, `G6`, `G7`, `G9`), cổng thanh toán sandbox (`R8`), nhắc lịch SMTP (`R9`), chọn & nhận ảnh (`R5`, `R6`) |
| TV3 | Lê Công Minh Nhựt | 24120211 | Hội thoại & đề xuất (`G3–G5`), kiểm trùng tài nguyên (`R1`), tạo/giữ chỗ booking (`R2–R4`), quản lý đổi/hủy/giao link Admin (`G10`, `R7`) |

## 2. How to run it

- **Runtime:** Node.js 22 (`v22.23.4` / `node:22-slim`)
- **Database:** PostgreSQL 17 (`postgres:17`)

**PA#5.** [Quick Start](docs/pa5-clean-environment.md) hướng dẫn dựng PostgreSQL và chạy trong Docker. Nếu chạy trực tiếp, chuẩn bị hai DB PostgreSQL 17 riêng, rỗng và có thể xóa. Từ gốc repo, cài dependency trước khi nhập thông tin kết nối.

```bash
npm --prefix server ci --ignore-scripts
```

Khi cài thành công, **ngắt kết nối mạng ngoài trước khi chạy HTTP test**. Giữ kết nối đến PostgreSQL cục bộ và xác nhận đúng máy chủ tạm. Chạy khối sau bằng script Bash riêng từ gốc repo. Nhập `TEST_DSN` cho `gs_test` và `DEMO_DSN` cho `gs_demo`. Dùng dạng `postgresql://<user>:<password>@<host>:<port>/<database>` không kèm query string và mã hóa URL các ký tự đặc biệt trong tên đăng nhập hoặc mật khẩu. Không ghi bí mật vào lệnh lưu trong lịch sử shell.

```bash
set +x
set -euo pipefail
read -rs -p 'DSN gs_test: ' TEST_DSN
printf '\n'
read -rs -p 'DSN gs_demo: ' DEMO_DSN
printf '\n'
check_db() {
  DATABASE_URL="$1" node --input-type=module - "$2" <<'NODE'
import { createRequire } from 'node:module';

const { Client } = createRequire(new URL('./server/package.json', import.meta.url))('pg');
const expected = process.argv[2];
const dsn = process.env.DATABASE_URL;
let client;
try {
  if (!dsn || /[?#]/.test(dsn) || !/^postgres(ql)?:\/\//.test(dsn)) throw new Error();
  client = new Client({
    connectionString: dsn,
    connectionTimeoutMillis: 3000,
    query_timeout: 3000,
  });
  await client.connect();
  const { rows } = await client.query('SELECT current_database() AS name');
  if (rows[0]?.name !== expected) throw new Error();
} catch {
  console.error(`Không xác nhận được DB ${expected}. Dừng trước khi ghi dữ liệu.`);
  process.exitCode = 1;
} finally {
  await client?.end();
}
NODE
}

# Kiểm cả hai đích trước test, rồi xác nhận lại DB demo ngay trước seed.
check_db "$TEST_DSN" gs_test
check_db "$DEMO_DSN" gs_demo
DATABASE_URL="$TEST_DSN" npm --prefix server test
check_db "$DEMO_DSN" gs_demo
export DATABASE_URL="$DEMO_DSN"
UPLOAD_DIR="$(mktemp -d)"
JWT_SECRET="$(node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('hex'))")"
export UPLOAD_DIR JWT_SECRET
npm --prefix server run seed
npm --prefix server start
```

Mỗi lần `check_db` giới hạn thời gian chờ kết nối và chờ kết quả truy vấn ở 3 giây cho từng bước. Nếu quá hạn, script dừng trước lệnh npm tiếp theo. Các giới hạn này chỉ áp dụng cho bước xác minh DB.

`TEST_DSN` và `DEMO_DSN` chỉ là biến Bash dùng trong ví dụ. Ứng dụng đọc `DATABASE_URL`. Chạy ví dụ bằng script riêng, tắt shell tracing và giữ thư mục ảnh cho đến khi kết thúc demo. Dọn thư mục tạm của phiên sau khi dừng server.

`server/.env.example` chỉ liệt kê 17 biến trống. Không cần sao chép tệp nếu đã truyền biến cho tiến trình. Khi chạy qua npm trong `server/`, Node có thể nạp `server/.env` nếu có. Không dùng tệp môi trường cá nhân trong phiên thử sạch. Chỉ dùng SMTP với Mailpit và chỉ cấp thông tin VNPAY Sandbox khi thử thanh toán. Các ghi nhận PA#4 bên dưới phản ánh lần chạy lịch sử.

| Biến | Ý nghĩa | Mặc định khi bỏ trống hoặc cách cấp |
|---|---|---|
| `PORT` | Cổng Express server lắng nghe trên mọi interface | `3001` |
| `DATABASE_URL` | PostgreSQL 17 cho test, seed, server và dispatcher | Bắt buộc, truyền theo từng DB như trên |
| `JWT_SECRET` | Ký và xác minh JWT | Bắt buộc khi khởi động, sinh 32 byte ngẫu nhiên như trên |
| `APP_NOW` | Đồng hồ nghiệp vụ | Trống dùng giờ thực. Chỉ đặt thời điểm ISO 8601 có múi giờ khi mô phỏng |
| `UPLOAD_DIR` | Lưu ảnh preview | Mặc định `./uploads` theo thư mục chạy. Dùng thư mục riêng ngoài repo |
| `SMTP_HOST` | Mailpit | Dispatcher dùng `127.0.0.1`. Trong mạng Docker dùng alias `mailpit` |
| `SMTP_PORT` | Cổng SMTP | `1025` |
| `SMTP_USER` | Tên đăng nhập SMTP | Trống khi Mailpit không yêu cầu xác thực |
| `SMTP_PASS` | Mật khẩu SMTP | Trống khi không xác thực |
| `MAIL_FROM` | Người gửi | Dispatcher dùng `studio@gradstudio.test` |
| `CORS_ORIGIN` | Origin cho CORS | Để trống khi dùng proxy cùng origin |
| `PAYMENT_PROVIDER` | Cổng thanh toán | Dịch vụ dùng `vnpay` |
| `PAYMENT_TTL_MINUTES` | Thời hạn giao dịch (phút) | `15` |
| `VNP_TMN_CODE` | Mã terminal | Cấp riêng khi thử Sandbox |
| `VNP_HASH_SECRET` | Khóa ký | Cấp riêng khi thử Sandbox |
| `VNP_PAY_URL` | URL thanh toán | Mặc định `https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html` |
| `VNP_RETURN_URL` | URL quay lại khi dùng Sandbox | Cần đặt theo môi trường, ví dụ `http://localhost:4173/thanh-toan/ket-qua` |

### M6 TV1 — Bản sạch và giới hạn tài nguyên (08/12/2026)

Nền **`ea294db` + diff `server/src/start.mjs`** trên nhánh `fix/pa4-tv1-m6-startup` (chưa commit). Export chỉ lấy file tracked, kiểm không có `node_modules`/`.env`, sau đó chép đúng file startup đã sửa vào bản sạch. Đối chiếu hash của 57 file server với nguồn đang kiểm; toàn bộ test giữ nguyên.

| Môi trường/lệnh | Kết quả đo |
|---|---|
| `node:22-slim` | **Node v22.23.5**, npm **10.9.9**; image digest `sha256:be979e5523c76fa4d5ca4ebd3099078f220aa47ec39c48ad5b5df9314debd6eb` |
| `postgres:17` | **PostgreSQL 17.12**, image digest `sha256:97fb53376be3e4fb1a8a61421daa69dcc3bf2fa39bda3259f5245f9a455af1a9` |
| Giới hạn container Node | `--cpus=1 --memory=1g --pids-limit=256`; inspect: NanoCpus **1000000000**, Memory **1073741824**, PidsLimit **256** |
| `cd server && npm ci --ignore-scripts` | **Exit 0**, **6809 ms**, 103 packages (còn mạng ngoài ở bước cài) |
| `npm test` trên DB `tv1_test` trống | Sau cắt mạng ngoài: **42/42 PASS**, 0 fail/skip, **exit 0**, **112653 ms** toàn lệnh; TAP **112086.111112 ms**, dưới 5 phút |
| DB khác `tv1_seed`, `npm run seed` hai lần | **Exit 0** cả hai, **3121 / 2171 ms**; count và PK của **23 bảng** giữ nguyên |
| `npm start`, probe từ container peer riêng | **1479 ms** từ bắt đầu start đến HTTP qua `http://gradstudio-m6-node:3001`; `/api/auth/me` **401**, `/api/services` **200** với 3 services; xác nhận bind mọi interface |

Mạng `gradstudio-m6-egress` chỉ dùng để cài package, được disconnect rồi xóa trước test. Runner/PG/peer sau đó chỉ nối mạng Docker **`--internal`**, không publish port. Runner không có default route; probe HTTPS registry và TCP `1.1.1.1:443` bị chặn, truy vấn PG nội bộ vẫn thành công. Các helper gateway/SMTP của test chạy nội bộ; không mở mạng ngoài để làm xanh test.

Các lệnh chính đã dùng (giá trị password dưới đây phải do người chạy đặt riêng, không lưu vào Git):

```sh
# Chạy tại repo; M6_PG_PASSWORD là mật khẩu DB thử, M6_JWT_SECRET là khóa ngẫu nhiên.
# Ví dụ không chứa credential thật; không chép các biến này vào tài liệu/commit.
M6_EXPORT=$(mktemp -d)
git archive HEAD | tar -x -C "$M6_EXPORT"
# Cần bước này khi diff startup chưa commit như lượt kiểm hiện tại.
cp server/src/start.mjs "$M6_EXPORT/server/src/start.mjs"
docker network create --internal gradstudio-m6-internal
docker network create gradstudio-m6-egress
docker run -d --name gradstudio-m6-pg --network gradstudio-m6-internal --network-alias pg \
  -e POSTGRES_USER=gradstudio -e POSTGRES_PASSWORD="$M6_PG_PASSWORD" -e POSTGRES_DB=tv1_test postgres:17
docker run -d --name gradstudio-m6-node --cpus=1 --memory=1g --pids-limit=256 \
  --user 1000:1000 --network gradstudio-m6-egress \
  --mount type=bind,src="$M6_EXPORT",dst=/workspace --workdir /workspace/server \
  -e npm_config_cache=/tmp/npm-cache -e UPLOAD_DIR=/tmp/m6-uploads \
  -e DATABASE_URL="postgres://gradstudio:$M6_PG_PASSWORD@pg:5432/tv1_test" node:22-slim sleep infinity
docker network connect gradstudio-m6-internal gradstudio-m6-node
docker exec gradstudio-m6-node npm ci --ignore-scripts
docker network disconnect gradstudio-m6-egress gradstudio-m6-node
docker network rm gradstudio-m6-egress
docker exec gradstudio-m6-node npm test
docker exec gradstudio-m6-pg psql -U gradstudio -d tv1_test -c 'CREATE DATABASE tv1_seed OWNER gradstudio'
docker exec -e DATABASE_URL="postgres://gradstudio:$M6_PG_PASSWORD@pg:5432/tv1_seed" gradstudio-m6-node npm run seed
# Đối chiếu count và toàn bộ PK giữa hai lượt; không so salt/hash/storage key ngẫu nhiên.
docker exec -e DATABASE_URL="postgres://gradstudio:$M6_PG_PASSWORD@pg:5432/tv1_seed" gradstudio-m6-node npm run seed
# Chạy npm start trong terminal riêng; probe từ peer qua tên container, không qua localhost.
docker exec -e DATABASE_URL="postgres://gradstudio:$M6_PG_PASSWORD@pg:5432/tv1_seed" \
  -e JWT_SECRET="$M6_JWT_SECRET" -e PORT=3001 gradstudio-m6-node npm start
```

Từ terminal khác, tạo peer và gọi HTTP qua mạng nội bộ khi `npm start` đang chạy:

```sh
docker run -d --name gradstudio-m6-peer --cpus=1 --memory=1g --pids-limit=256 \
  --user 1000:1000 --network gradstudio-m6-internal node:22-slim sleep infinity
docker exec gradstudio-m6-peer node --input-type=module -e "const r = await fetch('http://gradstudio-m6-node:3001/api/auth/me'); console.log(r.status); if (r.status !== 401) process.exit(1);"
```

Lượt thực chạy dùng script kiểm tạm bên ngoài export để đo thời gian, assert snapshot PK/count và điều phối peer; không thêm/sửa test trong repo. Peer cũng dùng `node:22-slim` trên mạng internal với cùng giới hạn, gọi API bằng `fetch` của Node; không cần cài thêm curl. Dọn runner/peer/PG bằng `docker rm -fv`, xóa mạng internal và export sau kiểm; không đụng container/mạng dự án khác. `npm ci` có audit báo **2 high severity vulnerabilities**; phiên startup này không chạy audit fix hoặc thay lockfile, chưa đánh giá advisory.

## 3. Demo accounts

Đối chiếu `server/src/seed.mjs`: cả **7/7** tài khoản dưới đây đăng nhập qua UI production tại `http://localhost:4173` thành công ngày 08/12/2026, hiển thị đúng navigation và trang của **4 vai trò**. JWT phát hành có TTL **86400 giây**; mật khẩu trong DB là hash `scrypt`, không phải plaintext. Seed còn có ba customer dữ liệu truyện (`u-khoa`, `u-bao`, `u-anh`) với mật khẩu ngẫu nhiên, không phải tài khoản demo đăng nhập.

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

Schema thực tế: [server/db/schema.sql](server/db/schema.sql), **23 bảng**, PostgreSQL 17. Các trạng thái dùng cột `TEXT` với `CHECK`, không dùng PostgreSQL enum type. PK là `TEXT id` trừ các dòng ghi khác bên dưới. FK mặc định `ON DELETE RESTRICT` khi ghi “restrict”; `CASCADE` và `SET NULL` được chỉ rõ.

| Bảng | PK, FK và ràng buộc thực tế |
|---|---|
| `users` | PK `id`; UNIQUE `email`; role CHECK `customer/admin/staff/superadmin`; `password_hash`, `active` mặc định true. |
| `sessions` | PK `jti`; `user_id → users` CASCADE; `expires_at`, `revoked_at`; index theo user. |
| `settings` | PK INTEGER `id`, CHECK `id = 1`; weekday/weekend open/close là TEXT; `reminder_hours_before` CHECK 1–168. Định dạng giờ và close > open do API validate. |
| `rooms` | PK `id`, `name`. |
| `staff_profiles` | PK/FK `user_id → users` CASCADE; skill CHECK `makeup/photo`. |
| `services` | PK `id`; `from_price >= 0`; JSONB `shoot_types`, `sort_order`, nội dung và ảnh. |
| `packages` | PK `id`; `service_id → services` restrict; `duration_hours > 0`, `edited_photos > 0`, `price >= 0`; `includes_makeup`, JSONB `includes`. |
| `extras` | PK `id`, `name`, `note`; seed `ex-makeup`, `ex-costume`. Không có bảng costumes/tồn kho. |
| `portfolio` | PK `id`; `service_id → services` restrict; ảnh, alt, thứ tự. |
| `reviews` | PK `id`; `service_id → services` restrict; rating CHECK 1–5, ngày nhận xét. |
| `conversations` | PK `id`; `customer_id → users` restrict; `accepted_proposal_id → proposals` SET NULL; status CHECK `unanswered/consulting/scheduled/done`. FK proposal được bổ sung bằng ALTER sau khi tạo bảng proposals. |
| `proposals` | PK `id`; `conversation_id → conversations` CASCADE; status CHECK `pending/accepted/declined/superseded`; ngày, note, lý do superseded. |
| `proposal_items` | PK `id`; `proposal_id → proposals` CASCADE; staff → users, room nullable → rooms, đều restrict; UNIQUE `(proposal_id, position)`; kind CHECK `makeup/shoot`. |
| `messages` | PK `id`; conversation → conversations CASCADE; sender → users restrict; proposal nullable → proposals SET NULL; sender_role CHECK `customer/studio`, message_type CHECK `text/request/proposal`; request JSONB. |
| `bookings` | PK `code`; customer/editor → users, conversation → conversations, service → services, package → packages, đều restrict; UNIQUE `conversation_id`; status CHECK `awaiting_deposit/booked/completed/cancelled`, payment_status CHECK `unpaid/deposit_paid/paid_in_full`; snapshot giá/cọc/còn lại đều >= 0; `requires_makeup`, JSONB extras/requested_time, `selection_locked_at`, final link và dữ liệu hủy. `reservation_failure` ở booking là TEXT. |
| `booking_items` | PK `id`; booking → bookings CASCADE; staff → users, room nullable → rooms restrict; UNIQUE `(booking_code, position)`; kind CHECK `makeup/shoot`. |
| `resource_reservations` | PK `id`; booking → bookings, booking_item → booking_items, đều CASCADE; resource_type CHECK `staff/room`; `resource_id` TEXT đa loại, không phải FK trực tiếp; index `(resource_type, resource_id, shoot_date)`. |
| `jobs` | PK `id`; booking → bookings CASCADE; booking_item nullable → booking_items SET NULL; staff → users, room nullable → rooms restrict; kind CHECK `makeup/shoot/edit`, status CHECK `todo/in_progress/done`; UNIQUE `(booking_code, booking_item_id)` và partial UNIQUE một makeup, một edit/booking. ID runtime ổn định `J-<code>-<kind>`; edit có ngày/giờ/phòng null. |
| `photos` | PK `id`; booking → bookings CASCADE; uploaded_by → users restrict; UNIQUE `storage_key`; MIME CHECK JPEG/PNG, size CHECK `0 < size_bytes <= 5242880`. Bytes nằm trên disk, DB chỉ giữ metadata. |
| `photo_selections` | PK ghép `(booking_code, photo_id)`; booking → bookings, photo → photos, đều CASCADE; position, locked_at. Kiểm ảnh thuộc đúng booking và giới hạn số lượng nằm ở service. |
| `payments` | PK `id`; booking → bookings CASCADE; customer → users restrict; kind CHECK `deposit/remaining`, status CHECK `pending/succeeded/failed`, amount > 0; gateway_ref và gateway_tx_id UNIQUE; expires_at, confirmed_at; `reservation_failure` JSONB. |
| `late_payment_receipts` | PK `id`; payment → payments, booking → bookings, đều CASCADE; kind CHECK `deposit/remaining`, amount > 0; gateway_tx_id NOT NULL UNIQUE; mốc cổng trả tiền/mốc nhận/mốc hết hạn, status_label TEXT, trạng thái đối soát. |
| `reminders` | PK `id`; booking → bookings CASCADE; customer → users restrict; earliest_kind CHECK `makeup/shoot`, email_status CHECK `queued/sent/failed`; thời điểm bắt đầu/gửi, claiming_at/cancelled_at/sent_at/last_error; partial index nhắc chưa hủy. |

Các FK staff/editor kiểm user tồn tại; role, active, skill, ownership và thứ tự nghiệp vụ được service kiểm thêm. DB không có exclusion constraint kiểm trùng lịch: service giữ khóa booking và advisory resource keys có thứ tự, rồi kiểm khoảng nửa mở `[start, end)`. Các unique/partial index trên jobs không thay cho ánh xạ kind/ID trong `createJobsForBooking`.

**Seed kiểm ngày 08/12/2026:** `npm run seed` **hai lần liên tiếp** trên DB trống khác DB test. Cả 23 bảng giữ nguyên số lượng và toàn bộ PK: users 10 (7 demo + 3 dữ liệu truyện), sessions 0, settings 1, rooms 2, staff_profiles 3, services/packages 3/3, extras 2, portfolio 6, reviews 4, conversations 8, messages 7, proposals/proposal_items 1/2, bookings/booking_items 7/13, reservations 17, jobs 17, photos 144, selections 60, payments 5, late receipts 0, reminders 1. Hash mật khẩu, thời điểm tạo mặc định và storage key ảnh seed có thể được sinh lại; đây là reset dữ liệu, không phải migration giữ dữ liệu runtime. Seed dùng TRUNCATE trong transaction, tạo đủ file mới rồi dọn file cũ sau commit. **Không seed khi kiểm persistence.**

## 5. Rules and checks

Trên bản tích hợp từ sau PR #58 (`ea294db` → `c8f7239` → `29a9240`), `npm test` offline trên DB trống đạt **42/42 PASS**, và sau bản sửa PO 10/12 trên PR #68 đạt **43/43 PASS** (gồm S2 sau khi sửa fail-fast ở `server/src/start.mjs`; lượt lịch sử M5 `41/42` trên nền `207f245` được giữ nguyên tại [AI-LOG.md, mục 75](AI-LOG.md#L1851) và [mục 76](AI-LOG.md#L1891)). Lượt diễn tập M6 của TV3 ngày 09/12/2026 trên `5466529` trong `node:22-slim` (Node 22.23.5, 1 CPU, 1 GiB, 256 process) + PostgreSQL 17.12 đạt **42/42** (45,8 giây, exit 0), 4 file M3 TV3 đạt **17/17**, kiểm tĩnh contract **153/153**, HTTP **152/153** (trước khi PR #64 sửa ví dụ contract 11 lên **153/153**). [Nhật ký diễn tập](AI-LOG.md#L2004)

| Rule | Enforced in (`server/src/`) | Test (`server/test/`) | Requests / Commands và kết quả thực chạy |
|---|---|---|---|
| R1 — Clash check by person and room | **TV3:** `availability/routes.mjs`, `availability/service.mjs`; `bookings/reservations.mjs`; **TV1:** `settings/routes.mjs` | `availability.test.mjs` (4 ca), `auth-admins-settings.test.mjs` (giờ mở theo ngày) | **M6 `5466529`, 5/5.** `POST /api/availability/check` 24/10/2026 lúc 09:00 trả `200`, `available: false`, báo Mai bận `08:00–12:00` ở `GS-1021`. Tách được ca chỉ trùng phòng, chấp nhận ca liền giờ lúc `12:00` và kiểm lại gợi ý được `available: true`. Chrome hiển thị lý do và cho dùng lại gợi ý. HTTP contract 04 đạt **9/9** từ seed riêng. |
| R2 — Booking only after customer agrees | **TV3:** `conversations/service.mjs`, `bookings/service.mjs` | `bookings.test.mjs` (`R2`, 5 ca) | **M6 `5466529`, 5/5.** Linh đồng ý 14:00 rồi gửi request có cấu trúc đổi sang 16:00. Hội thoại về `consulting`, `acceptedProposalId: null`, đề xuất cũ thành `superseded`. Thảo thấy lý do khóa trên UI và `POST /api/bookings` theo đề xuất cũ trả `409`. Sau khi Linh đồng ý lại, Thảo tạo `GS-1024` `201`, `awaiting_deposit`, giá/cọc/còn lại `1.800.000/540.000/1.260.000đ`, có makeup, trang phục và editor `u-tuan`. Ca đổi riêng ngày/gói, chat thường, chỉ thêm trang phục và thiếu ca makeup đều qua test. Contract 03 và 05 lần lượt **28/28**, **16/16**. |
| R3 — Server decides the money | **TV2:** `catalog/routes.mjs`, `payments/service.mjs`; **TV3:** `bookings/service.mjs` | `catalog.test.mjs`, `gateway.test.mjs` (`R3 R8 S4 ...`), `bookings.test.mjs` (`R3 ...`) | Cả 3 PASS trong `npm test`. Live VNPAY trên `GS-1024` gửi đúng số tiền server tính từ `pkg-tn-premium`: cọc 30% `540.000đ` (`PAY-4`) và 70% `1.260.000đ` (`PAY-5`); không nhận giá/số tiền do client gửi. |
| R4 — Deposit holds slot, and only then | **Phần TV1:** `jobs/service.mjs::createJobsForBooking`; **TV2:** `payments/service.mjs`; **TV3:** `bookings/reservations.mjs` | `jobs.test.mjs`: `R4 verified 30% deposit creates 2 jobs for shoot-only and exactly 3 jobs when makeup comes from package, extra, or both`; `reservation.test.mjs` (`R4 ...`); `gateway.test.mjs` | Đều PASS trong `npm test`. **TV1:** Chrome/API thật tạo GS-1024 và xác nhận bằng **fixture HMAC offline**, sinh đúng 3 jobs; GS-1022 chỉ chụp có 2 jobs (không coi fixture là lượt VNPAY Sandbox thật). **TV2:** Live VNPAY Sandbox 30% (`PAY-4`, `gateway_tx_id: 15763426`) giữ chỗ `GS-1024` sang `booked / deposit_paid`, sinh đúng 3 jobs (`J-GS-1024-makeup/shoot/edit`) và 1 nhắc lịch (`rm-e93923d6-22b`); ca hủy (`PAY-2`) giữ nguyên `awaiting_deposit` và 0 jobs/nhắc. |
| R5 — Photo choice | **TV2:** `gallery/routes.mjs`, `BookingGalleryPage.jsx` | `workflow.test.mjs` (`R5 S4 only booking owner selects 1..limit unique booking photos and paid_in_full locks selection`) | PASS trong `npm test` (chủ booking chọn 1..limit ảnh hợp lệ `200`; rỗng/trùng/vượt hạn/ảnh booking khác `400`; `customer2` nhận `404`). Live trên `GS-1024`: lưu 2 ảnh preview JPEG thật `200`, sau khi trả đủ 70% (`PAY-5`) gọi lại `PUT /selection` bị khóa `409`. |
| R6 — Steps in order | **Phần TV1:** `jobs/service.mjs`, `previews/routes.mjs`, `StaffJobDetailPage.jsx`; **TV2:** `payments/service.mjs`, `gallery/routes.mjs`; **TV3:** `bookings/admin.mjs` | `jobs.test.mjs`: `S4 R6 staff accesses only assigned jobs and cancelled bookings lock writes while keeping GET readable`; `R6 active 70% payment locks shoot/makeup from leaving done with retryAt, reopens on expiry/fail, and locks after paid_in_full`; `workflow.test.mjs` (`R6 S4 remaining 70% requires saved selection plus done shoot/makeup and receive completes booking and thread`) | Đều PASS trong `npm test`. **TV1:** Chrome kiểm shoot/makeup `done → in_progress` nhận `409`, UI hiện `14:15:00 (+07:00)` (`retryAt`); đến đúng `expiresAt` và sau fixture gateway hủy trả `200`. **TV2:** Live trên `GS-1024` sau trả đủ 70% (`PAY-5`): `PUT /selection` `409`, `PATCH J-GS-1024-shoot` về `in_progress` `409`, `PATCH J-GS-1024-edit` `in_progress → done` `200`, Thảo `PUT /final-link` `200`, Linh `POST /receive` `200` chuyển booking sang `completed / paid_in_full`. |
| R7 — Changes and cancellations | **TV3:** `bookings/admin.mjs`, `bookings/reservations.mjs`; **TV1:** `jobs/service.mjs`; **TV2:** `reminders/service.mjs` | `admin-bookings.test.mjs` (`R7`, 3 ca), `reservation.test.mjs` (G10 khôi phục cọc trùng) | **M6 `5466529`, 4/4.** Hai cọc HMAC hợp lệ tranh một slot. `GS-1023` giữ chỗ, `GS-1024` giữ cọc ở `awaiting_deposit / deposit_paid` và có 0 slot/job/nhắc. Admin thấy lý do `409 CLASH`, dời `GS-1024` sang giờ trống trên cùng mã, sinh đúng 3 job và 1 nhắc, lặp giữ nguyên số bản ghi. Đổi `GS-1023` giữ ID và tiến độ job; hủy nhả slot, dừng nhắc chờ và giữ tiền. PATCH/hủy khóa ở cả hai khoản, hiện `retryAt` sau `409` và giờ mở khóa khi F5. PATCH ưu tiên lý do việc chụp nếu shoot đã bắt đầu. Contract 10 **7/7**. |
| R8 — Real payment gateway | **TV2:** `payments/routes.mjs`, `payments/service.mjs`, `payments/vnpay.mjs`, `BookingDetailPage.jsx`, `BookingGalleryPage.jsx`, `PaymentReturnPage.jsx`, `PaymentResultPage.jsx`, `paymentRedirect.js` | `gateway.test.mjs` (**4/4 PASS**: chữ ký/số tiền/xóa test-gateway, ranh giới 14:14/14:15/14:17 `Nhận sau hạn`, 3 nhãn đối soát Admin, `R8 S4 PO 10/12` chặn 2 POST song song 30%/70% với `409 retryAt` + resume `GET /api/bookings/:code/payments` & `GET /api/payments/:id`) | Live VNPAY Sandbox thật (`sandbox.vnpaytest.vn`, quay về `http://localhost:4173/thanh-toan/ket-qua`) 08–09/12/2026 (`GS-1024`) và **11/12/2026 trên bản tích hợp PO 10/12** (`GS-1023` `PAY-1` `540.000đ`, `GS-1017` `PAY-2` `1.260.000đ`, kiểm giữ nguyên `vnp_TxnRef`/`vnp_ExpireDate` khi bấm **Tiếp tục thanh toán** sau F5); xem chi tiết ở mục 8.1. |
| R9 — Reminder e-mails | **Phần TV1:** `settings/routes.mjs`; **TV2:** `reminders/service.mjs`, `reminders/dispatch.mjs`, `reminders/routes.mjs` | `auth-admins-settings.test.mjs`: `R1 R9 S4 settings validates weekday/weekend hours and reminderHoursBefore 1..168 for superadmin only`; `reminders.test.mjs` (`R9 S4 ...`); `R9-reminder-reschedule.test.mjs` (`R9 ...`) | Đều PASS trong `npm test`. **TV1:** Chrome lưu lead 36 giờ và hai cặp giờ, nhắc cũ `rm-1017.send_at` không đổi. **TV2:** Live Mailpit v1.34.1 trên `GS-1024` (`rm-e93923d6-22b`, `makeup` 13:00 → `send_at` 13:00 ngày 23/10+07): trước hạn 0 thư, đúng hạn 1 thư đủ mốc/giờ/mã/địa điểm, chạy lặp 0 thư mới; ca riêng trên `rm-1017` đặt lại `queued` khi SMTP tắt ghi `failed`; xem mục 8. |
| S1 — Parameterized queries | `db/`, auth/jobs/previews/admins/settings (TV1) và `catalog/`, `payments/`, `reminders/`, `gallery/` (TV2): 100% placeholder `$1..$n` cho dữ liệu, allowlist sort | `security.test.mjs` (`S1 ...`), `catalog.test.mjs` (`R3 S1 ...`) | PASS trong `npm test`; đã rà toàn bộ truy vấn miền TV1 và TV2 dùng tham số hóa, không nối chuỗi SQL. TV3 tự rà miền mình. |
| S2 — No secret in code or Git | `config.mjs`, `start.mjs`: read/validate config trước dynamic import app; secret chỉ đọc qua config | `security.test.mjs`: `S2 server refuses to listen without JWT_SECRET and starts cleanly with a valid secret` (giữ nguyên timeout 2500 ms) | **PASS** trong suite offline M6 **42/42**, exit 0, 112653 ms, node:22-slim 1 CPU/1 GiB/256 PID. Đo 3 lượt thiếu và 3 lượt rỗng secret trong cùng container: trước **619–1009 ms**, sau **90–137 ms**; mọi lượt exit 1, có JWT_SECRET, không listening. Lượt đối chứng hiện tại không tái hiện timeout của M5; lịch sử M5 41/42 vẫn giữ trong mục 75. Lượt tích hợp `d262aff` + cleanup TV1: `npm test` trên DB trống đạt **42/42 PASS**, exit 0, **57226 ms** (TAP 56852.59667 ms), giữ nguyên test. Đã quét mọi nhánh reachable bằng `git rev-list --all`, `git rev-list --objects --all`, `git log --all --full-history -m --no-renames --pretty=format: --name-only` và `git cat-file --batch`: **537 commit / 895 blob** (779 text, 116 binary), gồm PR #59/#60; không phát hiện `.env`/`marking.env` thực, upload runtime, private key hoặc token/secret thật theo các mẫu đã quét. Các literal `JWT_SECRET`/`VNP_HASH_SECRET`/`VNP_TMN_CODE` được đối chiếu là placeholder, tham chiếu biến, fixture kiểm thử hoặc ví dụ smoke trong tài liệu; không in giá trị. Quét thêm 537 commit message không có marker private key/token. Phạm vi là lịch sử reachable, không gồm reflog/object unreachable hoặc secret local chưa tracked; vẫn rà cuối khi chốt zip M7. |
| S3 — CORS locked down | `app.mjs::buildCorsMiddleware`, `client/vite.config.js` | `security.test.mjs`: `S3 CORS rejects untrusted origins when CORS_ORIGIN is empty while normal API succeeds` | PASS trong `npm test`; origin lạ không có ACAO. Chrome gọi same-origin `4173/api`, proxy sang `:3001`, nhận JSON và header Express. |
| S4 — Ownership & role checks | `auth/middleware.mjs`, auth/jobs/previews/admins/settings | 4 ca `auth-admins-settings.test.mjs`, `jobs.test.mjs` và 4 ca `uploads.test.mjs` | Đều PASS. Chrome 7 login/4 role; logout 204, token cũ 401; khóa Admin khiến login 403/token cũ 401; Thảo gọi API Superadmin 403; staff3/customer2 đọc GS-1024/ảnh 404. Customer gọi PATCH job trả 403 do sai role, staff ngoài phân công trả 404. |
| S5 — Upload bounds & magic bytes | `previews/routes.mjs`, `previews/storage.mjs` | `uploads.test.mjs`: `S5 upload accepts exact 5 MiB PNG and JPEG with random server paths and rejects 5 MiB + 1 byte`; `S5 upload verifies magic bytes, rejects spoofed MIME files, and leaves zero orphans`; `S4 S5 GET preview streams raw image bytes with safe headers only to booking owner, assigned staff, and admin` | 4/4 uploads PASS trong suite (gồm ca quyền). Chrome upload PNG 291 bytes/JPEG 790 bytes, 201; AuthorizedImage hiển thị Blob, GET 200 với MIME đúng, `private, no-store`, bytes khớp; xem mục 6. |

M7 TV3 kiểm lại trên `c8f7239` với PostgreSQL 17.12 và Node 22.23.5. `npm test` trên DB trống đạt **42/42** trong 49,3 giây, exit 0. HTTP contract đạt **153/153** theo status và cấu trúc JSON, gồm **4/4** ở file 11 sau khi sửa ví dụ `GS-1019.requestedTime: null`. Bằng chứng M6 trên `5466529` và lượt VNPAY của Kiệt trên `5dfdfe5` dùng cùng cây `server/` và `client/` với ứng viên này. [Lượt M6 TV3](AI-LOG.md#L2004) · [Lượt kiểm lại của Kiệt](AI-LOG.md#L2024) · [Review PR #64](https://github.com/LqHung06/GradStudio/pull/64#pullrequestreview-6259542458)

### Chạy từng kiểm tra từ seed mới

`npm ci --ignore-scripts` trong `server/` trước khi ngắt mạng ngoài. Dùng PostgreSQL 17 riêng và `UPLOAD_DIR` riêng. Với lượt kiểm bằng contract, dừng Express, chạy `npm run seed` và `npm start`, rồi từ gốc repo chạy `node tools/contract-check.mjs --only <file.md> --base http://localhost:3001`. Lặp từ đầu cho mỗi file. Với mỗi dòng Node trong bảng, test runner tự seed schema riêng và khởi động Express cho ca đó. Chạy trong `server/` với `DATABASE_URL` của DB test.

| Mã | Lệnh kiểm HTTP từ `server/` |
|---|---|
| R1 | `node --test --test-name-pattern=R1 test/availability.test.mjs test/auth-admins-settings.test.mjs` |
| R2 | `node --test --test-name-pattern=R2 test/bookings.test.mjs` |
| R3 | `node --test --test-name-pattern=R3 test/bookings.test.mjs test/catalog.test.mjs test/gateway.test.mjs` |
| R4 | `node --test --test-name-pattern=R4 test/reservation.test.mjs test/jobs.test.mjs` |
| R5 | `node --test --test-name-pattern=R5 test/workflow.test.mjs` |
| R6 | `node --test --test-name-pattern=R6 test/jobs.test.mjs test/workflow.test.mjs` |
| R7 | `node --test --test-name-pattern=R7 test/admin-bookings.test.mjs`. Ca khôi phục sau cọc trùng nằm ở `reservation.test.mjs` dưới R4. |
| R8 | `node --test --test-name-pattern=R8 test/gateway.test.mjs`. Sandbox thật chạy riêng từ seed với `APP_NOW=` theo [mục 8.1](#81-cổng-thanh-toán-vnpay-sandbox-r3-r4-r6-r8). |
| R9 | `node --test --test-name-pattern=R9 test/reminders.test.mjs test/R9-reminder-reschedule.test.mjs test/auth-admins-settings.test.mjs`. Chạy thêm `npm run reminders` với Mailpit theo [mục 8.2](#82-nhắc-lịch-và-gửi-e-mail-smtp-qua-mailpit-r9). |
| S1 | `node --test --test-name-pattern=S1 test/catalog.test.mjs test/security.test.mjs` |
| S2 | `node --test --test-name-pattern=S2 test/security.test.mjs`. Rà đường dẫn trong `git log --all --full-history -m --name-only` và giá trị khả nghi trong blob reachable bằng `git rev-list --objects --all` + `git cat-file --batch`. Ghi số lượng và đường dẫn. |
| S3 | `node --test --test-name-pattern=S3 test/security.test.mjs` |
| S4 | `node --test --test-name-pattern=S4 test/*.test.mjs` |
| S5 | `node --test --test-name-pattern=S5 test/uploads.test.mjs` |

Lượt S2 M7 rà 562 commit và 921 blob reachable theo các mẫu khóa riêng, token GitHub, ID AWS và JWT. Kết quả 0 mẫu khớp, 0 đường dẫn env thật, dependency hoặc upload runtime trong lịch sử đã rà. `git check-ignore` nhận đúng `server/.env`, `marking.env`, `server/uploads/`, `node_modules/` và `client/dist/`. Kiểm lại nội dung zip PA4 ở M8.

### Ví dụ kiểm tra chạy độc lập từ seed mới (R1–R9, S1–S5)

Mỗi mục dưới đây tự đứng độc lập sau chuỗi dừng server → `npm run seed` → `npm start` (không phụ thuộc kết quả của mục trước). Token `{{token:<name>}}` lấy từ `POST /api/auth/login` bằng các tài khoản demo ở [mục 3](#3-demo-accounts). Toàn bộ 14/14 mục đã được chạy đối chứng trực tiếp trên Express + PostgreSQL 17.12 (Node 22.23.5) ngày 11/12/2026 trên nền `29a9240`.

#### R1 — Kiểm trùng nhân sự và phòng (chỉ `booked` chặn lịch, `awaiting_deposit` không chặn)

```http
POST /api/availability/check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "date": "2026-10-24",
  "items": [
    {"kind": "makeup", "start": "09:00", "end": "10:00", "staffId": "u-mai", "roomId": null},
    {"kind": "shoot", "start": "10:00", "end": "12:00", "staffId": "u-tuan", "roomId": "r-b"}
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
      "resource": {"id": "u-mai", "name": "Mai", "type": "staff"},
      "busyFrom": "08:00",
      "busyTo": "12:00",
      "reason": "Mai bận 08:00–12:00 nên makeup 09:00–10:00 bị trùng"
    }
  ],
  "suggestions": [
    {"date": "2026-10-24", "label": "Makeup 12:00–13:00 với Mai · Chụp 13:00–15:00 với Tuấn · Phòng B", "items": ["..."]}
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
    {"kind": "makeup", "start": "13:00", "end": "14:00", "staffId": "u-mai", "roomId": null},
    {"kind": "shoot", "start": "14:00", "end": "16:00", "staffId": "u-tuan", "roomId": "r-b"}
  ]
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"available": true, "clashes": [], "suggestions": []}
```

```http
POST /api/availability/check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "date": "2026-10-25",
  "items": [
    {"kind": "makeup", "start": "13:00", "end": "14:00", "staffId": "u-mai", "roomId": null},
    {"kind": "shoot", "start": "14:00", "end": "16:00", "staffId": "u-tuan", "roomId": "r-b"}
  ]
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"available": true, "clashes": [], "suggestions": []}
```

#### R2 — Chỉ tạo booking sau khi khách đồng ý đề xuất

```http
POST /api/conversations/c-linh/proposals
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "date": "2026-10-24",
  "note": "Mai bận 08:00–12:00, gợi ý chiều 24/10",
  "items": [
    {"kind": "makeup", "start": "13:00", "end": "14:00", "staffId": "u-mai", "roomId": null},
    {"kind": "shoot", "start": "14:00", "end": "16:00", "staffId": "u-tuan", "roomId": "r-b"}
  ]
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"proposal": {"id": "p-1", "status": "pending", "date": "2026-10-24", "items": ["..."]}, "message": {"id": "…"}}
```

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "conversationId": "c-linh",
  "proposalId": "p-1",
  "shootType": "Tốt nghiệp cá nhân",
  "packageId": "pkg-tn-premium",
  "extraIds": ["ex-makeup", "ex-costume"],
  "editorId": "u-tuan"
}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "Khách chưa đồng ý giờ đề xuất này", "fields": {}, "details": null}}
```

```http
PATCH /api/conversations/c-linh/proposals/p-1
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"decision": "accepted"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"proposal": {"id": "p-1", "status": "accepted"}, "conversation": {"id": "c-linh", "status": "scheduled"}}
```

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "conversationId": "c-linh",
  "proposalId": "p-1",
  "shootType": "Tốt nghiệp cá nhân",
  "packageId": "pkg-tn-premium",
  "extraIds": ["ex-makeup", "ex-costume"],
  "editorId": "u-tuan"
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"booking": {"code": "GS-1024", "status": "awaiting_deposit", "paymentStatus": "unpaid", "price": 1800000, "deposit": 540000, "remaining": 1260000}}
```

#### R3 — Máy chủ quyết định giá và số tiền thanh toán

```http
POST /api/bookings/GS-1023/payments
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"kind": "deposit", "amount": 1000, "price": 1000}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"payment": {"id": "PAY-1", "bookingCode": "GS-1023", "kind": "deposit", "amount": 540000, "status": "pending"}, "redirectUrl": "https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html?vnp_Amount=54000000&…"}
```

#### R4 — Chỉ giữ chỗ sau khi cọc được xác minh (kết quả chưa xác minh không giữ chỗ)

*(Ca giữ chỗ thành công + sinh 2/3 jobs + tạo nhắc lịch sau xác minh cọc hợp lệ được chứng minh bằng `reservation.test.mjs`, `jobs.test.mjs` và lượt VNPAY Sandbox live ở [mục 8.1](#81-cổng-thanh-toán-vnpay-sandbox-r3-r4-r6-r8).)*

```http
GET /api/schedule?date=2026-10-25
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"date": "2026-10-25", "rows": [{"resource": {"id": "u-mai", "name": "Mai", "type": "staff"}, "busy": []}]}
```

```http
POST /api/bookings/GS-1023/payments
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"kind": "deposit"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"payment": {"id": "PAY-1", "status": "pending"}, "redirectUrl": "https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html?…&vnp_TxnRef=<txnRef>&…"}
```

```http
POST /api/payments/confirm
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{
  "params": {
    "vnp_TmnCode": "replace-with-tmn-code",
    "vnp_TxnRef": "<txnRef>",
    "vnp_Amount": "54000000",
    "vnp_ResponseCode": "00",
    "vnp_TransactionStatus": "00",
    "vnp_SecureHash": "00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000"
  }
}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Chữ ký hoặc dữ liệu thanh toán không hợp lệ", "fields": {"params": "…"}, "details": null}}
```

```http
GET /api/bookings/GS-1023
Authorization: Bearer {{token:customer2}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"booking": {"code": "GS-1023", "status": "awaiting_deposit", "paymentStatus": "unpaid"}}
```

#### R5 — Chọn ảnh đúng chủ, đúng booking và đúng giới hạn gói (30)

```http
PUT /api/bookings/GS-1017/selection
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"photoIds": ["ph-1017-01"]}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error": {"code": "NOT_FOUND", "message": "Không tìm thấy booking", "fields": {}, "details": null}}
```

```http
PUT /api/bookings/GS-1017/selection
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"photoIds": ["ph-101"]}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ", "fields": {"photoIds": "Ảnh ph-101 không thuộc booking GS-1017"}, "details": null}}
```

```http
PUT /api/bookings/GS-1017/selection
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"photoIds": ["ph-1017-01", "ph-1017-02"]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"bookingCode": "GS-1017", "limit": 30, "selectedIds": ["ph-1017-01", "ph-1017-02"]}
```

#### R6 — Đúng thứ tự các bước (chặn nhảy bước trả `409`)

```http
POST /api/bookings/GS-1017/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"kind": "remaining"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "Vui lòng lưu lựa chọn ảnh trước khi thanh toán 70% còn lại", "fields": {}, "details": null}}
```

```http
POST /api/bookings/GS-1018/receive
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CONFLICT", "message": "Studio chưa gửi link ảnh hoàn chỉnh cho booking này", "fields": {}, "details": null}}
```

```http
POST /api/bookings/GS-1019/receive
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"booking": {"code": "GS-1019", "status": "completed", "paymentStatus": "paid_in_full"}}
```

#### R7 — Đổi lịch kiểm trùng R1 và hủy giải phóng tài nguyên

```http
PATCH /api/bookings/GS-1023
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "date": "2026-10-24",
  "items": [
    {"kind": "makeup", "start": "09:00", "end": "10:00", "staffId": "u-mai", "roomId": null},
    {"kind": "shoot", "start": "10:00", "end": "12:00", "staffId": "u-tuan", "roomId": "r-b"}
  ]
}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "CLASH", "message": "Khung giờ có người hoặc phòng đang bận", "fields": {}, "details": {"clashes": ["..."], "suggestions": ["..."]}}}
```

```http
POST /api/bookings/GS-1021/cancel
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"reason": "Khách yêu cầu hủy lịch chụp"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"booking": {"code": "GS-1021", "status": "cancelled"}}
```

```http
POST /api/availability/check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "date": "2026-10-24",
  "items": [
    {"kind": "makeup", "start": "09:00", "end": "10:00", "staffId": "u-mai", "roomId": null},
    {"kind": "shoot", "start": "10:00", "end": "12:00", "staffId": "u-tuan", "roomId": "r-a"}
  ]
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"available": true, "clashes": [], "suggestions": []}
```

#### R8 — Cổng thanh toán thật (các ca từ chối từ seed mới; kết quả ký thật ở mục 8.1)

*Lưu ý theo rubric: bước xác minh kết quả có chữ ký hợp lệ chỉ do VNPAY Sandbox tạo ra — xem bằng chứng chạy thật ở [mục 8.1](#81-cổng-thanh-toán-vnpay-sandbox-r3-r4-r6-r8). Các ví dụ dưới đây minh họa các ca từ chối trực tiếp từ seed mới (thiếu chữ ký, giả chữ ký/số tiền, và đã gỡ route mô phỏng PA#3). Khi chạy kèm `marking.env` thật, thay `vnp_TmnCode` bằng đúng `VNP_TMN_CODE` đang cấu hình để chạm nhánh kiểm chữ ký; nếu giữ nguyên `"replace-with-tmn-code"`, máy chủ vẫn từ chối `400 VALIDATION` ở `fields.params` ngay bước kiểm mã đối tác (`"Mã đối tác thanh toán không hợp lệ"`).*

```http
POST /api/bookings/GS-1023/payments
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"kind": "deposit"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"payment": {"id": "PAY-1", "amount": 540000, "status": "pending"}, "redirectUrl": "https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html?…&vnp_TxnRef=<txnRef>&…"}
```

```http
POST /api/payments/confirm
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{
  "params": {
    "vnp_TmnCode": "replace-with-tmn-code",
    "vnp_TxnRef": "<txnRef>",
    "vnp_Amount": "54000000",
    "vnp_ResponseCode": "00",
    "vnp_TransactionStatus": "00"
  }
}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Chữ ký hoặc dữ liệu thanh toán không hợp lệ", "fields": {"params": "Thiếu tham số bắt buộc vnp_SecureHash"}, "details": null}}
```

```http
POST /api/payments/confirm
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{
  "params": {
    "vnp_TmnCode": "replace-with-tmn-code",
    "vnp_TxnRef": "<txnRef>",
    "vnp_Amount": "100",
    "vnp_ResponseCode": "00",
    "vnp_TransactionStatus": "00",
    "vnp_SecureHash": "ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff"
  }
}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Chữ ký hoặc dữ liệu thanh toán không hợp lệ", "fields": {"params": "Không thể xác minh chữ ký từ cổng thanh toán"}, "details": null}}
```

```http
POST /api/test-gateway/PAY-1
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"outcome": "succeeded"}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error": {"code": "NOT_FOUND", "message": "Không tìm thấy đường dẫn này", "fields": {}, "details": null}}
```

#### R9 — Nhắc lịch trong tài khoản và gửi e-mail SMTP không trùng

```http
GET /api/reminders
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"reminders": [{"id": "rm-1017", "bookingCode": "GS-1017", "channels": ["email", "account"], "emailStatus": "sent"}]}
```

```http
GET /api/reminders
Authorization: Bearer {{token:customer2}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"reminders": []}
```

```sh
# Chạy gửi nhắc lịch tới Mailpit (từ seed sạch, rm-1017 đã sent nên lặp không gửi lại; xem §8.2 cho ca gửi mới):
cd server && npm run reminders
# Kết quả: Dispatched reminders: claimed=0, sent=0, failed=0
```

#### S1 — Truy vấn tham số hóa & allowlist lọc/sắp xếp

```http
POST /api/auth/login
Content-Type: application/json

{"email": "' OR '1'='1", "password": "'; DROP TABLE users; --"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ", "fields": {"email": "…"}, "details": null}}
```

```http
POST /api/auth/login
Content-Type: application/json

{"email": "linh@gradstudio.test", "password": "' OR '1'='1"}
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error": {"code": "INVALID_CREDENTIALS", "message": "Email hoặc mật khẩu không đúng", "fields": {}, "details": null}}
```

```http
GET /api/jobs?status='%20OR%20'1'%3D'1
Authorization: Bearer {{token:tuan}}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ", "fields": {"status": "…"}, "details": null}}
```

```http
GET /api/jobs?sort='%3B%20DROP%20TABLE%20users%3B%20--
Authorization: Bearer {{token:tuan}}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ", "fields": {"sort": "…"}, "details": null}}
```

```http
GET /api/packages?serviceId='%20OR%20'1'%3D'1
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "VALIDATION", "message": "Dữ liệu chưa hợp lệ", "fields": {"serviceId": "…"}, "details": null}}
```

#### S2 — Không bí mật trong Git và dừng ngay khi thiếu `JWT_SECRET`

```sh
# 1. Rà đường dẫn .env / marking.env trên toàn bộ lịch sử mọi nhánh (kỳ vọng kết quả rỗng):
git log --all --full-history -m --no-renames --pretty=format: --name-only \
  | grep -E '(^|/)\.env($|\.)|marking\.env' | grep -v '\.env\.example$' || true

# 2. Khởi động server khi thiếu JWT_SECRET từ thư mục trống không có .env (tránh process.loadEnvFile('.env') nạp lại JWT_SECRET trên máy đã tạo server/.env; kỳ vọng exit 1, có "JWT_SECRET", không in "listening"):
START_SCRIPT="$(pwd)/server/src/start.mjs"
(TMP_CWD="$(mktemp -d)" && trap 'rm -rf "$TMP_CWD"' EXIT && cd "$TMP_CWD" && env -u JWT_SECRET PORT=3099 DATABASE_URL="postgres://postgres:postgres@localhost:5432/gradstudio" node "$START_SCRIPT")
# Kết quả: Missing required JWT_SECRET environment variable. (exit code 1)
```

#### S3 — Không mở `CORS *` hoặc phản hồi `Origin` lạ

```http
GET /api/services
Origin: http://attacker.example
```

```http
HTTP/1.1 200 OK
Content-Type: application/json
# Không có header Access-Control-Allow-Origin
```

```http
OPTIONS /api/auth/me
Origin: http://attacker.example
Access-Control-Request-Method: GET
```

```http
HTTP/1.1 204 No Content
# Không có header Access-Control-Allow-Origin
```

#### S4 — Kiểm tra quyền sở hữu và vai trò (`401`/`403`/`404`)

```http
GET /api/bookings/GS-1017
Authorization: Bearer {{token:customer2}}
```

```http
HTTP/1.1 404 Not Found
```

```http
GET /api/conversations/c-linh
Authorization: Bearer {{token:customer2}}
```

```http
HTTP/1.1 404 Not Found
```

```http
GET /api/bookings/GS-1017/previews/ph-1017-01
```

```http
HTTP/1.1 401 Unauthorized
```

```http
GET /api/bookings/GS-1017/previews/ph-1017-01
Authorization: Bearer {{token:customer2}}
```

```http
HTTP/1.1 404 Not Found
```

```http
PATCH /api/jobs/J-GS-1017-shoot
Authorization: Bearer {{token:staff3}}
Content-Type: application/json

{"status": "in_progress"}
```

```http
HTTP/1.1 404 Not Found
```

```http
POST /api/bookings/GS-1017/cancel
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"reason": "Hủy không đủ quyền"}
```

```http
HTTP/1.1 403 Forbidden
```

```http
POST /api/admins
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"name": "Bad", "email": "bad@gradstudio.test", "password": "password123"}
```

```http
HTTP/1.1 403 Forbidden
```

```http
PUT /api/settings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"openingHours": {"weekday": {"open": "08:00", "close": "20:00"}, "weekend": {"open": "08:00", "close": "20:00"}}, "reminderHoursBefore": 24}
```

```http
HTTP/1.1 403 Forbidden
```

#### S5 — Giới hạn tải ảnh 5 MiB, kiểm magic bytes và đổi tên tệp an toàn (`curl`)

```sh
# Đăng nhập tài khoản tuan (được phân công GS-1022) để lấy $TUAN_TOKEN, chuẩn bị 3 tệp tạm:
# (1) Quá giới hạn 1 byte (5.242.881 bytes) -> kỳ vọng 400 VALIDATION (fields.file: "Ảnh tối đa 5 MiB"), không lưu file:
curl -sS -i -X POST http://localhost:3001/api/bookings/GS-1022/previews \
  -H "Authorization: Bearer $TUAN_TOKEN" \
  -F "file=@/tmp/over-5mib.jpg;type=image/jpeg"

# (2) Tệp HTML giả tên photo.jpg và MIME image/jpeg -> kỳ vọng 400 VALIDATION (fields.file: "Chỉ nhận ảnh JPEG hoặc PNG"), không lưu file:
curl -sS -i -X POST http://localhost:3001/api/bookings/GS-1022/previews \
  -H "Authorization: Bearer $TUAN_TOKEN" \
  -F "file=@/tmp/fake.html;filename=photo.jpg;type=image/jpeg"

# (3) Tệp JPEG thật đặt tên ../../index.js -> kỳ vọng 201 Created, lưu bằng tên UUID .jpg trong UPLOAD_DIR:
curl -sS -i -X POST http://localhost:3001/api/bookings/GS-1022/previews \
  -H "Authorization: Bearer $TUAN_TOKEN" \
  -F "file=@/tmp/valid.jpg;filename=../../index.js;type=image/jpeg"

# Tải lại ảnh vừa upload bằng photo.url -> kỳ vọng 200 OK, Content-Type: image/jpeg, Cache-Control: private, no-store, X-Content-Type-Options: nosniff:
curl -sS -I http://localhost:3001/api/bookings/GS-1022/previews/<photoId> \
  -H "Authorization: Bearer $TUAN_TOKEN"
```

Bằng chứng và giới hạn M5 TV1 được ghi tại [AI-LOG.md, mục 75](AI-LOG.md#L1851) và [brief.md, mục 75](brief.md#L764); phần Checked của AI log có bảng nghiệm thu và tên test/lệnh thực chạy.

## 6. Uploads

Triển khai trong [previews/routes.mjs](server/src/previews/routes.mjs) và [previews/storage.mjs](server/src/previews/storage.mjs):

- `POST /api/bookings/:code/previews`: Multer memory storage, `.single('file')`, `limits.files = 1`, tối đa **5 MiB = 5242880 bytes**. Quá kích thước hoặc file thiếu/sai magic trả `400 VALIDATION`; không tin tên file hoặc MIME do client gửi.
- Kiểm leading bytes: PNG `89 50 4e 47 0d 0a 1a 0a`, JPEG `ff d8 ff`; buffer tối thiểu 12 bytes. Đây là kiểm magic bytes, không phải giải mã/kiểm toàn bộ nội dung ảnh. MIME/phần mở rộng được chọn từ bytes; tên mới `crypto.randomUUID()` + `.png`/`.jpg`, lưu dưới `UPLOAD_DIR` (mặc định `./uploads`, ngoài `server/src/`). `resolveStoragePath` chặn key không phải basename hoặc thoát thư mục.
- Chỉ Staff được gán **shoot/edit** được ghi. Staff chỉ makeup được gán nhận `403` khi upload; Staff ngoài booking nhận `404`; customer/admin không có quyền upload (403), thiếu token 401. Booking cancelled chặn ghi 409. Kiểm quyền trước multipart và kiểm lại dưới khóa booking → jobs trước INSERT metadata; lỗi sau ghi file được dọn file.
- `GET /api/bookings/:code/previews/:photoId`: kiểm đúng cặp booking/photo; customer owner, admin và staff được gán bất kỳ job của booking được đọc. Customer/staff ngoài scope nhận 404. Phản hồi có `Content-Type: image/jpeg` hoặc `image/png`, `Cache-Control: private, no-store`, `X-Content-Type-Options: nosniff`. Không expose thư mục uploads qua static public.
- `AuthorizedImage` lấy Blob qua `fetchAuthorizedBlob` có Bearer token. Ảnh `loading="lazy"` đợi IntersectionObserver gần viewport (`rootMargin: 200px`), placeholder tỷ lệ 4/3; fallback tải ngay nếu thiếu observer. Đổi src/unmount hủy fetch và revoke Blob URL.

**HTTP + UI đã chạy:** Tuấn upload qua form Staff của **GS-1024**, PNG **291 bytes**, JPEG **790 bytes** do Chrome canvas xuất; cả hai **201**. UI mở Blob thực, GET **200**, byte count khớp, MIME đúng và `Cache-Control: private, no-store`. Linh/Thảo/Mai được đọc; staff3/customer2 mở ảnh nhận 404, staff3 upload 404. Sau restart không seed, metadata và cả file trên disk vẫn đọc được. `uploads.test.mjs` **4/4 PASS**, gồm đúng ngưỡng 5242880, quá 1 byte, giả MIME/magic, tên đường dẫn và kiểm không có orphan.

## 7. Sign-in

- [auth/routes.mjs](server/src/auth/routes.mjs) xác thực e-mail bằng truy vấn tham số (không phân biệt hoa/thường), mật khẩu hash `crypto.scrypt` với salt ngẫu nhiên từng user, so sánh `timingSafeEqual`. Sai mật khẩu và e-mail không tồn tại cùng trả `401 INVALID_CREDENTIALS`, message `Email hoặc mật khẩu không đúng`; account bị khóa trả `403` khi login.
- Token ký **HS256**, claim `sub`, `jti`, `role`, `iat`, `exp`; thời hạn phát hành **86400 giây (24h)** theo đồng hồ thực `Date.now()`, không dùng APP_NOW nghiệp vụ. Mỗi login lưu `sessions(jti, user_id, expires_at)`. Login giữ khóa user để đồng bộ với khóa Admin.
- [auth/middleware.mjs](server/src/auth/middleware.mjs) chỉ verify HS256, kiểm chữ ký/hạn JWT, tồn tại session đúng user, `revoked_at IS NULL`, session còn hạn, user active và role DB khớp claim. Không tin role từ body. Thiếu/sai/hết hạn/thu hồi token trả 401; role không được phép 403; service che tài nguyên ngoài ownership bằng 404.
- `POST /api/auth/logout` ghi `sessions.revoked_at`, trả 204. Trình duyệt xóa token/user dù server logout gặp lỗi. Đổi JWT_SECRET rồi restart khiến token chữ ký cũ bị 401; **không cần seed hoặc xóa dữ liệu DB**.
- [AuthContext.jsx](client/src/auth/AuthContext.jsx) giữ token ở `localStorage.gradstudio_token`, user ở `gradstudio_user` để duy trì phiên qua reload và quay về từ cổng ngoài. Khi khởi tạo có token thì gọi `/api/auth/me` xác minh; dùng `navigateRef` giữ callback/effect ổn định khi chuyển route. Không lưu JWT trong cookie HttpOnly; storage chỉ là trạng thái client, server luôn xác minh lại.
- `apiFetch`/`fetchAuthorizedBlob` chụp token cho từng request; chỉ xử lý 401 nếu token của request còn khớp token hiện tại. `handleUnauthorized` đối chiếu thêm `failedToken`, xóa phiên và chuyển `/sign-in` kèm thông báo tiếng Việt và return location. Đây là bảo vệ stale-token 401 theo source; không để response cũ xóa phiên mới. Sai thông tin login dùng cơ chế bỏ qua redirect để hiện một lỗi trên form.
- Return path được giới hạn theo role và giữ query/hash. Trên bản tích hợp **`d262aff`** sau PR #59/#60, `/thanh-toan/ket-qua` đã có trong `client/src/routes/customer.jsx`: `401` khi confirm → `/sign-in` kèm thông báo tiếng Việt → Linh đăng nhập lại → giữ nguyên `/thanh-toan/ket-qua?...` và xác nhận thanh toán → `/payments/:id/result` bằng `replace: true`, không còn trang `Không tìm thấy trang`. Cleanup TV1 bỏ prefix `/test-gateway` thừa khỏi `CUSTOMER_PREFIXES`; giữ `/chat`, `/my-bookings`, `/payments`, `/thanh-toan`, `/notifications`. Quét toàn bộ `client/src/` còn **0** chuỗi `test-gateway`.

**Browser đã kiểm:** 7/7 demo login đúng role/nav và TTL 86400; hai lỗi login giống hệt status/body/message 401; logout 204, DB revoked và replay token 401. Giữ token cũ, đổi JWT_SECRET/restart không seed, reload route bảo vệ: `/auth/me` 401, localStorage bị xóa, `/sign-in` hiện `Vui lòng đăng nhập lại`; login lại đọc được Job và dữ liệu mới. Lượt đầu có 2 response proxy 500 khi dừng Express giữa request đang tải. Một lượt chỉ đợi networkidle vẫn trùng với effect tải Job của SPA và có 1 proxy 500. Lượt đối chứng chờ rõ `GET /api/jobs` 200 rồi mới restart đạt 401 → banner → login 200, dữ liệu nguyên vẹn, **0 response 5xx và 0 lỗi JavaScript**; giữ đầy đủ các lượt trong bằng chứng.

**Đối chứng tích hợp `d262aff` + cleanup TV1 (08/12/2026):** Node 22.23.4, Chrome 151.0.7922.173, Express thật `:3001`, PostgreSQL 17.12 và client build qua Vite preview `:4173` (`/api/services` 200, header Express). DB browser trống riêng rồi seed mới; tạo GS-1024 qua API thật. Fixture HMAC-SHA512 có Unicode/`+`/`%`; thu hồi session qua logout ngay trước request confirm để nhận **401 thật**, xác nhận xóa token, hiện banner và query không đổi sau login Linh. Hai lần confirm lần lượt **401/200**, payment `PAY-1` succeeded, booking booked, đúng 3 jobs; F5 trang kết quả không confirm lại. Có 1 console HTTP 401 do ca kiểm chủ đích, **0 lỗi console ngoài dự kiến / 0 JS exception**. Gallery GS-1017 tải **18 → 36** PNG thật có Bearer, MIME đúng, `Cache-Control: private, no-store`; 36 ảnh render, revoke **36/36** Blob URL khi rời trang, **0 console error / 0 JS exception**. Đây là fixture ký local, không thay cho hai giao dịch VNPAY Sandbox live và Mailpit của TV2.

## 8. Payments and reminders

### 8.1. Cổng thanh toán VNPAY Sandbox (R3, R4, R6, R8)

- **Cấu hình & Sandbox hosts thực tế (mở proxy chấm R8):** `PAYMENT_PROVIDER=vnpay`, `PAYMENT_TTL_MINUTES=15`, `VNP_PAY_URL=https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html`, `VNP_RETURN_URL=http://localhost:4173/thanh-toan/ket-qua`. Khóa sandbox thật (`VNP_TMN_CODE`, `VNP_HASH_SECRET`) chỉ đặt trong `server/.env` local và `marking.env` nộp riêng ngoài Git/zip. Theo log tab Network trên Google Chrome (lượt thanh toán NCB ngày 11/12/2026 từ redirect cổng, chọn ngân hàng/thẻ, OTP đến lúc quay về `http://localhost:4173/thanh-toan/ket-qua`), các host ngoài `localhost` thực sự được gọi gồm:
  - `sandbox.vnpaytest.vn`: cổng VNPAY Sandbox chính (`vpcpay.html`, `PaymentMethod.html`, `Ncb/Transaction/Index.html`, `Confirm.html`, `AjaxConfirm.html`), CSS/JS nội bộ, SignalR (`/paymentv2/notify/*`) và ảnh/SVG ngân hàng.
  - `fonts.googleapis.com`: stylesheet Google Fonts (`Inter`).
  - `fonts.gstatic.com`: tệp font `.woff2` của Google Fonts.
- **Tạo giao dịch, giữ 1 lượt pending & ký URL ([vnpay.mjs](server/src/payments/vnpay.mjs), [service.mjs](server/src/payments/service.mjs)):** Server tự tính số tiền từ snapshot booking (`deposit_amount` 30% hoặc `remaining_amount` 70%, nhân `100` cho `vnp_Amount`), ký `HMAC-SHA512` trên query đã sắp xếp. Trong transaction khóa booking (`FOR UPDATE`), mọi lượt quá hạn (`expires_at <= serverNow`) được đóng `failed` trước; nếu còn lượt `pending` chưa hết hạn của cùng `(bookingCode, kind)` trên bất kỳ cổng nào, `POST /api/bookings/:code/payments` trả `409 CONFLICT` (`"Bạn đang có một giao dịch chờ thanh toán đến HH:MM"` + `details.retryAt`) và giữ nguyên lượt cũ. Khách dùng `GET /api/bookings/:code/payments` hoặc `GET /api/payments/:id` để lấy lại đúng `redirectUrl` (cùng `vnp_TxnRef` và `vnp_ExpireDate`) cho nút **Tiếp tục thanh toán** sau F5 hoặc mở tab khác. `vnp_CreateDate` và `vnp_ExpireDate` luôn ký từ đúng `payment.createdAt` / `payment.expiresAt` (một đồng hồ thống nhất, khớp 100% giữa DB, API và URL VNPAY theo `docs/api/06-payments.md`). `server/.env.example` đặt mặc định `APP_NOW=` (trống — dùng đồng hồ thực) nên VNPAY Sandbox luôn nhận `vnp_ExpireDate` hợp lệ dù bộ chấm chỉ chép riêng các biến cổng thanh toán từ `marking.env`; lịch tháng 10/2026 không bị chặn là quá khứ và `npm run reminders` vẫn gửi đúng 1 lần các nhắc đến hạn (có thể truyền riêng `APP_NOW=2026-10-23T12:59:00+07:00` / `13:00:00+07:00` khi muốn mô phỏng ranh giới trước/đúng hạn).
- **Xác minh trả về ([PaymentReturnPage.jsx](client/src/pages/customer/PaymentReturnPage.jsx), [paymentRedirect.js](client/src/pages/customer/paymentRedirect.js), `POST /api/payments/confirm`):** Client gửi nguyên bộ query từ `/thanh-toan/ket-qua` lên server (gộp in-flight theo `token phiên hiện tại + query + attempt` để `StrictMode` cùng phiên chỉ bắn 1 POST nhưng đăng xuất/đăng nhập lại hoặc bấm thử lại luôn gửi POST mới bằng phiên hiện tại); server kiểm `vnp_TmnCode`, `HMAC-SHA512` timing-safe, khớp `vnp_TxnRef` + `vnp_Amount`, kiểm quyền chủ booking và áp dụng kết quả tối đa 1 lần trong transaction. Khoản nhận đúng/sau hạn (`>= expires_at`), sau khi hủy hoặc trên lượt đã thay thế được ghi vào `late_payment_receipts` cho Admin đối soát (`Nhận sau hạn` / `Nhận sau khi hủy` / `Thực thu lượt cũ đã bị thay thế`) mà không đổi trạng thái booking hay khóa chọn ảnh. Route mô phỏng PA#3 `/api/test-gateway/:paymentId` và `/test-gateway` đã bị gỡ bỏ.
- **Thẻ test công khai VNPAY Sandbox:** Ngân hàng `NCB`, số thẻ `9704198526191432198`, chủ thẻ `NGUYEN VAN A`, phát hành `07/15`, OTP `123456`.
- **Kết quả chạy thật trên bản tích hợp PO 10/12 ngày 11/12/2026 (nhánh `feat/pa4-tv2-po-20261210` trên nền `29a9240`, `APP_NOW` để trống — đồng hồ thực, PostgreSQL 17.12 + Express `:3001` + `client/dist/` `:4173`, Chrome DevTools MCP 0 console error trên `localhost`, bí mật đã che):**
  - **Lượt 1 — Cọc 30% trên `GS-1023` + kiểm nút `Tiếp tục thanh toán` (`PAY-1`, `GS1023-PAY1-7b5eefe8`, `gateway_tx_id: 15766899`, `540.000đ`):** bấm *Thanh toán cọc 30%* (`POST` `201`, `created_vn: 2026-12-11 22:49:42+07`, `expires_vn: 2026-12-11 23:04:42+07` / `vnp_ExpireDate=20261211230442`), quay lại `/my-bookings/GS-1023` + `F5` → UI hiện `"Bạn đang có giao dịch PAY-1 chờ thanh toán đến 23:04:42, 11/12/2026 (+07:00)."` và nút **Tiếp tục thanh toán** → bấm lại vẫn giữ đúng `vnp_TxnRef=GS1023-PAY1-7b5eefe8` & `vnp_ExpireDate=20261211230442`; thanh toán NCB + OTP `123456` → xác minh lúc `22:51:45.969+07` → `/payments/PAY-1/result` báo *Đặt cọc thành công*, `GS-1023` chuyển `booked / deposit_paid`.
  - **Lượt 2 — Trả 70% trên `GS-1017` + kiểm nút `Tiếp tục thanh toán` (`PAY-2`, `GS1017-PAY2-568f71f8`, `gateway_tx_id: 15766901`, `1.260.000đ`):** chọn `ph-1017-01`, `ph-1017-02` qua `AuthorizedImage` và lưu `2/30` ảnh → bấm *Thanh toán 70% còn lại* (`created_vn: 2026-12-11 22:52:37+07`, `expires_vn: 2026-12-11 23:07:37+07` / `vnp_ExpireDate=20261211230737`), quay lại `/my-bookings/GS-1017/gallery` + `F5` → hiện **Tiếp tục thanh toán** giữ đúng `vnp_TxnRef` & `vnp_ExpireDate`; thanh toán NCB + OTP `123456` → xác minh lúc `22:54:12.254+07` → `/payments/PAY-2/result` báo *Thanh toán 70% còn lại thành công*, `GS-1017` chuyển `paid_in_full` (`selection_locked_at: 2026-12-11 22:54:12.254+07`), gallery khóa chỉnh và hiện *Đã thanh toán đủ 100% (1.800.000đ)*.
- **Kết quả chạy thật trên ứng viên M6 ngày 09/12/2026 (nền `5dfdfe5` trên `origin/main`, `server/` nguyên bản, `APP_NOW` để trống — đồng hồ thực, PostgreSQL 17.12 + Express `:3001` + `client/dist/` `:4173`, `GS-1024`, bí mật đã che):**
  - **Lượt 1 — Cọc 30% thành công (`PAY-3`, `GS1024-PAY3-39fcf3e6`, `gateway_tx_id: 15764479`, `540.000đ`):** `created_at: 2026-12-09 18:11:49+07`, `expires_at: 2026-12-09 18:26:49+07` (khớp đúng 15 phút TTL với `vnp_CreateDate`/`vnp_ExpireDate`), `confirmed_at: 2026-12-09 18:12:27.433+07` → `GS-1024` chuyển `booked / deposit_paid`, sinh đúng 3 jobs (`J-GS-1024-makeup`, `J-GS-1024-shoot`, `J-GS-1024-edit`) và 1 nhắc lịch (`rm-87198a0f-430`, `send_at: 2026-10-23 13:00:00+07`).
  - **Lượt 2 — Thanh toán 70% thành công (`PAY-4`, `GS1024-PAY4-a0e9f00e`, `gateway_tx_id: 15764484`, `1.260.000đ`):** sau khi `makeup`/`shoot` xong, upload 2 ảnh preview JPEG thật (`ph-3e5356ed-3c8`, `ph-ffafcf46-333`) và Linh lưu chọn 2 ảnh → `created_at: 2026-12-09 18:16:52+07`, `expires_at: 2026-12-09 18:31:52+07`, `confirmed_at: 2026-12-09 18:17:20.918+07` → `GS-1024` chuyển `paid_in_full` (`selection_locked_at: 2026-12-09 18:17:20.918+07`). Kiểm khóa sau 70%: `PUT /selection` `409`, `PATCH J-GS-1024-shoot` về `in_progress` `409`, `PATCH J-GS-1024-edit` `in_progress → done` `200`, Thảo `PUT /final-link` `200`, Linh `POST /receive` `200` → `GS-1024` hoàn tất (`completed / paid_in_full`).
- **Kết quả chạy thật ngày 08–09/12/2026 (bằng chứng lịch sử trên nền `d262aff` + thử nghiệm `db43ee9` với `APP_NOW=2026-10-23T14:00:00+07:00`, PostgreSQL 17.12 + Express `:3001` + `client/dist/` `:4173`, `GS-1024`, bí mật đã che):**
  - *Phân biệt với bản hiện tại:* thử nghiệm tách đồng hồ `db43ee9` đã được **revert hoàn toàn ở `c90d323`** để giữ một đồng hồ thống nhất (`payment.expiresAt === vnp_ExpireDate`); lượt live M6 trên `5dfdfe5` ở trên dùng **`APP_NOW` để trống**. Ca diễn tập nhắc lịch truyền `APP_NOW` riêng cho `npm run reminders`.
  - **Ca hủy trên VNPAY Sandbox (`PAY-2`, `GS1024-PAY2-10b5166b`, `540.000đ`):** bấm hủy tại cổng → quay về `/thanh-toan/ket-qua` → server xác minh và ghi `status=failed` (`Khách hàng đã hủy giao dịch tại cổng thanh toán`), `GS-1024` giữ nguyên `awaiting_deposit / unpaid`, 0 jobs/nhắc, UI cho phép bấm **Thử thanh toán lại**.
  - **Lượt 1 — Cọc 30% thành công (`PAY-4`, `GS1024-PAY4-1e959c3e`, `gateway_tx_id: 15763426`, `540.000đ`):** thanh toán thẻ NCB sandbox → quay về `/thanh-toan/ket-qua` → điều hướng `replace: true` sang `/payments/PAY-4/result` → `GS-1024` chuyển `booked / deposit_paid`, sinh đúng 3 jobs (`J-GS-1024-makeup`, `J-GS-1024-shoot`, `J-GS-1024-edit`) và 1 nhắc lịch (`rm-e93923d6-22b`); F5 không áp lại.
  - **Lượt 2 — Thanh toán 70% thành công (`PAY-5`, `GS1024-PAY5-b889591c`, `gateway_tx_id: 15763446`, `1.260.000đ`):** sau khi `makeup`/`shoot` xong, upload 2 ảnh preview JPEG thật và Linh lưu chọn 2 ảnh → thanh toán NCB sandbox → `GS-1024` chuyển `paid_in_full` (`selection_locked_at` được ghi). Kiểm khóa sau 70%: `PUT /selection` trả `409`, `PATCH J-GS-1024-shoot` về `in_progress` trả `409`, `PATCH J-GS-1024-edit` `in_progress → done` `200`, Thảo `PUT /final-link` `200`, Linh `POST /receive` `200` đưa `GS-1024` sang `completed / paid_in_full`.

### 8.2. Nhắc lịch và gửi e-mail SMTP qua Mailpit (R9)

- **Lệnh thực thi:** `cd server && npm run reminders` (đọc `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`, `APP_NOW`). Mốc `send_at` được tính từ mốc sớm nhất của booking (`makeup` nếu có, ngược lại `shoot`) trừ `settings.reminder_hours_before` (mặc định 24 giờ, UTC+7).
- **Kết quả chạy thật với Mailpit v1.34.1 (`localhost:1025`, hộp thư web `http://localhost:8025`) trên nhắc lịch `GS-1024` (`rm-e93923d6-22b`, `earliest_kind: makeup`, `send_at: 2026-10-23 13:00:00+07`):**
  - **Trước hạn (`APP_NOW=2026-10-23T12:59:00+07:00`):** `claimed=0, sent=0, failed=0`; Mailpit có **0 thư**.
  - **Đúng hạn (`APP_NOW=2026-10-23T13:00:00+07:00`):** `claimed=1, sent=1, failed=0`; Mailpit nhận đúng **1 thư** (`From: studio@gradstudio.test`, `To: linh@gradstudio.test`, tiêu đề `[GradStudio] Nhắc lịch chụp GS-1024 ngày 24/10/2026`, nội dung `Nhắc lịch GS-1024 ngày 24/10/2026: make-up 13:00–14:00, chụp 14:00–16:00 tại Phòng B. Địa điểm: Phòng B.`); DB cập nhật `email_status=sent`.
  - **Chạy lặp (`APP_NOW=2026-10-23T14:00:00+07:00`):** `claimed=0, sent=0, failed=0`; Mailpit vẫn giữ nguyên **1 thư** (không gửi trùng).
  - **SMTP lỗi (lượt kiểm riêng trên `rm-1017` đặt lại `queued`, `SMTP_PORT=19999`):** `claimed=1, sent=0, failed=1`; DB ghi `email_status=failed` và `last_error=connect ECONNREFUSED ::1:19999` để hiển thị trên `/notifications` *(nhắc `rm-e93923d6-22b` đã `sent` ở bước trước không bị claim lại)*.

## 9. Product owner decisions

Nhóm dẫn bài hỏi PO `#WAD2431` ở mục 5 của `FRONTEND.md`. Các mã B2, B3, B4 và BS.1 trỏ tới bản tổng hợp `GradStudio_PO_QA.md` của nhóm. [Bài đăng PO #WAD2431](https://www.facebook.com/share/p/1K2FNPfQPx/) · [Bảng PO của nhóm](FRONTEND.md#L77) · [Cách đọc mã QA](docs/qa-reference.md)

| Nguồn đã đối chiếu | Quyết định áp dụng | Contract kiểm lại |
|---|---|---|
| Bài #WAD2431 và tổng hợp PO dùng cho bản nộp lại PA3 | Máy chủ tính giá và hai khoản theo gói. Chỉ giữ giờ sau khi cọc được xác nhận và người/phòng còn trống. Booking chỉ chụp sinh việc chụp và chỉnh. Có makeup thì thêm một việc makeup và nhắc theo mốc makeup. Thuê trang phục ghi vào booking, giữ giá. | [Tổng hợp PO §1–4](docs/po-requirements-pa3.md) · [05 Bookings](docs/api/05-bookings.md) · [07 Reminders](docs/api/07-reminders.md) |
| B2.1–5 và B3.1–3 | Mở 70% sau khi việc chụp xong và khách đã lưu chọn ảnh. Trong PA4, việc makeup bắt buộc cũng phải hoàn thành. Hủy giữ hội thoại đã chốt và mỗi hội thoại có tối đa một booking. Đề xuất mới thay đề xuất cũ, chỉ tạo sau khi khách đồng ý đề xuất hiện hành. B3 cho nhóm chọn cách nhập số người nếu tính theo đầu người. GradStudio dùng giá gói cố định. | [B2/B3 trong hồ sơ nhóm](FRONTEND.md#L103) · [02 Catalog](docs/api/02-catalog.md) · [03 Conversations](docs/api/03-conversations.md) · [06 Payments](docs/api/06-payments.md) |
| B4.1–7 và BS.1 | Cọc đã thu nhưng trùng được khôi phục bằng cách dời trên cùng mã, giữ gói và tiền. Lịch dùng khoảng nửa mở và giờ mở theo ngày thường/cuối tuần. Đổi hoặc hủy khi còn giao dịch trong hạn trả `409` kèm giờ mở khóa. Yêu cầu mới trong hội thoại đã có booking mở hội thoại khác. Hạn nhóm dùng là 15 phút cho cả hai khoản khi Sandbox hỗ trợ và phải khớp hạn gửi cổng. | [B4/BS.1 trong hồ sơ nhóm](FRONTEND.md#L103) · [04 Availability](docs/api/04-availability.md) · [06 Payments](docs/api/06-payments.md) · [10 Admin bookings](docs/api/10-admin-bookings.md) |
| B4.8–13 | Khách chọn từ 1 ảnh đến giới hạn gói. Khi trả đủ, khóa danh sách ảnh lưu gần nhất. Staff mở chỉnh sau khi đủ tiền. Admin gắn link cuối sau khi chỉnh xong và khách xác nhận nhận ảnh để hoàn tất. Hủy nhả người/phòng và ngừng nhắc chờ. Đổi lịch tính lại nhắc và giữ lịch sử thư đã gửi. Lead time mới áp dụng cho nhắc mới. SMTP lỗi hiện “Gửi lỗi” trong tài khoản. | [B4 trong hồ sơ nhóm](FRONTEND.md#L103) · [07 Reminders](docs/api/07-reminders.md) · [08 Jobs](docs/api/08-jobs.md) · [09 Gallery](docs/api/09-gallery.md) · [11 Receive](docs/api/11-receive.md) |
| Phản hồi PO ngày 03/12 về 70% | Khoản 70% đang chờ và còn hạn khóa kéo `shoot` hoặc `makeup` khỏi `done`, trả `409` với `retryAt`. Hết hạn hoặc thất bại gỡ khóa giao dịch. Khi trả đủ, khóa các việc đó, khóa lựa chọn và mở `edit`. | [06 Payments](docs/api/06-payments.md) · [08 Jobs](docs/api/08-jobs.md) |
| Phản hồi PO ngày 03/12 về kết quả đến muộn | Xét thời điểm server nhận kết quả đã xác minh. Tại hoặc sau hạn, lần thanh toán vẫn thất bại. Nếu cổng thực thu, Admin có dòng đối soát “Nhận sau hạn”. Booking giữ tổng tiền đã áp dụng và trạng thái cũ. | [06 Payments](docs/api/06-payments.md#post-apipaymentsconfirm) · [10 Admin bookings](docs/api/10-admin-bookings.md) |
| Phản hồi PO ngày 03/12 về thay yêu cầu | Trước khi có booking, yêu cầu có cấu trúc đổi ngày, giờ hoặc gói làm đề xuất đã đồng ý hết hiệu lực và hội thoại về `consulting`. Chat thường hay chỉ thêm trang phục giữ thỏa thuận. Thêm makeup cần đổi lịch thì gửi đề xuất mới. | [03 Conversations](docs/api/03-conversations.md) · [05 Bookings](docs/api/05-bookings.md) |
| Xác nhận PO ngày 10/12 về giao dịch đang chờ, permalink đang chờ | Mỗi booking và đợt 30% hoặc 70% có tối đa một lượt chờ còn hạn, kể cả khác cổng. Kiểm và tạo trong cùng transaction. POST trùng trả `409 CONFLICT` với “Bạn đang có một giao dịch chờ thanh toán đến HH:MM” và `details.retryAt`. Khách tìm và tiếp tục đúng lượt từ server sau F5 hoặc ở tab khác, giữ mã tham chiếu và hạn cổng. Chỉ mở lượt mới khi lượt cũ đến hạn hoặc server xác minh hủy/thất bại và booking còn đủ điều kiện. DB, API và cổng cùng hạn 15 phút. | [06 Payments](docs/api/06-payments.md) |
| Xác nhận PO ngày 10/12 về cọc đã thu khi trùng lịch, permalink đang chờ | Booking giữ `awaiting_deposit / deposit_paid`. Lịch chụp, chi tiết và kết quả của khách hiện số tiền đã nhận từ server. Ẩn nút cọc, API từ chối cọc lại. Admin có thể dời sang giờ trống trên cùng mã và giữ nguyên cọc. | [05 Bookings](docs/api/05-bookings.md#deposit-received-before-a-scheduling-clash) · [10 Admin bookings](docs/api/10-admin-bookings.md#reservation-transaction-and-handoffs) |
| Xác nhận PO ngày 10/12 về hoàn tiền ngoài hệ thống, permalink đang chờ | Chi tiết booking Admin hiện “Nhận sau hạn”, số tiền và “Studio xử lý hoàn tiền ngoài hệ thống” cho cả hai đợt. Tổng đã thanh toán lấy từ trạng thái và giá đã chốt của booking. Kết quả lặp dùng cùng dòng đối soát. | [05 Bookings](docs/api/05-bookings.md#admin-payment-data-for-pa4-review) · [10 Admin bookings](docs/api/10-admin-bookings.md#payment-lock-and-admin-read) |

Ba xác nhận ngày 10/12 được Nhựt chuyển lại trong [brief.md, mục 84](brief.md#L1036). Kiệt dẫn phần giao dịch đang chờ và cọc trùng lịch trong [PR #68](https://github.com/LqHung06/GradStudio/pull/68), Hưng và Nhựt đối chiếu phần Admin trong [PR #66](https://github.com/LqHung06/GradStudio/pull/66).

Lượt 12/12 xác nhận bài `#WAD2431` là URL nhóm lưu trong FRONTEND và hồ sơ QA. Facebook chưa trả nội dung bài qua công cụ đối chiếu. Bản tổng hợp QA đang dùng cho B2, B3, B4 và BS.1. Permalink gốc từng bài bổ sung, ba phản hồi ngày 03/12 và ba xác nhận ngày 10/12 còn chờ Hưng hoặc Kiệt. [Nguồn đã lưu](FRONTEND.md#5-product-owner-decisions) · [Quy ước mã QA](docs/qa-reference.md) · [Trao đổi M7](https://github.com/LqHung06/GradStudio/pull/64#issuecomment-7553381887)

## 10. Not done

Lượt TV3 ngày 12/12 kiểm 14 mục §5 trên `504211b` và chạy lại khi ghép mã thanh toán `c6512ff` trong DB thử. Trên `c6512ff`, 155/155 ví dụ contract chạy HTTP từ seed riêng, 43/43 test server offline và React build qua. [Nhật ký TV3](AI-LOG.md#L2139)

`73c3a5d` sửa hai ca review trên #68. Khi khách bấm tiếp tục, cả ba màn kiểm lại với server trước khi chuyển cổng. Lượt đã hết hạn mở lại lựa chọn tạo giao dịch mới. API trả `400 VALIDATION` khi `kind` lặp hoặc rỗng và `200` khi bỏ query. TV3 đã kiểm lại trên Chrome và Express. [Nhật ký sửa và kiểm](AI-LOG.md#L2164)

Trên `c8f7239`, file 11 qua **4/4** sau PR #64. Kiệt đã ghi hai giao dịch VNPAY Sandbox thật trên `5dfdfe5` với `APP_NOW` trống. Hưng đã đối chứng seed hai lần và start qua proxy trên `1605a09`. [Lượt Sandbox TV2](#81-cổng-thanh-toán-vnpay-sandbox-r3-r4-r6-r8) · [Đối chứng TV1](https://github.com/LqHung06/GradStudio/pull/63#pullrequestreview-6258555083)

- **Tính năng & kiểm chứng:** Toàn bộ 42 endpoints, 9 quy tắc nghiệp vụ (`R1–R9`) và 5 lỗ hổng bảo mật (`S1–S5`) đều đã triển khai và kiểm chứng chạy thực tế trên `node:22-slim` + PostgreSQL 17 + Mailpit + VNPAY Sandbox (`43/43` test offline, `155/155` contract HTTP từ seed mới, `14/14` check §5, bắt tay VNPAY Sandbox live bằng `marking.env`). [Nhật ký chốt B3 & kiểm gói](AI-LOG.md#L2173)
- **Tệp `marking.env` nộp rời:** Đã kiểm chứng định dạng (LF sạch, không BOM), đủ 7 biến khớp `server/.env.example`, quét toàn bộ lịch sử Git và `client/dist/` ra `0` rò rỉ bí mật; nộp đính kèm riêng bên cạnh `24120184-24120211-24120354_92.zip` (không bỏ vào Git hay `.zip`). Nhờ đặt mặc định `APP_NOW=` trong `server/.env.example`, R8 chạy được kể cả khi script chấm chỉ nạp riêng các biến `VNP_*` / `PAYMENT_*` từ `marking.env`.
- **Giới hạn đã biết:**
  - Permalink Facebook gốc của các đợt QA bổ sung (B2/B3/B4/BS.1, phản hồi 03/12 và 10/12) chưa lấy lại được trực tiếp nên được ghi chú rõ tại [mục 9](#9-product-owner-decisions) kèm nguồn `#WAD2431` và bảng tổng hợp QA của nhóm.
  - Danh mục trang phục (`availability` trả `costumes: []`) ghi nhận theo quyết định PO `B1`: thuê trang phục không kiểm tồn kho và không cộng phụ thu.
  - Lịch sử commit cũ trước khi đồng nhất `git config user.name` còn hai biến thể tên tác giả (`Nhut` / `Lê Công Minh Nhựt` và `Tuan Kiet` / `Đặng Hoàng Tuấn Kiệt`); nhóm giữ nguyên lịch sử gốc không viết lại theo đúng yêu cầu rubric.
  - Đã kiểm tra bài giao PA#4 trên Classroom ngày 14/12/2026: chỉ có 3 tệp đính kèm (`contract-check.mjs`, `PA4-rubric-express-back-end.pdf`, `contract-check-README.md`), không có mẫu `SELF_ASSESSMENT_REPORT.md` riêng nên nhóm áp dụng bố cục chuẩn đã dùng ở PA#2/PA#3 với đủ 10 tiêu chí PA#4. [Bảng tự đánh giá](SELF_ASSESSMENT_REPORT.md)
