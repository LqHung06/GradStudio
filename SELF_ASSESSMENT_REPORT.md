# SELF_ASSESSMENT_REPORT.md — Báo cáo tự đánh giá PA#4

- **Học phần:** CSC13008 — Phát triển Ứng dụng Web (Web Application Development)
- **Đồ án:** PA#4 — Back end in Express (GradStudio)
- **Nhóm sinh viên:**
  - Lê Quốc Hưng (`24120184`), TV1, nền Express/PostgreSQL, G2/G8/G11 và đóng gói.
  - Lê Công Minh Nhựt (`24120211`), TV3, hội thoại, lịch, G4–G6 Admin và G10.
  - Đặng Hoàng Tuấn Kiệt (`24120354`), TV2, G1/G3/G6 Customer/G7/G9, thanh toán, nhắc lịch và gallery.
- **Ứng viên dùng để đối chứng:** `c8f72391c09cdcf4ea658aa32508e95ffb9a9836`, `origin/main` sau PR #64.
- **Điểm nhóm tự nhận:** **91 / 100 điểm**.
- **Tên zip PA4 theo tổng hiện tại:** `24120184-24120211-24120354_91.zip`.

## Bảng tự đánh giá theo rubric PA#4

| # | Tiêu chí (Rubric Criterion) | Điểm tối đa | Điểm tự nhận | Bằng chứng cụ thể | Phần chưa xong hoặc chưa xác minh |
|---:|---|---:|---:|---|---|
| 1 | The contract, served | 15 | **14** | [Bảng endpoint](docs/api/README.md), [kiểm tra contract](tools/contract-check.mjs) và [BACKEND.md §5](BACKEND.md#5-rules-and-checks). Bản `c8f7239` đạt 153/153 ví dụ tĩnh và HTTP từ seed riêng, phủ 41/41 endpoint. [PR #64](https://github.com/LqHung06/GradStudio/pull/64) đưa `GS-1019.requestedTime` về `null`, file 11 đạt 4/4. | Chưa đối chứng riêng mọi trường thiếu, sai kiểu và biên ở toàn bộ POST/PUT/PATCH ngoài các ví dụ và test hiện có. |
| 2 | The rules R1–R9 | 15 | **13** | [R1–R9 trong BACKEND.md §5](BACKEND.md#5-rules-and-checks), [R4 tranh chỗ](server/test/reservation.test.mjs), [R7 đổi/hủy](server/test/admin-bookings.test.mjs), [R8 xác minh kết quả](server/test/gateway.test.mjs) và [R9 SMTP](server/test/reminders.test.mjs). Kiệt ghi hai giao dịch Sandbox với `APP_NOW` trống, Nhựt kiểm Mailpit gửi một lần đúng hạn. [Lượt Sandbox](BACKEND.md#81-cổng-thanh-toán-vnpay-sandbox-r3-r4-r6-r8) · [M6 TV3](AI-LOG.md#L2004) | Để lại hai điểm vì tệp `marking.env` bàn giao chưa được TV3 kiểm. R8 được tính khi cấu hình nộp chạy được trong môi trường chấm. |
| 3 | The whole flow on the real API | 10 | **9** | [Routes React](client/src/routes/), [luồng G1–G11 và restart M6](AI-LOG.md#L2004) và [hai khoản Sandbox cùng cây runtime](AI-LOG.md#L2024). Bản build trên `c8f7239` mở qua Vite preview, Thảo đăng nhập HTTP `200` rồi vào danh sách hội thoại qua Express. | Chưa đi lại G1–G11 từ `client/dist/` trong zip PA4 của Hưng với tệp chấm cuối. |
| 4 | Structure, database and seed | 5 | **5** | [Module cấu hình](server/src/config.mjs), [schema PostgreSQL](server/db/schema.sql), [seed](server/src/seed.mjs), [BACKEND.md §2](BACKEND.md#2-how-to-run-it) và [đối chứng TV1](https://github.com/LqHung06/GradStudio/pull/63#pullrequestreview-6258555083). M7 dùng `.env` thử riêng, seed hai lượt giữ ID của 7 booking, 17 job, 144 ảnh trên 23 bảng. | Dữ liệu nghiệp vụ được so tại M6. Các trường sinh lại khi seed như salt mật khẩu, storage key của ảnh và timestamp mặc định được ghi riêng. |
| 5 | Sign-in, JWT and roles | 10 | **9** | [Auth middleware](server/src/auth/middleware.mjs), [test auth và role](server/test/auth-admins-settings.test.mjs) và [BACKEND.md §7](BACKEND.md#7-sign-in). Có đối chứng đăng nhập đủ 7 demo account, lỗi đăng nhập đồng nhất, token không hợp lệ/hết hạn, logout thu hồi phiên, phạm vi role và UI báo tiếng Việt khi khóa ký đổi. | Chưa lập ma trận gửi mọi biến thể token lỗi tới từng route bảo vệ trên bản đóng gói. |
| 6 | The five security flaws S1–S5 | 15 | **14** | [Bảng S1–S5 và lệnh kiểm](BACKEND.md#5-rules-and-checks), [test bảo mật](server/test/security.test.mjs), [test upload và xem ảnh](server/test/uploads.test.mjs) và [test scope booking](server/test/bookings.test.mjs). M7 rà 562 commit và 921 blob reachable theo bộ mẫu bí mật đã ghi. Test 42/42 giữ nguyên. | Chưa chạy tổ hợp mọi tham số search/filter/sort theo ma trận chấm. Chờ rà thêm chính zip PA4 để kiểm loại tệp runtime. |
| 7 | Tests | 10 | **9** | [Bộ HTTP test](server/test/README.md) có ca cho 14 mã. `npm test` trên DB trống và mạng nội bộ qua 42/42 trong 49,3 giây. [Đỏ R1 `3413322`](https://github.com/LqHung06/GradStudio/commit/3413322), [đỏ giữ chỗ `794ae88`](https://github.com/LqHung06/GradStudio/commit/794ae88) và [đỏ R9 `8e97ad5`](https://github.com/LqHung06/GradStudio/commit/8e97ad5) có trước các sửa triển khai tương ứng. | Chưa phát lại riêng mọi file đúng bản test đầu tiên từ từng SHA đỏ trên mã cuối trong lượt M7. |
| 8 | The brief and the rules file | 5 | **5** | [AGENTS.md](AGENTS.md) ghi contract, red test trước code, PostgreSQL 17, thư viện, biến môi trường, giới hạn install script và mục NEVER. [brief.md](brief.md) giữ các yêu cầu PA4 theo thứ tự, gồm prompt M6 và prompt M7 tại mục 83. | Trong lượt M7 đã đối chiếu nguyên văn prompt M7 với mục 83. |
| 9 | AI-LOG.md | 10 | **9** | [Nhật ký PA4](AI-LOG.md#L1244) có Tool/Request/Changed/Rejected/Checked và commit khi có. [Mục 69](AI-LOG.md#L1759) ghi probe mất mốc nhận do chờ auth DB, sửa rồi qua 6/6. [Mục 71](AI-LOG.md#L1794) ghi test đỏ gửi nhắc cũ khi đổi lịch, cách chữa và ca đối chứng. Mục 83 ghi kiểm diff test cho M7. | Một số mục lịch sử chỉ dẫn log kiểm tạm trên máy thành viên. Lượt M7 chưa đối chiếu lại mọi log ngoài repo. |
| 10 | Commit history | 5 | **4** | Các PR contract [#45](https://github.com/LqHung06/GradStudio/pull/45), [#46](https://github.com/LqHung06/GradStudio/pull/46), [#49](https://github.com/LqHung06/GradStudio/pull/49) và PR test [#48](https://github.com/LqHung06/GradStudio/pull/48), [#50](https://github.com/LqHung06/GradStudio/pull/50), [#52](https://github.com/LqHung06/GradStudio/pull/52), [#53](https://github.com/LqHung06/GradStudio/pull/53) theo dấu triển khai ở [#51](https://github.com/LqHung06/GradStudio/pull/51), [#55](https://github.com/LqHung06/GradStudio/pull/55) và [#56](https://github.com/LqHung06/GradStudio/pull/56). Ví dụ R9 [sửa `a8367a6`](https://github.com/LqHung06/GradStudio/commit/a8367a6) tiếp nối commit đỏ. | Chưa xác minh mọi yêu cầu assistant có commit nền tách riêng. Chờ đối chiếu `.git` và `git log --all` trong zip PA4. |
| | **Tổng** | **100** | **91** | | |

## Đối chứng bổ sung ngày 10/12

Lượt bổ sung chạy từ `f3c7241` với diff TV3 chờ duyệt trên `fix/pa4-tv3-po-20261210`. Nền runtime tích hợp của nhóm trên `origin/main` là `c8f7239`. Bằng chứng M6 trong bảng gắn với SHA đã ghi ở từng dòng.

- R8 và G10. Chrome qua React build, Express và PostgreSQL 17 hiển thị “Nhận sau hạn”, thực thu và ghi chú hoàn tiền cho cả 30% và 70%. Phát lại mỗi kết quả chỉ có một dòng đối soát. Tổng đã thanh toán giữ 0đ trên GS-1023 và 540.000đ trên GS-1017. Lượt kiểm dùng kết quả ký bằng khóa fixture.
- R4. Cọc 540.000đ đã nhận khi lịch bị trùng giữ ở GS-1023. Cọc lại trả `409`. Đổi sang giờ trống trả `200`, giữ cùng mã, sinh 3 job và 1 nhắc. Chi tiết và kết quả của khách đã hiện số tiền. Kiệt bổ sung số tiền vào thông báo trong Lịch chụp của tôi.
- R8 chờ bản tích hợp TV2. Hai POST đồng thời còn trả `201/201` và khách chưa tìm lại được giao dịch chờ từ booking sau F5 hoặc ở tab mới. Hai lượt VNPAY Sandbox với `APP_NOW=` sẽ chạy trên ứng viên có sửa TV2 và tệp chấm. [Nhật ký và bàn giao TV3](AI-LOG.md#L2063)

## Phần nhóm còn chờ khi chốt

- Hưng cung cấp zip PA4 và SHA đóng gói. TV3 sẽ kiểm manifest, lịch sử, hai lockfile, `client/dist/` và chạy từ thư mục giải nén.
- Kiệt bàn giao `marking.env` riêng. TV3 cần đối chiếu tên biến, xác nhận `APP_NOW=` có hiệu lực khi ghép cấu hình và chạy hai khoản qua VNPAY Sandbox. Kết quả hiện có nằm trong [BACKEND.md §8](BACKEND.md#8-payments-and-reminders).
- Mục 9 có link bài PO nhóm đã lưu và chỉ rõ permalink còn thiếu. Bảng tự chấm dùng bố cục báo cáo PA3 đã có và 10 dòng rubric PA4. Lượt này chưa có mẫu PA4 gốc từ Course documents trên Classroom để so định dạng. [Product owner decisions](BACKEND.md#9-product-owner-decisions)
