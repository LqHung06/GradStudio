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

## 46. [TV3 · 03/12/2026 · Codex] PA4 M1–M2: Điều kiện thanh toán và bốn contract Admin

```text
Mình là Lê Công Minh Nhựt, MSSV 24120211, TV3 của GradStudio. Làm tiếp phần PA4 của mình đến hết 03/12/2026, giờ Việt Nam. Hôm nay cần xử lý phần M1 còn thiếu, chuẩn bị bốn contract để nhóm duyệt lúc 20:00 và soạn tin check-in lúc 21:00.

1. Mở đúng nhánh

Làm trong worktree GradStudio-pa4-m0-tv3. Kiểm tra git status và lịch sử trước khi chuyển nhánh. Nếu chưa có contract/pa4-m2-tv3, tạo nhánh đó từ docs/pa4-m0-tv3 tại f1167bd để giữ hai commit M0. Nếu nhánh đã có, kiểm tra nó chứa f1167bd rồi tiếp tục từ đầu nhánh. Đối chiếu nền đề xuất 2526dc5 của PR #43 với SHA nhóm xác nhận. Nếu nhóm chọn SHA khác, ghi rõ chênh lệch để mình xử lý trước khi tích hợp.

Đọc AGENTS.md, AI-LOG.md mục 45, lộ trình lo-trinh-PA4.html phần M1 và M2, kế hoạch ke-hoach-PA4/TV3-chat-booking-admin.md mục 3.3, 4.1 và 7 đến 9. Dùng GradStudio_PO_QA.md phần B4, BS.1 và ba phản hồi PO ngày 03/12 để đối chiếu nghiệp vụ. Mục 45 đã có kết quả kiểm M0 trên mock PA3, dùng lại bằng chứng đó.

2. Làm bù phần M1 của TV3

Soạn phần cần Kiệt xác nhận về TTL của cọc 30% và khoản 70%. PO cho phép dùng 15 phút cho cả hai nếu sandbox hỗ trợ. Nếu cổng có giới hạn tối thiểu dài hơn, dùng ngưỡng ngắn nhất cổng cho phép cho cả hai. Ghi rõ expiresAt phải đồng nhất với cổng. Khi khoản còn hạn, G10 chặn đổi hoặc hủy bằng 409 và trả details.retryAt. Đến hạn, khóa do giao dịch được gỡ và các điều kiện khác của G10 vẫn áp dụng.

Dùng giờ server nhận kết quả đã xác minh để xét hạn. Ví dụ cổng thu lúc 14:14, hạn là 14:15 và server nhận lúc 14:17 thì lần thanh toán vẫn Thất bại. Khoản thực thu đã xác minh được ghi riêng để Admin đối soát “Nhận sau hạn”, không cộng vào tiền booking. Nếu chưa có trace sandbox, ghi phần cần Kiệt và Hưng xác nhận. Tiếp tục các phần contract đủ căn cứ, đánh dấu TTL thực tế của cổng là đang chờ.

3. Sửa bốn contract của TV3

- docs/api/03-conversations.md. Chốt cách chọn hội thoại đích và quy tắc một booking mỗi hội thoại. Viết ví dụ Linh đã đồng ý 14:00, sau đó gửi yêu cầu đặt lịch có cấu trúc đổi sang 16:00. Hội thoại chưa có booking phải về Đang tư vấn ngay. Admin thấy lý do khóa tạo và yêu cầu tạo theo đề xuất cũ trả 409. Thêm bước khách đồng ý đề xuất mới rồi tạo được. Đối chiếu các trường hợp đổi ngày hoặc gói, chat thường, chỉ thêm Thuê trang phục, và thêm Makeup cần thêm người hoặc giờ.
- docs/api/04-availability.md. Mô tả kiểm trùng người và phòng theo khoảng nửa mở, trong giờ mở cửa của từng ngày. Dùng seed GS-1021 cho ca Mai bận lúc 09:00, ca chỉ trùng phòng, ca liền giờ và ca có gợi ý giờ trống. Thuê trang phục chỉ được ghi nhận vào booking.
- docs/api/05-bookings.md. Lấy lịch từ đề xuất hiện hành đã được khách sở hữu hội thoại đồng ý. Mô tả booking owner, người chỉnh, giá gói chốt lúc tạo và cách hợp nhất extras khách/Admin theo ID. Nếu includesMakeup hoặc có ex-makeup nhưng lịch đã đồng ý thiếu ca makeup bắt buộc, trả 409 và hướng dẫn gửi đề xuất mới. Đưa đủ request để thử cả ca bị chặn lẫn ca tạo được GS-1024 từ seed mới.
- docs/api/10-admin-bookings.md. Mô tả đổi lịch, hủy, lý do khóa và giờ mở khóa nếu đang có giao dịch còn hạn. Ghi cách Admin xem khoản thực thu sau hạn và cách khôi phục booking đã thu cọc nhưng trùng lịch bằng cách dời sang giờ trống, giữ cùng mã, gói và phạm vi dịch vụ. Nêu điều kiện giao link khi đã trả đủ và việc chỉnh ảnh đã hoàn thành.

Mỗi file thêm một mục dưới ## Changes, ghi ngày, lý do, quy tắc và dữ liệu cần chuẩn bị. Ví dụ của từng file phải chạy được từ seed mới, với đủ bước tạo tiền đề hoặc fixture đã thống nhất. Nếu còn chờ fixture hoặc field chung, ghi rõ quyết định cần người phụ trách xác nhận.

4. Bàn giao và chốt ngày

Soạn phần cho Kiệt review hợp đồng hội thoại, booking, snapshot giá và dữ liệu thanh toán. Soạn phần cho Hưng duyệt ID ca, lịch đã chốt, người chỉnh, yêu cầu makeup và cách giữ chỗ trong transaction. Ghi rõ đầu ra khi giữ được hoặc trùng chỗ, khi nào sinh hai hay ba jobs và mốc nhắc lấy theo giờ bắt đầu makeup hoặc chụp. Đối chiếu các điểm giao với contract 06, 07 và 08, gồm cả khóa đổi trạng thái shoot/makeup khi khoản 70% còn hạn.

Ghi prompt thực tế nguyên văn vào brief.md trước khi sửa contract. Chạy git diff --check, rà lại request, response, mã lỗi, quyền và fixture. Ghi Changed, Rejected và Checked trong AI-LOG.md theo kết quả thực tế. Phạm vi hôm nay gồm bốn contract, brief.md, AI-LOG.md và danh sách ca kiểm dự kiến. Để mình review và commit contract. Test đỏ thuộc M3 ngày 05/12.

Cuối lượt, đưa mình đoạn tin có thể dán vào nhóm lúc 21:00. Ghi tên nhánh, file hoặc SHA nếu đã có, việc đã xong, phần đã được duyệt và từng việc đang chờ ai. Nếu chưa có server PA4 hoặc trace sandbox để kiểm, ghi rõ phần nào mới được rà trên tài liệu.
```

### Yêu cầu bổ sung trong cùng lượt

```text
Tại sao lại có folder GradStudio-pa4-m)-tv3 riêng, phải cập nhật vô repo luôn chứ

tôi muốn cập nhật trực tiếp mà, tự dưng chia ra

fix cái Kiệt (tv2) review trước đi

trên PR github
```

### Yêu cầu commit

```text
xong thì commit mỗi file 1 commit truocws
```


## 47. [TV3 · 03/12/2026 · Codex] PA4 M2: Xử lý review của Hưng trên PR #44

```text
fix theo comment của Hưng trên PR 44 luôn
```


### Yêu cầu mở PR

```text
xong rồi thì push, tạo PR mô tả PR $humanizer:humanizer, yêu cầu thành viên liên quan review
```


## 48. [TV3 · 03/12/2026 · Codex] Sửa CI cho PR #45

```text
fix CI
```


## 49. [TV3 · 03/12/2026 · Codex] Đối chiếu bàn giao M1/M2 thanh toán trên PR #45

```text
Hoàn tất phần M1 và M2 còn mở của TV3 trên contract/pa4-m2-tv3, PR #45. Bắt đầu bằng git status và đọc diff đang có ở workflow, checker và brief.md mục 48 để tiếp tục bản sửa CI hiện tại.

Đọc AI-LOG.md và contract 06 trên origin/contract/pa4-tv2 tại 8a6aca6. Cập nhật contract TV3 theo kết quả spike TTL 15 phút của Kiệt và ghi rõ phạm vi đã kiểm. Đối chiếu với Kiệt điều kiện mở khoản 70% khi có makeup, cách đưa lateCapture vào chi tiết booking của Admin, và details.retryAt khi đồng thời có lý do khóa do việc chụp. Sửa phần thuộc 05/10. Điểm nào còn chờ Kiệt hoặc Hưng duyệt thì ghi đúng người và quyết định cần chốt.

Rà bản sửa Gate 2 hiện có. Xác nhận kiểm tra tĩnh contract hiện tại và kiểm HTTP mock PA3 với bộ contract tại 2526dc5. Chạy lại hồi quy TV3 và git diff --check trên diff cuối. Ghi kết quả thực tế vào AI-LOG.md, đưa mình diff và nội dung cập nhật PR để review. Nếu xem được GitHub, báo tên check còn lỗi hoặc đang chạy. Seed PA4 do Hưng phụ trách, test đỏ bắt đầu ở M3 và nghiệm thu HTTP PA4 ở M4.
```


### Yêu cầu commit và cập nhật PR

```text
mỗi file 1 commit, push và mô tả thêm cho PR $humanizer:humanizer
```


## 50. [TV1 · 03/12/2026 · Antigravity] Setup PA#4: cấu trúc repo, quy ước, package, ENV và schema PostgreSQL 17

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

## 51. [TV1 · 03/12/2026 · Antigravity] Setup PA#4 (bổ sung): tự nạp `.env`, đồng bộ `schema.sql`, `reminders/dispatch.mjs`, `server/test/`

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


## 52. [TV2 · 03/12/2026 · Antigravity] PA#4 M0–M2 — Xác minh VNPAY Sandbox và chốt 5 file contract phía khách (`02`, `06`, `07`, `09`, `11`)

```text
Tôi là TV2 (Đặng Hoàng Tuấn Kiệt - 24120354), đang hoàn thiện mốc M2 (Chốt contract phía khách) của PA#4 trên nhánh contract/pa4-tv2 (nền origin/main 2526dc5).

Hãy bám sát các tài liệu gốc:
- ke-hoach-PA4/TV2-khach-hang-thanh-toan-nhac-lich.md (các mục 2, 2.1, 3.1-3.3, 4.1, 5.1-5.3, 7, 8, 9, 10)
- lo-trinh-PA4.html (mốc M2-2, bảng Bàn giao, mục Ba quyết định PO bổ sung ngày 03/12/2026)
- AGENTS.md, docs/api/README.md và tools/contract-check-README.md

Phạm vi và ràng buộc bắt buộc:
1. CHỈ sửa đúng 5 file contract của TV2 (docs/api/02-catalog.md, 06-payments.md, 07-reminders.md, 09-gallery.md, 11-receive.md), brief.md và AI-LOG.md.
2. Tuyệt đối KHÔNG sửa docs/api/README.md, file của TV1/TV3, mock/, client/, hay tạo server/ lúc này.
3. Tuyệt đối KHÔNG đưa VNP_TMN_CODE, VNP_HASH_SECRET, .env hay bất kỳ bí mật nào vào repo.
4. Tuyệt đối KHÔNG chạy git add, git commit hay git push; sau khi xong chỉ báo diff và lệnh kiểm tra để tôi tự commit và mở PR.
5. Mọi ví dụ HTTP phải tự chạy được từ seed mới (npm run seed), đúng cú pháp contract-check (không dùng dấu … trong request body, JSON shape ổn định, khớp các đối tượng dùng chung trong README.md), và mỗi file phải có mục ## Changes ghi ngày 2026-12-03.

Yêu cầu chi tiết cần hoàn thiện cho M2:
- docs/api/02-catalog.md:
  - Giữ giá gói cố định cho Kỷ yếu (4200000, priceUnit: null), rõ includesMakeup và 2 extras miễn phí (ex-makeup, ex-costume) cho mọi gói.
  - Bổ sung ví dụ GET /api/packages/pkg-cv (200 OK, includesMakeup: false) để đối chứng trực tiếp với pkg-tn-premium (includesMakeup: true) theo bảng bàn giao mục 7 cho TV3 và TV1.
- docs/api/06-payments.md:
  - Ghi rõ yêu cầu seed cho TV1: các payment lịch sử của fixture GS-1017/GS-1018/GS-1019 dùng ID riêng (ví dụ PAY-1017-1, PAY-1018-1…) để payment runtime đầu tiên từ seed mới luôn là PAY-1, tránh lệch contract-check.
  - Phân tách rõ quyền hiển thị lateCapture theo quyết định PO 03/12/2026 câu 2: với role customer luôn trả lateCapture: null (khách chỉ thấy status "failed" và failureReason), còn role admin mới nhận object lateCapture ("Nhận sau hạn") để đối soát; không áp vào booking/slot/jobs/nhắc/selection.
  - Chốt dứt khoát điều kiện mở thanh toán 70% (PO câu 1 / R6): yêu cầu tất cả job shoot và makeup (nếu booking có makeup) phải ở trạng thái done, và đã lưu ít nhất 1 ảnh chọn; bổ sung ví dụ 409 CONFLICT trên GS-1017 khi gọi trả 70% lúc chưa lưu ảnh chọn.
  - Giữ rõ khóa G10 (TV3) và khóa job shoot/makeup khi 70% còn hạn (TV1) cùng details.retryAt, TTL 15 phút (vnp_ExpireDate), host sandbox.vnpaytest.vn và return URL http://localhost:4173/thanh-toan/ket-qua đã xác minh ở M1.
- docs/api/07-reminders.md:
  - Bổ sung rõ 2 quy tắc theo mục 5.3: (1) đổi lịch sau khi nhắc cũ đã sent thì giữ nguyên lịch sử sent/failed và tạo nhắc queued mới cho lịch mới; (2) npm run reminders dùng trạng thái nhận việc nội bộ nguyên tử trong DB để chống gửi trùng khi chạy song song/lặp hoặc khi tiến trình dừng giữa chừng (API công khai vẫn chỉ trả queued | sent | failed).
- docs/api/09-gallery.md:
  - Sửa câu mô tả ví dụ 5 cho khớp với request thực tế (lưu 2 ảnh trên GS-1017) và kiểm tra lại toàn bộ ví dụ (31 ảnh, ảnh booking khác, mảng rỗng, khóa sau 70% trên GS-1018, 404 ownership với customer2).
- docs/api/11-receive.md:
  - Đối chiếu lại toàn bộ trường của Booking với docs/api/README.md và điều kiện giao dịch nguyên tử (completed + done).
- brief.md và AI-LOG.md:
  - Thêm mục PA#4 vào cuối brief.md (ghi nguyên văn prompt M0-M2 của TV2).
  - Mở mục ## PA#4 ở cuối AI-LOG.md cho TV2 (M0-M2), ghi đủ Changed, Rejected (kèm lỗi thật vnp_OrderInfo có dấu ngoặc gây hashValid: false khi spike VNPAY và cách xử lý), Checked (lệnh thật đã chạy và kết quả).

Sau khi sửa xong, hãy chạy git diff --check, git diff --stat và rà lại toàn bộ checklist M2-2 + bảng bàn giao TV2 cho TV1/TV3, rồi đưa lệnh git add/commit/push cụ thể (chỉ add đúng các file đã sửa, không dùng git add .).
```

## 53. [TV3 · 04/12/2026 · Codex] PA#4 M3 — Test đỏ cho đặt lịch, giữ chỗ và quyền đọc

```text
Mình là Nhựt, TV3 GradStudio. Làm phần PA4 ngày 04/12/2026 để kịp mốc test đỏ M3 lúc 20:00 ngày 05/12.

Kiểm tra git status và origin/main. Tạo hoặc tiếp tục nhánh test/pa4-tv3-m3 từ main đã có PR #45, #46 và #47. Mốc local đã thấy là 3a5b87d. Đọc AGENTS.md, server/test/README.md, AI-LOG.md mục 49–52 và các contract 03/04/05/10 trước khi viết test.

Rà một điểm giao vừa thay đổi. Contract 06 sau PR #46 đã phân biệt kết quả nhận sau hạn, thực thu sau khi hủy và thực thu của lượt bị thay thế. Kiểm tra cách 05/10 hiển thị các trường hợp này trong lateCaptures[] của Admin. Nếu cần sửa contract TV3, ghi dưới ## Changes và đưa mình duyệt, commit riêng trước test. Phần xác minh và thứ tự xử lý kết quả cổng do Kiệt phụ trách.

Ưu tiên viết test theo thứ tự sau.

1. R1 và R2/R3 trong availability.test.mjs và bookings.test.mjs. Kiểm Mai bận lúc 09:00, trùng riêng phòng, ca liền giờ và gợi ý giờ trống. Dựng luồng Linh đồng ý 14:00 rồi gửi yêu cầu có cấu trúc đổi sang 16:00. Admin tạo theo đề xuất cũ phải bị chặn. Khách đồng ý đề xuất mới thì tạo được GS-1024 với giá 1.800.000đ, cọc 540.000đ và còn lại 1.260.000đ. Thêm đối chứng cho chat thường, chỉ thêm trang phục và thiếu ca makeup bắt buộc.
2. R4 và R7 trong reservation.test.mjs và admin-bookings.test.mjs. Kiểm hai cọc đúng hạn tranh cùng slot chỉ một booking giữ được. Booking còn lại giữ tiền đã thu, chưa có jobs hay nhắc, và khôi phục trên cùng mã khi dời sang giờ trống. Kiểm PATCH/cancel khi giao dịch còn hạn, gồm ca PATCH ưu tiên lý do việc chụp nhưng vẫn trả details.retryAt. Đối chiếu ID và tiến độ job khi dời lịch.
3. Thêm ca S4 thuộc hội thoại và booking theo fixture Hưng bàn giao. Dùng tài khoản có quyền làm đối chứng cho các ca customer2 hoặc staff3 đọc ngoài phạm vi.
```

## 54. [TV1 · 04/12/2026 · Antigravity] PA#4 M2 — Chốt 5 file contract của TV1 (README, 01, 08, 12, 13)

```text
Tách nhánh `contract/pa4-tv1` từ `main` (`7a658f3`) và hoàn thiện 5 file contract PA#4 của TV1 (không sửa `server/src/`, `server/test/`, `client/`, `mock/`, không tự ý `git add`/`commit`/`push`):

1. Đối chiếu `AGENTS.md`, `BACKEND.md`, `docs/api/{03,05,06,09,10}` và cập nhật kèm `## Changes` ngày 2026-12-04:
   - `docs/api/README.md`: đăng ký `GET /api/bookings/:code/previews/:photoId` (41 endpoints); thêm `superseded` vào `Proposal.status`; đổi `Photo.url` sang `/api/bookings/:code/previews/:photoId`; cập nhật mô tả field Admin-only (`createBookingBlockedReason`, `adminActions.cancelBlockedReason`, `adminActions.paymentRetryAt`, `lateCaptures[]`); cập nhật bảng Demo accounts có `customer2` (`u-han`) và `staff3` (`u-ha`); thay hướng dẫn chạy chuỗi bằng tự chạy từ fresh seed (`npm run seed`) kèm danh sách fixture (`GS-1017`, `GS-1018`, `GS-1019`, `GS-1021`, `GS-1022`, `GS-1023`).
   - `docs/api/08-jobs.md`: đặc tả `GET /api/bookings/:code/previews/:photoId` (quyền `customer (own)`/`admin`/`staff (assigned)`, `Content-Type` ảnh, `Cache-Control: private, no-store`, `401`/`403`/`404`); quy tắc upload `S5` (magic bytes JPEG/PNG, tối đa `5 242 880` bytes, tên ngẫu nhiên ngoài `server/src/`); quy tắc PO 03/12 khóa `shoot` và `makeup` khỏi `done` khi khoản 70% đang `pending` còn hạn (`409` kèm `details.retryAt`), mở lại khi hết hạn/thất bại, khóa cả hai sau `paid_in_full` và mở `edit`; cập nhật ví dụ tự chạy từ fresh seed (gồm ví dụ `GET` preview và `409` kèm `retryAt`).
   - `docs/api/01-auth.md`, `12-admins.md`, `13-settings.md`: cập nhật để mỗi file tự chạy từ fresh seed; `01-auth.md` bổ sung `customer2`/`staff3`, JWT `exp <= 24h`, kiểm tra `jti` trong `sessions` khi logout/khóa tài khoản, và giữ lỗi `401` đồng nhất giữa sai mật khẩu và email lạ.

2. Ghi nguyên văn prompt này vào `brief.md` và ghi nhật ký mới dưới `## PA#4` trong `AI-LOG.md`.
3. Chạy `node tools/contract-check.mjs --validate-only --base http://127.0.0.1:1`, kiểm tra `git diff --check`, rồi báo cáo kết quả và diff để mình review và commit trước khi viết test đỏ.
```

## 55. [TV1 · 04/12/2026 · Antigravity] PA#4 M3 — Test đỏ cho bảo mật S1–S5, Auth/Admins/Settings, Uploads và Jobs

```text
Hiện đã merge và bạn hãy triển khai cv2 nhé, nhớ để ý review của Kiệt:
Prompt: Tách nhánh `test/pa4-tv1-m3` từ `contract/pa4-tv1` (hoặc `main` nếu PR #49 đã merge), viết bộ test HTTP đỏ M3 cho phần của TV1 trong `server/test/` (không sửa `server/src/`, `docs/api/`, `client/`, `mock/`, không sửa các file test của TV3, không tự ý `git add`/`commit`/`push`):

1. Đọc `AGENTS.md`, `server/test/README.md`, `server/db/schema.sql`, `BACKEND.md`, `docs/api/{README,01-auth,06-payments,08-jobs,09-gallery,12-admins,13-settings}.md` và `AI-LOG.md` mục 53–54.

2. Tạo helper riêng `server/test/support/tv1.mjs` (và fixture nếu cần):
   - Cô lập từng ca test vào schema PostgreSQL 17 riêng (`CREATE SCHEMA` / `search_path` / `DROP SCHEMA ... CASCADE`) dựa trên `DATABASE_URL` (dùng `readConfig()`), khởi tạo trực tiếp `server/db/schema.sql`, và spawn server Express thật bằng `createApp().listen(0, ...)` (dọn `UPLOAD_DIR` bằng `rm(..., { recursive: true, force: true })`).
   - Đặt tên mọi `test(...)` bắt đầu bằng mã `R4`, `R6`, `S1`–`S5`, tuyệt đối không dùng `.skip`/`.only`/`.todo`, và trong mọi ca từ chối đều kèm request hợp lệ đối chứng.

3. Viết đủ 4 file test đỏ của TV1:
   - `server/test/security.test.mjs` (`S1`, `S2`, `S3`):
     - `S2`: spawn `server/src/start.mjs` khi thiếu `JWT_SECRET` (hoặc rỗng) phải thoát khác `0` trước khi listen và in thông báo lỗi; khi có `JWT_SECRET` ngẫu nhiên thì server lắng nghe và phản hồi HTTP hợp lệ.
     - `S3`: với `CORS_ORIGIN` rỗng, gửi request kèm `Origin: https://evil.example` (kể cả preflight `OPTIONS`) không được trả `Access-Control-Allow-Origin: *` hay phản chiếu origin lạ.
     - `S1`: gửi chuỗi nghi SQL injection qua query/sort/filter/ID -> trả `400`/`404` đúng shape `error`, không lỗi SQL `500`.
   - `server/test/auth-admins-settings.test.mjs` (`S4`, `S1`, `R1`, `R9`):
     - `POST /api/auth/login`: kiểm 7 tài khoản demo (`customer2`, `staff3` bật được `200`, tài khoản không kích hoạt `khoa` / sai mật khẩu / email lạ trả cùng `401 INVALID_CREDENTIALS`), mật khẩu DB lưu dạng hash `scrypt`.
     - `GET /api/auth/me` & `POST /api/auth/logout`: kiểm JWT `exp <= 24h`, chữ ký sai/`alg: none`/payload sửa/`role` giả trong body, và dùng lại token sau `logout` (`jti` đã thu hồi) trả `401`.
     - `GET/POST/PATCH /api/admins`: chỉ `superadmin` được phép (`admin` Thảo bị `403`), email trùng khác hoa/thường `409 EMAIL_TAKEN`, khóa Admin (`active: false`) làm login trả `403` và token JWT cũ đã cấp trước đó trả `401`, mở khóa lại trả `200`.
     - `GET/PUT /api/settings`: tách `weekday`/`weekend` và `reminderHoursBefore` (biên `0`/`169` → `400`, `1`/`168` → `200`), chặn `admin`/`staff` bằng `403`.
   - `server/test/uploads.test.mjs` (`S4`, `S5`):
     - `POST /api/bookings/:code/previews`: JPEG/PNG magic bytes thật chấp nhận ở `5 242 880` bytes (`201`, tên lưu ngẫu nhiên ngoài `server/src/`), từ chối ở `5 242 881` bytes (`400`), từ chối file giả MIME (HTML/SVG/PDF khai `image/jpeg` hoặc tên `../../evil.png` đổi đuôi) không để sót file trên `UPLOAD_DIR` hay DB, khóa `mai` (make-up `403`) và `staff3` (`404`).
     - `GET /api/bookings/:code/previews/:photoId`: thiếu token `401`, `customer2`/`staff3`/ghép nhầm `photoId` booking khác `404`, còn `linh`/`mai`/`tuan`/`thao` tải được `200` đúng raw bytes, đúng `Content-Type` ảnh và `Cache-Control: private, no-store`.
   - `server/test/jobs.test.mjs` (`R4`, `R6`, `S4`):
     - Đọc/lọc/cập nhật job (`staff3` đọc `GS-1021` `200`, `GS-1024` `404`), khóa `PATCH`/`POST previews` sau hủy (`409`, vẫn đọc được `GET`), chặn `edit` trước khi chọn ảnh và `paid_in_full`.
     - Quy tắc PO `03/12/2026` (`R6`): khi khoản `remaining` 70% đang `pending` trước `expiresAt`, kéo `shoot` hoặc `makeup` khỏi `done` trả `409` kèm `details.retryAt`; khi hết hạn hoặc `failed` thì mở lại; khi `paid_in_full` thì khóa cả `shoot` và `makeup` (`details: null`) và mở `edit` tới khi có `finalLink`/`completed`.
     - Kiểm `R4` số lượng job sinh ra sau `POST /api/payments/confirm` cọc 30% thành công (`2` job cho `pkg-cv` không makeup; `3` job cho `pkg-tn-premium` hoặc `pkg-cv` + `ex-makeup` hoặc cả hai).

4. Ghi nguyên văn prompt này thành mục tiếp theo trong `brief.md` và ghi nhật ký mới dưới `## PA#4` trong `AI-LOG.md` (nêu rõ số ca đỏ thực tế trên PostgreSQL 17).
5. Chạy thử toàn bộ 4 file test mới của TV1 trên một PostgreSQL 17 DB trống (dùng `DATABASE_URL` hoặc container PostgreSQL 17 tạm nếu máy chưa bật service sẵn, nhớ xóa container tạm nếu tự dựng), xác nhận toàn bộ các ca mới đều fail đúng lý do chưa có implementation (không bị lỗi syntax/harness), kiểm tra `git diff -- server/src docs/api client mock` trống và `git diff --check` sạch để mình review và commit đỏ.
```

## 56. [TV1 · 04/12/2026 · Antigravity] PA#4 M3 — Xử lý review PR #50 của TV3 (`CHANGES_REQUESTED`)

```text
Sửa 5 điểm review PR #50 và push lại nhé
```

## 57. [TV1 · 04/12/2026 · Antigravity] PA#4 M4 — Triển khai backend Express + PostgreSQL 17 phần TV1

```text
Đồng bộ `main` (`45a652f`, sau khi PR #50 merge), tách nhánh `feat/pa4-tv1-m4` từ `main` và triển khai backend M4 phần của TV1 trong `server/src/` (không sửa `server/test/`, `docs/api/`, `client/`, `mock/`, không sửa module của TV2/TV3, không tự ý `git add`/`commit`/`push`):

1. Đọc `AGENTS.md`, `server/db/schema.sql`, `docs/api/{README,01-auth,06-payments,08-jobs,12-admins,13-settings}.md`, `server/test/{support/tv1,security,auth-admins-settings,uploads,jobs}.test.mjs` và `AI-LOG.md` mục 53–56.

2. Hoàn thiện hạ tầng dùng chung (`server/src/config.mjs`, `start.mjs`, `app.mjs`, `db/`, `seed.mjs`):
   - `config.mjs` & `start.mjs` (`S2`): đọc `process.env`; thoát khác `0` kèm thông báo chứa `JWT_SECRET` trước khi `listen` nếu thiếu hoặc rỗng `JWT_SECRET`; có `JWT_SECRET` hợp lệ thì bind `PORT` bình thường.
   - `app.mjs` (`S1`, `S3`, error handler): giữ `createApp()` hỗ trợ gọi không tham số (mặc định đọc `readConfig()`, hỗ trợ `APP_NOW` cho đồng hồ kiểm thử); khi `CORS_ORIGIN` rỗng tuyệt đối không trả `Access-Control-Allow-Origin: *` hay phản chiếu `Origin` lạ (kể cả preflight `OPTIONS`); bắt lỗi JSON cú pháp sai trả `400 VALIDATION`; dùng một error handler chung trả `{"error":{"code","message","fields","details"}}` không lộ stack trace.
   - `seed.mjs`: triển khai `npm run seed` idempotent trên PostgreSQL 17 (chạy lại 2 lần cùng kết quả), nạp đủ 7 tài khoản demo (`customer2`/`u-han`, `staff3`/`u-ha`, hash `crypto.scrypt`), 3 khách story, `settings`, `rooms`/`extras`/`services`/`packages`, fixture `GS-1017`..`GS-1023` và file ảnh PNG mở xem được thật dưới `UPLOAD_DIR`.

3. Triển khai các module của TV1 (khớp các điểm đã chốt ở PR #48/#49/#50):
   - `server/src/auth/` (`G2`, `S4`):
     - `POST /api/auth/login`: validate định dạng `email` trước (`400 VALIDATION` kèm `fields.email` cho chuỗi không hợp lệ như SQLi ở email); mật khẩu sai, email đúng định dạng nhưng chưa đăng ký, hoặc tài khoản story chưa kích hoạt (`khoa`) trả cùng `401 INVALID_CREDENTIALS`; tài khoản `active: false` trả `403 FORBIDDEN`; cấp JWT `HS256` (`exp <= 24h`, claims `sub`, `jti`, `role`) và lưu phiên vào bảng `sessions`.
     - Middleware auth kiểm tra chữ ký `JWT_SECRET`, bỏ `alg: none`/payload sửa/role giả trong body, đối chiếu `sessions.jti` (còn hiệu lực, chưa thu hồi) và `users.active = true` trước khi cấp quyền.
     - `GET /api/auth/me` & `POST /api/auth/logout` (thu hồi `jti` trong `sessions`, trả `204`).
   - `server/src/admins/` & `server/src/settings/` (`G11`, `R1`, `R9`, `S4`):
     - `GET/POST/PATCH /api/admins`: chỉ `superadmin` (`403` với `admin`/`staff`/`customer`), check trùng email không phân biệt hoa/thường (`409 EMAIL_TAKEN`), luôn gán role `admin` ở server; khóa `active: false` thu hồi/chặn ngay JWT cũ đã cấp (`401`) và login (`403`), mở khóa lại login được `200`.
     - `GET/PUT /api/settings`: chỉ `superadmin` được phép (`admin`/`staff` trả `403`), validate khung giờ `weekday`/`weekend` và `reminderHoursBefore` nguyên trong `[1, 168]` (`0`/`169` → `400 VALIDATION`).
   - `server/src/jobs/` & `server/src/previews/` (`G8`, `G9`, `R4`, `R6`, `S4`, `S5`):
     - `GET /api/jobs`, `GET /api/jobs/:id`, `PATCH /api/jobs/:id`: Allowlist filter/sort (`S1`, query sai trả `400 VALIDATION`); Staff chỉ đọc/sửa job được gán (ngoài phạm vi trả `404`), khóa ghi sau khi booking hủy (`409`), giữ `GET` đọc được.
     - Quy tắc PO `03/12/2026` (`R6`): khi khoản `remaining` 70% đang `pending` trước `expiresAt` (so với `APP_NOW` nếu có, không thì `NOW()`), kéo `shoot` hoặc `makeup` khỏi `done` trả `409 CONFLICT` kèm `details.retryAt = expiresAt`; mở lại ngay khi hết hạn hoặc `failed`; sau `paid_in_full` khóa vĩnh viễn `shoot`/`makeup` (`details: null`); chặn `edit` trước khi có selection **và** cả ngay sau khi đã chọn ảnh nhưng chưa `paid_in_full` (`409`, giữ `edit` ở `todo`), mở `edit` khi `paid_in_full` cho tới trước khi có `finalLink`/`completed`.
     - Export helper `createJobsForBooking` dùng được trong transaction giữ chỗ của TV3/TV2 (`R4`): sinh đúng `2` job (`shoot`, `edit`) khi chỉ chụp, và đúng `3` job (`makeup`, `shoot`, `edit`) dù makeup đến từ gói (`includes_makeup`), extra (`ex-makeup`), hay cả hai (dùng ID `J-<code>-<kind>` ổn định, idempotent).
     - `POST /api/bookings/:code/previews`: Multer nhận 1 field `file`, tối đa `5 242 880` bytes (vượt 1 byte → `400`), kiểm tra magic bytes PNG/JPEG thật, lưu tên file UUID + đuôi theo byte dưới `UPLOAD_DIR`, dọn file/DB nếu lỗi để không sót orphan; trả `totalPhotos` chính xác theo tổng ảnh hiện có trong DB của booking; kiểm quyền shoot/edit `201`, `mai` (make-up) `403`, `staff3`/ngoài scope `404`, chưa đăng nhập `401`.
     - `GET /api/bookings/:code/previews/:photoId`: yêu cầu Bearer token (`401` nếu thiếu), ghép đúng `booking_code` + `photoId` + quyền `customer (own)`/`staff (assigned)`/`admin` (`404` cho `customer2`/`staff3`/nhầm booking), stream đúng raw bytes với `Content-Type` ảnh (`image/png` / `image/jpeg`) và `Cache-Control: private, no-store`.

4. Ghi nguyên văn prompt này thành mục tiếp theo trong `brief.md` và ghi nhật ký mới dưới `## PA#4` trong `AI-LOG.md` (ghi rõ số ca xanh/đỏ thực tế và các lỗi phát hiện khi kiểm thử).
5. Kiểm tra trên PostgreSQL 17 trống (dựng container tạm nếu cần và xóa sạch sau khi chạy):
   - `npm run seed` chạy 2 lần liên tiếp (idempotent).
   - Chạy 4 file test TV1 (`security.test.mjs`, `auth-admins-settings.test.mjs`, `uploads.test.mjs`, `jobs.test.mjs`): xác nhận `13/14` ca lõi TV1 xanh hoàn toàn; kiểm chứng unit/transaction helper `R4` sinh 2/3 jobs đầy đủ 4 tổ hợp và nêu rõ ca `R4` full HTTP trong `jobs.test.mjs` còn chờ route payment/reservation của TV2/TV3.
   - Start server từ fresh seed và chạy `node tools/contract-check.mjs --only docs/api/01-auth.md`, `08-jobs.md`, `12-admins.md`, `13-settings.md` (kèm kiểm tra thủ công binary/headers cho `GET preview`).
   - Kiểm tra `git diff -- server/test docs/api client mock` trống và `git diff --check` sạch để mình review và commit.
```

## 58. [TV1 · 05/12/2026 · Antigravity] PA#4 M4 — Xử lý 7 điểm review PR #51 của TV3 (`CHANGES_REQUESTED`)

```text
Bạn hãy sửa lại 7 điểm review trên nhé, cập nhật và sau đó commit và push lại
```

## 59. [TV1 · 05/12/2026 · Antigravity] PA#4 M4 — Sửa atomic storage key trong `seed.mjs` theo review PR #51 (`4810243265`)

```text
Nhựt vừa mới review hãy sửa lỗi đó nhé
```

## 60. [TV3 · 05/12/2026 · Codex] PA#4 M4 — Dọn file ảnh ghi dở khi seed rollback

```text
checkout qua nhánh đó rồi fix giúp Hưng luôn đi
```

```text
commit mỗi file một commit và push
```

## 61. [TV3 · 05/12/2026 · Codex] PA#4 M3 — Bổ sung test R2 cho đổi ngày và đổi gói

```text
hãy hoàn tất phần test đỏ M3 của TV3 theo AGENTS.md. Đọc contract 03-conversations và 05-bookings, rồi bổ sung hai test HTTP tên bắt đầu bằng `R2` vào `server/test/bookings.test.mjs`. Tái sử dụng fixture và helper hiện có.

1. Đổi ngày. Sau khi Linh đã chấp nhận đề xuất, gửi yêu cầu có cấu trúc chỉ đổi ngày chụp. Giữ nguyên giờ, gói và extras. Dùng ngày mới có lịch hợp lệ.
2. Đổi gói. Sau khi Linh đã chấp nhận đề xuất, gửi yêu cầu có cấu trúc chỉ đổi gói. Giữ nguyên ngày, giờ và extras. Chọn dữ liệu sao cho cả hai gói có cùng yêu cầu makeup để kiểm riêng tác động của việc đổi gói.

Trong mỗi ca, xác nhận hội thoại quay về `consulting`, `acceptedProposalId` thành `null`, đề xuất cũ thành `superseded`, và Thảo nhận `409 CONFLICT` khi tạo booking từ đề xuất cũ. Sau đó gửi đề xuất mới, cho Linh chấp nhận và kiểm Thảo tạo được booking với `201`, đúng ngày hoặc gói mới.

Giữ nguyên các assertion hiện có. Phạm vi thay đổi gồm file test và nhật ký `brief.md` / `AI-LOG.md` theo quy ước repo. Chạy `node --check`, `git diff --check` và chạy file test trên PostgreSQL 17 dùng riêng cho kiểm thử nếu có. Nếu route Express còn trả `404`, ghi rõ request dừng ở đâu và assertion nào chưa chạy được. Gửi mình diff và kết quả để review trước khi commit.
```


## 62. [TV2 · 05/12/2026 · Antigravity] PA#4 M3 — Viết bộ test HTTP đỏ cho Catalog, Gallery/Receive, Payments (VNPAY/PO 03/12) và Reminders SMTP

```text
Giờ thực hiện phần việc của t đi
```

## 63. [TV1 · 05/12/2026 · Antigravity] PA#4 M5 — Cập nhật React client dùng chung, xử lý `401`, `AuthorizedImage`, màn hình Staff & Superadmin

```text
Từ `main` hiện tại (`5ca21ed`), tách nhánh `feat/pa4-tv1-m5` và cập nhật phần React client PA#4 của TV1 trong `client/src/` (không sửa `server/src/`, `server/test/`, `docs/api/`,
    `mock/`, không sửa các trang riêng của TV2 `pages/public/`, `pages/customer/` hay TV3 `pages/admin/`, `components/chat/`, không tự ý `git add`/`commit`/`push`):

    1. Đọc `AGENTS.md`, `docs/api/{README,01-auth,08-jobs,12-admins,13-settings}.md`, `client/vite.config.js`,
    `client/src/{api/*,auth/*,constants/status.js,hooks/*,pages/SignInPage.jsx,pages/staff/*,pages/superadmin/*}` và `AI-LOG.md` mục 57–60.

    2. Cập nhật hạ tầng client dùng chung & xử lý `401` (`G2`, `S4`, `S5`):
       - `client/src/constants/status.js`: bổ sung `superseded: 'Đã bị thay thế'` vào `PROPOSAL_STATUS`, thêm helper format thời điểm `+07:00` (`formatDateTime`) để hiển thị `retryAt` rõ
       ràng cho người dùng.
       - `client/src/auth/AuthContext.jsx` & `client/src/pages/SignInPage.jsx`: khi `apiFetch` gặp `401` (trên route bảo vệ hoặc lúc tải lại phiên) thực hiện `clearSession()` và chuyển về
       `/sign-in`, truyền kèm thông báo tiếng Việt rõ ràng qua router `state` (ví dụ phiên hết hạn/đăng xuất/tài khoản bị khóa) và hiển thị banner thông báo dễ thấy ở `SignInPage` (không
       lặp thông báo khi chỉ bấm đăng nhập sai từ chính trang `/sign-in`).
       - `client/src/api/client.js` & `client/src/components/AuthorizedImage.jsx`: viết helper/component tải ảnh từ URL bảo vệ (`/api/bookings/:code/previews/:photoId`) bằng `fetch` kèm
       header `Authorization: Bearer <token>`, chuyển thành `URL.createObjectURL(blob)` khi thành công, xử lý `401` thống nhất với `apiFetch`, và `URL.revokeObjectURL` sạch trong cleanup
       khi đổi ảnh hoặc unmount (để TV2 tái sử dụng được ở G8/G9).

    3. Cập nhật màn hình Staff & Superadmin (`G8`, `G11`, `R6`, PO `03/12/2026`):
       - `client/src/pages/staff/StaffJobDetailPage.jsx`:
         - Thay `<img src={photo.url}>` bằng `AuthorizedImage` để xem được ảnh xem trước có xác thực (`S4`/`S5`).
         - Khi `PATCH /api/jobs/:id` trả `409 CONFLICT` có `err.details?.retryAt`, hiển thị rõ lý do từ server kèm thời điểm mở khóa `retryAt` (định dạng `+07:00` dễ đọc) ngay tại form
         trạng thái công việc; đồng thời đồng bộ lại `booking` để giao diện không lệch trạng thái.
       - Rà lại `StaffJobsPage.jsx`, `SuperadminAdminsPage.jsx`, `SuperadminSettingsPage.jsx` đảm bảo chỉ gọi đường dẫn `/api/...` tương đối, khớp toàn bộ field PA#4 (`active`,
       `weekday`/`weekend`, `reminderHoursBefore` `1..168`), responsive sạch ở `360px` / `768px` / `1280px`.

    4. Ghi nguyên văn prompt này thành mục tiếp theo trong `brief.md` và ghi nhật ký mới dưới `## PA#4` trong `AI-LOG.md`.

    5. Kiểm tra thực tế trước khi báo cáo:
       - Chạy `cd client && npm ci && npm run build` thành công (0 lỗi build/Vite, vẫn giữ `client/dist/` ignored trong Git).
       - Khởi động PostgreSQL 17 tạm (nhớ xóa sau khi chạy) + `cd server && npm run seed` + `npm start` (port `3001`), chạy `cd client && npx vite preview --port 4173`, kiểm tra luồng thực
       tế qua proxy `4173` → `/api`: `G2` đăng nhập, đổi `JWT_SECRET` hoặc khóa Admin bị `401` đẩy về `/sign-in` có thông báo; `G8` Staff đăng nhập `tuan`/`staff3`, cập nhật job, thử `409`
       + `retryAt`, upload PNG/JPEG thật và tải lại ảnh preview qua Blob/auth; `G11` `superadmin` tạo/khóa/mở Admin và lưu `settings` (kiểm tra persistence sau restart Express không seed).
       - Kiểm tra `git diff -- server/ docs/api/ mock/` trống, `git diff --check` sạch, không có URL `http://localhost:3001` hard-code trong `client/src/` để mình review và commit., sau đó review PR của Nhựt nhé
```

## 64. [TV1 · 06/12/2026 · Codex] PA#4 M5 — Tiếp nhận bàn giao và xử lý review PR #54

```text
Tiếp nhận bàn giao dự án GradStudio PA#4 cho thành viên TV1 (`Lê Quốc Hưng - 24120184`) tại thư mục repo `/home/hungj2020/Documents/User/hc tap/hk1-3/Web/PA4/GradStudio`.

    ## 1. Bối cảnh hiện tại & trạng thái Git/GitHub (đến 06/12/2026)
    - Quy tắc bắt buộc trong `AGENTS.md`: không sửa file thuộc phạm vi sở hữu của TV2/TV3 khi chưa được yêu cầu; không tự ý chạy `git add`, `git commit`, `git push` nếu mình chưa
    ra lệnh.
    - Các PR đã merge vào `origin/main`:
      - PR #51 (`feat/pa4-tv1-m4` → `main`): đã xong toàn bộ server Express + PostgreSQL 17 phần TV1 (`auth`, `admins`, `settings`, `jobs`, `previews`, `seed`).
      - PR #52 (`test/pa4-tv3-m3` → `main` tại `5b790ae`): test đỏ `R2` của TV3 (giữ mục `61` trong `brief.md` & `AI-LOG.md`).
      - PR #53 (`test/pa4-tv2-m3` → `main` tại `7a95004`): bộ test đỏ M3 của TV2 (giữ mục `62` trong `brief.md` & `AI-LOG.md`).
    - Nhánh cục bộ hiện tại: đang checkout ở `feat/pa4-tv1-m5` (`30fbf13`, trùng với `origin/feat/pa4-tv1-m5`, nền cũ `5b790ae`), working tree sạch, gồm 3 commit:
      - `f9f9682`: `docs(brief)` (mục `62` — đang đụng với mục `62` của PR #53 trên `origin/main`)
      - `59ab52e`: `feat(client)` — đã hoàn thiện & kiểm thử trình duyệt thật cho phần React client M5 của TV1:
        - `client/src/constants/status.js`: thêm `PROPOSAL_STATUS.superseded` và `formatDateTime` (`+07:00`).
        - `client/src/api/client.js` & `client/src/components/AuthorizedImage.jsx`: thêm `fetchAuthorizedBlob` (gửi `Authorization: Bearer <token>`, xử lý `401` thống nhất
        `apiFetch`) và `AuthorizedImage` (`URL.createObjectURL` + `URL.revokeObjectURL` khi đổi ảnh/unmount).
        - `client/src/auth/AuthContext.jsx`, `RequireRole.jsx`, `pages/SignInPage.jsx`: xử lý `401` trên route bảo vệ & khi reload `fetchMe()` -> `clearSession()` + chuyển
        `/sign-in` kèm `state.authNotice` tiếng Việt (không lặp cảnh báo khi nhập sai mật khẩu tại `/sign-in`); có cờ `signingOut` để bấm "Đăng xuất" không rò `state.from`.
        - `client/src/pages/staff/StaffJobDetailPage.jsx`, `pages/superadmin/SuperadminAdminsPage.jsx`, `styles/{foundation,staff-jobs,superadmin}.css`: thay `<img
        src={photo.url}>` bằng `AuthorizedImage`; bắt `409 CONFLICT` có `details.retryAt` hiện thời điểm `(+07:00)` + `reloadBooking()`/`reloadJob()`; chuẩn hóa `createdAt` Admin
        sang `+07:00`; giữ responsive sạch ở `360px`/`768px`/`1280px`.
      - `30fbf13`: `docs(ai-log)` (mục `62`)
    - Trạng thái **PR #54** (`feat/pa4-tv1-m5` → `main`): đang `OPEN`, CI `verify` xanh, nhưng đang `CONFLICTING` với `origin/main` (`7a95004`) và bị TV2 (`kikimeomeo`) đánh
    `CHANGES_REQUESTED` với **2 yêu cầu sửa**:
      1. **Conflict `brief.md` & `AI-LOG.md`:** sync/rebase `feat/pa4-tv1-m5` lên `origin/main` (`7a95004`) và dời nhật ký của PR #54 từ mục `62` → **`63`** (cập nhật đúng link
      `brief.md#L...`).
      2. **`client/src/auth/AuthContext.jsx` (dòng 15, `CUSTOMER_PREFIXES`):** thêm `'/thanh-toan'` vào mảng `CUSTOMER_PREFIXES` (cạnh `'/payments'`, `'/test-gateway'`) để nếu
      khách bị `401` khi VNPAY Sandbox trả về `/thanh-toan/ket-qua?vnp_TxnRef=...`, sau khi đăng nhập lại sẽ quay đúng về `/thanh-toan/ket-qua` kèm query để xác nhận thanh toán
      thay vì đẩy về `/my-bookings`.

    ## 2. Việc cần làm tiếp ngay trong phiên này
    1. Đọc lại `AGENTS.md`, `client/src/auth/AuthContext.jsx` (đặc biệt dòng 1–60), `gh pr view 54 --json reviews,comments` và kiểm `git status -sb` / `git fetch origin`.
    2. Đồng bộ `main` lên `origin/main` (`7a95004`) và rebase `feat/pa4-tv1-m5` lên `origin/main` (`7a95004`):
       - Giải quyết conflict ở `brief.md` và `AI-LOG.md`: giữ nguyên mục `62` của TV2 (PR #53), đổi mục M5 của TV1 thành **`63`** (và cập nhật `[brief.md, mục 63](brief.md#L...)`).
       Ghi nhận thêm prompt cập nhật review PR #54 này thành mục `64` trong `brief.md`/`AI-LOG.md` nếu mình yêu cầu sửa code ở bước sau (hỏi/xác nhận rõ trước khi commit hay
       force-push).
    3. Bổ sung `'/thanh-toan'` vào `CUSTOMER_PREFIXES` trong `client/src/auth/AuthContext.jsx` (và kiểm tra `canRoleAccessPath('customer', '/thanh-toan/ket-qua') === true`).
    4. Chạy kiểm chứng thực tế trước khi đẩy lại PR #54:
       - `cd client && npm ci && npm run build` (0 lỗi, `client/dist/` vẫn ignored).
       - Kiểm tra nhanh luồng return URL `/thanh-toan/ket-qua?vnp_TxnRef=TEST123` khi token bị `401` rồi đăng nhập lại `linh` quay đúng `/thanh-toan/ket-qua?vnp_TxnRef=TEST123`
       (qua `vite preview --port 4173` + Express `:3001` + PG17 tạm nếu cần, nhớ dọn container Docker tạm sau khi chạy).
       - Kiểm tra `git diff origin/main -- server/ docs/api/ mock/ client/src/pages/public/ client/src/pages/customer/ client/src/pages/admin/ client/src/components/chat/` trống và
       `git diff --check` sạch.
    5. Chỉ sau khi mình rà và đồng ý mới commit/amend và `git push --force-with-lease origin feat/pa4-tv1-m5` để cập nhật PR #54.

    ## 3. Việc tiếp theo sau khi PR #54 merge
    - Khi TV2 và TV3 merge xong phần Express M4 (`catalog`, `payments`, `reminders`, `gallery`, `conversations`, `availability`, `bookings`), chạy lại toàn bộ `server/test/` trên
    PostgreSQL 17 (đặc biệt 3 ca trong `jobs.test.mjs` trước đây dừng ở `404` tại route TV2/TV3), chạy `contract-check` đầy đủ cho `08-jobs.md` (lưu ý nhóm đã ghi nhận 2 ví dụ
    `edit` job `room: null` ở `08-jobs.md:78,118`), và kiểm E2E `StaffJobDetailPage` không cần route-mock `GET /api/bookings/:code` hay `/photos`.
```

Prompt tiếp theo yêu cầu thực hiện và cho phép commit/push:

```text
Từ ngữ cảnh bàn giao vừa nhận, hãy thực hiện đúng 2 điểm review của TV2 trên PR #54 (không tự ý `git add`/`commit`/`push`, giữ nguyên các file của `server/`, `docs/api/`,
    `mock/`, `pages/{public,customer,admin}/`, `components/chat/`):

    1. Đọc `AGENTS.md`, `client/src/auth/AuthContext.jsx` (dòng 1–60), `client/src/routes/customer.jsx`, và `gh pr view 54 --json reviews,comments`.
    2. Đồng bộ `main` cục bộ lên `origin/main` (`7a95004` — sau PR #53) và rebase `feat/pa4-tv1-m5` lên `origin/main` (`7a95004`):
       - Ở `brief.md` và `AI-LOG.md`: giữ nguyên mục `62` của TV2 (PR #53), đổi mục M5 của TV1 từ `62` → `63` (cập nhật đúng link `brief.md#L...`).
       - Ghi thêm mục `64` trong `brief.md` (nguyên văn prompt này) và nhật ký mục `64` trong `AI-LOG.md` sau khi hoàn tất kiểm tra.
    3. Trong `client/src/auth/AuthContext.jsx`, bổ sung `'/thanh-toan'` vào `CUSTOMER_PREFIXES` (cùng dòng với `'/payments'`, `'/test-gateway'`).
    4. Kiểm chứng thực tế sau chỉnh sửa cuối cùng:
       - Chạy `cd client && npm ci && npm run build` thành công (0 lỗi).
       - Chạy kiểm thử trình duyệt (Express `:3001` + PG17 tạm nếu cần, nhớ dọn container sau khi chạy + `npx vite preview --port 4173`) cho luồng: đang ở
       `/thanh-toan/ket-qua?vnp_TxnRef=TEST123` với token không hợp lệ/hết hạn (`401`) → bị đẩy về `/sign-in` kèm banner thông báo → đăng nhập lại bằng `linh@gradstudio.test` quay
       đúng về `/thanh-toan/ket-qua?vnp_TxnRef=TEST123` (kiểm tra `canRoleAccessPath('customer', '/thanh-toan/ket-qua') === true`), kèm kiểm `git diff --check` sạch và diff ngoài
       phạm vi trống.
    5. Báo cáo rõ ràng `git log -n 6 --oneline`, `git diff origin/main --stat`, kết quả build/test thực tế, và đề xuất lệnh commit + `git push --force-with-lease` để mình review
    trước khi đẩy lại PR #54. , đồng thời bạn hãy rà review của Kiệt ở PR của tôi và tiến hành chỉnh sửa lại commit và push lên luôn nhé

Trên nhánh `feat/pa4-tv1-m5` hiện tại (đang ở `c96d1f4`, không sửa bất kỳ file nào trong `client/src/`, `server/`, `docs/api/`, `mock/`), hãy hoàn thiện 2 vết nhỏ về log/vệ
    sinh rồi báo Kiệt duyệt lại PR #54:

    1. Sửa `brief.md` và `AI-LOG.md`:
       - Trong `brief.md` dòng 435 (mục 64): sửa `iếp nhận bàn giao` → `Tiếp nhận bàn giao`.
       - Trong `AI-LOG.md` dòng 1652 (mục 63): cập nhật dòng `- **Commits:**` theo đúng nền và hash thực tế sau rebase (`7a95004`): `94a927b` (`brief.md`), `7120751` (11 file
       `client/src/`), `d01804a` (`AI-LOG.md` mục 63).
       - Cập nhật mục `64` trong `brief.md` (nối thêm nguyên văn prompt này vào cuối block của mục 64) và bổ sung ngắn gọn vào `- **Changed:**` / `- **Checked:**` / `-
       **Commits:**` ở mục `64` trong `AI-LOG.md` (không sửa nội dung `origin/main` từ mục `62` trở về trước).

    2. Dọn sạch & kiểm tra lại sau chỉnh sửa cuối cùng:
       - Xóa các file kiểm tạm `/tmp/gradstudio-pr54-*` (nếu còn) và đảm bảo không còn container PostgreSQL tạm nào đang chạy.
       - Chạy `git diff origin/main -- server/ docs/api/ mock/ client/src/pages/public/ client/src/pages/customer/ client/src/pages/admin/ client/src/components/chat/` (phải
       trống), `git diff --check` (sạch), và `cd client && npm run build` (0 lỗi, `client/dist/` vẫn ignored).

    3. Commit, push và phản hồi trên PR #54:
       - Stage riêng `brief.md` và `AI-LOG.md`, tạo commit mới (ví dụ `docs(log): fix typo and update rebased SHAs for PR #54`) rồi `git push origin feat/pa4-tv1-m5` (push thường,
       không cần force vì chỉ thêm commit mới trên `c96d1f4`).
       - Chờ check CI `verify` trên PR #54 hoàn tất xanh (`gh pr view 54 --json statusCheckRollup,mergeStateStatus`), sau đó đăng comment trên PR #54 (`gh pr comment 54`) tag
       `@kikimeomeo`:
         - Báo đã xử lý xong đủ 2 điểm review: rebase lên `origin/main` (`7a95004`) dời nhật ký sang mục `63`/`64` và bổ sung `'/thanh-toan'` vào `CUSTOMER_PREFIXES` (`c96d1f4`).
         - Tóm tắt ngắn kết quả kiểm tra (`npm ci && npm run build` PASS, Chrome + Express + PG17 xác nhận `401` giữ đúng `/thanh-toan/ket-qua?vnp_TxnRef=TEST123` sau khi `linh`
         đăng nhập lại, hiện chưa gắn route thanh toán của TV2 nên hiển thị `Không tìm thấy trang` là đúng hiện trạng `main`), trạng thái PR `CLEAN`/`MERGEABLE`, CI xanh, và nhờ
         Kiệt duyệt merge.
```

## 65. [TV1 · 07/12/2026 · Codex] PA#4 M5 — Sửa khôi phục phiên/lazy preview PR #54 và review lại PR #55

```text
Trên nhánh `feat/pa4-tv1-m5` hiện tại (`24b7c9e`), hãy xử lý 2 góp ý kỹ thuật của `@lecongminhnhut` trên PR #54 (không sửa `server/`, `docs/api/`, `mock/`, không sửa trang
    riêng TV2/TV3, không tự ý `git add`/`commit`/`push`):

    1. Đọc `AGENTS.md`, `client/src/auth/AuthContext.jsx`, `client/src/components/AuthorizedImage.jsx`, `client/src/pages/staff/StaffJobDetailPage.jsx`, `brief.md` (15 dòng cuối)
    và `AI-LOG.md` (25 dòng cuối).

    2. `client/src/auth/AuthContext.jsx`:
       - Lưu `navigate` vào `navigateRef` (`const navigateRef = useRef(navigate); navigateRef.current = navigate;`) và dùng `navigateRef.current` trong `handleUnauthorized` (và
       `signOut` nếu cần) để `handleUnauthorized` không phụ thuộc vào `navigate`.
       - Đảm bảo `useEffect` khôi phục phiên (`fetchMe()`) chỉ chạy lại khi mount (hoặc dependency ổn định), không gọi lại `GET /api/auth/me` khi điều hướng qua lại giữa các trang
       với cùng một token.

    3. `client/src/components/AuthorizedImage.jsx`:
       - Khi `loading === 'lazy'` và `src` bắt đầu bằng `/api/`: dùng `IntersectionObserver` (ví dụ `rootMargin: '200px'`) để chỉ kích hoạt `fetchAuthorizedBlob(src, { signal })`
       khi phần tử ảnh vào gần vùng nhìn thấy (nếu môi trường không có `IntersectionObserver` thì tải ngay như bình thường).
       - Trước khi kích hoạt fetch, giữ placeholder trạng thái chờ đúng tỷ lệ khung hình (tránh nhảy layout), ngắt observer ngay khi đã bắt đầu tải hoặc trong cleanup, và vẫn bảo
       đảm hủy `AbortController` + `URL.revokeObjectURL` sạch khi đổi `src` hoặc unmount.

    4. Kiểm chứng thực tế sau chỉnh sửa cuối cùng:
       - Chạy `cd client && npm ci && npm run build` (0 lỗi, `client/dist/` vẫn ignored).
       - Khởi động Express `:3001` (PG 17 tạm, nhớ dọn sau khi xong) + `npx vite preview --port 4173` và chạy kiểm thử Chrome headless thực tế xác nhận:
         - (a) Sau khi đăng nhập `tuan` và chuyển trang qua lại (`/staff/jobs` → `/staff/jobs/J-GS-1022-shoot` → `/staff/jobs`), số request `GET /api/auth/me` chỉ gọi đúng 1 lần
         lúc khởi tạo/F5, không lặp lại theo mỗi lần chuyển route.
         - (b) Với danh sách nhiều `<AuthorizedImage loading="lazy" />` (ví dụ dựng trang/lưới có ảnh nằm dưới viewport — hoặc kiểm với danh sách 36 ảnh qua route-stub `GET
         /api/bookings/GS-1022/photos` trong Playwright trỏ tới endpoint preview thật `/api/bookings/GS-1022/previews/...`), khi mới mở trang chỉ các ảnh trong/gần viewport mới gửi
         request `GET /previews/...`; khi cuộn xuống mới tải tiếp ảnh phía dưới, ảnh ngoài viewport chưa cuộn tới chưa bắn request, và rời trang vẫn gọi `URL.revokeObjectURL`.
         - (c) Chạy lại nhanh kiểm tra `401` giữ `/thanh-toan/ket-qua?vnp_TxnRef=TEST123`, `git diff --check` sạch, diff ngoài phạm vi trống.

    5. Ghi nguyên văn prompt này thành mục `65` trong `brief.md` và cập nhật nhật ký mục `65` dưới `## PA#4` trong `AI-LOG.md` (báo cáo diff + kết quả kiểm thử để mình review trước
    khi commit/push và phản hồi `@lecongminhnhut` + `@kikimeomeo` trên PR #54).
Đóng vai reviewer kỹ thuật TV1 (`LqHung06`), giữ nguyên nhánh `feat/pa4-tv1-m5` hiện tại và kiểm tra lại commit mới `c4803a5` trên PR #55 (`feat/pa4-tv2-m4`) trong một `git
    worktree` tách riêng + PostgreSQL 17 tạm (dọn sạch worktree và container sau khi xong, không tự Approve/Comment lên GitHub):

    1. Đối chiếu diff `4ea0cb1..c4803a5` (`reminders/dispatch.mjs`, `reminders/service.mjs`, `payments/service.mjs`, `payments/vnpay.mjs`) với 4 blocker trước đó và 2 góp ý của
    Nhựt:
       - Claim mồ côi khi worker chết giữa chừng (`dispatch.mjs`): kiểm tra cách phục hồi/đối soát claim quá hạn có nguy cơ gửi trùng hay kẹt vô hạn không.
       - Đổi lịch trong lúc reminder đang in-flight (`reminders/service.mjs`): `claiming_at IS NULL` đã được lọc chưa và lịch mới có tạo được reminder `queued` riêng không.
       - Hủy booking/reminder giữa lúc đang gửi theo lô (`dispatch.mjs`): đã kiểm lại trạng thái hủy sát lúc gửi/đóng giao dịch chưa.
       - `reservationFailure.clashes` (`payments/service.mjs`): đã trả đủ `{ itemIndex, resource: { id, name, type }, busyFrom, busyTo, reason }` khớp `docs/api/README.md` và
       `PaymentResultPage.jsx:239-240` chưa.
       - Mốc `expiresAt` truncate theo giây và `now` lấy ở đầu `confirmVnpayPayment`.
    2. Chạy toàn bộ test TV1 + TV2 trên PostgreSQL 17 tạm (21 ca) và tái chạy các probe crash/đổi lịch/hủy/tranh phòng trên `c4803a5`.
    3. Trả về báo cáo rà soát để mình quyết định Approve hay góp ý thêm trên PR #55.

Mình đã rà soát và chốt cả 2 phần. Hãy thực hiện tiếp các bước Git & GitHub dưới đây (không sửa thêm mã nguồn `client/src/`, `server/`, `docs/api/`, `mock/`):

    1. Commit & push nhánh `feat/pa4-tv1-m5` (PR #54):
       - Tách 3 commit sạch theo quy ước repo (chỉnh lại dòng `- **Commits:**` ở mục 65 trong `AI-LOG.md` ghi đúng 2 SHA của `brief.md` và `client/src/` vừa tạo rồi mới commit
       `AI-LOG.md` ở commit cuối):
         1) `brief.md` (`docs(brief): record PR #54 review fixes and PR #55 re-review prompt (entry 65)`)
         2) `client/src/auth/AuthContext.jsx`, `client/src/components/AuthorizedImage.jsx`, `client/src/styles/foundation.css` (`perf(client): avoid redundant auth/me calls and
         lazy-load AuthorizedImage`)
         3) `AI-LOG.md` (`docs(ai-log): record PR #54 improvements and PR #55 re-review (entry 65)`)
       - Kiểm tra `git diff --check` và `git status -sb` sạch, rồi `git push origin feat/pa4-tv1-m5`.
       - Chờ check CI `verify` trên PR #54 chạy xong xanh (`gh pr view 54 --json statusCheckRollup,mergeStateStatus`).

    2. Phản hồi trên PR #54 (`gh pr comment 54`):
       - Tag `@lecongminhnhut` và `@kikimeomeo` báo đã xử lý xong cả 2 góp ý tối ưu tại commit mới nhất:
         - `AuthContext.jsx`: dùng `navigateRef` giữ `handleUnauthorized` và `useEffect` khôi phục phiên ổn định (`GET /api/auth/me` chỉ gọi đúng 1 lần khi tải lại trang, không gọi
         lặp khi chuyển route).
         - `AuthorizedImage.jsx` + `foundation.css`: dùng `IntersectionObserver` (`rootMargin: '200px'`) khi `loading="lazy"`, placeholder cố định tỷ lệ `4/3`, kiểm thử lưới 36 ảnh
         xác nhận `0 → 25 → 36` request theo cuộn và revoke `36/36` Blob URL khi rời trang.
       - Nhờ `@kikimeomeo` duyệt lại (approve) và merge PR #54 để tránh phải dời lại số mục `63`/`64`/`65`.

    3. Đăng review `APPROVE` trên PR #55 (`gh pr review 55 --approve`) tại commit `c4803a5` gửi `@kikimeomeo`:
       - Xác nhận cả 4 blocker (`dispatch.mjs` crash recovery/advisory lock & re-check hủy, `reminders/service.mjs` `AND claiming_at IS NULL`, `payments/service.mjs` `Clash` chuẩn)
       và 2 điểm thời gian của `@lecongminhnhut` đều đã sửa đạt (24/24 syntax, 19/21 test — 2 ca `jobs.test.mjs` vẫn dừng ở route TV3 chưa gắn, 8/8 probe PG17 PASS).
       - Nhắc nhẹ 2 điểm thủ tục trước khi bấm nút Merge PR #55:
         - Chốt thứ tự merge với PR #54 (nếu PR #54 merge trước thì PR #55 cần rebase lên `main` và đổi số mục `63`/`64` sang `66`/`67`, đồng thời sửa anchor `brief.md#L432` → đúng
         dòng heading mục 64).
         - Giữ ghi nhận thống nhất gọi `confirmBookingReservation` dùng chung với TV3 khi tích hợp M4.

    4. Xóa các file kết quả tạm `/tmp/gs-dec07-*` (nếu còn), chạy `gh pr view 54 --json statusCheckRollup,reviewDecision` và `gh pr view 55 --json reviewDecision,reviews` xác nhận
    rồi báo lại mình
```


## 66. [TV2 · 07/12/2026 · Antigravity] PA#4 M5 — Sửa 2 lỗi P2 trên PR #54 (giữ form khi reload 409 & chặn 401 từ token cũ xóa phiên mới)

```text
sửa luôn đi
```

## 67. [TV2 · 06/12/2026 · Antigravity] PA#4 M4 — Triển khai Backend TV2 (Catalog, Gallery/Receive, Payments/VNPAY, Reminders/SMTP)

```text
Tôi là TV2 (Đặng Hoàng Tuấn Kiệt - 24120354). Hãy triển khai trọn vẹn phần Backend M4 của TV2 trên nhánh mới `feat/pa4-tv2-m4` (tách từ `origin/main` mới nhất) để làm xanh toàn bộ bộ test HTTP đỏ M3 của TV2 (`server/test/catalog.test.mjs`, `workflow.test.mjs`, `gateway.test.mjs`, `reminders.test.mjs`) và khớp với các ca giao nhau của TV1 (`jobs.test.mjs`) và TV3 (`reservation.test.mjs`).

Bám sát `AGENTS.md`, `ke-hoach-PA4/TV2-khach-hang-thanh-toan-nhac-lich.md`, `server/db/schema.sql`, `server/src/seed.mjs` và 5 file contract đã chốt (`docs/api/02-catalog.md`, `06-payments.md`, `07-reminders.md`, `09-gallery.md`, `11-receive.md`).

Phạm vi và ràng buộc bắt buộc:
1. Chỉ thêm/sửa các module thuộc TV2: `server/src/catalog/`, `server/src/gallery/`, `server/src/payments/`, `server/src/reminders/` (gồm hoàn thiện `dispatch.mjs`), gắn router TV2 vào `server/src/app.mjs`, và ghi nhật ký vào `brief.md` + `AI-LOG.md`.
2. Tuyệt đối KHÔNG sửa `server/test/`, `docs/api/`, `server/src/seed.mjs`, `server/db/schema.sql`, `client/`, `mock/`, hay module của TV1/TV3. Nếu phát hiện mâu thuẫn giữa test và contract thì dừng lại báo rõ nguyên nhân trước khi sửa.
3. Mọi câu truy vấn SQL phải tham số hóa hoàn toàn (`$1`, `$2`...); tuyệt đối không hardcode bí mật hay fallback secret, không ghi `.env`/`marking.env` vào Git.
4. Không tự ý `git add`, `git commit`, `git push`; sau khi xong trả diff, kết quả kiểm tra và lệnh commit theo từng module để tôi duyệt.

Yêu cầu chi tiết 4 module cần triển khai:
1. `server/src/catalog/`:
   - `GET /api/services`, `GET /api/packages` (lọc `serviceId` hợp lệ, sai định dạng/không tồn tại/SQLi trả `400 VALIDATION` ở `fields.serviceId`), `GET /api/packages/:id` (`200` kèm `service: {id, name}`, thiếu trả `404`), `GET /api/extras` (miễn phí, không có trường `price`), `GET /api/portfolio`, `GET /api/reviews`.
2. `server/src/gallery/`:
   - `GET /api/bookings/:code/photos` (`customer (own)`, `admin`, `staff (assigned)`, `Photo.url = /api/bookings/:code/previews/:photoId`, ngoài quyền trả `404`).
   - `PUT /api/bookings/:code/selection` (`customer (own)`, chỉ chấp nhận `1..edited_photos` ID duy nhất thuộc booking đó; rỗng/trùng/vượt hạn/ảnh booking khác trả `400 VALIDATION` ở `fields.photoIds` mà không làm đổi danh sách đã lưu; booking khác `booked` hoặc đã `paid_in_full` trả `409 CONFLICT`).
   - `POST /api/bookings/:code/receive` (`customer (own)`, yêu cầu `paid_in_full` và có `finalLink`; trong cùng transaction cập nhật `booking.status = 'completed'` và `conversation.status = 'done'`; bấm lặp hoặc thiếu điều kiện trả `409 CONFLICT`, booking người khác `404`).
3. `server/src/payments/`:
   - `POST /api/bookings/:code/payments`: luôn tính `amount` từ snapshot booking (bỏ qua `amount`/`status` client gửi), kiểm `kind` (`deposit`/`remaining`, sai `400`), ownership (`404`), điều kiện mở cọc/70% (`409` nếu chưa lưu chọn ảnh hoặc `shoot`/`makeup` bắt buộc chưa `done`), đóng các lượt `pending` quá hạn/cũ cùng `(booking_code, kind)`, cấp ID `PAY-1`, `PAY-2`… (không đụng `PAY-1017-*`), ký `redirectUrl` VNPAY Sandbox (`vnp_OrderInfo` ASCII không dấu ngoặc, `vnp_ExpireDate` khớp `expires_at` theo `+07:00`).
   - `GET /api/payments/:id`: `customer (own)` luôn nhận `lateCapture: null`; `admin` nhận đầy đủ `lateCapture` từ `late_payment_receipts` nếu có.
   - `POST /api/payments/confirm`: đúng thứ tự kiểm tra (`schema + vnp_TmnCode + vnp_SecureHash` HMAC-SHA512 timing-safe → `400`; tra `vnp_TxnRef` & kiểm owner → `404`; so `Number(vnp_Amount) === payment.amount * 100` → `400`). Trong transaction khóa `booking → payment` (`FOR UPDATE`): idempotent replay; mã hủy/thất bại (`!= '00'`) → `failed`; xét hết hạn (`getServerNow(config) >= expires_at`) TRƯỚC → ghi `late_payment_receipts` nhãn `"Nhận sau hạn"` (`received_after_expiry`, unique theo `gateway_tx_id`); trước hạn mà booking đã hủy → `"Nhận sau khi hủy"` (`received_after_cancel`); trước hạn mà lượt bị thay thế hoặc khoản đã quyết toán → `"Thực thu lượt cũ đã bị thay thế"` (`received_for_superseded_attempt`) và giữ nguyên booking/jobs/reminders/selection; cọc đúng hạn → kiểm trùng tài nguyên nửa mở `[start, end)` dưới khóa, trống thì chuyển `booked`/`deposit_paid`, tạo `resource_reservations`, gọi `createJobsForBooking` của TV1 và tạo 1 nhắc `queued`, trùng thì giữ `awaiting_deposit`/`deposit_paid` + `reservationFailure` và 0 jobs/nhắc; 70% đúng hạn → `succeeded` + `paid_in_full` + khóa `selection_locked_at`. Đảm bảo `POST /api/test-gateway/:paymentId` trả `404`.
4. `server/src/reminders/`:
   - `GET /api/reminders`: chỉ đọc (`customer` only, `401`/`403`), ẩn bản ghi `cancelled_at IS NOT NULL`.
   - Export helper tạo nhắc `enqueueReminderForBooking(client, bookingCode)` tính từ mốc sớm nhất (`makeup` nếu có, không thì `shoot`) trừ `settings.reminder_hours_before` theo UTC+7, nội dung nêu mã booking, ngày, mốc giờ và địa điểm phòng chụp.
   - Hoàn thiện `server/src/reminders/dispatch.mjs`: nhận việc nguyên tử qua `claiming_at` trong PostgreSQL để chạy lặp/đồng thời không gửi trùng, gửi email qua `nodemailer` theo `SMTP_HOST`/`SMTP_PORT`/`SMTP_USER`/`SMTP_PASS`/`MAIL_FROM` kèm địa điểm phòng chụp, bỏ qua nhắc đã hủy, cập nhật `sent`/`sent_at` hoặc `failed`/`last_error` và thoát sạch.

Kiểm tra bắt buộc cuối lượt:
- Chạy `node --check` toàn bộ file `.mjs` trong `server/src/`.
- Kiểm tra `git diff -- server/test docs/api server/src/seed.mjs client mock` phải trống và `git diff --check` sạch, 0 secret.
- Chạy `node tools/contract-check.mjs --validate-only --base http://127.0.0.1:1` và chạy `npm test` (nếu môi trường có PostgreSQL 17; nếu chưa có thì chạy kiểm tra unit/logic thuần cho ký VNPAY, ánh xạ trạng thái đối soát, tính mốc nhắc và ghi trung thực tình trạng chạy DB).
- Ghi nguyên văn prompt này vào `brief.md` và cập nhật `Changed` / `Rejected` / `Checked` vào `AI-LOG.md`.
```


## 68. [TV2 · 06/12/2026 · Antigravity] PA#4 M4 — Xử lý 6 điểm review PR #55 từ TV1 (`LqHung06`) và TV3 (`lecongminhnhut`)

```text
sửa sạch đi, chạy test kĩ vào tránh lỗi vớ vẩn, bao quát mọi trường hợp có thể
```
## 69. [TV1 · 07/12/2026 · Codex] PA#4 M4 — Ghi mốc nhận confirm trước authGuard theo review PR #55

```text
Hãy giải quyết nhận xét `CHANGES_REQUESTED` mới nhất của `@lecongminhnhut` trên PR #55 (`feat/pa4-tv2-m4` tại `c4803a5`, comment `#discussion_r4820316338`), làm việc trong
    worktree riêng hoặc trực tiếp trên nhánh `feat/pa4-tv2-m4` (không đụng nhánh `feat/pa4-tv1-m5`, không sửa `server/test/`, `docs/api/`, `client/`, `mock/` hay module TV1/TV3,
    không tự ý commit/push nếu chưa được xác nhận):

    1. Đọc `AGENTS.md`, `server/src/config.mjs`, `server/src/auth/middleware.mjs`, `server/src/payments/routes.mjs`, `server/src/payments/service.mjs`, và `gh pr view 55 --json
    reviews,comments` cùng `gh api repos/LqHung06/GradStudio/pulls/55/comments`.

    2. Xử lý đúng điểm review ở `server/src/payments/routes.mjs:53–65` và `server/src/payments/service.mjs`:
       - Trong `createPaymentsRouter(pool, config)` (`server/src/payments/routes.mjs`), gắn một middleware gọn chạy **ngay trước `authGuard`** trên route `POST /confirm` để ghi lại
       `req.confirmReceivedAt = getServerNow(config)` (nhập `getServerNow` từ `../config.mjs`, tuyệt đối không đọc `process.env` trực tiếp).
       - Truyền `receivedAt: req.confirmReceivedAt` vào `confirmVnpayPayment(pool, config, { params: payload.params, customerId: req.auth.id, receivedAt: req.confirmReceivedAt })`.
       - Trong `confirmVnpayPayment` (`server/src/payments/service.mjs`), nhận thêm tham số tùy chọn `receivedAt` (fallback `receivedAt ?? getServerNow(config)` để tương thích mọi
       lệnh gọi service trực tiếp) và dùng mốc `now` đó để xét hết hạn (`now >= expiresAt`) sau khi đã xác minh xong schema, `vnp_TmnCode`, HMAC-SHA512, ownership và `vnp_Amount`.

    3. Kiểm chứng thực tế sau chỉnh sửa cuối cùng trên PostgreSQL 17 tạm (dọn container sau khi chạy):
       - Chạy `node --check` qua toàn bộ `.mjs` trong `server/src/`.
       - Chạy lại bộ test TV1 + TV2 (`node --test test/catalog.test.mjs test/workflow.test.mjs test/gateway.test.mjs test/reminders.test.mjs test/security.test.mjs
       test/auth-admins-settings.test.mjs test/uploads.test.mjs test/jobs.test.mjs`).
       - Bổ sung probe kiểm chứng trực tiếp tình huống review nêu: gửi `POST /api/payments/confirm` lúc `getServerNow` trước `expiresAt` (ví dụ `14:14:59.900`), cho truy vấn
       `sessions` trong `authGuard` / DB trễ qua mốc `14:15:00` rồi mới vào `confirmVnpayPayment`, xác nhận giao dịch vẫn được chốt đúng hạn (`succeeded`, không bị gán nhầm `Nhận
       sau hạn`); đồng thời kiểm ca đến thực sự lúc `>= 14:15:00` vẫn trả `failed` / `Nhận sau hạn`.
       - Kiểm `git diff --check` sạch, diff ngoài phạm vi (`server/test/`, `docs/api/`, `client/`, `mock/`) trống.

    4. Cập nhật mục mới tiếp theo trong `brief.md` (nguyên văn prompt này) và nhật ký trong `AI-LOG.md` (lưu ý nếu PR #54 merge trước thì chỉnh luôn số mục và anchor
    `brief.md#L...` đang lệch dòng ở PR #55 trước khi push), rồi trả diff và kết quả để review trước khi commit/push và báo lại `@lecongminhnhut` trên PR #55.

Kiệt đã đồng ý để mình cập nhật giúp nhánh `feat/pa4-tv2-m4` (PR #55). Từ worktree `/tmp/gradstudio-pr55-fix` hiện tại:

    1. Kiểm tra lại `git fetch origin` và trạng thái PR #54 (`gh pr view 54 --json state`):
       - Nếu PR #54 VẪN đang `OPEN` (chưa merge): giữ nguyên mục `63`/`64`/`65` trong `/tmp/gradstudio-pr55-fix`.
       - Nếu PR #54 ĐÃ `MERGED` vào `origin/main`: rebase `feat/pa4-tv2-m4` lên `origin/main`, dời các mục TV2/fix PR #55 sang `66`/`67`/`68` (cập nhật đúng anchor
       `brief.md#L...`), chạy lại `node --check` & `git diff --check`.
    2. Commit sạch phần sửa vào `feat/pa4-tv2-m4` (cập nhật mục `- **Commits:**` trong `AI-LOG.md` mục cuối trước khi commit `AI-LOG.md`), `git push origin feat/pa4-tv2-m4`, và chờ
    CI `verify` trên PR #55 hoàn tất xanh.
    3. Đăng bình luận trên PR #55 (`gh pr comment 55`) tag `@lecongminhnhut` & `@kikimeomeo` báo đã xử lý inline comment `#discussion_r4820316338` (ghi `req.confirmReceivedAt`
    trước `authGuard`, kiểm chứng bảng 3 mốc `14:14:59.900` / `14:15:00.000` / `14:15:00.001` với `pg_sleep(0.3)` đều PASS), đồng thời nhắc chốt thứ tự merge với PR #54.
    4. Dọn sạch worktree `/tmp/gradstudio-pr55-fix` và các file `/tmp/gs-pr55-auth-time-*`, xác nhận `feat/pa4-tv1-m5` vẫn sạch tại `8db83e4`.
```

## 70. [TV2 · 07/12/2026 · Antigravity] PA#4 M4 — Đồng bộ PR #55 với main (mục 67–69) và sửa P2 hủy claim mồ côi đã bị đổi lịch

```text
rebase, Fix lỗi P2 và sửa lại AI log brief đi
```


## 71. [TV2 · 07/12/2026 · Codex] PA#4 M4 — Hủy nhắc lịch cũ trước SMTP khi đổi lịch

```text
Sửa luôn cho t rồi commit push lên lại PR đó đi
```

## 72. [TV3 · 07/12/2026 · Codex] PA#4 M4 — Triển khai hội thoại, lịch và booking trên Express/PostgreSQL

```text
Mình là Lê Công Minh Nhựt, MSSV 24120211, TV3 GradStudio. Hãy triển khai và kiểm phần M4 của mình đến 20:00 ngày 08/12/2026, giờ Việt Nam. Kết quả cần có là API chạy qua Express và PostgreSQL 17, bộ test M3 chạy lại trên bản tích hợp, và bằng chứng HTTP để bàn giao cho Hưng và Kiệt.

1. Bắt đầu từ nhánh đã có test M3

Kiểm tra git status, worktree và origin/main. Tạo hoặc tiếp tục feat/pa4-tv3-m4 từ main đã có test TV3 trong PR #48 và #52, cùng nền TV1 trong PR #51. Ref local đã thấy là 7a95004. Kiểm tra PR #55 của Kiệt. Nếu đã merge, lấy nền tích hợp mới nhất. Nếu còn riêng, tiếp tục phần TV3 trên main và dùng một lượt tích hợp cục bộ với SHA PR #55 đã xác nhận để kiểm payment/reminder. Ghi rõ SHA của từng lượt chạy.

Đọc AGENTS.md, AI-LOG.md mục 53 và 60–62, docs/api/README.md, 03/04/05/10, cùng phần giao ở 06/07/08. Dùng nguyên 17 ca M3 trong availability.test.mjs, bookings.test.mjs, reservation.test.mjs và admin-bookings.test.mjs. Ghi prompt thực tế vào brief.md trước khi sửa code. Giới hạn diff nghiệp vụ ở server/src/conversations/, availability/ và bookings/. Phần gắn router trong app.mjs phối hợp với Hưng.

2. Ngày 07/12, làm hội thoại, lịch và tạo booking

- Hội thoại và đề xuất. Khách chỉ đọc hội thoại của mình, Admin làm việc trên đúng hội thoại. Một thread có tối đa một booking, kể cả sau khi hủy. Khi khách gửi yêu cầu có cấu trúc đổi giờ, ngày hoặc gói trước khi tạo booking, cập nhật thread về consulting, xóa acceptedProposalId và đánh dấu đề xuất cũ superseded trong cùng giao dịch. Admin thấy lý do khóa tạo. Tin nhắn thường và yêu cầu chỉ thêm trang phục giữ thỏa thuận hiện hành. Nếu thêm makeup cần đổi lịch, Admin gửi đề xuất mới để khách đồng ý.
- Kiểm lịch. Hoàn thành GET resources, GET schedule và POST availability/check. Lấy giờ mở cửa ngày thường/cuối tuần từ settings. Kiểm người và phòng theo khoảng [start, end), kiểm trùng trong chính yêu cầu và kiểm kỹ năng thợ. Ca 09:00 báo Mai bận 08:00–12:00, ca chỉ trùng phòng báo đúng phòng, ca liền giờ được chấp nhận. Gửi lại lịch gợi ý để xác nhận còn trống.
- Tạo và đọc booking. Chỉ tạo từ đề xuất hiện hành đã được chủ hội thoại đồng ý. Lấy giá gói từ DB, lưu snapshot và hợp nhất extras khách/Admin theo ID. Giữ editorId và yêu cầu makeup từ includesMakeup hoặc ex-makeup. Trả 409 có hướng dẫn gửi đề xuất mới nếu lịch đã đồng ý thiếu ca bắt buộc. Từ seed sạch, luồng mẫu phải tạo GS-1024 với giá 1.800.000đ, cọc 540.000đ, còn 1.260.000đ và trạng thái chờ cọc. Kiểm cùng tài nguyên qua Linh, Thảo, staff được gán, customer2 và staff3 để xác nhận quyền đọc.

3. Ngày 08/12, tích hợp giữ chỗ và hoàn thành G10

- Chốt với Kiệt một đường kiểm và ghi giữ chỗ dùng chung cho xác nhận cọc và khôi phục G10. Đối chiếu reserveBookingResources trong PR #55 và thống nhất khóa người/phòng theo ngày, thứ tự khóa và cách xử lý tài nguyên cũ/mới khi dời. Dùng kết quả cọc đã được module TV2 xác minh. Khi slot trống, ghi giữ chỗ, trạng thái booking, jobs và nhắc trên cùng giao dịch. Tận dụng createJobsForBooking của Hưng và enqueueReminderForBooking của Kiệt.
- Chạy hai xác nhận cọc đúng hạn đồng thời vào cùng slot. Chỉ một booking chuyển booked. Booking còn lại giữ cọc, vẫn awaiting_deposit / deposit_paid, có reservationFailure và chưa có job hay nhắc. Dời booking đó sang giờ trống trên cùng mã. Kiểm lịch chỉ chụp có 2 jobs, lịch cần makeup có 3 jobs, và nhắc tính từ giờ bắt đầu makeup hoặc chụp. Lặp thao tác để kiểm số bản ghi không tăng.
- Hoàn thành PATCH đổi lịch, POST hủy và PUT gắn link. Đổi lịch giữ giá, gói, phạm vi dịch vụ, ID và tiến độ job. Hủy giải phóng slot, dừng nhắc chờ và giữ lịch sử tiền, jobs và hội thoại. Với khoản 30% hoặc 70% còn hạn, kiểm 409 và details.retryAt. Nếu shoot đã bắt đầu hoặc hoàn thành, PATCH ưu tiên lý do việc chụp và vẫn kèm retryAt trong thời gian khóa thanh toán. Chỉ Admin được gắn link HTTPS sau khi đã trả đủ và edit hoàn thành.
- Trả adminActions và lateCaptures[] theo 05/06/10. Giữ đúng ba nhãn đối soát TV2 cấp, gồm Nhận sau hạn, Nhận sau khi hủy và Thực thu lượt cũ đã bị thay thế. Kiểm Admin đọc được và response của khách hoặc Staff không có mảng này.

4. Kiểm và bàn giao trước 20:00 ngày 08/12

Dùng PostgreSQL test riêng. Chạy nguyên 4 file test TV3 và npm test trên SHA tích hợp để kiểm các ca giao với jobs, payment và reminders. Seed lại trước từng lượt HTTP contract 03, 04, 05, 10 qua tools/contract-check.mjs --only <file>. Lưu status và response của luồng hợp lệ lẫn ca bị từ chối. Chạy thử luồng Admin G4–G6/G10 trên React build qua /api, tập trung vào lý do trùng, lý do khóa tạo, giờ mở khóa đổi/hủy và kết quả khôi phục.

Chạy git diff --check và git diff -- server/test. Nếu phát hiện mâu thuẫn giữa contract, seed và assertion, ghi request/response và người cần chốt. Giữ các ca gốc để kiểm lại khi tích hợp.

Ghi Changed, Rejected và Checked vào AI-LOG.md. Bàn giao cho Kiệt shape hội thoại/booking, kết quả giữ chỗ và điều kiện khóa thanh toán. Bàn giao cho Hưng lịch đã chốt, editor, quy tắc sinh/cập nhật jobs và khóa giao dịch. Đưa mình tên nhánh, SHA đã chạy, số test pass/fail, kết quả từng file contract và diff để review trước khi commit hoặc mở PR. Với ca chưa chạy được, ghi đúng dependency đang thiếu, người phụ trách và bước kiểm lại.
```

## 73. [TV3 · 07/12/2026 · Codex] PA#4 M4 — Giải quyết xung đột và rà lại PR #56

```text
Hay resolve conflicts cho PR cua toi, xem ca review cua Hung nua
```

```text
Sau do comment nho thanh vien lien quan review $humanizer:humanizer
```

## 74. [TV3 · 07/12/2026 · Codex] PA#4 M4 — Tích hợp TV3 theo review PR #56

```text
Cap nhat theo review cua Hung
```


## 75. [TV1 · 08/12/2026 · Codex] PA#4 M5 — Nghiệm thu backend/client TV1 và cập nhật BACKEND.md

```text
Đọc `AGENTS.md`, `BACKEND.md`, `client/vite.config.js`, `server/db/schema.sql`, `server/src/seed.mjs`, `server/src/auth/`, `server/src/previews/` và
    `../ke-hoach-PA4/TV1-nen-tang-staff-superadmin.md` (mục 4, 5.3, 11.1, 11.2).

    Toàn bộ PR M4 (#51, #54, #55, #56) đã merge vào `origin/main` (`207f245`). Hãy thực hiện phần việc **M5 của TV1 (Hưng)** theo đúng quy tắc `AGENTS.md`: **không sửa test trong
    `server/test/`, không sửa logic nghiệp vụ TV2/TV3, không commit secret/`.env`, và báo cáo trung thực mọi kết quả thực chạy — dừng lại trước khi commit/push/tạo PR để mình duyệt
    trước**.

    ### 1. Đồng bộ nền mới và tạo nhánh làm việc
    - Chạy `git fetch origin --prune`, kiểm tra `git status -sb` sạch, chuyển sang `main`, `git pull origin main` (xác nhận đang ở `207f245`), rồi tạo nhánh mới
    `docs/pa4-tv1-m5-verify`.
    - Kiểm tra trên PostgreSQL 17 tạm (dọn container sau khi chạy xong):
      1) Chạy `npm test` trên DB trống (báo đúng số pass/fail và thời lượng; nếu S2 gặp timeout 2500ms thì ghi rõ thực tế, không sửa test).
      2) Trên một DB trống khác, chạy `npm run seed` **2 lần liên tiếp** để xác nhận idempotent (số lượng bản ghi & ID giữ nguyên).
      3) Chạy `npm start` và xác nhận HTTP phản hồi trong 30 giây.

    ### 2. Build `client/dist/` và nghiệm thu M5 phần TV1 trên browser thật (`http://localhost:4173`)
    - Chạy `cd client && npm ci && npm run build`, phục vụ `client/dist/` qua `npx vite preview --port 4173` (proxy `/api` → Express `:3001`).
    - Thực thi và thu bằng chứng cho các kịch bản TV1 trong mục 11.1 của kế hoạch:
      - **G2 (Auth & JWT):**
        - Đăng nhập đủ 7 tài khoản demo (`linh`, `customer2`, `thao`, `mai`, `tuan`, `staff3`, `superadmin`); kiểm 4 vai trò trên UI; sai mật khẩu/email trả lỗi 401 đồng nhất;
        logout thu hồi phiên.
        - Kiểm **đổi `JWT_SECRET`** rồi restart server (không seed) khi trình duyệt đang giữ token cũ: server trả `401`, UI xóa phiên và đưa về `/sign-in` kèm thông báo tiếng Việt,
        đăng nhập lại thấy dữ liệu vẫn còn.
      - **G8 (Jobs & Previews):**
        - Đối chứng booking chỉ chụp (đúng 2 jobs `shoot`/`edit`) vs booking có makeup (đúng 3 jobs `makeup`/`shoot`/`edit`).
        - Staff chỉ thấy/sửa việc được gán; `tuan` upload ảnh JPEG/PNG thật (≤5 MiB) và mở được qua `AuthorizedImage` (kiểm `Content-Type` và `Cache-Control: private, no-store`);
        `staff3` và `customer2` bị từ chối (`404`) khi mở/sửa `GS-1024`.
        - Kiểm khóa job `shoot`/`makeup` đang `done` khi có giao dịch 70% `pending` còn hạn (`409` hiển thị `retryAt` trên `StaffJobDetailPage`), và mở khóa lại sau khi hết
        hạn/thất bại.
      - **G11 (Superadmin & Settings):**
        - Superadmin xem/tạo/khóa-mở tài khoản Admin, cập nhật giờ mở cửa (weekday/weekend) và `reminderHoursBefore`; xác nhận `thao` (`admin`) gọi API Superadmin bị `403`.
      - **Proxy & reload trên `http://localhost:4173`:**
        - Reload trực tiếp tại các route sâu (`/staff/jobs`, `/superadmin/admins`, `/thanh-toan/ket-qua?vnp_TxnRef=TEST123`), xác nhận asset tải đúng, `/api` đi qua proxy `:3001`,
        không có lỗi JS console ngoài ý muốn.
      - **Restart server KHÔNG seed:**
        - Sau khi thực hiện các thay đổi ở G8/G11 (upload preview, sửa settings/admin, cập nhật job), tắt và bật lại Express **không chạy seed**, xác nhận dữ liệu mới vẫn đọc lại
        nguyên vẹn từ PostgreSQL 17.
    - Ghi nhận rõ nếu phát hiện bất kỳ lỗi nào trên `client/` hoặc `server/` (báo thẳng, không tự ý sửa ngoài phạm vi khi chưa hỏi).

    ### 3. Cập nhật các mục TV1 phụ trách trong `BACKEND.md`
    Hiện `BACKEND.md` vẫn là bản khung M0/M2 còn chữ "dự kiến / Pending". Hãy cập nhật **chính xác theo mã nguồn thực tế và kết quả vừa chạy** cho các mục TV1 phụ trách (theo bảng
    mục 11.2 kế hoạch):
    - **Mục 3 (Demo accounts):** đối chiếu đúng 7 tài khoản trong `server/src/seed.mjs` và ghi nhận đã kiểm đăng nhập thực tế (bỏ chữ "dự kiến").
    - **Mục 4 (Data model):** đối chiếu đủ các bảng, khóa chính/ngoại, enum/ràng buộc thực tế trong `server/db/schema.sql` (bỏ chữ "đề xuất").
    - **Mục 6 (Uploads):** ghi đúng triển khai thực tế của `server/src/previews/` (Multer 1 field `file`, tối đa 5 MiB / `5242880` bytes, kiểm magic bytes JPEG/PNG, lưu tên ngẫu
    nhiên dưới `UPLOAD_DIR`, header `Cache-Control: private, no-store`, quyền đọc/ghi theo role/ownership và bằng chứng HTTP thực chạy).
    - **Mục 7 (Sign-in):** ghi đúng triển khai thực tế của `server/src/auth/` và `client/src/auth/AuthContext.jsx` (lưu token ở `localStorage` để giữ phiên qua reload & VNPAY
    return, bảo vệ stale-token 401, JWT `exp <= 24h`, bảng `sessions` + kiểm `active`, logout/401/đổi `JWT_SECRET`).
    - **Mục 5 (Rules and checks):** chỉ điền các dòng thuộc TV1 (`S1–S5`, phần `R4`/`R6`/`R9` của TV1 nếu đã kiểm chứng rõ tên file/test/lệnh); phần của TV2/TV3 giữ ghi chú chờ
    TV2/TV3 chốt ở M6, không bịa.
    - **Mục 10 (Not done):** cập nhật trung thực hiện trạng sau M4 + M5 TV1 (nêu rõ phần còn chờ: lượt VNPAY sandbox 30%/70% + Mailpit của TV2, diễn tập bản sạch M6, tổng hợp báo
    cáo M7–M8).
    - Giữ nguyên khung mục 1, 2, 8, 9 (chỉ ghi chú đúng thực tế nếu cần, không thay thế phần của TV2/TV3).

    ### 4. Nhật ký và kiểm tra sạch trước khi báo cáo
    - Thêm **mục 75** vào `brief.md` (nguyên văn prompt này) và `AI-LOG.md` (ghi rõ công cụ, kiểm chứng thực tế, bảng kết quả, tính đúng dòng anchor `brief.md#L...`).
    - Dọn sạch container PostgreSQL tạm, thư mục uploads tạm và file kiểm tạm; kiểm `git diff --check`, `git status -sb` (xác nhận `client/dist/` vẫn ignored, không có diff ngoài
    `BACKEND.md`, `brief.md`, `AI-LOG.md`).
    - **Chưa commit, chưa push, chưa mở PR.** Trả về tóm tắt bảng kết quả từng ca nghiệm thu, `git diff --stat` và các điểm cần lưu ý (nếu có) để mình duyệt trước.
```


## 76. [TV1 · 08/12/2026 · Codex] PA#4 M6 — Fail-fast startup và kiểm hạ tầng chấm sạch

```text
PR #57 đã MERGED vào `origin/main` (`ea294db`). Hãy đọc `AGENTS.md`, `server/src/start.mjs`, `server/src/config.mjs`, `server/test/security.test.mjs`, `BACKEND.md` và
    `../ke-hoach-PA4/TV1-nen-tang-staff-superadmin.md` (mục 11.1, 11.2).

    Thực hiện phần chuẩn bị **M6 (hạ tầng chấm sạch TV1) & fix fail-fast cho S2** theo đúng quy tắc `AGENTS.md`: **tuyệt đối không sửa `server/test/`, không đụng logic TV2/TV3,
    không commit secret/`.env`, dừng lại trước khi commit/push/tạo PR để mình review diff và bằng chứng trước**.

    ### 1. Đồng bộ `main` và tạo nhánh mới
    - Chạy `git fetch origin --prune`, chuyển về `main`, `git pull origin main` (xác nhận đúng `ea294db`), rồi tạo nhánh mới `fix/pa4-tv1-m6-startup`.

    ### 2. Sửa fail-fast trong `server/src/start.mjs` (không sửa test)
    - Hiện `server/src/start.mjs` import tĩnh `./app.mjs` ở đầu file nên Node phải nạp toàn bộ Express/`pg`/`multer`/`nodemailer` và 35 module trước khi gọi
    `assertValidStartupConfig(config)`, làm ca S2 vượt ngưỡng `2500 ms` khi CPU tải cao.
    - Chỉnh `start.mjs` sao cho:
      - Đọc và kiểm tra cấu hình (`readConfig()`, `assertValidStartupConfig(config)`) **trước** khi nạp `./app.mjs`.
      - Chỉ dùng `const { createApp } = await import('./app.mjs');` sau khi cấu hình hợp lệ (chuyển `startServer` sang `async` và xử lý lỗi `try/catch` khi chạy trực tiếp).
      - Giữ nguyên hành vi lắng nghe mọi interface (`app.listen(config.port, ...)`), thông báo lỗi chứa `JWT_SECRET`, mã thoát `1` khi thiếu/rỗng `JWT_SECRET` và không in
      `listening`.

    ### 3. Kiểm chứng trên môi trường tương đương máy chấm (M6 mục 11.1)
    - Đo trực tiếp thời gian thoát khi thiếu `JWT_SECRET` trước/sau sửa để đối chứng.
    - Dựng bản sao sạch (worktree hoặc export sạch không chứa `node_modules`/`.env`) và chạy trong container **`node:22-slim` giới hạn `--cpus=1 --memory=1g --pids-limit=256`** kết
    nối mạng nội bộ tới container **`postgres:17`**:
      1) `cd server && npm ci --ignore-scripts` (đo thời lượng).
      2) **Ngắt mạng ngoài** (chỉ giữ mạng nội bộ tới `postgres:17`), chạy `npm test` trên DB trống: xác nhận **42/42 PASS** (gồm S2), ghi rõ exit code và thời lượng (< 5 phút).
      3) Trên DB trống khác, chạy `npm run seed` 2 lần liên tiếp và `npm start`: xác nhận phản hồi HTTP trong 30 giây từ container/host khác qua mạng nội bộ (chứng minh bind mọi
      interface, không chỉ `127.0.0.1`).
    - Dọn sạch toàn bộ container, mạng Docker tạm, worktree/file kiểm tạm sau khi chạy xong.

    ### 4. Cập nhật tài liệu & nhật ký
    - Cập nhật `BACKEND.md`:
      - **Mục 2 (How to run it):** bổ sung đúng lệnh, phiên bản, thời lượng cài/chạy/test đo được trong môi trường `node:22-slim` (1 CPU, 1 GB RAM, 256 process) + `postgres:17`
      theo bảng mục 11.2 kế hoạch.
      - **Mục 5 (dòng S2):** cập nhật trạng thái S2 thực chạy mới (kèm thời gian thoát khi thiếu `JWT_SECRET` và kết quả `42/42` trong suite offline).
      - **Mục 10 (Not done):** bỏ dòng S2 fail nếu đã xanh `42/42` trên môi trường giới hạn, giữ nguyên các phần còn chờ của TV2/TV3 và M6 toàn nhóm / M7–M8.
      - Giữ nguyên nội dung phần TV2/TV3 ở mục 5, mục 8, mục 9.
    - Thêm **mục 76** vào `brief.md` (nguyên văn prompt này) và `AI-LOG.md` (ghi rõ thay đổi `start.mjs`, kết quả đo trước/sau, kết quả container `node:22-slim` 1 CPU/1 GB/256
    process và anchor `brief.md#L...` chính xác).
    - Kiểm tra `node --check server/src/start.mjs`, `git diff --check`, `git status -sb` (chỉ có `server/src/start.mjs`, `BACKEND.md`, `brief.md`, `AI-LOG.md`), rồi báo lại diff và
    bảng kết quả để mình duyệt trước khi commit/mở PR.
```

## 77. [TV3 · 08/12/2026 · Codex] PA#4 M5 — Nghiệm thu Admin và G10 cho ngày 09/12

```text
Mình là Lê Công Minh Nhựt, MSSV 24120211, TV3 GradStudio. Hãy hoàn tất phần G4–G6 Admin và G10 trên bản React build nối với Express và PostgreSQL 17. Chốt lượt nghiệm thu cho nhóm lúc 20:00, soạn tin check-in lúc 21:00 và hoàn tất các sửa lỗi, lượt kiểm lại và bàn giao thuộc TV3 trước 23:59 ngày 09/12/2026, giờ Việt Nam.

### 1. Lấy nền tích hợp và xử lý các điểm UI còn mở

Làm trực tiếp trong repo GradStudio. Kiểm tra git status và origin/main, rồi tạo hoặc tiếp tục feat/pa4-tv3-m5 từ nền tích hợp mới nhất. Mốc đã thấy là d38371a, sau PR #56 của TV3 và PR #58 sửa startup S2 của Hưng. Ghi SHA thực tế dùng để làm và kiểm.

Đọc AGENTS.md, AI-LOG.md mục 72–76, phần M5 trong ../lo-trinh-PA4.html, mục 5.3 và 11.1 trong kế hoạch TV3, cùng contract 03/04/05/10 và phần giao ở 06/07/08. Ghi nguyên văn prompt vào brief.md trước khi sửa.

Ưu tiên ba điểm sau trong giao diện Admin:

- G6 hiển thị createBookingBlockedReason để Thảo biết vì sao chưa thể tạo booking và cần gửi đề xuất mới khi nào.
- G10 hiển thị lý do khóa đổi/hủy và giờ mở khóa từ adminActions.paymentRetryAt ngay khi mở trang hoặc F5. Kiểm cả details.retryAt sau 409. Nếu việc chụp đã bắt đầu, lý do việc chụp vẫn được ưu tiên.
- Chi tiết booking Admin hiển thị lateCaptures[] đúng ba nhãn TV2 trả về. Giữ các khoản đối soát ngoài tổng tiền đã áp dụng vào booking. Đối chứng response của khách và Staff.

### 2. Nghiệm thu trước 20:00

Build client/dist/, mở qua Vite preview cổng 4173 và xác nhận /api đi tới Express. Dùng DB riêng và reset seed giữa các luồng làm thay đổi fixture.

- G4–G5. Thảo trả lời, hội thoại chuyển sang Đang tư vấn và Linh đọc được phản hồi. Với ca 09:00 ngày 24/10, giao diện nêu rõ Mai bận 08:00–12:00. Gửi lại lịch gợi ý để kiểm còn trống và thử lịch mẫu makeup 13:00–14:00, chụp 14:00–16:00 tại Phòng B.
- G6. Sau khi Linh đồng ý 14:00, gửi yêu cầu có cấu trúc đổi sang 16:00. Kiểm hội thoại về consulting, đề xuất cũ thành superseded và tạo từ đề xuất cũ trả 409. Lịch thiếu makeup bắt buộc cũng trả 409 và UI hướng dẫn gửi đề xuất mới. Khi Linh đồng ý lại, Thảo tạo được GS-1024 với giá 1.800.000đ, cọc 540.000đ, còn 1.260.000đ, đúng extras và người chỉnh ảnh.
- Giữ chỗ và khôi phục. Xác nhận đồng thời hai cọc đúng hạn tranh cùng slot. Chỉ một booking chuyển booked. Booking còn lại giữ awaiting_deposit / deposit_paid, có lý do trùng và chưa sinh job hay nhắc. Dời booking đó sang giờ trống trên cùng mã. Kiểm đúng 2 job cho lịch chỉ chụp, 3 job khi cần makeup và một nhắc theo giờ bắt đầu tương ứng. Lặp thao tác để kiểm số bản ghi.
- G10 và giao link. Thử đổi lịch trùng, đổi sang giờ trống và hủy để giải phóng slot. Đối chiếu ID, tiến độ job, lịch sử tiền và nhắc trước/sau. Kiểm khóa đổi/hủy ở cả khoản 30% và 70%. Thảo chỉ lưu được link HTTPS khi đã trả đủ và edit hoàn thành. Cùng Kiệt đối chứng Linh nhận ảnh ở bước kế tiếp.
- Quyền và dữ liệu. Kiểm Linh, Thảo và Staff được gán bằng ca hợp lệ, rồi đối chiếu customer2 và staff3 ngoài phạm vi. Restart Express trên cùng DB rồi đọc lại hội thoại, booking, tiền, job, nhắc và preview. Thử F5 route Admin, phiên hết hạn có thông báo tiếng Việt và UI ở 360, 768, 1280 px.

### 3. Chốt kết quả và bàn giao trong ngày

Chạy nguyên bốn file test TV3 và npm test trên PostgreSQL 17 riêng. Chạy HTTP contract 03, 04, 05 và 10 từ seed mới cho từng file. Lưu SHA, lệnh, exit code, số ca qua/lỗi, request/response và ảnh màn hình của các ca chính. Chạy git diff --check và git diff -- server/test.

Kiệt phụ trách VNPAY Sandbox 30%/70%, route quay về và Mailpit. Hưng đối chứng job, quyền preview và dữ liệu sau restart. Nếu một đầu nối chưa sẵn sàng, báo sớm người phụ trách, tiếp tục kiểm phần TV3 bằng fixture đã có và ghi rõ ca nào còn chờ chạy thật.

Lúc 21:00, đưa mình đoạn tin dán vào nhóm gồm nhánh/SHA, ca đã qua và từng việc đang chờ ai. Trước 23:59, kiểm lại các lỗi TV3 còn mở, ghi Changed, Rejected và Checked theo kết quả thực tế trong AI-LOG.md, rồi gửi diff, bằng chứng và gợi ý mỗi file một commit để mình duyệt. Chuẩn bị danh sách ca cần chạy lại trên bản sạch cho M6 ngày 10/12.
```

## 78. [TV2 · 08/12/2026 · Antigravity] PA#4 M5 — Nối Frontend khách hàng (VNPAY Sandbox return, AuthorizedImage gallery, gỡ TestGateway PA#3)

```text
Làm cho t phần tiếp theo của t đi, lịch là ntn r
```


```text
Tôi là TV2 (Đặng Hoàng Tuấn Kiệt - 24120354). Hãy rà soát và kiểm tra kỹ toàn bộ thay đổi PA#4 M5 Frontend khách hàng đang có trên nhánh `feat/pa4-tv2-m5` trước khi commit và mở PR:

1. Kiểm tra logic & trường hợp biên trên tất cả file đã thêm/sửa (`paymentRedirect.js`, `PaymentReturnPage.jsx`, `customer.jsx`, `BookingDetailPage.jsx`, `BookingGalleryPage.jsx`, `PaymentResultPage.jsx`):
   - Chuyển hướng VNPAY Sandbox (`redirectToPaymentGateway`): chỉ chấp nhận URL `https://`, chặn URL không hợp lệ, và khôi phục trạng thái nút khi trình duyệt bấm Back từ VNPAY (bfcache `pageshow`) ở cả 3 màn cọc 30%, trả 70% và thử thanh toán lại.
   - Đường về `/thanh-toan/ket-qua` (`PaymentReturnPage.jsx`): tách query an toàn, từ chối thiếu tham số/trùng khóa, luôn xác minh qua `POST /api/payments/confirm` (không tin query chưa xác minh), thành công điều hướng `replace: true` sang `/payments/:paymentId/result`, lỗi `401` giữ nguyên đường dẫn + query qua màn đăng nhập, lỗi `400/404/409/500` báo tiếng Việt rõ.
   - Gallery G9 (`BookingGalleryPage.jsx`): dùng `<AuthorizedImage>` có Bearer token + lazy load + revoke Blob URL, cấu trúc HTML hợp lệ (không lồng `<div>` trong `<label>`), giữ nguyên form & lỗi `409` khi reload nền.
   - Gỡ sạch route và liên kết cổng mô phỏng PA#3 (`/test-gateway`).

2. Chạy đầy đủ kiểm tra:
   - Unit test cho `paymentRedirect.js` (URL hợp lệ/độc hại, query hợp lệ/trùng khóa/thiếu khóa/rỗng, `useResetOnPageShow`).
   - `cd client && npm run build` (0 lỗi).
   - Quét tĩnh đảm bảo 0 chuỗi `test-gateway`, `localhost`, `!important`; kiểm `git diff -- server/ docs/api/ mock/` trống và `git diff --check` sạch.
   - Rà lại `brief.md` và `AI-LOG.md` đúng số mục, đúng anchor dòng, không có dữ liệu nhạy cảm.

3. Nếu tất cả đều sạch và không còn lỗi nào, hãy commit tách gọn theo từng phần, push lên `origin/feat/pa4-tv2-m5` và tạo Pull Request vào `main`.
```

## 79. [TV1 · 08/12/2026 · Codex] PA#4 M5 — Dọn prefix test-gateway và kiểm chứng tích hợp d262aff

```text
PR #59 (`b14ad11`) và PR #60 (`d262aff`) đã MERGED vào `origin/main`. Toàn bộ code M4 + M5 của cả 3 thành viên hiện đã có trên `main`.

    Hãy thực hiện một lượt dọn sạch phần TV1 còn sót sau PR #60 và kiểm chứng tích hợp trên nền `d262aff` (tuân thủ `AGENTS.md`: **không sửa `server/test/`, không đụng code
    TV2/TV3, không đổi lockfile, dừng trước khi commit/push/tạo PR để mình duyệt trước**):

    ### 1. Đồng bộ `main` và tạo nhánh
    - Chạy `git fetch origin --prune`, `git switch main`, `git pull origin main` (xác nhận đúng `d262aff`), rồi tạo nhánh `chore/pa4-tv1-m5-cleanup`.

    ### 2. Dọn `'/test-gateway'` thừa trong `client/src/auth/AuthContext.jsx`
    - Ở dòng 15 (`CUSTOMER_PREFIXES`), bỏ `'/test-gateway'` (vì PR #60 đã xóa `TestGatewayPage.jsx` và route `/test-gateway/:paymentId`; giữ nguyên `'/chat'`, `'/my-bookings'`,
    `'/payments'`, `'/thanh-toan'`, `'/notifications'`).
    - Kiểm tra toàn bộ `client/src/` xác nhận `0` còn chuỗi `test-gateway`.

    ### 3. Kiểm chứng tích hợp trên nền đủ TV1 + TV2 + TV3 (`d262aff`)
    - Build client: `cd client && npm ci && npm run build` (PASS, 0 lỗi).
    - Chạy PostgreSQL 17 tạm (dọn sau khi xong):
      1) `cd server && npm test` trên DB trống (xác nhận **42/42 PASS**, exit 0).
      2) Chạy Express thật + `vite preview --port 4173`: kiểm lại luồng `401` khi quay về `/thanh-toan/ket-qua?vnp_TxnRef=...` (ký fixture HMAC hợp lệ) → đăng nhập Linh → tự quay
      về `/thanh-toan/ket-qua?...` → confirm thành công → chuyển sang `/payments/:id/result` (không còn `Không tìm thấy trang`), và kiểm `BookingGalleryPage` mở ảnh thật qua
      `<AuthorizedImage>` không lỗi console.
      3) Chạy lại quét secret nhanh trên lịch sử Git mới nhất (`git rev-list --all`, gồm cả PR #59/#60) xác nhận không lọt `.env`/`marking.env`/secret thật.
    - Dọn sạch container PG17, uploads, process và file kiểm tạm.

    ### 4. Cập nhật `BACKEND.md`, `brief.md` và `AI-LOG.md`
    - Cập nhật `BACKEND.md` (chỉ phần TV1, giữ nguyên mục 1, 2, 3, 4, 6, 8, 9 và các dòng TV2/TV3 ở mục 5):
      - **Mục 5 (dòng S2):** bổ sung kết quả đã quét toàn bộ lịch sử Git mọi nhánh (số commit/blob thực tế ở `d262aff`) không phát hiện secret/`.env`/`marking.env` thật (nhắc lại
      vẫn sẽ rà cuối khi chốt zip M7).
      - **Mục 7 (Sign-in):** bỏ câu cũ nói `/thanh-toan/ket-qua` chưa khai báo; cập nhật đã xác nhận trên bản tích hợp `d262aff` luồng `401` quay về `/thanh-toan/ket-qua?...` → xác
      nhận thanh toán → `/payments/:id/result` hoạt động, và đã dọn prefix `'/test-gateway'` khỏi `AuthContext.jsx`.
      - **Mục 10 (Not done):** bỏ dòng cũ nói TV2 client chưa mount `/thanh-toan/ket-qua`; giữ đúng các đầu việc còn chờ (TV2 chạy 2 lượt VNPAY Sandbox thật 30%/70% + Mailpit & mục
      8; TV2/TV3 chốt mục 5/9; M6 diễn tập toàn nhóm trên bản sạch; M7–M8 hồ sơ, `SELF_ASSESSMENT_REPORT`, zip & `marking.env`).
    - Thêm **mục 79** vào `brief.md` (nguyên văn prompt này) và `AI-LOG.md` (kèm anchor `brief.md#L...` chính xác).
    - Kiểm tra `git diff --check`, `git status -sb` (chỉ có `client/src/auth/AuthContext.jsx`, `BACKEND.md`, `brief.md`, `AI-LOG.md`), rồi báo lại diff và bảng kết quả để mình
    duyệt trước khi commit/mở PR.
```

## 80. [TV2 · 08–09/12/2026 · Antigravity] PA#4 M5–M6 — Chạy thật VNPAY Sandbox (30%/70%), Mailpit (R9), bổ sung 2 góp ý P2 PR #60 và cập nhật BACKEND.md

```text
Bổ sung luôn
```

```text
cài cho t đi, t có key r
```

```text
[TV2 cung cấp cấu hình local PostgreSQL 17 và thông số VNPAY Sandbox (vnp_TmnCode, vnp_HashSecret — đã che) chỉ để ghi vào server/.env bị .gitignore chặn, chạy thật 2 lượt VNPAY Sandbox 30%/70% và Mailpit R9 rồi cập nhật BACKEND.md]
```

```text
xong 70%, làm gì tiếp
```

```text
sửa ngay lỗi Hưng vừa đề xuất
```

## 81. [TV3 · 09/12/2026 · Codex] PA#4 M6 diễn tập chấm trên bản tích hợp

Mình là Minh Nhựt, TV3 của GradStudio. Hãy chạy diễn tập chấm PA4 M6 trên bản ứng viên đã tích hợp công việc của cả nhóm và chuẩn bị kết quả để mình bàn giao lúc 20:00 ngày 10/12/2026.

1. Xác nhận SHA ứng viên trên origin/main đã cập nhật. Đọc AGENTS.md, BACKEND.md và checklist §11.1 trong ../ke-hoach-PA4/TV3-chat-booking-admin.md. Ghi prompt này nguyên văn vào brief.md. Dùng bản sao sạch, PostgreSQL 17 và thư mục upload riêng để chạy kiểm.

2. Nhờ Hưng đối chứng môi trường chấm: node:22-slim, 1 CPU, 1 GB RAM, tối đa 256 process. Trong server/, chạy npm ci --ignore-scripts rồi ngắt mạng ngoài. Chạy npm test trên DB trống, giới hạn 5 phút. Dùng một DB khác để chạy seed hai lần, so dữ liệu và ID, rồi xác nhận API trả HTTP từ môi trường proxy trong 30 giây kể từ npm start.

3. Chạy từng file contract 01–13 bằng node tools/contract-check.mjs --only <file.md> và từng check R1–R9, S1–S5 trong BACKEND.md. Trước mỗi file hoặc check, dừng server, seed lại rồi khởi động. Đối chiếu chênh lệch đã ghi ở docs/api/11-receive.md:81 với Kiệt. Nếu còn lệch, lưu request, kết quả mong đợi, kết quả thực tế và người xử lý.

4. Build client/dist/ từ cùng SHA, mở preview cổng 4173 với /api trỏ tới Express và đi hết G1–G11. Mình phụ trách đối chứng G4–G6 Admin và G10: trùng lịch Mai, đề xuất cũ mất hiệu lực, tạo GS-1024 sau khi Linh đồng ý, khôi phục booking đã cọc bị trùng và đổi/hủy cập nhật đúng slot, job, nhắc lịch. Kiểm lần nữa sau khi restart Express trên cùng DB mà không seed lại. Cùng Kiệt chạy VNPAY Sandbox thật cho cọc 30% và khoản còn lại 70%, để APP_NOW trống. Với Mailpit, kiểm đúng người, giờ, mã booking, địa điểm và số thư khi chạy lại npm run reminders.

5. Tổng hợp mục 5 của BACKEND.md, điền rõ bằng chứng TV3 cho R1, R2 và R7. Cập nhật mục 10 với các ca chưa đạt hoặc chưa chạy, kèm người xử lý. Ghi AI-LOG.md theo kết quả thực tế và chạy git diff --check cùng git diff -- server/test. Gửi mình bản bàn giao có SHA, lệnh, exit code, thời lượng và đường dẫn tới log hoặc ảnh đã che bí mật. Nếu vướng môi trường hay tài khoản sandbox, tiếp tục các ca còn chạy được và ghi chính xác phần đang chờ. Đưa diff để mình duyệt trước khi commit hoặc push.


## 82. [TV2 · 09/12/2026 · Antigravity] PA#4 M6 — Chốt contract 11 (153/153) và chạy lại 2 lượt VNPAY Sandbox thật (30%/70%) với APP_NOW trống trên nền 5dfdfe5

```text
Làm ngay 2 việc đó đi
```

```text
xong 70%
```

## 83. [TV3 · 09/12/2026 · Codex] PA#4 M7 hồ sơ và kiểm bản nộp

Mình là Lê Công Minh Nhựt (TV3, MSSV 24120211). Giúp mình hoàn thành phần M7 của GradStudio PA4 trước 15:00 ngày 11/12/2026, giờ Việt Nam.

Làm trong repo GradStudio. Đọc AGENTS.md, rubric PA4 và mục 11.2–11.3 trong kế hoạch TV3. Mốc sau M6 là c8f7239. Xác nhận SHA ứng viên thực tế với Hưng và đối chiếu các thay đổi sau mốc đó trước khi dùng bằng chứng M6. Ghi nguyên văn prompt vào brief.md.

1. Viết SELF_ASSESSMENT_REPORT.md cho PA4 theo mẫu Classroom. Lập đủ 10 dòng theo rubric. Mỗi dòng ghi điểm tối đa, điểm tự nhận và bằng chứng trỏ tới file, test, check trong BACKEND.md hoặc commit cụ thể. Ghi rõ phần chưa đạt hoặc chưa xác minh. Tính lại tổng và gửi Hưng dùng cho tên 24120184-24120211-24120354_<tổng>.zip.

2. Rà đủ 10 mục BACKEND.md. Kiểm các dòng R1–R9 và S1–S5 có test và cách chạy từ seed mới. Đối chiếu kết quả diễn tập của Nhựt với lượt Kiệt kiểm lại contract 11 và hai giao dịch VNPAY Sandbox. Hoàn thiện mục 9 bằng link bài đăng hoặc phản hồi PO mà nhóm thực sự dựa vào, kèm quyết định tương ứng. Ghi rõ nguồn nào còn chờ xác nhận. Rà mục 10, AGENTS.md, brief.md và AI-LOG.md để hồ sơ khớp với bằng chứng.

3. Giải nén zip Hưng bàn giao vào thư mục mới. Kiểm thư mục .git, SHA từ git rev-parse HEAD, lịch sử từ git log --all, hai lockfile, source, test, hồ sơ và client/dist/. Đối chiếu tổng tự chấm trong zip với tên tệp. Rà manifest, .gitignore và lịch sử Git để xác nhận node_modules, env thật và upload runtime nằm ngoài gói nộp. Từ bản giải nén, dùng DB riêng để kiểm cài đặt, seed, start và mở client/dist qua proxy /api.

4. Kiểm marking.env do Kiệt bàn giao là tệp đính kèm riêng. So tên biến với server/.env.example rồi đối chứng nạp tệp và chạy VNPAY Sandbox với APP_NOW trống. Ghi tên biến và kết quả kiểm, giữ giá trị bí mật trong tệp cục bộ. Nếu chưa có zip, env hoặc link PO, hoàn thành phần kiểm được và ghi rõ đầu việc đang chờ ai.

Cuối lượt, ghi kết quả thực tế vào AI-LOG.md, chạy git diff --check và git diff -- server/test. Gửi mình diff để duyệt và biên bản kiểm độc lập của TV3 gồm SHA, tên zip, tổng điểm, kết quả kiểm hai tệp, bằng chứng và các lỗi còn mở. Gửi kèm SHA đã kiểm để Hưng đối chiếu khi chốt bản nộp ở M8.

## 84. [TV3 · 10/12/2026 · Codex] PA#4 — Ba xác nhận PO trước khi nộp

Mình là Nhựt, TV3 của GradStudio. Hãy áp dụng ba xác nhận mới của PO cho PA4 trước khi chốt bản nộp. Đọc AGENTS.md, kiểm tra origin/main và ghi SHA thực tế. Kiệt phụ trách Payments và giao diện khách ở mục 1–2. Mình phụ trách chi tiết booking Admin ở mục 3 và kiểm tích hợp. Chốt cùng chủ sở hữu trước khi sửa file dùng chung.

1. G7, G9 · R8 — Tiếp tục giao dịch đang chờ

Với cùng booking và cùng đợt cọc 30% hoặc trả 70%, thực hiện kiểm tra và tạo giao dịch trong cùng transaction. Nếu có khoản pending với giờ server trước expiresAt, POST tạo mới trả 409 CONFLICT, kèm thông báo “Bạn đang có một giao dịch chờ thanh toán đến HH:MM” và details.retryAt. Điều kiện chặn áp dụng xuyên cổng. Giao dịch đang chờ giữ nguyên ID, trạng thái và hạn.

Ở các màn thanh toán, hiện “Tiếp tục thanh toán” cho khoản còn hạn. Chủ booking phải tìm lại được đúng giao dịch từ server sau F5, mở tab khác hoặc quay lại sau khi mất mạng. Nút tiếp tục mở lại giao dịch cũ với cùng mã tham chiếu và hạn gửi cổng.

Cho tạo lượt mới ngay khi server xác minh kết quả hủy hoặc thất bại, hoặc khi đã tới expiresAt và booking vẫn đủ điều kiện. Đóng tab hoặc mất kết nối giữ khoản ở trạng thái chờ tới khi có kết quả xác minh hoặc hết hạn. Hạn trong DB, API và URL gửi cổng phải khớp. VNPAY Sandbox hiện dùng 15 phút theo cấu hình.

2. G7 · R4 — Hiện rõ tiền cọc đã nhận khi lịch bị trùng

Giữ booking ở “Chờ cọc 30%” với khoản cọc đã nhận được bảo lưu. Trên Lịch chụp của tôi, chi tiết booking và trang kết quả, dùng số tiền từ dữ liệu server để hiện thông báo như “Đã nhận cọc 540.000đ nhưng lịch vừa bị trùng. Studio sẽ liên hệ để đổi giờ.”

Ẩn nút cọc lại và kiểm API vẫn từ chối yêu cầu cọc thêm. Ca trùng chưa giữ slot, chưa sinh job hay nhắc lịch. Đối chứng Admin đổi sang giờ trống trên cùng mã booking và giữ nguyên số tiền cọc.

3. G10 · R8 — Bổ sung ghi chú hoàn tiền ở chi tiết Admin

Dùng lateCaptures[] hiện có trong chi tiết booking. Hiện nhãn “Nhận sau hạn”, số tiền và ghi chú “Studio xử lý hoàn tiền ngoài hệ thống”. Áp dụng cho cả cọc và khoản 70%. Tổng đã thanh toán của booking chỉ tính các khoản đã áp dụng. Phạm vi UI của lượt này là chi tiết booking Admin.

4. Contract, kiểm thử và bàn giao

Cập nhật contract trước theo AGENTS.md. Kiệt phụ trách 06-payments.md, mình rà 05-bookings.md và 10-admin-bookings.md. Ghi lý do dưới ## Changes. Khi đổi test cũ vốn tạo lượt mới để thay khoản còn hạn, dùng fixture lịch sử để giữ ca kiểm đối soát khoản cũ. Ghi ba xác nhận PO vào BACKEND.md mục 9 và gắn permalink khi có nguồn gốc.

Kiểm trên đúng bản tích hợp:

- Hai POST đồng thời cho từng đợt trả một 201 và một 409. Qua F5 và tab khác vẫn tiếp tục đúng giao dịch. Kiểm thêm ca cổng xác minh hủy, thất bại và ca đúng expiresAt.
- Cọc đúng hạn nhưng trùng lịch hiển thị đúng số tiền. API từ chối cọc lại. Admin khôi phục trên cùng mã booking.
- Khoản nhận tại hoặc sau hạn hiện đúng ở chi tiết Admin. Kết quả gửi lặp chỉ ghi một dòng đối soát. Booking và tổng tiền đã áp dụng giữ nguyên.

Chạy npm test offline, contract-check từ seed riêng cho các file bị tác động và build client. Kiểm hai khoản trên VNPAY Sandbox với APP_NOW trống. Cập nhật brief.md, AI-LOG.md và bằng chứng M7 theo SHA mới. Gửi mình diff, kết quả từng ca và việc còn chờ để duyệt trước khi commit hoặc push.

## 85. [TV3 · 10/12/2026 · Codex] PA#4 review PR #66

Hay doc review cua 2 thanh vien con lai va fix


## 86. [TV1 · 11/12/2026 · Antigravity] PA#4 M7 — Bổ sung 14 check độc lập BACKEND.md §5, quét ma trận API/S1/JWT và kiểm chứng APP_NOW

```text
Đọc `AGENTS.md`, `BACKEND.md`, `SELF_ASSESSMENT_REPORT.md`, `docs/api/README.md`, `server/.env.example`, `server/src/config.mjs` và `../PA4-rubric-express-back-end.pdf` (trang 4–7 và trang 12).

Tuân thủ tuyệt đối `AGENTS.md`: **không sửa `server/test/`, không sửa logic nghiệp vụ TV2/TV3, không viết lại lịch sử Git, không bịa permalink PO hay sandbox host, không commit/push/tạo PR — dừng lại trả diff và báo cáo để mình duyệt trước**.

### 1. Đồng bộ `main` và tạo nhánh
- Chạy `git fetch origin --prune`, chuyển về `main`, `git pull origin main` (xác nhận nền mới nhất `29a9240`), tạo nhánh `docs/pa4-tv1-m7-checks`.

### 2. Bổ sung các khối check chạy trực tiếp vào `BACKEND.md` §5 (*Rules and checks*)
Theo đúng yêu cầu rubric trang 5–6, máy chấm sẽ gửi từng check trong `Rules and checks` (dừng server → `npm run seed` → `npm start` trước từng check). Hiện `BACKEND.md` §5 chưa có cặp `HTTP/1.1` / `curl` / lệnh S2 mẫu.
- Giữ nguyên bảng tổng hợp hiện có ở §5, và bổ sung ngay phần **Ví dụ kiểm tra chạy độc lập từ seed mới** cho **đủ 14 mã (`R1–R9`, `S1–S5`)**:
  - Mỗi mã `R1–R9`, `S1`, `S3`, `S4`: viết theo dạng khối `http` giống `docs/api/` (đầy đủ request + response status/field). Nếu check cần trạng thái seed chưa có, đặt các request tạo trạng thái đó qua API ngay đầu check; **không phụ thuộc check trước**.
  - Riêng **R8**: minh họa bằng các ca từ chối được (sai chữ ký HMAC, sai số tiền, thiếu chữ ký, gửi lặp kết quả), và **ghi chú rõ trong file** theo đúng rubric rằng bước xác minh kết quả có chữ ký hợp lệ thuộc lượt Sandbox thật ở §8.1.
  - Riêng **S5**: viết bằng lệnh `curl` cụ thể cho 3 ca (file quá 5 MiB + 1 byte, HTML giả `photo.jpg` gửi `image/jpeg`, JPEG thật đặt tên `../../index.js`) kèm kết quả mong đợi.
  - Riêng **S2**: viết thành khối `sh` chạy được gồm: (a) lệnh quét lịch sử mọi nhánh kiểm `.env`/secret, và (b) lệnh khởi động server thiếu `JWT_SECRET` (thoát lỗi có thông báo `JWT_SECRET`, không `listening`).
- **Chạy kiểm chứng thực tế 100% các khối vừa viết** trên Express thật + PostgreSQL 17 tạm: **dừng server → `npm run seed` → `npm start` trước mỗi mã**, đối chiếu từng status/field trả về khớp đúng với khối ghi trong `BACKEND.md`.
- **Dọn nhất quán tài liệu (Điểm 4):**
  - Cập nhật dòng đầu `BACKEND.md` (đang ghi nền cũ `207f245`) và gộp gọn đoạn mở đầu §5 (đang để câu `41/42 PASS, 1 FAIL S2` của `207f245` ngay trước `42/42` của M6/M7) sao cho nhất quán với hiện trạng chốt mà không xóa bằng chứng lịch sử trong `AI-LOG.md`.
  - Ở `BACKEND.md` §9: **giữ nguyên** ghi chú `"permalink đang chờ"` cho những bài chưa có link gốc, không tự bịa URL.
  - Trong `AI-LOG.md`: nếu có heading `## 81.` cấp 2 bị lệch cấp so với `###`, cân nhắc đồng nhất hoặc báo rõ nếu giữ nguyên.

### 3. Chạy ma trận kiểm tra tự động (read-only đối với code, không sửa file ngoài phạm vi)
Dùng script tạm bên ngoài repo (xóa sau khi chạy) quét trên Express thật + PostgreSQL 17 tạm (seed sạch) cho 4 nhóm rủi ro máy chấm hay tự gửi:
1. **Validation & Error shape (Tiêu chí 1):** với mọi endpoint `POST`/`PUT`/`PATCH` trong `docs/api/README.md`, gửi: (a) JSON hỏng (`{broken`) → phải trả `400`, không `500`; (b) thiếu từng field bắt buộc / sai kiểu / vượt biên → `400` có `fields` đúng shape chung; (c) field lạ không khai báo → từ chối hoặc bỏ qua, không lưu; (d) ID không tồn tại → `404`.
2. **S1 SQLi (Tiêu chí 6):** gửi `' OR '1'='1` và `'; DROP TABLE users; --` vào sign-in và mọi tham số query search/filter/sort của mọi endpoint → xác nhận 0 phản hồi `500`, không rò dòng thừa.
3. **JWT & 5 biến thể token lỗi (Tiêu chí 5):** trên mọi route bảo vệ, gửi: (a) không token, (b) ký bằng secret sai, (c) `alg: none`, (d) token hết hạn, (e) token sửa payload → tất cả phải trả `401`; kiểm tra thêm các ca cross-role/cross-owner theo bảng S4 của rubric trang 4 (`403`/`404`).
- Lập bảng kết quả chi tiết: **nếu phát hiện lỗi nào ở module TV1** thì báo rõ file/dòng và đề xuất sửa (chưa tự sửa code nếu chưa rõ phạm vi, hoặc liệt kê riêng); **nếu thuộc TV2/TV3** thì ghi rõ request/response để báo chủ sở hữu xử lý, không tự sửa code TV2/TV3.

### 4. Kiểm chứng `APP_NOW` trong `node:22-slim` (lấy số liệu chốt Điểm 2)
- Trong container `node:22-slim` (Node 22, không dùng Node 20 host):
  1) Kiểm `process.loadEnvFile` khi `server/.env` copy từ `.env.example` (có `APP_NOW=2026-10-23T14:00:00+07:00`) rồi nối `APP_NOW=` vào cuối file → xác nhận `getServerNow(readConfig())` trả đồng hồ thực.
  2) Kiểm `npm run reminders` trên DB đã seed (với `APP_NOW=` trống ở ngày hiện tại tháng 12/2026) → xác nhận hành vi thực tế của R9 khi `APP_NOW=` trống (nhắc tháng 10 đến hạn gửi bình thường, chạy lặp không gửi trùng).
  3) Kiểm nhanh `server/test/gateway.test.mjs` có bao nhiêu ca phụ thuộc `APP_NOW` để nhóm cân nhắc hướng A (hỏi giảng viên về `APP_NOW=` trong `marking.env`) vs hướng B (tách đồng hồ thanh toán).

### 5. Nhật ký & dọn dẹp
- Ghi **mục tiếp theo (86)** vào `brief.md` (nguyên văn prompt này) và `AI-LOG.md` (đúng anchor `brief.md#L...`).
- Dọn sạch container PG17, uploads, script và file kiểm tạm; chạy `git diff --check`, `git status -sb` và `npm test` xác nhận còn nguyên **42/42 PASS**.
- Trả về: (a) bảng kết quả chạy thực tế 14 check mới trong `BACKEND.md` §5, (b) báo cáo toàn bộ ma trận quét API/S1/JWT (nêu rõ mọi lỗi phát hiện nếu có), (c) kết quả kiểm `APP_NOW` trong `node:22-slim`, và (d) `git diff --stat` để mình duyệt trước khi commit/mở PR.
```

## 87. [TV2 · 11–12/12/2026 · Antigravity] PA#4 PO 10/12 — Giao dịch pending duy nhất, tiền cọc trùng lịch, Sandbox hosts, marking.env & sửa review PR #68

```text
1. TV2 — Đặng Hoàng Tuấn Kiệt (@kikimeomeo)

  1. Bàn giao riêng tệp marking.env (bắt buộc — thiếu hoặc không chạy được thì R8 bị tính chưa làm):
      • Khai báo đúng tên biến theo server/.env.example (VNP_TMN_CODE, VNP_HASH_SECRET và thống nhất với nhóm/giảng viên về dòng APP_NOW= để chạy đồng hồ thực khi chấm R8).
      • Tuyệt đối không commit vào Git và không bỏ vào trong .zip; gửi riêng cho bạn (TV1) để đính kèm cạnh file .zip khi nộp Classroom và gửi cho TV3 chạy đối chứng.
  2. Bổ sung mục Sandbox hosts thực tế vào BACKEND.md §8.1:
      • Bắt log network thật của Chromium trong một lượt thanh toán VNPAY Sandbox live (từ lúc redirect tới cổng, qua bước chọn ngân hàng NCB/OTP đến lúc quay về
      http://localhost:4173/thanh-toan/ket-qua) để liệt kê đúng các host thật sự được gọi (gồm sandbox.vnpaytest.vn và host phụ/CDN nếu có — không suy đoán) để máy chấm mở proxy.
  3. Hoàn tất phần sửa theo 3 xác nhận PO ngày 10/12 (đang ghi còn mở ở SELF_ASSESSMENT_REPORT.md & AI-LOG.md mục 84–85):
      • Cập nhật docs/api/06-payments.md (## Changes trước code), sửa backend để 2 POST tạo payment đồng thời cùng đợt (30%/70%) trả một 201 và một 409 CONFLICT (Bạn đang có một
      giao dịch chờ thanh toán đến HH:MM + details.retryAt), cho khách tìm & tiếp tục giao dịch pending từ server sau F5 hoặc ở tab khác.
      • Bổ sung số tiền đã cọc (540.000đ) vào thông báo cọc trùng lịch trên màn Lịch chụp của tôi (client/).
      • Giữ npm test xanh 42/42 (không làm yếu test cũ trong gateway.test.mjs; nếu cần kiểm ca lượt cũ thì tách fixture lịch sử đúng theo trao đổi với Nhựt) và chạy lại 2 lượt VNPAY
      Sandbox thật (30%/70%) trên bản tích hợp mới.
  4. Rà nguồn PO (BACKEND.md §9) & kiểm zip độc lập (M7–M8):
      • Bổ sung permalink bài PO gốc (B2/B3/B4/BS.1, phản hồi 03/12 hoặc 10/12) nếu Kiệt còn lưu; không có thì giữ nguyên ghi chú chưa có permalink.
      • Sau khi bạn đóng zip ứng viên PA#4, giải nén độc lập để kiểm cấu trúc zip (có .git/ ẩn + client/dist/ mới, 0 node_modules/.env/marking.env/uploads runtime) và xác nhận
      marking.env khớp .env.example.
hiện tôi đang có những thứ trên cần fix/bổ sung, hãy lập ra kế hoạch để hoàn thành
```

```text
Làm theo cách A, đồng thời chạy các test theo góp ý nãy t đưa, chạy test đầy đủ, double check trước khi thông báo hoàn thành
```

```text
Tôi đã bật postgresql, hãy chạy full test và contract check còn lại
```

```text
1 -> 2
```

```text
hãy mở dev tool chrome và chạy các bài test đi
```

```text
Review kĩ cái của PR của Hưng r hẳn làm tiếp
```

```text
Mở PR luôn ngay bây giờ
```

```text
Sửa cái PR của tôi đi, Nhựt đã review r
```

## 88. [TV3 · 12/12/2026 · Codex] PA#4 kiểm độc lập trước khi nộp

Mình là Lê Công Minh Nhựt, TV3 GradStudio. Hãy hoàn tất phần review, tự chấm và kiểm độc lập bản nộp PA4 theo nhận xét của Hưng. Đọc AGENTS.md, kế hoạch TV3 §11.2–11.3 và trang 12 rubric. Ghi nguyên văn prompt vào brief.md.

1. Review hai PR

Review PR #67 trên head hiện tại. Đối chiếu 14 check R1–R9, S1–S5 trong BACKEND.md §5 với bằng chứng Hưng đã chạy từ seed riêng. Rà kết quả và phạm vi ma trận 302 ca trên SHA 29a9240. Nếu đạt, soạn nội dung Approve để mình gửi. Nếu có lỗi, ghi file, dòng, cách tái hiện và việc cần sửa.

Review PR sửa PO 10/12 của Kiệt khi mở. Ưu tiên ca hai yêu cầu thanh toán đồng thời trả một 201 và một 409 có giờ hết hạn, F5 tiếp tục đúng giao dịch, cọc trùng lịch hiện đúng số tiền và Admin thấy khoản nhận sau hạn cùng ghi chú hoàn tiền. Khi hai PR được gộp, rà mục 86 đang trùng trong brief.md và AI-LOG.md để giữ đủ hai lượt bằng chứng và cập nhật liên kết.

2. Chốt hồ sơ và điểm tự chấm

Đối chiếu SELF_ASSESSMENT_REPORT.md với mẫu PA4 trong Course documents trên Classroom nếu có. Chốt đủ 10 dòng theo rubric, bổ sung bằng chứng PR #67 và bản sửa PO của Kiệt, kèm SHA và link cụ thể. Ghi nhận các biến thể tên tác giả Nhut/Lê Công Minh Nhựt và Tuan Kiet/Đặng Hoàng Tuấn Kiệt, giữ lịch sử Git gốc.

Cập nhật BACKEND.md §9–§10 theo kết quả thực tế. Gắn permalink gốc các bài PO đã xác minh và ghi rõ nguồn nào còn thiếu. Tính lại điểm để khớp tên 24120184-24120211-24120354_<tổng>.zip.

3. Kiểm độc lập zip và marking.env trên bản ứng viên cuối

Giải nén zip Hưng bàn giao vào thư mục mới. Kiểm .git/, git rev-parse HEAD, git log --all, hai lockfile và client/dist/ đúng bản build. Rà manifest để xác nhận gói nộp sạch tệp rác, node_modules, upload runtime, env thật và secret.

Từ bản giải nén, chạy npm ci --ignore-scripts, npm test trên DB trống, rồi npm run seed và npm start trên DB riêng. Chạy HTTP contract-check cho từng file và các check §5 từ seed mới. Ghi số ví dụ thực tế sau khi gộp bản PO. Mở client/dist/ có sẵn trong zip bằng Vite preview và kiểm /api tới Express.

Nhận marking.env riêng từ Kiệt. So tên biến với server/.env.example, ghép cấu hình trong môi trường kiểm riêng và xác nhận APP_NOW= có hiệu lực. Dùng chính cấu hình đó chạy hai khoản 30% và 70% qua VNPAY Sandbox trên cùng SHA ứng viên. Lưu kết quả đã che thông tin bí mật.

4. Bàn giao cho Hưng

Ghi vào AI-LOG.md các lượt đã chạy thực tế. Gửi mình biên bản TV3 gồm kết luận review, SHA HEAD lấy từ zip, tên zip, tổng điểm, kết quả kiểm hai tệp và việc còn chờ ai. Nếu sửa hồ sơ làm đổi SHA hoặc tổng điểm, đối chiếu lại gói mới trước khi xác nhận bàn giao. Gửi diff và kết luận review để mình duyệt.

## 89. [TV3 · 12/12/2026 · Codex] PA#4 gửi review và mở PR hồ sơ

Giờ review 2 PR $humanizer:humanizer, commit mỗi file 1 commit, push, tạo PR, mô tả PR, yêu cầu thành viên liên quan review $humanizer:humanizer

## 90. [TV3 · 12/12/2026 · Codex] PA#4 đồng bộ hồ sơ sau review PR #69

Xem review của Hưng và Kiệt và cập nhật, resolve conflict với main, comment lại trên PR khi hoàn thành $humanizer:humanizer

## 91. [TV1 · 14/12/2026 · Antigravity] PA#4 M8 — Chốt Option B3 (`APP_NOW=` mặc định), đồng bộ `SELF_ASSESSMENT_REPORT.md` và kiểm gói nộp cuối

```text
Vậy theo B3 nhé , và tôi bạn nghĩ Self_assessment có thể chấm là 95 có khả thi không
```

```text
tôi check chỉ có các file như vayak thôi, bạn hãy check và sửa SELF-ASESSment giống với các PA trước nhé, nếu không ràng buộc gì quá rõ ràng
```

## 92. [TV1 · 15/12/2026 · Codex] PA#4 — Sửa bốn lỗi giao diện sau audit Chrome

```text
Bạn hãy tiến hành sửa cả 4 lỗi P1 và P2 theo khung prompt vừa đề xuất trên nhánh riêng từ main, kiểm thử lại Chrome ở 3 kích thước và báo cáo kết quả trước khi commit/push nhé, chưa đóng ZIP mới., thực hiện theo khung prompt nhé
```

```text
Bạn tạm commit giúp tôi nhé, khoan hẳn push
```

#### Tiếp mục 92 — Review, merge và chốt hồ sơ PA#4

**Yêu cầu nguyên văn theo thứ tự thực hiện**

```text
Bạn hãy push nhánh fix/pa4-tv1-ui-a11y và tạo PR vào main, ghi rõ 4 lỗi đã sửa cùng kết quả kiểm thử, tag Kiệt và Nhựt review giúp tôi nhé. Chờ CI xanh rồi báo lại, chưa merge hay đóng ZIP mới.
```

```text
Bạn hãy kiểm tra lại PR #71 xem Kiệt và Nhựt đã approve chưa, có góp ý nào cần tôi xử lý không nhé. Nếu cả hai đã duyệt và CI vẫn xanh thì merge giúp tôi, chưa đóng ZIP mới nhé.
```

```text
Nhựt đã đồng ý approve rồi nhé mà không trên PR, ổn thì bạn tiến hành Merge và đóng gói thành zip đè lên file 92 điểm zip cũ giúp tôi  nhé
```

```text
Bạn hãy cập nhật SELF_ASSESSMENT_REPORT.md theo góp ý của Kiệt cho khớp với mục 92 và PR #71, giữ nguyên điểm 92/100, sau đó đóng gói lại ZIP giúp tôi nhé, nhớ phần ghi prompt phải theo thiết kế bạn đề xuất nhé
```

**Khung prompt 7 phần cho lượt cập nhật hồ sơ** (diễn giải yêu cầu cuối)

1. **Bối cảnh** — PR #71 đã merge vào main tại `25101ff`. Kiệt đề nghị cập nhật các mốc trong báo cáo tự chấm.
2. **Mục tiêu** — Đồng bộ báo cáo với mục 92 và PR #71, giữ 92/100 và thay bản ZIP cũ.
3. **Phạm vi** — Chỉ cập nhật `SELF_ASSESSMENT_REPORT.md`, `brief.md`, `AI-LOG.md` và gói nộp.
4. **Ràng buộc** — Giữ nguyên điểm từng tiêu chí, mã nguồn và lịch sử Git. Giữ `marking.env` bên ngoài ZIP. Không đưa thư mục phụ thuộc, tệp môi trường thật hoặc ảnh tải lên vào gói.
5. **Thực hiện** — Dẫn đúng bằng chứng cho PR #70 và #71, cập nhật phạm vi mục 45–92 và PR #45–#71. Đóng gói thư mục GradStudio gồm cả `.git/` và `client/dist/` đã build.
6. **Kiểm chứng** — Cộng lại 10 tiêu chí, kiểm tra liên kết, giải nén thử, đối chiếu nội dung với thư mục làm việc, kiểm CRC và tính toàn vẹn Git trước khi thay ZIP.
7. **Bàn giao** — Trả đường dẫn gói nộp, kết quả kiểm tra, trạng thái Git và các giới hạn còn lại.

## PA#5

### P5-03 · [TV3 · 17/12/2026 · Codex] Timeline AGENTS.md

```text
Thực hiện P5-03 cho GradStudio, hạn 21:00 ngày 17/12/2026, giờ Việt Nam. Tôi là TV3 Nhựt. TV2 Kiệt review. Dùng SHA nền <SHA_PA5> Hưng bàn giao. Đọc mục P5-03 trong ke-hoach-PA5/TV3-harness-minh-chung-tu-cham.md và yêu cầu Rules file timeline trong rubric PA5.

Mục tiêu là làm một bản nháp cho mục 4 của HARNESS.md, có một dòng cho mỗi lần thay đổi AGENTS.md từ lúc tạo file đến SHA nền. Tra cứu Git và trả bản nháp Markdown trong chat.

1. Lấy lịch sử file và đọc từng diff.

   git -C GradStudio log --follow --format="%H | %as | %an | %s" "<SHA_PA5>" -- AGENTS.md
   git -C GradStudio log --follow -p "<SHA_PA5>" -- AGENTS.md

   Nếu SHA nền là aa92db2, lượt rà trước thấy 11 commit qua --follow, bắt đầu từ 384b437. Dùng con số đó để đối chiếu và lấy kết quả thực tế trên SHA Hưng giao làm nguồn.

2. Đi theo ngày cũ đến mới. Với mỗi lần sửa, ghi ngày, tác giả, SHA đầy đủ và nội dung quy tắc được thêm, đổi hoặc bỏ. Nêu phần trước và sau nếu cần để thấy thay đổi cụ thể. Mở diff để xác nhận nội dung thay đổi, kể cả khi tiêu đề commit chỉ nói về nhật ký hoặc setup.

3. Tìm lý do có nguồn cho từng dòng từ AI-LOG.md, brief.md, sự cố hoặc quyết định nhóm. Ưu tiên kiểm hai mối liên hệ này trực tiếp.
   - 6b5b394 đổi payload ví dụ trả lời proposal từ status sang decision. Đối chiếu diff và mục [TV3] 16 ở phần PA3 của AI-LOG.md.
   - 879f2b6 thêm test ID nhắc lịch vào lệnh shared regression. Đối chiếu mục [TV2] 29, mục [TV1] 30 và commit CI 7437699.
   - Kiểm thêm c7cc6ea để mô tả lần rules chuyển sang nền Express/PostgreSQL. Ghi lý do theo tài liệu setup nếu nguồn cho thấy đây là quyết định của nhóm.

4. So số dòng timeline với danh sách commit ở bước 1. Khi thiếu lý do, giữ dòng thay đổi đã xác minh và ghi rõ nguồn còn thiếu. Kiểm riêng hai dòng liên kết với AI-LOG để Kiệt có thể mở cả diff lẫn mục nhật ký.

Trả một bảng theo mẫu:
| Ngày | Mốc | Tác giả | SHA | Quy tắc thêm, sửa hoặc bỏ | Lý do và nguồn đối chứng |

Sau bảng, ghi SHA nền, tổng số dòng, hai liên kết rules → AI-LOG đã kiểm và các dòng Kiệt cần xem thêm. Bản nháp phải đủ cụ thể để đưa vào HARNESS.md ở P5-12.
```

Yêu cầu tiếp theo

```text
commit moi  file 1 commit
```

```text
Tao PR voi ten Le Cong Minh Nhut, email github, mo ta PR, yeu cau review $humanizer:humanizer
```

#### Sửa theo review của Kiệt trên PR #72

```text
Hãy đọc review của thành viên 2 và fix lỗi.
```

### 93. [TV2 · 17/12/2026 · Antigravity] PA#5 P5-02 — Đối chiếu AI-LOG.md qua các mốc PA#2–PA#4

```text
Tôi là TV2 (Đặng Hoàng Tuấn Kiệt - 24120354). Hãy thực hiện và rà soát trọn vẹn Mốc M0 — đầu việc P5-02 (Đối chiếu AI-LOG.md qua các mốc PA#2–PA#4) theo đúng kế hoạch trong ke-hoach-PA5/TV2-test-ai-log-dong-goi.md trên nền origin/main (aa92db2):

1. Tạo nhánh mới `docs/pa5-tv2-p5-02` từ `origin/main` (`aa92db2`), giữ nguyên các file code/test/contract và không chỉnh `HARNESS.md` (tránh xung đột với PR #72 của TV3).
2. Quét và đối chiếu lại trực tiếp `AI-LOG.md` và `brief.md` của 3 bản ZIP nộp thực tế đang đặt tại `d:\Ki5\WEB\` (`24120184-24120211-24120354_97.zip` PA#2, `_98.zip` PA#3, `_92.zip` PA#4) với `origin/main`:
   - Lập bảng đầy đủ: mốc, tệp lưu, SHA `HEAD`, số dòng/số mục, tác giả Git từng mốc (tách rõ TV1/TV2/TV3 và ghi nhận các biến thể tên/email), tình trạng đối chiếu từng dòng (nêu rõ 2 dòng khác của PA#2 tại commit `2be3286` và xác nhận PA#3/PA#4 khớp 100% prefix).
   - Đối chiếu `Changed` và `Rejected` với `git diff` thật cho các mục tiêu biểu sẽ đưa vào Self-review/HARNESS PA#5 (PA#3 mục 26 & 29–30 [`84a9c34`, `879f2b6`, `7437699`], PA#4 mục 69 [`7eb74c9`], mục 70–71 [`8e97ad5` → `a8367a6`], mục 88 [`73c3a5d`], mục 92 [`28ed3ad`]).
   - Ghi nhận rõ không có sai lệch sự thật cần viết lại mục cũ; giữ nguyên 100% nội dung PA#2–PA#4 đã nộp.
3. Nối nguyên văn prompt này vào `brief.md` (dưới `## PA#5`) và ghi mục `P5-02` đầy đủ (`Tool`, `Request`, `Changed`, `Rejected`, `Checked`, `Commits` + bảng đối chiếu) vào `AI-LOG.md` (dưới `## PA#5`), kiểm tra mọi đường dẫn/anchor/SHA và chạy `git diff --check`, `git diff -- server/ client/ docs/api/ HARNESS.md` trống.
4. Commit tách từng file (1 commit `brief.md`, 1 commit `AI-LOG.md` với đúng author `Đặng Hoàng Tuấn Kiệt <24120354@student.hcmus.edu.vn>`), push lên `origin/docs/pa5-tv2-p5-02` và mở Pull Request vào `main` mời TV1 (`@LqHung06`) review và TV3 (`@lecongminhnhut`) tham chiếu.
```

<a id="p5-04-tv1-94"></a>

### 94. [TV1 · 17/12/2026 · Antigravity CLI + OpenAI Codex] PA#5 P5-04 — Chốt môi trường chạy sạch (Phase 1.1–1.5E.4)

> **Ghi chú biên tập.** TV1 duyệt bỏ khoảng trắng cuối dòng và chuẩn hóa đường dẫn máy cá nhân. Đường dẫn trong repo tính từ thư mục gốc GradStudio. `[LOCAL_PATH]` thay cho thư mục làm việc bên ngoài repo. Các bản nguồn được giữ riêng. Số 93 trong lời nhắc cũ là số dự kiến.

> Phân loại nguồn theo quy ước minh bạch hồ sơ: **Loại A** = Prompt yêu cầu gốc do TV1 gửi; **Loại B** = Yêu cầu bổ sung / review kỹ thuật của TV1 (kèm tham vấn Codex); **Loại C** = Phản hồi phê duyệt cho phép thực thi; **Loại D** = Nội dung assistant đề xuất được người dùng duyệt tham chiếu (không gán là prompt người dùng tự viết).

#### Phase 1.1 — Khảo sát môi trường và thiết kế chạy sạch

**Lượt 1.1 [Loại A — Yêu cầu gốc của TV1]:**

````text
# GradStudio PA#5 — TV1 — P5-04 — Phase 1.1
# Khảo sát môi trường và thiết kế quy trình chạy sạch

## 1. Context — Bối cảnh

Tôi là Lê Quốc Hưng, MSSV 24120184, TV1 của nhóm
GradStudio.

Repository:
Web/PA5/GradStudio

Baseline PA5:
aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d

Task hiện tại:
P5-04 — Chốt môi trường chạy sạch.

Reviewer: TV3 — Lê Công Minh Nhựt.
Deadline nội bộ: 18/12/2026 lúc 20:00.

PA5 đánh giá harness, khả năng tái lập môi trường,
quality gates, AI workflow và lịch sử Git.

Hãy đọc lại các tài liệu liên quan:

- PA5-rubric-harness-and-ai-dossier.pdf
- ke-hoach-PA5/TV1-nen-tang-gates-ci.md
- ke-hoach-PA5/TV2-test-ai-log-dong-goi.md
- AGENTS.md
- HARNESS.md
- BACKEND.md, đặc biệt mục 2
- FRONTEND.md
- server/.env.example
- server/package.json và package-lock.json
- client/package.json và package-lock.json
- server/test/README.md
- server/test/support/
- server/src/config.mjs
- server/src/start.mjs
- server/src/seed.mjs
- client/vite.config.*
- .github/workflows/ci.yml
- .gitignore

## 2. Objective — Mục tiêu

Khảo sát hiện trạng môi trường GradStudio và thiết kế
quy trình chạy sạch, có thể tái lập trên máy thành viên
khác hoặc môi trường CI.

Xác định đầy đủ điều kiện cần thiết trước khi thực hiện
cài đặt và kiểm thử thực tế ở Phase 1.2–1.4.

## 3. Scope — Phạm vi

Chỉ thực hiện khảo sát và phân tích thuộc phạm vi
P5-04 của TV1.

Kiểm tra:

- Git baseline và working tree.
- Node.js 22 và npm.
- Docker và PostgreSQL 17.
- Dependency và lockfile hai package.
- Biến môi trường cần thiết.
- Cơ chế khởi tạo database.
- Cơ chế hoạt động của HTTP test suite.
- Quy trình seed và start Express.
- Cơ chế build React và Vite proxy.
- Cơ chế quản lý uploads.
- Khả năng chạy độc lập với dịch vụ bên ngoài.

Phân biệt môi trường test, demo và CI.

## 4. Constraints — Ràng buộc

- Chưa chỉnh sửa file trong repository.
- Chưa cài hoặc nâng cấp dependency.
- Chưa chạy npm ci, npm test, seed hoặc build.
- Chưa tạo container hoặc database mới.
- Không thay đổi database và container hiện có.
- Không đọc hoặc hiển thị giá trị secret thực tế.
- Không sử dụng marking.env.
- Không sửa test, contract hoặc business logic.
- Chưa triển khai formatter, lint hoặc CI.
- Không git add, commit, push, merge hoặc tạo tag.
- Không ghi nhận PASS cho các kiểm tra chưa chạy.
- Không thay đổi tài liệu kế hoạch gốc.

## 5. Implementation — Các bước thực hiện

Bước 1:
Kiểm tra Git, SHA hiện tại và các thay đổi so với
baseline PA5.

Bước 2:
Kiểm kê phiên bản Node.js, npm, NVM, Docker,
PostgreSQL và các công cụ cần thiết hiện có.

Bước 3:
Đối chiếu package.json với lockfile, scripts,
engines và các yêu cầu cài đặt của hai package.

Bước 4:
Phân tích các biến môi trường mà ứng dụng thực sự đọc.

Lập bảng gồm:
- Tên biến.
- Mục đích.
- Bắt buộc hay tùy chọn.
- Phạm vi test, demo hoặc CI.
- Nguồn khai báo trong mã.
- Đề xuất sử dụng trong môi trường tạm.

Không ghi giá trị bí mật.

Bước 5:
Phân tích cách HTTP test suite tạo và dọn schema,
cách kết nối PostgreSQL, quản lý uploads, fixture,
payment và SMTP trong quá trình test.

Bước 6:
Đề xuất phương án tạo môi trường sạch dựa trên
repository thực tế, ưu tiên:

- Node.js 22.
- PostgreSQL 17.
- Bản export tạm từ SHA đã xác nhận.
- DB test và DB demo riêng biệt.
- Thư mục uploads độc lập.
- Không phụ thuộc node_modules hoặc dist hiện có.
- Có phương án cleanup khi thành công hoặc thất bại.

Bước 7:
Đề xuất thứ tự lệnh cho các Phase tiếp theo,
phân biệt rõ lệnh setup, gate, smoke test và cleanup.

## 6. Verification — Tiêu chí kiểm chứng

- Mỗi kết luận kỹ thuật phải có căn cứ từ file,
  dòng mã, cấu hình hoặc output thực tế.
- Đối chiếu môi trường hiện có với yêu cầu PA5.
- Xác định các dependency còn thiếu hoặc không phù hợp.
- Xác định rủi ro làm ảnh hưởng dữ liệu hiện tại.
- Phân biệt kết quả đã kiểm tra với đề xuất chưa chạy.
- Chạy git status -sb, git diff --stat,
  git diff --check và git diff -- server/test
  sau khi khảo sát.
- Xác nhận không phát sinh thay đổi repository.

## 7. Deliverables — Kết quả bàn giao

Báo cáo bằng tiếng Việt gồm:

1. Trạng thái Git và SHA.
2. Bảng kiểm kê môi trường hiện tại.
3. Bảng dependency và scripts.
4. Ma trận biến môi trường.
5. Phân tích cơ chế hoạt động của test suite.
6. Phương án chạy sạch được đề xuất và lý do lựa chọn.
7. Danh sách rủi ro và biện pháp xử lý.
8. Thứ tự lệnh dự kiến cho Phase 1.2–1.4.
9. Điều kiện nghiệm thu P5-04.
10. Nội dung AI-LOG đề xuất cho Phase 1.1 với
    Tool, Request, Changed, Rejected, Checked và Commits.

Giữ nguyên văn prompt thực tế để phục vụ brief.md.
Nếu không có thay đổi mã hoặc commit, ghi rõ điều đó.
Không tạo bằng chứng hoặc quyết định giả.

Dừng sau Phase 1.1 để tôi review.
Chưa tự động chuyển sang Phase 1.2., nêu ra những gì tôi có thể duyệt để reject hoặc approve nhé
````

#### Phase 1.2 — Khởi tạo Docker cô lập và cài sạch dependencies

**Lượt 1.2.1 [Loại C + B — Phê duyệt phương án Phase 1.1 & yêu cầu soạn prompt Phase 1.2]:**

````text
Tôi duyệt phương án triển khai P5-04 như sau:

1. Chọn phương án A, chạy toàn bộ trên Docker với
node:22-slim và postgres:17. Sử dụng Docker network
riêng và môi trường tạm, tách DB test và DB demo.
Express và Vite chạy chung Node container để giữ
nguyên cấu hình proxy hiện tại.

2. Thực hiện cài đặt cả client và server.
Server sử dụng npm ci --ignore-scripts.
Client sử dụng npm ci theo lockfile hiện có.
Kiểm chứng production build, Vite preview và
GET /api/services thông qua proxy.

3. Thực hiện seed hai lần, kiểm tra idempotency,
start Express và smoke test tích hợp.
Bổ sung Mailpit nội bộ để kiểm chứng reminder
dispatcher khi có dữ liệu phù hợp.
Không sử dụng SMTP thật, VNPAY thật hoặc marking.env.

4. Sử dụng một nhánh riêng cho toàn bộ P5-04,
dự kiến chore/pa5-tv1-p5-04-clean-env và một PR
sau khi hoàn thành Phase 1.5.

Lưu nguyên văn prompt và ghi nhận AI-LOG theo từng
Phase ngay khi hoàn thành. Phối hợp với TV2 về
quyền sở hữu nhật ký. Tách commit theo nội dung
thực tế và giữ nguyên lịch sử cũ.

Mọi lượt kiểm thử phải thực hiện trên bản sạch
có SHA xác định, lưu output thật và exit code.
Dọn tài nguyên tạm kể cả khi kiểm thử thất bại.

Chưa tự ý tạo branch, commit, push hoặc PR.

Hãy hoàn thiện báo cáo Phase 1.1 dựa trên các
quyết định trên, chuẩn bị nội dung nhật ký và
đề xuất prompt Phase 1.2 để tôi review.

Chưa triển khai Phase 1.2.
````

**Lượt 1.2.2 [Loại C — Phê duyệt thực thi theo prompt Phase 1.2 assistant đề xuất]:**

````text
ok theo prompt đi nhé, và hiện đã có mục reject chưa
````

**Tham chiếu 1.2 [Loại D — Prompt Phase 1.2 do assistant đề xuất và được TV1 duyệt tại Lượt 1.2.2]:**

````text
# GradStudio PA#5 — TV1 — P5-04 — Phase 1.2
# Thiết lập môi trường Docker cô lập và cài sạch dependencies trên bản export `aa92db2`

## 1. Context — Bối cảnh

Tôi là Lê Quốc Hưng, MSSV 24120184, TV1 nhóm GradStudio.
Repository: `Web/PA5/GradStudio`
Baseline PA5 đã xác nhận: `aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d`

Ở Phase 1.1 đã duyệt phương án chạy sạch:
- Sử dụng Docker 100% với `node:22-slim` (`be979e5523c7`) và `postgres:17` (`97fb53376be3`).
- Tách mạng Docker riêng (`--internal` cho bước test/chạy độc lập; egress tạm chỉ cho `npm ci`) và tách hai DB `gs_test` / `gs_demo` (tránh cổng host `5432`/`1025`/`8025` đang bị `wikicook-*` chiếm và bỏ qua Node 20 / `~/.npmrc` của host).
- Cài `server/` bằng `npm --prefix server ci --ignore-scripts` và `client/` bằng `npm --prefix client ci`.

## 2. Objective — Mục tiêu

Thiết lập xong workspace sạch trong thư mục tạm từ `git archive` của `aa92db2`, dựng container `postgres:17` với 2 DB `gs_test` và `gs_demo`, cài sạch `server/` và `client/` theo lockfile trên `node:22-slim`, ngắt mạng ngoài của hạ tầng sạch và xác nhận môi trường sẵn sàng cho Phase 1.3 (test & build).

Dừng sau Phase 1.2 để review kết quả cài đặt và cấu hình trước khi chạy gate Phase 1.3.

## 3. Scope — Phạm vi

Chỉ thực hiện phần dựng môi trường & cài sạch Phase 1.2:
1. Kiểm tra lại baseline `aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d` và sạch working tree của `PA5/GradStudio`.
2. Export mã nguồn sạch bằng `git archive` ra thư mục tạm ngoài repo (`/tmp/gs-p5-04-...`), kèm thư mục tạm `uploads` và `logs` ngoài repo.
3. Tạo Docker network nội bộ (`--internal`) và network egress tạm thời để `npm ci`.
4. Khởi động container `postgres:17` (không map port `5432` ra host), xác nhận sẵn sàng và tạo 2 database riêng `gs_test` và `gs_demo`.
5. Chạy container `node:22-slim` (với `--user` khớp host UID/GID) để thực thi:
   - `node -v && npm -v`
   - `npm --prefix server ci --ignore-scripts`
   - `npm --prefix client ci`
6. Ngắt kết nối network egress khỏi container/mạng kiểm thử sau khi `npm ci` hoàn tất; kiểm tra không còn phụ thuộc mạng ngoài.
7. Lưu lại log thật và exit code của từng lệnh vào thư mục log tạm ngoài repo.

## 4. Constraints — Ràng buộc

- **Chưa chạy `npm --prefix server test`, `npm --prefix client run build`, `npm run seed`, `start` hoặc Mailpit smoke** (thuộc Phase 1.3 và Phase 1.4).
- **Chưa tạo branch, commit, push hay PR** (nhánh `chore/pa5-tv1-p5-04-clean-env` chỉ tạo khi được yêu cầu ghi nhận thay đổi tài liệu/hướng dẫn).
- Không sửa bất kỳ file nào trong `PA5/GradStudio`, không sửa `package.json`, `package-lock.json`, `server/test/`, `AGENTS.md`, `HARNESS.md`, `brief.md` hay `AI-LOG.md` ở Phase 1.2 (chỉ chuẩn bị bản nháp AI-LOG Phase 1.2 để review).
- Không đọc hoặc sử dụng `marking.env`, không chạm `wikicook-db-1`, `wikicook-mailpit-1` hay bất kỳ container/DB đang chạy sẵn nào trên host.
- Không gắn `--ignore-scripts` cho `client/`; giữ nguyên cơ chế làm sạch: nếu Phase 1.2 **thất bại**, phải lưu nguyên log lỗi và exit code rồi **dọn sạch ngay** mọi container/network/thư mục tạm đã tạo trong Phase 1.2 (hoặc nếu thành công và cần giữ sang Phase 1.3 hay dọn luôn theo lệnh người dùng thì ghi rõ trạng thái đang giữ/đã dọn).

*(Lưu ý cho phần review ngay bên dưới: cần chốt bạn muốn **giữ container `postgres:17` + thư mục `/tmp/gs-p5-04-...` qua Phase 1.3** hay **dọn ngay cuối Phase 1.2** rồi Phase 1.3 dựng lại từ đầu.)*

## 5. Implementation — Các bước thực hiện

Bước 1: Xác nhận `git rev-parse HEAD` tại `PA5/GradStudio` là `aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d`, working tree sạch.
Bước 2: Tạo workspace tạm `$WORK_ROOT=/tmp/gs-p5-04-...` (`app/`, `uploads/`, `logs/`) và export `git archive --format=tar aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d | tar -x -C "$WORK_ROOT/app"`. Xác nhận trong `$WORK_ROOT/app` không có `node_modules/`, `client/dist/`, `server/.env`.
Bước 3: Tạo Docker network nội bộ (`--internal`) và khởi động `postgres:17` trên network đó; tạo database `gs_test` và `gs_demo`, ghi output `SELECT version();` và `\l` vào log.
Bước 4: Dùng `node:22-slim` (gắn network có egress tạm trong lúc cài, `--user "$(id -u):$(id -g)"`) chạy lần lượt:
- `node -v && npm -v`
- `npm --prefix server ci --ignore-scripts`
- `npm --prefix client ci`
Lưu đầy đủ stdout/stderr và exit code từng lệnh vào `$WORK_ROOT/logs/`.
Bước 5: Ngắt/xóa network egress tạm ngay sau khi `npm ci` kết thúc; kiểm tra nhị phân `esbuild` và sự hiện diện sạch của `server/node_modules` và `client/node_modules` trong bản export bằng container ở chế độ không có Internet.
Bước 6: Nếu có bước nào lỗi -> ghi nhận log lỗi + exit code, thực thi `cleanup` xóa sạch container/network/tệp tạm và dừng báo lỗi. Nếu thành công -> báo cáo trạng thái tài nguyên tạm đang hoạt động (hoặc đã dọn theo lựa chọn review) và kiểm lại `git status -sb` trên repo gốc.

## 6. Verification — Tiêu chí kiểm chứng

- Có output thật + exit code của: `git archive`, `node -v`, `npm -v`, `postgres:17` (`SELECT version()` & `\l`), `npm --prefix server ci --ignore-scripts`, `npm --prefix client ci`.
- Xác nhận repo gốc `PA5/GradStudio` vẫn có `git status -sb` sạch, `git diff --stat` trống, `0` container mới map port ra host.
- Không có giá trị secret nào trong log.

## 7. Deliverables — Kết quả bàn giao

Báo cáo tiếng Việt gồm:
1. Thông tin SHA export, đường dẫn workspace tạm và cấu hình mạng/DB (`gs_test`, `gs_demo`).
2. Phiên bản thực tế trong container (`Node`, `npm`, `PostgreSQL 17`).
3. Bảng lệnh cài đặt Phase 1.2 kèm stdout tóm tắt, thời gian chạy và **exit code thật**.
4. Trạng thái container/network/tệp tạm sau Phase 1.2 và trạng thái sạch của repo gốc.
5. Bản nháp mục `AI-LOG` cho Phase 1.2 (`Tool`, `Request`, `Changed`, `Rejected`, `Checked`, `Commits`) để tôi duyệt trước khi ghi nhật ký và sang Phase 1.3.
````

#### Phase 1.3 — Kiểm chứng HTTP tests và frontend production build offline

**Lượt 1.3.1 [Loại C + A — Duyệt Phase 1.2, 5 quyết định chốt & prompt Phase 1.3 gốc của TV1]:**

````text
Tôi đã review kết quả Phase 1.2 và chốt các quyết định
cho P5-04 như sau:

1. Approve Phase 1.2.

Chấp nhận kết quả cài sạch trên bản export tại SHA
aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d.

Ghi nhận Node v22.23.5, npm 10.9.9, PostgreSQL 17.12,
server ci --ignore-scripts exit 0, client ci exit 0,
esbuild offline 0.28.2 và kết nối thành công tới
gs_test, gs_demo.

Ghi bổ sung kết quả đối chiếu bản export với baseline
và trạng thái repository gốc sạch.

2. Approve bản nháp AI-LOG [93] Phase 1.1 và 1.2.

Đồng ý các phương án đã loại bỏ trong Rejected.
Phân biệt rõ quyết định kỹ thuật với lỗi do assistant.

Tạm giữ số mục [93] dưới dạng dự kiến.
Lưu ngay prompt nguyên văn, bản nháp có ngày và bằng
chứng bên ngoài repository, phối hợp TV2 Kiệt trước
khi cập nhật brief.md và AI-LOG.md chính thức.

3. Approve Option 1.

Giữ gs-p5-04-pg, network internal gs-p5-04-net và
/tmp/gs-p5-04-20261217 để tiếp tục Phase 1.3 trên
đúng bản đã cài.

Không cấp lại Internet và không thay đổi dependency.

Nếu có bước lỗi, lưu log và bằng chứng đã che thông
tin nhạy cảm trước khi cleanup. Nếu thành công, giữ
môi trường tới khi kết thúc Phase 1.4 rồi cleanup.

Không xóa transcript cần thiết cùng thư mục thử nghiệm.

4. Approve Option A.

Chỉ soạn prompt Phase 1.3 theo khung 7 phần để tôi
review trước, chưa thực thi.

Phạm vi Phase 1.3 gồm:

- Preflight môi trường và SHA.
- npm --prefix server test offline trên gs_test.
- Kiểm tra gs_demo có 0 bảng trước và sau test.
- Kiểm tra schema test và uploads tạm tồn dư.
- npm --prefix client run build offline.
- Kiểm tra production build artifacts.
- Lưu số test pass/fail/skip/todo/cancelled,
  exit code và transcript thật.
- Kiểm tra Git diff và lockfile không thay đổi.

Chưa thực hiện seed, start Express, Vite preview,
proxy smoke và Mailpit của Phase 1.4.

5. Approve Option 1.

Ghi nhận nguyên trạng cảnh báo npm ci gồm 2 high
phía server và 1 critical phía client.

Không chạy npm audit fix, không tự nâng dependency,
không sửa package.json hoặc package-lock.json
trong P5-04.

Đưa việc đánh giá dependency vào danh sách cần
review riêng trước khi khóa bản nộp.

Chưa tự ý git add, commit, push, tạo branch hoặc PR.

Hãy tổng hợp các quyết định trên và đề xuất prompt
Phase 1.3 để tôi duyệt. Dừng trước khi thực thi., prompt: # GradStudio PA#5 — TV1 — P5-04 — Phase 1.3
# Kiểm chứng backend HTTP tests và frontend production build offline

## 1. Context — Bối cảnh

Tôi là Lê Quốc Hưng — 24120184 — TV1 của nhóm GradStudio.

Repository chính:
Web/PA5/GradStudio

Task hiện tại:
P5-04 — Chốt môi trường chạy sạch.

Reviewer: TV3 — Lê Công Minh Nhựt.
Deadline nội bộ: 18/12/2026 lúc 20:00.

Baseline PA5:
aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d

Phase 1.1 và Phase 1.2 đã được tôi review và chấp nhận.

Môi trường Phase 1.2 được giữ lại:

- Thư mục tạm: /tmp/gs-p5-04-20261217
- Bản export: /tmp/gs-p5-04-20261217/app
- Logs: /tmp/gs-p5-04-20261217/logs
- Docker image: node:22-slim
- Node.js: v22.23.5
- npm: 10.9.9
- PostgreSQL: 17.12
- PostgreSQL container: gs-p5-04-pg
- Docker network: gs-p5-04-net (--internal)
- Database test: gs_test
- Database demo: gs_demo

Kết quả Phase 1.2 đã được duyệt:

- Server npm ci --ignore-scripts: exit 0.
- Client npm ci: exit 0.
- esbuild 0.28.2 hoạt động offline.
- Kết nối PostgreSQL tới cả hai database thành công.
- gs_test và gs_demo đều chưa có bảng ứng dụng.
- Bản export khớp 324 file tracked của baseline.
- Repository gốc sạch, không có diff.
- Network có Internet dùng cho npm ci đã được dọn.

Đã ghi nhận cảnh báo npm ci:
- Server: 2 high severity vulnerabilities.
- Client: 1 critical severity vulnerability.

Các cảnh báo trên sẽ được đánh giá riêng, không xử lý
dependency trong P5-04.

Trước khi thực hiện, đọc lại:

- AGENTS.md
- Kế hoạch TV1 và TV2 của PA5
- BACKEND.md mục 2
- server/package.json
- client/package.json
- server/src/config.mjs
- server/test/README.md
- server/test/support/
- client/vite.config.js
- Transcript thực tế Phase 1.2

Không mặc định trạng thái môi trường vẫn giống Phase 1.2.
Phải kiểm tra lại trước khi chạy.

## 2. Objective — Mục tiêu

Kiểm chứng trên đúng bản export đã cài dependency ở
Phase 1.2 rằng:

1. HTTP test suite của Express chạy được trên
   PostgreSQL 17 trong môi trường không có Internet.

2. Test suite sử dụng riêng gs_test và không làm
   thay đổi database demo gs_demo.

3. React/Vite có thể tạo production build mới
   trong môi trường offline.

4. Quá trình kiểm chứng không làm thay đổi source,
   test, dependency, lockfile hoặc repository gốc.

5. Có đầy đủ transcript, exit code và bằng chứng
   có thể truy vết về SHA baseline để bàn giao
   cho TV2 Kiệt và TV3 Nhựt.

Đây là lượt kiểm chứng môi trường của TV1 tại P5-04.
Không thay thế lượt kiểm thử và nghiệm thu độc lập
của TV2 tại P5-06.

## 3. Scope — Phạm vi

Được phép:

- Kiểm tra Git và trạng thái môi trường Phase 1.2.
- Sử dụng lại Docker network gs-p5-04-net.
- Sử dụng lại PostgreSQL container gs-p5-04-pg.
- Tạo Node container tạm từ image node:22-slim
  đã có trên máy.
- Mount bản export tạm và dependency đã cài
  ở Phase 1.2.
- Cấp biến môi trường thử nghiệm cần thiết.
- Chạy HTTP test suite hiện có.
- Chạy frontend production build.
- Truy vấn metadata database để kiểm tra trạng thái
  trước và sau test.
- Kiểm tra file build và tài nguyên thử nghiệm.
- Lưu transcript và bằng chứng ngoài repository.

Hai lệnh kiểm chứng chính:

npm --prefix server test
npm --prefix client run build

Chưa thực hiện các công việc Phase 1.4:

- npm run seed.
- npm start để phục vụ demo.
- Vite preview.
- Smoke test /api/services qua proxy.
- Mailpit và reminder dispatcher.
- VNPAY Sandbox thật.

## 4. Constraints — Ràng buộc

### 4.1. Môi trường

- Chỉ sử dụng Docker network nội bộ gs-p5-04-net
  đã được tạo với --internal.
- Không cấp lại Internet cho Node container.
- Không pull Docker image mới.
- Không chạy lại npm ci hoặc npm install.
- Không sử dụng node_modules hoặc client/dist
  từ repository gốc.
- Không mount repository gốc vào container thử.
- Không sử dụng PostgreSQL của host.
- Không publish thêm cổng database ra host.
- Không sử dụng database ngoài môi trường P5-04.
- Không chạy test bằng Node 20 mặc định của host.
- Giữ nguyên dependency đã được nghiệm thu ở Phase 1.2.

### 4.2. Database và thông tin xác thực

- Sử dụng DATABASE_URL trỏ riêng tới gs_test
  khi chạy HTTP test suite.
- Không sử dụng TEST_DATABASE_URL.
- Không truyền DATABASE_URL của gs_demo cho test.
- Không dùng marking.env hoặc file .env thật.
- Không sử dụng SMTP thật hoặc credential Sandbox thật.
- Chỉ sử dụng dữ liệu xác thực tạm của môi trường thử.
- Không in mật khẩu, JWT secret, connection string
  chứa credential hoặc token lên terminal và báo cáo.
- Không truyền biến môi trường backend chứa secret
  vào bước frontend build nếu không cần thiết.

### 4.3. Source code và Git

- Không sửa source code.
- Không sửa server/test/.
- Không sửa assertion, fixture hoặc test helper.
- Không thêm .skip, .only hoặc .todo.
- Không sửa API contract.
- Không sửa database schema hoặc seed.
- Không sửa package.json và package-lock.json.
- Không chạy npm audit fix.
- Không thêm formatter, lint hoặc thay đổi CI.
- Không sửa AGENTS.md, HARNESS.md, brief.md
  hoặc AI-LOG.md trong repository.
- Không git add, commit, push, merge, reset,
  clean, tạo branch, PR hoặc tag.

### 4.4. Tính trung thực của minh chứng

- Không sử dụng kết quả 43/43 PASS của PA4 để
  điền trước kết quả PA5.
- Không ghi PASS nếu chưa thực thi lệnh tương ứng.
- Không che giấu lỗi bằng || true hoặc cơ chế
  làm mất exit code thực tế.
- Không làm yếu bất kỳ gate nào để có kết quả xanh.
- Nếu số lượng test khác PA4, ghi đúng kết quả
  và phân tích nguyên nhân nếu xác định được.
- Không bịa sự cố, quyết định Rejected hoặc
  bằng chứng kiểm thử.

## 5. Implementation — Các bước thực hiện

### Bước 1 — Preflight Git và bản export

Tại repository chính, kiểm tra:

git status -sb
git rev-parse HEAD
git diff --stat
git diff --check
git diff -- server/test

Đối chiếu HEAD với SHA baseline đã được duyệt.

Kiểm tra bản export tạm:

- Thư mục app còn tồn tại.
- Các file tracked khớp nội dung SHA baseline.
- Kiểm tra riêng server/test/, server/src/,
  client/src/, package.json và lockfile.
- Hai thư mục node_modules đã cài còn tồn tại.
- client/dist chưa tồn tại trước khi build.
- Ghi checksum hoặc phương thức đối chiếu phù hợp
  cho các file quan trọng.

Nếu repository chính đã tiến thêm commit,
phân biệt rõ trạng thái hiện tại với SHA bản export.
Không tự chuyển sang SHA mới.

Nếu bản export bị thay đổi ngoài dự kiến hoặc
dependency không còn đầy đủ, dừng và báo cáo.
Không tự động dựng lại Phase 1.2.

### Bước 2 — Preflight Docker và PostgreSQL

Kiểm tra:

- PostgreSQL container đang hoạt động.
- Docker network tương ứng có Internal=true.
- PostgreSQL chỉ kết nối với mạng thử nghiệm
  đã được duyệt.
- Node container chỉ sử dụng network nội bộ.
- Image Node đã có sẵn trên máy.
- Phiên bản thực tế của Node, npm và PostgreSQL.
- Khả năng kết nối tới gs_test và gs_demo.

Không in Docker inspect toàn bộ nếu có thể làm
lộ biến môi trường chứa credential.

Xác nhận trạng thái ban đầu của từng database:

- Tên database.
- Số bảng ứng dụng.
- Danh sách schema ngoài schema hệ thống.
- Schema thử nghiệm tồn dư nếu có.

Kỳ vọng trước test:

- gs_test: 0 bảng ứng dụng.
- gs_demo: 0 bảng ứng dụng.
- Không có schema test tồn dư từ lượt chạy trước.

Không tự ý xóa bảng hoặc schema bất thường để
làm preflight đạt.

### Bước 3 — Kiểm chứng HTTP test suite offline

Trong Node container tạm:

- Sử dụng bản export Phase 1.2.
- Thiết lập DATABASE_URL cho gs_test.
- Thiết lập các biến môi trường thử nghiệm tối thiểu
  theo cấu hình thực tế của repository.
- Đảm bảo npm không thực hiện thao tác cần Internet.
- Ghi nhận thời điểm bắt đầu.

Chạy từ thư mục gốc bản export:

npm --prefix server test

Lưu đầy đủ output đã loại bỏ thông tin nhạy cảm,
bao gồm stdout và stderr.

Nếu dùng tee hoặc pipeline, phải bảo toàn exit code
thực tế của lệnh test.

Ghi nhận:

- Tổng số tests.
- Tổng số suites.
- Số pass.
- Số fail.
- Số cancelled.
- Số skipped.
- Số todo.
- Thời gian thực thi.
- Exit code.

Nếu có test fail:

- Ghi đúng tên test.
- Ghi loại lỗi, vị trí file và dòng liên quan.
- Phân biệt lỗi môi trường với lỗi ứng dụng
  nếu có đủ bằng chứng.
- Không sửa mã nguồn hoặc test để chạy lại cho xanh.
- Lưu bằng chứng trước khi cleanup.
- Dừng các bước phụ thuộc và báo cáo cho tôi.

### Bước 4 — Kiểm tra database isolation

Sau khi HTTP test suite hoàn thành, kiểm tra lại:

- Số bảng ứng dụng trong gs_test.
- Schema thử nghiệm còn tồn dư.
- Tài nguyên database thử nghiệm còn mở nếu có.
- Số bảng ứng dụng trong gs_demo.
- Trạng thái thư mục uploads tạm.
- Các thư mục hoặc file thử nghiệm còn tồn dư
  trong phạm vi có thể quan sát.

Đối chiếu trạng thái trước và sau.

Xác nhận gs_demo vẫn có 0 bảng ứng dụng.

Kiểm tra việc dọn schema của test helper trên
cơ sở trạng thái thực tế.

Không kết luận cleanup hoàn chỉnh nếu chưa
kiểm tra được phạm vi tương ứng.

### Bước 5 — Kiểm chứng frontend production build

Chỉ thực hiện sau khi hoàn thành các bước trước
và không có lỗi chặn.

Sử dụng Node container chỉ kết nối mạng nội bộ.

Không truyền credential database hoặc JWT secret
vào bước build frontend.

Chạy từ thư mục gốc bản export:

npm --prefix client run build

Ghi nhận:

- Phiên bản Vite thực tế.
- Thời gian build.
- Exit code.
- Warning và error nếu có.
- Số lượng hoặc danh sách build artifacts chính.
- Kích thước bundle nếu output cung cấp.

Xác minh:

- client/dist/ được tạo mới.
- client/dist/index.html tồn tại và có nội dung.
- Các assets được tham chiếu trong index.html
  tồn tại ở vị trí tương ứng.
- Không có thay đổi ngoài dự kiến trong source,
  package.json hoặc lockfile.

Không chạy Vite preview ở Phase này.
Không kết luận giao diện hoặc API hoạt động
chỉ dựa trên kết quả build thành công.

### Bước 6 — Kiểm tra tính toàn vẹn sau thực thi

So sánh bản export sau kiểm thử với baseline.

Phân biệt:

- File tracked của baseline.
- Dependency đã cài từ Phase 1.2.
- Build artifacts mới tạo trong client/dist/.
- File và thư mục runtime tạm.

Tại repository chính, chạy lại:

git status -sb
git diff --stat
git diff --check
git diff -- server/test
git diff --cached --stat

Xác nhận không phát sinh thay đổi do Phase 1.3.

### Bước 7 — Lưu bằng chứng và quản lý tài nguyên

Lưu transcript theo thứ tự, tiếp nối log Phase 1.2.

Tên file đề xuất:

07-phase13-preflight.log
08-server-test.log
09-db-isolation.log
10-client-build.log
11-build-artifacts.log
12-phase13-integrity.log
13-phase13-summary.log

Mỗi log cần có thông tin phù hợp:

- Ngày giờ UTC+7.
- SHA baseline.
- Phiên bản công cụ.
- Lệnh thực thi đã che credential.
- Output thực tế.
- Exit code.
- Trạng thái hoặc giới hạn kiểm chứng.

Lưu bản bằng chứng cần giữ tại:

Web/PA5/P5-04/evidence/phase-1.3/

Đồng thời bảo toàn các transcript cần thiết đã có
ở Phase 1.2 trước khi cleanup thư mục tạm.

Không đưa credential, file .env, npm cache,
node_modules hoặc dữ liệu database vào thư mục
bằng chứng.

Nếu Phase 1.3 thành công:

- Dọn các Node container và tiến trình tạm
  không còn cần thiết.
- Giữ gs-p5-04-pg.
- Giữ gs-p5-04-net ở chế độ internal.
- Giữ /tmp/gs-p5-04-20261217 cùng dependency
  và client/dist vừa build để thực hiện Phase 1.4.
- Ghi rõ tài nguyên nào còn tồn tại và lý do.

Nếu có bước thất bại:

- Lưu đầy đủ bằng chứng đã che dữ liệu nhạy cảm.
- Kiểm tra bản sao transcript đã được bảo toàn.
- Cleanup container, network, volume và thư mục tạm
  thuộc riêng phiên P5-04 sau khi xác minh quyền sở hữu.
- Không xóa tài nguyên dùng chung hoặc tài nguyên
  không do phiên P5-04 tạo.
- Không tự động khắc phục ngoài phạm vi được duyệt.
- Báo cáo nguyên nhân và đề xuất hướng xử lý.

## 6. Verification — Tiêu chí nghiệm thu

Lập bảng kiểm chứng với các cột:

- Hạng mục.
- Kỳ vọng.
- Kết quả thực tế.
- Exit code nếu có.
- Bằng chứng.
- Trạng thái PASS / FAIL / NOT RUN / BLOCKED.

Các tiêu chí cần kiểm tra:

1. Bản export đúng SHA baseline.
2. Nội dung file tracked không thay đổi.
3. Node.js thuộc phiên bản 22.
4. PostgreSQL thuộc phiên bản 17.
5. Docker network chỉ có kết nối nội bộ.
6. Không cài thêm dependency.
7. HTTP test suite chạy đúng trên gs_test.
8. npm --prefix server test trả exit 0.
9. Không có test fail hoặc cancelled.
10. Không có skipped hoặc todo ngoài dự kiến.
11. gs_demo có 0 bảng ứng dụng trước và sau test.
12. Không còn schema thử nghiệm ngoài dự kiến.
13. Không có uploads thử nghiệm tồn dư ngoài dự kiến.
14. npm --prefix client run build trả exit 0.
15. client/dist/index.html được tạo mới và có nội dung.
16. Build assets được tham chiếu tồn tại.
17. Hai package.json và lockfile không thay đổi.
18. Không có thay đổi test hoặc assertion.
19. Repository chính không phát sinh diff.
20. Transcript được bảo toàn và không chứa secret.
21. Tài nguyên còn giữ đúng phạm vi Phase 1.4.

Phân biệt kết quả test thành công với trạng thái
cảnh báo dependency đã ghi nhận ở Phase 1.2.

Không tự động kết luận toàn bộ P5-04 đã hoàn thành
khi mới nghiệm thu Phase 1.3.

## 7. Deliverables — Kết quả bàn giao

Báo cáo bằng tiếng Việt gồm:

1. Tóm tắt kết quả Phase 1.3.
2. SHA và môi trường thực tế đã sử dụng.
3. Bảng kết quả preflight.
4. Tổng hợp HTTP tests với đầy đủ số liệu.
5. Bảng đối chiếu database trước và sau test.
6. Kết quả frontend production build.
7. Kết quả kiểm tra build artifacts.
8. Kết quả kiểm tra Git diff và tính toàn vẹn.
9. Danh sách warning, lỗi và giới hạn kiểm chứng.
10. Danh sách transcript cùng đường dẫn thực tế.
11. Danh sách tài nguyên Docker và thư mục được giữ.
12. Kết quả đánh giá theo từng tiêu chí nghiệm thu.
13. Nội dung bàn giao dự kiến cho Kiệt và Nhựt.

Chuẩn bị bản nháp nhật ký Phase 1.3 gồm:

- Date.
- Member.
- Tool.
- Request.
- Changed.
- Rejected.
- Checked.
- Commits.

Giữ nguyên văn prompt thực tế trong bản lưu ngoài
repository để sau này đồng bộ vào brief.md.

Chỉ ghi Rejected cho quyết định thực sự đã xảy ra.
Không biến một lựa chọn kỹ thuật thành sự cố AI.
Không ghi SHA baseline thành commit thực hiện
Phase 1.3 nếu chưa có commit mới.

Chưa tự ý đánh số mục nhật ký chính thức.
Phối hợp với TV2 Kiệt trước khi ghi vào AI-LOG.md.

Cuối cùng:

- Kết luận Phase 1.3 có đủ điều kiện nghiệm thu hay không.
- Liệt kê các quyết định cần tôi review.
- Đề xuất prompt Phase 1.4 nếu Phase 1.3 đạt.

DỪNG SAU PHASE 1.3 ĐỂ TÔI REVIEW.
KHÔNG TỰ ĐỘNG TRIỂN KHAI PHASE 1.4.
````

**Lượt 1.3.2 [Loại C + B — Duyệt 4 điều chỉnh kỹ thuật & 6 yêu cầu bổ sung trước khi thực thi Phase 1.3]:**

````text
Tôi duyệt bản prompt Phase 1.3 đã điều chỉnh với
cả 4 điểm kỹ thuật được đề xuất.

Trước khi thực hiện, bổ sung các yêu cầu sau:

1. Bảo toàn transcript Phase 1.2 trước mọi thao tác
kiểm thử. Rà soát và che credential nếu có, xác minh
bản sao và tạo SHA256SUMS cho các log được lưu.

Chỉ lưu prompt nguyên văn khi có nguồn thực tế.
Không tự tái dựng prompt lịch sử hoặc dùng prompt
đề xuất thay cho yêu cầu thực tế của người dùng.

2. Trong Node container, xác định thư mục tạm bằng
os.tmpdir(), kiểm tra trước và sau test.

Lưu riêng TEST_RC, TEMP_CHECK_RC, UPLOAD_CHECK_RC
và CONTAINER_RC. Đảm bảo hậu kiểm vẫn được thực hiện
khi npm test thất bại nếu container còn hoạt động.

Không để exit code của lệnh hậu kiểm ghi đè kết quả
HTTP test suite.

3. Xác minh Docker DNS alias pg trên gs-p5-04-net
trước khi sử dụng DATABASE_URL.

Ghi nhận số bảng ứng dụng và schema ngoài dự kiến
trên gs_test và gs_demo trước và sau test.

4. Kiểm tra nội dung 324 file tracked bằng Git blob
hash so với SHA baseline.

Phân biệt tính toàn vẹn source, lockfile và trạng thái
dependency đã cài. Ghi nhận cây dependency trước và
sau bằng phương thức offline phù hợp.

5. HTTP test suite chỉ được nghiệm thu khi thực sự
có test được chạy, exit code bằng 0, không có fail,
cancelled hoặc skipped/todo ngoài dự kiến.

Không sử dụng 43/43 của PA4 làm kết quả mặc định.

6. Nếu có lỗi, ưu tiên lưu bằng chứng và hậu kiểm
trước khi cleanup. Không tự sửa source, test hoặc
dependency ngoài phạm vi.

Giữ nguyên toàn bộ ràng buộc và tiêu chí còn lại
trong prompt Phase 1.3 đã được đề xuất.

Sau khi hoàn thành Phase 1.3, báo cáo để tôi review.
Không tự động triển khai Phase 1.4., Đồng ý cả 4 điều chỉnh kỹ thuật. Bản prompt mới có khả năng bảo toàn minh chứng tốt hơn bản trước. Tuy nhiên, mình đề xuất bổ sung thêm một số chi tiết trước khi chính thức thực thi.
1. Đánh giá bốn điều chỉnh
STT	Điều chỉnh	Đánh giá	Mức độ cần thiết
1	Sao lưu log Phase 1.2 trước khi chạy	✅ Approve	Rất cao
2	Kiểm tra uploads trong cùng Node container	✅ Approve	Rất cao
3	Truy vấn database trước khi test	✅ Approve	Rất cao
4	So hash từng file với baseline	✅ Approve	Cao


1.1. Bảo toàn bằng chứng Phase 1.2
Mình vừa kiểm tra lại, hiện có đúng 7 file log trong thư mục tạm:
01-git-archive.log
02-postgres-init.log
03-egress-create.log
03-install-summary.log
04-server-ci.log
05-client-ci.log
06-offline-verify.log
Thư mục PA5/P5-04/evidence/ hiện chưa tồn tại.

Nếu Phase 1.3 gặp lỗi và cleanup ngay thư mục /tmp, các minh chứng Phase 1.2 có thể bị mất.

Đề xuất cấu trúc lưu trữ:
PA5/
├── GradStudio/
├── P5-01/
└── P5-04/
    ├── prompts/
    │   ├── phase-1.1.txt
    │   ├── phase-1.2.txt
    │   └── phase-1.3.txt
    ├── drafts/
    │   └── AI-LOG-draft-93.md
    └── evidence/
        ├── phase-1.2/
        │   ├── 01-git-archive.log
        │   ├── ...
        │   ├── 06-offline-verify.log
        │   └── SHA256SUMS
        └── phase-1.3/
            ├── 07-phase13-preflight.log
            ├── ...
            ├── 13-phase13-summary.log
            └── SHA256SUMS
Mình đề xuất thêm SHA256SUMS để kiểm tra tính toàn vẹn của các bản log đã lưu.

Có một điểm cần giữ nghiêm đối với AI-LOG:
- Chỉ lưu prompt nguyên văn khi có nguồn prompt thực tế.
- Không lấy prompt đề xuất của assistant thay cho prompt người dùng đã gửi.
- Nếu chưa tìm thấy prompt gốc Phase 1.1 hoặc 1.2, ghi nhận đang thiếu nguồn.
- Chưa tự chốt số [93] trước khi đồng bộ với Kiệt.
1.2. Kiểm tra thư mục uploads trong container
Điều chỉnh này hoàn toàn chính xác.

Mình đã xác minh trực tiếp các vị trí sau:
File	Dòng	Thư mục tạm
[tv1.mjs (line 475)](server/test/support/tv1.mjs#L475)	475	gradstudio-tv1-*
[tv2.mjs (line 211)](server/test/support/tv2.mjs#L211)	211	gradstudio-tv2-*
[tv3.mjs (line 78)](server/test/support/tv3.mjs#L78)	78	gradstudio-tv3-*
[security.test.mjs (line 28)](server/test/security.test.mjs#L28)	28	gradstudio-s2-*


Các file trên sử dụng tmpdir() của Node.js.

Do đó, thứ tự kiểm tra đúng phải là:
Node container
    │
    ├── Kiểm tra thư mục tạm trước test
    ├── npm --prefix server test
    ├── Lưu TEST_RC
    ├── Kiểm tra thư mục tạm sau test
    ├── Kiểm tra uploads
    ├── Xuất kết quả hậu kiểm
    └── Thoát container
Nếu container đã bị --rm xóa thì không còn đủ bằng chứng cho việc test helper có tự dọn tài nguyên hay không.

Đề xuất bổ sung: dùng giá trị thực tế của os.tmpdir() để xác định vị trí cần kiểm tra, thay vì mặc định luôn là /tmp.
1.3. Xác nhận database có 0 bảng trước test
Mình đồng ý đưa truy vấn này vào Phase 1.3.

Có một chi tiết cần phân biệt khi ghi nhật ký:
- Transcript Phase 1.2 đã xác nhận kết nối PostgreSQL thành công.
- Trong phiên review Phase 1.2, mình đã truy vấn độc lập và nhận được gs_test|0 và gs_demo|0.
- Phase 1.3 vẫn cần chạy lại truy vấn để có bằng chứng chính thức tại thời điểm ngay trước test.
Đề xuất bảng kết quả cần thu thập:
Database	Chỉ số	Trước test	Sau test
gs_test	Bảng ứng dụng	Chờ đo	Chờ đo
gs_test	Schema test tồn dư	Chờ đo	Chờ đo
gs_demo	Bảng ứng dụng	Chờ đo	Chờ đo
gs_demo	Schema test tồn dư	Chờ đo	Chờ đo
gs_demo	Schema người dùng ngoài dự kiến	Chờ đo	Chờ đo


Cần kiểm tra riêng schema public, schema hệ thống và schema thử nghiệm.

Việc hai database đều có 0 bảng trước và sau là bằng chứng về trạng thái quan sát được. Muốn kết luận gs_demo không bị truy cập trong suốt lượt test thì cần thêm bằng chứng cấu hình và kết nối.
1.4. Kiểm tra nội dung 324 file tracked
Đây là điều chỉnh rất phù hợp với mục tiêu kiểm chứng PA5.

Chỉ đếm số file chưa đủ để xác nhận nội dung không bị thay đổi.

Mình đề xuất kiểm tra theo ba nhóm:
Nhóm	Phương pháp
324 file tracked	So Git blob hash từng file với cây commit baseline
File phát sinh	Phân loại dependency, build artifact và file ngoài dự kiến
File quan trọng	Kiểm tra riêng test, source, manifest và lockfile


Kết quả kỳ vọng:
BASELINE_SHA=aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d
EXPECTED_TRACKED_FILES=324
MISSING_FILES=0
CONTENT_MISMATCHES=0
UNEXPECTED_FILES=0
PACKAGE_MANIFEST_CHANGES=0
LOCKFILE_CHANGES=0
TEST_CHANGES=0
Đây là kết quả kỳ vọng cho Phase 1.3, chưa phải kết quả chạy thực tế.
2. Năm điểm mình đề xuất bổ sung
2.1. Bảo toàn exit code của test khi chạy hậu kiểm
Đây là điểm quan trọng nhất mình muốn bổ sung.

Nếu script trong container bật set -e, khi npm test thất bại, script có thể thoát ngay trước khi kiểm tra thư mục tạm.

Ngược lại, nếu chỉ chạy tiếp lệnh kiểm tra thư mục rồi kết thúc, exit code của lệnh test có thể bị ghi đè.

Cần lưu riêng tối thiểu:
TEST_RC
TEMP_CHECK_RC
UPLOAD_CHECK_RC
CONTAINER_RC
Sau đó mới quyết định trạng thái tổng thể.
Tình huống	Trạng thái
Test thành công, cleanup thành công	PASS
Test thất bại, cleanup thành công	FAIL
Test thành công, còn tài nguyên tồn dư	FAIL tiêu chí cleanup
Container lỗi trước khi test chạy	BLOCKED


Điều này cũng giúp phát hiện tình huống test xanh nhưng môi trường không được dọn đúng.
2.2. Xác nhận Docker DNS alias trước khi sử dụng
Trong prompt có đoạn:
DATABASE_URL trỏ pg:5432/gs_test
Mình đã kiểm tra trực tiếp cấu hình hiện tại.
Network: gs-p5-04-net
Alias: pg
✅ Alias pg tồn tại và phù hợp với prompt.

Dù vậy, vẫn nên đưa việc xác nhận DNS alias vào preflight để đảm bảo khả năng tái lập khi môi trường được dựng lại trên máy Kiệt.
2.3. Không mặc định toàn bộ dependency bất biến chỉ vì lockfile không đổi
Việc so hash 324 file tracked xác nhận tính toàn vẹn của source được quản lý bằng Git.

Thư mục node_modules nằm ngoài tập 324 file trên.

Vì vậy, nếu muốn kết luận dependency không thay đổi, cần bổ sung kiểm tra:
- Phiên bản dependency đã cài trước và sau.
- Kết quả npm ls ở hai package trong chế độ offline.
- Không phát sinh thao tác cài đặt.
- Lockfile không đổi.
Có thể lưu thông tin cây dependency trước và sau để đối chiếu. Chưa cần hash toàn bộ node_modules trong phạm vi P5-04 nếu không đưa ra tuyên bố bất biến từng byte.
2.4. Kiểm tra secret trước khi sao lưu transcript
Đề xuất thứ tự:
Log gốc
    ↓
Rà soát thông tin nhạy cảm
    ↓
Che dữ liệu nếu cần
    ↓
Sao lưu ngoài repository
    ↓
Xác minh bản sao
    ↓
Tạo SHA256SUMS
Nếu phải che dữ liệu, cần ghi rõ bản lưu là bản đã được redaction. Không ghi đè làm mất log gốc trước khi xác minh bản sao.

Đặc biệt không sao lưu:
- Biến môi trường chứa credential.
- Connection string PostgreSQL đầy đủ.
- JWT secret.
- Token.
- Docker inspect toàn bộ.
- npm cache.
2.5. Không khóa cứng số lượng test PA4 thành tiêu chí PASS
Prompt mới đã xử lý khá tốt vấn đề này. Mình đề xuất giữ quy tắc:
- Số test chạy được phải lớn hơn 0.
- Ghi nhận đúng số lượng thực tế.
- Không có fail hoặc cancelled.
- Không có skipped/todo ngoài dự kiến.
- Nếu số lượng khác 43 thì phân tích nguyên nhân.
Điều này tránh tình huống test runner trả exit 0 nhưng không thực sự phát hiện hoặc thực thi test nào.
````

#### Phase 1.4 — Smoke test tích hợp (seed x2, Express, Vite preview proxy, Mailpit, APP_NOW) và cleanup

**Lượt 1.4.1 [Loại C — Yêu cầu xuất câu hỏi duyệt trước Phase 1.4]:**

````text
Cho tôi câu hỏi để tôi trả lời nhé
````

**Lượt 1.4.2 [Loại B + C — Review Phase 1.3 & chốt 5 quyết định (chọn Mailpit Option 1, APP_NOW Option 2, soạn prompt Phase 1.4)]:**

````text
Review Phase 1.3 — Đề xuất quyết định cho TV1
Mình đã rà soát báo cáo Phase 1.3, các transcript thực tế, bản nháp AI-LOG [93], nguồn prompt và mã nguồn liên quan đến booking, reminders và SMTP.
I. Tổng hợp quyết định đề xuất
STT	Nội dung	Đề xuất
1	Nghiệm thu Phase 1.3	✅ Approve
2	Nguồn prompt và AI-LOG [93]	✅ Approve, giữ dạng nháp
3	Phương án kiểm chứng Mailpit	✅ Approve Option 1
4	Thiết lập APP_NOW	✅ Approve Option 2
5	Hành động tiếp theo	✅ Approve Option A


Điểm mình đề xuất khác với phương án mặc định của assistant trước là chọn Option 2 cho APP_NOW, vì có thể thu được bằng chứng kiểm chứng nghiệp vụ R9 tốt hơn với chi phí thực hiện tương đối nhỏ.
II. Phân tích từng quyết định
1. Nghiệm thu kết quả Phase 1.3
Kết quả kiểm tra độc lập
Mình đã đối chiếu trực tiếp các file bằng chứng và chạy lại kiểm tra SHA256SUMS của cả hai Phase.
Hạng mục	Kết quả ghi nhận	Đánh giá
Baseline SHA	aa92db2	✅
HTTP tests	43/43 PASS	✅
Failed	0	✅
Cancelled	0	✅
Skipped	0	✅
TODO	0	✅
Thời gian test	36,49 giây	✅
TEST_RC	0	✅
TEMP_CHECK_RC	0	✅
UPLOAD_CHECK_RC	0	✅
CONTAINER_RC	0	✅
gs_test trước và sau	0 bảng ứng dụng	✅
gs_demo trước và sau	0 bảng ứng dụng	✅
Schema test tồn dư	0	✅
Kết nối DB tồn dư sau test	0 tại thời điểm kiểm tra	✅
Vite build	7.3.7, exit 0	✅
Thời gian build	3,51 giây	✅
Build artifacts	47 file	✅
Asset references	3/3 hợp lệ	✅
Git blob hash	324/324 khớp	✅
Dependency trực tiếp	Khớp trước và sau	✅
SHA256SUMS Phase 1.2	7/7 OK	✅
SHA256SUMS Phase 1.3	7/7 OK	✅
Repository gốc	Sạch	✅


Bằng chứng đã đối chiếu
- [07 — Preflight]([LOCAL_PATH]/PA5/P5-04/evidence/phase-1.3/07-phase13-preflight.log)
- [08 — HTTP tests]([LOCAL_PATH]/PA5/P5-04/evidence/phase-1.3/08-server-test.log)
- [09 — Database isolation]([LOCAL_PATH]/PA5/P5-04/evidence/phase-1.3/09-db-isolation.log)
- [10 — Client build]([LOCAL_PATH]/PA5/P5-04/evidence/phase-1.3/10-client-build.log)
- [11 — Build artifacts]([LOCAL_PATH]/PA5/P5-04/evidence/phase-1.3/11-build-artifacts.log)
- [12 — Integrity]([LOCAL_PATH]/PA5/P5-04/evidence/phase-1.3/12-phase13-integrity.log)
- [13 — Summary]([LOCAL_PATH]/PA5/P5-04/evidence/phase-1.3/13-phase13-summary.log)
Lưu ý khi ghi nhận kết quả
Có hai giới hạn cần mô tả chính xác:
- npm ls --depth=0 --offline chứng minh danh sách dependency trực tiếp và phiên bản trước/sau khớp nhau. Chưa chứng minh toàn bộ nội dung node_modules bất biến từng byte.
- Đây là kết quả kiểm chứng PA5 trên baseline aa92db2. Kết quả này chưa thay thế lượt chạy trên tag final tại P5-17.
Quyết định: ✅ Approve Phase 1.3.

Không có lý do cần thực hiện lại Phase này vào lúc hiện tại.
2. Bản lưu prompt và AI-LOG [93]
Mình đã kiểm tra các file:
Tài liệu	Trạng thái
[phase-1.1.txt]([LOCAL_PATH]/PA5/P5-04/prompts/phase-1.1.txt)	✅ Có
[phase-1.2.txt]([LOCAL_PATH]/PA5/P5-04/prompts/phase-1.2.txt)	✅ Có
[phase-1.3.txt]([LOCAL_PATH]/PA5/P5-04/prompts/phase-1.3.txt)	✅ Có
[AI-LOG-draft-93.md]([LOCAL_PATH]/PA5/P5-04/drafts/AI-LOG-draft-93.md)	✅ Có


Điểm tốt
- Phân biệt nguồn USER_INPUT với prompt do assistant đề xuất.
- Có thông tin ngày và thành viên thực hiện.
- Ghi cụ thể Changed, Rejected, Checked.
- Phân tách kết quả từng Phase.
- Giữ nguyên trạng thái chưa có commit.
- Thừa nhận các cảnh báo dependency.
- Không ghi đè lịch sử AI-LOG cũ.
Ba điểm nên bổ sung trước khi ghi chính thức
Thứ nhất — Ghi đầy đủ công cụ AI.

Bản nháp hiện ghi Antigravity CLI tại Phase 1.1, còn Phase 1.2 và 1.3 chủ yếu liệt kê Docker, Node, npm và Git.

Trong quá trình thực hiện thực tế, bạn cũng sử dụng Codex để tư vấn, thiết kế prompt và review kết quả. Nên khai báo đầy đủ vai trò nếu phù hợp với lịch sử thực tế.

Ví dụ:
- Tool: Antigravity CLI (implementation and execution),
  OpenAI Codex (prompt design and independent review),
  Docker Engine, Node.js 22, npm, PostgreSQL 17, Git.
Thứ hai — Bổ sung quyết định của con người.

Bạn đã trực tiếp quyết định nhiều vấn đề:
- Chọn Docker toàn bộ.
- Duyệt phạm vi kiểm thử.
- Yêu cầu bảo toàn log.
- Duyệt giữ môi trường tạm.
- Từ chối tự động sửa dependency.
- Yêu cầu review trước khi chuyển Phase.
Đây là nguồn bằng chứng hữu ích cho phần Human gates của P5-10 khi được ghi nhận đúng với thực tế.

Thứ ba — Bảo đảm khả năng truy vết sau khi đóng ZIP.

Các đường dẫn PA5/P5-04/... hiện nằm ngoài repository. Khi chuyển bản nháp vào AI-LOG chính thức, cần tránh việc người chấm chỉ thấy đường dẫn tới những file không có trong ZIP. Kiệt và Nhựt cần thống nhất cách trích dẫn prompt, SHA và bằng chứng có thể truy cập trong bản nộp.

Quyết định: ✅ Approve bản nháp, giữ số [93] ở trạng thái dự kiến.
3. Phương án tạo dữ liệu Mailpit ở Phase 1.4
Đối chiếu mã nguồn thực tế
Trong [seed.mjs, dòng 504 (line 504)](server/src/seed.mjs#L504), reminder mặc định là:
ID: rm-1017
Booking: GS-1017
Status: sent
Vì vậy, chạy dispatcher ngay sau seed sẽ không kiểm chứng được email thực sự được gửi khi chưa có reminder đủ điều kiện.

Mình cũng đã kiểm tra [bookings/admin.mjs (line 51)](server/src/bookings/admin.mjs#L51). Khi Admin đổi lịch hợp lệ cho booking booked, hệ thống thực hiện:
1. Kiểm tra điều kiện được phép đổi lịch.
2. Kiểm tra lịch và tài nguyên.
3. Cập nhật lịch.
4. Cập nhật công việc.
5. Gọi enqueueReminderForBooking.
Đây là luồng nghiệp vụ phù hợp để tạo dữ liệu kiểm chứng Mailpit.
So sánh ba lựa chọn
Tiêu chí	Option 1	Option 2	Option 3
Kiểm chứng seed	✅	✅	✅
Kiểm chứng Express và React	✅	✅	✅
Kiểm chứng Admin API	✅	—	—
Tạo reminder thực tế	✅	—	—
Kiểm chứng dispatcher	✅	Một phần	—
Kiểm chứng SMTP thực tế nội bộ	✅	—	—
Kiểm chứng chống gửi trùng	✅	—	—
Giá trị minh chứng PA6	Cao	Trung bình	Thấp hơn
Độ phức tạp	Trung bình	Thấp	Thấp


Booking đề xuất
Mình đề xuất ưu tiên xem xét GS-1021.

Theo [seed.mjs, dòng 400 (line 400)](server/src/seed.mjs#L400):
Thuộc tính	Giá trị
Booking	GS-1021
Trạng thái	booked
Thanh toán	deposit_paid
Makeup	todo
Shoot	todo
Edit	todo


Booking này phù hợp để thử đổi lịch hơn GS-1022 vì GS-1022 đã có shoot ở trạng thái done.

Tuy nhiên, vẫn phải kiểm tra các điều kiện nghiệp vụ và khung giờ trống thực tế trước khi thay đổi. Nếu API từ chối thì lưu lỗi và không chèn SQL để vượt qua điều kiện.
Quy trình đề xuất
Seed lần 1
    ↓
Seed lần 2 và kiểm tra idempotency
    ↓
Khởi động Express + Vite preview
    ↓
Kiểm tra GET /api/services
    ↓
Đăng nhập Admin
    ↓
Chọn booking hợp lệ
    ↓
Đổi sang lịch mới qua API
    ↓
Xác minh reminder queued
    ↓
Chạy reminder dispatcher
    ↓
Kiểm tra Mailpit API
    ↓
Chạy dispatcher lần nữa
    ↓
Xác nhận không gửi trùng
Quyết định: ✅ Approve Option 1.

Đây là cơ hội tốt để kiểm chứng tích hợp thực tế mà vẫn không sử dụng dịch vụ email bên ngoài.
4. Thiết lập APP_NOW — Nên chọn Option 2
Đây là lựa chọn mình khuyến nghị nhất cho Phase tiếp theo.
Căn cứ từ mã nguồn
Tại [reminders/dispatch.mjs, dòng 177–180 (line 177)](server/src/reminders/dispatch.mjs#L177), dispatcher lựa chọn reminder dựa trên các điều kiện bao gồm:
r.email_status = 'queued'
AND r.cancelled_at IS NULL
AND r.claiming_at IS NULL
AND r.send_at <= $1
Tại [reminders/service.mjs (line 18)](server/src/reminders/service.mjs#L18), thời điểm gửi được tính từ mốc chuẩn bị sớm nhất và số giờ nhắc trước của hệ thống.

Vì vậy, ta có thể kiểm chứng ba hành vi riêng biệt.
Option 1 — Chỉ sử dụng đồng hồ thực
Lần chạy	Điều kiện	Kỳ vọng
1	Đã đến hạn	Gửi 1 thư
2	Đã gửi	Gửi 0 thư mới


Kiểm tra được gửi email và chống gửi trùng.
Option 2 — Kiểm chứng trước hạn, đến hạn và chạy lặp
Lần chạy	APP_NOW	Trạng thái kỳ vọng	Thư mới	Tổng thư
1	sendAt - 1 phút	queued	0	0
2	sendAt	sent	1	1
3	sendAt + 1 phút	sent	0	1


Option 2 kiểm chứng thêm điều kiện không gửi sớm và ranh giới đúng thời điểm gửi.
Cách thực hiện phù hợp
Sau khi tạo reminder bằng API:
1. Đọc sendAt thực tế của reminder.
2. Tính các mốc APP_NOW từ sendAt.
3. Chỉ truyền APP_NOW vào từng tiến trình chạy dispatcher.
4. Giữ APP_NOW mặc định trống cho smoke Express thông thường.
5. Không chỉnh sửa .env.example.
6. Đối chiếu kết quả dispatcher, trạng thái database và số thư Mailpit.
Sử dụng sendAt thực tế giúp tránh giả định cứng dữ liệu luôn thuộc tháng 10 hoặc cấu hình nhắc luôn là 24 giờ.
Điều kiện nghiệm thu đề xuất
Hạng mục	Kỳ vọng
Reminder mới	Có đúng một reminder hoạt động của booking mục tiêu
Trước hạn	claimed=0, sent=0, failed=0
Đúng hạn	claimed=1, sent=1, failed=0
Chạy lặp	claimed=0, sent=0, failed=0
Mailpit	Đúng một thư mới tương ứng booking
Nội dung thư	Đúng booking, ngày và mốc chuẩn bị
Gửi trùng	Không
SMTP bên ngoài	Không sử dụng
.env.example	Không thay đổi


Đây là kết quả kỳ vọng, chưa phải kết quả thực thi.

Quyết định: ✅ Approve Option 2.
5. Hành động tiếp theo cho Phase 1.4
Mình tiếp tục đề xuất Option A — soạn prompt trước khi chạy.

Phase 1.4 có nhiều thao tác thay đổi dữ liệu và tài nguyên hơn Phase 1.3:
- Seed database.
- Khởi động các service.
- Đăng nhập Admin.
- Thay đổi lịch booking.
- Tạo reminder.
- Gửi email nội bộ.
- Cleanup database, container, network và thư mục thử.
Việc duyệt prompt trước giúp bạn xác nhận rõ phạm vi của những thao tác này và có thêm bằng chứng về quyền kiểm soát của con người.

Đặc biệt, prompt Phase 1.4 cần quy định rõ không cleanup các tài nguyên Docker của dự án khác.

Quyết định: ✅ Approve Option A.
III. Nội dung trả lời đề xuất để bạn gửi
Bạn có thể sử dụng nguyên văn nội dung dưới đây.
Tôi đã review kết quả Phase 1.3 và chốt 5 quyết định
cho P5-04 như sau.

1. APPROVE PHASE 1.3

Chấp nhận kết quả kiểm chứng trên bản export:

aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d

- HTTP tests 43/43 PASS trên gs_test.
- Fail, cancelled, skipped và todo đều bằng 0.
- TEST_RC=0, TEMP_CHECK_RC=0, UPLOAD_CHECK_RC=0,
  CONTAINER_RC=0.
- gs_test và gs_demo đều có 0 bảng ứng dụng trước
  và sau test, không còn schema test ngoài dự kiến.
- Vite 7.3.7 build offline exit 0.
- 47 file trong client/dist/, 3/3 assets hợp lệ.
- 324/324 Git blob hash khớp baseline.
- npm ls --depth=0 --offline trước và sau khớp nhau.
- SHA256SUMS Phase 1.2 và Phase 1.3 đều PASS.
- Repository gốc sạch, không có diff.

Ghi nhận đây là kết quả P5-04 của TV1 tại baseline,
không thay thế P5-06 hoặc lượt chạy từ tag final.

2. APPROVE BẢN LƯU PROMPT VÀ AI-LOG [93]

Đồng ý cách lưu nguồn prompt và nhật ký nháp ngoài
repository.

Tiếp tục giữ [93] là số mục dự kiến cho tới khi
phối hợp với TV2 Kiệt.

Bổ sung đầy đủ công cụ AI thực tế đã sử dụng,
bao gồm Antigravity CLI và Codex theo đúng vai trò
thực hiện, tư vấn và review.

Ghi nhận các quyết định do tôi trực tiếp phê duyệt
để có thể phục vụ Human gates khi phù hợp.

Phân biệt prompt thực tế của người dùng với prompt
do assistant đề xuất.

Chưa ghi vào brief.md hoặc AI-LOG.md chính thức.

3. APPROVE OPTION 1 — MAILPIT

Sử dụng luồng API Admin hợp lệ để tạo reminder queued
trên database demo tạm gs_demo.

Ưu tiên kiểm tra GS-1021 nếu đáp ứng đầy đủ điều kiện
nghiệp vụ. Chọn lịch mới hợp lệ, không trùng tài nguyên
và thực sự khác lịch hiện tại.

Không chèn hoặc cập nhật SQL thủ công để tạo reminder
hay vượt qua điều kiện nghiệp vụ.

Sử dụng Mailpit nội bộ trên gs-p5-04-net,
không publish cổng SMTP ra host và không gửi email
tới dịch vụ bên ngoài.

Kiểm tra kết quả qua dispatcher, trạng thái database
và Mailpit API.

Nếu API từ chối, lưu nguyên nhân thực tế và báo cáo;
không sửa source hoặc dữ liệu để ép kết quả thành công.

4. APPROVE OPTION 2 — APP_NOW

Giữ APP_NOW mặc định trống cho quá trình smoke
Express và Vite thông thường.

Sau khi tạo reminder queued, xác định sendAt thực tế
và chạy dispatcher tại ba mốc:

- Trước hạn: APP_NOW = sendAt - 1 phút.
  Kỳ vọng 0 email mới, reminder vẫn queued.

- Đúng hạn: APP_NOW = sendAt.
  Kỳ vọng gửi thành công 1 email, reminder chuyển sent.

- Chạy lặp: APP_NOW = sendAt + 1 phút.
  Kỳ vọng 0 email mới, tổng cộng vẫn chỉ có 1 email
  tương ứng reminder mục tiêu.

Chỉ truyền APP_NOW vào từng tiến trình dispatcher.
Không sửa server/.env.example.

Kiểm tra cả số thư, booking, nội dung nhắc lịch,
mốc chuẩn bị và khả năng chống gửi trùng.

Ghi rõ bằng chứng sử dụng đồng hồ nghiệp vụ giả lập.

5. APPROVE OPTION A

Chỉ soạn prompt Phase 1.4 đầy đủ theo khung 7 phần
để tôi review trước, chưa thực thi.

Phạm vi dự kiến:

- Preflight môi trường được giữ từ Phase 1.3.
- Xác minh transcript và SHA256SUMS trước đó.
- Seed gs_demo hai lần và kiểm chứng idempotency.
- Kiểm tra tính nhất quán dữ liệu sau hai lần seed.
- Khởi động Express và Vite preview từ build Phase 1.3.
- Smoke GET /api/services trực tiếp và qua Vite proxy.
- Đăng nhập Admin và đổi lịch booking hợp lệ.
- Tạo reminder queued bằng API.
- Kiểm chứng Mailpit theo Option 1.
- Kiểm chứng APP_NOW theo Option 2.
- Lưu transcript và SHA256SUMS tại
  PA5/P5-04/evidence/phase-1.4/.
- Lưu bằng chứng trước khi cleanup.
- Cleanup toàn bộ tài nguyên thuộc riêng P5-04.
- Xác minh repository gốc sạch sau khi hoàn tất.
- Chuẩn bị bản nháp AI-LOG và nội dung bàn giao.

Không sử dụng marking.env, SMTP thật, VNPAY thật
hoặc dữ liệu xác thực thật.

Không sửa source, test, schema, dependency, lockfile
hoặc tài liệu trong repository.

Không git add, commit, push, merge, tạo branch,
PR hoặc tag.

Chỉ trả về prompt Phase 1.4 để tôi review.
Chưa chạy bất kỳ bước thực thi Phase 1.4 nào.
````

**Lượt 1.4.3 [Loại B — Review mã nguồn/API contract và bổ sung 8 điều chỉnh cho prompt Phase 1.4]:**

````text
Kết luận: Prompt có cấu trúc tốt, nhưng chưa nên duyệt để thực thi ngay. Mình phát hiện một số sai lệch quan trọng giữa prompt và API thực tế, đặc biệt là endpoint đổi lịch và tài khoản khách hàng u-bao.

Nếu chạy nguyên văn, Phase 1.4 có khả năng thất bại dù ứng dụng hoạt động đúng.
1. Đánh giá tổng thể
Hạng mục	Đánh giá
Cấu trúc 7 phần	✅ Tốt
Phạm vi TV1	✅ Đúng
Cô lập Docker	✅ Tốt
Seed hai lần	✅ Đúng hướng
Express và Vite proxy	✅ Đúng
Endpoint đăng nhập	❌ Sai
Endpoint kiểm tra lịch	❌ Sai
Endpoint đổi lịch	❌ Sai
Đăng nhập khách u-bao	❌ Không khả thi với seed hiện tại
Kiểm chứng Mailpit	✅ Đúng hướng
APP_NOW ba mốc	✅ Rất tốt
Bảo toàn bằng chứng	🟡 Cần bổ sung
Cleanup	🟡 Cần bổ sung
AI-LOG	✅ Đúng hướng


2. Bốn vấn đề bắt buộc phải sửa
🔴 Vấn đề 1 — Sai endpoint API
Đây là lỗi rõ nhất trong prompt.

Mình đã kiểm tra trực tiếp các router Express và API contract.
Chức năng	Prompt hiện tại	API thực tế
Đăng nhập	POST /api/auth/sign-in	POST /api/auth/login
Xem lịch	GET /api/availability	GET /api/schedule?date=...
Kiểm tra lịch trống	GET /api/availability?date=...	POST /api/availability/check
Danh sách booking	GET /api/admin/bookings	GET /api/bookings
Chi tiết booking	GET /api/admin/bookings/GS-1021	GET /api/bookings/GS-1021
Đổi lịch	PATCH /api/admin/bookings/GS-1021/schedule	PATCH /api/bookings/GS-1021
Nhắc lịch	GET /api/reminders	✅ Chính xác


Bằng chứng mã nguồn
- [auth/routes.mjs — dòng 36 (line 36)](server/src/auth/routes.mjs#L36)
- [availability/routes.mjs — dòng 13–16 (line 13)](server/src/availability/routes.mjs#L13)
- [bookings/routes.mjs — dòng 15–28 (line 15)](server/src/bookings/routes.mjs#L15)
- [app.mjs — dòng 56–69 (line 56)](server/src/app.mjs#L56)
Các endpoint sai cần được thay thế ở cả phần Scope và Implementation.

Nếu giữ nguyên, assistant có thể nhận HTTP 404 rồi kết luận sai rằng backend có lỗi.
🔴 Vấn đề 2 — Không thể đăng nhập u-bao bằng tài khoản demo mặc định
Đây là phát hiện quan trọng nhất trong lần review này.

Prompt hiện tại yêu cầu:
Đăng nhập Admin và đăng nhập khách u-bao để quan sát GET /api/reminders.

Tuy nhiên, trong [seed.mjs — dòng 57–60 (line 57)](server/src/seed.mjs#L57), u-bao thuộc nhóm STORY_CUSTOMERS.

Tại [seed.mjs — dòng 218–223 (line 218)](server/src/seed.mjs#L218), mật khẩu nhóm này được tạo ngẫu nhiên thông qua:
hashScrypt(randomBytes(32).toString('hex'))
Vì vậy, u-bao không có mật khẩu demo cố định để sử dụng trong smoke test.

Ngoài ra, [reminders/routes.mjs (line 9)](server/src/reminders/routes.mjs#L9) chỉ cho phép role customer truy cập GET /api/reminders.
Đánh giá các booking có sẵn
Booking	Customer	Thanh toán	Shoot	Phù hợp đổi lịch
GS-1017	Linh	Deposit paid	Done	❌
GS-1018	Linh	Paid in full	Done	❌
GS-1019	Linh	Paid in full	Done	❌
GS-1020	Anh	Paid in full	Done	❌
GS-1021	Bảo	Deposit paid	Todo	✅
GS-1022	Khoa	Deposit paid	Done	❌
GS-1023	Hân	Unpaid	Chưa đặt cọc	❌ Không tạo reminder theo luồng này


Đề xuất của mình
Vẫn sử dụng GS-1021 để kiểm chứng reminder.

Thay đổi phương thức quan sát kết quả:
Kiểm tra	Phương thức
Đăng nhập Admin	API hợp lệ
Đổi lịch GS-1021	API hợp lệ
Xác nhận reminder queued	SQL chỉ đọc
Xác nhận send_at	SQL chỉ đọc
Xác nhận reminder sent	SQL chỉ đọc
Xác nhận email	Mailpit API
Xác nhận chống gửi trùng	Dispatcher + DB + Mailpit
GET /api/reminders của Bảo	NOT RUN — không có tài khoản demo


Nếu muốn kiểm tra riêng GET /api/reminders, có thể đăng nhập bằng tài khoản demo Linh để quan sát reminder rm-1017 có sẵn và xác nhận danh sách của Linh không chứa reminder GS-1021 của Bảo.

Không cần thay đổi mật khẩu, seed hoặc cơ chế xác thực.

Đây là một giới hạn hợp lệ cần ghi nhận trong báo cáo và AI-LOG.
🔴 Vấn đề 3 — Kiểm tra lịch trống chưa đủ chính xác
Prompt hiện tại đề xuất kiểm tra lịch trống chỉ bằng ngày.

Trong thực tế, API kiểm tra availability yêu cầu cả ngày, từng công việc, nhân viên, phòng và thời gian.

Theo [docs/api/04-availability.md (line 167)](docs/api/04-availability.md#L167):
POST /api/availability/check
Ví dụ payload đề xuất dựa trên contract:
{
  "date": "2026-10-28",
  "items": [
    {
      "kind": "makeup",
      "start": "13:00",
      "end": "17:00",
      "staffId": "u-mai",
      "roomId": null
    },
    {
      "kind": "shoot",
      "start": "13:00",
      "end": "17:00",
      "staffId": "u-ha",
      "roomId": "r-a"
    }
  ]
}
Đây là lịch ứng viên, chưa được kiểm chứng thực tế.

Khi API trả:
{
  "available": true,
  "clashes": [],
  "suggestions": []
}
Mới sử dụng cùng payload để gọi:
PATCH /api/bookings/GS-1021
Cấu trúc này cũng phù hợp với ví dụ sẵn có tại [docs/api/10-admin-bookings.md — dòng 586 (line 586)](docs/api/10-admin-bookings.md#L586).

Lưu ý, contract cho phép ngày trong quá khứ nên có thể sử dụng dữ liệu tháng 10/2026 để diễn tập.
🔴 Vấn đề 4 — Cần xác nhận reminder được tính đúng thời điểm
Prompt hiện tại lấy sendAt từ DB rồi kiểm tra dispatcher ở ba mốc.

Cách này kiểm chứng được dispatcher nhưng chưa đủ chứng minh việc tính toán thời điểm gửi đúng nghiệp vụ R9.

Ví dụ, nếu hệ thống tính sai thời điểm gửi 24 giờ thành 12 giờ, dispatcher vẫn có thể chạy đúng chuỗi 0 → 1 → 0 dựa trên giá trị sai đó.
Đề xuất bổ sung kiểm tra độc lập
Đọc cấu hình số giờ nhắc trước và lịch mới của booking.

Tính độc lập:
expectedSendAt =
    earliestPreparationTime - reminderHoursBefore
Sau đó so sánh:
expectedSendAt === reminder.sendAt
Ví dụ nếu lịch mới được chấp nhận và cấu hình nhắc trước là 24 giờ:
Thành phần	Giá trị minh họa
Ngày chụp	28/10/2026
Makeup bắt đầu	13:00
Shoot bắt đầu	13:00
Thời gian nhắc trước	24 giờ
expectedSendAt	27/10/2026 13:00 UTC+7
T1	27/10/2026 12:59
T2	27/10/2026 13:00
T3	27/10/2026 13:01


Khi đó, chúng ta kiểm chứng được cả hai thành phần:
- [reminders/service.mjs (line 18)](server/src/reminders/service.mjs#L18) — tính thời gian nhắc.
- [reminders/dispatch.mjs (line 169)](server/src/reminders/dispatch.mjs#L169) — gửi khi đến hạn.
3. Những cải tiến nên bổ sung
3.1. Kiểm tra seed idempotency theo dữ liệu logic
Trong seed.mjs, mỗi lần seed tạo seedRunKey mới bằng randomUUID().

Tên file ảnh vì vậy có thể thay đổi giữa hai lượt seed.

Nên kiểm tra:
- 23 bảng có số lượng dòng tương ứng bằng nhau.
- Tập khóa chính từng bảng khớp nhau.
- Có 144 bản ghi ảnh và 144 file tương ứng.
- Mỗi photos.storage_key trỏ tới file tồn tại.
- Không có file ảnh mồ côi.
- Không còn file từ lượt seed trước ngoài các file vẫn được DB tham chiếu.
- Không có ảnh thiếu hoặc file rỗng.
Không yêu cầu tên file upload, password hash hoặc dữ liệu ngẫu nhiên giống hệt nhau sau hai lượt seed.
3.2. Bổ sung checksum cho production build
Phase 1.3 đã tạo 47 file trong client/dist/.

Phase 1.4 nên tính checksum toàn bộ 47 file trước và sau smoke test để chứng minh Vite preview không làm thay đổi build.
DIST_FILES_BEFORE=47
DIST_FILES_AFTER=47
DIST_CONTENT_MISMATCHES=0
Cần phân biệt checksum được tạo ở Phase 1.4 với bằng chứng Phase 1.3. Không được tuyên bố đã so khớp byte với Phase 1.3 nếu chưa có manifest hash từ Phase đó.
3.3. Bổ sung timeout khi chờ service
Nên tránh trường hợp Express, Vite hoặc Mailpit chưa sẵn sàng làm treo toàn bộ lượt kiểm.
Service	Timeout đề xuất
PostgreSQL readiness	30 giây
Express readiness	30 giây
Vite preview readiness	30 giây
Mailpit readiness	30 giây
Mailpit nhận thư	15 giây


Khi timeout, lưu log và trạng thái tiến trình thực tế.

Vite preview cũng nên dùng --strictPort để phát hiện ngay trường hợp cổng 4173 không khả dụng.
3.4. Tách log cleanup khỏi log trước cleanup
Prompt hiện tại yêu cầu tạo checksum trước khi cleanup, nhưng đồng thời cần bằng chứng cleanup thành công.

Mình đề xuất cấu trúc:
phase-1.4/
├── 14-phase14-preflight.log
├── 15-seed-idempotency.log
├── 16-express-vite-smoke.log
├── 17-admin-reschedule.log
├── 18-reminder-mailpit.log
├── 19-precleanup-integrity.log
├── 20-cleanup-verification.log
├── 21-phase14-summary.log
├── SHA256SUMS.precleanup
└── SHA256SUMS
Thứ tự:
1. Lưu và che dữ liệu nhạy cảm trong log 14–19.
2. Tạo và kiểm tra SHA256SUMS.precleanup.
3. Cleanup tài nguyên thuộc phiên.
4. Ghi log 20–21.
5. Tạo và kiểm tra SHA256SUMS cuối cùng.
Như vậy vừa bảo toàn bằng chứng trước thao tác xóa, vừa có bằng chứng xác nhận cleanup thực tế.
3.5. Kiểm tra Docker volume khi cleanup
Prompt hiện tại mới đề cập container, network và thư mục tạm.

PostgreSQL có thể sử dụng anonymous volume. Nếu chỉ xóa container mà giữ lại volume, dữ liệu thử nghiệm vẫn có thể tồn tại trên máy.

Cần bổ sung:
- Kiểm kê mount và volume thuộc container P5-04.
- Xác nhận quyền sở hữu và phạm vi sử dụng.
- Chỉ xóa volume tạm thuộc phiên P5-04 sau khi xác minh.
- Không sử dụng docker system prune hoặc docker volume prune.
- Không cleanup theo wildcard thiếu kiểm soát.
4. Prompt bổ sung mình đề xuất
Bạn có thể giữ lại prompt Phase 1.4 vừa gửi và gửi thêm phần điều chỉnh dưới đây. Như vậy vẫn giữ được lịch sử review thực tế, đồng thời tránh phải viết lại toàn bộ prompt.
# GradStudio PA#5 — TV1 — P5-04 — Phase 1.4
# Điều chỉnh prompt sau khi review mã nguồn và API contract

Tôi đồng ý với cấu trúc và phạm vi tổng thể của prompt
Phase 1.4 đã đề xuất.

Tuy nhiên, sau khi đối chiếu mã nguồn tại baseline
aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d,
tôi yêu cầu chỉnh các điểm sau trước khi thực thi.

Các điều chỉnh dưới đây thay thế nội dung tương ứng
trong prompt Phase 1.4 nếu có mâu thuẫn.

1. SỬ DỤNG ĐÚNG API CONTRACT

Thay toàn bộ endpoint chưa chính xác bằng:

- POST /api/auth/login
- GET /api/bookings
- GET /api/bookings/GS-1021
- GET /api/schedule?date=YYYY-MM-DD
- POST /api/availability/check
- PATCH /api/bookings/GS-1021
- GET /api/reminders

Đối chiếu router Express, docs/api/01-auth.md,
04-availability.md, 07-reminders.md và
10-admin-bookings.md trước khi gửi request.

Không tự suy diễn endpoint từ tên màn hình frontend.

2. XỬ LÝ TÀI KHOẢN STORY_CUSTOMERS

Theo server/src/seed.mjs, u-bao thuộc STORY_CUSTOMERS,
được tạo password hash từ dữ liệu ngẫu nhiên.

Không yêu cầu đăng nhập u-bao.

Không thay đổi password, seed, JWT hoặc cơ chế xác thực
để truy cập tài khoản này.

Vẫn sử dụng GS-1021 nếu đáp ứng điều kiện nghiệp vụ.

Đăng nhập Admin bằng tài khoản demo hợp lệ,
thực hiện đổi lịch qua API.

Xác minh reminder của GS-1021 bằng truy vấn SQL
chỉ đọc, output dispatcher và Mailpit API.

Ghi rõ GET /api/reminders dưới phiên u-bao là
NOT RUN vì seed không cung cấp mật khẩu demo.

Có thể kiểm tra riêng GET /api/reminders bằng
tài khoản demo Linh để xác nhận reminder rm-1017
và phạm vi dữ liệu khách hàng, nếu phù hợp.

3. KIỂM TRA AVAILABILITY ĐÚNG NGHIỆP VỤ

Đọc lịch hiện tại của GS-1021 và xác nhận các guard
cho phép đổi lịch.

Tạo lịch ứng viên mới đúng phạm vi makeup và shoot,
giữ đúng tài nguyên và thời lượng phù hợp.

Gọi POST /api/availability/check với body gồm
date và items theo API contract.

Chỉ PATCH /api/bookings/GS-1021 khi lịch ứng viên
được xác nhận available=true.

Dùng cùng payload đã kiểm tra availability.

Sau PATCH, xác minh lịch thực sự thay đổi,
booking vẫn booked, payment status không bị thay đổi
ngoài dự kiến, jobs được cập nhật và có đúng một
reminder active queued của booking mục tiêu.

Nếu lịch ứng viên bị trùng, có thể lựa chọn lịch
hợp lệ khác từ API, giới hạn số lần thử và lưu
đầy đủ nguyên nhân.

Không sửa SQL hoặc source để vượt qua guard.

4. KIỂM CHỨNG ĐỘC LẬP THỜI ĐIỂM REMINDER

Đọc lịch đã lưu và cấu hình reminderHoursBefore
thực tế của hệ thống.

Tính expectedSendAt độc lập từ mốc chuẩn bị sớm nhất
và số giờ nhắc trước theo yêu cầu PO.

So sánh expectedSendAt với send_at thực tế trong DB
theo cùng thời điểm tuyệt đối và múi giờ UTC+7.

Không gọi lại chính hàm computeReminderPlan để tạo
kết quả kỳ vọng.

Chỉ tiếp tục kiểm chứng dispatcher khi thời điểm
reminder đã được xác nhận đúng.

Kiểm chứng ba mốc:

- T1 = sendAt - 1 phút: 0 thư mới.
- T2 = sendAt: 1 thư mới.
- T3 = sendAt + 1 phút: 0 thư mới.

Kiểm tra claimed, sent, failed, exit code,
trạng thái reminder trong database và số thư Mailpit
tại từng mốc.

Kiểm tra người nhận, booking code, nội dung,
ngày và mốc chuẩn bị trong email.

5. KIỂM CHỨNG SEED IDEMPOTENCY

Đối chiếu số lượng dòng và tập khóa chính 23 bảng
sau hai lần seed.

Kiểm tra 144 ảnh theo quan hệ giữa photos.storage_key
và file thực tế trong UPLOAD_DIR.

Ghi nhận số ảnh thiếu, file rỗng, file mồ côi
và stale keys còn tồn dư.

Không yêu cầu password hash hoặc storage key
ngẫu nhiên phải giống nhau giữa hai lần seed.

Không tự xóa file ảnh để làm kiểm tra đạt.

6. KIỂM CHỨNG BUILD VÀ SERVICE READINESS

Tính checksum toàn bộ client/dist trước và sau smoke
để xác nhận build không bị thay đổi trong Phase 1.4.

Không rebuild frontend.

Dùng timeout hữu hạn cho PostgreSQL, Express,
Vite preview và Mailpit.

Sử dụng --strictPort cho Vite preview.

Không truyền credential backend cho tiến trình
Vite nếu không cần thiết.

Kiểm tra HTTP status, Content-Type và dữ liệu JSON
thực tế giữa Express trực tiếp và Vite proxy.

Không chỉ dựa vào HTTP 200 để kết luận API hoạt động.

7. BẢO TOÀN BẰNG CHỨNG VÀ CLEANUP

Lưu các file:

14-phase14-preflight.log
15-seed-idempotency.log
16-express-vite-smoke.log
17-admin-reschedule.log
18-reminder-mailpit.log
19-precleanup-integrity.log
20-cleanup-verification.log
21-phase14-summary.log

Trước cleanup:

- Rà soát và che credential.
- Bảo toàn log 14–19 ngoài repository.
- Tạo và xác minh SHA256SUMS.precleanup.

Chỉ cleanup khi xác nhận bằng chứng đã được lưu an toàn.

Nếu không xác minh được bản sao log, dừng thao tác
xóa và báo cáo nguyên nhân.

Kiểm kê và cleanup chính xác container, network,
volume tạm và thư mục thuộc phiên P5-04.

Không sử dụng docker system prune, docker volume prune
hoặc thao tác cleanup diện rộng.

Sau cleanup:

- Ghi log 20 và 21.
- Kiểm tra tài nguyên P5-04 còn tồn dư.
- Kiểm tra Git working tree và server/test diff.
- Tạo và xác minh SHA256SUMS cuối cùng.

8. AI-LOG VÀ HUMAN GATES

Giữ nguyên văn prompt đã sử dụng và các yêu cầu
điều chỉnh thực tế.

Ghi nhận việc review phát hiện endpoint chưa khớp
contract và giới hạn tài khoản u-bao trước thực thi.

Phân biệt lỗi trong prompt do assistant đề xuất
với lỗi implementation của GradStudio.

Không mô tả đây là lỗi runtime nếu chưa chạy.

Không tự nhận một commit sửa lỗi nếu không có commit
thực tế tương ứng.

Cập nhật bản nháp AI-LOG ngoài repository với đúng
vai trò Antigravity CLI, OpenAI Codex và người duyệt.

Chưa chốt số mục chính thức trước khi phối hợp TV2.

Giữ nguyên các ràng buộc khác của prompt Phase 1.4.

Hãy tổng hợp lại thành một prompt Phase 1.4 hoàn chỉnh
theo khung 7 phần, đã tích hợp các điều chỉnh trên.

Chỉ soạn prompt để tôi review lần cuối.
CHƯA THỰC THI PHASE 1.4.
````

**Lượt 1.4.4 [Loại C + A — Phê duyệt thực thi Phase 1.4 kèm prompt hoàn chỉnh]:**
*(Ghi chú ngữ cảnh: trong thực tế có chỉnh sai 4 endpoint trong bản thảo ban đầu trước khi chạy — đã được phát hiện và thay bằng API contract thật ở Lượt 1.4.3 và giữ nguyên bản cuối tại Lượt 1.4.4.)*

````text
Approve nhé với prompt sau  1. Context — Bối cảnh
Tôi là Lê Quốc Hưng — 24120184 — TV1 của nhóm GradStudio.

Đóng vai Senior Software Engineer và QA Automation Engineer, tiếp tục thực hiện P5-04 theo kế hoạch PA5 đã được nhóm thống nhất.

Thông tin dự án
- Repository chính: Web/PA5/GradStudio
- Task: P5-04 — Chốt môi trường chạy sạch.
- Phase: 1.4 — Smoke test tích hợp và cleanup.
- Reviewer: TV3 — Lê Công Minh Nhựt.
- Deadline nội bộ: 18/12/2026 lúc 20:00.
- Múi giờ: UTC+7.
Baseline PA5:
aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d
1.1. Trạng thái đã được nghiệm thu
Phase 1.1, 1.2 và 1.3 đã được tôi review và chấp nhận.
Thành phần	Trạng thái đã xác nhận
Node.js	v22.23.5
npm	10.9.9
PostgreSQL	17.12
Vite	7.3.7
Server npm ci --ignore-scripts	Exit 0
Client npm ci	Exit 0
HTTP tests	43/43 PASS
Client production build	Exit 0
Build artifacts	47 file
Asset references	3/3 hợp lệ
Git blob hash	324/324 khớp baseline
Dependency trực tiếp	Khớp trước và sau
SHA256SUMS Phase 1.2	7/7 OK
SHA256SUMS Phase 1.3	7/7 OK
Repository gốc	Sạch


Các cảnh báo dependency đã ghi nhận:
- Server: 2 high severity vulnerabilities.
- Client: 1 critical severity vulnerability.
Giữ nguyên các cảnh báo này trong phạm vi P5-04. Không tự nâng dependency hoặc chạy npm audit fix.
1.2. Môi trường được giữ lại
/tmp/gs-p5-04-20261217/
├── app/
│   ├── client/
│   │   ├── dist/
│   │   └── node_modules/
│   └── server/
│       └── node_modules/
├── uploads/
├── logs/
└── npm-home/
Docker:
- Node image: node:22-slim.
- PostgreSQL image: postgres:17.
- PostgreSQL container: gs-p5-04-pg.
- Docker network: gs-p5-04-net.
- Network internal: true.
- PostgreSQL DNS alias: pg.
- Database test: gs_test.
- Database demo: gs_demo.
- Mailpit image có sẵn: axllent/mailpit:latest.
Các container thuộc dự án khác trên host như wikicook-*, pr189-*, supabase_* phải được bảo toàn.
1.3. Tài liệu và mã nguồn bắt buộc đối chiếu
Trước khi thực hiện, đọc lại:

Kế hoạch và rules
- PA5-rubric-harness-and-ai-dossier.pdf.
- ke-hoach-PA5/TV1-nen-tang-gates-ci.md.
- ke-hoach-PA5/TV2-test-ai-log-dong-goi.md.
- AGENTS.md.
- BACKEND.md, đặc biệt mục 2, 5 và 8.
- HARNESS.md.
Backend
- server/package.json.
- server/.env.example.
- server/src/config.mjs.
- server/src/start.mjs.
- server/src/app.mjs.
- server/src/seed.mjs.
- server/src/auth/routes.mjs.
- server/src/bookings/routes.mjs.
- server/src/bookings/admin.mjs.
- server/src/bookings/records.mjs.
- server/src/availability/routes.mjs.
- server/src/availability/service.mjs.
- server/src/reminders/routes.mjs.
- server/src/reminders/service.mjs.
- server/src/reminders/dispatch.mjs.
Frontend và API contract
- client/package.json.
- client/vite.config.js.
- docs/api/README.md.
- docs/api/01-auth.md.
- docs/api/04-availability.md.
- docs/api/07-reminders.md.
- docs/api/10-admin-bookings.md.
- docs/po-requirements-pa3.md.
Bằng chứng đã có
- PA5/P5-04/evidence/phase-1.2/.
- PA5/P5-04/evidence/phase-1.3/.
- PA5/P5-04/prompts/.
- PA5/P5-04/drafts/AI-LOG-draft-93.md.
Không mặc định môi trường vẫn giữ nguyên trạng thái của Phase trước. Phải thực hiện preflight trước khi kiểm thử.
2. Objective — Mục tiêu
Kiểm chứng khả năng chạy tích hợp của GradStudio trên bản export sạch từ baseline PA5 và production build đã tạo ở Phase 1.3.

Các mục tiêu cụ thể:
1. Chạy seed PostgreSQL hai lần liên tiếp và kiểm chứng idempotency.
2. Xác nhận tính nhất quán giữa database và file uploads.
3. Khởi động Express và Vite preview từ môi trường đã cài.
4. Kiểm chứng frontend kết nối được backend thông qua Vite proxy.
5. Tạo reminder mới bằng luồng API Admin hợp lệ.
6. Kiểm chứng độc lập công thức tính thời điểm gửi reminder theo nghiệp vụ R9.
7. Kiểm chứng gửi email qua SMTP Mailpit nội bộ tại ba mốc thời gian nghiệp vụ.
8. Xác nhận hệ thống không gửi email trước hạn và không gửi trùng.
9. Xác nhận database test không bị ảnh hưởng.
10. Bảo toàn đầy đủ transcript và checksum.
11. Dọn sạch tài nguyên thử nghiệm thuộc P5-04.
12. Chuẩn bị bằng chứng và nhật ký để bàn giao cho TV2 và TV3.
Đây là lượt smoke test tích hợp môi trường của TV1 tại P5-04.

Kết quả này không thay thế P5-06, P5-13, lượt kiểm chứng từ tag final hoặc bằng chứng VNPAY Sandbox thật.
3. Scope — Phạm vi
3.1. Được phép thực hiện
- Kiểm tra Git và bản export.
- Kiểm tra các tài nguyên Docker thuộc P5-04.
- Kiểm chứng SHA256SUMS Phase 1.2 và 1.3.
- Chạy seed hai lần trên gs_demo.
- Khởi tạo Mailpit nội bộ.
- Khởi động Express và Vite preview.
- Thực hiện HTTP smoke test.
- Đăng nhập tài khoản Admin demo hợp lệ.
- Đăng nhập tài khoản khách hàng demo Linh nếu cần kiểm tra riêng danh sách reminder.
- Đổi lịch booking trên database demo tạm thông qua API.
- Truy vấn SQL chỉ đọc để xác minh trạng thái.
- Chạy reminder dispatcher ba lần với APP_NOW.
- Kiểm tra email qua Mailpit API.
- Tạo script kiểm chứng tạm bên ngoài repository nếu cần.
- Lưu transcript, prompt thực tế, checksum và bản nháp AI-LOG ngoài repository.
- Cleanup tài nguyên thuộc phiên P5-04 sau khi bảo toàn bằng chứng.
3.2. Các lệnh ứng dụng chính
npm --prefix server run seed

npm --prefix server start

npm --prefix client run preview -- \
  --port 4173 \
  --strictPort \
  --host 127.0.0.1

npm --prefix server run reminders
3.3. API được sử dụng
Đối chiếu router và contract thực tế trước khi gửi request.
Method	Endpoint	Mục đích
GET	/api/services	Kiểm chứng catalogue
POST	/api/auth/login	Đăng nhập
GET	/api/auth/me	Xác nhận phiên đăng nhập nếu cần
GET	/api/bookings	Danh sách booking
GET	/api/bookings/GS-1021	Xem booking mục tiêu
GET	/api/schedule?date=YYYY-MM-DD	Xem lịch
POST	/api/availability/check	Kiểm tra lịch trống
PATCH	/api/bookings/GS-1021	Đổi lịch
GET	/api/reminders	Kiểm tra reminder của khách hàng demo hợp lệ


Không sử dụng các endpoint đã được review và xác định không tồn tại:
POST  /api/auth/sign-in
GET   /api/availability
GET   /api/admin/bookings
PATCH /api/admin/bookings/:code/schedule
Nếu phát hiện khác biệt giữa contract và implementation, ghi nhận chính xác và báo cáo.
3.4. Ngoài phạm vi
- Formatter và lint.
- GitHub Actions CI.
- Chỉnh sửa AGENTS.md.
- Sửa HTTP test suite.
- Chạy lại toàn bộ HTTP tests đã nghiệm thu ở Phase 1.3.
- Cài đặt lại dependency.
- Build lại frontend.
- Kiểm chứng VNPAY Sandbox thật.
- Chỉnh sửa module nghiệp vụ.
- Triển khai Phase 1.5.
4. Constraints — Ràng buộc
4.1. Docker và môi trường
- Chỉ sử dụng Docker network gs-p5-04-net với Internal=true.
- Không cấp lại Internet.
- Không pull Docker image mới.
- Không sử dụng PostgreSQL trên host.
- Không sử dụng Node 20 mặc định của host.
- Không sử dụng node_modules hoặc client/dist từ repository gốc.
- Không mount repository gốc vào container.
- Không publish các cổng 5432, 1025, 8025, 3001, 4173 ra host.
- Thực hiện HTTP probe từ bên trong container phù hợp.
- Express và Vite preview phải chạy chung một Node container để giữ cấu hình proxy /api -> http://localhost:3001.
Sử dụng Node container với user phù hợp để tránh tạo file không thể cleanup trên host.

Không thay đổi hoặc dừng container thuộc dự án khác.
4.2. Database
- Chỉ sử dụng gs_demo cho seed, Express, booking và reminder dispatcher.
- Chỉ truy vấn metadata đọc trên gs_test để kiểm tra trước và sau.
- Không sử dụng TEST_DATABASE_URL.
- Không thay đổi dữ liệu của database ngoài môi trường P5-04.
- Không chèn SQL thủ công để tạo reminder.
- Không cập nhật SQL thủ công để đổi lịch booking.
- Không chỉnh sửa send_at, email_status, sent_at hoặc trạng thái payment bằng SQL.
- Không xóa dữ liệu để ép kiểm thử đạt.
Trước mỗi lần seed phải xác nhận database đích chính xác là gs_demo thuộc container gs-p5-04-pg.
4.3. Secret và authentication
- Không sử dụng marking.env.
- Không đọc hoặc sử dụng .env thật.
- Không tạo server/.env trong bản export.
- Không sửa server/.env.example.
- Không sử dụng SMTP bên ngoài.
- Không sử dụng credential VNPAY thật.
- Không in mật khẩu, JWT secret, JWT token, SMTP credential hoặc connection string đầy đủ.
- Không lưu response đăng nhập chứa token vào transcript.
- Không bật shell tracing làm lộ biến môi trường.
- Không truyền credential backend cho tiến trình Vite nếu không cần thiết.
- Không ghi secret vào script kiểm thử được lưu làm bằng chứng.
Chỉ sử dụng tài khoản demo hợp lệ thông qua API đăng nhập chính thức.

Không thay đổi mật khẩu tài khoản story để phục vụ smoke test.
4.4. Source code và Git
Không sửa bất kỳ file nào trong PA5/GradStudio, bao gồm:
- Source code.
- HTTP tests và test helper.
- API contract.
- Schema và seed.
- package.json.
- package-lock.json.
- AGENTS.md.
- HARNESS.md.
- brief.md.
- AI-LOG.md.
- Workflow CI.
Không chạy:
npm install
npm ci
npm audit fix
npm run build
git add
git commit
git push
git merge
git reset
git clean
git tag
Không tự tạo branch, PR hoặc gửi review trên GitHub.
4.5. Tính trung thực của minh chứng
- Không điền trước kết quả PASS.
- Không dùng kết quả lịch sử PA4 làm kết quả Phase 1.4.
- Không sử dụng || true để che giấu lỗi.
- Lưu exit code thực tế của từng bước.
- Phân biệt lỗi ứng dụng, lỗi môi trường, lỗi script kiểm chứng và lỗi giả định trong prompt.
- Không sửa application code khi gặp lỗi.
- Không tạo incident, quyết định Rejected hoặc commit giả.
- Phân biệt thời gian thực thi thực tế với thời gian nghiệp vụ giả lập APP_NOW.
Nếu một bước thất bại, dừng các bước phụ thuộc, thực hiện hậu kiểm có thể làm an toàn, bảo toàn bằng chứng rồi cleanup theo quy định.
5. Implementation — Các bước thực hiện
Bước 1 — Preflight và bảo toàn bằng chứng
1.1. Lưu prompt thực tế
Lưu nguyên văn prompt thực tế được người dùng gửi khi cho phép thực thi tại:
PA5/P5-04/prompts/phase-1.4.txt
Nếu prompt thực tế gồm nhiều lượt phê duyệt và điều chỉnh, phân biệt rõ từng nguồn.

Không lấy nội dung assistant đề xuất để giả lập thành lời người dùng đã gửi.

Tạo thư mục:
PA5/P5-04/evidence/phase-1.4/
Không ghi đè bằng chứng có sẵn nếu thư mục đã tồn tại.
1.2. Xác minh bằng chứng Phase trước
Chạy kiểm tra SHA256SUMS tại:
PA5/P5-04/evidence/phase-1.2/
PA5/P5-04/evidence/phase-1.3/
Ghi nhận số file khớp, sai lệch và exit code.

Nếu checksum không hợp lệ, dừng kiểm thử và bảo toàn dữ liệu hiện có để điều tra.
1.3. Kiểm tra Git
Tại repository chính:
git status -sb
git rev-parse HEAD
git diff --stat
git diff --check
git diff -- server/test
git diff --cached --stat
Đối chiếu với baseline đã duyệt.

Nếu HEAD đã tiến thêm commit, báo cáo khác biệt và không tự chuyển bản export sang SHA mới.
1.4. Kiểm tra bản export và production build
Xác nhận:
- 324 file tracked khớp Git blob hash của baseline.
- Hai thư mục node_modules còn tồn tại.
- Không có server/.env.
- client/dist/ tồn tại.
- Có 47 file build từ Phase 1.3.
- index.html và các asset được tham chiếu tồn tại.
Tạo checksum cho toàn bộ client/dist/ trước smoke test.

Đây là mốc checksum đầu Phase 1.4. Không tuyên bố đã so khớp từng byte với Phase 1.3 nếu Phase 1.3 chưa lưu manifest tương ứng.
1.5. Kiểm tra Docker
Xác nhận:
- gs-p5-04-pg đang hoạt động.
- Network gs-p5-04-net có Internal=true.
- DNS alias pg hoạt động.
- Các image cần thiết có sẵn.
- PostgreSQL đúng phiên bản 17.
- gs_test và gs_demo đều có 0 bảng ứng dụng trước seed.
- Không có schema test tồn dư ngoài dự kiến.
Kiểm kê tên, ID container, network, mount và volume liên quan đến P5-04 để phục vụ cleanup chính xác.

Không in toàn bộ Docker inspect chứa credential.

Ghi nhận danh sách container dự án khác cần bảo toàn bằng metadata tối thiểu.
Bước 2 — Seed gs_demo hai lần và kiểm chứng idempotency
Sử dụng Node container tạm với:
- Node.js 22.
- Network gs-p5-04-net.
- DATABASE_URL trỏ gs_demo.
- UPLOAD_DIR=/work/uploads.
- APP_NOW để trống.
- npm_config_offline=true.
2.1. Seed lần thứ nhất
Chạy:
npm --prefix server run seed
Ghi nhận:
- SEED1_RC.
- Thời gian thực thi.
- Số bảng ứng dụng.
- Số dòng từng bảng.
- Tập khóa chính từng bảng, kể cả khóa chính ghép.
- Số bản ghi photos.
- Số file ảnh thực tế trong uploads.
- Số file ảnh bị thiếu, rỗng hoặc không có tham chiếu DB.
- Danh sách hoặc checksum tập storage key của lượt seed.
Không ghi password hash, credential hoặc dữ liệu không cần thiết vào transcript.
2.2. Seed lần thứ hai
Chạy lại trên chính gs_demo:
npm --prefix server run seed
Ghi nhận các chỉ số tương ứng và SEED2_RC.
2.3. Đối chiếu hai lần seed
Kỳ vọng:
Hạng mục	Điều kiện
Seed lần 1	Exit 0
Seed lần 2	Exit 0
Bảng ứng dụng	23 bảng
Số dòng từng bảng	Khớp giữa hai lượt
Tập khóa chính	Khớp giữa hai lượt
Bản ghi ảnh	144
File ảnh hợp lệ	144
File thiếu	0
File rỗng	0
File mồ côi	0
Stale storage key còn tồn dư	0


Kiểm tra quan hệ giữa photos.storage_key và file thực tế.

Không yêu cầu các giá trị được sinh ngẫu nhiên như password hash, salt hoặc storage key giống hệt nhau giữa hai lần seed.

Không tự xóa file để làm kết quả kiểm chứng đạt.
2.4. Kiểm tra dữ liệu nghiệp vụ nền
Xác nhận bằng truy vấn chỉ đọc:
- Reminder rm-1017 tồn tại và có trạng thái sent.
- Số reminder queued ban đầu.
- Booking GS-1021 thuộc u-bao.
- Booking có trạng thái booked.
- Payment có trạng thái deposit_paid.
- Các job liên quan có trạng thái phù hợp để đổi lịch.
- gs_test vẫn không có bảng ứng dụng.
Nếu dữ liệu thực tế khác kỳ vọng, ghi nhận nguyên nhân và không sửa dữ liệu thủ công.
Bước 3 — Khởi động Mailpit, Express và Vite preview
3.1. Khởi động Mailpit
Sử dụng:
Image: axllent/mailpit:latest
Container: gs-p5-04-mailpit
Network: gs-p5-04-net
DNS alias: mailpit
SMTP: 1025
HTTP API: 8025
Không publish port ra host.

Ghi nhận image ID thực tế để phục vụ tái lập.

Kiểm tra:
- Mailpit readiness.
- DNS alias mailpit.
- HTTP API truy cập được từ Node container.
- Hộp thư ban đầu có 0 email.
API dự kiến:
http://mailpit:8025/api/v1/messages
Đối chiếu response thực tế trước khi sử dụng các trường dữ liệu.
3.2. Khởi động Express
Tạo container:
gs-p5-04-phase14-app
Express và Vite preview chạy trong cùng container này.

Cấu hình Express:
PORT=3001
DATABASE_URL=<temporary gs_demo connection>
JWT_SECRET=<temporary secret>
UPLOAD_DIR=/work/uploads
APP_NOW=
SMTP_HOST=mailpit
SMTP_PORT=1025
MAIL_FROM=studio@gradstudio.test
Chỉ cung cấp các biến cấu hình cần thiết.

Không đưa credential thật vào cấu hình.

Chạy:
npm --prefix server start
Chờ API sẵn sàng với timeout tối đa 30 giây.
3.3. Khởi động Vite preview
Sử dụng chính production build của Phase 1.3.
npm --prefix client run preview -- \
  --port 4173 \
  --strictPort \
  --host 127.0.0.1
Chờ Vite sẵn sàng với timeout tối đa 30 giây.

Quản lý tiến trình Express và Vite riêng biệt, có cơ chế dừng sạch cả tiến trình con khi thành công hoặc thất bại.
3.4. Kiểm chứng HTTP smoke
Thực hiện từ bên trong container:
Request	Kỳ vọng
GET http://127.0.0.1:3001/api/services	HTTP 200, JSON catalogue
GET http://127.0.0.1:4173/	HTTP 200, HTML production build
GET http://127.0.0.1:4173/api/services	HTTP 200, JSON qua proxy


Xác minh:
- HTTP status.
- Content-Type.
- Cấu trúc response.
- Catalogue có dữ liệu hợp lệ từ seed.
- Nội dung JSON trực tiếp và qua proxy tương đương.
- Trang / thực sự sử dụng production build đã tạo.
- Các asset chính được phục vụ thành công.
Không kết luận frontend hoạt động đầy đủ chỉ dựa trên HTTP 200.

Không tuyên bố đã thực hiện browser E2E nếu chỉ kiểm chứng qua HTTP.
Bước 4 — Tạo reminder qua luồng API Admin hợp lệ
4.1. Đăng nhập Admin
Sử dụng tài khoản Admin demo đã được seed.
POST /api/auth/login
Xác minh:
- HTTP 200.
- Có token hợp lệ.
- Role là admin.
Có thể sử dụng:
GET /api/auth/me
Giữ token trong bộ nhớ tiến trình thử nghiệm. Không ghi token vào log hoặc file bằng chứng.
4.2. Giới hạn tài khoản khách hàng
Theo server/src/seed.mjs, u-bao thuộc nhóm STORY_CUSTOMERS và mật khẩu được tạo ngẫu nhiên.

Vì vậy:
- Không cố đăng nhập u-bao.
- Không thay đổi mật khẩu.
- Không sửa seed.
- Không tạo token giả.
- Không thay đổi cơ chế authentication.
Quan sát reminder của GS-1021 thông qua truy vấn DB chỉ đọc, dispatcher và Mailpit API.

Ghi nhận việc kiểm tra GET /api/reminders dưới phiên u-bao là NOT RUN, kèm lý do seed không cung cấp mật khẩu demo.

Có thể thực hiện kiểm tra bổ sung bằng tài khoản demo Linh:
GET /api/reminders
Xác nhận reminder rm-1017 của Linh và không có reminder GS-1021 của Bảo trong response của Linh.
4.3. Kiểm tra booking mục tiêu
Gọi:
GET /api/bookings/GS-1021
Xác nhận:
- Booking tồn tại.
- Customer là u-bao.
- Status là booked.
- Payment đã đặt cọc.
- Chưa thanh toán đầy đủ.
- Shoot chưa bắt đầu theo guard của ứng dụng.
- Có quyền đổi lịch.
Ghi nhận lịch booking và trạng thái job trước thay đổi.
4.4. Kiểm tra lịch ứng viên
Sử dụng:
GET /api/schedule?date=2026-10-28
Sau đó:
POST /api/availability/check
Payload ứng viên:
{
  "date": "2026-10-28",
  "items": [
    {
      "kind": "makeup",
      "start": "13:00",
      "end": "17:00",
      "staffId": "u-mai",
      "roomId": null
    },
    {
      "kind": "shoot",
      "start": "13:00",
      "end": "17:00",
      "staffId": "u-ha",
      "roomId": "r-a"
    }
  ]
}
Đây là lịch đề xuất, chưa được xác nhận khả dụng.

Đối chiếu giờ mở cửa, phạm vi dịch vụ, nhân viên và phòng.

Chỉ tiếp tục khi response xác nhận:
{
  "available": true,
  "clashes": [],
  "suggestions": []
}
Nếu lịch ứng viên bị trùng, có thể kiểm tra tối đa ba lịch ứng viên hợp lệ dựa trên gợi ý API hoặc thông tin lịch thực tế.

Ghi nhận từng lần kiểm tra và nguyên nhân từ chối.

Nếu không tìm được lịch hợp lệ, dừng phần kiểm chứng phụ thuộc và báo cáo.
4.5. Đổi lịch booking
Sử dụng chính payload đã được xác nhận khả dụng.
PATCH /api/bookings/GS-1021
Kỳ vọng HTTP 200.

Đối chiếu lại qua API và truy vấn DB chỉ đọc:
- Lịch thực sự thay đổi.
- Booking vẫn booked.
- Trạng thái payment không thay đổi ngoài dự kiến.
- Tài nguyên đặt lịch được cập nhật.
- Job tương ứng được cập nhật.
- Không phát sinh job trùng ngoài dự kiến.
- Có đúng một reminder hoạt động mới ở trạng thái queued cho GS-1021.
- cancelled_at IS NULL.
Ghi nhận reminder ID và send_at thực tế.

Không sửa source hoặc SQL để ép kết quả thành công.
Bước 5 — Kiểm chứng R9, Mailpit và APP_NOW
5.1. Kiểm tra độc lập công thức tính thời điểm gửi
Đọc thông tin:
- Ngày chụp mới.
- Giờ makeup.
- Giờ shoot.
- Cấu hình reminderHoursBefore thực tế.
Tính thời điểm kỳ vọng độc lập:
expectedSendAt =
    earliestPreparationTime - reminderHoursBefore
Áp dụng đúng quy tắc PO:
- Có makeup thì tính theo mốc bắt đầu makeup.
- Không có makeup thì tính theo mốc bắt đầu chụp.
- Múi giờ nghiệp vụ UTC+7.
Không sử dụng lại chính hàm computeReminderPlan() của ứng dụng để tính kết quả kỳ vọng.

So sánh expectedSendAt với send_at trong database theo cùng thời điểm tuyệt đối.

Nếu sai lệch, ghi nhận giá trị thực tế và kỳ vọng, dừng bước dispatcher phụ thuộc.
5.2. Thiết lập ba mốc kiểm chứng
Từ sendAt đã xác nhận, tính:
T1 = sendAt - 60 giây
T2 = sendAt
T3 = sendAt + 60 giây
Giữ APP_NOW trống cho Express và các thao tác smoke thông thường.

Chỉ truyền APP_NOW giả lập vào từng tiến trình dispatcher riêng biệt.

Giữ cùng cấu hình:
DATABASE_URL=<temporary gs_demo connection>
SMTP_HOST=mailpit
SMTP_PORT=1025
MAIL_FROM=studio@gradstudio.test
Không sửa .env.example.

Trước khi thực hiện, xác nhận không có reminder khác đủ điều kiện gây nhiễu kết quả.
5.3. Lượt 1 — Trước hạn
Thiết lập:
APP_NOW=T1
Chạy:
npm --prefix server run reminders
Kỳ vọng:
- Exit 0.
- claimed=0.
- sent=0.
- failed=0.
- Reminder vẫn queued.
- sent_at IS NULL.
- Mailpit có 0 thư mới.
5.4. Lượt 2 — Đúng hạn
Thiết lập:
APP_NOW=T2
Chạy:
npm --prefix server run reminders
Kỳ vọng:
- Exit 0.
- claimed=1.
- sent=1.
- failed=0.
- Reminder chuyển sang sent.
- sent_at khớp T2.
- Mailpit có đúng một email mới.
Chờ email xuất hiện tối đa 15 giây.

Đọc chi tiết email qua Mailpit API và kiểm tra:
- Người nhận đúng khách hàng của booking.
- Booking code GS-1021.
- Ngày chụp mới.
- Giờ makeup và giờ chụp.
- Mốc chuẩn bị phù hợp.
- Nội dung đúng dữ liệu nghiệp vụ.
Ghi lại message ID để kiểm chứng lượt tiếp theo.
5.5. Lượt 3 — Chạy lặp
Thiết lập:
APP_NOW=T3
Chạy:
npm --prefix server run reminders
Kỳ vọng:
- Exit 0.
- claimed=0.
- sent=0.
- failed=0.
- Reminder vẫn sent.
- sent_at không bị cập nhật lại.
- Mailpit vẫn chỉ có một email tương ứng.
- Không có message ID mới cho reminder mục tiêu.
5.6. Bảng tổng hợp bắt buộc
Chỉ số	T1 — Trước hạn	T2 — Đúng hạn	T3 — Chạy lặp
Expected claimed	0	1	0
Expected sent	0	1	0
Expected failed	0	0	0
Expected emailStatus	queued	sent	sent
Expected Mailpit total	0	1	1
Actual claimed	Chờ chạy	Chờ chạy	Chờ chạy
Actual sent	Chờ chạy	Chờ chạy	Chờ chạy
Actual failed	Chờ chạy	Chờ chạy	Chờ chạy
Actual emailStatus	Chờ chạy	Chờ chạy	Chờ chạy
Actual Mailpit total	Chờ chạy	Chờ chạy	Chờ chạy
Exit code	Chờ chạy	Chờ chạy	Chờ chạy


Không điền số liệu kỳ vọng vào kết quả thực tế nếu chưa quan sát được.
Bước 6 — Hậu kiểm tính toàn vẹn và bảo toàn bằng chứng
Dừng sạch tiến trình Express và Vite preview.

Ghi nhận trạng thái thoát của từng tiến trình, phân biệt dừng chủ động với lỗi runtime.

Kiểm tra lại:
- gs_test vẫn có 0 bảng ứng dụng.
- Không có thay đổi ngoài dự kiến trong gs_demo.
- 324 file tracked của bản export vẫn khớp baseline.
- client/dist/ không bị thay đổi so với checksum đầu Phase 1.4.
- Không thay đổi test, package manifest và lockfile.
- Không tạo .env ngoài dự kiến.
- Repository chính không phát sinh diff.
Chạy tại repository chính:
git status -sb
git diff --stat
git diff --check
git diff -- server/test
git diff --cached --stat
6.1. Lưu transcript
Tạo các file:
PA5/P5-04/evidence/phase-1.4/
├── 14-phase14-preflight.log
├── 15-seed-idempotency.log
├── 16-express-vite-smoke.log
├── 17-admin-reschedule.log
├── 18-reminder-mailpit.log
├── 19-precleanup-integrity.log
├── 20-cleanup-verification.log
├── 21-phase14-summary.log
├── SHA256SUMS.precleanup
└── SHA256SUMS
Mỗi transcript cần có:
- Thời gian thực tế UTC+7.
- SHA baseline.
- Phiên bản công cụ tương ứng.
- Lệnh thực thi đã che credential.
- Output thực tế.
- Exit code.
- Kết quả kiểm chứng.
- Giới hạn và lỗi nếu có.
Lưu thêm manifest checksum build hoặc script kiểm chứng đã loại bỏ dữ liệu nhạy cảm nếu cần thiết cho việc tái lập.
6.2. Bảo toàn bằng chứng trước cleanup
Thực hiện theo thứ tự:
1. Rà soát và che thông tin nhạy cảm trong log.
2. Lưu log 14–19 và các bằng chứng liên quan ngoài repository.
3. Xác nhận bản sao đầy đủ.
4. Với log không cần che dữ liệu, kiểm tra byte-for-byte nếu có bản gốc riêng.
5. Với log đã che dữ liệu, ghi rõ tình trạng redaction.
6. Tạo SHA256SUMS.precleanup.
7. Kiểm tra checksum và ghi nhận exit code.
Không đưa vào thư mục evidence:
- Credential.
- JWT.
- .env.
- marking.env.
- PostgreSQL dump.
- npm cache.
- node_modules.
- Dữ liệu xác thực runtime.
Nếu không thể bảo toàn hoặc xác minh bản sao bằng chứng, dừng thao tác xóa tài nguyên chứa bằng chứng và báo cáo nguyên nhân.
Bước 7 — Cleanup và xác minh sau cleanup
Chỉ thực hiện khi đã bảo toàn bằng chứng thành công.
7.1. Cleanup tài nguyên P5-04
Kiểm tra quyền sở hữu từng tài nguyên trước khi xóa.

Phạm vi dự kiến:
gs-p5-04-phase14-app
gs-p5-04-mailpit
gs-p5-04-pg
gs-p5-04-net
/tmp/gs-p5-04-20261217
Bao gồm các Node container tạm khác do chính phiên P5-04 tạo nếu còn tồn tại.

Kiểm tra cả Docker volume và anonymous volume của PostgreSQL.

Chỉ xóa volume sau khi xác nhận thuộc riêng môi trường thử nghiệm P5-04, không chứa dữ liệu dùng chung và không được container khác sử dụng.

Không xóa Docker image có sẵn.

Không sử dụng:
docker system prune
docker volume prune
docker container prune
docker network prune
Không cleanup diện rộng dựa trên wildcard thiếu kiểm chứng.

Không xóa thư mục Web/PA5/P5-04/ đang chứa bằng chứng.
7.2. Xác minh cleanup
Kiểm tra:
docker ps -a --filter name=gs-p5-04

docker network ls --filter name=gs-p5-04
Đối chiếu danh sách volume đã ghi nhận trước cleanup.

Xác nhận:
- Không còn container thử nghiệm P5-04 ngoài dự kiến.
- Không còn network thử nghiệm.
- Không còn volume tạm thuộc phiên ngoài dự kiến.
- Không còn thư mục /tmp/gs-p5-04-20261217.
- Không còn tiến trình thử nghiệm do phiên tạo.
- Không xóa hoặc dừng container thuộc dự án khác.
- Thư mục bằng chứng vẫn còn đầy đủ.
- Repository chính sạch.
Thực hiện lại kiểm tra Git cuối cùng.
7.3. Hoàn thiện checksum cuối
Ghi log:
20-cleanup-verification.log
21-phase14-summary.log
Tạo SHA256SUMS cho toàn bộ file bằng chứng cần giữ, bao gồm log sau cleanup và manifest trước cleanup, loại trừ chính file SHA256SUMS.

Chạy:
sha256sum -c SHA256SUMS
Ghi nhận số file hợp lệ và exit code.

Không thay đổi các file đã được tính checksum sau khi xác minh nếu chưa tạo lại manifest tương ứng.
6. Verification — Tiêu chí nghiệm thu
Lập bảng gồm:
- STT.
- Hạng mục.
- Kỳ vọng.
- Kết quả thực tế.
- Exit code nếu áp dụng.
- Bằng chứng.
- Trạng thái.
Sử dụng một trong bốn trạng thái:
PASS
FAIL
NOT RUN
BLOCKED
6.1. Preflight
STT	Tiêu chí
01	SHA256SUMS Phase 1.2 hợp lệ
02	SHA256SUMS Phase 1.3 hợp lệ
03	Bản export khớp 324 file tracked
04	Production build 47 file tồn tại
05	Docker network internal và DNS hoạt động
06	Hai database có trạng thái ban đầu đúng kỳ vọng


6.2. Seed và database
STT	Tiêu chí
07	Seed lần 1 exit 0
08	Seed lần 2 exit 0
09	Số dòng và tập PK của 23 bảng khớp
10	144 ảnh và bản ghi tương ứng hợp lệ
11	Không có file thiếu, rỗng hoặc mồ côi
12	Dữ liệu GS-1021 và reminder mẫu đúng kỳ vọng
13	Database gs_test không bị ảnh hưởng theo phạm vi kiểm tra


6.3. Express và frontend
STT	Tiêu chí
14	Express khởi động thành công
15	Vite preview khởi động thành công
16	Trang production trả HTML hợp lệ
17	API catalogue trực tiếp trả dữ liệu hợp lệ
18	Vite proxy trả dữ liệu tương đương
19	Production build không thay đổi trong Phase 1.4


6.4. Booking và reminder
STT	Tiêu chí
20	Đăng nhập Admin thành công
21	Xác nhận điều kiện đổi lịch GS-1021
22	Availability xác nhận lịch hợp lệ
23	PATCH booking thành công
24	Lịch và jobs được cập nhật đúng
25	Tạo đúng một reminder active queued
26	sendAt khớp phép tính độc lập
27	Ghi nhận chính xác giới hạn tài khoản u-bao


6.5. Mailpit và APP_NOW
STT	Tiêu chí
28	Mailpit hoạt động trong mạng nội bộ
29	Trước hạn không gửi email
30	Đúng hạn gửi thành công một email
31	Người nhận và nội dung email hợp lệ
32	Chạy lặp không gửi trùng
33	Trạng thái reminder và sent_at đúng
34	Không sử dụng dịch vụ SMTP bên ngoài


6.6. Integrity và cleanup
STT	Tiêu chí
35	Source, test, schema và lockfile không đổi
36	Repository chính sạch
37	Transcript được rà soát dữ liệu nhạy cảm
38	SHA256SUMS trước cleanup hợp lệ
39	Container, network, volume và thư mục tạm được xử lý đúng phạm vi
40	Không ảnh hưởng dự án khác
41	SHA256SUMS cuối cùng hợp lệ


Đối với GET /api/reminders dưới phiên u-bao, ghi rõ NOT RUN vì giới hạn tài khoản seed. Không ghi PASS cho request chưa thực hiện.

Phân biệt tiêu chí nghiệm thu môi trường chính và kiểm chứng nghiệp vụ bổ sung khi đưa ra kết luận.
7. Deliverables — Kết quả bàn giao
Sau khi hoàn thành Phase 1.4, báo cáo bằng tiếng Việt với đầy đủ các phần sau.
7.1. Báo cáo kỹ thuật
1. Tóm tắt kết quả Phase 1.4.
2. SHA baseline và phiên bản công cụ thực tế.
3. Kết quả kiểm tra evidence Phase 1.2 và 1.3.
4. Bảng đối chiếu seed lần 1 và lần 2 trên 23 bảng.
5. Kết quả kiểm tra 144 ảnh và uploads.
6. Kết quả Express startup và Vite preview.
7. Kết quả HTTP smoke trực tiếp và qua proxy.
8. Kết quả đổi lịch GS-1021 qua API.
9. Kết quả tính độc lập thời điểm reminder R9.
10. Bảng kết quả Mailpit tại ba mốc APP_NOW.
11. Kết quả kiểm tra database isolation.
12. Kết quả kiểm tra Git và production build integrity.
13. Bảng nghiệm thu 41 tiêu chí.
14. Các cảnh báo, lỗi, giới hạn và nội dung chưa kiểm chứng.
15. Kết quả cleanup tài nguyên.
16. Danh sách file bằng chứng và checksum.
17. Nội dung bàn giao cho Kiệt và Nhựt.
7.2. Bản nháp AI-LOG
Cập nhật phần Phase 1.4 trong:
PA5/P5-04/drafts/AI-LOG-draft-93.md
Giữ nguyên nội dung lịch sử của các Phase trước. Nếu cần đính chính, thêm ghi chú có ngày và nguyên nhân.

Sử dụng các trường:
- Date:
- Member:
- Tool:
- Request:
- Changed:
- Rejected:
- Checked:
- Commits:
Yêu cầu:
- Ghi đúng công cụ AI và vai trò thực tế của Antigravity CLI, OpenAI Codex cùng các công cụ kỹ thuật.
- Phân biệt prompt gốc với prompt được assistant đề xuất.
- Ghi nhận việc Hưng review và phê duyệt phạm vi trước khi thực thi.
- Ghi nhận việc review phát hiện endpoint API không đúng trong prompt ban đầu.
- Ghi nhận giới hạn tài khoản u-bao.
- Ghi nhận các phương án đã thực sự loại bỏ.
- Ghi đúng output và exit code.
- Không mô tả sai lệch trong prompt thành lỗi runtime của GradStudio.
- Không bịa commit sửa lỗi khi chưa có commit.
- Không dùng SHA baseline như commit mới của Phase 1.4.
Số mục [93] tiếp tục ở trạng thái dự kiến. Chờ phối hợp TV2 Kiệt trước khi ghi vào brief.md và AI-LOG.md chính thức.
7.3. Human gates và khả năng truy vết
Tổng hợp các quyết định thực tế do TV1 giữ quyền review:
- Lựa chọn môi trường Docker cô lập.
- Duyệt phạm vi kiểm thử.
- Duyệt phương án tạo reminder bằng API.
- Duyệt sử dụng APP_NOW ba mốc.
- Duyệt phạm vi thay đổi dữ liệu demo tạm.
- Duyệt cleanup tài nguyên sau khi bảo toàn bằng chứng.
- Quyết định không tự động nâng dependency.
- Quyết định chưa cho phép thao tác Git thay đổi repository.
Phân biệt rõ người phê duyệt và công cụ trực tiếp thực thi.

Đề xuất cách đưa bằng chứng cần thiết vào hồ sơ PA5 để người chấm có thể truy vết từ ZIP cuối cùng.

Không tự động chuyển các bằng chứng ngoài repository vào repository.
7.4. Kết luận và bước tiếp theo
Cuối báo cáo cần nêu rõ:
- Phase 1.4 có đủ điều kiện nghiệm thu hay không.
- Những tiêu chí nào chưa đạt hoặc chưa chạy.
- Có cần thực hiện lại bước nào không.
- Những quyết định cần TV1 review.
- Mức độ sẵn sàng cho Phase 1.5.
- Đề xuất prompt Phase 1.5 theo khung 7 phần.
Phase 1.5 dự kiến gồm:
- Tổng hợp hướng dẫn môi trường chạy sạch.
- Chuẩn bị tài liệu bàn giao cho TV2 và TV3.
- Đồng bộ prompt và AI-LOG sau khi thống nhất với Kiệt.
- Đề xuất nhánh chore/pa5-tv1-p5-04-clean-env.
- Đề xuất cách tách commit và chuẩn bị PR cho Nhựt review.
DỪNG SAU PHASE 1.4 ĐỂ TÔI REVIEW.

KHÔNG TỰ ĐỘNG TRIỂN KHAI PHASE 1.5.

KHÔNG TỰ Ý TẠO BRANCH, COMMIT, PUSH, PR HOẶC TAG.
````

#### Phase 1.5A — Khảo sát GitHub, ownership và phương án tích hợp tài liệu

**Lượt 1.5A [Loại A — Prompt khảo sát GitHub và ownership]:**

````text
1. Context — Bối cảnh
Tôi là Lê Quốc Hưng — 24120184 — TV1 của nhóm GradStudio.

Đóng vai Senior Software Engineer, Technical Lead và Git Workflow Reviewer, tiếp tục đồng hành cùng tôi triển khai PA5 theo kế hoạch nhóm đã thống nhất.
1.1. Thông tin dự án
Thuộc tính	Giá trị
Repository	Web/PA5/GradStudio
GitHub	https://github.com/LqHung06/GradStudio
Task	P5-04 — Chốt môi trường chạy sạch
Phase	1.5A — Khảo sát GitHub, ownership và phương án tích hợp tài liệu
Owner	TV1 — Lê Quốc Hưng
Reviewer	TV3 — Lê Công Minh Nhựt
Deadline nội bộ	18/12/2026 lúc 20:00
Múi giờ	UTC+7


Baseline PA5 đã được xác nhận tại P5-01:
aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d
1.2. Thành viên và phân công
TV1 — Lê Quốc Hưng — 24120184 — LqHung06
- Baseline PA5.
- Môi trường chạy sạch.
- Formatter, lint và quality gates.
- GitHub Actions CI.
- AGENTS.md và rules.
- Rà soát bản nộp, tag final và nộp bài.
- Review công việc TV2.
TV2 — Đặng Hoàng Tuấn Kiệt — 24120354 — kikimeomeo
- Đối chiếu AI-LOG.
- HTTP tests và frontend build.
- Tổng hợp Human gates và nhật ký.
- Diễn tập môi trường sạch.
- Đóng gói bản nộp.
TV3 — Lê Công Minh Nhựt — 24120211 — lecongminhnhut
- Timeline AGENTS.md.
- Minh chứng gate đỏ và xanh.
- Self-review.
- HARNESS.md.
- SELF_ASSESSMENT_REPORT.md.
- Kiểm tra ZIP độc lập.
- Review công việc TV1.
Không tự thay đổi phân công hoặc quyền sở hữu tài liệu của các thành viên.
1.3. Các Phase đã được nghiệm thu
Tôi đã review và chấp nhận Phase 1.1–1.4 thuộc P5-04.
Phase	Nội dung	Kết quả
1.1	Khảo sát môi trường và thiết kế chạy sạch	Đã duyệt
1.2	Docker, PostgreSQL và cài dependency	Đã duyệt
1.3	HTTP tests và frontend production build offline	Đã duyệt
1.4	Integration smoke, Mailpit và cleanup	Đã duyệt


Các kết quả đã kiểm chứng trên baseline aa92db2:
- Node.js v22.23.5.
- npm 10.9.9.
- PostgreSQL 17.12.
- Vite 7.3.7.
- Server npm ci --ignore-scripts exit 0.
- Client npm ci exit 0.
- HTTP tests 43/43 PASS.
- Production build exit 0, 47 file.
- 324/324 Git blob hash khớp baseline.
- Seed hai lần, 23/23 bảng khớp số dòng và tập khóa chính.
- 144/144 ảnh khớp database và filesystem.
- Express và Vite preview hoạt động.
- /api/services trực tiếp và qua proxy trả JSON tương đương.
- GS-1021 đổi lịch thành công bằng API Admin.
- Thời điểm reminder R9 được tính đúng theo kiểm chứng độc lập.
- Mailpit và APP_NOW kiểm chứng 0 → 1 → 0 thư mới.
- Phase 1.4 đạt 40 PASS / 1 NOT RUN / 0 FAIL trên 41 tiêu chí.
- SHA256SUMS các Phase đã được kiểm tra.
- Container, network, volume và thư mục tạm P5-04 đã được cleanup.
- Repository gốc sạch sau Phase 1.4.
Các giới hạn cần giữ nguyên:
- GET /api/reminders dưới phiên u-bao là NOT RUN do tài khoản story sử dụng mật khẩu ngẫu nhiên.
- Smoke HTTP chưa thay thế browser E2E.
- Chưa thực hiện VNPAY Sandbox thật trong P5-04.
- Chưa thay thế lượt kiểm chứng độc lập P5-06, P5-13 và P5-17.
- Cảnh báo dependency từ Phase 1.2 gồm server 2 high và client 1 critical, chưa xử lý trong P5-04.
- Có sự cố script kiểm chứng seed TypeError: t.pk_cols.map is not a function, đã sửa riêng script tạm và kiểm tra lại thành công. Không có thay đổi mã nguồn ứng dụng.
Các kết quả trên thuộc SHA đã kiểm chứng. Không tự động gán kết quả cho commit mới hơn.
1.4. Tài liệu và bằng chứng ngoài repository
Web/PA5/
├── GradStudio/
├── ke-hoach-PA5/
│   ├── TV1-nen-tang-gates-ci.md
│   ├── TV2-test-ai-log-dong-goi.md
│   └── TV3-harness-minh-chung-tu-cham.md
├── P5-01/
│   ├── baseline.md
│   └── prompt-goc.txt
└── P5-04/
    ├── prompts/
    │   ├── phase-1.1.txt
    │   ├── phase-1.2.txt
    │   ├── phase-1.3.txt
    │   └── phase-1.4.txt
    ├── drafts/
    │   └── AI-LOG-draft-93.md
    └── evidence/
        ├── phase-1.2/
        ├── phase-1.3/
        └── phase-1.4/
Bản nháp AI-LOG [93] hiện chỉ là số mục dự kiến, chưa được thống nhất với TV2 Kiệt.
1.5. Quyết định đã được TV1 phê duyệt
1. Nghiệm thu kết quả kỹ thuật Phase 1.4.
2. Chọn Option 2 cho vị trí ghi tài liệu chạy sạch — kiểm tra GitHub và tình trạng phối hợp trước khi quyết định file cần sửa.
3. Cho phép thực hiện riêng Phase 1.5A để khảo sát GitHub, branch, PR và ownership.
Chưa cho phép sửa file, tạo branch, commit, push hoặc mở PR.
2. Objective — Mục tiêu
Xác định trạng thái thực tế của repository và GitHub sau P5-01, từ đó đề xuất phương án đưa kết quả P5-04 vào repository đúng phạm vi TV1.

Các mục tiêu cụ thể:
1. Kiểm tra trạng thái Git local và GitHub mới nhất.
2. Xác định origin/main có tiến thêm commit kể từ aa92db2 hay không.
3. Kiểm tra các branch, PR và commit PA5 của TV2, TV3.
4. Xác định tình trạng P5-01, P5-02 và P5-03 dựa trên bằng chứng quan sát được.
5. Xác định số mục đang được sử dụng trong brief.md và AI-LOG.md.
6. Kiểm tra khả năng trùng số [93].
7. Xác định nguy cơ conflict khi cập nhật tài liệu.
8. Xác định vị trí phù hợp để ghi hướng dẫn môi trường chạy sạch.
9. Phân biệt nội dung TV1 trực tiếp thực hiện và nội dung cần bàn giao cho TV2/TV3.
10. Đề xuất phương án đưa minh chứng vào repository để người chấm có thể truy vết từ ZIP.
11. Đề xuất SHA nền, tên branch, phạm vi file và chuỗi commit dự kiến cho các Phase tiếp theo.
12. Chuẩn bị prompt Phase 1.5B để tôi review.
Không thực hiện thay các quyết định chưa được tôi hoặc thành viên liên quan xác nhận.
3. Scope — Phạm vi
3.1. Được phép thực hiện
- Đọc repository hiện tại.
- Đọc tài liệu kế hoạch PA5.
- Đọc bằng chứng P5-01 và P5-04 ngoài repository.
- Kiểm tra lịch sử Git.
- Kiểm tra local branches và remote-tracking branches.
- Thực hiện git fetch origin --prune.
- Kiểm tra GitHub bằng GitHub CLI hoặc API ở chế độ đọc.
- Đọc PR, issue, commit, review và CI run liên quan.
- So sánh nội dung file giữa các ref mà không checkout.
- Phân tích nguy cơ conflict.
- Đề xuất phương án phối hợp và bàn giao.
- Soạn báo cáo và prompt tiếp theo trong phản hồi.
3.2. File trọng tâm trong repository
AGENTS.md
HARNESS.md
AI-LOG.md
brief.md
BACKEND.md
FRONTEND.md
SELF_ASSESSMENT_REPORT.md
.gitignore

.github/workflows/ci.yml

client/package.json
client/package-lock.json
client/vite.config.js

server/package.json
server/package-lock.json
server/.env.example
server/test/README.md

docs/api/README.md
Đọc thêm các file khác khi cần xác định phạm vi thay đổi hoặc ảnh hưởng đến kết quả P5-04.
3.3. Tài liệu kế hoạch cần đối chiếu
- PA5/PA5-rubric-harness-and-ai-dossier.pdf.
- PA5/lo-trinh-PA5.html.
- PA5/ke-hoach-PA5/TV1-nen-tang-gates-ci.md.
- PA5/ke-hoach-PA5/TV2-test-ai-log-dong-goi.md.
- PA5/ke-hoach-PA5/TV3-harness-minh-chung-tu-cham.md.
- PA5/P5-01/baseline.md.
- Các bản nháp, nguồn prompt và transcript P5-04.
Đặc biệt đối chiếu các task:
Task	Nội dung
P5-01	Baseline
P5-02	Đối chiếu AI-LOG
P5-03	Timeline AGENTS.md
P5-04	Môi trường chạy sạch
P5-05	Formatter và lint
P5-06	HTTP tests và build
P5-07	CI
P5-08	Minh chứng gates
P5-10	Human gates và AI-LOG
P5-11	Rules
P5-12	HARNESS.md
P5-13	Diễn tập bản sạch
P5-17	Chạy gate và đóng gói từ final


3.4. Ngoài phạm vi
- Triển khai formatter hoặc lint.
- Chỉnh sửa GitHub Actions.
- Cập nhật rules.
- Chỉnh sửa source code.
- Thực hiện lại HTTP tests, build, seed hoặc smoke.
- Khởi tạo Docker hoặc database mới.
- Rà soát và nâng dependency.
- Viết chính thức HARNESS.md.
- Thực hiện thay task của TV2 hoặc TV3.
- Tạo branch hoặc commit tài liệu.
4. Constraints — Ràng buộc
4.1. Git
Chỉ thực hiện các thao tác đọc, ngoại trừ git fetch origin --prune đã được cho phép để cập nhật remote-tracking refs.

Không thực hiện các thao tác sau:
git checkout
git switch
git pull
git add
git commit
git push
git merge
git rebase
git reset
git clean
git stash
git cherry-pick
git tag
git worktree add
Không tạo, đổi tên hoặc xóa local branch.

Không thay đổi Git config.

Không thay đổi lịch sử Git hoặc thông tin tác giả.

Không xóa dangling objects hoặc chạy các thao tác dọn lịch sử Git.

Nếu working tree có thay đổi chưa commit, giữ nguyên toàn bộ thay đổi và ghi nhận hiện trạng.
4.2. GitHub
Chỉ sử dụng GitHub ở chế độ đọc.

Không:
- Tạo hoặc chỉnh sửa PR.
- Gửi review.
- Đăng comment.
- Approve hoặc request changes.
- Tạo hoặc đóng issue.
- Gán reviewer hoặc assignee.
- Trigger hoặc rerun GitHub Actions.
- Merge hoặc xóa branch.
- Thay đổi repository settings.
- Gửi tin nhắn cho thành viên khác.
4.3. File và bằng chứng
Không chỉnh sửa bất kỳ file nào trong repository.

Không chỉnh sửa:
PA5/P5-01/
PA5/P5-04/prompts/
PA5/P5-04/drafts/
PA5/P5-04/evidence/
PA5/ke-hoach-PA5/
PA5/lo-trinh-PA5.html
Không thay đổi checksum hoặc ghi đè transcript.

Không tạo tài liệu mới trong Phase 1.5A.

Chỉ đề xuất nội dung cần chỉnh sửa trong phản hồi.
4.4. Bảo mật
- Không đọc hoặc hiển thị giá trị secret thực tế.
- Không truy cập marking.env.
- Không hiển thị GitHub token.
- Không in biến môi trường chứa credential.
- Không sử dụng chế độ debug có thể làm lộ thông tin xác thực.
- Không sao chép nội dung nhạy cảm từ lịch sử Git vào báo cáo.
Nếu phát hiện dấu hiệu secret trong nội dung được kiểm tra, chỉ báo loại vấn đề, phạm vi và vị trí cần xử lý đã che dữ liệu.
4.5. Ownership và tính trung thực
- Không mặc định branch chưa push là chưa có công việc.
- Không kết luận thành viên chưa làm task chỉ vì không thấy PR công khai.
- Không xem branch tồn tại là bằng chứng task đã hoàn thành.
- Không xem CI xanh là bằng chứng tất cả gate PA5 đã đạt.
- Không tự chốt số mục AI-LOG khi chưa có đủ thông tin.
- Không tự coi [93] là số mục chính thức.
- Không tự coi bằng chứng P5-04 là kết quả P5-06 hoặc P5-13.
- Không suy diễn trạng thái review của thành viên khác.
Phân biệt rõ thông tin:
VERIFIED       — Đã xác minh bằng bằng chứng
IN PROGRESS    — Có bằng chứng đang thực hiện
NOT OBSERVED   — Chưa quan sát thấy
UNCONFIRMED    — Cần thành viên xác nhận
BLOCKED        — Không thể kiểm tra do giới hạn kỹ thuật
5. Implementation — Các bước thực hiện
Bước 1 — Kiểm kê Git local trước khi fetch
Kiểm tra repository và thư mục làm việc.

Thực hiện các lệnh phù hợp:
git status -sb
git branch -vv
git remote -v
git rev-parse HEAD
git rev-parse origin/main
git rev-list --count HEAD
git worktree list
git diff --stat
git diff --check
git diff -- server/test
git diff --cached --stat
Che thông tin xác thực nếu remote URL chứa credential.

Kiểm tra thêm:
- Branch hiện hành.
- Upstream.
- Ahead/behind.
- Untracked files.
- Staged changes.
- Trạng thái local branch PA4 cũ.
- Sự tồn tại của local branch PA5.
- Trạng thái tác giả Git hiện tại, không công khai email nếu không cần thiết.
Lưu thông tin trong báo cáo để đối chiếu sau fetch.

Không chỉnh sửa working tree.
Bước 2 — Đồng bộ thông tin từ GitHub
Được phép chạy:
git fetch origin --prune
Sau đó kiểm tra:
git status -sb
git rev-parse HEAD
git rev-parse origin/main
git rev-list --count origin/main
git rev-list --left-right --count HEAD...origin/main
git branch -r
git branch -vv
git ls-remote origin refs/heads/main
Kiểm tra:
- Remote-tracking ref nào vừa được cập nhật.
- Branch từ xa nào mới xuất hiện.
- Remote-tracking ref nào bị prune.
- Local branch có upstream đã bị xóa hay không.
- HEAD local có thay đổi ngoài dự kiến hay không.
- origin/main có khớp với GitHub thực tế hay không.
Lập bảng so sánh:
Thuộc tính	Trước fetch	Sau fetch	Nhận xét
HEAD
origin/main
Commit count
Ahead/behind
Local branches
Remote branches
Working tree


Nếu fetch thất bại, ghi exit code và nguyên nhân thực tế đã che credential.

Tiếp tục các phần có thể kiểm tra độc lập và ghi rõ độ mới của dữ liệu.
Bước 3 — Đối chiếu với baseline P5-01
Sử dụng baseline đầy đủ:
aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d
Kiểm tra quan hệ lịch sử giữa baseline, HEAD và origin/main.

Các lệnh tham khảo:
git merge-base --is-ancestor \
  aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d \
  origin/main
git log --oneline --decorate \
  aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d..origin/main
git diff --stat \
  aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d \
  origin/main
git diff --name-status \
  aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d \
  origin/main
Nếu origin/main vẫn bằng baseline:
- Xác nhận không có thay đổi trên main.
- Tiếp tục kiểm tra branch riêng và PR.
Nếu origin/main đã tiến:
- Liệt kê từng commit mới.
- Ghi SHA, ngày, tác giả và nội dung.
- Phân loại thay đổi theo thành viên.
- Phân loại thay đổi tài liệu, dependency, test, source hoặc CI.
- Xác định ảnh hưởng đến bằng chứng P5-04.
Nếu baseline không còn là ancestor của origin/main, ghi nhận bất thường và phân tích lịch sử trước khi đề xuất SHA mới.

Không tự động đồng bộ local main hoặc chuyển sang commit mới.
Đánh giá khả năng tái sử dụng bằng chứng
Lập bảng:
Loại thay đổi	Ảnh hưởng P5-04	Có cần kiểm chứng lại?
AI-LOG/brief
HARNESS/tài liệu
Package manifest
Lockfile
Server source
HTTP tests
Client source
Vite config
Seed/schema
CI workflow


Nếu có thay đổi ảnh hưởng đến môi trường chạy, đề xuất phạm vi kiểm tra lại phù hợp.

Chưa thực hiện lại bất kỳ lượt kiểm thử nào.
Bước 4 — Kiểm tra branch, PR, issue và CI trên GitHub
Sử dụng GitHub CLI hoặc API read-only tương ứng.

Các lệnh tham khảo:
gh pr list --state open --limit 100
gh pr list --state merged --limit 30
gh pr list --state closed --limit 30
gh issue list --state open --limit 100
gh run list --limit 15
Kiểm tra branch từ xa:
git for-each-ref \
  --sort=-committerdate \
  --format='%(refname:short) | %(objectname:short) | %(committerdate:iso8601) | %(subject)' \
  refs/remotes/origin/
Tập trung vào:
- Các hoạt động từ sau baseline PA5.
- Branch hoặc PR có tên liên quan đến PA5.
- Hoạt động mới của LqHung06.
- Hoạt động mới của kikimeomeo.
- Hoạt động mới của lecongminhnhut.
- Các thay đổi liên quan P5-01, P5-02, P5-03 và P5-04.
- Các PR thay đổi file dùng chung.
Không chỉ lọc theo từ khóa pa5, vì thành viên có thể sử dụng tên branch khác.

Đối với PR liên quan, kiểm tra:
- PR number.
- URL.
- Title.
- Author.
- Base branch.
- Head branch.
- Head SHA.
- Trạng thái draft/open/merged/closed.
- Danh sách commit.
- Danh sách file thay đổi.
- Review decision.
- CI status.
- Các yêu cầu review liên quan TV1.
Có thể sử dụng:
gh pr view <number>
gh pr diff <number> --name-only
gh pr checks <number>
Chỉ đọc, không đăng phản hồi.

Lập bảng:
PR/Branch	Owner	SHA	Task liên quan	File thay đổi	Trạng thái	Ảnh hưởng TV1


Phân biệt PR đã merge, PR đang mở, branch chưa có PR và branch lịch sử PA4.
Bước 5 — Xác định trạng thái P5-01, P5-02, P5-03
Đối chiếu bằng chứng GitHub với kế hoạch nhóm và tài liệu ngoài repository.
P5-01 — TV1 Hưng
Kiểm tra:
- SHA nền đã được xác nhận.
- Biên bản PA5/P5-01/baseline.md.
- Tình trạng công bố baseline nếu có bằng chứng.
- Tình trạng review của Nhựt nếu có bằng chứng.
Không tự xem việc có biên bản local là bằng chứng Nhựt đã review.
P5-02 — TV2 Kiệt
Kiểm tra:
- Có branch hoặc PR đối chiếu AI-LOG hay không.
- Có tài liệu so sánh PA2–PA4 hay không.
- Có thay đổi brief.md hoặc AI-LOG.md hay không.
- Có sử dụng số mục [93] hoặc các số tiếp theo hay không.
- Có yêu cầu Hưng review hay không.
Nếu có PR thuộc trách nhiệm review của Hưng, lập danh sách nội dung cần review. Chưa thực hiện review chính thức hoặc gửi nhận xét.
P5-03 — TV3 Nhựt
Kiểm tra:
- Có branch hoặc PR timeline AGENTS.md hay không.
- Có thay đổi HARNESS.md hay không.
- Đã ghi nhận các commit lịch sử rules nào.
- Có sử dụng số mục nhật ký mới hay không.
- Có thay đổi liên quan đến phần How to run them hay không.
Lập bảng tổng hợp:
Task	Owner	Reviewer	Bằng chứng GitHub	Bằng chứng local	Trạng thái	Việc cần phối hợp


Không suy diễn công việc chưa push của Kiệt hoặc Nhựt.
Bước 6 — Kiểm tra nguy cơ trùng số AI-LOG và brief
Đây là phần ưu tiên cao của Phase 1.5A.

Đọc nội dung trực tiếp tại các ref liên quan mà không checkout.

Ví dụ:
git show origin/main:AI-LOG.md
git show origin/main:brief.md
Đối với branch thành viên:
git show <remote-ref>:AI-LOG.md
git show <remote-ref>:brief.md
Kiểm tra lịch sử riêng từng file:
git log --follow --oneline -- AI-LOG.md

git log --follow --oneline -- brief.md
Kiểm tra diff của từng branch so với merge base phù hợp:
git diff origin/main...<remote-ref> -- AI-LOG.md

git diff origin/main...<remote-ref> -- brief.md
Nếu PR đến từ ref không có sẵn local, sử dụng GitHub API read-only để đọc nội dung và diff tại head SHA của PR.
Nội dung cần xác định
- Mục cuối cùng của PA4.
- Mục cuối cùng hiện có trên origin/main.
- Số mục mới đã được sử dụng trên từng branch.
- Tác giả từng mục.
- Ngày thực hiện.
- Task tương ứng.
- Mục nào đang tồn tại ở nhiều branch.
- Mục nào có khả năng trùng số.
- brief.md và AI-LOG.md có đang đồng bộ quy ước đánh số hay không.
- Đã có heading PA#5 hay chưa.
- Cấu trúc nào cần tiếp tục sử dụng.
Không chỉ tìm số lớn nhất bằng regex. Cần đọc cấu trúc heading thực tế và phân biệt số mục nhật ký với số thứ tự xuất hiện trong nội dung prompt.
Bảng đối chiếu bắt buộc
Ref	File	Mục cuối	Số mục PA5 mới	Thành viên	Task	Nguy cơ trùng


Phân tích các trường hợp:
1. [93] chưa được sử dụng trên tất cả các ref quan sát được.
2. [93] đã được Kiệt sử dụng.
3. [93] đã được Nhựt sử dụng.
4. Nhiều thành viên cùng sử dụng [93].
5. Chưa đủ khả năng xác nhận do thay đổi chưa push.
Đề xuất phương án đánh số tương ứng, nhưng chưa chỉnh sửa bất kỳ file nào.

Giữ nguyên các mục PA2–PA4 và không đề xuất viết lại lịch sử.
Bước 7 — Review bản nháp và bằng chứng P5-04
Đọc:
PA5/P5-04/drafts/AI-LOG-draft-93.md
PA5/P5-04/prompts/phase-1.1.txt
PA5/P5-04/prompts/phase-1.2.txt
PA5/P5-04/prompts/phase-1.3.txt
PA5/P5-04/prompts/phase-1.4.txt
Đối chiếu với transcript và kết quả đã nghiệm thu.

Kiểm tra:
- Thứ tự Phase 1.1 → 1.4.
- Tiêu đề bản nháp hiện có.
- Các trạng thái review đã cũ.
- Tính chính xác của Tool, Request, Changed, Rejected, Checked và Commits.
- Phân biệt vai trò Antigravity CLI và OpenAI Codex.
- Phân biệt prompt thực tế với nội dung assistant đề xuất.
- Sự cố script inspect.
- Giới hạn tài khoản u-bao.
- Cảnh báo npm.
- Các quyết định do Hưng trực tiếp phê duyệt.
- Đường dẫn bằng chứng nằm ngoài repository.
Kiểm tra lại checksum của các bộ evidence nếu cần:
sha256sum -c SHA256SUMS
Chỉ kiểm tra manifest hiện có, không tạo hoặc sửa checksum.
Các điểm đã phát hiện cần đối chiếu lại
- Phase 1.4 đang được đặt trước Phase 1.1–1.3 trong bản nháp.
- Tiêu đề [93] chưa bao phủ đầy đủ Phase 1.4.
- Một số trạng thái review cần cập nhật.
- Số mục chính thức chưa thống nhất với Kiệt.
- Các đường dẫn PA5/P5-04/... nằm ngoài ZIP repository dự kiến.
Đề xuất danh sách chỉnh sửa cho Phase 1.5B.

Không trực tiếp thay đổi bản nháp ở Phase 1.5A.
Bước 8 — Phân tích ownership và nguy cơ conflict
Đối chiếu ownership trong kế hoạch PA5 với AGENTS.md hiện tại.

Lưu ý AGENTS.md vẫn đang phản ánh giai đoạn PA4 và sẽ được đồng bộ tại P5-11.

Đối với từng file, xác định:
- Owner theo kế hoạch.
- Thành viên đang thay đổi file trên branch hoặc PR.
- Vị trí dự kiến TV1 cần chỉnh.
- Có khả năng sửa trùng đoạn hay không.
- Nguy cơ conflict về Git.
- Nguy cơ trùng nội dung hoặc mâu thuẫn tài liệu.
- Điều kiện cần phối hợp.
- Khuyến nghị xử lý.
Lập bảng:
File	Owner	Thay đổi đang diễn ra	Nhu cầu TV1	Nguy cơ conflict	Phương án
AGENTS.md	TV1
HARNESS.md	TV3
AI-LOG.md	TV2 tổng hợp
brief.md	TV2 phối hợp
BACKEND.md	Đối chiếu
FRONTEND.md	Đối chiếu
SELF_ASSESSMENT_REPORT.md	TV3
checks/	Theo từng task
.github/workflows/ci.yml	TV1


Phân loại mức độ:
LOW
MEDIUM
HIGH
UNCONFIRMED
Nếu không có branch công khai đang thay đổi file, vẫn ghi nhận khả năng tồn tại công việc local chưa push.

Không thực hiện merge thử, rebase hoặc thay đổi working tree để kiểm tra conflict.
Bước 9 — Đề xuất vị trí ghi hướng dẫn chạy sạch
Phân tích tối thiểu bốn phương án.
Phương án A — Cập nhật trực tiếp HARNESS.md
TV1 bổ sung phần How to run them vào HARNESS.md để TV3 review.

Đánh giá:
- Mức độ phù hợp rubric.
- Ownership của TV3 tại P5-12.
- Khả năng conflict.
- Khả năng đồng bộ lệnh sau P5-05 và P5-07.
Phương án B — Cập nhật BACKEND.md mục 2
TV1 cập nhật hướng dẫn môi trường sạch tại tài liệu backend hiện có và bàn giao nội dung cho Nhựt dẫn chiếu.

Đánh giá:
- Khả năng tái sử dụng nội dung PA4.
- Rủi ro làm sai lệch bằng chứng lịch sử.
- Khả năng mô tả đầy đủ frontend, backend và database.
- Mức độ phù hợp với cấu trúc tài liệu hiện tại.
Phương án C — Tạo tài liệu riêng cho môi trường PA5
Tên file dự kiến:
docs/pa5-clean-environment.md
TV1 chịu trách nhiệm tài liệu chạy sạch. Nhựt sử dụng khi xây dựng HARNESS.md.

Đánh giá:
- Khả năng tránh conflict.
- Khả năng tái lập độc lập.
- Nguy cơ trùng lặp tài liệu.
- Chi phí duy trì đồng bộ.
- Khả năng truy vết từ HARNESS.md trong ZIP.
Phương án D — Bàn giao ngoài repository trước
TV1 chỉ chuẩn bị nội dung hướng dẫn ngoài repository ở Phase 1.5B, sau đó phối hợp Nhựt quyết định nơi tích hợp chính thức.

Đánh giá:
- Khả năng giảm conflict trước mắt.
- Rủi ro thiếu lịch sử Git nếu bàn giao kéo dài.
- Mức độ phù hợp với deadline P5-04.
- Điều kiện để đưa nội dung vào repository kịp thời.
Bảng so sánh
Tiêu chí	A	B	C	D
Phù hợp rubric
Đúng ownership
Nguy cơ conflict
Khả năng tái lập
Khả năng truy vết trong ZIP
Chi phí bảo trì
Phù hợp P5-12
Phù hợp deadline


Sau khi đánh giá, chọn một phương án ưu tiên và một phương án dự phòng.

Giải thích căn cứ từ hiện trạng GitHub và tài liệu thực tế.

Dù lựa chọn phương án nào, HARNESS.md cuối cùng vẫn phải có đầy đủ phần How to run them theo rubric PA5.
Bước 10 — Đề xuất cấu trúc hướng dẫn P5-04
Chưa viết file. Chỉ đề xuất outline nội dung cần bàn giao.

Tối thiểu gồm:
1. Baseline và phạm vi kiểm chứng.
2. Yêu cầu Node.js 22, npm và PostgreSQL 17.
3. Cài dependency theo lockfile.
4. Ma trận biến môi trường cho test, demo và CI.
5. Tạo database test và demo tách biệt.
6. Chạy HTTP test suite.
7. Build React.
8. Seed database.
9. Start Express.
10. Vite preview và API proxy.
11. Smoke test.
12. Mailpit và APP_NOW nếu cần kiểm chứng reminder.
13. Cleanup.
14. Troubleshooting.
15. Các giới hạn đã xác định.
Phân biệt ba nhóm lệnh:
Nhóm	Ví dụ
Setup	npm ci, tạo DB, cấu hình env
Gate	npm test, formatter và lint sau khi triển khai
Smoke/Integration	Seed, start, preview, API proxy, Mailpit


Không ghi formatter, lint hoặc workflow PA5 là đã triển khai nếu chưa có commit và bằng chứng tương ứng.

Các hướng dẫn cần đủ rõ để Kiệt có thể chạy lại từ thư mục sạch trên máy khác.
Bước 11 — Đề xuất phương án truy vết minh chứng trong ZIP
Đánh giá cách chuyển bằng chứng từ:
Web/PA5/P5-04/
sang hồ sơ có thể kiểm chứng trong repository cuối cùng.

Phân loại:
- Nội dung phải có trong repository.
- Nội dung chỉ cần tóm tắt và dẫn chứng.
- Transcript có thể giữ ngoài repository để đối chiếu nội bộ.
- Nội dung cần chuyển cho Kiệt.
- Nội dung cần chuyển cho Nhựt.
- Nội dung không nên đưa vào ZIP.
Đối chiếu các file:
brief.md
AI-LOG.md
HARNESS.md
BACKEND.md
checks/gates-final.txt
checks/ci-runs.png
Đề xuất cách bảo đảm:
- Prompt nguyên văn có nguồn rõ ràng.
- AI-LOG có khả năng truy vết đến SHA và kết quả kiểm chứng.
- Không có liên kết chết trỏ đến thư mục ngoài ZIP.
- Không đưa credential hoặc dữ liệu runtime vào repository.
- Không dùng checksum đơn lẻ để thay thế nội dung bằng chứng mà người chấm không thể kiểm tra.
- Không sử dụng transcript Phase 1.3–1.4 thay cho checks/gates-final.txt.
- Phân biệt rõ SHA được kiểm chứng với SHA commit tài liệu sau này.
Chưa sao chép file bằng chứng vào repository.
Bước 12 — Đề xuất Git workflow cho Phase tiếp theo
Tên branch dự kiến:
chore/pa5-tv1-p5-04-clean-env
Kiểm tra:
- Branch này đã tồn tại local hoặc remote chưa.
- Tên branch có phù hợp quy ước hiện tại không.
- SHA nào phù hợp để tạo branch.
- Có cần chờ merge PR của Kiệt hoặc Nhựt không.
- Có thể làm song song phần nào mà không gây conflict.
- Cần review hoặc phối hợp trước với thành viên nào.
Đề xuất chuỗi commit theo nội dung thực tế.

Ví dụ tham khảo:
docs(brief): record PA5 clean environment prompts

docs(pa5): document reproducible clean environment setup

docs(ai-log): record P5-04 verification and human decisions
Đề xuất commit message cần mô tả cả nội dung thay đổi và lý do khi phù hợp.

Không tạo commit chỉ để tăng số lượng minh chứng.

Không tạo branch hoặc thực hiện commit trong Phase 1.5A.
Dự kiến các Phase tiếp theo
Phase	Công việc
1.5B	Chuẩn hóa tài liệu bàn giao và nhật ký nháp ngoài repository
1.5C	Tạo branch và cập nhật tài liệu đã duyệt
1.5D	Review diff, liên kết và đề xuất commit
1.5E	Commit, push và mở PR sau khi có phê duyệt
1.5F	Bàn giao Kiệt, Nhựt và nghiệm thu P5-04


Đánh giá xem các bước trên có cần điều chỉnh theo tình trạng thực tế hay không.
Bước 13 — Hậu kiểm Phase 1.5A
Chạy lại:
git status -sb
git rev-parse HEAD
git diff --stat
git diff --check
git diff -- server/test
git diff --cached --stat
Đối chiếu trước và sau khảo sát.

Xác nhận:
- Không thay đổi HEAD.
- Không thay đổi branch hiện hành.
- Không thay đổi file tracked.
- Không phát sinh file untracked do Phase này.
- Không stage file.
- Không thay đổi test.
- Không chỉnh sửa bằng chứng ngoài repository.
- Không tạo branch, commit, PR hoặc tag.
- Không gửi bất kỳ nội dung nào lên GitHub.
Nếu remote-tracking refs thay đổi do git fetch origin --prune, ghi nhận riêng trong báo cáo.
6. Verification — Tiêu chí nghiệm thu
Lập bảng kiểm chứng gồm:
- STT.
- Hạng mục.
- Kỳ vọng.
- Kết quả thực tế.
- Bằng chứng.
- Trạng thái.
6.1. Git và baseline
STT	Tiêu chí
01	Xác định HEAD local hiện tại
02	Xác định origin/main mới nhất
03	Kiểm tra kết quả fetch
04	Xác định ahead/behind
05	Đối chiếu baseline aa92db2
06	Phân tích toàn bộ thay đổi mới liên quan
07	Xác định ảnh hưởng tới bằng chứng P5-04


6.2. GitHub và phối hợp thành viên
STT	Tiêu chí
08	Kiểm tra branch PA5 liên quan
09	Kiểm tra PR đang mở
10	Kiểm tra PR đã merge hoặc đóng
11	Kiểm tra CI run mới nhất
12	Xác định tình trạng P5-01
13	Xác định tình trạng P5-02
14	Xác định tình trạng P5-03
15	Phân biệt điều đã xác minh và việc chưa quan sát được


6.3. AI-LOG và ownership
STT	Tiêu chí
16	Xác định mục cuối AI-LOG trên main
17	Xác định mục cuối brief trên main
18	Kiểm tra số mục trên các branch liên quan
19	Đánh giá nguy cơ trùng số [93]
20	Kiểm tra bản nháp P5-04
21	Kiểm tra trình tự thời gian các Phase
22	Kiểm tra quyền sở hữu từng tài liệu
23	Đánh giá nguy cơ conflict
24	Đề xuất nội dung cần phối hợp TV2/TV3


6.4. Phương án tích hợp
STT	Tiêu chí
25	So sánh bốn phương án lưu hướng dẫn
26	Đề xuất vị trí ưu tiên và dự phòng
27	Đề xuất outline hướng dẫn chạy sạch
28	Đề xuất khả năng truy vết bằng chứng trong ZIP
29	Đề xuất SHA và tên branch
30	Đề xuất chuỗi commit hợp lý
31	Xác định quyết định cần TV1 phê duyệt


6.5. Tính toàn vẹn và giới hạn thao tác
STT	Tiêu chí
32	HEAD và local branch không thay đổi
33	Working tree không phát sinh thay đổi
34	Không sửa source, test hoặc tài liệu
35	Không sửa transcript và checksum
36	Không tạo branch, commit, tag hoặc PR
37	Không gửi review hoặc comment GitHub
38	Không hiển thị secret


Sử dụng trạng thái PASS, FAIL, NOT RUN, BLOCKED hoặc UNCONFIRMED phù hợp.

Không ghi PASS cho những thông tin chưa xác minh được.
7. Deliverables — Kết quả bàn giao
Trả về báo cáo bằng tiếng Việt, có cấu trúc rõ ràng và dẫn chứng file, SHA hoặc GitHub permalink tương ứng.
7.1. Báo cáo khảo sát
1. Tóm tắt kết quả Phase 1.5A.
2. Bảng trạng thái Git trước và sau fetch.
3. SHA hiện tại của local main và GitHub main.
4. Danh sách commit mới kể từ baseline aa92db2.
5. Đánh giá ảnh hưởng tới kết quả P5-04.
6. Danh sách branch và PR PA5.
7. Trạng thái P5-01, P5-02, P5-03.
8. Danh sách công việc TV1 cần review cho Kiệt.
9. Bảng số mục brief.md và AI-LOG.md trên từng ref.
10. Đề xuất số mục nhật ký và giới hạn xác minh.
11. Bảng ownership và nguy cơ conflict.
12. Review bản nháp AI-LOG hiện tại.
13. So sánh bốn phương án ghi hướng dẫn chạy sạch.
14. Đề xuất phương án ưu tiên và dự phòng.
15. Đề xuất outline tài liệu P5-04.
16. Phương án bảo toàn khả năng truy vết trong ZIP.
17. Đề xuất SHA nền và tên branch.
18. Chuỗi commit dự kiến.
19. Bảng nghiệm thu 38 tiêu chí.
20. Trạng thái Git cuối phiên.
7.2. Nội dung phối hợp dự kiến
Chuẩn bị bản nháp nội dung trao đổi cho từng thành viên.

Đối với TV2 — Kiệt
- Xác nhận số mục AI-LOG và brief.
- Xác nhận file Kiệt đang phụ trách.
- Phương án tránh conflict.
- Kết quả môi trường chạy sạch bàn giao cho P5-06 và P5-13.
- Tình trạng P5-02 và nội dung cần Hưng review.
Đối với TV3 — Nhựt
- Xác nhận vị trí tích hợp hướng dẫn chạy sạch.
- Phạm vi TV1 được phép cập nhật.
- Hướng dẫn và bằng chứng cần bàn giao để viết HARNESS.md.
- Nội dung cần Nhựt review tại P5-04.
Chỉ soạn bản nháp, chưa gửi tin nhắn.
7.3. Nội dung AI-LOG dự kiến cho Phase 1.5A
Đề xuất nội dung theo mẫu:
- Date:
- Member:
- Tool:
- Request:
- Changed:
- Rejected:
- Checked:
- Commits:
Ghi đúng các thao tác thực tế.

Nếu chỉ khảo sát GitHub và không sửa file, ghi rõ điều đó.

Không tự bịa quyết định Rejected nếu không có phương án cụ thể được cân nhắc và loại bỏ.

Chỉ trả nội dung đề xuất trong báo cáo. Chưa ghi vào bản nháp hoặc repository.
7.4. Các quyết định cần tôi review
Cuối báo cáo, đưa ra danh sách quyết định theo dạng lựa chọn rõ ràng, kèm khuyến nghị và lý do:
1. Nghiệm thu Phase 1.5A.
2. Chọn vị trí lưu hướng dẫn chạy sạch.
3. Xác nhận phương án phối hợp với TV2 và TV3.
4. Chọn cách xử lý số mục [93].
5. Chọn phạm vi tài liệu cần chuẩn hóa trong Phase 1.5B.
6. Chọn SHA nền và tên branch dự kiến.
7. Quyết định bằng chứng nào cần tích hợp vào repository.
8. Có cần kiểm chứng lại một phần môi trường do main thay đổi hay không.
7.5. Prompt tiếp theo
Soạn đề xuất prompt Phase 1.5B theo đầy đủ khung 7 phần:
1. Context.
2. Objective.
3. Scope.
4. Constraints.
5. Implementation.
6. Verification.
7. Deliverables.
Phase 1.5B dự kiến chỉ chuẩn hóa tài liệu bàn giao và bản nháp AI-LOG ngoài repository theo phương án tôi sẽ duyệt.

DỪNG SAU PHASE 1.5A ĐỂ TÔI REVIEW.

CHƯA TRIỂN KHAI PHASE 1.5B.

KHÔNG TẠO BRANCH, KHÔNG SỬA FILE, KHÔNG COMMIT, KHÔNG PUSH, KHÔNG TẠO PR.
Ghi chú review dành cho bạn
Mình đã chủ động bổ sung một số yêu cầu quan trọng vào prompt lần này.
Điểm bổ sung	Mục đích
Kiểm tra merge base và ancestor	Phát hiện main tiến hoặc thay đổi lịch sử
Đọc file trên remote ref bằng git show	Tránh checkout làm ảnh hưởng working tree
Kiểm tra PR đã đóng và đã merge	Tránh bỏ sót công việc đã hoàn thành
Kiểm tra số mục trên từng branch	Giảm nguy cơ trùng AI-LOG
Phân biệt NOT OBSERVED và UNCONFIRMED	Tránh kết luận sai về công việc thành viên
So sánh bốn phương án tài liệu	Có căn cứ lựa chọn vị trí phù hợp
Đánh giá khả năng tái sử dụng bằng chứng	Tránh gán kết quả cũ cho SHA mới
Kiểm tra khả năng truy vết trong ZIP	Bảo đảm người chấm mở được minh chứng
Kiểm tra diff trước và sau khảo sát	Bảo toàn repository và lịch sử


Trạng thái hiện tại: Đã soạn xong prompt Phase 1.5A để bạn review. Mình chưa fetch GitHub, chưa chạy bất kỳ lệnh Git nào và chưa thay đổi repository trong lượt này.
````

#### Phase 1.5B — Chuẩn hóa tài liệu bàn giao và nhật ký ngoài repository

**Lượt 1.5A-duyệt [Loại C + B — Nghiệm thu Phase 1.5A & chốt 8 quyết định chuẩn bị Phase 1.5B]:**

````text
Tôi đã review báo cáo Phase 1.5A và chốt 8 quyết định
như sau.

1. APPROVE PHASE 1.5A

Chấp nhận kết quả khảo sát Git/GitHub, ownership và
phương án tích hợp tài liệu P5-04.

Giữ nguyên kết quả kiểm chứng tại baseline:

aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d

Chưa cần chạy lại HTTP tests, build, seed hoặc smoke
do không có thay đổi trên main tại thời điểm khảo sát.

Giữ trạng thái review P5-01 của Nhựt là UNCONFIRMED
nếu chưa có bằng chứng xác nhận.

Giữ P5-02 và P5-03 là NOT OBSERVED trên GitHub hoặc
UNCONFIRMED đối với công việc local chưa push.

Không kết luận thành viên chưa thực hiện công việc.

2. APPROVE OPTION C — TÀI LIỆU CHẠY SẠCH

Duyệt phương án tạo tài liệu riêng trong repository
ở Phase 1.5C:

docs/pa5-clean-environment.md

TV1 chịu trách nhiệm hướng dẫn môi trường chạy sạch.

TV2 sử dụng tài liệu để thực hiện P5-06 và P5-13.

TV3 sử dụng tài liệu để tổng hợp phần How to run them
trong HARNESS.md tại P5-12.

Không chỉnh trực tiếp HARNESS.md và BACKEND.md trong
P5-04 khi chưa có thống nhất bổ sung.

HARNESS.md cuối cùng vẫn cần đầy đủ hướng dẫn chạy
gate theo rubric PA5.

3. APPROVE PHƯƠNG ÁN PHỐI HỢP TV2/TV3

Tôi sẽ tự gửi nội dung trao đổi với Kiệt và Nhựt
để xác nhận số mục nhật ký, tiến độ P5-02/P5-03,
review P5-01 và vị trí tài liệu hướng dẫn.

Không tự gửi tin nhắn, comment hoặc review.

Không ghi nhận rằng thành viên đã đồng ý hoặc đã
nhận bàn giao nếu chưa có phản hồi thực tế.

4. APPROVE GIỮ SỐ MỤC [93] DỰ KIẾN

Tạm giữ [93] dưới heading ## PA#5 trong bản nháp.

Chưa chốt số chính thức trước Phase 1.5C.

Cần kiểm tra lại GitHub và phối hợp với Kiệt trước
khi ghi vào brief.md và AI-LOG.md.

Không coi việc origin/main chưa có mục 93 là bằng
chứng rằng không có thành viên nào đang sử dụng
số mục này ở local.

5. APPROVE PHẠM VI PHASE 1.5B

Duyệt phương án chỉ chuẩn bị ba tài liệu ngoài
repository tại PA5/P5-04/drafts/:

- AI-LOG-draft-93.md
- pa5-clean-environment-draft.md
- brief-draft-93.md

Đối với AI-LOG:

- Chuẩn hóa thứ tự Phase 1.1 -> 1.4.
- Bổ sung ghi chú Phase 1.5A theo kết quả thực tế.
- Cập nhật tiêu đề và trạng thái đã review.
- Ghi đúng vai trò Antigravity CLI và OpenAI Codex.
- Giữ bảng Human gates và các quyết định thực tế.
- Giữ nguyên sự cố script inspect exit 1 và kết quả
  kiểm tra lại.
- Không thay đổi lịch sử PA2–PA4.
- Phân biệt SHA kiểm chứng và SHA commit tài liệu.

Đối với hướng dẫn chạy sạch:

- Đủ 15 mục đã thảo luận.
- Có Quick Start.
- Phân biệt Setup, Gate, Smoke và Cleanup.
- Hướng dẫn đủ để Kiệt tái lập từ thư mục sạch.
- Tách DB test và demo.
- Không chứa credential.
- Chưa ghi formatter/lint/CI PA5 là đã triển khai.

Đối với brief:

- Giữ nguyên văn yêu cầu người dùng có nguồn thật.
- Tách prompt thực tế, yêu cầu bổ sung, phản hồi
  phê duyệt và nội dung assistant đề xuất.
- Không bịa prompt Phase 1.5A nếu thiếu nguồn.
- Ghi rõ nội dung nào đang chờ bổ sung.

Không sửa file trong PA5/GradStudio.

6. APPROVE SHA NỀN, BRANCH VÀ COMMIT DỰ KIẾN

Branch dự kiến:

chore/pa5-tv1-p5-04-clean-env

SHA nền dự kiến:

aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d

Nếu origin/main thay đổi trước Phase 1.5C, phải
đối chiếu diff và đánh giá ảnh hưởng trước khi
chọn SHA nền mới.

Duyệt phương án ba commit riêng:

docs(brief): record P5-04 clean environment prompts and approvals

docs(pa5): document reproducible setup for Express and React

docs(ai-log): record P5-04 verification and human decisions

Đây là phê duyệt phương án dự kiến.
Chưa cấp quyền tạo branch, git add, commit, push
hoặc mở PR.

7. APPROVE PHƯƠNG ÁN TÍCH HỢP MINH CHỨNG

Đưa vào repository ở Phase sau:

- Prompt thực tế trong brief.md.
- Hướng dẫn trong docs/pa5-clean-environment.md.
- Nhật ký và kết quả kiểm chứng trong AI-LOG.md.

Giữ raw logs 01–21 và manifest checksum nội bộ
tại PA5/P5-04/evidence/.

Không để liên kết chết trỏ ra ngoài repository
trong nội dung chính thức.

Không tuyên bố truy vết 100% từ ZIP nếu bằng chứng
gốc chỉ tồn tại ngoài repository.

Không dùng checksum đơn lẻ thay cho bằng chứng
có thể kiểm tra.

Không sử dụng transcript Phase 1.3–1.4 thay cho
checks/gates-final.txt của P5-17.

8. APPROVE OPTION A

Chỉ soạn prompt Phase 1.5B hoàn chỉnh theo khung
7 phần để tôi review trước.

Prompt phải tích hợp toàn bộ các quyết định trên.

Đặc biệt quy định rõ phạm vi ghi file chỉ nằm trong
PA5/P5-04/drafts/, bảo toàn nguồn prompt và evidence,
kiểm tra số liệu, checksum, Git diff và khả năng
truy vết tài liệu trong repository tương lai.

Chưa thực thi Phase 1.5B.

Chưa tạo hoặc chỉnh sửa file.
Chưa tạo branch, commit, push hoặc PR.
Chưa thực hiện Phase 1.5C.

Dừng sau khi trả về prompt Phase 1.5B để tôi review.
````

**Lượt 1.5B [Loại A — Prompt chuẩn hóa 3 bản nháp ngoài repository]:**

````text
1. Context — Bối cảnh
Tôi là Lê Quốc Hưng — 24120184 — TV1 của nhóm GradStudio.

Đóng vai Senior Software Engineer, Technical Writer và AI Engineering Advisor, tiếp tục đồng hành cùng tôi triển khai PA5 theo kế hoạch nhóm đã thống nhất.
1.1. Thông tin dự án
Thuộc tính	Giá trị
Repository	Web/PA5/GradStudio
GitHub	https://github.com/LqHung06/GradStudio
Task	P5-04 — Chốt môi trường chạy sạch
Phase	1.5B — Chuẩn hóa tài liệu bàn giao và nhật ký ngoài repository
Owner	TV1 — Lê Quốc Hưng
Reviewer	TV3 — Lê Công Minh Nhựt
Deadline nội bộ	18/12/2026 lúc 20:00
Múi giờ	UTC+7


Workspace:
[LOCAL_PATH]
Baseline PA5 đã được xác nhận tại P5-01:
aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d
1.2. Thành viên và quyền sở hữu
TV1 — Lê Quốc Hưng — 24120184 — LqHung06
- Baseline PA5.
- Môi trường chạy sạch.
- Formatter, lint và quality gates.
- GitHub Actions CI.
- AGENTS.md và rules.
- Kiểm tra bản nộp, tag final và nộp bài.
- Review công việc TV2.
TV2 — Đặng Hoàng Tuấn Kiệt — 24120354 — kikimeomeo
- Đối chiếu và tổng hợp AI-LOG.
- Phối hợp quản lý brief.md.
- HTTP tests và frontend build.
- Human gates.
- Diễn tập môi trường sạch.
- Đóng gói bản nộp.
TV3 — Lê Công Minh Nhựt — 24120211 — lecongminhnhut
- Timeline AGENTS.md.
- Minh chứng gates.
- Self-review.
- HARNESS.md.
- SELF_ASSESSMENT_REPORT.md.
- Kiểm tra ZIP độc lập.
- Review công việc TV1.
Không tự ý thay đổi phân công hoặc chỉnh sửa tài liệu thuộc quyền sở hữu của thành viên khác.
1.3. Các Phase đã được nghiệm thu
Tôi đã review và chấp nhận các Phase sau:
Phase	Nội dung	Trạng thái
1.1	Khảo sát môi trường và thiết kế chạy sạch	APPROVED
1.2	Khởi tạo Docker và cài dependency	APPROVED
1.3	HTTP tests và production build offline	APPROVED
1.4	Integration smoke, Mailpit và cleanup	APPROVED
1.5A	Khảo sát GitHub, ownership và phương án tài liệu	APPROVED


1.4. Kết quả kỹ thuật đã kiểm chứng
Các kết quả dưới đây thuộc baseline aa92db2.
Hạng mục	Kết quả
Node.js	v22.23.5
npm	10.9.9
PostgreSQL	17.12
Vite	7.3.7
Server npm ci --ignore-scripts	Exit 0
Client npm ci	Exit 0
esbuild offline	0.28.2, exit 0
HTTP tests	43/43 PASS
Failed, cancelled, skipped, todo	0
Production build	Exit 0
Build artifacts	47 file
Asset references	3/3 hợp lệ
Git blob hash	324/324 khớp
Dependency trực tiếp	Khớp trước và sau
Seed hai lần	Exit 0
Database tables	23/23 khớp số dòng và PK
Photos và uploads	144/144
Express startup	Thành công
Vite preview	Thành công
API trực tiếp và proxy	HTTP 200, JSON tương đương
Booking GS-1021	Đổi lịch thành công
Reminder expectedSendAt	Khớp chính xác
Mailpit	0 → 1 → 0 thư mới
Phase 1.4	40 PASS / 1 NOT RUN / 0 FAIL
Cleanup	Hoàn thành
Repository gốc	Sạch sau kiểm chứng


Kết quả checksum đã ghi nhận:
- Phase 1.2: 7/7 OK.
- Phase 1.3: 7/7 OK.
- Phase 1.4 pre-cleanup: 6/6 OK.
- Phase 1.4 final: 9/9 OK.
Phải đối chiếu lại các thông tin này với bằng chứng thực tế trước khi đưa vào tài liệu.
1.5. Các giới hạn và sự cố đã xác nhận
Giữ nguyên những thông tin sau:
- Server npm ci báo 2 high severity vulnerabilities.
- Client npm ci báo 1 critical severity vulnerability.
- Chưa thực hiện nâng dependency trong P5-04.
- Phase 1.4 phát hiện lỗi script kiểm chứng tạm:
TypeError: t.pk_cols.map is not a function
- Script inspect ban đầu exit 1, đã được điều chỉnh và kiểm chứng lại thành công exit 0.
- Không có thay đổi mã nguồn ứng dụng để khắc phục sự cố script này.
- Prompt Phase 1.4 ban đầu có các endpoint không khớp API contract.
- Giả định đăng nhập u-bao đã được phát hiện khi review seed trước khi chạy.
- GET /api/reminders dưới phiên u-bao là NOT RUN vì tài khoản thuộc STORY_CUSTOMERS sử dụng mật khẩu ngẫu nhiên.
- Đã kiểm tra riêng reminder của Linh.
- Smoke test chỉ kiểm chứng HTTP/HTML trong phạm vi đã thực hiện.
- Chưa thực hiện browser E2E tại P5-04.
- Chưa sử dụng VNPAY Sandbox thật trong P5-04.
- P5-04 chưa thay thế P5-06, P5-13 hoặc lượt chạy từ tag final.
Không tự động ghi nhận các phát hiện trên thành incident chính thức của phần Self-review trong HARNESS.md khi chưa đủ bằng chứng theo rubric.
1.6. Kết quả khảo sát GitHub tại Phase 1.5A
Tại thời điểm khảo sát:
- Local HEAD và origin/main cùng ở aa92db2.
- Tổng cộng 607 commit trên main.
- Working tree sạch.
- Không quan sát thấy PR hoặc issue đang mở.
- Không quan sát thấy remote branch PA5.
- CI hiện tại vẫn thuộc workflow cũ sử dụng Node 20.
- Mục cuối của brief.md và AI-LOG.md là 92.
- Chưa quan sát thấy heading ## PA#5 trên các ref đã kiểm tra.
- P5-01 đã hoàn thành kỹ thuật, review của Nhựt chưa được xác nhận.
- P5-02 và P5-03 chưa quan sát thấy trên GitHub, trạng thái công việc local của thành viên chưa xác nhận.
Đây là trạng thái được ghi nhận ở Phase 1.5A. Không tự động coi là trạng thái GitHub mới nhất của Phase 1.5B.
1.7. Các quyết định đã được TV1 phê duyệt
1. Nghiệm thu Phase 1.5A.
2. Chọn Phương án C, chuẩn bị tài liệu riêng cho môi trường sạch.
3. Đường dẫn đích dự kiến tại Phase 1.5C:
docs/pa5-clean-environment.md
4. Không cập nhật trực tiếp HARNESS.md hoặc BACKEND.md trong P5-04 khi chưa có thống nhất bổ sung.
5. Giữ số mục [93] ở trạng thái dự kiến.
6. Phối hợp với TV2 Kiệt trước khi chốt số mục.
7. Chuẩn bị ba bản nháp ngoài repository.
8. Giữ raw logs và checksum ngoài repository.
9. Đưa các thông số, lệnh, kết quả và bằng chứng phù hợp vào tài liệu chính thức ở Phase sau.
10. Tiếp tục quy trình review từng Phase trước khi thực hiện các thao tác Git.
Tên branch dự kiến cho Phase 1.5C:
chore/pa5-tv1-p5-04-clean-env
Chuỗi commit dự kiến cho Phase 1.5E:
docs(brief): record P5-04 clean environment prompts and approvals

docs(pa5): document reproducible setup for Express and React

docs(ai-log): record P5-04 verification and human decisions
Đây là phương án đã được duyệt về mặt định hướng. Chưa cấp quyền tạo branch hoặc thực hiện commit.
1.8. Nguồn đối chiếu bắt buộc
Đọc và đối chiếu các tài liệu liên quan sau.

Rubric và kế hoạch
PA5/PA5-rubric-harness-and-ai-dossier.pdf
PA5/lo-trinh-PA5.html
PA5/ke-hoach-PA5/TV1-nen-tang-gates-ci.md
PA5/ke-hoach-PA5/TV2-test-ai-log-dong-goi.md
PA5/ke-hoach-PA5/TV3-harness-minh-chung-tu-cham.md
PA5/P5-01/baseline.md
Nguồn prompt
PA5/P5-04/prompts/phase-1.1.txt
PA5/P5-04/prompts/phase-1.2.txt
PA5/P5-04/prompts/phase-1.3.txt
PA5/P5-04/prompts/phase-1.4.txt
Kiểm tra nguồn USER_INPUT thực tế của Phase 1.5A và Phase 1.5B nếu có trong lịch sử hội thoại hoặc transcript được cung cấp cho phiên làm việc.

Nguồn bằng chứng
PA5/P5-04/evidence/phase-1.2/
PA5/P5-04/evidence/phase-1.3/
PA5/P5-04/evidence/phase-1.4/
PA5/P5-04/drafts/AI-LOG-draft-93.md
Repository
AGENTS.md
HARNESS.md
BACKEND.md
FRONTEND.md
brief.md
AI-LOG.md
.gitignore

server/.env.example
server/package.json
server/package-lock.json
server/src/config.mjs
server/src/start.mjs
server/src/seed.mjs
server/src/reminders/service.mjs
server/src/reminders/dispatch.mjs
server/test/README.md
server/test/support/

client/package.json
client/package-lock.json
client/vite.config.js

docs/api/README.md
docs/api/01-auth.md
docs/api/04-availability.md
docs/api/07-reminders.md
docs/api/10-admin-bookings.md
docs/po-requirements-pa3.md

.github/workflows/ci.yml
Chỉ đọc phần dữ liệu cần thiết để chuẩn hóa tài liệu. Không hiển thị thông tin xác thực thật hoặc nội dung nhạy cảm.
2. Objective — Mục tiêu
Chuẩn hóa hoàn chỉnh bộ ba tài liệu nháp ngoài repository để TV1 review trước khi phối hợp với TV2/TV3 và tích hợp vào repository ở Phase 1.5C.
2.1. Sản phẩm thứ nhất — AI-LOG
PA5/P5-04/drafts/AI-LOG-draft-93.md
Mục tiêu:
- Chuẩn hóa thứ tự Phase 1.1–1.5A.
- Cập nhật tiêu đề và trạng thái review.
- Ghi nhận đúng công cụ AI và vai trò của từng công cụ.
- Bảo toàn các quyết định thực tế của TV1.
- Ghi nhận Changed và Rejected cụ thể.
- Đối chiếu số liệu với transcript.
- Phân biệt SHA mã nguồn kiểm chứng với SHA tài liệu sau này.
- Chuẩn bị nội dung phù hợp cấu trúc AI-LOG hiện hữu.
- Giữ [93] là số dự kiến.
2.2. Sản phẩm thứ hai — Clean Environment Runbook
PA5/P5-04/drafts/pa5-clean-environment-draft.md
Mục tiêu:
- Chuẩn bị nội dung cho docs/pa5-clean-environment.md.
- Có Quick Start và 15 mục hướng dẫn chi tiết.
- Giúp Kiệt tái lập môi trường ở P5-06 và P5-13.
- Giúp Nhựt tổng hợp How to run them tại P5-12.
- Tách biệt Setup, Gate, Smoke/Integration và Cleanup.
- Không phụ thuộc cấu hình cá nhân của máy Hưng.
2.3. Sản phẩm thứ ba — Brief
PA5/P5-04/drafts/brief-draft-93.md
Mục tiêu:
- Bảo toàn nguyên văn các yêu cầu thực tế của người dùng.
- Ghi rõ nguồn từng lượt yêu cầu và phê duyệt.
- Phân biệt nội dung assistant đề xuất với nội dung người dùng thực sự gửi.
- Không tái dựng prompt lịch sử khi thiếu nguồn.
- Chuẩn bị nội dung để append vào brief.md sau khi phối hợp với Kiệt.
- Bảo đảm Markdown hiển thị đúng kể cả khi prompt chứa code fence lồng nhau.
2.4. Điều kiện chung
Ba bản nháp phải đủ rõ ràng, nhất quán và có thể review độc lập.

Phase 1.5B chỉ thực hiện soạn thảo và kiểm tra tĩnh.

Chưa nghiệm thu khả năng chạy lại hướng dẫn mới trên môi trường khác khi chưa có lượt thực thi tương ứng.
3. Scope — Phạm vi
3.1. Phạm vi được phép ghi file
Chỉ được phép tạo hoặc cập nhật đúng ba file sau:
PA5/P5-04/drafts/AI-LOG-draft-93.md

PA5/P5-04/drafts/pa5-clean-environment-draft.md

PA5/P5-04/drafts/brief-draft-93.md
Trạng thái dự kiến:
File	Thao tác
AI-LOG-draft-93.md	Cập nhật bản nháp hiện có
pa5-clean-environment-draft.md	Tạo mới hoặc cập nhật nếu đã tồn tại
brief-draft-93.md	Tạo mới hoặc cập nhật nếu đã tồn tại


Nếu file đã tồn tại, đọc toàn bộ nội dung trước khi chỉnh sửa và bảo toàn thông tin hợp lệ hiện có.

Không tạo thêm file backup, file báo cáo phụ, script, manifest hoặc tài liệu thứ tư trong workspace.
3.2. Các thao tác kiểm tra được phép
- Đọc tài liệu và mã nguồn.
- Đọc và phân tích transcript.
- Kiểm tra SHA-256 trong bộ nhớ.
- Đối chiếu nội dung prompt nguyên văn.
- Đếm số dòng và dung lượng file.
- Phân tích Markdown.
- Kiểm tra code fence và heading.
- Kiểm tra đường dẫn tương đối.
- Kiểm tra cú pháp tĩnh của các lệnh hướng dẫn.
- Rà soát dữ liệu nhạy cảm mà không in giá trị.
- Kiểm tra Git ở chế độ đọc.
Các lệnh Git được phép:
git status -sb
git rev-parse HEAD
git diff --stat
git diff --check
git diff -- server/test
git diff --cached --stat
Các lệnh kiểm tra bằng chứng được phép:
sha256sum -c SHA256SUMS
Riêng Phase 1.4 kiểm tra thêm:
sha256sum -c SHA256SUMS.precleanup
Có thể sử dụng các công cụ phân tích cục bộ đã có sẵn để đọc, so sánh và kiểm tra nội dung, không cài thêm dependency và không phát sinh file ngoài phạm vi được cấp phép.
3.3. Phạm vi ngoài nhiệm vụ
- Không triển khai Phase 1.5C.
- Không chỉnh sửa repository.
- Không thay đổi Git refs.
- Không tạo branch.
- Không thực hiện commit.
- Không chạy lại môi trường kỹ thuật.
- Không viết chính thức HARNESS.md.
- Không triển khai formatter hoặc lint.
- Không triển khai CI.
- Không thực hiện thay P5-02, P5-03, P5-06 hoặc P5-12.
4. Constraints — Ràng buộc
4.1. Bảo vệ repository và dữ liệu gốc
Tuyệt đối không tạo, sửa, di chuyển hoặc xóa bất kỳ file nào trong:
PA5/GradStudio/
PA5/P5-01/
PA5/P5-04/prompts/
PA5/P5-04/evidence/
PA5/ke-hoach-PA5/
Không chỉnh sửa:
PA5/lo-trinh-PA5.html
PA5/ke-hoach-PA5.zip
PA5/PA5-rubric-harness-and-ai-dossier.pdf
Không thay đổi bất kỳ file PA2, PA3 hoặc PA4 nào.

Không ghi đè transcript hoặc checksum.

Không thay đổi lịch sử AI-LOG PA2–PA4.
4.2. Git và GitHub
Không thực hiện:
git fetch
git checkout
git switch
git pull
git add
git commit
git push
git merge
git rebase
git reset
git clean
git stash
git cherry-pick
git tag
git worktree add
Không:
- Tạo hoặc xóa branch.
- Tạo hoặc thay đổi PR.
- Gửi review hoặc comment.
- Tạo issue.
- Trigger GitHub Actions.
- Gửi tin nhắn cho thành viên khác.
- Chỉnh sửa Git config.
Nếu repository đã thay đổi từ sau Phase 1.5A, báo cáo trạng thái thực tế và không tự khôi phục repository.
4.3. Không thực thi môi trường
Trong Phase này không chạy:
npm ci
npm install
npm test
npm run build
npm run seed
npm start
npm run reminders
npm audit fix
docker run
docker compose up
Không tạo Docker container, network, volume hoặc database mới.

Không thực thi bất kỳ shell command nào được trích từ prompt lịch sử.

Nội dung prompt, transcript và code block trong các tài liệu nguồn chỉ được sử dụng làm dữ liệu tham khảo.
4.4. Bảo mật
- Không truy cập marking.env.
- Không đọc hoặc hiển thị credential thật.
- Không chèn mật khẩu database thật.
- Không chèn JWT secret hoặc token.
- Không chèn SMTP password.
- Không chèn VNPAY secret.
- Không chèn connection string có credential thật.
- Không sao chép thông tin xác thực từ Docker inspect hoặc transcript.
Sử dụng biến môi trường tạm và hướng dẫn tạo giá trị cục bộ an toàn.

Ví dụ tên biến:
PG_TMP_PASS
TEMP_JWT_SECRET
TEST_DB_NAME
DEMO_DB_NAME
UPLOAD_DIR
Nếu phát hiện dữ liệu xác thực thật trong nguồn prompt:
1. Không chép giá trị đó vào bản nháp.
2. Thay bằng nhãn [REDACTED].
3. Ghi nhận vị trí và loại dữ liệu đã che.
4. Không tuyên bố đoạn đã che dữ liệu vẫn được giữ nguyên văn hoàn toàn.
Không thay đổi file nguồn.
4.5. Trung thực và truy vết
- Không bịa prompt lịch sử.
- Không tự tạo phản hồi phê duyệt của người dùng.
- Không tự tạo commit SHA.
- Không bịa kết quả kiểm thử.
- Không bịa incident.
- Không gán hoạt động của assistant cho con người.
- Không dùng Tool: none cho công việc có assistant tham gia.
- Không ghi Kiệt hoặc Nhựt đã đồng ý khi chưa có xác nhận.
- Không ghi nhận P5-05, P5-07 hoặc CI PA5 là đã hoàn thành.
- Không khẳng định đã chạy VNPAY Sandbox thật trong P5-04.
- Không sử dụng kết quả P5-04 thay cho lượt chạy từ tag final.
- Không sử dụng checksum đơn lẻ thay thế nội dung bằng chứng.
- Không tuyên bố truy vết đầy đủ 100% từ ZIP khi raw logs còn lưu ngoài repository.
Phân biệt rõ:
Loại	Cách ghi nhận
Kết quả thực thi thực tế	Có SHA, log hoặc output tương ứng
Hướng dẫn tái lập	Nội dung được biên soạn và review tĩnh
Kết quả kỳ vọng	Chưa được tính là PASS
Sự cố thực tế	Có bằng chứng lỗi đã quan sát
Giả định sai trước thực thi	Ghi nhận là vấn đề phát hiện qua review
Quyết định của TV1	Có nguồn phê duyệt thực tế
Thông tin chờ xác nhận	Đánh dấu rõ trạng thái


4.6. Quy ước viết tài liệu
- Sử dụng tiếng Việt có dấu.
- Giữ thuật ngữ kỹ thuật tiếng Anh khi phù hợp với repository.
- Tuân thủ phong cách Markdown hiện có.
- Trình bày ngắn gọn, chính xác và dễ tra cứu.
- Không thêm biểu tượng trang trí hoặc nội dung quảng bá.
- Không dùng ngôn ngữ khẳng định vượt quá bằng chứng.
- Không chép toàn bộ transcript dài vào AI-LOG.
- Không đưa ghi chú nội bộ của assistant vào phần tài liệu chính thức dự kiến.
5. Implementation — Các bước thực hiện
Bước 1 — Kiểm tra toàn vẹn đầu vào
Trước khi ghi file, thực hiện các kiểm tra sau.
1.1. Kiểm tra Git
Tại PA5/GradStudio:
git status -sb
git rev-parse HEAD
git diff --stat
git diff --check
git diff -- server/test
git diff --cached --stat
Ghi nhận trạng thái ban đầu.

Nếu có thay đổi ngoài dự kiến, phân biệt thay đổi có sẵn với thay đổi do phiên thực hiện.

Không sửa hoặc xóa thay đổi có sẵn.
1.2. Kiểm tra checksum evidence
Kiểm tra lần lượt:
PA5/P5-04/evidence/phase-1.2/SHA256SUMS

PA5/P5-04/evidence/phase-1.3/SHA256SUMS

PA5/P5-04/evidence/phase-1.4/SHA256SUMS.precleanup

PA5/P5-04/evidence/phase-1.4/SHA256SUMS
Ghi nhận:
- Số file hợp lệ.
- Số file không khớp.
- File bị thiếu.
- Exit code.
Nếu phát hiện checksum không hợp lệ, dừng việc chỉnh sửa bản nháp, giữ nguyên dữ liệu hiện có và báo cáo chính xác nguyên nhân.

Không tự tạo lại manifest để làm kết quả kiểm tra đạt.
1.3. Kiểm tra tính toàn vẹn nguồn prompt
Tính SHA-256 trong bộ nhớ cho từng file:
phase-1.1.txt
phase-1.2.txt
phase-1.3.txt
phase-1.4.txt
Ghi nhận thêm:
- Số byte.
- Số dòng.
- Cấu trúc các lượt USER_INPUT.
- Phần assistant đề xuất.
- Các phần phê duyệt và bổ sung.
Giữ kết quả để so sánh sau khi hoàn thành.

Không tạo file checksum mới trong prompts/.
1.4. Kiểm tra bản nháp hiện có
Đọc toàn bộ:
PA5/P5-04/drafts/AI-LOG-draft-93.md
Xác định:
- Phần đã hợp lệ.
- Phần cần sắp xếp lại.
- Tiêu đề cần cập nhật.
- Trạng thái review đã lỗi thời.
- Số liệu cần đối chiếu.
- Liên kết ngoài repository.
- Thông tin đang chờ xác nhận.
Bảo toàn nội dung lịch sử hợp lệ.
Bước 2 — Lập ma trận đối chiếu nguồn và bằng chứng
Trước khi viết ba tài liệu, lập bảng đối chiếu trong quá trình phân tích.

Không tạo file thứ tư để lưu bảng này.
Nội dung	Nguồn	SHA/mốc	Bằng chứng	Trạng thái
Khảo sát môi trường	Phase 1.1	aa92db2	Prompt/bản ghi
Cài dependency	Phase 1.2	aa92db2	Log 01–06
HTTP tests	Phase 1.3	aa92db2	Log 08
Database isolation	Phase 1.3	aa92db2	Log 09
Production build	Phase 1.3	aa92db2	Log 10–11
Integrity	Phase 1.3	aa92db2	Log 12–13
Seed idempotency	Phase 1.4	aa92db2	Log 15
Express và Vite	Phase 1.4	aa92db2	Log 16
Booking reschedule	Phase 1.4	aa92db2	Log 17
Reminder Mailpit	Phase 1.4	aa92db2	Log 18
Cleanup	Phase 1.4	aa92db2	Log 19–21
Khảo sát GitHub	Phase 1.5A	Thời điểm khảo sát	Báo cáo thực tế


Chỉ sử dụng kết quả đã có bằng chứng phù hợp.

Nếu có sai lệch giữa báo cáo tổng hợp và transcript, ưu tiên output thực tế và ghi rõ thông tin cần đính chính.
Bước 3 — Soạn tài liệu môi trường chạy sạch
File:
PA5/P5-04/drafts/pa5-clean-environment-draft.md
Đường dẫn đích dự kiến:
GradStudio/docs/pa5-clean-environment.md
Ghi rõ đây là bản nháp dành cho Phase 1.5C. Tách phần ghi chú dành cho reviewer khỏi nội dung có thể đưa vào repository.

Tài liệu cần đủ rõ để một thành viên khác tái lập môi trường mà không cần truy cập raw logs hoặc cấu hình cá nhân trên máy Hưng.
3.1. Quick Start
Đặt Quick Start ở đầu tài liệu.

Mô tả quy trình rút gọn theo đúng thứ tự:
1. Chuẩn bị checkout hoặc bản export sạch.
2. Chuẩn bị Node.js 22, npm, Docker và PostgreSQL 17.
3. Khởi tạo Docker network và database tạm.
4. Chuẩn bị biến môi trường.
5. Cài server dependency.
6. Cài client dependency.
7. Ngắt quyền truy cập Internet sau bước cài.
8. Chạy HTTP tests trên gs_test.
9. Build React.
10. Seed gs_demo.
11. Start Express.
12. Start Vite preview.
13. Kiểm tra API proxy.
14. Thực hiện Mailpit smoke bổ sung nếu cần.
15. Cleanup tài nguyên đã tạo.
Các lệnh cần đầy đủ biến và điều kiện phụ thuộc. Không sử dụng dấu ... trong những đoạn lệnh được trình bày là có thể sao chép để chạy.

Đối với lệnh có biến môi trường, giải thích rõ cách định nghĩa trước khi sử dụng.
3.2. Cấu trúc 15 mục bắt buộc
Mục 1 — Scope và baseline
Ghi rõ:
- Phạm vi P5-04.
- SHA đã kiểm chứng.
- Thời điểm kiểm chứng.
- Công cụ thực tế.
- Phạm vi đã chạy và chưa chạy.
Phân biệt:
- SHA lịch sử aa92db2.
- SHA ứng viên người đọc muốn tái lập.
- Tag final tại P5-17.
Không hard-code aa92db2 thành phiên bản bắt buộc cho mọi lượt kiểm thử tương lai.
Mục 2 — Prerequisites
Phân biệt yêu cầu ứng dụng và phương án triển khai đã kiểm chứng.
Thành phần	Yêu cầu mục tiêu	Phiên bản đã kiểm chứng
Node.js	22	22.23.5
npm	Tương thích lockfile	10.9.9
PostgreSQL	17	17.12
Docker	Phương án cô lập của nhóm	Theo bằng chứng
Vite	Theo lockfile	7.3.7
Mailpit	Smoke SMTP bổ sung	Theo image đã kiểm chứng


Không mặc định Docker là yêu cầu bắt buộc của môn học.

Ghi chú:
- Node 20 mặc định trên host.
- Xung đột ~/.npmrc và NVM nếu có.
- Xung đột cổng host.
- Docker image tag có thể thay đổi theo thời gian.
- Chỉ ghi digest hoặc image ID khi có nguồn xác minh.
Mục 3 — Fresh copy và dependency installation
Hướng dẫn:
- Xác định commit muốn kiểm chứng.
- Chuẩn bị thư mục tạm riêng.
- Export mã nguồn sạch bằng git archive khi phù hợp.
- Không sử dụng dependency có sẵn trên host.
- Cấu hình thư mục npm cache tạm.
- Cài dependencies bằng lockfile.
Các lệnh cốt lõi:
npm --prefix server ci --ignore-scripts

npm --prefix client ci
Giải thích:
- Lý do server sử dụng --ignore-scripts.
- Lý do client cài theo quy trình thông thường.
- Quyền truy cập npm registry tại bước cài.
- Cách loại bỏ network egress sau khi cài.
- Kiểm tra esbuild offline.
- Cách xử lý trường hợp thiếu dependency.
Ghi nhận cảnh báo vulnerability đã quan sát và phạm vi chưa đánh giá.

Không đề xuất chạy npm audit fix tự động.

Giải thích rằng git archive phù hợp cho môi trường kiểm chứng tạm nhưng không phù hợp để tạo ZIP nộp PA5 vì không mang theo .git.
Mục 4 — Environment variables
Lập ma trận đầy đủ 17 biến trong server/.env.example, đồng thời đối chiếu các biến thực sự được đọc trong server/src/config.mjs.

Các cột:
Variable	Purpose	Test	Demo	CI dự kiến	Required/Optional	Safe configuration


Đối chiếu:
PORT
DATABASE_URL
JWT_SECRET
APP_NOW
UPLOAD_DIR
SMTP_HOST
SMTP_PORT
SMTP_USER
SMTP_PASS
MAIL_FROM
CORS_ORIGIN
PAYMENT_PROVIDER
PAYMENT_TTL_MINUTES
VNP_TMN_CODE
VNP_HASH_SECRET
VNP_PAY_URL
VNP_RETURN_URL
Phải phân biệt:
- Biến cần cho startup.
- Biến cần cho HTTP tests.
- Biến cần cho smoke.
- Biến tùy chọn.
- Biến chỉ cần khi sử dụng dịch vụ bên ngoài.
Ghi rõ ứng dụng đọc DATABASE_URL, không sử dụng TEST_DATABASE_URL.

Hướng dẫn tạo credential tạm mà không đưa giá trị thật vào tài liệu.

Phần cấu hình CI chỉ được ghi là đề xuất nếu chưa triển khai.
Mục 5 — Database isolation
Mô tả cách:
- Tạo PostgreSQL container tạm.
- Tạo network riêng.
- Cấu hình DNS alias pg.
- Tạo database gs_test.
- Tạo database gs_demo.
- Kiểm tra PostgreSQL readiness.
- Xác nhận database mục tiêu trước khi chạy lệnh.
gs_test → HTTP test suite
gs_demo → Seed, Express, booking và smoke
Cảnh báo rõ phạm vi thao tác seed và khả năng thay đổi dữ liệu.

Không hướng dẫn chạy seed trên database dùng chung.
Mục 6 — HTTP test suite
Nhóm lệnh: Gate.

Lệnh:
npm --prefix server test
Hướng dẫn cách truyền DATABASE_URL của gs_test trước khi chạy.

Mô tả:
- Cơ chế node:test.
- Schema tạm của TV1, TV2 và TV3.
- Việc sử dụng search_path.
- Cơ chế uploads tạm.
- Kiểm tra tài nguyên tồn dư.
- Cách ghi exit code và số test.
Kết quả lịch sử tại aa92db2:
Tests: 43
Pass: 43
Fail: 0
Cancelled: 0
Skipped: 0
Todo: 0
Exit code: 0
Không biến số 43 thành điều kiện cố định cho mọi commit tương lai.
Mục 7 — Frontend production build
Nhóm lệnh: Gate / Build.
npm --prefix client run build
Hướng dẫn:
- Chạy offline sau khi cài dependency.
- Không truyền biến môi trường backend nhạy cảm.
- Kiểm tra exit code.
- Kiểm tra client/dist/index.html.
- Kiểm tra assets được tham chiếu.
- Phân biệt build thành công với kết quả browser E2E.
Ghi nhận kết quả lịch sử:
- Vite 7.3.7.
- 97 modules.
- 47 file.
- 3/3 asset references hợp lệ.
- Exit 0.
Mục 8 — Seed database và idempotency
Nhóm lệnh: Smoke / Integration.
npm --prefix server run seed
Hướng dẫn chạy hai lần trên cùng gs_demo.

Kiểm tra:
- Số bảng.
- Số dòng từng bảng.
- Tập khóa chính.
- Số bản ghi ảnh.
- File uploads.
- File thiếu.
- File rỗng.
- File mồ côi.
- Storage key cũ.
Kết quả lịch sử:
- 23/23 bảng khớp số dòng và PK.
- 144/144 ảnh tương ứng.
- Không phát hiện file thiếu, rỗng hoặc mồ côi.
Giải thích lý do không yêu cầu password hash hoặc storage key ngẫu nhiên giống hệt nhau giữa các lần seed.
Mục 9 — Express startup
Nhóm lệnh: Smoke / Integration.
npm --prefix server start
Mô tả cấu hình:
PORT=3001
DATABASE_URL=<temporary demo database>
JWT_SECRET=<temporary secret>
APP_NOW=
UPLOAD_DIR=<temporary uploads>
Giải thích:
- Cách thiết lập biến trước khi chạy.
- Cách kiểm tra API readiness.
- Timeout.
- Cách quản lý tiến trình.
- Cách dừng an toàn.
- Phạm vi chưa cần VNPAY credential.
Mục 10 — Vite preview và API proxy
Nhóm lệnh: Smoke / Integration.
npm --prefix client run preview -- \
  --port 4173 \
  --strictPort \
  --host 127.0.0.1
Giải thích cấu hình:
/api → http://localhost:3001
Trong phương án Docker đã kiểm chứng, Express và Vite preview chạy trong cùng Node container.

Phân biệt địa chỉ loopback bên trong container và địa chỉ loopback trên host.

Không hướng dẫn truy cập từ trình duyệt host tới một cổng chưa được publish.

Nêu rõ cách thực hiện HTTP probe từ môi trường tương ứng.

Nếu đề xuất thêm phương án preview trên host, ghi rõ trạng thái chưa kiểm chứng nếu chưa có bằng chứng thực tế.
Mục 11 — HTTP smoke và API integration
Nhóm lệnh: Smoke / Integration.

Ghi các request đã được kiểm chứng:
GET /api/services
POST /api/auth/login
GET /api/auth/me
GET /api/bookings/GS-1021
GET /api/schedule?date=2026-10-28
POST /api/availability/check
PATCH /api/bookings/GS-1021
GET /api/reminders
Mô tả:
- Kiểm tra HTTP status.
- Content-Type.
- Catalogue JSON.
- Đối chiếu API trực tiếp và proxy.
- Kiểm tra HTML production.
- Đăng nhập Admin bằng tài khoản demo hợp lệ.
- Kiểm tra availability trước PATCH.
- Xác nhận booking và trạng thái reminder.
Phân biệt DEMO_USERS và STORY_CUSTOMERS.

Ghi rõ:
- Không có mật khẩu demo cố định cho u-bao.
- Không sửa mật khẩu hoặc giả lập token.
- Reminder GS-1021 được đối chiếu bằng SQL chỉ đọc và Mailpit.
- Kiểm tra GET /api/reminders đã thực hiện riêng qua tài khoản Linh.
- Việc gọi endpoint dưới phiên u-bao là NOT RUN.
Không đưa endpoint sai từ prompt ban đầu vào phần hướng dẫn thực thi.
Mục 12 — Mailpit và APP_NOW
Nhóm lệnh: Smoke / Integration bổ sung.

Hướng dẫn:
- Khởi tạo Mailpit trên network nội bộ.
- DNS alias mailpit.
- Cổng SMTP 1025.
- HTTP API 8025.
- Cách xác nhận Mailpit readiness.
- Không sử dụng SMTP bên ngoài.
Mô tả quy trình tạo reminder thông qua API Admin.

Tính độc lập:
expectedSendAt =
    earliestPreparationTime - reminderHoursBefore
Xác nhận expectedSendAt khớp giá trị lưu trong database.

Chạy:
npm --prefix server run reminders
với ba mốc APP_NOW được tính động từ sendAt.
Mốc	Claimed	Sent	Failed	Reminder	Mailpit total
T1 — trước hạn 60 giây	0	0	0	queued	0
T2 — đúng hạn	1	1	0	sent	1
T3 — sau hạn 60 giây	0	0	0	sent	1


Ghi rõ đây là kết quả đã quan sát tại baseline aa92db2.

Phân biệt đồng hồ nghiệp vụ giả lập với thời gian thực tế chạy kiểm thử.

Không yêu cầu chỉnh sửa .env.example hoặc database thủ công.
Mục 13 — Cleanup
Nhóm lệnh: Cleanup.

Mô tả thứ tự:
1. Bảo toàn transcript cần thiết.
2. Rà soát và che dữ liệu nhạy cảm.
3. Xác minh checksum trước cleanup.
4. Dừng tiến trình Node.
5. Xác nhận container, network và volume thuộc phiên.
6. Dọn đúng tài nguyên tạm đã tạo.
7. Kiểm tra tài nguyên tồn dư.
8. Kiểm tra lại Git.
9. Lưu kết quả cleanup.
Không dùng:
docker system prune
docker volume prune
docker network prune
docker container prune
Không hướng dẫn xóa bằng wildcard hoặc biến đường dẫn chưa được xác thực.

Tên container, network và thư mục tạm nên được xác định theo từng phiên chạy để không ảnh hưởng môi trường khác.
Mục 14 — Troubleshooting
Lập bảng:
Triệu chứng	Nguyên nhân có thể	Cách kiểm tra	Cách xử lý an toàn


Bao gồm tối thiểu:
- Node 20 mặc định.
- NVM và ~/.npmrc prefix.
- EADDRINUSE.
- Nhầm PostgreSQL host.
- Sai DATABASE_URL.
- Thiếu JWT_SECRET.
- Database chưa readiness.
- Docker DNS alias không hoạt động.
- Không có Internet khi cài dependency.
- esbuild không hoạt động.
- Quyền sở hữu file khi dùng Docker.
- Vite proxy không kết nối Express.
- Reminder chưa đến hạn.
- Mailpit chưa có thư.
- Nhầm tài khoản demo và story customer.
- Kiểm tra PostgreSQL array type trong script inspect.
Phân biệt lỗi thực tế đã quan sát và tình huống phòng ngừa.

Không mô tả lỗi giả định thành sự cố thực tế.
Mục 15 — Verification results, limitations và handover
Tổng hợp:
- SHA kiểm chứng.
- Phiên bản môi trường.
- Các kết quả đã chạy.
- Những giới hạn chưa kiểm chứng.
- Cảnh báo dependency.
- Lệnh và thông tin cần bàn giao.
Phân chia nội dung bàn giao:
Thành viên	Nội dung
TV2 Kiệt — P5-06	Môi trường, lệnh test/build, DB isolation
TV2 Kiệt — P5-13	Quy trình tái lập và smoke
TV3 Nhựt — P5-04 review	Phạm vi, lệnh và kết quả
TV3 Nhựt — P5-12	Nội dung tổng hợp How to run them


Không ghi đã bàn giao nếu chưa có bằng chứng xác nhận.
3.3. Bảng phân loại lệnh cuối tài liệu
Tạo bảng tổng hợp:
Nhóm	Lệnh	Mục đích	Working directory	Trạng thái
Setup	Server npm ci	Cài dependency	Repo root
Setup	Client npm ci	Cài dependency	Repo root
Gate	Server npm test	HTTP tests	Repo root
Gate/Build	Client build	Production build	Repo root
Smoke	Seed	Database demo	Repo root
Smoke	Express start	API	Repo root
Smoke	Vite preview	Frontend	Repo root
Smoke	Reminders	SMTP Mailpit	Repo root
Cleanup	Lệnh tương ứng	Dọn tài nguyên	Host/container


Ghi rõ:
- format:check thuộc P5-05.
- lint thuộc P5-05.
- CI PA5 thuộc P5-07.
- Các lệnh gate cuối cùng sẽ cần đồng bộ sau khi những task tương ứng được thực hiện.
Bước 4 — Chuẩn hóa bản nháp AI-LOG
File:
PA5/P5-04/drafts/AI-LOG-draft-93.md
4.1. Cấu trúc
Chuẩn bị phần nội dung dự kiến append:
## PA#5

### 93. [TV1 · 17/12/2026 · Antigravity CLI + OpenAI Codex] P5-04 — Chốt môi trường chạy sạch

- **Tool:**
- **Request:**
- **Changed:**
- **Rejected:**
- **Checked:**
- **Commits:**
Điều chỉnh cách ghi ngày theo thời điểm thực tế của từng lượt công việc.

Số 93 chỉ là dự kiến.

Trong bản nháp cần phân biệt:
- Phần có thể đưa vào AI-LOG chính thức.
- Phần ghi chú nội bộ dành cho reviewer.
- Nội dung đang chờ Kiệt và Nhựt xác nhận.
4.2. Trình tự thời gian
Sắp xếp lại:
Phase 1.1 — Environment assessment
Phase 1.2 — Clean dependency installation
Phase 1.3 — Offline HTTP tests and build
Phase 1.4 — Integration smoke and cleanup
Phase 1.5A — GitHub and ownership assessment
Không còn trạng thái chờ TV1 review đã lỗi thời của các Phase đã nghiệm thu.

Không gán trạng thái APPROVED cho Phase 1.5B trước khi tôi review kết quả.
4.3. Tool
Ghi nhận đúng vai trò thực tế:
- Antigravity CLI — triển khai, thực thi và thu thập bằng chứng ở các lượt tương ứng.
- OpenAI Codex — tư vấn kỹ thuật, thiết kế prompt, review mã nguồn và kiểm chứng độc lập trong phạm vi thực tế.
- Docker Engine.
- Node.js.
- npm.
- PostgreSQL.
- Git.
- GitHub CLI nếu có sử dụng tại Phase 1.5A.
- Mailpit.
Không gán toàn bộ công cụ cho từng Phase nếu công cụ đó chưa được sử dụng trong Phase tương ứng.
4.4. Request
Tóm tắt yêu cầu đúng phạm vi từng Phase.

Chuẩn bị tham chiếu nội bộ tới brief.md.

Không dùng đường dẫn ngoài ZIP làm nguồn bắt buộc để hiểu mục nhật ký.
4.5. Changed
Phân biệt:
- Thay đổi môi trường tạm.
- Tài liệu và transcript ngoài repository.
- Các tài nguyên đã cleanup.
- Những file dự kiến đưa vào repository ở Phase 1.5C.
- Những thay đổi đã thực sự xảy ra.
Không ghi rằng đã cập nhật docs/pa5-clean-environment.md, brief.md hoặc AI-LOG.md chính thức khi Phase 1.5C chưa thực hiện.
4.6. Rejected
Giữ những quyết định và sự cố có nguồn xác minh thực tế:
1. Không dùng Node 20 mặc định của host.
2. Không dùng PostgreSQL host hoặc cổng 5432 đang có xung đột.
3. Không duy trì network egress sau khi cài dependency.
4. Không sử dụng --ignore-scripts cho client.
5. Không sử dụng TEST_DATABASE_URL.
6. Không sử dụng marking.env, SMTP ngoài hoặc VNPAY thật.
7. Không tự động chạy npm audit fix.
8. Loại bỏ endpoint sai giả định trong prompt Phase 1.4.
9. Loại bỏ giả định đăng nhập demo u-bao.
10. Ghi nhận sự cố script inspect và cách xử lý.
11. Không chỉnh sửa source hoặc test để làm kết quả xanh.
12. Không dùng thao tác Docker prune diện rộng.
Giữ rõ sự cố:
TypeError: t.pk_cols.map is not a function
Nếu transcript xác nhận đầy đủ, mô tả:
- Script inspect sử dụng array_agg(a.attname).
- Kết quả PostgreSQL name[] không có cấu trúc JavaScript Array như giả định.
- Lượt kiểm chứng ban đầu thất bại.
- Script tạm được điều chỉnh bằng json_agg(a.attname::text ...).
- Kiểm chứng lại thành công.
- Application code và seed không thay đổi.
Không bịa thêm quyết định Rejected để làm đẹp nhật ký.
4.7. Checked
Giữ các bằng chứng có giá trị:
- SHA baseline.
- Phiên bản công cụ.
- Lệnh chính.
- Exit code.
- 43/43 HTTP tests.
- Build 47 file.
- Seed 23 bảng và 144 ảnh.
- Kết quả HTTP proxy.
- GS-1021 reschedule.
- Mailpit 0 → 1 → 0 thư mới.
- 40 PASS / 1 NOT RUN / 0 FAIL.
- Kết quả kiểm tra Git và cleanup.
- Cảnh báo dependency.
- Giới hạn kiểm chứng.
Giữ nội dung ngắn gọn. Không chép toàn bộ bảng 41 tiêu chí hoặc raw transcript vào AI-LOG.
4.8. Commits
Ghi rõ:
- aa92db2 là SHA mã nguồn đã kiểm chứng.
- Chưa có commit tài liệu P5-04 ở thời điểm chuẩn bị bản nháp.
- SHA commit tài liệu sẽ được bổ sung sau khi commit thực tế.
- Không tạo SHA giả hoặc liên kết tới commit chưa tồn tại.
4.9. Human gates
Giữ bảng quyết định của con người dưới dạng nội dung bàn giao cho P5-10.

Các cột:
Quyết định	Người duyệt	Người/công cụ thực thi	Lý do	Nguồn đối chiếu


Bao gồm những quyết định đã có bằng chứng:
- Lựa chọn Docker cô lập.
- Tách DB test và demo.
- Duyệt phạm vi HTTP test và build.
- Duyệt giữ môi trường giữa các Phase.
- Duyệt phạm vi thay đổi database demo.
- Duyệt Mailpit nội bộ và APP_NOW ba mốc.
- Duyệt cleanup tài nguyên đã xác định.
- Quyết định giữ nguyên dependency.
- Duyệt phương án tài liệu riêng.
- Giữ quyền phê duyệt branch, commit, push và PR.
Phân biệt rõ người quyết định và công cụ thực thi.

Không xem mọi thao tác được con người phê duyệt đều tự động đáp ứng toàn bộ tiêu chí Human gates của rubric.
Bước 5 — Soạn bản nháp brief
File:
PA5/P5-04/drafts/brief-draft-93.md
5.1. Cấu trúc dự kiến
## 93. [TV1 · 17/12/2026 · Antigravity CLI + OpenAI Codex]
P5-04 — Chốt môi trường chạy sạch

### Phase 1.1 — Khảo sát môi trường

### Phase 1.2 — Cài dependency sạch

### Phase 1.3 — HTTP tests và production build

### Phase 1.4 — Integration smoke và cleanup

### Phase 1.5A — Khảo sát GitHub và ownership

### Phase 1.5B — Chuẩn hóa tài liệu bàn giao
Điều chỉnh heading phù hợp với cấu trúc thực tế của brief.md để không phá vỡ hệ thống mục hiện tại.

Không tự chốt số mục.
5.2. Phân loại nguồn prompt
Phân biệt bốn loại:
Loại	Nội dung
A	Prompt yêu cầu gốc do người dùng thực sự gửi
B	Yêu cầu bổ sung, điều chỉnh và review kỹ thuật của người dùng
C	Phản hồi phê duyệt hoặc cho phép thực thi
D	Nội dung assistant đề xuất và được người dùng duyệt bằng tham chiếu


Đối với loại A, B, C, giữ nguyên văn nếu có nguồn.

Đối với loại D, ghi rõ tác giả là assistant và quyết định phê duyệt tương ứng.

Không chuyển nội dung loại D thành yêu cầu nguyên văn của người dùng.
5.3. Bảo toàn nguyên văn
Không tự ý:
- Rút gọn prompt thực tế.
- Chỉnh sửa chính tả.
- Viết lại theo văn phong khác.
- Dịch ngôn ngữ.
- Chuẩn hóa nội dung câu lệnh trong prompt lịch sử.
- Xóa các lỗi giả định đã xuất hiện trong prompt gốc.
- Chỉnh endpoint sai trong prompt lịch sử thành endpoint đúng mà không lưu dấu vết.
Nếu prompt ban đầu có endpoint sai và người dùng sau đó yêu cầu điều chỉnh, giữ đúng trình tự hai lượt.

Có thể thêm chú thích ngoài khối nguyên văn để giải thích nội dung đã được thay thế hoặc điều chỉnh.

Nếu người dùng chỉ trả lời:
Tôi duyệt prompt trên.
Giữ nguyên câu phê duyệt và xác định nội dung assistant được tham chiếu bằng nhãn riêng.

Không yêu cầu lặp lại toàn bộ nội dung assistant nhiều lần nếu có thể tham chiếu rõ tới một phần đã lưu.
5.4. Nguồn Phase 1.5A và 1.5B
Kiểm tra nguồn USER_INPUT thực tế trong lịch sử hội thoại hoặc transcript được cung cấp.

Chỉ trích xuất khi có thể xác định nguyên văn.

Nếu thiếu nguồn:
[THIẾU NGUỒN NGUYÊN VĂN — CHỜ BỔ SUNG]
Nếu chỉ biết nội dung từ bản tóm tắt:
[CHỈ CÓ BẢN TÓM TẮT — CHƯA ĐỦ ĐIỀU KIỆN TRÍCH NGUYÊN VĂN]
Nếu prompt thực thi là bản assistant đề xuất đã được duyệt, ghi rõ quan hệ giữa nội dung đề xuất và phản hồi phê duyệt.

Không tạo thêm file nguồn trong prompts/ ở Phase này.
5.5. Xử lý Markdown lồng nhau
Vì prompt nguồn có thể chứa heading, bảng Markdown và code fence:
- Xác định độ dài chuỗi backtick liên tiếp lớn nhất trong nội dung cần trích.
- Sử dụng outer fence dài hơn chuỗi đó hoặc phương pháp Markdown tương đương.
- Không để heading bên trong prompt làm thay đổi cấu trúc của brief.md.
- Không để code fence chưa đóng.
- Không thêm ký tự escape làm sai lệch nội dung nguyên văn khi có thể tránh được.
- Phân biệt phần metadata với nội dung prompt thực tế.
5.6. Kiểm tra sau trích xuất
Đối chiếu từng đoạn USER_INPUT đã đưa vào bản nháp với nguồn tương ứng.

Lập bảng:
Phase	Nguồn	Loại	Số đoạn	Khớp nguyên văn	Thiếu nguồn	Ghi chú


Ghi nhận:
- Tổng số đoạn nguồn thực tế.
- Tổng số đoạn được giữ nguyên văn.
- Tổng số đoạn bị thiếu.
- Tổng số đoạn có sự khác biệt.
- Các trường hợp phải che dữ liệu nhạy cảm.
- Phần assistant đề xuất được lưu dưới nhãn riêng.
Không báo 100% nếu chưa đối chiếu được đầy đủ.
Bước 6 — Chuẩn hóa liên kết và khả năng truy vết trong ZIP
Đánh giá đường dẫn theo vị trí đích dự kiến sau khi tích hợp.
Bản nháp	Vị trí đích tương lai
AI-LOG-draft-93.md	GradStudio/AI-LOG.md
brief-draft-93.md	GradStudio/brief.md
pa5-clean-environment-draft.md	GradStudio/docs/pa5-clean-environment.md


6.1. Liên kết nội bộ
Ví dụ từ AI-LOG:
[brief.md](brief.md)

[Clean environment](docs/pa5-clean-environment.md)
Ví dụ từ tài liệu nằm trong docs/:
[Project rules](../AGENTS.md)

[Backend](../BACKEND.md)

[Harness](../HARNESS.md)

[API contract](api/README.md)
Không sử dụng placeholder dưới dạng liên kết hoạt động:
brief.md#L<TBD>
brief.md#L<START>
<COMMIT_SHA>
Không tạo liên kết đến đường dẫn tuyệt đối của máy cá nhân.

Phân loại:
Trạng thái	Ý nghĩa
VERIFIED	File đích hiện tồn tại tại vị trí đúng
PENDING_INTEGRATION	File đích sẽ được tạo hoặc bổ sung ở Phase 1.5C
INVALID	Sai đường dẫn hoặc không có nguồn đích


Không ghi liên kết PENDING_INTEGRATION thành VERIFIED.
6.2. Ghi chú dành cho reviewer
Những nội dung chưa xác định cần được tách khỏi văn bản dự kiến chép vào repository.

Có thể dùng cấu trúc:
<!-- REVIEW ONLY
ENTRY_NUMBER: pending TV2 confirmation
BRIEF_ANCHOR: pending Phase 1.5C
DOCUMENTATION_COMMIT: pending Phase 1.5E
TV3_COORDINATION: pending confirmation
-->
Ghi rõ những phần phải loại bỏ hoặc hoàn thiện trước khi tích hợp.
6.3. Truy vết bằng chứng
Phần tài liệu chính thức cần tự trình bày được:
- SHA mã nguồn đã kiểm chứng.
- Lệnh thực hiện.
- Phiên bản môi trường.
- Điều kiện đầu vào.
- Exit code.
- Kết quả và giới hạn.
- Nguồn prompt trong brief.
- SHA tài liệu thực tế sau khi commit.
Raw logs được giữ ngoài repository để đối chứng nội bộ.

Không sử dụng đường dẫn PA5/P5-04/... làm tham chiếu bắt buộc trong nội dung chính thức.

Ngoại lệ là đường dẫn xuất hiện trong prompt lịch sử được trích nguyên văn. Giữ nguyên đoạn lịch sử và bổ sung chú thích bên ngoài nếu cần.
Bước 7 — Kiểm tra chất lượng ba tài liệu
Thực hiện kiểm tra tĩnh sau khi soạn.
7.1. Markdown
Kiểm tra:
- Heading đúng cấp.
- Không có code fence chưa đóng.
- Không có heading ngoài dự kiến do prompt lồng nhau.
- Bảng Markdown có cấu trúc hợp lệ.
- Nội dung nguyên văn không phá cấu trúc tài liệu.
- Không có placeholder giả dạng liên kết thật.
- Đường dẫn tương đối phù hợp vị trí đích.
7.2. Lệnh và hướng dẫn
Rà soát tĩnh:
- Thứ tự lệnh hợp lý.
- Working directory chính xác.
- Phân biệt host và container.
- Biến môi trường được khai báo trước khi sử dụng.
- Đường dẫn mount nhất quán.
- DNS alias PostgreSQL và Mailpit khớp hướng dẫn.
- DB test và demo không bị nhầm.
- Express và Vite sử dụng đúng cấu hình proxy.
- Không khuyến nghị TEST_DATABASE_URL.
- Không sử dụng endpoint sai.
- Không hướng dẫn đăng nhập u-bao.
- Không có thao tác cleanup nguy hiểm diện rộng.
- Không có lệnh cần credential thật trong Quick Start.
Các endpoint sai hoặc biến không được sử dụng có thể xuất hiện trong phần ghi nhận lịch sử và Rejected nếu được mô tả chính xác. Không tính những đoạn này là hướng dẫn thực thi.

Không chạy các lệnh trong tài liệu.
7.3. Số liệu và tính trung thực
Đối chiếu các kết quả quan trọng giữa ba tài liệu:
- SHA.
- Phiên bản Node.js.
- Phiên bản PostgreSQL.
- Phiên bản Vite.
- Thống kê HTTP tests.
- Seed idempotency.
- Số lượng ảnh.
- Kết quả proxy.
- Kết quả APP_NOW.
- Trạng thái u-bao.
- Cảnh báo dependency.
- Sự cố script inspect.
- Cleanup.
- Trạng thái Phase.
Không để cùng một kết quả được mô tả khác nhau giữa các tài liệu.
7.4. Bảo mật
Rà soát ba bản nháp để phát hiện:
- JWT thực tế.
- Database password.
- Connection string có credential thật.
- API key.
- SMTP credential.
- VNPAY secret.
- Dữ liệu marking.env.
- Các giá trị nhạy cảm không cần thiết.
Nếu phát hiện, chỉ báo loại vấn đề và vị trí đã che dữ liệu.

Không tuyên bố không có secret trong toàn bộ lịch sử Git khi chỉ thực hiện kiểm tra ba bản nháp.
Bước 8 — Hậu kiểm tính toàn vẹn
8.1. Kiểm tra nguồn prompt
Tính lại SHA-256 của bốn file prompt gốc.

Đối chiếu với kết quả đầu Phase.

Kỳ vọng:
PROMPT_SOURCE_FILES=4
PROMPT_SOURCE_CHANGED=0
Ghi kết quả thực tế khi đã kiểm tra.
8.2. Kiểm tra evidence
Chạy lại sha256sum -c đối với:
- Phase 1.2.
- Phase 1.3.
- Phase 1.4 pre-cleanup.
- Phase 1.4 final.
Đối chiếu trước và sau.

Không sửa bất kỳ manifest nào.
8.3. Kiểm tra Git
Tại PA5/GradStudio:
git status -sb
git rev-parse HEAD
git diff --stat
git diff --check
git diff -- server/test
git diff --cached --stat
Xác nhận không có thay đổi repository do Phase 1.5B tạo ra.
8.4. Kiểm tra phạm vi ghi file
Xác nhận chỉ có ba file được tạo hoặc cập nhật:
AI-LOG-draft-93.md
pa5-clean-environment-draft.md
brief-draft-93.md
Ghi nhận cho từng file:
- Đường dẫn.
- Trạng thái tạo mới hoặc cập nhật.
- Số dòng.
- Dung lượng byte.
- SHA-256 hiện tại để phục vụ review nếu cần.
- Những nội dung còn chờ xác nhận.
Không tạo thêm file ngoài ba file đã được phê duyệt.
6. Verification — Tiêu chí nghiệm thu
Lập bảng kiểm chứng gồm:
STT	Hạng mục	Kỳ vọng	Kết quả thực tế	Bằng chứng	Trạng thái


Sử dụng các trạng thái:
PASS
FAIL
NOT RUN
BLOCKED
PENDING_INTEGRATION
UNCONFIRMED
6.1. Bảo toàn nguồn
STT	Tiêu chí
01	Kiểm tra Git ban đầu
02	SHA256SUMS Phase 1.2 hợp lệ
03	SHA256SUMS Phase 1.3 hợp lệ
04	SHA256SUMS Phase 1.4 pre-cleanup hợp lệ
05	SHA256SUMS Phase 1.4 final hợp lệ
06	Ghi nhận hash bốn file prompt trước khi sửa
07	Đọc và bảo toàn thông tin hợp lệ trong bản nháp cũ


6.2. Clean environment runbook
STT	Tiêu chí
08	Có Quick Start
09	Có đủ 15 mục hướng dẫn
10	Phân loại Setup, Gate, Smoke, Cleanup
11	Phân biệt yêu cầu ứng dụng và phương án Docker
12	Ghi đúng phiên bản đã kiểm chứng
13	Đủ ma trận 17 biến môi trường
14	Phân biệt gs_test và gs_demo
15	Có hướng dẫn cài dependency đúng lockfile
16	Có hướng dẫn kiểm chứng offline
17	Có hướng dẫn HTTP tests và production build
18	Có hướng dẫn seed và idempotency
19	Có hướng dẫn Express và Vite proxy
20	Có hướng dẫn Mailpit và APP_NOW
21	Có cleanup an toàn
22	Có troubleshooting
23	Không tuyên bố hướng dẫn mới đã được thực thi


6.3. AI-LOG
STT	Tiêu chí
24	Có heading PA#5 và số mục dự kiến
25	Thứ tự Phase 1.1–1.5A chính xác
26	Có đầy đủ Tool, Request, Changed, Rejected, Checked, Commits
27	Phân biệt vai trò Antigravity CLI và OpenAI Codex
28	Giữ sự cố endpoint sai trong prompt
29	Giữ giới hạn tài khoản u-bao
30	Giữ sự cố script inspect và kết quả kiểm chứng lại
31	Ghi nhận đúng cảnh báo dependency
32	Ghi đúng 40 PASS / 1 NOT RUN / 0 FAIL
33	Có bảng Human gates
34	Phân biệt SHA kiểm chứng với SHA commit tài liệu
35	Không bịa commit hoặc incident


6.4. Brief
STT	Tiêu chí
36	Phân biệt bốn loại nguồn
37	Prompt thực tế được giữ nguyên văn trong phạm vi có nguồn
38	Không đánh tráo phần assistant thành yêu cầu người dùng
39	Kiểm tra nguồn Phase 1.5A và 1.5B
40	Đánh dấu phần thiếu nguồn
41	Đối chiếu từng đoạn USER_INPUT đã trích
42	Code fence lồng nhau được xử lý đúng
43	Heading bên trong prompt không phá cấu trúc brief


6.5. Markdown và truy vết
STT	Tiêu chí
44	Không có code fence chưa đóng
45	Không có bảng Markdown bị hỏng
46	Liên kết được phân loại theo vị trí đích
47	Không có placeholder giả dạng liên kết thật
48	Tách ghi chú nội bộ khỏi nội dung dự kiến đưa vào repository
49	Không phụ thuộc đường dẫn ngoài ZIP để hiểu kết quả chính
50	Số liệu giữa ba tài liệu nhất quán
51	Đã rà soát dữ liệu nhạy cảm trong ba bản nháp


6.6. Phạm vi và tính toàn vẹn cuối phiên
STT	Tiêu chí
52	Đủ ba bản nháp theo phạm vi
53	Bốn file prompt gốc không thay đổi
54	Các manifest evidence vẫn hợp lệ
55	Repository không phát sinh diff
56	Không sửa test, source hoặc lockfile
57	Không phát sinh file ngoài phạm vi
58	Không chạy lại môi trường kỹ thuật
59	Không tạo branch, commit, PR hoặc tag
60	Có danh sách điểm chờ review trước Phase 1.5C


Không tự động quy đổi số tiêu chí PASS của bảng kiểm nội bộ này thành điểm rubric PA5.

Không ghi PASS cho nội dung chưa kiểm chứng hoặc đang chờ tích hợp.
7. Deliverables — Kết quả bàn giao
Sau khi hoàn thành Phase 1.5B, báo cáo bằng tiếng Việt với các phần sau.
7.1. Tổng quan kết quả
1. Tóm tắt phạm vi đã thực hiện.
2. Danh sách ba file bản nháp.
3. Đường dẫn trực tiếp tới từng file.
4. Số dòng và dung lượng từng file.
5. Trạng thái tạo mới hoặc cập nhật.
6. Tóm tắt những thay đổi quan trọng.
7.2. Báo cáo từng tài liệu
Clean environment runbook
- Cấu trúc Quick Start.
- Danh sách 15 mục.
- Phân loại lệnh.
- Điều kiện tái lập.
- Những nội dung chưa được chạy lại.
- Những nội dung cần Kiệt hoặc Nhựt xác nhận.
AI-LOG
- Cấu trúc mục [93] dự kiến.
- Các Phase được ghi nhận.
- Các quyết định Rejected.
- Các bằng chứng Changed và Checked.
- Human gates.
- Các SHA đã xác nhận.
- Những SHA hoặc thông tin còn chờ.
Brief
- Danh sách nguồn đã sử dụng.
- Số đoạn USER_INPUT.
- Số đoạn được đối chiếu nguyên văn.
- Nội dung assistant được tham chiếu.
- Nội dung còn thiếu nguồn.
- Kết quả kiểm tra Markdown.
7.3. Báo cáo kiểm chứng
- Bảng nghiệm thu 60 tiêu chí.
- Ma trận đối chiếu số liệu với transcript.
- Kết quả kiểm tra nguồn prompt trước và sau.
- Kết quả checksum evidence trước và sau.
- Kết quả kiểm tra Git.
- Kết quả kiểm tra liên kết.
- Kết quả rà soát dữ liệu nhạy cảm.
- Danh sách giới hạn của việc kiểm tra tĩnh.
7.4. Danh sách nội dung chờ xử lý
Liệt kê rõ các điểm cần xác nhận trước Phase 1.5C:
- Số mục AI-LOG chính thức.
- Số mục brief chính thức.
- Xác nhận phối hợp với Kiệt.
- Xác nhận vị trí tài liệu với Nhựt.
- Review P5-01 của Nhựt nếu chưa có.
- Nguồn prompt còn thiếu.
- Anchor chính thức.
- Các liên kết chờ tích hợp.
- SHA commit tài liệu.
- Các ghi chú nội bộ cần loại bỏ khỏi nội dung chính thức.
- Những thay đổi mới của origin/main cần kiểm tra ở Phase 1.5C.
7.5. Đề xuất phạm vi Phase 1.5C
Chỉ đề xuất, chưa triển khai.

Phạm vi dự kiến:
GradStudio/
├── brief.md                         # Append
├── AI-LOG.md                        # Append
└── docs/
    └── pa5-clean-environment.md     # New
Đề xuất:
- SHA nền phù hợp sau khi kiểm tra GitHub.
- Tên branch.
- File cần cập nhật.
- Nội dung được phép append.
- Phương án tránh conflict với Kiệt và Nhựt.
- Các kiểm tra diff cần thực hiện.
- Chuỗi commit dự kiến.
Chưa chuyển bản nháp vào repository.
7.6. Nội dung nhật ký cho chính Phase 1.5B
Chuẩn bị đề xuất nhật ký của lượt thực hiện Phase 1.5B trong báo cáo, bao gồm:
- Date:
- Member:
- Tool:
- Request:
- Changed:
- Rejected:
- Checked:
- Commits:
Không ghi nhận Phase 1.5B là đã được TV1 nghiệm thu trước khi nhận phản hồi review.
7.7. Prompt tiếp theo
Đề xuất prompt Phase 1.5C theo đầy đủ khung 7 phần:
1. Context.
2. Objective.
3. Scope.
4. Constraints.
5. Implementation.
6. Verification.
7. Deliverables.
Phase 1.5C dự kiến kiểm tra lại GitHub, xác nhận điều kiện phối hợp, tạo branch và tích hợp ba tài liệu sau khi được Hưng phê duyệt.

Phase 1.5C phải dừng trước thao tác commit để TV1 review diff.
7.8. Điểm dừng bắt buộc
DỪNG SAU KHI HOÀN THÀNH PHASE 1.5B ĐỂ TÔI REVIEW.

KHÔNG TỰ ĐỘNG TRIỂN KHAI PHASE 1.5C.

KHÔNG CHỈNH SỬA PA5/GradStudio/.

KHÔNG TẠO BRANCH, COMMIT, PUSH, PR HOẶC TAG.
````

#### Phase 1.5C — Tích hợp tài liệu môi trường chạy sạch vào repository

**Lượt 1.5C [Loại A — Yêu cầu tích hợp tài liệu từ TV1]:**

````text
# GradStudio PA#5 — TV1 — P5-04 — Phase 1.5C
# Tích hợp tài liệu môi trường chạy sạch và nhật ký vào repository

## 1. Context — Bối cảnh

Tôi là Lê Quốc Hưng — 24120184 — TV1 GradStudio.

Repository: Web/PA5/GradStudio
Task: P5-04 — Chốt môi trường chạy sạch.
Reviewer: TV3 Lê Công Minh Nhựt.

Baseline đã kiểm chứng:
aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d

Tôi duyệt Phase 1.5B có điều kiện, yêu cầu xử lý
các điều chỉnh trong prompt này khi tích hợp.

Ba bản nháp tại PA5/P5-04/drafts/:

- AI-LOG-draft-93.md
- brief-draft-93.md
- pa5-clean-environment-draft.md

Đọc lại AGENTS.md, kế hoạch TV1/TV2/TV3, ba bản nháp,
brief.md và AI-LOG.md hiện tại trước khi thực hiện.

## 2. Objective — Mục tiêu

Tạo nhánh P5-04 từ SHA nền phù hợp và tích hợp
ba tài liệu đã chuẩn bị vào repository.

Bảo toàn lịch sử PA2–PA4, quyền sở hữu thành viên,
tính trung thực của AI-LOG và khả năng tái lập
môi trường cho Kiệt và Nhựt.

## 3. Scope — Phạm vi

Cho phép:

- git fetch origin --prune.
- Kiểm tra GitHub ở chế độ đọc.
- Tạo và chuyển sang branch:
  chore/pa5-tv1-p5-04-clean-env

Chỉ được thay đổi đúng ba file trong repository:

1. docs/pa5-clean-environment.md — tạo mới.
2. brief.md — append mục P5-04.
3. AI-LOG.md — append mục P5-04.

Chỉ cập nhật hai file nhật ký sau khi xác nhận
số mục chính thức với TV1 và TV2.

Nếu chưa chốt số mục, vẫn chuẩn bị file hướng dẫn
độc lập khi đủ điều kiện và báo phần nhật ký đang chờ.

## 4. Constraints — Ràng buộc

- Không sửa source, test, schema, seed, lockfile,
  package.json, CI, AGENTS.md, HARNESS.md,
  BACKEND.md hoặc SELF_ASSESSMENT_REPORT.md.
- Không sửa các bản nháp, prompt và evidence ngoài repo.
- Không chạy lại npm ci, test, build, seed hoặc Docker.
- Không sửa nội dung lịch sử PA2–PA4.
- Không bịa prompt, commit, review hoặc kết quả.
- Không đưa credential thật vào tài liệu.
- Không tự ý git add, commit, push, merge, rebase,
  reset, clean, tag hoặc tạo PR.
- Không gửi comment hay tin nhắn cho thành viên khác.

## 5. Implementation — Các bước thực hiện

Bước 1 — Preflight Git/GitHub

Kiểm tra working tree, HEAD, origin/main, branch,
PR mới và thay đổi của TV2/TV3 sau khi fetch.

Đối chiếu với baseline aa92db2.

Nếu main đã tiến, phân tích diff và ảnh hưởng tới
bằng chứng P5-04 trước khi chọn SHA nền.

Không tự cập nhật local main.
Không ghi đè branch hoặc thay đổi chưa commit.

Xác nhận số mục tiếp theo của brief.md và AI-LOG.md,
tránh trùng với công việc của Kiệt/Nhựt.

Bước 2 — Tạo branch

Tạo branch chore/pa5-tv1-p5-04-clean-env từ
SHA nền đã được duyệt khi working tree sạch.

Nếu branch đã tồn tại hoặc có xung đột dữ liệu,
kiểm tra và báo cáo trước khi tiếp tục phần bị ảnh hưởng.

Bước 3 — Tích hợp hướng dẫn môi trường

Tạo docs/pa5-clean-environment.md từ bản nháp.

Loại bỏ phần REVIEW ONLY và ghi chú nội bộ.
Giữ Quick Start, 15 mục hướng dẫn, ma trận 17 biến
và phân loại Setup/Gate/Smoke/Cleanup.

Điều chỉnh các điểm sau từ review Phase 1.5B:

- Quick Start phải có lệnh thực tế khởi động Express,
  Vite preview và kiểm tra HTTP proxy.
- Không chỉ tạo container sleep 600 rồi cleanup.
- Có readiness timeout và dừng đúng khi gặp lỗi.
- Tách cleanup khỏi chuỗi lệnh chạy ứng dụng.
- Ưu tiên mktemp -d và kiểm tra quyền sở hữu tài nguyên.
- Không dùng || true để che lỗi quan trọng.
- Không xóa thư mục tạm khi chưa xác minh đường dẫn.
- Không mặc định Node trên host đã được cài nếu hướng
  dẫn sử dụng Docker toàn bộ.
- Phân biệt kết quả đã kiểm chứng tại aa92db2 với
  hướng dẫn mới chỉ được review tĩnh.

Không thay đổi bản nháp nguồn ngoài repository.

Bước 4 — Tích hợp brief.md

Khi số mục đã được xác nhận:

- Append nội dung chính từ brief-draft-93.md.
- Thay số mục dự kiến bằng số chính thức.
- Loại bỏ REVIEW ONLY và bảng kiểm trích xuất nội bộ.
- Giữ nguyên văn USER_INPUT và phân biệt rõ nội dung
  assistant được người dùng duyệt tham chiếu.
- Bảo toàn code fence và heading Markdown.
- Không chỉnh sửa prompt lịch sử để làm đẹp kết quả.
- Ghi nhận bổ sung yêu cầu thực tế Phase 1.5C nếu có
  đủ nguồn nguyên văn.

Bước 5 — Tích hợp AI-LOG.md

Append nội dung chính từ AI-LOG-draft-93.md
dưới heading ## PA#5, không tạo heading trùng.

Giữ đúng Tool, Request, Changed, Rejected, Checked,
Commits và thứ tự thời gian.

Ghi nhận đúng các phát hiện về endpoint sai,
u-bao, TypeError của script inspect và cảnh báo npm.

Cập nhật trạng thái thực tế Phase 1.5B/1.5C,
không ghi nhận Phase 1.5C đã được review trước.

Giữ bảng Human gates ngoài repo nếu chưa thống nhất
với Kiệt về vị trí tích hợp.

Liên kết tới brief.md bằng heading thực tế và
docs/pa5-clean-environment.md bằng đường dẫn tương đối.

Không để placeholder, ghi chú REVIEW ONLY hoặc
liên kết chết trong nội dung chính thức.

Phân biệt aa92db2 là SHA đã kiểm chứng với SHA
commit tài liệu chưa được tạo.

## 6. Verification — Tiêu chí kiểm chứng

Thực hiện:

git status -sb
git diff --stat
git diff --check
git diff -- server/test
git diff --cached --stat

Kiểm tra riêng file hướng dẫn mới chưa được stage
bằng git diff --no-index hoặc phương pháp tương đương.

Xác nhận:

- Branch đúng tên và SHA nền.
- Chỉ thay đổi các file được phép.
- brief.md và AI-LOG.md giữ nguyên toàn bộ nội dung
  cũ, chỉ append phần mới.
- USER_INPUT khớp nguồn nguyên văn.
- Markdown, code fence, bảng và liên kết hợp lệ.
- Không còn ghi chú nội bộ ngoài các đoạn prompt
  lịch sử được trích nguyên văn.
- Không phát hiện credential thật trong phần thay đổi.
- Không có thay đổi source, test hoặc lockfile.
- Không có staged changes.
- Bằng chứng và bản nháp ngoài repo không đổi.

Kiểm tra tĩnh cú pháp các lệnh hướng dẫn.
Không tuyên bố Quick Start mới đã chạy thành công
khi chưa thực thi lại.

## 7. Deliverables — Kết quả bàn giao

Báo cáo bằng tiếng Việt:

1. Trạng thái GitHub và SHA nền đã sử dụng.
2. Tên branch và trạng thái working tree.
3. Danh sách file thay đổi và thống kê số dòng.
4. Tóm tắt diff từng file, kể cả file untracked.
5. Những điều chỉnh Quick Start và cleanup.
6. Kết quả kiểm tra prompt, Markdown và liên kết.
7. Kết quả bảo toàn lịch sử AI-LOG và brief.
8. Những nội dung còn chờ Kiệt/Nhựt xác nhận.
9. Đề xuất tách ba commit theo nội dung thực tế.
10. Đề xuất prompt Phase 1.5D — review diff.

Không in toàn bộ brief dài hàng nghìn dòng.
Chỉ trích các đoạn cần thiết để review.

DỪNG SAU PHASE 1.5C ĐỂ TÔI REVIEW DIFF.

CHƯA GIT ADD, COMMIT, PUSH, TẠO PR HOẶC TAG.
CHƯA TRIỂN KHAI PHASE 1.5D.
````

#### Phase 1.5C.1 — Khắc phục thiếu sót tài liệu môi trường sau review (LOCAL ONLY)

**Lượt 1.5C.1 [Loại A — Yêu cầu khắc phục sau review từ TV1]:**

````text
# GradStudio PA#5 — TV1 — P5-04 — Phase 1.5C.1
# Khắc phục thiếu sót tài liệu môi trường sau review — LOCAL ONLY

## 1. Role
Đóng vai Senior Software Engineer kiêm DevOps Reviewer.
Hỗ trợ TV1 Lê Quốc Hưng hoàn thiện tài liệu tái lập môi trường
chạy sạch của GradStudio theo kết quả review Phase 1.5C.

## 2. Context
- Repository: PA5/GradStudio/
- Branch: chore/pa5-tv1-p5-04-clean-env
- Baseline: aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d
- File hiện tại: docs/pa5-clean-environment.md (untracked).
- Phase 1.2–1.4 đã có bằng chứng thực thi thực tế.
- Quick Start Phase 1.5C mới được kiểm tra tĩnh.
- TV2 Kiệt và TV3 Nhựt đang triển khai M0 độc lập.
- AI-LOG [93] vẫn là số dự kiến, chưa được chốt.

Đọc AGENTS.md, tài liệu hiện tại và đối chiếu source/config
liên quan trước khi chỉnh sửa.

## 3. Objective
Khắc phục các thiếu sót sau review để Quick Start có thể
được TV2 sử dụng an toàn khi diễn tập môi trường sạch.
Giữ nguyên kết quả thực nghiệm và phạm vi P5-04.

## 4. Tasks

4.1. Host shell và fail-fast
- Chỉ rõ yêu cầu Bash và các công cụ host cần thiết.
- Bổ sung set -euo pipefail trong ngữ cảnh Bash phù hợp.
- Đảm bảo lỗi export, cài đặt, test, build hoặc smoke
  không bị bỏ qua.
- Hướng dẫn giữ thông tin phiên để cleanup khi Phần A lỗi.

4.2. PostgreSQL readiness
- Chuyển readiness sang kiểm tra TCP bằng pg_isready
  -h 127.0.0.1 -p 5432 trong container PostgreSQL.
- Giữ timeout hữu hạn, chỉ tạo DB khi server thực sự sẵn sàng.
- Đồng bộ nội dung Troubleshooting tương ứng.

4.3. Mailpit
- Khai báo MAILPIT_CONTAINER từ RUN_ID trước khi sử dụng.
- Làm rõ Mailpit là smoke tùy chọn và vị trí thực hiện
  trước cleanup.
- Đồng bộ hướng dẫn khởi động và dọn Mailpit nếu đã tạo.

4.4. HTTP smoke
- Bổ sung timeout hữu hạn cho từng fetch, kể cả readiness
  và các request kiểm tra JSON/HTML.
- Bảo đảm lỗi HTTP, timeout hoặc dữ liệu không khớp
  trả exit code khác 0.
- Giữ kiểm tra Express, Vite preview và proxy /api/services.

4.5. Cleanup an toàn
- Xử lý cả trường hợp chạy thành công và lỗi giữa chừng.
- Kiểm kê đúng container, volume PostgreSQL, mạng internal,
  mạng egress còn sót, Mailpit và WORK_ROOT của phiên.
- Xác minh đường dẫn, quyền sở hữu và tài nguyên trước khi xóa.
- Bảo toàn log trước cleanup, không che lỗi xóa, không prune.
- Kiểm tra tài nguyên còn sót và báo cáo rõ nếu có.

4.6. Tính nhất quán
- Đồng bộ Quick Start với các mục hướng dẫn chi tiết.
- Phân biệt bước thực sự có trong Quick Start với các bước
  kiểm chứng bổ sung đã chạy riêng ở Phase 1.2–1.4.
- Không tuyên bố script tổng hợp đã chạy thành công end-to-end.

## 5. Constraints
- Chỉ được sửa docs/pa5-clean-environment.md tại local.
- Không sửa source, test, package, lockfile, workflow,
  AGENTS.md, HARNESS.md, brief.md hoặc AI-LOG.md.
- Không sửa drafts, prompts và evidence hiện có.
- Không đọc marking.env hoặc sử dụng credential thật.
- Không thực thi Quick Start, Docker, npm, test, build,
  seed hoặc cleanup thực tế.
- Không git add, commit, push, fetch, pull, merge, rebase,
  checkout, tạo PR hoặc thao tác GitHub.
- Không chuyển sang Phase 1.5D.

## 6. Acceptance Criteria
- Khắc phục đầy đủ các mục 4.1–4.6.
- Kiểm tra tĩnh tất cả shell block bằng bash -n,
  kiểm tra riêng script lồng nhau nếu có thể.
- Kiểm tra Markdown, bảng, liên kết, biến chưa khai báo,
  secret và whitespace.
- Kiểm tra nội dung file untracked bằng git diff --no-index
  hoặc phương pháp tương đương, không stage.
- Chỉ file tài liệu được phép thay đổi.
- Giữ nguyên số liệu thực nghiệm, giới hạn và trạng thái
  NOT RUN đã ghi nhận.
- Không suy diễn kiểm tra tĩnh thành runtime PASS.

## 7. Output
Báo cáo ngắn gọn bằng tiếng Việt:
1. Branch, HEAD và git status trước/sau.
2. Bảng vấn đề trước sửa, cách sửa và vị trí sửa.
3. Thống kê thay đổi so với phiên bản trước Phase 1.5C.1.
4. Kết quả kiểm tra tĩnh thực tế và exit code.
5. Xác nhận bảo toàn các file ngoài phạm vi.
6. Các giới hạn hoặc rủi ro còn tồn tại.
7. Đề xuất nội dung AI-LOG cho lần điều chỉnh này,
   gồm Accepted, Changed, Rejected và lý do.
   Chỉ trình bày trong báo cáo, chưa ghi vào file.

DỪNG sau khi báo cáo để TV1 review và nghiệm thu.
Không tự động triển khai phase tiếp theo.
````

#### Phase 1.5C.2 — Vòng chỉnh sửa cuối cho 4 nhóm vấn đề (LOCAL ONLY)

**Lượt 1.5C.2 [Loại A — Yêu cầu chỉnh sửa cuối từ TV1]:**

````text
# GradStudio PA#5 — TV1 — P5-04 — Phase 1.5C.2
# Final corrective review — LOCAL ONLY

## 1. Role
Đóng vai Senior Software Engineer kiêm DevOps Reviewer,
thực hiện vòng chỉnh sửa cuối cho tài liệu môi trường P5-04.

## 2. Context
- Repository: PA5/GradStudio/
- Branch: chore/pa5-tv1-p5-04-clean-env
- Baseline: aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d
- File duy nhất được sửa: docs/pa5-clean-environment.md
- SHA256 đầu vào:
  80c41fcee1f5d20144ea8ccaa04eefeef651c9be4f9a6b2bac0e0bc93eb61b5e
- Phase 1.5C.1 đã hoàn tất kiểm tra tĩnh.
- AI-LOG [93] chưa chốt với TV2 Kiệt.

## 3. Objective
Khắc phục bốn vấn đề còn lại sau human review.
Giữ tài liệu ngắn gọn, dễ tái lập và an toàn khi cleanup.
Không mở rộng phạm vi P5-04.

## 4. Tasks

4.1. Session metadata
- Không dùng source, dấu chấm hoặc eval để thực thi
  nội dung session-ids.env.
- Xác minh đường dẫn, ownership và symlink trước khi đọc.
- Chỉ đọc dữ liệu được phép với định dạng hợp lệ.
- Tách metadata khỏi thư mục container có quyền ghi.

4.2. Cleanup an toàn
- Sinh RUN_ID duy nhất dựa trên hậu tố mktemp.
- Kiểm tra chính xác WORK_ROOT, từ chối đường dẫn bất thường.
- Xác minh container, network và volume thuộc đúng phiên
  bằng ID hoặc label trước khi xóa.
- Phân biệt tài nguyên không tồn tại với lỗi Docker daemon.
- Giữ metadata khi cleanup thất bại để có thể xử lý tiếp.
- Bảo toàn log cần thiết trước khi xóa.
- Không prune, không che lỗi cleanup.

4.3. Mailpit
- Kiểm tra HTTP 200 và body.total === 0 trước smoke.
- Trả exit code khác 0 nếu hộp thư ban đầu không trống.
- Giữ nguyên timeout và kịch bản APP_NOW đã xác minh.

4.4. Bash fail-fast
- Hướng dẫn chạy bằng Bash script riêng để tránh ảnh hưởng
  terminal tương tác.
- Kiểm tra tường minh các biến bắt buộc, không phụ thuộc
  hoàn toàn vào set -e trong chuỗi &&.
- Bảo đảm Phần B có thể chạy độc lập sau khi Phần A lỗi.
- Đồng bộ các mục hướng dẫn liên quan.

## 5. Constraints
- LOCAL ONLY, chỉ sửa tài liệu được chỉ định.
- Không sửa source, test, lockfile, CI, AGENTS.md,
  HARNESS.md, brief.md hoặc AI-LOG.md.
- Không thay đổi drafts, prompts và evidence hiện có.
- Không chạy Docker, npm, Quick Start hoặc cleanup thực tế.
- Không git add, commit, push, fetch, pull, merge,
  rebase, checkout hoặc mở PR.
- Không tự chuyển Phase 1.5D.
- Không bổ sung tính năng ngoài bốn vấn đề trên.

## 6. Acceptance Criteria
- Khắc phục đủ bốn nhóm vấn đề.
- Kiểm tra bash -n cho outer và nested shell blocks.
- Kiểm tra cú pháp JS, Markdown, link, whitespace,
  biến môi trường và secret.
- Review tĩnh các tình huống lỗi giữa chừng,
  metadata sai, Docker không khả dụng và phiên trùng tên.
- Giữ nguyên kết quả thực nghiệm và trạng thái NOT RUN.
- Xác nhận chỉ tài liệu được phép thay đổi.

## 7. Output
Báo cáo ngắn gọn bằng tiếng Việt:
1. Branch, HEAD và git status.
2. Bảng bốn vấn đề trước/sau chỉnh sửa.
3. Diff stat và SHA256 trước/sau.
4. Kết quả kiểm tra tĩnh và exit code.
5. Rủi ro còn lại và giới hạn kiểm chứng.
6. Đề xuất Accepted, Changed, Rejected cho AI-LOG,
   chỉ trình bày trong báo cáo, chưa ghi file.
7. Kết luận READY hoặc NOT READY cho Phase 1.5D.

DỪNG để TV1 nghiệm thu.
Không tự triển khai phase tiếp theo.
````

#### Phase 1.5D — Hoàn thiện tĩnh bằng OpenAI Codex trên `docs/pa5-clean-environment.md` (`40cf0bc8`)

**Lượt 1.5D — TV1 yêu cầu soạn để review [Loại A + C]**

````text
Tôi duyệt các đề xuất trên. Bạn hãy soạn prompt Phase 1.5D theo khung 7 phần, ngắn gọn nhưng đủ để xử lý 3 vấn đề còn lại và review tổng thể, chỉ làm ở local, chưa commit, push hay mở PR. Cho tôi review prompt trước, chưa thực thi nhé.
````

**Lượt 1.5D — Khung 7 phần do OpenAI Codex đề xuất, được TV1 duyệt ở lượt sau [Loại D]**

````text
# GradStudio PA#5 — TV1 — P5-04 — Phase 1.5D
# Final Review & Local Validation — LOCAL ONLY

## 1. Role
Đóng vai Senior Software Engineer kiêm Technical Reviewer.
Hỗ trợ TV1 Lê Quốc Hưng hoàn thiện và nghiệm thu tài liệu
môi trường chạy sạch P5-04 trước khi tích hợp GitHub.

## 2. Context
- Repository: PA5/GradStudio/
- Branch: chore/pa5-tv1-p5-04-clean-env
- Baseline: aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d
- File: docs/pa5-clean-environment.md
- SHA256 sau Phase 1.5C.2:
  576305b409dd762d8b8f9fb58940a8b10391421133cac3508cf064952c0e274f
- Phase 1.2–1.4 đã có bằng chứng thực thi thực tế.
- Phase 1.5C.2 đã được TV1 duyệt có điều kiện.
- Quick Start tổng hợp mới được kiểm tra tĩnh.
- AI-LOG [93] đang chờ thống nhất với TV2 Kiệt.

Đọc AGENTS.md, tài liệu hiện tại và đối chiếu source/config
cùng evidence liên quan trước khi chỉnh sửa.

## 3. Objective
Xử lý ba vấn đề còn lại sau human review, rà soát tổng thể
tính chính xác, nhất quán và khả năng tái lập của tài liệu.
Chuẩn bị trạng thái sẵn sàng cho Phase 1.5E.

## 4. Tasks

4.1. Docker inspect exit code
- Sửa cấu trúc if ! command; then rc=$? để giữ đúng
  exit code gốc của Docker inspect.
- Áp dụng cho container và network.
- Phân biệt tài nguyên không tồn tại với lỗi Docker daemon.

4.2. Cleanup có thể chạy lại
- Bảo đảm nhận diện được PostgreSQL volume ngay cả khi
  container đã bị xóa ở lần cleanup trước.
- Ưu tiên named volume theo RUN_ID kèm session label.
- Xác minh ownership và trạng thái sử dụng trước khi xóa.
- Chỉ báo CLEANUP_OK khi toàn bộ tài nguyên của phiên
  đã được xác nhận không còn tồn dư.
- Bảo toàn metadata nếu cleanup thất bại.

4.3. Mailpit và phạm vi biến Bash
- Làm rõ cách chạy Mailpit tùy chọn trong cùng script
  Phần A, sau bước 9 và trước khi script kết thúc.
- Hướng dẫn khởi động lại Express nếu cần cho API Admin.
- Bảo đảm các biến phiên và secret vẫn khả dụng.
- Không ghi secret vào metadata, log hoặc repository.

4.4. Final review
- Đối chiếu Quick Start với các mục hướng dẫn chi tiết,
  package.json, lockfile, .env.example, server config,
  seed, reminders và Vite proxy.
- Rà soát DB isolation, offline installation workflow,
  timeout, fail-fast, cleanup và giới hạn kiểm chứng.
- Đối chiếu số liệu với evidence Phase 1.2–1.4.
- Tinh giản nội dung trùng lặp nếu cần, không mở rộng
  thêm tính năng hoặc phạm vi P5-04.

## 5. Constraints
- LOCAL ONLY. Chỉ sửa docs/pa5-clean-environment.md.
- Không sửa source, test, package, lockfile, CI,
  AGENTS.md, HARNESS.md, brief.md hoặc AI-LOG.md.
- Không thay đổi drafts, prompts và evidence hiện có.
- Không đọc marking.env hoặc sử dụng credential thật.
- Không chạy Docker, npm, test, build, seed, reminders,
  Quick Start hoặc cleanup thực tế.
- Không git add, commit, push, fetch, pull, merge,
  rebase, checkout, tạo PR hoặc thao tác GitHub.
- Không tự chuyển sang Phase 1.5E.

## 6. Acceptance Criteria
- Khắc phục đầy đủ ba vấn đề được TV1 yêu cầu.
- Kiểm tra bash -n cho outer và nested shell blocks,
  compile-check JS nhúng, Markdown, links, whitespace,
  biến môi trường và secret.
- Review tĩnh các trường hợp cleanup bị gián đoạn,
  Docker daemon lỗi, metadata sai và Mailpit tùy chọn.
- Kiểm tra git diff --check và git diff --no-index
  cho file untracked, không stage.
- Xác nhận chỉ tài liệu được phép thay đổi.
- Giữ nguyên số liệu thực nghiệm, cảnh báo dependency,
  trạng thái NOT RUN và giới hạn kiểm chứng.
- Không suy diễn static PASS thành runtime PASS.

## 7. Output
Báo cáo bằng tiếng Việt, ngắn gọn và có bằng chứng:

1. Branch, HEAD và git status trước/sau.
2. Bảng ba vấn đề, cách xử lý và vị trí sửa.
3. Diff stat, số dòng và SHA256 trước/sau.
4. Bảng kiểm tra tổng thể PASS/FAIL/NOT RUN,
   kèm exit code và bằng chứng thực tế.
5. Xác nhận bảo toàn file ngoài phạm vi và evidence.
6. Các rủi ro còn lại, phân loại blocking/non-blocking.
7. Đề xuất nội dung Accepted, Changed, Rejected,
   Human decision cho AI-LOG [93], chưa ghi file.
8. Kết luận READY hoặc NOT READY về mặt kỹ thuật
   cho Phase 1.5E, nêu rõ điều kiện phối hợp nhóm còn thiếu.

DỪNG để TV1 review và nghiệm thu.
Không tự động commit, push, mở PR hoặc chuyển phase.
````

**Lượt 1.5D — TV1 duyệt và yêu cầu thực thi [Loại C + B]**

````text
Tôi duyệt prompt trên. Bạn hãy triển khai Phase 1.5D theo đúng khung 7 phần, chỉ làm ở local, chưa commit, push hay mở PR. Hoàn tất thì dừng báo cáo để tôi review trước khi chuyển sang Phase 1.5E nhé.
Tôi APPROVE có điều kiện kết quả Phase 1.5C.2 và đồng ý kết thúc vòng chỉnh sửa Phase 1.5C.\
\
Chuyển ba vấn đề còn lại sang Phase 1.5D để xử lý trong vòng review tổng thể:\
1\. Sửa cách thu thập exit code Docker inspect khi sử dụng toán tử !.\
2\. Bảo đảm cleanup có thể chạy lại sau khi container PostgreSQL đã bị xóa nhưng volume chưa được dọn.\
3\. Làm rõ cách thực hiện Mailpit trong cùng phiên Bash của Phần A để bảo toàn các biến môi trường cần thiết.\
Giữ nguyên trạng thái Quick Start chưa được kiểm chứng end-to-end. Không mở thêm Phase 1.5C.3, không tự mở rộng phạm vi P5-04.\
````

#### Phase 1.5E.1 — Kiểm tra điều kiện M0 (`WAITING FOR M0`) và cập nhật bản nháp nhật ký ngoài repo

**Lượt 1.5E — TV1 yêu cầu soạn để review [Loại A + C]**

````text
Tôi duyệt kết quả Phase 1.5D. Bạn hãy soạn prompt Phase 1.5E theo khung 7 phần, ngắn gọn, có điều kiện chờ Kiệt và Nhựt hoàn thành M0 trước khi tích hợp. Cho tôi review prompt trước, chưa thực thi nhé.
````

**Lượt 1.5E — Khung 7 phần do OpenAI Codex đề xuất, được TV1 duyệt ở lượt sau [Loại D]**

````text
# GradStudio PA#5 — TV1 — P5-04 — Phase 1.5E
# Team Synchronization, Documentation Integration & Pull Request

## 1. Role
Đóng vai Senior Software Engineer kiêm Git Integration Reviewer,
hỗ trợ TV1 Lê Quốc Hưng tích hợp và bàn giao P5-04 trên GitHub.

## 2. Context
- Repository: PA5/GradStudio/
- Branch: chore/pa5-tv1-p5-04-clean-env
- Baseline: aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d
- Phase 1.5D đã được TV1 APPROVE.
- SHA256 docs/pa5-clean-environment.md:
  40cf0bc82feff5c9c217fce6cc5b28e9c8cc11ab9ff4d4b476222f460dfe33c1
- AI-LOG [93] là số dự kiến, chưa chốt với TV2 Kiệt.
- Evidence, prompts và drafts nằm ngoài repository
  tại PA5/P5-04/.
- Quick Start tổng hợp mới được kiểm tra tĩnh.

## 3. Objective
Đồng bộ kết quả M0 với các thành viên, tích hợp tài liệu
và nhật ký P5-04 đúng quy ước, chuẩn bị commit, push
và mở một PR để TV3 Nhựt review.

## 4. Tasks

4.1. Team synchronization — Điều kiện bắt buộc

Kiểm tra trạng thái Git/GitHub và xác nhận:
- P5-01 (Hưng): SHA nền đã công bố và Nhựt đã review.
- P5-02 (Kiệt): Đã hoàn thành đối chiếu AI-LOG,
  TV1 đã review và thống nhất số mục nhật ký tiếp theo.
- P5-03 (Nhựt): Đã hoàn thành timeline AGENTS.md
  và Kiệt đã review.
- Kiểm tra PR, branch, commit và thay đổi liên quan
  trên origin/main, đặc biệt brief.md và AI-LOG.md.

Chấp nhận bằng chứng GitHub hoặc xác nhận trực tiếp
của TV1 về kết quả bàn giao M0.

Nếu thiếu bất kỳ điều kiện nào:
- Báo cáo WAITING FOR M0.
- Liệt kê chính xác thông tin còn thiếu.
- DỪNG, không chỉnh sửa file hoặc tích hợp Git.

4.2. Documentation integration — Chỉ khi M0 đã đạt

- Kiểm tra branch, HEAD, working tree và SHA256 tài liệu.
- Đối chiếu thay đổi mới trên main với baseline P5-04.
- Nếu có xung đột hoặc thay đổi ảnh hưởng evidence,
  dừng và báo cáo TV1 trước khi xử lý.
- Giữ nguyên docs/pa5-clean-environment.md đã duyệt.
- Append brief.md bằng prompt nguyên văn có nguồn thật.
- Append AI-LOG.md theo số mục đã thống nhất với Kiệt,
  ghi đúng Tool, Request, Changed, Rejected, Checked,
  Human decision và Commits theo quy ước repository.
- Phản ánh đầy đủ các vòng review Phase 1.5C–1.5D.
- Không sửa lịch sử nhật ký cũ hoặc tự tạo bằng chứng.

4.3. Pre-commit review

- Review toàn bộ diff, kể cả file untracked.
- Kiểm tra Markdown, links, whitespace, secret,
  tính nguyên vẹn evidence và phạm vi thay đổi.
- Đề xuất cách chia commit và nội dung PR.
- DỪNG để TV1 duyệt trước khi git add hoặc commit.

4.4. Git integration — Chỉ sau khi TV1 duyệt riêng

- Stage đúng các file được phê duyệt.
- Commit theo quy ước hiện hành của repository.
- Push nhánh chore/pa5-tv1-p5-04-clean-env.
- Mở một PR vào main với tiêu đề dự kiến:
  [PA5][P5-04] Document and verify clean environment setup
- Đề nghị TV3 Nhựt review.
- Báo cáo commit SHA, PR URL và trạng thái CI thực tế.
- Không tự merge PR.

## 5. Constraints
- Chỉ được thay đổi ba file:
  docs/pa5-clean-environment.md, brief.md, AI-LOG.md.
- Không sửa source, test, dependency, lockfile,
  AGENTS.md, HARNESS.md hoặc CI workflow.
- Không đưa evidence, drafts, prompts ngoài repo,
  credential hoặc marking.env vào Git.
- Không tự chốt số AI-LOG khi Kiệt chưa xác nhận.
- Không force push, reset, amend, rebase hoặc merge
  khi chưa được TV1 phê duyệt.
- Không chạy lại Docker, npm hoặc runtime test.
- Không chuyển sang Phase 1.5F.

## 6. Acceptance Criteria
- Có xác nhận hoàn thành M0 của cả ba thành viên.
- Không trùng số hoặc làm mất lịch sử AI-LOG.
- Prompt trong brief.md truy xuất được nguồn nguyên văn.
- Nội dung nhật ký trung thực với evidence và human review.
- Chỉ có các file được phép trong diff.
- Không phát hiện secret hoặc lỗi định dạng.
- Phân biệt kết quả runtime lịch sử với static validation.
- Chỉ commit, push và mở PR sau khi TV1 duyệt pre-commit.

## 7. Output
Báo cáo ngắn gọn bằng tiếng Việt:
1. Bảng trạng thái P5-01, P5-02, P5-03 và bằng chứng.
2. Trạng thái Git/GitHub, branch, HEAD và origin/main.
3. Số mục AI-LOG được xác nhận.
4. Danh sách file thay đổi và diff stat.
5. Kết quả kiểm tra, exit code và rủi ro còn lại.
6. Đề xuất commit message và PR description.
7. Kết luận theo trạng thái thực tế:
   - WAITING FOR M0
   - BLOCKED
   - READY FOR TV1 PRE-COMMIT REVIEW
   - PR OPENED (chỉ sau khi được duyệt riêng).

DỪNG tại từng điểm cần TV1 phê duyệt.
Không tự động thực hiện bước tiếp theo.
````

**Lượt 1.5E — TV1 duyệt và yêu cầu thực thi [Loại C + B]**

````text
Tôi duyệt prompt trên. Bạn hãy triển khai Phase 1.5E theo đúng khung 7 phần, kiểm tra M0 của Kiệt và Nhựt trước. Nếu chưa đủ điều kiện thì dừng báo cáo, chưa commit, push hay mở PR khi chưa được tôi duyệt nhé.
````

> **Phạm vi thực tế.** Codex đã kiểm tra M0 rồi dừng tại 1.5E.1. Các bước tích hợp, duyệt diff và thao tác Git trong khung trên chưa thực hiện. Hai lượt dưới đây ghi lại yêu cầu lưu nháp và đính chính của TV1 trên Antigravity CLI.

**Lượt 1.5E-log.1 [Loại A — Yêu cầu lưu nhật ký theo hiện trạng thực tế]:**

````text
Hiện 5E đã xong bạn lưu AI-log và brief giup tôi nhé , tôi gửi bạn đên đâu bạn lưu đến đó theod dề xuất
````

**Lượt 1.5E-log.2 [Loại C + B — Xác nhận trạng thái 1.5D/1.5E.1 và chốt 4 phạm vi cập nhật bản nháp]:**

````text
Tôi xác nhận và điều chỉnh 4 nội dung như sau:

1. Phạm vi cần lưu

Cập nhật đầy đủ nhật ký P5-04 từ Phase 1.1 đến Phase 1.5D,
bao gồm 1.5C, 1.5C.1, 1.5C.2 và 1.5D.

Đính chính trạng thái thực tế:

- Phase 1.5D đã được thực hiện bằng OpenAI Codex và
  được TV1 nghiệm thu tại local.
- docs/pa5-clean-environment.md hiện có 749 dòng.
- SHA256 sau Phase 1.5D:
  40cf0bc82feff5c9c217fce6cc5b28e9c8cc11ab9ff4d4b476222f460dfe33c1
- Phase 1.5D đã xử lý Docker inspect exit code,
  PostgreSQL named volume hỗ trợ cleanup chạy lại
  và phạm vi biến Bash khi thực hiện Mailpit.
- Kết quả kiểm tra tĩnh: 12/12 Bash blocks,
  4/4 nested Bash, 4/4 JavaScript compile-check,
  17/17 environment variables, 6/6 links,
  6/6 Markdown tables và 4/4 evidence manifests.
- Quick Start tổng hợp vẫn chưa chạy end-to-end.
- Phase 1.5E mới thực hiện bước 1.5E.1 kiểm tra M0,
  kết quả WAITING FOR M0. Chưa hoàn thành toàn bộ 1.5E.

Kiểm tra lại file thực tế trước khi cập nhật nhật ký.
Nếu SHA256 không khớp, dừng và báo cáo.

Ghi đúng công cụ thực hiện từng giai đoạn:
Antigravity CLI và OpenAI Codex theo nguồn thực tế.

Chỉ sử dụng prompt nguyên văn có nguồn xác minh được.
Nếu thiếu prompt Phase 1.5D hoặc 1.5E, liệt kê để tôi
cung cấp bổ sung. Không tự tái dựng prompt nguyên văn.

Trường Commits ghi đúng thực tế:
Baseline aa92db2 đã kiểm chứng, chưa có commit P5-04.

2. Số mục nhật ký

Giữ [93] ở trạng thái dự kiến.
Chưa chốt chính thức với TV2 Kiệt.
Không tự cấp số hoặc thay đổi lịch sử nhật ký cũ.

3. Bảng Human gates

Giữ riêng ngoài repository để TV2 Kiệt tổng hợp
tại P5-10 theo kế hoạch.

Cập nhật thêm các quyết định human review thực tế
của Phase 1.5C, 1.5C.1, 1.5C.2, 1.5D và quyết định
dừng tích hợp tại 1.5E.1 để chờ M0.

4. Phạm vi thực hiện và điểm dừng

Hiện tại CHỈ cập nhật hai bản nháp ngoài repository:

- PA5/P5-04/drafts/brief-draft-93.md
- PA5/P5-04/drafts/AI-LOG-draft-93.md

Giữ nguyên các nội dung đã xác minh trước đó.
Không sửa docs/pa5-clean-environment.md đã nghiệm thu.
Chưa append vào PA5/GradStudio/brief.md hoặc AI-LOG.md.
Không sửa source, evidence hoặc tài liệu khác.
Không git add, commit, push hoặc mở PR.

Sau khi hoàn thành, báo cáo:
- Danh sách thay đổi của hai bản nháp.
- Bảng đối chiếu phase, công cụ, prompt và evidence.
- Những prompt nguyên văn còn thiếu.
- Nội dung Accepted, Changed, Rejected và Human decisions.
- Xác nhận repository GradStudio không phát sinh thay đổi.

DỪNG để tôi review. Chỉ tích hợp nhật ký chính thức
sau khi hoàn thành điều kiện M0 và được tôi phê duyệt.
````

**Lượt 1.5E-log.3 — TV1 yêu cầu Codex kiểm tra và bổ sung nguồn [Loại B]**

````text
Bạn kiểm tra và ghi lại đầy đủ cho tôi nhé
````

> Tệp kèm theo là báo cáo Antigravity CLI về hai bản nháp còn thiếu nguồn 1.5D và 1.5E.1. Lượt này chỉ bổ sung hồ sơ ngoài repo.

#### Phase 1.5E.2–1.5E.3 — Xác nhận M0, tích hợp mục 94 và rà diff

> Các lượt dưới đây ghi lại quyết định của TV1 trên Codex. Số 93 trong các prompt trước là số dự kiến khi soạn nháp. Kiệt dùng mục 93 cho P5-02. TV1 và Kiệt đã thống nhất mục 94 cho P5-04.

**TV1 · Review P5-02 và kiểm tra điều kiện mở PR**

````text
PR của Kiệt nếu ổn hãy tiến hành review nhỏ và approve giúp tôi, kiểm tra trạng thái tôi đã sẵn sàng mở PR chưa nhé
````

**TV1 · Tiếp tục chuẩn bị PR**

````text
Tiếp tục triển khai phần tiếp để mở PR nhé
````

**TV1 · Phản hồi về bàn giao P5-01 và số mục nhật ký (hai câu trả lời theo thứ tự)**

````text
Đưa tôi đoạn gửi cho Nhựt nhé
Đã thống nhất mục 94
````

**TV1 · Kiểm tra lại M0 trước khi tích hợp**

````text
Bạn kiểm tra lại PR #73 và trạng thái M0 nhé. Nếu đủ điều kiện thì tiếp tục Phase 1.5E.2 và 1.5E.3, tích hợp mục 94 vào brief.md và AI-LOG.md rồi dừng để tôi review diff, chưa commit, push hay mở PR nhé.
````

**TV1 · Xác nhận P5-01 và duyệt tích hợp tại local**

````text
Tôi xác nhận đã bàn giao P5-01 cho Nhựt và Nhựt đã review SHA nền aa92db2 hợp lệ. Bạn tiếp tục Phase 1.5E.2 và 1.5E.3 với mục 94, sau đó dừng để tôi review diff, chưa commit, push hay mở PR nhé.
````

**TV1 · Duyệt sáu đề xuất và yêu cầu rà diff cuối**

````text
Tôi duyệt cả 6 đề xuất trên. Bạn hãy hoàn thiện Phase 1.5E.3, kiểm tra lại PR #73, nếu đã merge thì đồng bộ main, chuẩn hóa whitespace và đường dẫn local rồi dừng để tôi review diff cuối, chưa commit, push hay mở PR nhé.
````

**TV1 · Tiếp tục sau khi gián đoạn**

````text
Bạn tiếp tục hoàn thiện Phase 1.5E.3 nhé, chuẩn hóa whitespace và đường dẫn local trong mục 94, kiểm tra lại PR #73, nếu đã merge thì đồng bộ main. Xong dừng để tôi review diff cuối, chưa commit, push hay mở PR.
````

#### Phase 1.5E.4 — TV1 duyệt diff và cho phép mở PR

````text
Tôi duyệt kết quả Phase 1.5E.3. Bạn hãy triển khai Phase 1.5E.4, tách 3 commit như đề xuất, cập nhật SHA vào AI-LOG mục 94, push và mở PR P5-04 mời Nhựt review. Xong báo cáo trạng thái CI, chưa merge PR nhé.
````

#### Bổ sung mục 94 · 18/12/2026 · Xử lý review PR #74 của Nhựt

````text
Bạn review comment của Nhựt và tiến hành solve nhé
````

````text
Commit và push lên PR #74, yêu cầu Nhựt review lại, chưa merge
````
