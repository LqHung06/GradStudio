# P6-22 | Nháp tự chấm PA6 | 24120184-24120211-24120354

Bản để Hưng và Kiệt review, ngày 01/01/2027. **Tổng nháp đề xuất 95,5/100** gồm **Build 55,5/60** và **Workflow 40/40**. Trong Workflow, Hưng đã duyệt **22/40** cho P6-18. **18/40** còn ở mức đề xuất, gồm W2.1 (4 điểm) và năm hàng P6-19 (14 điểm). Build là điểm đề xuất theo bằng chứng và phần cần trình diễn. [Mẫu tự chấm](#mau-va-ke-hoach) · [Rubric PA6](#mau-va-ke-hoach)

| Mốc | Bằng chứng trong nháp |
|---|---|
| Demo P6-17 · `cd0d7c36799ce0eb41f85b234a49816f1d5f9364` | Hưng đã chốt. Main gồm #95, #96 và #99. CI push đạt 7/7. Tag PA5 `final` ở `e1f3541a16ae839bc771c1b3eccfae4f1fdee994`. [P6-17](https://github.com/LqHung06/GradStudio/actions/runs/52974222015) · [CI demo](https://github.com/LqHung06/GradStudio/actions/runs/52974222015) |
| Lượt Hưng bàn giao · `ad3a17f7b389513e7123f9f7dab321e2606af189` | P6-20 đạt 13/13 gate theo Hưng, gồm 43/43 Express HTTP, 155/155 contract, PA3 legacy, build, smoke proxy và kiểm quyền ảnh 401/404/200. P6-12 đi đủ bốn vai cùng GS-1024, Customer bấm Nhận ảnh và F5, booking `completed / paid_in_full`, `c-linh` và 3/3 job `done`. Log và ảnh gốc `Phase-6.22/` đang chờ Hưng chia sẻ. [Checklist P6-12](#p6-12-va-goi-tv2) |
| Lượt Kiệt và Nhựt · `8194e26a8df436a65260870dbfc22201acf764d3` | P6-15 của Kiệt đã được Hưng xác nhận đạt, gồm F1/F3/F7/F9. Nhựt kiểm 15/15 ca F4/F5/F6/F10 và 2/2 ca bổ sung R1/R7 trên Express, PostgreSQL và Chromium. [Bàn giao Kiệt](#p6-12-va-goi-tv2) · [15 ca](#kiem-build-tv3) · [R1/R7](#kiem-build-tv3) |
| Hồi quy trước merge | F2/F8 trên client `edba150fea6b9dcb44052de37bab3060c59a4aea` có patch TV3 và Express `8194e26`. F6 đạt 5/5 trên nền `ad3a17f` có patch. Blob ConversationPage kiểm thử khớp với `60472a5` và bản demo `cd0d7c3`. [F2/F8](#kiem-build-tv3) · [F6](#kiem-build-tv3) |

## 1. Đóng góp

| MSSV | Thành viên | Tỷ lệ | Phần chịu trách nhiệm và minh chứng |
|---|---|---:|---|
| 24120184 | Lê Quốc Hưng | Chờ nhóm chốt | F2, F8, F11, CI và môi trường demo. Giao prompt và triển khai #81 qua Codex. [TV1](#mau-va-ke-hoach) · [#81](https://github.com/LqHung06/GradStudio/pull/81) |
| 24120354 | Đặng Hoàng Tuấn Kiệt | Chờ nhóm chốt | F1, F3, F7, F9, P6-15, P6-18 và dẫn phần Workflow. [TV2](#mau-va-ke-hoach) · [Bàn giao P6-18](#p6-18) |
| 24120211 | Lê Công Minh Nhựt | Chờ nhóm chốt | F4, F5, F6, F10, P6-19 và nháp P6-22. Review, merge #81 và sửa F6 ở #99. [TV3](#mau-va-ke-hoach) · [#99](https://github.com/LqHung06/GradStudio/pull/99) |

## 2. Build

| Hàng | Tính năng | Tối đa | Đề xuất | Minh chứng | Cần xác nhận hoặc mở khi demo |
|---|---|---:|---:|---|---|
| F1 | Trang chủ và catalogue | 3 | 3 | Kiệt báo PASS P6-15 ở `8194e26`, Hưng đã xác nhận bàn giao. HTTP kiểm giá gói, makeup và extras miễn phí. [P6-13](#kiem-build-tv3) · [Bàn giao Kiệt](#p6-12-va-goi-tv2) | Kiệt mở Visitor trên `cd0d7c3`, xem gói, giá, ảnh, nhận xét và reload. Gói TV2 hiện thiếu ảnh/Network đầy đủ của P6-05. |
| F2 | Đăng nhập và phân quyền | 6 | 3 | CI demo qua HTTP S4. #96 và log Chromium đối chứng đăng xuất hai tab khi mất mạng. [CI](https://github.com/LqHung06/GradStudio/actions/runs/52974222015) · [Hồi quy F2](#kiem-build-tv3) | Hưng bổ sung phiếu/ảnh P6-04 đúng SHA, đăng nhập đủ bốn vai, thử deep link, sai quyền và F5. Đề xuất nửa điểm khi hồ sơ mới có API và hồi quy phiên riêng. |
| F3 | Gửi yêu cầu đến studio | 5 | 5 | P6-15 PASS ở `8194e26`. Ca TV3 đọc lại yêu cầu Linh và phản hồi Thảo sau F5, cùng `c-linh`. [Log TV3](#kiem-build-tv3) · [Bàn giao Kiệt](#p6-12-va-goi-tv2) | Kiệt mở Customer gửi đầy đủ loại, ngày, giờ, makeup/trang phục, F5 và kiểm cùng hội thoại ở Admin. Cần ảnh/Network P6-05 phía Linh. |
| F4 | Hội thoại | 4 | 4 | 3/3 ở `8194e26`, đủ bốn trạng thái, Thảo trả lời Khoa và trạng thái giữ sau F5. Kiệt review P6-16. [Log](#kiem-build-tv3) · [P6-16](#kiem-build-tv3) | Nhựt mở bốn bộ lọc, chọn đúng hội thoại và đọc lại phản hồi sau F5 trên demo. |
| F5 | Kiểm tra xung đột | 8 | 8 | 3/3 ở `8194e26` và ca R1 bổ sung. Mai và Phòng A báo trùng, giờ gợi ý qua kiểm tra, cả hai vai thấy đề xuất. Tài nguyên bị lấy giữa hai lần ghi trả 409. [Log](#kiem-build-tv3) · [R1](#kiem-build-tv3) | Nhựt mở ca trùng, giờ gợi ý và đề xuất trên demo. |
| F6 | Đồng ý và tạo booking | 7 | 7 | 4/4 ca R2 ở `8194e26`. #99 đã sửa ca 201 thiếu phòng chụp. Hồi quy patch 5/5, ca thiếu phòng có một POST, hai GET và hiện Phòng B. Giữ lịch makeup với `room: null`. [R2](#kiem-build-tv3) · [Hồi quy](#kiem-build-tv3) · [#99](https://github.com/LqHung06/GradStudio/pull/99) | Nhựt mở ca khóa tạo trước đồng ý, một booking liên kết đúng hội thoại và giữ trạng thái Chờ cọc 30% sau F5. |
| F7 | Lịch của tôi và cọc | 7 | 7 | P6-15 PASS ở `8194e26`. Gói TV2 có PAY-2 của GS-1024 thành công, PAY-1 của GS-1025 thất bại và log Mailpit R9. Ngày seed gốc GS-1022 là 20/10/2026 theo đính chính Kiệt. [Gói TV2](#p6-12-va-goi-tv2) · [Bàn giao đính chính](#p6-12-va-goi-tv2) | Kiệt mở booking sau F5, hai kết quả Sandbox và trạng thái thư. Khi offline mở ảnh đã lọc và log Mailpit. |
| F8 | Công việc Staff | 5 | 5 | Hồi quy #96 kiểm trạng thái, upload và đọc lại sau F5. P6-12 `ad3a17f` ghi 3 job GS-1024 done theo Hưng. CI demo qua HTTP Staff/preview. [Hồi quy](#kiem-build-tv3) · [P6-12](#p6-12-va-goi-tv2) | Hưng mở P6-07, Staff thấy đúng việc, đổi trạng thái, tải preview và Customer thấy ảnh sau F5. Bổ sung ảnh theo vai và mã từ `Phase-6.22/`. |
| F9 | Gallery và nhận ảnh | 6 | 6 | P6-15 PASS ở `8194e26`. Kiệt xác nhận hai ảnh GS-1024 khóa sau PAY-3. Hưng xác nhận lượt `ad3a17f` có Customer nhận ảnh và F5 đúng GS-1024. Ảnh Customer trong ZIP cũ thuộc GS-1019. [Đính chính Kiệt](#p6-12-va-goi-tv2) · [Checklist P6-12](#p6-12-va-goi-tv2) | Kiệt mở ca vượt 30 ảnh, khóa lựa chọn sau trả 70% và nhận ảnh cùng mã. Hưng chia sẻ ảnh và log GS-1024 của lượt P6-12. |
| F10 | Quản lý booking | 6 | 6 | 5/5 ở `8194e26` và R7 bổ sung, gồm xung đột, đổi/hủy, khóa thanh toán và giao link HTTPS. Ca giao link hồi quy dùng GS-1018. [Log](#kiem-build-tv3) · [R7](#kiem-build-tv3) | Nhựt dùng booking phụ cho đổi/hủy, booking chính cho giao link. Kiểm trạng thái, tiền và kết quả sau F5. |
| F11 | Admin và thiết lập | 3 | 1,5 | CI demo qua HTTP tạo/khóa Admin, kiểm quyền Superadmin, lưu giờ và mốc nhắc. [Test](https://github.com/LqHung06/GradStudio/blob/cd0d7c36799ce0eb41f85b234a49816f1d5f9364/server/test/auth-admins-settings.test.mjs) · [CI](https://github.com/LqHung06/GradStudio/actions/runs/52974222015) | Hưng bổ sung P6-07 có Superadmin xem/tạo Admin, đổi giờ và mốc nhắc, rồi F5 đọc lại. Hiện đề xuất nửa điểm dựa trên phần API đã kiểm. |
| | **Tổng Build** | **60** | **55,5** | | |

## 3. Workflow

Ca chính W1 là PR #81. Hưng giao prompt và triển khai qua Codex, Nhựt review và merge, Kiệt dẫn phần Workflow, Hưng trả lời sâu về môi trường. R9 ở #55 là dẫn chứng phụ của W4.2. Hưng đã duyệt 8/8 hàng P6-18. [File P6-18 gốc của Kiệt](#p6-18)

| Hàng | Nội dung | Tối đa | Đề xuất | Minh chứng | Trạng thái |
|---|---|---:|---:|---|---|
| W1.1 | Brief đã giao | 4 | 4 | Brief gốc chỉ rõ SHA Quick Start và lượt timeout chỉ trong `check_db()`, có điều kiện kiểm và điểm dừng trước merge. [Quick Start](https://github.com/LqHung06/GradStudio/blob/8194e26a8df436a65260870dbfc22201acf764d3/brief.md#L12984-L12986) · [Timeout](https://github.com/LqHung06/GradStudio/blob/8194e26a8df436a65260870dbfc22201acf764d3/brief.md#L13060-L13062) | Hưng duyệt P6-18. |
| W1.2 | SHA trước bàn giao | 2 | 2 | `386d33f` trước đổi kiểm đích DB, `242a72f` trước đổi timeout. [Diff DB](https://github.com/LqHung06/GradStudio/compare/386d33f...242a72f) · [Diff timeout](https://github.com/LqHung06/GradStudio/compare/242a72f...c797d2f) | Hưng duyệt P6-18. |
| W1.3 | Check sau sửa | 4 | 4 | Review độc lập ghi bảy ca đích DB và hai ca chờ quá hạn thoát mã 1. #184/#185 tại `c797d2f` và #186 tại `6695b4d` đều xanh. [Review](https://github.com/LqHung06/GradStudio/pull/81#pullrequestreview-6430757549) · [#184](https://github.com/LqHung06/GradStudio/actions/runs/50637823338) · [#185](https://github.com/LqHung06/GradStudio/actions/runs/50637828528) · [#186](https://github.com/LqHung06/GradStudio/actions/runs/50639194779) | Hưng duyệt P6-18. |
| W1.4 | Người review sửa hoặc bác | 4 | 4 | Nhựt chỉ ra so hậu tố DSN có thể lệch DB và HTTP còn chạy cùng bước cài. `242a72f` dùng `current_database()` và tách test offline. `c797d2f` giới hạn chờ trong helper. [Review DB](https://github.com/LqHung06/GradStudio/pull/81#pullrequestreview-6430615371) · [Review timeout](https://github.com/LqHung06/GradStudio/pull/81#pullrequestreview-6430683425) | Hưng duyệt P6-18. |
| W1.5 | AI log khớp Git | 2 | 2 | §101 ghi Changed, Rejected và các commit. §103 ghi kiểm lại sau merge. [§101](https://github.com/LqHung06/GradStudio/blob/cd0d7c36799ce0eb41f85b234a49816f1d5f9364/AI-LOG.md#p5-14-tv1-101) · [§103](https://github.com/LqHung06/GradStudio/blob/cd0d7c36799ce0eb41f85b234a49816f1d5f9364/AI-LOG.md#p5-14-tv1-103) | Hưng duyệt P6-18. |
| W2.1 | Check đúng SHA demo | 4 | 4 | CI push main trên `cd0d7c3` xanh 7/7. [Run demo](https://github.com/LqHung06/GradStudio/actions/runs/52974222015) | Đề xuất 4/4 theo CI. Hưng bổ sung log chạy sạch P6-20 trên đúng SHA để mở offline. |
| W2.2 | Gate đỏ rồi xanh | 4 | 4 | #48 ở `61c3a3a` đỏ vì mock trả 201 cho ví dụ PA4 cần 409. `2abb8f4` và `f7cee23` tách kiểm tĩnh PA4 và HTTP PA3. #49 ở `42a479d` xanh. Log chi tiết ca đỏ là lượt tái hiện. [Nguồn P6-19](#p6-19) · [Log tái hiện](#p6-19) | Chờ Kiệt review P6-19. |
| W2.3 | Phát hiện nới test | 4 | 4 | Diff từ `154b711` tới hai mốc review #76/#77 trống trong `server/test` và `server/package.json`. #77 chỉ đổi hai nhật ký. [Review #76](https://github.com/LqHung06/GradStudio/pull/76#pullrequestreview-6421399343) · [Review #77](https://github.com/LqHung06/GradStudio/pull/77#pullrequestreview-6414887214) | Chờ Kiệt review P6-19. |
| W3.1 | Chỉ dẫn theo dự án | 2 | 2 | AGENTS quy định sở hữu file, DB/upload riêng, CI và kiểm người/phòng sau xác minh cọc. [AGENTS](https://github.com/LqHung06/GradStudio/blob/389fe7f69fb4dc1817402c22ebc35c25c3e22ac7/AGENTS.md#L5-L53) | Chờ Kiệt review P6-19. |
| W3.2 | Sửa chỉ dẫn sau sự cố | 2 | 2 | `84a9c34` sửa ID nhắc lịch. `7437699` thêm hồi quy vào CI. `879f2b6` cập nhật lệnh trong AGENTS. [CI](https://github.com/LqHung06/GradStudio/commit/7437699f8ecfee9790a7391ca8015fab5802a012) · [AGENTS](https://github.com/LqHung06/GradStudio/commit/879f2b6399c59ea5bd98c32f1610fa370f2b7e09) | Chờ Kiệt review P6-19. |
| W3.3 | Áp dụng quy tắc | 2 | 2 | Giữ assertion S2. Windows mặc định 42/43, lượt giảm song song 43/43, Linux mặc định 43/43. [AGENTS dòng 51](https://github.com/LqHung06/GradStudio/blob/154b71103601e695b1b422f560b83ee497e3ee2e/AGENTS.md#L49-L51) · [AI-LOG](https://github.com/LqHung06/GradStudio/blob/8194e26a8df436a65260870dbfc22201acf764d3/AI-LOG.md#L2356-L2396) | Chờ Kiệt review P6-19. |
| W4.1 | Changed / Rejected | 2 | 2 | §101 ghi bỏ kiểm hậu tố DSN và giữ timeout ứng dụng. Giới hạn 3000 ms chỉ áp dụng trong bước xác minh. [AI-LOG §101](https://github.com/LqHung06/GradStudio/blob/cd0d7c36799ce0eb41f85b234a49816f1d5f9364/AI-LOG.md#p5-14-tv1-101) · [Diff](https://github.com/LqHung06/GradStudio/compare/386d33f...c797d2f) | Hưng duyệt P6-18. |
| W4.2 | Human gate | 2 | 2 | HARNESS §6 HG-6 yêu cầu người duyệt phạm vi và điểm đỏ. Nhựt tự kiểm đích DB/timeout trước khi merge #81 và đối chứng ca đỏ R9 cho #55. [HG-6](https://github.com/LqHung06/GradStudio/blob/8194e26a8df436a65260870dbfc22201acf764d3/HARNESS.md#L449-L461) · [Review R9](https://github.com/LqHung06/GradStudio/pull/55#pullrequestreview-6216332231) · [Kiểm lại R9](https://github.com/LqHung06/GradStudio/blob/cd0d7c36799ce0eb41f85b234a49816f1d5f9364/HARNESS.md#r9-recheck) | Hưng duyệt P6-18. |
| W4.3 | Tool: none | 2 | 2 | Kiệt giữ cấu hình riêng, tự thao tác VNPAY Sandbox và các quyết định GitHub được giao. [AI-LOG §100](https://github.com/LqHung06/GradStudio/blob/8194e26a8df436a65260870dbfc22201acf764d3/AI-LOG.md#L2521-L2536) | Hưng duyệt P6-18. |
| | **Tổng Workflow** | **40** | **40** | **W1 16 + W2 12 + W3 6 + W4 6.** | **22 đã duyệt, 18 đề xuất.** |

Ba ghi chú khi trình bày P6-18:

1. `242a72f` thiếu block prompt riêng. Truy vết bằng review #6430615371 và AI-LOG §101.
2. Review #6430757549 mang trạng thái GitHub `COMMENTED`. Nội dung ghi có thể duyệt. Sau đó Nhựt merge ở `6695b4d`.
3. TAP gốc R9 ngày 07/12 của #55 còn thiếu. Trình bày chín lượt đối chứng ngày 26/12 được ghi trong HARNESS.

Ngày 01/01 đã đọc bình luận và review ở #99. Bình luận gửi P6-19 vẫn chờ Kiệt, còn review APPROVED của Hưng trong PR là review code F6. [Bảng gửi Kiệt](https://github.com/LqHung06/GradStudio/pull/99#issuecomment-8260002298) · [Review code](https://github.com/LqHung06/GradStudio/pull/99#pullrequestreview-6574605849)

## 4. Giới hạn đưa vào báo cáo

- Khi mất mạng, đăng xuất bảo đảm xóa phiên cục bộ ở các tab. Thu hồi phiên phía server chưa được bảo đảm. Nháp ghi chú Staff chỉ giữ trong trang.
- Hai lượt ghi hợp lệ đồng thời dùng last-write-wins. Khi demo dùng một cửa sổ cho mỗi tác vụ.

## Minh chứng cần mở offline

| Khi trình bày | Mở trước trên máy demo |
|---|---|
| F1, F3, F7, F9 | [Gói TV2](#p6-12-va-goi-tv2) gồm ảnh cọc thành công/thất bại, log Mailpit và bằng chứng thanh toán/gallery cũ. Mở trên đúng booking của từng ảnh. [Shot list P6-21](#mau-va-ke-hoach) dùng để tập thao tác trên `cd0d7c3`. |
| F4, F5, F6, F8, F10 | [Log TV3](#kiem-build-tv3), [R1/R7](#kiem-build-tv3), [ảnh F6 trước/sau](#kiem-build-tv3) và [hồi quy F2/F8](#kiem-build-tv3). |
| W1 và W4 | [P6-18 gốc](#p6-18) có bảng tám hàng và lệnh Git offline. Mở `brief.md`, `AI-LOG.md`, `HARNESS.md` từ Git theo SHA ghi ở từng hàng. |
| W2.2–W3.3 | [P6-19 HTML offline](#p6-19), bên trong có trích Git, log tái hiện Gate 2 và dữ liệu review đã lưu. |
| W2.1 | Run 52974222015, push main, `cd0d7c3`. Đã đối chiếu cả bảy job thành công gồm formatter server/client, ESLint server/client, production build, hợp đồng/vệ sinh/PA3 và Express HTTP. Cần Hưng lưu log P6-20 đúng SHA để máy dự phòng mở khi mất mạng. |

**Còn chờ chốt.** Hưng bổ sung P6-04 cho F2, P6-07 cho F8/F11, ảnh và log gốc `Phase-6.22/` cho P6-12 ở `ad3a17f` và log sạch P6-20 ở `cd0d7c3` cho W2.1. Kiệt review P6-19, bổ sung ảnh/Network P6-05 và đối chiếu các hàng Customer ở lượt diễn tập. Cả nhóm duyệt điểm Build, điểm Workflow còn đề xuất và tỷ lệ đóng góp.

## Nguồn đối chiếu

Các tệp trong phần này dùng tên trong hồ sơ local của nhóm. Bản nháp ghi nguồn GitHub song song để reviewer mở trực tiếp.

### Mau va ke hoach

- Mẫu điền `PA6-SELF_ASSESSMENT_REPORT-template-cq2024-31.md` và `PA6-rubric-final-demo-and-oral.pdf` ở thư mục tài liệu PA6. Bản nháp giữ nguyên thứ tự 11 hàng Build và 14 hàng Workflow, với điểm tối đa 60 và 40.
- Kế hoạch theo vai nằm trong `ke-hoach-PA6/`. Kịch bản thao tác demo của Kiệt là `p6-21-video-script-shotlist.md`. Ngày giờ trong kịch bản thuộc dữ liệu thử.

### P6-12 va goi TV2

- Kiểm checklist `TV3-PR95-4a50add/P6-12-checklist.md` cho lượt `ad3a17f`. Theo Hưng, ảnh và log cùng mã GS-1024 ở `Phase-6.22/`, đang chờ đưa vào hồ sơ chung.
- `pa6-evidence.zip` có ảnh PAY-2 thành công của GS-1024, PAY-1 thất bại của GS-1025, log Mailpit R9 đã che thông tin và bằng chứng DB/giao link GS-1024. Ảnh Customer hoàn thành trong gói cũ ghi mã GS-1019. Đính chính ngày seed và ảnh đã chọn ghi tại `TV3-M2/M2-ban-giao-Kiet.md`.

### Kiem Build TV3

- Trên `8194e26`, `TV3-M2/minh-chung/main-http-browser.json` có 15 ca F4/F5/F6/F10 và `extra-http-browser.json` có hai ca R1/R7. `P6-13-bang-loi.md` ghi đối chiếu F1–F11. `P6-16-ket-qua.md` ghi các lượt kiểm hồi quy.
- `TV3-M2/retest-31/Review-TV3.md` và `fixed96-draft.log` lưu hồi quy F2/F8 trên client có patch từ `edba150` với Express `8194e26`. [PR #96](https://github.com/LqHung06/GradStudio/pull/96)
- `TV3-M2/retest-f6-room/after.json` lưu 5/5 ca trên Express, PostgreSQL 17.12 và Chromium. Trước sửa, 201 thiếu phòng chụp có một POST và không có GET đối soát. Sau sửa là một POST và hai GET, lịch sử hiện Phòng B. Ca makeup với `room: null` vẫn hiện đủ lịch. [PR #99](https://github.com/LqHung06/GradStudio/pull/99)

### P6-18

File gốc `p6-18-tv2-w1-w4-handoff.md` có tám hàng đã được Hưng duyệt, liên kết theo SHA và lệnh mở offline. Khi review từ GitHub, dùng các nguồn đã ghim ở bảng W1/W4. [PR #81](https://github.com/LqHung06/GradStudio/pull/81)

### P6-19

Mở `TV3-M2/P6-19-offline.html` khi mất mạng. File chứa trích Git, log tái hiện Gate 2 và dữ liệu review đã lưu. `TV3-M2/P6-19-workflow-evidence.md` có các liên kết đầy đủ, gồm mốc bắt đầu và kết thúc của từng ca. [Bảng gửi Kiệt](https://github.com/LqHung06/GradStudio/pull/99#issuecomment-8260002298) · [Run đỏ #48](https://github.com/LqHung06/GradStudio/actions/runs/47135936771/job/144357916448#step:5:1) · [Run xanh #49](https://github.com/LqHung06/GradStudio/actions/runs/47138000914/job/144365326556#step:5:1)
