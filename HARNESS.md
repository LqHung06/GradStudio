# HARNESS.md — Quy trình kiểm chứng & kỷ luật AI (GradStudio)

Tài liệu này mô tả hệ thống **Harness Engineering** của dự án GradStudio từ PA#2 qua PA#3 và lộ trình tích lũy bằng chứng nhiều mốc cho PA#4 / PA#5. Mọi mốc lịch sử và lệnh kiểm tra dưới đây đều dựa trên `git log` và công cụ có thật trong repository.

---

## 1. Cấu trúc Harness trong repository

| Thành phần | File / Thư mục | Vai trò trong vòng lặp làm việc với AI |
| :--- | :--- | :--- |
| **Rules (luật dự án)** | `AGENTS.md` | Quy ước cấu trúc, phân quyền sở hữu file (TV1/TV2/TV3), design tokens, accessibility, verification gates và danh sách `NEVER`. |
| **Contract-first spec** | `docs/api/README.md`, `01`–`13` | Hợp đồng API viết trước mock và UI; mọi thay đổi đều ghi vào mục `## Changes`. |
| **Prompt log** | `brief.md` | Lưu nguyên văn prompt theo thứ tự thời gian trước khi triển khai từng bước. |
| **Execution & Verification log** | `AI-LOG.md` | Ghi các file đã sửa, lỗi phát hiện/từ chối và bằng chứng kiểm tra thực tế sau mỗi task. |
| **Verification scripts** | `tools/contract-check.mjs`, `tools/tv1-rules.test.mjs`, `tools/tv2-reminders-id.test.mjs`, `tools/tv2-qa9.test.mjs`, `tools/tv3-booking-rules.test.mjs` | Kiểm tra tự động hợp đồng (40 endpoints) và các quy tắc nghiệp vụ cốt lõi (TV1, TV2, TV3) không cần phụ thuộc ngoài. |
| **Automated CI** | `.github/workflows/ci.yml` | Chạy tự động 5 Verification Gates trên mọi `push` và `pull_request` vào `main`. |

---

## 2. Timeline phát triển `AGENTS.md` (Rules)

Trích trực tiếp từ `git log --date=short --format="%h | %ad | %an | %s" -- AGENTS.md`:

| Ngày | Commit | Tác giả | Thay đổi & Lý do thực tế |
| :--- | :---: | :--- | :--- |
| `2026-11-08` | `384b437` | Lê Quốc Hưng | Khởi tạo `AGENTS.md` cho PA#2 với cấu trúc Vite multi-page và quy chuẩn giao diện Blue Theme. |
| `2026-11-19` | `8e5c4f5` | Lê Quốc Hưng | Viết lại toàn bộ `AGENTS.md` cho PA#3: quy tắc contract-first (`docs/api/`), bảng phân quyền TV1/TV2/TV3, checklist Verification Gate và danh sách `NEVER`. |
| `2026-11-22` | `3f1dc48` | Lê Quốc Hưng | Bổ sung hướng dẫn sử dụng nền front end (`useFetch`, `AsyncState`, `useForm`, `FormField`, `status.js`) và bỏ ghi chú 3 entry HTML cũ của PA#2. |
| `2026-11-22` | `cc07b27` | Lê Quốc Hưng | Cập nhật mô tả `AuthContext`, `RequireRole` và route bảo vệ vai trò sau khi hoàn thành G2 (`/sign-in`). |
| `2026-11-23` | `bb72a2b` | Lê Công Minh Nhựt | Tài liệu hóa props và mẫu tích hợp cho shared chat components (`ChatThread`, `ProposalCard`). |
| `2026-11-23` | `9c14d5b` | Lê Quốc Hưng | Sửa lỗi ví dụ payload proposal trong `AGENTS.md` từ `{status}` sang `{decision}` (R16), cập nhật giới hạn upload 5 MiB (`5 242 880` byte) và tóm tắt quyết định PO / quy ước nhóm 23/11. |
| `2026-11-24` | `1c2073b` | Lê Quốc Hưng | Bổ sung tham chiếu tới bộ kiểm thử hồi quy `node:test`, 5 gates trong `.github/workflows/ci.yml` và tài liệu `HARNESS.md` (R17). |

*(Lịch sử commit tiếp theo trên `AGENTS.md` tiếp tục được theo dõi trực tiếp qua `git log -- AGENTS.md`.)*

