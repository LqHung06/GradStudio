# Báo cáo tự đánh giá PA#5

GradStudio · CSC13008 · Harness and AI dossier

- Lê Quốc Hưng (`24120184`), TV1
- Lê Công Minh Nhựt (`24120211`), TV3
- Đặng Hoàng Tuấn Kiệt (`24120354`), TV2

Nhóm thống nhất mức tự chấm **93/100** ngày 21/12/2026. SHA dùng để đối chiếu bằng chứng ban đầu là `b83ebfaf0ffb4c8a0bbd2bda8aede44e3b7e8aed`. Lượt diễn tập dùng `6695b4d1b698526e0ab38b733188272fa0b6b8ac`. Giữa hai mốc này, chỉ có thay đổi ở `brief.md` và `AI-LOG.md`. [Diff hai SHA](https://github.com/LqHung06/GradStudio/compare/6695b4d...b83ebfa) · [CI của SHA tự chấm](https://github.com/LqHung06/GradStudio/actions/runs/50653346394)

## Bảng tự chấm

| # | Tiêu chí PA#5 | Tối đa | Tự chấm | Bằng chứng và lý do |
| --- | --- | ---: | ---: | --- |
| 1 | Rules file và lịch sử | 15 | 14 | AGENTS nêu stack, lệnh khớp HARNESS, quyền sửa theo thành viên và các điều cấm của dự án. Timeline có 14 lần đổi, gồm một lần phát sinh trong merge. Đổi payload proposal ở `6b5b394` trỏ về mục 16, thêm hồi quy trùng ID nhắc ở `879f2b6` trỏ về mục 29–30. Mốc tạo rules đã có diff, còn thiếu prompt hoặc quyết định gốc. [AGENTS.md](AGENTS.md) · [Timeline](HARNESS.md#4-rules-file-timeline) · [Hai đối chiếu](https://github.com/LqHung06/GradStudio/blob/b83ebfaf0ffb4c8a0bbd2bda8aede44e3b7e8aed/HARNESS.md#L378-L385) |
| 2 | Gates chạy được và có thể fail | 25 | 24 | Cả 11 gate có lệnh trong HARNESS khớp với CI và có dẫn chứng từng thất bại. Ảnh Actions có lượt đỏ PA3 #19 và cặp PA4 #48 đỏ, #49 xanh sau bản sửa. P5-13 trên `6695b4d` đạt 10/11 gate mặc định ở Windows, còn S2. Linux Node 22 đạt 43/43 ở Gate 5 với lệnh mặc định. [CI trên main tại `642990d`](https://github.com/LqHung06/GradStudio/actions/runs/50831212399) đạt 7/7 job. **Mức 24/25 chờ kiểm chứng** bằng kết quả chạy đủ 11 gate trên bản sao sạch của `final` và log `checks/gates-final.txt`. [Bảng gate](HARNESS.md#2-the-gates) · [Cách chạy sạch](HARNESS.md#3-how-to-run-them) · [Ảnh Actions](checks/ci-runs.png) · [#48 đỏ](https://github.com/LqHung06/GradStudio/actions/runs/47135936771) · [#49 xanh](https://github.com/LqHung06/GradStudio/actions/runs/47138000914) · [Ma trận P5-13](https://github.com/LqHung06/GradStudio/blob/b83ebfaf0ffb4c8a0bbd2bda8aede44e3b7e8aed/AI-LOG.md#p5-13-tv2-102) · [CI #186](https://github.com/LqHung06/GradStudio/actions/runs/50639194779) |
| 3 | Self-review | 25 | 24 | Có ba sự cố từ PA3 và PA4. Trùng ID nhắc lịch được sửa ở `84a9c34` và thêm hồi quy vào rules. Gate 2 ghép nhầm contract bị CI #48 bắt, được tách ở `f7cee23`. Lỗi gửi nhắc cũ R9 có ca đỏ `8e97ad5`, bản sửa `a8367a6` và lý do giữ quy tắc test đỏ. Lượt R9 ngày 07/12 còn bản tóm tắt, thiếu TAP stdout, lệnh và mã thoát gốc. [Self-review](HARNESS.md#5-self-review) · [PR #80](https://github.com/LqHung06/GradStudio/pull/80) · [Nguồn R9](https://github.com/LqHung06/GradStudio/blob/b83ebfaf0ffb4c8a0bbd2bda8aede44e3b7e8aed/HARNESS.md#L153-L155) |
| 4 | AI-LOG toàn dự án | 20 | 18 | Nhật ký nối từ PA2 đến PA5. P5-02 đối chiếu ba ZIP đã nộp và so Changed/Rejected với commit. P5-10 rà tiếp các mục PA5 theo thành viên. TV3 đối chiếu hai bản lưu cá nhân với blob trong Git và nhật ký hiện tại. Tiểu mục sửa review #78 còn thiếu trường Tool và Commits riêng. [Đối chiếu ZIP và lịch sử Git](#p5-15-ai-log-archives) · [P5-02](https://github.com/LqHung06/GradStudio/blob/b83ebfaf0ffb4c8a0bbd2bda8aede44e3b7e8aed/AI-LOG.md#L2233-L2267) · [P5-10](https://github.com/LqHung06/GradStudio/blob/b83ebfaf0ffb4c8a0bbd2bda8aede44e3b7e8aed/AI-LOG.md#p5-10-tv2-99) · [Sửa review P5-08](https://github.com/LqHung06/GradStudio/blob/b83ebfaf0ffb4c8a0bbd2bda8aede44e3b7e8aed/AI-LOG.md#L2414-L2420) |
| 5 | Human gates | 10 | 9 | Mục 6 ghi người làm, thời điểm và nơi lưu bằng chứng cho việc chọn DB tạm, duyệt merge, giữ tệp cấu hình và dùng Mailpit. Mục 100 ghi Kiệt tự thao tác trên VNPAY Sandbox để đối chứng luồng người dùng và bàn giao `marking.env` riêng để giữ kín khóa. Mẫu env có 17 biến trống. Khâu kiểm gói thực tế ở P5-17 và P5-18 còn chờ. [Human gates](HARNESS.md#6-human-gates) · [Mục 100](https://github.com/LqHung06/GradStudio/blob/b83ebfaf0ffb4c8a0bbd2bda8aede44e3b7e8aed/AI-LOG.md#p5-10-tv2-100-human-only) · [Env mẫu](server/.env.example) |
| 6 | Lịch sử commit harness | 5 | 4 | Lịch sử có từng bước kiểm được theo thời điểm làm. `879f2b6` sửa rules, `7437699` cập nhật CI PA3, `6abf3a5` đưa các gate vào CI PA5, và `5a73cdf` ghi nhật ký P5-05. Lần dựng Express `c7cc6ea` gộp AGENTS với phần nền server, nên chọn 4/5 cho lịch sử còn có commit gộp. [Rules](https://github.com/LqHung06/GradStudio/commit/879f2b6399c59ea5bd98c32f1610fa370f2b7e09) · [CI PA3](https://github.com/LqHung06/GradStudio/commit/7437699f8ecfee9790a7391ca8015fab5802a012) · [CI PA5](https://github.com/LqHung06/GradStudio/commit/6abf3a50153ad9dbf06d5acbfdbe23b1708cce4b) · [Nhật ký](https://github.com/LqHung06/GradStudio/commit/5a73cdf45ae7e79441996f83c23bb8c09c512b2f) · [Commit gộp](https://github.com/LqHung06/GradStudio/commit/c7cc6ea44147f446e13086c08e9c6439a9d5c3e9) |

**Tổng tự chấm 93/100** (14 + 24 + 24 + 18 + 9 + 4). Tên ZIP dự kiến `24120184-24120211-24120354_93.zip`.

## Đối chiếu P5-13 và P5-14

Các lượt dưới đây cùng dùng SHA `6695b4d` và PostgreSQL 17.12. [Phiếu A3 v3](https://github.com/LqHung06/GradStudio/blob/b83ebfaf0ffb4c8a0bbd2bda8aede44e3b7e8aed/AI-LOG.md#p5-13-tv2-102)

- **Windows, Node 24.16.0.** Lệnh mặc định `npm --prefix server test` với DB `gs_test` đạt 42/43, RC 1 do S2 quá hạn. Mười gate còn lại đạt. [Kết quả Gate 5](https://github.com/LqHung06/GradStudio/blob/b83ebfaf0ffb4c8a0bbd2bda8aede44e3b7e8aed/AI-LOG.md#L2679-L2680)
- **Đối chứng trên cùng máy Windows.** Chạy `node --test --test-concurrency=4 test/*.test.mjs` trong `server/` với cùng DB test, đạt 43/43, RC 0. Kết quả mặc định vẫn được giữ trong phiếu. [Hai lượt Windows](https://github.com/LqHung06/GradStudio/blob/b83ebfaf0ffb4c8a0bbd2bda8aede44e3b7e8aed/AI-LOG.md#p5-13-tv2-102)
- **Actions #186, Linux Node 22.24.0.** `npm --prefix server test` mặc định đạt 43/43, RC 0, CI qua 7/7 job. Hưng kiểm thêm trên Linux Node 22.23.5 trong Docker nội bộ. Năm lượt mặc định đều 43/43 và S2 chạy riêng đạt 5/5 lượt. [Job Express #186](https://github.com/LqHung06/GradStudio/actions/runs/50639194779/job/156255297260) · [Phase 5.11](https://github.com/LqHung06/GradStudio/pull/85#issuecomment-7889979419)

Hưng chốt Linux Node 22 làm môi trường nghiệm thu chuẩn và đánh giá P5-14 đạt có điều kiện tại `b83ebfa`. Assertion và timeout S2 giữ nguyên. Lượt Windows mặc định vẫn ghi lỗi và chưa có kết luận nguyên nhân. [Kết luận P5-14](https://github.com/LqHung06/GradStudio/pull/85#issuecomment-7903160618)

<a id="p5-15-ai-log-archives"></a>

## Đối chiếu nhật ký qua các bản ZIP

P5-02 ghi số liệu của các ZIP đã nộp. Trong lượt review #86, Kiệt và Hưng đối chiếu ZIP PA3 và PA4 từ bản lưu trên máy TV2 và TV1. Hai bản Nhựt đọc trực tiếp nằm cạnh thư mục repo trên máy TV3 và trùng tên với hai ZIP ghi trong P5-02. [P5-02, bảng 1](https://github.com/LqHung06/GradStudio/blob/b83ebfaf0ffb4c8a0bbd2bda8aede44e3b7e8aed/AI-LOG.md#L2243-L2249) · [Đối chứng của Kiệt](https://github.com/LqHung06/GradStudio/pull/86#pullrequestreview-6438374480) · [Mục 103 của Hưng](https://github.com/LqHung06/GradStudio/blob/d19b50efadeed6e69b4047f42a466551ef04dc7b/AI-LOG.md#p5-14-tv1-103)

| Nguồn | Tên ZIP | `HEAD` trong ZIP | Số dòng `AI-LOG.md` trong ZIP |
| --- | --- | --- | ---: |
| PA3 theo P5-02, đối chứng bản lưu TV1 và TV2 | `24120184-24120211-24120354_98.zip` | `2526dc5c8893` | 1.241 |
| PA4 theo P5-02, đối chứng bản lưu TV1 và TV2 | `24120184-24120211-24120354_92.zip` | `aa92db2e11a7` | 2.211 |
| PA3 lưu cá nhân trên máy Nhựt | `24120184-24120211-24120354_98.zip` | `33acb6a` | 1.241 |
| PA4 lưu cá nhân trên máy Nhựt | `24120184-24120211-24120354_92.zip` | `00f5512` | 2.171 |

Kiệt công bố SHA-256 của ZIP PA3 là `f8ec91b8b77f93afdbf9683acf2a032a898dad19ae9db7881360e2328c726c8d` và ZIP PA4 là `374bb4659d7ab9163666b8d7223a4615d15387bea45126b633885454275e6890`. Hưng xác nhận hai giá trị này khớp bản lưu TV1. SHA-256 của hai blob `AI-LOG.md` tại các HEAD tương ứng khớp giá trị Kiệt công bố cho tệp trong ZIP. [Đối chứng của Kiệt](https://github.com/LqHung06/GradStudio/pull/86#pullrequestreview-6438374480) · [Mục 103 của Hưng](https://github.com/LqHung06/GradStudio/blob/d19b50efadeed6e69b4047f42a466551ef04dc7b/AI-LOG.md#p5-14-tv1-103)

Sau chuẩn hóa LF, 1.241 dòng trong ZIP PA3 cá nhân khớp blob tại `2526dc5`. Blob tại HEAD `33acb6a` của ZIP đó có 1.224 dòng. Với bản PA4 cá nhân, 2.171 dòng khớp blob tại HEAD `00f5512` và 2.171 dòng đầu của blob tại `aa92db2`. Cả hai tệp đọc từ bản lưu cá nhân đều khớp phần đầu nhật ký tại SHA tự chấm. [Blob PA3](https://github.com/LqHung06/GradStudio/blob/2526dc5c8893594005294b56ff9b0cdccad6d678/AI-LOG.md) · [Blob PA4](https://github.com/LqHung06/GradStudio/blob/aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d/AI-LOG.md)

Với PA2, Nhựt so 283 dòng từ blob `e6b1a7d` với nhật ký tại `b83ebfa`. Có 281 dòng khớp. Diff và `git blame` ghi hai thay đổi trình bày. Dòng 198 đổi đường dẫn ảnh cục bộ thành tên tệp ở `2be3286`. Dòng 252 đổi dấu Markdown in nghiêng từ `*` sang `_` ở `03e65cf`. [Blob PA2](https://github.com/LqHung06/GradStudio/blob/e6b1a7d4e381/AI-LOG.md) · [Commit dòng 198](https://github.com/LqHung06/GradStudio/commit/2be32869c2d1a09201834776e57982fb3e08d89c) · [Commit dòng 252](https://github.com/LqHung06/GradStudio/commit/03e65cf660bc7d93a9c8c181926014e9a96ab267)

## What we did not manage

- **Lượt chạy từ final và gói nộp.** Chưa có ref `final` hoặc `checks/gates-final.txt` trên bản đã rà. Lượt audit của Hưng ghi 15 mục đạt và bốn mục chờ, gồm báo cáo PA5, tag, build mới và log final. Kiệt chạy P5-17 từ bản sạch, rồi TV3 đối chiếu ZIP giải nén ở P5-18. Khi bằng chứng final đổi căn cứ chấm, nhóm duyệt lại các dòng bị ảnh hưởng, cộng lại điểm và cập nhật đồng thời tên ZIP. [Kết luận P5-14](https://github.com/LqHung06/GradStudio/pull/85#issuecomment-7903160618) · [Checklist P5-17](https://github.com/LqHung06/GradStudio/pull/85#issuecomment-7890098317)
- **Giới hạn lượt diễn tập.** Máy Kiệt chưa ngắt mạng ngoài sau cài gói. Lượt này chạy trực tiếp trên host và không chạy Quick Start Docker hay VNPAY Sandbox. Quick Start A1 trên `6101e69` đạt có điều kiện sau khi chỉ định subnet trống và dùng phép kiểm bổ sung. Ca quá hạn truy vấn để chờ trong phiếu A3 đã được Hưng kiểm riêng ở Phase 5.13. Sáu lượt quá hạn phía client dừng trước npm. Bằng chứng bổ sung này giữ riêng với kết quả trên host của Kiệt. [Phiếu A3](https://github.com/LqHung06/GradStudio/blob/b83ebfaf0ffb4c8a0bbd2bda8aede44e3b7e8aed/AI-LOG.md#p5-13-tv2-102) · [Điều kiện A1](https://github.com/LqHung06/GradStudio/blob/b83ebfaf0ffb4c8a0bbd2bda8aede44e3b7e8aed/AI-LOG.md#p5-14-tv1-101) · [Phase 5.13](https://github.com/LqHung06/GradStudio/pull/85#issuecomment-7903139417)
- **Nguồn lịch sử còn thiếu.** Chưa tìm được prompt hoặc quyết định tạo `AGENTS.md` ở `384b437`. Lượt R9 ngày 07/12 chỉ còn tóm tắt trong mục 71 và review #55. Lượt P5-06 và Actions #148 là bằng chứng hồi quy sau đó. [Lần tạo rules](https://github.com/LqHung06/GradStudio/blob/b83ebfaf0ffb4c8a0bbd2bda8aede44e3b7e8aed/HARNESS.md#L383-L385) · [R9](https://github.com/LqHung06/GradStudio/blob/b83ebfaf0ffb4c8a0bbd2bda8aede44e3b7e8aed/HARNESS.md#L153-L155)

Sau lượt review của Kiệt, nhóm tăng điểm Gates từ 21 lên 24 và giữ nguyên năm tiêu chí còn lại. [Review bản trước của Kiệt](https://github.com/LqHung06/GradStudio/pull/86#pullrequestreview-6438374480) · [Kết luận P5-14](https://github.com/LqHung06/GradStudio/pull/85#issuecomment-7903160618)
