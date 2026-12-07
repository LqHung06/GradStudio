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

## 68. [TV3 · 07/12/2026 · Codex] PA#4 M4 — Triển khai hội thoại, lịch và booking trên Express/PostgreSQL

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