---

## 3. Danh sách Verification Gates (Local = CI)

Toàn bộ 5 gate dưới đây chạy tự động trong `.github/workflows/ci.yml` (Node 20) và tái lập y hệt trên máy thành viên trước khi mở PR:

| Gate | Mục tiêu | Lệnh chạy local (= CI) | Điều kiện FAIL |
| :--- | :--- | :--- | :--- |
| **Gate 1 — Syntax & Seed JSON** | Chặn lỗi cú pháp ES module mock/tools và file JSON seed hỏng | `for f in mock/server.mjs mock/lib/*.mjs mock/routes/*.mjs tools/*.mjs; do node --check "$f"; done` + `JSON.parse` mọi `mock/data/*.json` | Bất kỳ file `.mjs` lỗi cú pháp hoặc `.json` không parse được. |
| **Gate 2 — API Contract Check** | Kiểm cấu trúc contract hiện tại và khả năng tương thích của mock với bản PA3 đã nộp | Lệnh ở phần Gate 2 bên dưới | Contract hiện tại sai cú pháp ví dụ, JSON, alias hoặc độ phủ endpoint. Mock trả khác status hay cấu trúc phản hồi PA3. |
| **Gate 3 — Business Rules Tests** | Kiểm tra các quy tắc nghiệp vụ trọng yếu bằng `node:test` | `node --test tools/tv1-rules.test.mjs tools/tv2-reminders-id.test.mjs tools/tv2-qa9.test.mjs tools/tv3-booking-rules.test.mjs` | Bất kỳ assertion nghiệp vụ nào thất bại (`FAIL`). *(Ca `TODO` ghi rõ bàn giao còn chờ được giữ tách biệt, không ngụy tạo thành pass.)* |
| **Gate 4 — Client Production Build** | Đảm bảo ứng dụng React/Vite đóng gói sạch từ `package-lock.json` | `cd client && npm ci && npm run build` | Lỗi import, cú pháp JSX hoặc đóng gói Vite thất bại. |
| **Gate 5 — Repo Hygiene** | Chặn sót conflict markers sau khi merge chéo giữa các thành viên | `git grep -n -E '^(<<<<<<<|=======$|>>>>>>>)' -- client docs mock tools '*.md' '*.yml'` | Xuất hiện marker xung đột Git chưa xử lý ở bất kỳ file nào. |

### Gate 2 trong lúc soạn contract PA4

Chạy từ gốc repo trong Bash. Giữ terminal này mở để mock lắng nghe cổng 3001.

```sh
MOCK_MODE=normal PORT=3001 node mock/server.mjs
```

Mở terminal thứ hai tại gốc repo rồi chạy cả hai lượt kiểm.

```sh
node tools/contract-check.mjs --validate-only
PA3_CONTRACT_DIR=$(mktemp -d)
git archive 2526dc5c8893594005294b56ff9b0cdccad6d678 docs/api FRONTEND.md | tar -x -C "$PA3_CONTRACT_DIR"
node tools/contract-check.mjs --base http://127.0.0.1:3001 --repo "$PA3_CONTRACT_DIR"
```

Lượt đầu kiểm tĩnh ví dụ và độ phủ bảng endpoint PA4 đang soạn. Lượt sau gửi
đầy đủ ví dụ PA3 tới mock ở checkout hiện tại. Khi có Express và seed PA4,
reset seed trước từng file độc lập rồi kiểm HTTP bằng `--only <file.md>`.

**Kiểm tra giao diện thủ công / bán tự động theo từng màn hình (không thay bằng CI):**
- `npx vite preview --port 4173` kèm 4 chế độ `MOCK_MODE` (`normal`, `slow`, `error`, `empty`), mở trực tiếp URL và F5.
- Responsive tại `360px`, `768px`, `1280px` (0 cuộn ngang, tap target ≥ 44px) và W3C Nu HTML Checker.

---

## 4. Phần chưa bật ở PA#3 & Lộ trình sang PA#4 / PA#5

