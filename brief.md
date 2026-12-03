# brief.md — GradStudio PA#4 (Express back end)

> Mỗi mục dưới đây là prompt **nguyên văn** đã gửi cho assistant trong PA#4, xếp theo thời gian. Không tóm tắt lại sau.
> Brief của PA#2 và PA#3 vẫn nằm trong lịch sử Git (`git log -- brief.md`).
> Ghi theo mẫu: `## <số>. [TV · ngày · công cụ] <việc>`. Mỗi người chỉ viết thêm vào cuối file.

## 45. [TV3 · 01/12/2026 · Codex] PA4 M0: Đối chiếu G3–G6 và G10

```text
Hãy thực hiện phần TV3 của mốc M0 PA#4 GradStudio cho tôi, Lê Công Minh Nhựt, MSSV 24120211. Đầu ra là bằng chứng đối chiếu G3–G6 và G10, các điểm cần chốt ở M1–M2, và hai commit tài liệu cục bộ.

1. Xác định bản đối chiếu và lưu prompt

Đọc `GradStudio/AGENTS.md`, kế hoạch `ke-hoach-PA4/TV3-chat-booking-admin.md`, mục M0 trong `lo-trinh-PA4.html`, tài liệu PO và contract `03`, `04`, `05`, `10` trong `GradStudio/docs/api/`. Kiểm tra Git status, lấy trạng thái mới nhất của `origin/main`, xác minh PR #43 và ghi SHA thực tế dùng để đối chiếu. SHA này là bản tham chiếu cho M0. Việc chốt nền PA4 thuộc M1.

Tạo nhánh `docs/pa4-m0-tv3` từ bản tham chiếu sau khi kiểm tra. Nếu checkout có thay đổi đang làm, dùng worktree riêng để bảo toàn chúng.

Thêm prompt thực nhận nguyên văn vào cuối `brief.md` trong khối `text`, theo mẫu `## <số tiếp theo>. [TV3 · <ngày thực hiện> · Codex] PA4 M0: Đối chiếu G3–G6 và G10`. Giữ nguyên các mục PA3. Commit riêng phần prompt trước khi làm lượt đối chiếu.

2. Đối chiếu phần TV3

- G3–G4: kiểm yêu cầu của khách, Makeup/Thuê trang phục và lịch sử hội thoại mà khách và Admin nhìn thấy.
- G5–G6: kiểm lý do trùng người/phòng, giờ thay thế, đề xuất đã được khách đồng ý, điều kiện tạo booking và việc giữ extras theo giá gói. Kiểm ca thiếu makeup bắt buộc và ca chỉ chụp.
- G10: kiểm đổi hoặc hủy trực tiếp, giữ phạm vi dịch vụ khi đổi lịch, bảo toàn lịch sử khi hủy, và khôi phục booking đã thu cọc nhưng chưa giữ được chỗ. Đối chiếu ảnh hưởng lên jobs và nhắc lịch với TV1/TV2.

Chạy `node --test tools/tv3-booking-rules.test.mjs` và dùng kiểm tra hiện có để bổ sung những luồng còn thiếu bằng chứng. Ghi từng mục theo dạng `Luồng | Yêu cầu PO | Bằng chứng | Kết quả hoặc điểm còn mở`. Phân biệt kết quả chạy thực tế, kết quả đọc mã và việc chưa kiểm được. Giữ thay đổi Git trong `brief.md` và `AI-LOG.md`.

Chốt danh sách bàn giao: M1 cần xác nhận với Kiệt về thời hạn dùng chung cho hai khoản và quy tắc đổi/hủy khi giao dịch đang chờ. M2 cần thống nhất dữ liệu lịch/makeup và cách phối hợp giữa giữ chỗ, jobs và nhắc lịch. Ghi vòng review theo kế hoạch: Kiệt review phần TV3, TV3 review phần Hưng. Đánh dấu xác nhận còn chờ nếu chưa có phản hồi thực tế.

3. Ghi log và commit

