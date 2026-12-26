# HARNESS.md — Quy trình kiểm chứng & kỷ luật AI (GradStudio)

Tài liệu này mô tả hệ thống **Harness Engineering** của dự án GradStudio từ PA#2 qua PA#3 và lộ trình tích lũy bằng chứng nhiều mốc cho PA#4 / PA#5. Mọi mốc lịch sử và lệnh kiểm tra dưới đây đều dựa trên `git log` và công cụ có thật trong repository.

> **PA#3 · Lịch sử.** Các gate và chỉ dẫn Node 20 ở phần này thuộc các lượt CI cũ. Lệnh hiện hành nằm ở [PA#5](#p5-12-tv3).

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

<a id="p5-12-tv3"></a>

## PA#5

### 1. Team

| Thành viên | Phần đã làm trong GradStudio |
| --- | --- |
| Lê Quốc Hưng · 24120184 · TV1 | Dựng nền Express/PostgreSQL, xác thực và vòng đời job/preview. Ở PA5, kiểm môi trường sạch P5-04, thiết lập Prettier/ESLint, đưa gates vào Actions và đồng bộ `AGENTS.md`. [Setup PA4](https://github.com/LqHung06/GradStudio/commit/c7cc6ea44147f446e13086c08e9c6439a9d5c3e9) · [Jobs và preview](https://github.com/LqHung06/GradStudio/commit/72f6a4fb1445e3e3596fa5989d942d81cca2a1f6) · [AI-LOG §94–95](https://github.com/LqHung06/GradStudio/blob/ab191126a98549365fcc433637293632558675aa/AI-LOG.md#L2269-L2347) · [P5-07](https://github.com/LqHung06/GradStudio/pull/76) · [P5-11](https://github.com/LqHung06/GradStudio/pull/79) |
| Đặng Hoàng Tuấn Kiệt · 24120354 · TV2 | Triển khai thanh toán cho khách, bổ sung tiếp tục giao dịch đang chờ và xử lý nhắc lịch cũ khi đổi lịch. Ở PA5, kiểm lại bộ HTTP Express và build trên bản sao sạch, rà hồ sơ AI và bàn giao Human gates. [Thanh toán](https://github.com/LqHung06/GradStudio/commit/89612f412c7776686c763409b93265c486ae7057) · [Sửa R9](https://github.com/LqHung06/GradStudio/commit/a8367a69a71fbfa2270457ad4aed3f15b5f5512e) · [AI-LOG §96](https://github.com/LqHung06/GradStudio/blob/ab191126a98549365fcc433637293632558675aa/AI-LOG.md#L2356-L2378) · [Bàn giao P5-10](https://github.com/LqHung06/GradStudio/blob/73fe61c7ff190b772c9b57969b7ca5dd91c21524/AI-LOG.md#p5-10-tv2-99) |
| Lê Công Minh Nhựt · 24120211 · TV3 | Triển khai hội thoại, kiểm lịch, tạo booking và thao tác Admin G4–G6/G10. Ở PA5, rà lịch sử rules, gom bằng chứng gates, viết ba ca Self-review và tổng hợp chúng vào P5-12. [AI-LOG §72](https://github.com/LqHung06/GradStudio/blob/ab191126a98549365fcc433637293632558675aa/AI-LOG.md#L1803-L1824) · [Thao tác G10](https://github.com/LqHung06/GradStudio/commit/3314fe897ded1b76a151f1a81ef56292fb0d9fb7) · [P5-03](https://github.com/LqHung06/GradStudio/pull/72) · [P5-08](https://github.com/LqHung06/GradStudio/pull/78) · [P5-09](https://github.com/LqHung06/GradStudio/pull/80) |

### 2. The gates

Bản đối chiếu là [`4b9c17fccb54fbf7affc432d190cae98bcfcbcef`](https://github.com/LqHung06/GradStudio/commit/4b9c17fccb54fbf7affc432d190cae98bcfcbcef) sau [PR #76](https://github.com/LqHung06/GradStudio/pull/76). Workflow tại SHA này khớp commit P5-07 [`6abf3a5`](https://github.com/LqHung06/GradStudio/commit/6abf3a50153ad9dbf06d5acbfdbe23b1708cce4b). [Actions #148](https://github.com/LqHung06/GradStudio/actions/runs/50440520111) chạy khi push vào `main` ngày 19/12/2026, đạt 7/7 job trên Ubuntu với Node 22.24.0. Job Express dùng PostgreSQL 17.12. [Workflow ở SHA đã kiểm](https://github.com/LqHung06/GradStudio/blob/4b9c17fccb54fbf7affc432d190cae98bcfcbcef/.github/workflows/ci.yml)

CI chạy trên mỗi push và khi có PR vào `main`. Các bước cài từ gốc repo là `npm --prefix server ci --ignore-scripts` và `npm --prefix client ci`. Khi chạy Express, đặt `DATABASE_URL` trỏ vào PostgreSQL 17 test riêng. Hai lệnh format, hai lệnh lint, HTTP và build có job riêng. Năm bước còn lại nằm trong job `Contracts, hygiene and legacy PA3`.

Workflow và các script `format:check`, `lint`, `test`, `build` được đối chiếu lại ở nền P5-12 `73fe61c7ff190b772c9b57969b7ca5dd91c21524`. Các kết quả đỏ/xanh trong bảng vẫn dẫn về SHA thực tế của từng lượt. [Workflow tại nền P5-12](https://github.com/LqHung06/GradStudio/blob/73fe61c7ff190b772c9b57969b7ca5dd91c21524/.github/workflows/ci.yml) · [Scripts server](https://github.com/LqHung06/GradStudio/blob/73fe61c7ff190b772c9b57969b7ca5dd91c21524/server/package.json) · [Scripts client](https://github.com/LqHung06/GradStudio/blob/73fe61c7ff190b772c9b57969b7ca5dd91c21524/client/package.json)

| Gate | Công cụ và mục tiêu | Lệnh từ gốc repo | Nơi chạy | Commit thêm gate và đưa vào CI | Đỏ và bước báo lỗi | Commit sửa hoặc cách khôi phục | Xanh đã kiểm |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Formatter server | Prettier 3.10.3 · Kiểm định dạng mã, test và cấu hình server | `npm --prefix server run format:check` | Local · CI `Formatter / server` | [`c276bab`](https://github.com/LqHung06/GradStudio/commit/c276bab30b96c0dc991a3eb2e7f322984afa5bec) · CI [`6abf3a5`](https://github.com/LqHung06/GradStudio/commit/6abf3a50153ad9dbf06d5acbfdbe23b1708cce4b) | Local trước format, 38 file lệch, exit `1`. [Log local Phase 2.8 và 3.3](#log-local-formatter-và-eslint). [AI-LOG §95](https://github.com/LqHung06/GradStudio/blob/4b9c17fccb54fbf7affc432d190cae98bcfcbcef/AI-LOG.md#L2333-L2337). Ca CRLF gây 54 lỗi tại [`5a73cdf`](https://github.com/LqHung06/GradStudio/commit/5a73cdf45ae7e79441996f83c23bb8c09c512b2f). [Review #75](https://github.com/LqHung06/GradStudio/pull/75#pullrequestreview-6412670331) | [`f4f4992`](https://github.com/LqHung06/GradStudio/commit/f4f4992be098ff197640bde581fc7496785d89e6) format mã/test. [`7354dfd`](https://github.com/LqHung06/GradStudio/commit/7354dfd5886f84dba900d3ce5c97d41353e383b1) giữ LF khi checkout. | [#148 bước 6](https://github.com/LqHung06/GradStudio/actions/runs/50440520111/job/155635436345#step:6:1) · [Kiểm lại trên Windows](https://github.com/LqHung06/GradStudio/pull/75#pullrequestreview-6413529714) |
| Formatter client | Prettier 3.10.3 · Kiểm định dạng JS/JSX, CSS, HTML và cấu hình client | `npm --prefix client run format:check` | Local · CI `Formatter / client` | [`c276bab`](https://github.com/LqHung06/GradStudio/commit/c276bab30b96c0dc991a3eb2e7f322984afa5bec) · CI [`6abf3a5`](https://github.com/LqHung06/GradStudio/commit/6abf3a50153ad9dbf06d5acbfdbe23b1708cce4b) | Local trước format, 40 file lệch, exit `1`. [Log local Phase 2.8 và 3.3](#log-local-formatter-và-eslint). [AI-LOG §95](https://github.com/LqHung06/GradStudio/blob/4b9c17fccb54fbf7affc432d190cae98bcfcbcef/AI-LOG.md#L2333-L2337). Ca CRLF gây 64 lỗi tại [`5a73cdf`](https://github.com/LqHung06/GradStudio/commit/5a73cdf45ae7e79441996f83c23bb8c09c512b2f). [Review #75](https://github.com/LqHung06/GradStudio/pull/75#pullrequestreview-6412670331) | [`f4f4992`](https://github.com/LqHung06/GradStudio/commit/f4f4992be098ff197640bde581fc7496785d89e6) và [`cb4c7fb`](https://github.com/LqHung06/GradStudio/commit/cb4c7fb32a44abca0e6a1d2ccf8204a05b55c5e1) format mã và CSS. [`7354dfd`](https://github.com/LqHung06/GradStudio/commit/7354dfd5886f84dba900d3ce5c97d41353e383b1) giữ LF khi checkout. | [#148 bước 6](https://github.com/LqHung06/GradStudio/actions/runs/50440520111/job/155635436280#step:6:1) · [Kiểm lại trên Windows](https://github.com/LqHung06/GradStudio/pull/75#pullrequestreview-6413529714) |
| ESLint server | ESLint 10 · Kiểm mã và test server, cảnh báo cũng làm gate đỏ | `npm --prefix server run lint` | Local · CI `ESLint / server` | [`c276bab`](https://github.com/LqHung06/GradStudio/commit/c276bab30b96c0dc991a3eb2e7f322984afa5bec) · CI [`6abf3a5`](https://github.com/LqHung06/GradStudio/commit/6abf3a50153ad9dbf06d5acbfdbe23b1708cce4b) | Local trước sửa lint, `no-unused-vars` tại `server/src/errors.mjs`, 1 lỗi, exit `1`. [Log local Phase 2.8 và 3.3](#log-local-formatter-và-eslint). [AI-LOG §95](https://github.com/LqHung06/GradStudio/blob/4b9c17fccb54fbf7affc432d190cae98bcfcbcef/AI-LOG.md#L2333-L2337) | [`a20f15f`](https://github.com/LqHung06/GradStudio/commit/a20f15f4b475d133ae8b994f91bf05c0a4dc4777) giữ chữ ký middleware và chuyển tiếp lỗi khi đã gửi header. | [#148 bước 6](https://github.com/LqHung06/GradStudio/actions/runs/50440520111/job/155635436215#step:6:1) |
| ESLint client | ESLint 10 và React Hooks · Kiểm JS/JSX, cấu hình và dependency của hook | `npm --prefix client run lint` | Local · CI `ESLint / client` | [`c276bab`](https://github.com/LqHung06/GradStudio/commit/c276bab30b96c0dc991a3eb2e7f322984afa5bec) · CI [`6abf3a5`](https://github.com/LqHung06/GradStudio/commit/6abf3a50153ad9dbf06d5acbfdbe23b1708cce4b) | Local trước sửa lint, `no-useless-assignment`, `preserve-caught-error` và 7 cảnh báo dependency của hook. Exit `1`. [Log local Phase 2.8 và 3.3](#log-local-formatter-và-eslint). [AI-LOG §95](https://github.com/LqHung06/GradStudio/blob/4b9c17fccb54fbf7affc432d190cae98bcfcbcef/AI-LOG.md#L2333-L2337) | [`a20f15f`](https://github.com/LqHung06/GradStudio/commit/a20f15f4b475d133ae8b994f91bf05c0a4dc4777) sửa hai lỗi và các dependency. | [#148 bước 6](https://github.com/LqHung06/GradStudio/actions/runs/50440520111/job/155635436278#step:6:1) |
| Express HTTP | Node test runner và PostgreSQL 17 · Kiểm request qua Express trên DB test riêng | `npm --prefix server test` | Local · CI `Express HTTP tests` | [`c7cc6ea`](https://github.com/LqHung06/GradStudio/commit/c7cc6ea44147f446e13086c08e9c6439a9d5c3e9) thêm script, [`3413322`](https://github.com/LqHung06/GradStudio/commit/3413322b31b17c80768bf5a2488fd2cfe596c576) thêm ca HTTP R1. CI [`6abf3a5`](https://github.com/LqHung06/GradStudio/commit/6abf3a50153ad9dbf06d5acbfdbe23b1708cce4b) | Local, ba ca đổi lịch tái hiện nhắc cũ vẫn gửi. Commit [`8e97ad5`](https://github.com/LqHung06/GradStudio/commit/8e97ad5ebba7f2e48f89c25023404f21fb1a3cf8) thêm `R9-reminder-reschedule.test.mjs`. [Review #55](https://github.com/LqHung06/GradStudio/pull/55#pullrequestreview-6216332231) ghi nhận lượt đỏ trên SHA này. [AI-LOG §71](https://github.com/LqHung06/GradStudio/blob/4b9c17fccb54fbf7affc432d190cae98bcfcbcef/AI-LOG.md#L1794-L1801) | [`a8367a6`](https://github.com/LqHung06/GradStudio/commit/a8367a69a71fbfa2270457ad4aed3f15b5f5512e) sửa `dispatch.mjs` và `service.mjs` để hủy nhắc cũ trước SMTP khi đổi lịch. [`1e707e3`](https://github.com/LqHung06/GradStudio/commit/1e707e31ea7bc306c3584a81724029b8b1dcd5d1) ghi nhật ký. Trên SHA này, cả ba ca qua ở lượt đối chứng local. [Review #55](https://github.com/LqHung06/GradStudio/pull/55#pullrequestreview-6216332231) | [#148 bước 6](https://github.com/LqHung06/GradStudio/actions/runs/50440520111/job/155635436077#step:6:1) · 43/43, gồm R9 và S2, 0 skip/todo. |
| Client production build | Vite · Build React thành `client/dist/` từ lockfile | `npm --prefix client run build` | Local · CI `Client production build` | [`88f023d`](https://github.com/LqHung06/GradStudio/commit/88f023d65c53e22f272978215fec931dd456907d) chốt `vite build`. CI PA3 [`18e8aeb`](https://github.com/LqHung06/GradStudio/commit/18e8aeb22adb511a3cb3aa7b1428f7fdeebc844f), job PA5 [`6abf3a5`](https://github.com/LqHung06/GradStudio/commit/6abf3a50153ad9dbf06d5acbfdbe23b1708cce4b) | Local tại `4b9c17f`. Build báo `Could not resolve "./p508-missing-module.jsx" from "src/main.jsx"`, exit `1`. [Đối chứng P5-08](#đối-chứng-local-p5-08) | Khôi phục bản sao tại `4b9c17f`, exit `0`. | [#148 bước 5](https://github.com/LqHung06/GradStudio/actions/runs/50440520111/job/155635436375#step:5:1) · Vite 7.3.7, 1,24 giây. |
| Contract hiện hành | Contract checker · Kiểm tĩnh cấu trúc ví dụ, JSON, alias và độ phủ | `node tools/contract-check.mjs --validate-only` | Local · CI job gộp bước 4 | [`2abb8f4`](https://github.com/LqHung06/GradStudio/commit/2abb8f44dace3e16c4d90876a7d826b61b44a233) thêm chế độ tĩnh. CI [`f7cee23`](https://github.com/LqHung06/GradStudio/commit/f7cee234ea4d35f9103081128f88a91ae2896cfe), giữ tại [`6abf3a5`](https://github.com/LqHung06/GradStudio/commit/6abf3a50153ad9dbf06d5acbfdbe23b1708cce4b) | Local tại `4b9c17f`. Ví dụ dịch vụ ở `02-catalog.md:26` có JSON sai. 154/155, exit `1`. [Đối chứng P5-08](#đối-chứng-local-p5-08) · [6 fixture PA4](https://github.com/LqHung06/GradStudio/blob/42a479d802576c82d17568132e5fbb8e527900df/AI-LOG.md#L1356-L1369) | Khôi phục bản sao tại `4b9c17f`, exit `0`. | [Actions #49, bước 5](https://github.com/LqHung06/GradStudio/actions/runs/47138000914/job/144365326556#step:5:1) 143/143 · [#148 bước 4](https://github.com/LqHung06/GradStudio/actions/runs/50440520111/job/155635436315#step:4:1) 155/155. |
| Repo hygiene | Git · Chặn dấu xung đột còn sót trong file theo pathspec workflow | [Khối Repo hygiene](#repo-hygiene) | Local · CI job gộp bước 5 | CI PA3 [`18e8aeb`](https://github.com/LqHung06/GradStudio/commit/18e8aeb22adb511a3cb3aa7b1428f7fdeebc844f). PA5 [`6abf3a5`](https://github.com/LqHung06/GradStudio/commit/6abf3a50153ad9dbf06d5acbfdbe23b1708cce4b) kiểm Git và chặn lỗi khi quét. | Local tại `4b9c17f`. Marker trong `FRONTEND.md:172` làm hiện `Found unresolved conflict markers`, exit `1`. [Đối chứng P5-08](#đối-chứng-local-p5-08) · [AI-LOG §97](https://github.com/LqHung06/GradStudio/blob/4b9c17fccb54fbf7affc432d190cae98bcfcbcef/AI-LOG.md#L2391-L2395) | Khôi phục bản sao tại `4b9c17f`, exit `0`. | [#148 bước 5](https://github.com/LqHung06/GradStudio/actions/runs/50440520111/job/155635436315#step:5:1) |
| PA3 · Cú pháp và seed JSON | Node `--check` và `JSON.parse` · Kiểm module mock/tools và seed JSON | [Khối cú pháp và seed](#cú-pháp-và-seed-json-pa3) | Local · CI job gộp bước 6 | CI PA3 [`18e8aeb`](https://github.com/LqHung06/GradStudio/commit/18e8aeb22adb511a3cb3aa7b1428f7fdeebc844f), giữ tại [`6abf3a5`](https://github.com/LqHung06/GradStudio/commit/6abf3a50153ad9dbf06d5acbfdbe23b1708cce4b) | Local tại `4b9c17f`. Dữ liệu sau JSON trong `mock/data/extras.json` gây `SyntaxError`, exit `1`. [Đối chứng P5-08](#đối-chứng-local-p5-08) | Khôi phục bản sao tại `4b9c17f`, exit `0`. | [#148 bước 6](https://github.com/LqHung06/GradStudio/actions/runs/50440520111/job/155635436315#step:6:1) · Parse đủ 14 JSON. |
| PA3 · HTTP với contract đã nộp | Node mock và contract checker · Kiểm status và trường response theo snapshot `2526dc5` | [Khối HTTP PA3](#http-pa3-với-contract-đã-nộp) | Local · CI job gộp bước 7 | [`5577bcd`](https://github.com/LqHung06/GradStudio/commit/5577bcdd8c3cc8bf139ccec7808d75cf6f276b70) thêm checker. CI PA3 [`18e8aeb`](https://github.com/LqHung06/GradStudio/commit/18e8aeb22adb511a3cb3aa7b1428f7fdeebc844f), ghim snapshot tại [`f7cee23`](https://github.com/LqHung06/GradStudio/commit/f7cee234ea4d35f9103081128f88a91ae2896cfe), giữ tại [`6abf3a5`](https://github.com/LqHung06/GradStudio/commit/6abf3a50153ad9dbf06d5acbfdbe23b1708cce4b) | Local tại `4b9c17f`. Response dịch vụ thiếu trường `services`, 111/112, exit `1`. [Đối chứng P5-08](#đối-chứng-local-p5-08) | Fixture khôi phục, exit `0`. Lỗi ghép nhầm contract của [Actions #48](https://github.com/LqHung06/GradStudio/actions/runs/47135936771/job/144357916448#step:5:1) được sửa tại [`2abb8f4`](https://github.com/LqHung06/GradStudio/commit/2abb8f44dace3e16c4d90876a7d826b61b44a233) và [`f7cee23`](https://github.com/LqHung06/GradStudio/commit/f7cee234ea4d35f9103081128f88a91ae2896cfe). | [Actions #49, bước 6](https://github.com/LqHung06/GradStudio/actions/runs/47138000914/job/144365326556#step:6:1) 112/112 · [#148 bước 7](https://github.com/LqHung06/GradStudio/actions/runs/50440520111/job/155635436315#step:7:1) 112/112. |
| PA3 · Hồi quy nghiệp vụ | Node test runner trên mock PA3 · Kiểm các bộ TV1, TV2 và TV3 | `node --test tools/tv1-rules.test.mjs tools/tv2-reminders-id.test.mjs tools/tv2-qa9.test.mjs tools/tv3-booking-rules.test.mjs` | Local · CI job gộp bước 8 | CI PA3 [`18e8aeb`](https://github.com/LqHung06/GradStudio/commit/18e8aeb22adb511a3cb3aa7b1428f7fdeebc844f), thêm bộ nhắc lịch tại [`7437699`](https://github.com/LqHung06/GradStudio/commit/7437699f8ecfee9790a7391ca8015fab5802a012) và QA9 tại [`64ff752`](https://github.com/LqHung06/GradStudio/commit/64ff75279cf8fb58130fab7f71494710baea6c2a). Giữ tại [`6abf3a5`](https://github.com/LqHung06/GradStudio/commit/6abf3a50153ad9dbf06d5acbfdbe23b1708cce4b). | Gate 3 ở [Actions #19](https://github.com/LqHung06/GradStudio/actions/runs/46009173401/job/140539956111) · [`700ebab`](https://github.com/LqHung06/GradStudio/commit/700ebabbb13ae8fa82d266968a5aa9c0db6980c4). Ca ID nhắc lịch nhận `400 VALIDATION` vì fixture thiếu `editorId`. 36/37, exit `1`. | [`c5dead9`](https://github.com/LqHung06/GradStudio/commit/c5dead9f9ec1369782460ed9157a89d1a9e7c6c1) thêm `editorId` vào fixture. | [Actions #20](https://github.com/LqHung06/GradStudio/actions/runs/46009477919/job/140541012677) 37/37 theo lệnh PA3 lúc đó · [#148 bước 8](https://github.com/LqHung06/GradStudio/actions/runs/50440520111/job/155635436315#step:8:1) 52/52. |

#### Các run đỏ và xanh qua từng mốc

- PA3, ngày 27/11. [Actions #19](https://github.com/LqHung06/GradStudio/actions/runs/46009173401/job/140539956111) dừng ở `Business rules regression tests`. Build và hygiene bị bỏ qua trong run đó. Trên [`c5dead9`](https://github.com/LqHung06/GradStudio/commit/c5dead9f9ec1369782460ed9157a89d1a9e7c6c1), [Actions #20](https://github.com/LqHung06/GradStudio/actions/runs/46009477919/job/140541012677) chạy cùng lệnh Gate 3 và đạt 37/37.
- PA4, ngày 03/12. [PR #45](https://github.com/LqHung06/GradStudio/pull/45) gửi contract PA4 đến mock PA3 ở Gate 2. [Actions #48](https://github.com/LqHung06/GradStudio/actions/runs/47135936771/job/144357916448#step:5:1) trên [`61c3a3a`](https://github.com/LqHung06/GradStudio/commit/61c3a3a89f5bb305bd9d65dc58926f4a79cb412c) báo 130/143 ví dụ, 13 FAIL, exit `1`. Ví dụ hội thoại còn `scheduled` khi contract yêu cầu `consulting`, và một yêu cầu tạo booking trả `201` thay vì `409`. [`2abb8f4`](https://github.com/LqHung06/GradStudio/commit/2abb8f44dace3e16c4d90876a7d826b61b44a233) sửa checker, [`f7cee23`](https://github.com/LqHung06/GradStudio/commit/f7cee234ea4d35f9103081128f88a91ae2896cfe) đổi workflow để kiểm tĩnh PA4 và chạy HTTP riêng với contract PA3 đã nộp. [`289443b`](https://github.com/LqHung06/GradStudio/commit/289443b06ad59c628fd051018bceef2d20d78f6c) sửa hướng dẫn, [`42a479d`](https://github.com/LqHung06/GradStudio/commit/42a479d802576c82d17568132e5fbb8e527900df) ghi nhật ký. [Actions #49, bước 5](https://github.com/LqHung06/GradStudio/actions/runs/47138000914/job/144365326556#step:5:1) và [Actions #49, bước 6](https://github.com/LqHung06/GradStudio/actions/runs/47138000914/job/144365326556#step:6:1) xác nhận hai bước mới đạt 143/143 và 112/112. Run #48 là lỗi của Gate 2 trước khi tách.
- PA5. [AI-LOG §95](https://github.com/LqHung06/GradStudio/blob/4b9c17fccb54fbf7affc432d190cae98bcfcbcef/AI-LOG.md#L2333-L2337) ghi bốn lượt format/lint local exit `1` trước sửa và exit `0` sau tích hợp. [Bàn giao P5-06](https://github.com/LqHung06/GradStudio/blob/56d4a2c3e9f266a55917ff571ca3dbf084e3406e/AI-LOG.md#L2366-L2378) giữ kết quả Windows mặc định 42/43 với S2 timeout, và 43/43 khi giới hạn concurrency còn 4. Run #148 chạy lệnh mặc định trên Linux và qua S2. Ca Windows ghi nhận khác biệt môi trường, còn lỗi nghiệp vụ R9 có bằng chứng local riêng tại [`8e97ad5`](https://github.com/LqHung06/GradStudio/commit/8e97ad5ebba7f2e48f89c25023404f21fb1a3cf8). [AI-LOG §97](https://github.com/LqHung06/GradStudio/blob/4b9c17fccb54fbf7affc432d190cae98bcfcbcef/AI-LOG.md#L2391-L2395)

[![Trang Actions của LqHung06/GradStudio hiển thị run PA3 #19 đỏ và PA4 #48 đỏ, #49 xanh](checks/ci-runs.png)](https://github.com/LqHung06/GradStudio/actions?query=actor%3Alecongminhnhut+created%3A2026-11-27..2026-12-03)

Ảnh chụp toàn trang Actions công khai ngày 19/12/2026. Bộ lọc là `actor:lecongminhnhut created:2026-11-27..2026-12-03`. Ảnh hiển thị tên repo `LqHung06/GradStudio`, ngày, trạng thái và số run. [Actions đã lọc](https://github.com/LqHung06/GradStudio/actions?query=actor%3Alecongminhnhut+created%3A2026-11-27..2026-12-03)

#### Đối chứng local P5-08

Các ca dưới đây chạy ở bản xuất riêng từ `4b9c17fccb54fbf7affc432d190cae98bcfcbcef`, Node `v22.24.0` trên Windows. Client cài bằng `npm --prefix client ci`. Các lệnh dùng đúng bước trong bảng. Fixture chỉ được đặt vào bản sao và được khôi phục sau mỗi ca. CI #148 cung cấp bằng chứng xanh phía runner.

| Bước chạy | Thay đổi trong bản sao | Lỗi thực tế | Sau khôi phục |
| --- | --- | --- | --- |
| Client production build | Import `./p508-missing-module.jsx` trong `client/src/main.jsx` | `Could not resolve "./p508-missing-module.jsx" from "src/main.jsx"`, exit `1` | Vite build exit `0` |
| Validate current API contract examples | Chèn `@` vào JSON response mẫu `GET /api/services` trong `02-catalog.md` | `FAIL 02-catalog.md:26`, 154/155 ví dụ hợp lệ, exit `1` | 155/155, exit `0` |
| Reject conflict markers | Thêm marker `<<<<<<< P5-08-fixture` vào `FRONTEND.md` | `FRONTEND.md:172` và `Found unresolved conflict markers`, exit `1` | Exit `0` |
| Legacy PA3 - syntax and seed JSON | Thêm nội dung sau JSON hợp lệ trong `mock/data/extras.json` | `SyntaxError: Unexpected non-whitespace character after JSON`, exit `1` | Parse đủ 14 JSON, exit `0` |
| Legacy PA3 - compatibility with the submitted contract | Đổi khóa response dịch vụ từ `services` thành `serviceList` trong route mock của bản sao | 111/112 ví dụ, 1 FAIL, exit `1` | 112/112, exit `0` |

Lịch sử `ci.yml` đã rà có ba run thất bại (#19, #48 và #50). Các lỗi fixture ở bảng đối chứng là lượt local của P5-08, cùng SHA nền và không có commit sửa riêng.

#### Log local formatter và ESLint

`PR78-Formatter-ESLint.zip` có `exit-codes.tsv`, stdout/stderr cho 20 lượt, trích đoạn lệnh Docker và `SHA256SUMS`. SHA-256 của ZIP là `ccf88c096aa3aef37937a226d25bec16d178f1c66ee9b76f03aaee4ede41ab1e`. Đã kiểm đủ 44 checksum nội bộ và đối chiếu lệnh, mã thoát của cả 20 dòng với hai `run-extract.log`. [Bộ log Hưng bàn giao](https://github.com/LqHung06/GradStudio/pull/78#issuecomment-7861645006)

- Phase 2.8 có 8 lượt trên bản sao từ [`e27926f`](https://github.com/LqHung06/GradStudio/commit/e27926f5fb183fd448b326c1acd461c0f6a65da0) đã áp cấu hình kiểm tra. Bốn lệnh formatter/ESLint ở bảng đều trả `1` trước khi áp sửa tương ứng và `0` trên bản tích hợp. Formatter báo 38 file server và 40 file client. ESLint báo 1 lỗi server, 2 lỗi và 7 cảnh báo client.
- Phase 3.3 có 12 lượt trên bản sao từ [`5a73cdf`](https://github.com/LqHung06/GradStudio/commit/5a73cdf45ae7e79441996f83c23bb8c09c512b2f). Bốn lệnh đều trả `0 → 1 → 0` khi tạo rồi xóa `ciProbe.mjs` ở server hoặc `ciProbe.js` ở client. Prettier báo lỗi định dạng, ESLint báo biến `unusedCiProbe` không dùng. [Lượt xanh riêng trên Actions #148](https://github.com/LqHung06/GradStudio/actions/runs/50440520111)

#### Nguồn đối chiếu R9

Kiệt xác nhận lượt local ngày 07/12 còn bản tóm tắt ở AI-LOG §71 và review PR #55. TAP stdout, lệnh cụ thể và mã thoát gốc của lượt đó không được lưu. Lượt P5-06 trên `154b711` đạt 43/43 với `--test-concurrency=4`, exit `0`. Actions #148 đạt 43/43, gồm R9, với lệnh mặc định. [Xác nhận của Kiệt](https://github.com/LqHung06/GradStudio/pull/78#issuecomment-7865434445) · [AI-LOG §71](https://github.com/LqHung06/GradStudio/blob/1e707e31ea7bc306c3584a81724029b8b1dcd5d1/AI-LOG.md#L1794-L1801) · [Review #55](https://github.com/LqHung06/GradStudio/pull/55#pullrequestreview-6216332231) · [P5-06 · AI-LOG §96](https://github.com/LqHung06/GradStudio/blob/56d4a2c3e9f266a55917ff571ca3dbf084e3406e/AI-LOG.md#L2366-L2378) · [Actions #148, bước 6](https://github.com/LqHung06/GradStudio/actions/runs/50440520111/job/155635436077#step:6:1)

### 3. How to run them

Dùng Bash trên Linux với Node.js 22 và PostgreSQL 17. Chạy từ gốc bản sao sạch có đầy đủ lịch sử Git để lấy snapshot PA3. CI #148 dùng Node 22.24.0.

#### Chạy bản nộp từ tag `final`

Từ gốc bản clone sạch hoặc bản giải nén có `.git`, chạy khối dưới để checkout tag `final`. Khối lệnh dừng trước khi cài theo lockfile nếu checkout lỗi hoặc HEAD khác commit của tag.

```bash
git switch --detach refs/tags/final && (
  set -e
  final_sha="$(git rev-parse --verify 'refs/tags/final^{commit}')"
  head_sha="$(git rev-parse --verify HEAD)"
  if [ "$head_sha" != "$final_sha" ]; then
    printf 'HEAD=%s khác final=%s. Dừng trước khi cài.\n' "$head_sha" "$final_sha" >&2
    exit 1
  fi
  printf 'HEAD=%s\n' "$head_sha"
  node --version
  npm --prefix server ci --ignore-scripts
  npm --prefix client ci
)
```

Sau khi cài, ngắt mạng ngoài trước khi chạy các gate. Khi đối chiếu CI, mở run của đúng SHA và xem từng bước trong job gộp. [Workflow](.github/workflows/ci.yml) · [GitHub Actions](https://github.com/LqHung06/GradStudio/actions)

#### Môi trường test và demo

Tạo hai DB rỗng trên một PostgreSQL 17 cục bộ dành riêng cho lượt kiểm. Dùng `gs_test` cho HTTP tests vì suite tạo và dọn schema. Dùng `gs_demo` cho seed, Express, preview và reminders. Test tự tạo cấu hình JWT và uploads riêng.

| Khi chạy | Biến trong `server/.env.example` |
| --- | --- |
| Express test | Truyền `DATABASE_URL` của `gs_test` cho riêng lệnh test. |
| Seed và demo | `DATABASE_URL` của `gs_demo`, `JWT_SECRET` tạm tạo cục bộ và `UPLOAD_DIR` riêng ngoài repo. Đặt `PORT=3001` cho Express, để `CORS_ORIGIN=` trống khi Vite proxy cùng origin. Để `APP_NOW=` trống để dùng giờ thật. |
| Smoke nhắc lịch | Đặt `SMTP_HOST` và `SMTP_PORT` vào Mailpit nội bộ trước khi chạy reminders. Để `SMTP_USER`, `SMTP_PASS` trống với Mailpit mặc định và đặt `MAIL_FROM` theo mẫu. Chỉ đặt `APP_NOW` theo từng lệnh khi kiểm mốc nhắc. |
| VNPAY Sandbox | Dùng `PAYMENT_PROVIDER=vnpay`, `PAYMENT_TTL_MINUTES=15` và cấu hình `VNP_TMN_CODE`, `VNP_HASH_SECRET`, `VNP_PAY_URL`, `VNP_RETURN_URL` do Kiệt bàn giao riêng khi cần kiểm Sandbox thật. Giữ `APP_NOW=` trống. |

Điền cấu hình cục bộ theo mẫu trên SHA đã chọn và giữ giá trị kết nối, khóa bên ngoài Git. [Env mẫu trên SHA nền](https://github.com/LqHung06/GradStudio/blob/73fe61c7ff190b772c9b57969b7ca5dd91c21524/server/.env.example) · [Tách DB test/demo](docs/pa5-clean-environment.md#5-database-isolation)

#### Xác nhận DB trước test và seed

Nạp hàm sau vào terminal Bash ở gốc repo sau khi cài server theo lockfile. Hàm kết nối bằng chính DSN sẽ truyền cho npm và kiểm tra tên DB do PostgreSQL trả về. Hai khối chạy bên dưới dừng khi DSN rỗng, tên DB sai hoặc truy vấn xác nhận thất bại. DSN được nhập ẩn và lỗi kết nối chỉ hiện thông báo chung.

```bash
verify_pa5_db() {
  local expected="$1" dsn="$2"

  if [[ -z "$dsn" ]]; then
    printf 'Thiếu DSN cục bộ cho %s.\n' "$expected" >&2
    return 1
  fi

  if ! DATABASE_URL="$dsn" node --input-type=module - "$expected" >/dev/null 2>&1 <<'NODE'
import { createRequire } from 'node:module';

const { Client } = createRequire(new URL('./server/package.json', import.meta.url))('pg');
const client = new Client({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 3000,
  query_timeout: 3000
});

try {
  await client.connect();
  const { rows } = await client.query('SELECT current_database() AS name');
  if (rows[0]?.name !== process.argv[2]) process.exitCode = 1;
} finally {
  await client.end();
}
NODE
  then
    printf 'Không xác minh được đích PostgreSQL là %s. Dừng trước khi chạy npm.\n' "$expected" >&2
    return 1
  fi
}
```

#### Chạy 11 gate

Chạy từng lệnh từ gốc repo và dừng ở gate trả mã khác 0 để ghi lỗi của bước đó.

```bash
npm --prefix server run format:check
npm --prefix client run format:check
npm --prefix server run lint
npm --prefix client run lint
```

Chạy test trong cùng terminal đã nạp `verify_pa5_db`.

```bash
(
  read -r -s -p 'Nhập DSN cục bộ của gs_test: ' P5_TEST_DSN || exit 1
  printf '\n'
  verify_pa5_db gs_test "$P5_TEST_DSN" || exit 1
  DATABASE_URL="$P5_TEST_DSN" npm --prefix server test
)
```

```bash
npm --prefix client run build
node tools/contract-check.mjs --validate-only
```

Chạy tiếp [Repo hygiene](#repo-hygiene), [Cú pháp và seed JSON PA3](#cú-pháp-và-seed-json-pa3) và [HTTP PA3 với contract đã nộp](#http-pa3-với-contract-đã-nộp). Giữ cổng `3001` trống cho mock trong lượt HTTP PA3. Chạy hồi quy nghiệp vụ PA3 từ gốc repo sau khi khối HTTP đã thoát và dọn tiến trình mock.

```bash
node --test tools/tv1-rules.test.mjs tools/tv2-reminders-id.test.mjs tools/tv2-qa9.test.mjs tools/tv3-booking-rules.test.mjs
```

#### Smoke trên DB demo

Sau các gate, chạy khối sau trong terminal đã nạp `verify_pa5_db`. Nhập DSN của `gs_demo`, so số dòng và ID sau hai lượt theo [hướng dẫn seed](docs/pa5-clean-environment.md#8-seed-database-và-idempotency-nhóm-smoke--integration), rồi giữ Express chạy trên `3001`.

```bash
(
  read -r -s -p 'Nhập DSN cục bộ của gs_demo: ' P5_DEMO_DSN || exit 1
  printf '\n'
  verify_pa5_db gs_demo "$P5_DEMO_DSN" || exit 1

  JWT_SECRET="$(node -e 'process.stdout.write(require("node:crypto").randomBytes(32).toString("hex"))')" || exit 1
  UPLOAD_DIR="$(mktemp -d)" || exit 1
  export JWT_SECRET UPLOAD_DIR
  export DATABASE_URL="$P5_DEMO_DSN" PORT=3001 APP_NOW= CORS_ORIGIN=
  npm --prefix server run seed || exit 1
  npm --prefix server run seed || exit 1
  npm --prefix server start
)
```

Trong terminal khác ở gốc cùng bản sao, mở build bằng `npm --prefix client run preview -- --port 4173 --strictPort --host 127.0.0.1`. Kiểm trang `http://127.0.0.1:4173/` tải được và `http://127.0.0.1:4173/api/services` trả HTTP 200 với JSON qua proxy. Nếu kiểm nhắc lịch, dùng DB demo và Mailpit nội bộ cho `npm --prefix server run reminders`. [Hướng dẫn smoke và Mailpit](docs/pa5-clean-environment.md#10-vite-preview-và-api-proxy-nhóm-smoke--integration)

#### Quick Start bằng Docker

Lấy script Phần A và B từ tài liệu ở SHA đã chọn. Chuẩn bị Docker, mạng nội bộ cho DB test/demo và mạng tải gói tạm mà Phần A tháo sau khi cài. Với bản nộp, xác nhận HEAD khớp tag `final` theo phần đầu mục này trước khi chạy Phần A. Lưu Phần A thành `/tmp/gs-clean-run.sh` và chạy từ gốc bản sao Git đã kiểm SHA.

```bash
TARGET_SHA="$(git rev-parse HEAD)" bash /tmp/gs-clean-run.sh
```

So dòng `TARGET_SHA=` được in với SHA đầy đủ đã chốt. Nếu bỏ biến, script chọn `aa92db2`, mốc trước khi có format/lint. Dùng `SESSION_WORK_ROOT` của đúng phiên khi chạy Phần B.

P5-04 chạy từng bước trên `aa92db2`. PR #81 cập nhật cách lấy `TARGET_SHA` từ checkout và đã vào `main` tại `6695b4d`. Lượt A1 trên `6101e69` đạt có điều kiện khi chỉ định subnet trống, dùng proxy tải gói và phép kiểm riêng. Quick Start nguyên văn chưa có lượt chạy thành công từ đầu đến cuối. Đoạn thay subnet mới được rà tĩnh. Chạy các gate cần lịch sử Git trong bản clone vì bản export của Quick Start chỉ chứa source. [PR #81](https://github.com/LqHung06/GradStudio/pull/81) · [Kết quả và giới hạn A1](https://github.com/LqHung06/GradStudio/blob/6695b4d1b698526e0ab38b733188272fa0b6b8ac/docs/pa5-clean-environment.md#15-verification-results-limitations-và-handover)

#### Các bước nhiều dòng trong workflow

Lưu mỗi khối thành script riêng rồi chạy từ gốc repo bằng `bash -e -o pipefail <script>` như GitHub Actions. Chạy khối HTTP trong tiến trình Bash riêng để `trap` dọn đúng mock và thư mục snapshot khi thoát.

##### Repo hygiene

```bash
# A broken Git executable can also return the no-match status (1).
git rev-parse --verify HEAD > /dev/null
if git grep -nE '^(<<<<<<<|=======$|>>>>>>>)' -- client server docs mock tools '*.md' '*.yml' '*.yaml'; then
  echo "Found unresolved conflict markers" >&2
  exit 1
else
  rc=$?
  if [ "$rc" -ne 1 ]; then exit "$rc"; fi
fi
```

##### Cú pháp và seed JSON PA3

```bash
for f in mock/server.mjs mock/lib/*.mjs mock/routes/*.mjs tools/*.mjs; do
  node --check "$f"
done
node -e '
  const fs = require("node:fs");
  const files = fs.readdirSync("mock/data").filter(f => f.endsWith(".json")).sort();
  for (const f of files) JSON.parse(fs.readFileSync("mock/data/" + f, "utf8"));
  console.log("Parsed", files.length, "seed JSON files");
'
```

##### HTTP PA3 với contract đã nộp

```bash
export PA3_CONTRACT_REF=2526dc5c8893594005294b56ff9b0cdccad6d678
contract_dir="$(mktemp -d)"
git archive "$PA3_CONTRACT_REF" docs/api FRONTEND.md | tar -x -C "$contract_dir"
PORT=3001 MOCK_MODE=normal node mock/server.mjs &
mock_pid=$!
trap 'kill "$mock_pid" 2>/dev/null || true; rm -rf -- "$contract_dir"' EXIT
node -e '
  (async () => {
    for (let i = 0; i < 30; i++) {
      const res = await fetch("http://127.0.0.1:3001/api/services", {
        signal: AbortSignal.timeout(1000)
      }).catch(() => null);
      if (res?.ok) return;
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    throw new Error("PA3 mock did not become ready");
  })();
'
node tools/contract-check.mjs --base http://127.0.0.1:3001 --repo "$contract_dir"
```

#### Tái lập lượt diễn tập P5-13

Khi cần tái lập diễn tập, dùng bản clone riêng. Phiếu A3 ghi SHA `6695b4d`. Đặt `P5_REVIEW_SHA` thành SHA đầy đủ của lượt cần kiểm. P5-12 đã đối chiếu các lệnh tại `73fe61c`. [Phiếu A3](https://github.com/LqHung06/GradStudio/blob/b83ebfaf0ffb4c8a0bbd2bda8aede44e3b7e8aed/AI-LOG.md#p5-13-tv2-102) · [Workflow lúc rà P5-12](https://github.com/LqHung06/GradStudio/blob/73fe61c7ff190b772c9b57969b7ca5dd91c21524/.github/workflows/ci.yml)

```bash
P5_REVIEW_SHA=6695b4d1b698526e0ab38b733188272fa0b6b8ac
git clone https://github.com/LqHung06/GradStudio.git GradStudio-p5-13 &&
  cd GradStudio-p5-13 &&
  git switch --detach "$P5_REVIEW_SHA" &&
  actual_sha="$(git rev-parse --verify HEAD)" &&
  printf 'HEAD=%s\n' "$actual_sha" &&
  test "$actual_sha" = "$P5_REVIEW_SHA" &&
  node --version &&
  npm --prefix server ci --ignore-scripts &&
  npm --prefix client ci
```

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
| 2026-12-03 | PA4 · Setup backend | Lê Quốc Hưng | [c7cc6ea44147f446e13086c08e9c6439a9d5c3e9](https://github.com/LqHung06/GradStudio/commit/c7cc6ea44147f446e13086c08e9c6439a9d5c3e9) | Chuyển rules từ mock PA3 sang Node 22, Express, PostgreSQL 17 và JWT. Thêm sở hữu module server, contract → commit test HTTP đỏ R1–R9/S1–S5 → code xanh, kiểm diff test và lệnh install/seed/start/test/reminders. Thêm quy tắc bảo vệ secret, CORS, SQL, upload và thanh toán Sandbox. Ghi các quyết định 03/12 về giữ chỗ sau cọc xác minh, makeup, đề xuất mất hiệu lực, khóa khoản 70% và đối soát tiền nhận sau hạn. Mock trở thành tài liệu tham chiếu. Bản viết lại bỏ ví dụ payload `decision` của PA3 (`6b5b394`) và lệnh chạy bộ test mock ở bước 8 (`879f2b6`, `b86ad77`). | Yêu cầu setup PA4 của Hưng đặt stack và quy trình kiểm theo rubric. Nhật ký ghi rõ rewrite rules và việc dựng khung server ở commit này. [brief §50](https://github.com/LqHung06/GradStudio/blob/aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d/brief.md#L132-L175) · [AI-LOG §50](https://github.com/LqHung06/GradStudio/blob/aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d/AI-LOG.md#L1393-L1414) |
| 2026-12-19 | PA5 · P5-11 | Lê Quốc Hưng | [60ab324b16dc4131768fc2740d58ca144e8855b2](https://github.com/LqHung06/GradStudio/commit/60ab324b16dc4131768fc2740d58ca144e8855b2) | Rút gọn rules theo phân công ba thành viên. Đưa lệnh cài, format, lint, HTTP test và build vào nhóm chạy từ gốc với Node 22/PostgreSQL 17. Tách DB và thư mục upload của test/demo, chỉ chạy reminders với Mailpit và giữ LF theo `.gitattributes`. Giữ contract trước test đỏ, quyền duyệt và quy tắc sản phẩm. | Hưng đồng bộ rules với các gate đã tích hợp ở P5-07 và đưa cách tách môi trường của P5-04 vào lệnh hằng ngày. Lỗi Prettier khi checkout CRLF là căn cứ cho quy tắc LF. [AI-LOG §98](https://github.com/LqHung06/GradStudio/blob/ea94e9f01c632fc10185789950310e6be06cc51f/AI-LOG.md#p5-11-tv1-98) · [Workflow P5-07](https://github.com/LqHung06/GradStudio/commit/6abf3a50153ad9dbf06d5acbfdbe23b1708cce4b) · [Sửa checkout LF](https://github.com/LqHung06/GradStudio/commit/7354dfd5886f84dba900d3ce5c97d41353e383b1) · [§95 · 118 tệp bị CRLF khi checkout](https://github.com/LqHung06/GradStudio/blob/d9eda90dca8fca507e860338b4a534565a3b6572/AI-LOG.md#L2345-L2353) |
| 2026-12-20 | PA5 · Review P5-11 | Lê Quốc Hưng | [389fe7f69fb4dc1817402c22ebc35c25c3e22ac7](https://github.com/LqHung06/GradStudio/commit/389fe7f69fb4dc1817402c22ebc35c25c3e22ac7) | Yêu cầu đặt `TARGET_SHA` và so SHA in ra vì fallback cũ thiếu format/lint. Làm rõ yêu cầu có cấu trúc đổi ngày/giờ/gói mới làm đề xuất đang chờ hoặc đã đồng ý mất hiệu lực, chat thường giữ đề xuất, makeup đổi người/giờ cần đề xuất mới. Giữ `shoot` và `makeup` ở `done` khi lượt 70% còn hạn, sau trả đủ hoặc khi hoàn tất. Chỉ mở edit sau trả đủ và có lựa chọn đã lưu, khóa lại khi giao link hoặc hoàn tất. | Nhựt rà PR #79, chỉ ra Quick Start có thể chọn SHA cũ và yêu cầu ghi đúng điều kiện thay đề xuất, mở/khóa job và lựa chọn ảnh. [Review PR #79](https://github.com/LqHung06/GradStudio/pull/79#pullrequestreview-6425164153) · [§98 · chọn SHA có đủ script](https://github.com/LqHung06/GradStudio/blob/d9eda90dca8fca507e860338b4a534565a3b6572/AI-LOG.md#L2435-L2443) |

P5-03 đối chiếu trên `aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d` và ghi 12 lần đổi nội dung. Rà lại đến nền P5-12 `73fe61c7ff190b772c9b57969b7ca5dd91c21524` có 14 lần đổi, từ `384b437` đến `389fe7f`. Lệnh `--follow` cho 13 commit thường, còn `--full-history -c` bổ sung merge `d0ff80a`. Hai commit cha của merge có cùng blob `a107481` và blob sau merge là `ec79cc5`. Với kết quả `--name-only`, đếm các commit có dòng `AGENTS.md` rồi mở diff để xác nhận. [P5-03](https://github.com/LqHung06/GradStudio/pull/72) · [Merge P5-11](https://github.com/LqHung06/GradStudio/commit/6d0e7dee76ea7a15aec301be1a137862851dc0c3)

```sh
git log --follow --format="%H | %as | %an | %s" "73fe61c7ff190b772c9b57969b7ca5dd91c21524" -- AGENTS.md
git log --follow -p "73fe61c7ff190b772c9b57969b7ca5dd91c21524" -- AGENTS.md
git log --full-history -c --name-only --format="%H | %as | %an | %s" "73fe61c7ff190b772c9b57969b7ca5dd91c21524" -- AGENTS.md
git show --cc "d0ff80a73575b4a03def1fac17a729ef42750376" -- AGENTS.md
```

Hai ví dụ lịch sử của PA3 trước khi chuyển sang Express ở `c7cc6ea`. Hai quy tắc hiện hành về LF và `TARGET_SHA` nằm ở hai dòng cuối bảng.

- Payload proposal. AI-LOG §16 ghi bản sửa ở dòng 650 và ghi SHA ở dòng 664. [Diff `AGENTS.md` 6b5b394](https://github.com/LqHung06/GradStudio/commit/6b5b39461ed8bc39aa8fc6bd60bfe559d421ab6d#diff-a54ff182c7e8acf56acfd6e4b9c3ff41e2c41a31c9b211b2deb9df75d9a478f9) · [AI-LOG §16](https://github.com/LqHung06/GradStudio/blob/aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d/AI-LOG.md#L640-L664)
- Hồi quy ID nhắc lịch. AI-LOG §29 mô tả lỗi và ca kiểm, §30 ghi đồng bộ lệnh và kết quả 31/31 trên máy cá nhân. Workflow có cùng thay đổi ở Gate 3. [Diff `AGENTS.md` 879f2b6](https://github.com/LqHung06/GradStudio/commit/879f2b6399c59ea5bd98c32f1610fa370f2b7e09#diff-a54ff182c7e8acf56acfd6e4b9c3ff41e2c41a31c9b211b2deb9df75d9a478f9) · [AI-LOG §29](https://github.com/LqHung06/GradStudio/blob/aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d/AI-LOG.md#L910-L923) · [AI-LOG §30](https://github.com/LqHung06/GradStudio/blob/aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d/AI-LOG.md#L930-L943) · [Diff CI 7437699](https://github.com/LqHung06/GradStudio/commit/7437699f8ecfee9790a7391ca8015fab5802a012)

Đối chiếu sau review của Kiệt.

- `384b437`. Kiệt đã rà `brief.md` và `AI-LOG.md` trong gói nộp PA2. Vẫn thiếu prompt hoặc quyết định gốc cho lần tạo rules. [Review của Kiệt](https://github.com/LqHung06/GradStudio/pull/72#pullrequestreview-6391125464)
- `6b5b394` và `9c14d5b`. Hai commit cùng sửa từ bản `AGENTS.md` có blob `60896ea` trên hai nhánh. Giữ cả hai dòng theo lịch sử Git.
- `c7cc6ea`. Dùng brief và AI-LOG §50 cho lý do chuyển nền. Hai lần sửa P5-11 của Hưng nằm ở cuối bảng, theo diff và review của PR #79.

<a id="p5-09-tv3"></a>

### 5. Self-review

#### PA3 · 24–25/11/2026 · Trùng ID nhắc lịch sau khi hủy booking

Antigravity viết helper `mock/lib/reminders.mjs` dùng `db.reminders.length + 1` để cấp ID khi tạo hoặc đổi lịch. Lượt kiểm tích hợp R04/R05 của TV3 ngày 24/11 tạo hai nhắc chờ `rm-3` và `rm-4` khi đổi lịch hai booking. Hủy booking đầu xóa `rm-3`. Nhắc mới cho booking thứ ba lại nhận `rm-4` vì độ dài mảng đã giảm. [Diff helper ban đầu](https://github.com/LqHung06/GradStudio/commit/19ff1ae001bf9f0e69b54568c3fe85ef4ba56bfb) · [AI-LOG §19](https://github.com/LqHung06/GradStudio/blob/2526dc5c8893594005294b56ff9b0cdccad6d678/AI-LOG.md#L695-L701) · [Ca phát hiện trong AI-LOG §26](https://github.com/LqHung06/GradStudio/blob/2526dc5c8893594005294b56ff9b0cdccad6d678/AI-LOG.md#L844-L851)

Kiệt sửa cách cấp ID thành hậu tố số lớn nhất hiện có cộng 1 ở [`84a9c34`](https://github.com/LqHung06/GradStudio/commit/84a9c34ac3e486508d5df3a9c8431a5a485cce33). Commit [`4c3fa2e`](https://github.com/LqHung06/GradStudio/commit/4c3fa2e5127e5225557a9b90c0f41e68a61e0692) thêm năm ca `node:test`, gồm ca HTTP hủy làm mất `rm-2` rồi đổi lịch để kiểm nhắc mới nhận `rm-4` trong khi `rm-3` vẫn tồn tại. Hưng đưa bộ test vào Gate 3 ở [`7437699`](https://github.com/LqHung06/GradStudio/commit/7437699f8ecfee9790a7391ca8015fab5802a012) và thêm vào bước hồi quy chung trong `AGENTS.md` ở [`879f2b6`](https://github.com/LqHung06/GradStudio/commit/879f2b6399c59ea5bd98c32f1610fa370f2b7e09). Lượt Gate 3 cục bộ sau khi đồng bộ đạt 31/31. [AI-LOG §29](https://github.com/LqHung06/GradStudio/blob/2526dc5c8893594005294b56ff9b0cdccad6d678/AI-LOG.md#L910-L923) · [AI-LOG §30](https://github.com/LqHung06/GradStudio/blob/2526dc5c8893594005294b56ff9b0cdccad6d678/AI-LOG.md#L930-L943) · [Dòng hồi quy ID nhắc lịch trong Rules file timeline](https://github.com/LqHung06/GradStudio/blob/6101e6917d01bf10dfdb7b31ef4f465ae765b6b8/HARNESS.md#L211)

#### PA4 · 03/12/2026 · Gate 2 chạy contract PA4 trên mock PA3

Codex cập nhật các ví dụ contract PA4 trên [PR #45](https://github.com/LqHung06/GradStudio/pull/45) và để nguyên Gate 2 của PA3. Bước này lấy `docs/api/` từ checkout để chạy qua HTTP với mock PA3. Trên head [`61c3a3a`](https://github.com/LqHung06/GradStudio/commit/61c3a3a89f5bb305bd9d65dc58926f4a79cb412c), Actions #48 đạt 130/143 ví dụ, báo 13 FAIL và thoát với mã `1`. Ca `03-conversations.md:1005` gọi `POST /api/bookings` theo đề xuất cũ sau khi khách đổi giờ. Mock vẫn tạo booking và trả `201`, trong khi ví dụ PA4 yêu cầu `409`. [AI-LOG §47](https://github.com/LqHung06/GradStudio/blob/61c3a3a89f5bb305bd9d65dc58926f4a79cb412c/AI-LOG.md#L1339-L1353) · [Actions #48, bước 5](https://github.com/LqHung06/GradStudio/actions/runs/47135936771/job/144357916448#step:5:1)

Commit [`2abb8f4`](https://github.com/LqHung06/GradStudio/commit/2abb8f44dace3e16c4d90876a7d826b61b44a233) thêm `--validate-only`. Commit [`f7cee23`](https://github.com/LqHung06/GradStudio/commit/f7cee234ea4d35f9103081128f88a91ae2896cfe) tách kiểm tĩnh contract PA4 và hồi quy HTTP mock theo contract PA3 đã nộp tại `2526dc5`. Commit [`289443b`](https://github.com/LqHung06/GradStudio/commit/289443b06ad59c628fd051018bceef2d20d78f6c) cập nhật lệnh chạy trong `HARNESS.md`. Lỗi nằm ở cách CI chọn dữ liệu. Workflow tự kiểm tĩnh contract PA4 trong checkout và dùng `PA3_CONTRACT_REF` để lấy đúng bộ ví dụ PA3 cho lượt HTTP qua `--repo`. Vì CI tự chọn đúng phiên bản nên không cần thêm hướng dẫn chọn thủ công. `AGENTS.md` giữ nguyên từ `61c3a3a` đến `42a479d`. Actions #49 tại [`42a479d`](https://github.com/LqHung06/GradStudio/commit/42a479d802576c82d17568132e5fbb8e527900df) đạt 143/143 ví dụ tĩnh và 112/112 ví dụ HTTP. [AI-LOG §48](https://github.com/LqHung06/GradStudio/blob/42a479d802576c82d17568132e5fbb8e527900df/AI-LOG.md#L1356-L1369) · [Đối chiếu lại ở §49](https://github.com/LqHung06/GradStudio/blob/6101e6917d01bf10dfdb7b31ef4f465ae765b6b8/AI-LOG.md#L1372-L1385) · [Actions #49, kiểm tĩnh](https://github.com/LqHung06/GradStudio/actions/runs/47138000914/job/144365326556#step:5:1) · [Actions #49, HTTP PA3](https://github.com/LqHung06/GradStudio/actions/runs/47138000914/job/144365326556#step:6:1)

#### PA4 · 07/12/2026 · Thư nhắc giờ cũ vẫn gửi sau khi đổi lịch

Bản vá đầu do Antigravity làm ở [`110b175`](https://github.com/LqHung06/GradStudio/commit/110b1752a63e82eaff61b1c73c64c566a3eb5e09) chỉ loại claim mồ côi trước SMTP khi worker thấy nhắc mới ở `queued` hoặc `sent`. Nhựt kiểm PR #55 và thấy thư 24/10 vẫn gửi khi lịch đã đổi sang 26/10 nhưng nhắc mới ở `failed`. Worker cũng có thể gửi lịch cũ nếu đổi lịch diễn ra sau bước đọc `has_newer_queued` lúc phục hồi claim hoặc trong lúc tra người nhận. [AI-LOG §70](https://github.com/LqHung06/GradStudio/blob/b9792c560ca06eed200c448620c20052370e4a17/AI-LOG.md#L1778-L1792) · [Review ca nhắc mới thất bại](https://github.com/LqHung06/GradStudio/pull/55#discussion_r4821113875) · [Review ca đổi lịch lúc phục hồi claim](https://github.com/LqHung06/GradStudio/pull/55#discussion_r4821113880)

Test R9 ở [`8e97ad5`](https://github.com/LqHung06/GradStudio/commit/8e97ad5ebba7f2e48f89c25023404f21fb1a3cf8) gồm một `test()` cha và ba ca con (`t.test()`). Lượt kiểm local dùng PostgreSQL 17.12 và transport kiểm thử để đối chiếu nội dung thư gửi. AI-LOG §71 ghi nền tái hiện `b9792c5` với test mới. Nhựt ghi nhận cả ba ca con đỏ trên `8e97ad5` và xanh trên [`1e707e3`](https://github.com/LqHung06/GradStudio/commit/1e707e31ea7bc306c3584a81724029b8b1dcd5d1), commit ghi nhật ký sau bản sửa. Lượt ngày 07/12 chỉ còn tóm tắt. TAP stdout, lệnh chạy và mã thoát gốc không được lưu. [AI-LOG §71](https://github.com/LqHung06/GradStudio/blob/1e707e31ea7bc306c3584a81724029b8b1dcd5d1/AI-LOG.md#L1794-L1801) · [review của Nhựt trên PR #55](https://github.com/LqHung06/GradStudio/pull/55#pullrequestreview-6216332231) · [Nguồn đối chiếu R9](https://github.com/LqHung06/GradStudio/blob/6101e6917d01bf10dfdb7b31ef4f465ae765b6b8/HARNESS.md#L139-L141)

Commit [`a8367a6`](https://github.com/LqHung06/GradStudio/commit/a8367a69a71fbfa2270457ad4aed3f15b5f5512e) khóa các dòng nhắc chờ trong giao dịch đổi lịch và hủy nhắc cũ còn ở `claim:pending` trước khi lưu nhắc mới. Dòng đã vào SMTP được giữ trong lịch sử. Quy tắc có sẵn yêu cầu commit test đỏ trước bản sửa. Ba ca mới cố định thời điểm đổi lịch so với worker và kiểm nội dung thư. Vì bộ test Express chạy lại cả ba ca, nhóm có thể giữ quy tắc này mà không cần thêm bước kiểm thủ công. P5-06 đạt 43/43 khi giới hạn concurrency còn 4. Actions #148 sau đó chạy lệnh mặc định và đạt 43/43, gồm ba ca con của R9. [Quy trình test đỏ trong AGENTS.md](https://github.com/LqHung06/GradStudio/blob/1e707e31ea7bc306c3584a81724029b8b1dcd5d1/AGENTS.md#L46-L51) · [Hồi quy P5-06](https://github.com/LqHung06/GradStudio/blob/56d4a2c3e9f266a55917ff571ca3dbf084e3406e/AI-LOG.md#L2366-L2377) · [Actions #148, bước Express](https://github.com/LqHung06/GradStudio/actions/runs/50440520111/job/155635436077#step:6:1)

<a id="r9-recheck"></a>

**Đối chứng riêng của TV1 ngày 26/12/2026.** Với mỗi SHA, TV1 dùng Codex cài từ gốc bằng `npm --prefix server ci --ignore-scripts --no-audit --no-fund --fetch-retries=1 --fetch-timeout=25000`, xác nhận `DATABASE_URL` trỏ đúng DB thử trống, rồi chạy trong `server/` lệnh `node --test test/R9-reminder-reschedule.test.mjs`. TV1 dùng Node 22.23.5, PostgreSQL 17.12 và ba DB tạm độc lập cho mỗi SHA. Bước cài gói có mạng. Sau khi cài, mỗi lượt test chỉ có mạng loopback. Lệnh này tái hiện riêng sự cố, ngoài 11 gate ở mục 3.

| SHA | Kết quả của từng lượt trong ba lượt | Điều kiểm được |
| --- | --- | --- |
| `8e97ad5` | 3/3 ca con lỗi, mã thoát 1 | Khi nhắc thay thế gửi lỗi, transport vẫn nhận thư 24/10. Khi đổi lịch lúc phục hồi claim hoặc tra người nhận, transport nhận thêm thư cũ bên cạnh thư 26/10. |
| `a8367a6` | 3/3 ca con đạt, mã thoát 0 | Cùng tệp test với bản đỏ. Ca đầu không gửi thư, hai ca còn lại chỉ gửi lịch mới. |
| `d9eda90` | 3/3 ca con đạt, mã thoát 0 | Hành vi giữ nguyên sau khi định dạng test ở `f4f4992`. |

TAP đếm thêm một test cha. Test đổi lịch qua hàm dịch vụ trong giao dịch, dùng transport giả để thu tiêu đề và đọc lại qua `GET /api/reminders`. Phép thử này không bao phủ endpoint đổi lịch hay gửi qua SMTP thật. TV1 lưu chín bản TAP ở hồ sơ riêng. Lượt 26/12 dùng thời gian chờ mặc định, tách biệt với lượt chạy cả bộ TV2 ở §71 có ba timeout, sau đó dùng preload 60 giây. Lệnh, TAP và mã thoát gốc ngày 07/12 vẫn thiếu.

### 6. Human gates

Bảng dùng nguồn P5-10 đã vào `main` tại `73fe61c`. Mục 99 ghi HG-1 đến HG-7 và mục 100 ghi các việc Kiệt tự làm. [Bàn giao P5-10](https://github.com/LqHung06/GradStudio/blob/73fe61c7ff190b772c9b57969b7ca5dd91c21524/AI-LOG.md#p5-10-tv2-99)

| Quyết định | Bằng chứng ban đầu | Ai xác nhận và khi nào | Đối chiếu khi phát hành v3 |
| --- | --- | --- | --- |
| HG-1 · Xác nhận đích DB và thư mục upload | Hưng chốt tách `gs_test`, `gs_demo` và uploads trong P5-04. Kiệt kiểm HTTP trên DB thử riêng ở P5-06. [AI-LOG §94](https://github.com/LqHung06/GradStudio/blob/ab191126a98549365fcc433637293632558675aa/AI-LOG.md#L2269-L2286) · [§96](https://github.com/LqHung06/GradStudio/blob/ab191126a98549365fcc433637293632558675aa/AI-LOG.md#L2356-L2378) | Người chạy xác nhận đúng DB và đường dẫn của phiên trước khi tạo/xóa, chạy test hoặc seed. | Kiệt kiểm DB trong diễn tập. Với v3, Hưng giao Codex chạy HTTP trên `gs_test` và seed trên `gs_demo`. Nhựt kiểm phần DB qua log vì máy thiếu PostgreSQL 17. |
| HG-2 · Duyệt diff, merge, chốt tag và nộp bài | Kiệt approve và merge #72, #80 của Nhựt. Kiệt góp ý #78, Hưng merge. [PR #72](https://github.com/LqHung06/GradStudio/pull/72) · [PR #78](https://github.com/LqHung06/GradStudio/pull/78#issuecomment-7865434445) · [PR #80](https://github.com/LqHung06/GradStudio/pull/80) | Review chéo Hưng → Kiệt → Nhựt → Hưng trước khi merge. Hưng giữ quyền quyết định cho phép merge vào `main`. [AI-LOG §100](https://github.com/LqHung06/GradStudio/blob/73fe61c7ff190b772c9b57969b7ca5dd91c21524/AI-LOG.md#p5-10-tv2-100-human-only) | Hưng quyết định cho phép merge. Codex thao tác theo từng lần được duyệt. Xem [AI-LOG §104](https://github.com/LqHung06/GradStudio/blob/d9eda90dca8fca507e860338b4a534565a3b6572/AI-LOG.md#L2856-L2859) và phần đối chiếu bên dưới. |
| HG-3 · Giữ và bàn giao cấu hình riêng | Kiệt tự giữ `marking.env` ngoài repo và bàn giao riêng cho Hưng và Nhựt trong PA4 để khóa Sandbox không lọt vào prompt, log hoặc Git. [AI-LOG §100 · Tool: none](https://github.com/LqHung06/GradStudio/blob/73fe61c7ff190b772c9b57969b7ca5dd91c21524/AI-LOG.md#p5-10-tv2-100-human-only) | Kiệt so tên biến với env mẫu và kiểm Git trước khi gửi. Hưng và Nhựt đối chứng trước khi nộp. [Kiểm độc lập PA4 · §88](https://github.com/LqHung06/GradStudio/blob/ab191126a98549365fcc433637293632558675aa/AI-LOG.md#L2139-L2153) · [§91](https://github.com/LqHung06/GradStudio/blob/ab191126a98549365fcc433637293632558675aa/AI-LOG.md#L2173-L2189) | ZIP v3 có mẫu cấu hình với 17 biến trống. ZIP không chứa tệp cấu hình riêng. |
| HG-4 · Chọn SMTP cho R9 | Kiệt dùng Mailpit cho R9. Hưng kiểm Mailpit trên mạng nội bộ ở P5-04. [AI-LOG §94](https://github.com/LqHung06/GradStudio/blob/ab191126a98549365fcc433637293632558675aa/AI-LOG.md#L2269-L2286) · [Lượt Mailpit PA4 §91](https://github.com/LqHung06/GradStudio/blob/ab191126a98549365fcc433637293632558675aa/AI-LOG.md#L2184-L2189) | Hưng chốt môi trường sạch. Người chạy so `SMTP_HOST` và `SMTP_PORT` với Mailpit trước khi chạy reminders. | Mailpit nội bộ ghi nhận 0, 1, 0 thư mới qua ba lượt chạy. Không gửi ra ngoài. |
| HG-5 · Thực hiện và đối chứng giao dịch Sandbox | Kiệt chạy cọc 30% và khoản 70% ngày 11/12. Nhựt đối chứng độc lập ngày 12/12. Kiệt giữ bước tự nhập thẻ thử và OTP để kiểm luồng người dùng trên cổng ngoài. [PAY-1/PAY-2](https://github.com/LqHung06/GradStudio/blob/ab191126a98549365fcc433637293632558675aa/BACKEND.md#L961-L963) · [AI-LOG §88](https://github.com/LqHung06/GradStudio/blob/ab191126a98549365fcc433637293632558675aa/AI-LOG.md#L2149-L2153) · [§100 · Tool: none](https://github.com/LqHung06/GradStudio/blob/73fe61c7ff190b772c9b57969b7ca5dd91c21524/AI-LOG.md#p5-10-tv2-100-human-only) | Kiệt và Nhựt đối chứng kết quả trước khi chốt bằng chứng R8. Hưng chốt ở B3 để `APP_NOW=` trống, dùng giờ thật cho Sandbox. [AI-LOG §91](https://github.com/LqHung06/GradStudio/blob/ab191126a98549365fcc433637293632558675aa/AI-LOG.md#L2173-L2189) | Bằng chứng giao dịch thuộc PA4. Lượt dựng v3 không chạy lại VNPAY Sandbox. |
| HG-6 · Duyệt phạm vi sửa và điểm đỏ | Hưng xin phép Kiệt và Nhựt trước khi sửa lint/format các file họ sở hữu ở P5-05. Với R9, Kiệt lưu ca đỏ trước bản sửa và Nhựt đối chứng trên PR #55. [AI-LOG §95](https://github.com/LqHung06/GradStudio/blob/ab191126a98549365fcc433637293632558675aa/AI-LOG.md#L2320-L2347) · [Lượt đối chứng R9](https://github.com/LqHung06/GradStudio/pull/55#pullrequestreview-6216332231) | Chủ file duyệt phạm vi trước khi sửa. Reviewer kiểm thay đổi rules/gate và đối chiếu test đỏ trước khi nhận bản triển khai. [Rules](AGENTS.md) | Từ SHA diễn tập `6695b4d` đến `d9eda90`, mã trong `server/`, `client/`, `tools/`, `mock/` và workflow CI giữ nguyên. |
| HG-7 · Chốt điểm tự chấm và kiểm gói nộp | Nhựt từng kiểm độc lập ZIP và bảng điểm PA4. [AI-LOG §88](https://github.com/LqHung06/GradStudio/blob/ab191126a98549365fcc433637293632558675aa/AI-LOG.md#L2139-L2153) | Kiệt review điểm và chứng cứ do Nhựt tổng hợp ở P5-15. Cả nhóm thống nhất tổng để đặt tên ZIP trước P5-17. Hưng duyệt bản cuối trước khi nộp. [Bàn giao P5-10](https://github.com/LqHung06/GradStudio/blob/73fe61c7ff190b772c9b57969b7ca5dd91c21524/AI-LOG.md#p5-10-tv2-99) | Nhựt duyệt #89 với mức 93/100. Hưng duyệt ZIP v3, Nhựt kiểm độc lập, Hưng tự nộp trên Classroom. |

**Từ review đến nộp v3**

- **PR #88–#90.** Nhựt duyệt #89. Hưng cho phép ghép #89 vào #88 và yêu cầu kiểm CI trước khi duyệt #88. Codex dùng tài khoản Hưng để thao tác theo quyền được cấp, gồm duyệt và merge #88, sau đó xử lý ba thread, duyệt và merge #90. [Quyết định về #88 và #89](https://github.com/LqHung06/GradStudio/blob/d9eda90dca8fca507e860338b4a534565a3b6572/AI-LOG.md#L2856-L2859) · [Quyết định về #90](https://github.com/LqHung06/GradStudio/blob/d9eda90dca8fca507e860338b4a534565a3b6572/AI-LOG.md#L2879-L2880)
- **PR #91 và tag.** Nhựt duyệt [#91](https://github.com/LqHung06/GradStudio/pull/91) tại `7becef5`. Kiệt chưa duyệt PR lúc merge. Hưng cho phép Codex mở PR và merge sau khi có review. Sau khi xác nhận cả ba thành viên thống nhất SHA, Hưng cấp quyền riêng cho Codex tạo và đẩy tag `final` tại `d9eda90` ngày 25/12. [Lượt CI của tag](https://github.com/LqHung06/GradStudio/actions/runs/51643043154) ghi nhận SHA và kết quả chạy.
- **Đóng gói và nộp.** Kiệt dựng v1 và v2. Hưng giao Codex dựng v3 trên Linux và duyệt riêng đối chiếu P1-03 cho đúng checksum v3. Công cụ kiểm ZIP trả mã 1 ở bước rà bí mật. TV1 đối chiếu riêng 52 vị trí và xác nhận cảnh báo nhầm trên v3. Nhựt kiểm độc lập v3. Hưng tự chọn tệp và nộp ngày 26/12. [Báo cáo tự chấm](SELF_ASSESSMENT_REPORT.md#release-v3) ghi phạm vi kiểm tra.

Xem [đính chính §105](AI-LOG.md#pa5-tv2-105), [bổ sung cho PR #78](AI-LOG.md#pa5-tv3-78-addendum) và [đối chiếu §106](AI-LOG.md#pa5-tv1-106). Nhật ký trong ZIP v3 tại `d9eda90` kết thúc ở mục 104. TV1 lưu riêng bản ghi cấp quyền sau mục 104, biên bản P5-16 đến P5-18 và ảnh Classroom ở P5-19. Lịch sử Git và Actions cho phép đối chiếu commit và lượt chạy. Việc phân biệt người quyết định với công cụ thao tác sau mục 104 dựa trên hồ sơ riêng của TV1.

### 7. What we would change

Đề xuất để Kiệt review. Ở dự án sau, dựng gate kiểm API contract ngay từ đầu và ghim bộ ví dụ theo phiên bản runtime dùng để chạy HTTP. Trên PR #45, việc dùng contract PA4 với mock PA3 khiến Gate 2 báo 13 lỗi, gồm ca tạo booking theo đề xuất cũ trả `201` trong khi PA4 đòi `409`. Khi contract mới đi trước triển khai, chạy kiểm tĩnh cho contract mới và tiếp tục hồi quy HTTP trên snapshot của mock đang chạy. Cách tách này ở run #49 cho thấy cả hai bộ ví dụ qua đúng phạm vi của mình. [Actions #48](https://github.com/LqHung06/GradStudio/actions/runs/47135936771/job/144357916448#step:5:1) · [Diff workflow](https://github.com/LqHung06/GradStudio/commit/f7cee234ea4d35f9103081128f88a91ae2896cfe) · [Actions #49](https://github.com/LqHung06/GradStudio/actions/runs/47138000914/job/144365326556)