1. **Linter / Formatter (`eslint`, `prettier`):**
   - Trong PA#3, nhóm chọn **Phương án A** (chưa thêm `eslint` / `prettier` vào `client/package.json`) vì TV2 (G7/G9) và TV3 (G4–G6/G10) đang phát triển song song trước mốc M5; thêm dependency và reformat diện rộng lúc này dễ gây xung đột file chéo và sai quy tắc `AGENTS.md` về việc thống nhất trước khi thêm thư viện.
   - **Mốc bật tiếp theo:** Ngay sau khi hoàn tất tích hợp M5/M6 của PA#3 (hoặc ở commit thiết lập đầu PA#4), TV1 cùng TV2/TV3 thống nhất cấu hình ESLint + Prettier, ghi vào `FRONTEND.md` mục *Libraries*, và bổ sung **Gate Lint / Format** vào `.github/workflows/ci.yml`.
2. **Chuyển tiếp sang PA#4 (Express Back-end):**
   - Áp dụng quy trình **test đỏ commit trước code làm test xanh** cho các quy tắc nghiệp vụ `R1`–`R9` và bảo mật `S1`–`S5` (upload magic bytes, xác thực sandbox thanh toán, dữ liệu bền vững, SMTP).
   - Giữ lượt hồi quy HTTP cho mock PA3 trong thời gian viết contract. Khi có Express và seed PA4, dùng cùng `contract-check` cho các ví dụ PA4 và lưu kết quả theo mốc cho hồ sơ **PA#5**.

## PA#5

### 4. Rules file timeline