Thêm mục vào cuối `AI-LOG.md` dưới `## PA#4`, theo mẫu `### [TV3] <số cùng mục brief>. PA4 M0 — Đối chiếu G3–G6 và G10 (<ngày thực hiện>)`. Giữ nguyên lịch sử và dùng đủ các trường `Tool`, `Request`, `Changed`, `Rejected`, `Checked`, `Commits`. Dẫn mục brief, ghi bảng đối chiếu, lệnh và kết quả thực tế, SHA nguồn, SHA commit prompt và các điểm còn mở.

Dùng `git -c user.name="Lê Công Minh Nhựt" -c user.email="lecongminhnhut6533@gmail.com" commit ...` cho cả hai commit. Message lần lượt là `docs(brief): record PA4 M0 TV3 prompt` và `docs(pa4): record TV3 kickoff findings`. Stage đúng file của từng commit. Chạy `git diff --check`, xác minh author, committer và working tree sau commit. Giữ hai commit trên nhánh cục bộ.

Cuối lượt, trả tên nhánh, hai SHA, kết quả đối chiếu ngắn theo luồng và các điểm cần TV1/TV2 xác nhận.
```

## 46. [TV1 · 03/12/2026 · Antigravity] Setup PA#4: cấu trúc repo, quy ước, package, ENV và schema PostgreSQL 17

```text
Bắt đầu PA#4 trên nhánh mới với tư cách TV1 (Lê Quốc Hưng - 24120184): thiết lập cấu trúc repo cho backend, cập nhật tài liệu quy ước và dựng khung tối thiểu `server/` (package, biến môi trường, schema PostgreSQL 17) để nhóm chốt triển khai.

[RÀNG BUỘC KỸ THUẬT & QUY TRÌNH PA#4]
- Nguồn tham chiếu trong repo: `docs/api/`, `docs/po-requirements-pa3.md`, `FRONTEND.md` mục 5.
- Các quy tắc nghiệp vụ phải thực thi trên server (R1–R9) và 5 lỗi bảo mật cần chặn (S1–S5):
  - R1: kiểm trùng người/phòng theo khoảng nửa mở `[start, end)` và giờ mở cửa weekday/weekend (booking `booked` chặn tài nguyên, `awaiting_deposit` không chặn; ca chỉ chụp không kiểm thợ makeup).
  - R2: chỉ tạo booking khi khách đã đồng ý đề xuất mới nhất (`409` nếu chưa đồng ý hoặc đề xuất đã hết hiệu lực); trong hội thoại chưa có booking, yêu cầu mới có cấu trúc đổi ngày/giờ/gói làm proposal đã đồng ý hết hiệu lực ngay và đưa hội thoại về `consulting`, tin thường giữ nguyên, chỉ thêm Thuê trang phục giữ giờ/giá, thêm Makeup cần kiểm lịch và proposal mới.
  - R3: giá gói, tiền cọc 30% và phần còn lại 70% do server tính từ gói; từ chối hoặc bỏ qua mọi số tiền client gửi lên.
  - R4: cọc xác minh thành công mới kiểm tra lại người/phòng trong transaction để chuyển `booked`, tạo 2 job (`shoot`, `edit`) + tối đa 1 job `makeup` nếu gói hoặc `ex-makeup` yêu cầu, và tạo nhắc theo mốc sớm nhất thực tế; nếu trùng thì giữ `awaiting_deposit` kèm lý do và tiền đã thu, không sinh job/nhắc.
  - R5: chỉ chủ booking chọn từ 1 đến giới hạn ảnh của gói, chỉ từ preview của booking đó; khóa sau khi trả đủ 70%.
  - R6: chỉ trả 70% sau khi `shoot` đã `done` và đã lưu selection; khi khoản 70% đang `pending` còn hạn thì khóa chuyển ngược `shoot`/`makeup` khỏi `done` (`409` kèm giờ mở khóa), hết hạn/thất bại mở lại; trả đủ 70% khóa `shoot`/`makeup` và selection gần nhất rồi mới mở `edit`; chỉ gắn `finalLink` khi đã trả đủ và `edit` `done`; `Nhận ảnh` đưa booking và hội thoại sang `Hoàn thành`; từ chối mọi bước nhảy trạng thái khác với `409`.
  - R7: Admin đổi lịch kiểm trùng R1 và giữ phạm vi dịch vụ; khóa đổi/hủy khi có giao dịch đang chờ còn hạn (`409` kèm `retryAt`); hủy nhả tài nguyên, giữ tiền/jobs/lịch sử và dừng nhắc chưa gửi; khôi phục booking đã thu cọc trên cùng mã khi đổi sang giờ trống.
  - R8: thanh toán qua cổng sandbox thật (xác minh chữ ký/API trên server), áp mỗi kết quả tối đa 1 lần (idempotent), sai chữ ký/số tiền/fail/cancel không đổi trạng thái; kết quả xác minh về server từ `expiresAt` trở đi giữ trạng thái `Thất bại`, nếu cổng đã thu tiền thì ghi nhận riêng cho Admin đối soát *"Nhận sau hạn"* và không áp vào booking.
  - R9: gửi email nhắc qua SMTP đến hạn (dùng `APP_NOW` cho ngày bài toán và `npm run reminders`), không gửi trùng, hủy dừng nhắc, nội dung tài khoản và email thống nhất (email có thêm địa điểm).
  - S1: mọi truy vấn DB dùng tham số hóa (parameterized query) và allowlist cột sort/filter, không nối chuỗi SQL từ input.
  - S2: không lưu `.env`, mật khẩu DB hay key thật trong code/Git; không fallback hard-code secret; thiếu `JWT_SECRET` server phải dừng có thông báo trước khi listen.
  - S3: không bật `cors()` mở cho mọi origin (ưu tiên same-origin qua proxy Vite; nếu đọc origin thì qua `CORS_ORIGIN`).
  - S4: mọi route bảo vệ kiểm tra JWT hợp lệ (role lấy từ token, không từ body) và kiểm tra quyền sở hữu / phạm vi tài nguyên (`401`, `403`, `404`), kể cả tải preview.
  - S5: upload preview kiểm tra chữ ký magic bytes JPEG/PNG và giới hạn 5 MiB (`5242880` byte), lưu theo tên ngẫu nhiên do server sinh trong `UPLOAD_DIR` (ngoài `server/src/`), file bị từ chối không lưu lại và file tải về luôn trả đúng image `Content-Type`.
- Stack & thư viện bắt buộc: Node 22 (`v22.23.4`), Express, PostgreSQL 17 (chỉ kết nối qua `DATABASE_URL`). Chỉ dùng `express`, `pg`, `zod`, `jsonwebtoken`, `multer`, `nodemailer`, cùng `node:crypto` (`scrypt`, HMAC) và `node:test`/`assert`/`fetch`. Tuyệt đối KHÔNG dùng package có install script (`bcrypt`, `sharp`, `better-sqlite3`, ORM tải engine).
- Biến môi trường trong `server/.env.example`: `PORT`, `DATABASE_URL`, `JWT_SECRET`, `APP_NOW`, `UPLOAD_DIR`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`, `CORS_ORIGIN`, `PAYMENT_PROVIDER`, `PAYMENT_TTL_MINUTES`, `VNP_TMN_CODE`, `VNP_HASH_SECRET`, `VNP_PAY_URL`, `VNP_RETURN_URL`.
- Quy trình bắt buộc sau bước setup: sửa `docs/api/` (`## Changes`) -> viết test HTTP đỏ theo mã `R1–R9`/`S1–S5` và commit đỏ -> viết code làm xanh. Tuyệt đối KHÔNG sửa test, contract hay seed để ép pass — nếu phát hiện mâu thuẫn phải dừng lại và báo.
- Cách kiểm tra hoàn tất chung cho PA#4: trong `server/` chạy được `npm ci --ignore-scripts`, `npm test` offline trên DB trống, `npm run seed` chạy lại nhiều lần ra cùng trạng thái, và đối chiếu đủ các bước kiểm tra trong `BACKEND.md`.

[YÊU CẦU TRIỂN KHAI LƯỢT NÀY]
1. Đồng bộ `main` từ `origin/main` (nếu đã merge PR trước đó) rồi tách nhánh mới `chore/pa4-setup` từ `main`.
2. Cập nhật `.gitignore`: bỏ qua `server/node_modules/`, `server/.env`, `marking.env`, `server/uploads/` và thư mục upload tạm khi chạy test.
3. Viết lại `AGENTS.md` cho PA#4:
   - Giữ hướng dẫn giao diện `client/` dùng chung.
   - Ghi rõ stack server (Node 22, Express, PostgreSQL 17), cấu trúc module `server/src/`, phân công sở hữu file của TV1/TV2/TV3, quy trình contract -> test HTTP đỏ commit trước -> code làm xanh, kiểm `git diff -- server/test` sau mỗi yêu cầu, lệnh kiểm tra (`npm ci --ignore-scripts`, `npm run seed`, `npm start`, `npm test`, `npm run reminders`), và danh sách `NEVER` (không commit `.env`/secret, không `cors()` mở mọi origin, không dựng truy vấn SQL từ chuỗi, không sửa test/contract/seed để ép pass, không thêm thư viện có install script).
4. Cập nhật tài liệu nền PA#4:
   - `brief.md`: thay thế nội dung PA#3 (PA#3 lưu trong lịch sử Git), giữ nguyên mục 45 nếu đã merge từ `main` và nối nguyên văn prompt này làm mục tiếp theo.
   - `AI-LOG.md`: giữ nguyên các mục cũ phía trên, bổ sung mục nhật ký mới dưới `## PA#4` sau khi hoàn tất.
   - `BACKEND.md`: tạo khung đủ 10 mục (*Team, How to run it, Demo accounts, Data model, Rules and checks, Uploads, Sign-in, Payments and reminders, Product owner decisions, Not done*).
5. Dựng khung tối thiểu trong `server/` (KHÔNG cài sẵn logic nghiệp vụ R1–R9 hay bảo mật S1–S5 làm pass trước khi có test đỏ):
   - `server/package.json` và `server/package-lock.json` (`"type": "module"`, scripts `start`, `seed`, `reminders`, `test`, cùng các dependency đã chốt; cài kiểm chứng bằng `npm ci --ignore-scripts`).
   - `server/.env.example`: liệt kê đủ các biến môi trường ở trên với giá trị placeholder và chú thích (`APP_NOW=2026-10-23T14:00:00+07:00`, `UPLOAD_DIR=./uploads`, `VNP_RETURN_URL=http://localhost:4173/thanh-toan/ket-qua`).
   - `server/db/schema.sql`: thiết kế bảng PostgreSQL 17, khóa chính/ngoại và ràng buộc cho: `users` (hỗ trợ cả `customer2`/`u-han` và `staff3`/`u-ha`), `sessions`, `settings` (giờ mở cửa weekday/weekend, `reminder_hours_before`), `rooms`, `staff_profiles`, `services`, `packages` (có `includes_makeup`), `extras`, `portfolio`, `reviews`, `conversations`, `messages`, `proposals`, `proposal_items`, `bookings` (1 booking/thread, snapshot giá/extras, `editor_id`), `booking_items`, `resource_reservations`, `jobs`, `photos`, `photo_selections`, `payments`, `late_payment_receipts` (hoặc bảng đối soát nhận sau hạn tách riêng), `reminders`.
   - Khung module tối thiểu `server/src/config.mjs`, `server/src/db/index.mjs`, `server/src/app.mjs`, `server/src/start.mjs`, `server/src/seed.mjs` đủ để kiểm tra cú pháp, chưa cài logic chặn S2 hay endpoint nghiệp vụ.
6. Không sửa `client/`, `mock/`, `docs/api/` trong lượt này. Không tự ý `git add`, `git commit`, `git push`.
7. Sau khi sửa xong, chạy kiểm tra bằng Node 22: `cd server && npm ci --ignore-scripts`, `node --check` mọi file `.mjs` trong `server/src/`, kiểm tra `git diff -- client mock docs/api` trống, và chạy `npm run build` trong `client/` + test nền hiện có ở `tools/*.test.mjs` để xác nhận baseline không bị ảnh hưởng; báo cáo kết quả thực tế để tôi review và commit (tách commit `brief.md` trước phần setup).
```

## 47. [TV1 · 03/12/2026 · Antigravity] Setup PA#4 (bổ sung): tự nạp `.env`, đồng bộ `schema.sql`, `reminders/dispatch.mjs`, `server/test/`

```text
Khắc phục các điểm còn thiếu của khung PA#4 trên nhánh hiện tại `chore/pa4-setup` trước khi chốt M2 (vẫn giữ nguyên nguyên tắc chưa cài sẵn logic nghiệp vụ R1–R9 hay bảo mật S1–S5 làm pass trước khi có test đỏ):

1. Tự nạp `server/.env` trong `server/src/config.mjs`:
   - Khi `readConfig(env = process.env)` dùng `process.env` mặc định, nếu tồn tại file `.env` tại thư mục làm việc hiện tại (`path.resolve(process.cwd(), '.env')`, tương ứng `server/.env` khi chạy từ `server/`), nạp bằng `process.loadEnvFile` trước khi đọc biến môi trường (không ghi đè biến đã có sẵn trong shell, không lỗi nếu không có file `.env`).
   - Vẫn giữ nguyên chưa ném lỗi thiếu `JWT_SECRET` (S2) để ca test S2 giữ trạng thái đỏ ở bước sau.

2. Đồng bộ `server/db/schema.sql` và `BACKEND.md` mục 4 cho hợp đồng `06-payments.md`, `07-reminders.md` và PO:
   - Bảng `payments`: bổ sung `reservation_failure JSONB` để lưu được cấu trúc `{"message", "clashes"}` khi cọc thành công nhưng trùng giờ.
   - Bảng `reminders`: bổ sung `claiming_at TIMESTAMPTZ` (cập nhật index phù hợp) để hỗ trợ claim nguyên tử khi `npm run reminders` chạy đồng thời, tránh gửi trùng SMTP (R9).
   - Bảng `bookings`: bổ sung `selection_locked_at TIMESTAMPTZ` (nếu cần lưu thời điểm khóa selection khi thanh toán đủ 70%).
   - Cập nhật tóm tắt ở mục `4. Data model` trong `BACKEND.md` cho khớp.

3. Hoàn thiện cấu trúc khung `server/` và sửa link tài liệu:
   - Tạo thư mục `server/test/` (kèm `README.md` ngắn ghi quy ước đặt tên test bắt đầu bằng `R1`–`R9` / `S1`–`S5`, chưa viết test nghiệp vụ).
   - Tạo file khung tối thiểu `server/src/reminders/dispatch.mjs` khớp với script `"reminders"` trong `server/package.json` (chỉ giữ hàm khung đủ kiểm tra syntax, chưa cài logic SMTP R9).
   - Cập nhật link `[brief.md, mục 45]` trong `AI-LOG.md` trỏ đúng số dòng tiêu đề mục 45 hiện tại của `brief.md` (không sửa nội dung kết quả của TV3).
   - Ghi nguyên văn prompt này thành mục tiếp theo trong `brief.md` và bổ sung mục nhật ký tương ứng dưới `## PA#4` trong `AI-LOG.md`.

4. Không sửa `client/`, `mock/`, `docs/api/`; không tự ý `git add`, `git commit`, `git push`.

5. Kiểm tra thực tế bằng Node 22:
   - Kiểm tra hành vi `readConfig()` khi có/không có file `.env` (xác nhận nạp biến từ `.env` và không ghi đè biến đã đặt trong shell).
   - `node --check` toàn bộ file `.mjs` trong `server/src/` (kể cả `server/src/reminders/dispatch.mjs`).
   - Nếu Docker có sẵn image PostgreSQL 17 trên máy, chạy thử `server/db/schema.sql` **2 lần liên tiếp** trên một container PostgreSQL 17 tạm để xác nhận cú pháp DDL hợp lệ và idempotent, rồi xóa sạch container tạm.
   - Chạy `cd server && npm test` (vẫn 0 fail), kiểm tra `git diff -- client mock docs/api` trống, `git diff --check` sạch và `git status` không sót file tạm.
```