| Ngày | Mốc | Tác giả | SHA | Quy tắc thêm, sửa hoặc bỏ | Lý do và nguồn đối chứng |
| --- | --- | --- | --- | --- | --- |
| 2026-11-08 | PA2 · Khởi tạo rules | Lê Quốc Hưng | [384b4378b167d3d0e34b289181b034611fa80822](https://github.com/LqHung06/GradStudio/commit/384b4378b167d3d0e34b289181b034611fa80822) | Tạo `AGENTS.md` với ba entry Vite, build prerender vào `dist/` và dữ liệu prototype cục bộ. Chốt Blue Theme, breakpoint, a11y, cách mở chat, chỉ giữ chỗ sau khi cọc thành công và kiểm lại tài nguyên. Thêm checklist build, Playwright, ảnh, Nu và quy tắc chỉ báo check đã chạy. | Commit tạo rules cùng `vite.config.js` và lockfile cho nền PA2. Chưa tìm thấy prompt hoặc quyết định gốc giải thích lần tạo file. [Timeline PA3](https://github.com/LqHung06/GradStudio/blob/aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d/HARNESS.md#L24-L26) |
| 2026-11-19 | PA3 · Contract và mock | Lê Quốc Hưng | [8e5c4f5fb395b0c9b39ddfa4ba7f255304618825](https://github.com/LqHung06/GradStudio/commit/8e5c4f5fb395b0c9b39ddfa4ba7f255304618825) | Viết lại rules từ prototype nhiều trang sang React G1–G11 cho bốn vai trò. Chuyển dữ liệu sang contract `docs/api/` và mock qua `/api`, thay chat nổi bằng chat trong luồng trang. Thêm phân công sở hữu, auth, form, loading/lỗi/rỗng và các gate build, mock modes, contract-check. Giữ Blue Theme, breakpoint và a11y. | Setup PA3 chuyển app vào `client/`. Fixtures, nút cọc khóa và giới hạn route của PA2 đã lệch yêu cầu PA3. [AI-LOG §1](https://github.com/LqHung06/GradStudio/blob/aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d/AI-LOG.md#L291-L304) |
| 2026-11-22 | PA3 · Nền frontend | Lê Quốc Hưng | [3f1dc485c33c309d1d70bed3bda58267a9d0a90d](https://github.com/LqHung06/GradStudio/commit/3f1dc485c33c309d1d70bed3bda58267a9d0a90d) | Bỏ ghi chú tạm giữ ba HTML entry, chốt `client/index.html` duy nhất. Cụ thể hóa `apiFetch`, `useFetch`, `AsyncState`, `useForm` và `FormField`, bố cục dùng chung, định dạng tiền/ngày và mảng route theo vai trò. Thêm ví dụ tải dữ liệu và xử lý form. | TV1 bàn giao router một entry và cách dùng hook/component vừa triển khai cho TV2 và TV3. [AI-LOG §12](https://github.com/LqHung06/GradStudio/blob/aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d/AI-LOG.md#L545-L558) |
| 2026-11-22 | PA3 · G2 đăng nhập | Lê Quốc Hưng | [cc07b2734efe570c683221a45dfb3d9e57369497](https://github.com/LqHung06/GradStudio/commit/cc07b2734efe570c683221a45dfb3d9e57369497) | Cập nhật tài liệu `useAuth()` với `ready`, `ROLE_HOME`, `canRoleAccessPath` và mẫu `RequireRole roles`. Ghi `Layout` tự lấy phiên từ `useAuth()` và thêm đường dẫn trang đăng nhập, cấm truy cập, không tìm thấy. | Đồng bộ hướng dẫn với G2 sau khi nối auth, kiểm tra vai trò và `Layout`. [AI-LOG §13](https://github.com/LqHung06/GradStudio/blob/aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d/AI-LOG.md#L574-L585) |
| 2026-11-23 | PA3 · Chat dùng chung | Lê Công Minh Nhựt | [bb72a2bf97bb1fb8dd84d23387867c7a3b4d89fd](https://github.com/LqHung06/GradStudio/commit/bb72a2bf97bb1fb8dd84d23387867c7a3b4d89fd) | Thêm hướng dẫn tích hợp `ChatThread` và `ProposalCard` cho Admin và khách. Trang cha gọi API, giữ state và quyết định nút thao tác. `onSend` chỉ dọn ô khi gửi thành công, giữ chữ khi lỗi. Ca lịch lấy `staff`/`room` từ response và chấp nhận `room: null`. | Nhựt bàn giao hai component để TV2 và TV3 dùng chung theo props và response contract. [AI-LOG §14](https://github.com/LqHung06/GradStudio/blob/aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d/AI-LOG.md#L599-L609) |
| 2026-11-23 | PA3 · Payload proposal | Lê Công Minh Nhựt | [6b5b39461ed8bc39aa8fc6bd60bfe559d421ab6d](https://github.com/LqHung06/GradStudio/commit/6b5b39461ed8bc39aa8fc6bd60bfe559d421ab6d) | Trong ví dụ khách trả lời proposal, đổi `reply(proposal, status)` thành `reply(proposal, decision)` và khóa JSON gửi qua PATCH từ `status` sang `decision`. Giữ hai giá trị `accepted` và `declined`. | Lượt đối chiếu TV3 sửa ví dụ theo trường đã quy định ở contract 03. [AI-LOG §16](https://github.com/LqHung06/GradStudio/blob/aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d/AI-LOG.md#L640-L664) · [Contract 03](https://github.com/LqHung06/GradStudio/blob/6b5b39461ed8bc39aa8fc6bd60bfe559d421ab6d/docs/api/03-conversations.md#L613-L624) |
| 2026-11-23 | PA3 · Quyết định PO và nhóm | Lê Quốc Hưng | [9c14d5b57e4b43b76cbb144b76a96ac53496dc21](https://github.com/LqHung06/GradStudio/commit/9c14d5b57e4b43b76cbb144b76a96ac53496dc21) | Áp dụng cùng bản sửa `status` → `decision` trên nhánh TV1. Chốt upload JPEG/PNG tối đa 5.242.880 byte, thêm nhãn booking hủy và ba nhãn job. Ghi quy tắc khóa Admin, giữ lịch sử và chặn Staff ghi sau hủy, Admin đổi lịch trực tiếp, đặt thay thế cùng hội thoại sau hủy theo quy ước lúc đó, giá gói do server tính, cọc đã thu nhưng trùng và điều kiện trả 70%. | Bước S1 đồng bộ contract, mock và quyết định ngày 23/11. QA 27/11 thay quy ước booking thay thế trong cùng hội thoại. [AI-LOG §15](https://github.com/LqHung06/GradStudio/blob/aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d/AI-LOG.md#L611-L625) · [FRONTEND §5.1–5.2](https://github.com/LqHung06/GradStudio/blob/aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d/FRONTEND.md#L75-L101) |
| 2026-11-24 | PA3 · R17 verification gates | Lê Quốc Hưng | [1c2073bd8ba4e0811a817a7b7437fc43180246f4](https://github.com/LqHung06/GradStudio/commit/1c2073bd8ba4e0811a817a7b7437fc43180246f4) | Thêm bước 8 vào Verification gate. Lệnh hồi quy chung chạy `tools/tv1-rules.test.mjs` và `tools/tv3-booking-rules.test.mjs`, có tham chiếu năm gate trong `.github/workflows/ci.yml` và hướng dẫn `HARNESS.md`. | R17 dùng `node:test` và năm gate CI theo Phương án A. Hưng ghi lệnh để các thành viên chạy lại trên máy cá nhân. [AI-LOG §24](https://github.com/LqHung06/GradStudio/blob/aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d/AI-LOG.md#L810-L830) |
| 2026-11-25 | PA3 · Hồi quy ID nhắc lịch | Lê Quốc Hưng | [879f2b6399c59ea5bd98c32f1610fa370f2b7e09](https://github.com/LqHung06/GradStudio/commit/879f2b6399c59ea5bd98c32f1610fa370f2b7e09) | Thêm `tools/tv2-reminders-id.test.mjs` vào lệnh `node --test` ở bước 8, giữa hai bộ TV1 và TV3, đồng bộ Gate 3. | Xóa nhắc `queued` có thể khiến cách cấp `length + 1` tạo ID trùng. Kiệt sửa và thêm năm ca hồi quy. Hưng đưa bộ test vào CI và ghi 31/31 qua trên máy cá nhân. [AI-LOG §29](https://github.com/LqHung06/GradStudio/blob/aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d/AI-LOG.md#L910-L923) · [AI-LOG §30](https://github.com/LqHung06/GradStudio/blob/aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d/AI-LOG.md#L930-L943) · [Diff CI 7437699](https://github.com/LqHung06/GradStudio/commit/7437699f8ecfee9790a7391ca8015fab5802a012) |
| 2026-11-27 | PA3 · QA9 và QA11 | Lê Quốc Hưng | [b86ad777114629e89071365355cc9a3d0a168cea](https://github.com/LqHung06/GradStudio/commit/b86ad777114629e89071365355cc9a3d0a168cea) | Thêm `tools/tv2-qa9.test.mjs` vào lệnh shared regression ở bước 8. Đồng bộ danh sách script và lệnh Gate 3 trong `HARNESS.md` với workflow. | Kiệt bổ sung test QA9 cho xác nhận lịch, hạn thanh toán và nhắc lịch. Hưng đưa bộ thứ tư vào Gate 3 ở lượt QA11. [AI-LOG §35](https://github.com/LqHung06/GradStudio/blob/aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d/AI-LOG.md#L1032-L1048) · [AI-LOG §37](https://github.com/LqHung06/GradStudio/blob/aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d/AI-LOG.md#L1071-L1084) · [Diff CI 64ff752](https://github.com/LqHung06/GradStudio/commit/64ff75279cf8fb58130fab7f71494710baea6c2a) |
| 2026-11-28 | PA3 · QA12 chốt hồ sơ | Lê Quốc Hưng | [d0ff80a73575b4a03def1fac17a729ef42750376](https://github.com/LqHung06/GradStudio/commit/d0ff80a73575b4a03def1fac17a729ef42750376) | Dòng 49 ghi việc gỡ `src/data/fixtures.js` và các trang/component PA2 `HomePage.jsx`, `BookingPage.jsx`, `StudioPage.jsx`, `FloatingChat.jsx`. Dữ liệu mẫu nằm trong `mock/data/`. Dòng 231 mở rộng quy tắc từ cấm import fixtures cũ trong code mới sang cấm cả tạo lại và import file đó. | QA12 cập nhật rules theo phần mã PA2 đã dọn trước khi nộp PA3, đồng thời giữ quy tắc cấm ghi cứng dữ liệu nghiệp vụ. [AI-LOG §42](https://github.com/LqHung06/GradStudio/blob/aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d/AI-LOG.md#L1187-L1197) |
| 2026-12-03 | PA4 · Setup backend | Lê Quốc Hưng | [c7cc6ea44147f446e13086c08e9c6439a9d5c3e9](https://github.com/LqHung06/GradStudio/commit/c7cc6ea44147f446e13086c08e9c6439a9d5c3e9) | Chuyển rules từ mock PA3 sang Node 22, Express, PostgreSQL 17 và JWT. Thêm sở hữu module server, contract → commit test HTTP đỏ R1–R9/S1–S5 → code xanh, kiểm diff test và lệnh install/seed/start/test/reminders. Thêm quy tắc bảo vệ secret, CORS, SQL, upload và thanh toán Sandbox. Ghi các quyết định 03/12 về giữ chỗ sau cọc xác minh, makeup, đề xuất mất hiệu lực, khóa khoản 70% và đối soát tiền nhận sau hạn. Mock trở thành tài liệu tham chiếu. | Yêu cầu setup PA4 của Hưng đặt stack và quy trình kiểm theo rubric. Nhật ký ghi rõ rewrite rules và việc dựng khung server ở commit này. [brief §50](https://github.com/LqHung06/GradStudio/blob/aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d/brief.md#L132-L175) · [AI-LOG §50](https://github.com/LqHung06/GradStudio/blob/aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d/AI-LOG.md#L1393-L1414) |

SHA nền dùng để rà là `aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d`. GitHub `main`, `origin/main` cục bộ và checkout trước lúc tạo nhánh P5-03 cùng trỏ tới SHA này. Mốc khớp kế hoạch PA5, còn xác nhận bàn giao P5-01 riêng của Hưng đang chờ. [Commit nền](https://github.com/LqHung06/GradStudio/commit/aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d).

Timeline có 12 lần đổi nội dung, từ `384b437` đến `c7cc6ea`. Hai lệnh `--follow` trả 11 commit thường. Lượt `--full-history -c` bổ sung merge `d0ff80a`. Hai commit cha có cùng blob `a107481`, còn kết quả merge là `ec79cc5`. Trong kết quả `--name-only`, đối chiếu các commit có dòng `AGENTS.md` bên dưới và mở diff để xác nhận nội dung.

```sh
git log --follow --format="%H | %as | %an | %s" "aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d" -- AGENTS.md
git log --follow -p "aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d" -- AGENTS.md
git log --full-history -c --name-only --format="%H | %as | %an | %s" "aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d" -- AGENTS.md
git show --cc "d0ff80a73575b4a03def1fac17a729ef42750376" -- AGENTS.md
```

Hai liên kết từ rules tới nhật ký đã đối chiếu.

- Payload proposal. AI-LOG §16 ghi bản sửa ở dòng 650 và ghi SHA ở dòng 664. [Diff `AGENTS.md` 6b5b394](https://github.com/LqHung06/GradStudio/commit/6b5b39461ed8bc39aa8fc6bd60bfe559d421ab6d#diff-a54ff182c7e8acf56acfd6e4b9c3ff41e2c41a31c9b211b2deb9df75d9a478f9) · [AI-LOG §16](https://github.com/LqHung06/GradStudio/blob/aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d/AI-LOG.md#L640-L664)
- Hồi quy ID nhắc lịch. AI-LOG §29 mô tả lỗi và ca kiểm, §30 ghi đồng bộ lệnh và kết quả 31/31 trên máy cá nhân. Workflow có cùng thay đổi ở Gate 3. [Diff `AGENTS.md` 879f2b6](https://github.com/LqHung06/GradStudio/commit/879f2b6399c59ea5bd98c32f1610fa370f2b7e09#diff-a54ff182c7e8acf56acfd6e4b9c3ff41e2c41a31c9b211b2deb9df75d9a478f9) · [AI-LOG §29](https://github.com/LqHung06/GradStudio/blob/aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d/AI-LOG.md#L910-L923) · [AI-LOG §30](https://github.com/LqHung06/GradStudio/blob/aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d/AI-LOG.md#L930-L943) · [Diff CI 7437699](https://github.com/LqHung06/GradStudio/commit/7437699f8ecfee9790a7391ca8015fab5802a012)

Đối chiếu sau review của Kiệt.

- `384b437`. Kiệt đã rà `brief.md` và `AI-LOG.md` trong gói nộp PA2. Vẫn thiếu prompt hoặc quyết định gốc cho lần tạo rules. [Review của Kiệt](https://github.com/LqHung06/GradStudio/pull/72#pullrequestreview-6391125464)
- `6b5b394` và `9c14d5b`. Hai commit cùng sửa từ bản `AGENTS.md` có blob `60896ea` trên hai nhánh. Giữ cả hai dòng theo lịch sử Git.
- `c7cc6ea`. Dùng brief và AI-LOG §50 cho lý do chuyển nền. Sau khi nhận diff từ Hưng ở P5-11, lấy lại timeline trên SHA dùng cho P5-12.
