# GradStudio – Tổng hợp yêu cầu nghiệp vụ đã được Product Owner xác nhận

## 1. Booking không có makeup (G7–G8)

Khi gói không bao gồm makeup và khách không chọn thêm makeup, lúc booking chuyển sang trạng thái **Đã đặt lịch**:

- Chỉ tạo hai công việc: Chụp ảnh và Chỉnh ảnh.
- Không tạo công việc Makeup, không yêu cầu phân công nhân viên makeup và không kiểm tra trùng lịch nhân viên makeup.
- Tính thời điểm nhắc lịch theo giờ bắt đầu chụp ảnh.

## 2. Kiểm tra trùng lịch và hiển thị lịch hẹn (G5–G7)

- Tại bước kiểm tra lịch/tư vấn, phải hiển thị bằng chữ lý do trùng lịch và đề xuất khung giờ thay thế.
- Ví dụ: ca 09:00 bị trùng do Mai bận 08:00–12:00. Admin kiểm tra ca 14:00 và tư vấn cho Linh.
- Sau khi khách đồng ý, màn hình **Lịch của tôi** phải hiển thị rõ lịch đã chốt, trạng thái booking, gói dịch vụ, giá, tiền cọc 30% và số tiền còn lại.
- Với ví dụ GS-1024, lịch đã chốt gồm makeup 13:00–14:00 và chụp ảnh 14:00–16:00.
- Không bắt buộc hiển thị lại lý do trùng lịch trên phiếu lịch hẹn của khách.
- Không bắt buộc gạch bỏ ca 09:00 trên timeline; có thể triển khai nếu muốn.
- Lịch sử tư vấn vẫn được lưu trong hội thoại để khách xem lại.

## 3. Thông báo nhắc lịch (G7)

- Bắt buộc tính thời điểm nhắc lịch theo mốc bắt đầu sớm nhất thực tế của booking và nêu rõ mốc này cùng giờ bắt đầu trong nội dung nhắc.
- Có makeup: tính theo giờ bắt đầu makeup.
- Không có makeup: tính theo giờ bắt đầu chụp ảnh.
- Tên nhân viên và phòng chụp là thông tin bổ sung, không bắt buộc.
- Email nhắc lịch có thể sử dụng cùng nội dung với thông báo trong tài khoản.

### Mẫu nội dung đã được PO xác nhận

> Nhắc lịch GS-1024 ngày 24/10/2026: makeup 13:00–14:00 với Mai, chụp 14:00–16:00 với Tuấn tại Phòng B.

## 4. Makeup và thuê trang phục theo gói (G3–G6)

- Tất cả các gói đều có thể cho khách chọn thêm Makeup và Thuê trang phục khi gửi yêu cầu đặt lịch.
- Không tính thêm tiền cho hai dịch vụ này; giá booking bằng giá gói.
- Các dịch vụ bổ sung được ghi nhận trong booking để Admin sắp xếp nhân sự và trang phục.
- Nếu gói đã bao gồm makeup hoặc khách chọn thêm makeup, Admin phải phân công thợ makeup và hệ thống phải kiểm tra trùng lịch của nhân viên đó. Khi booking chuyển sang Đã đặt lịch, tạo công việc makeup cùng công việc chụp ảnh và chỉnh ảnh.
- Nếu booking không có makeup, áp dụng mục 1.
- Thuê trang phục chỉ cần ghi nhận, không kiểm tra trùng lịch trang phục.
- Việc kiểm tra trùng lịch chỉ áp dụng đối với nhân sự và phòng.

## 5. Checklist rà soát hệ thống

- [ ] Tạo công việc theo dịch vụ thực tế của booking.
- [ ] Không bắt buộc phân công hoặc kiểm tra lịch makeup khi booking không có makeup.
- [ ] Hiển thị lý do trùng lịch bằng chữ và đề xuất giờ thay thế tại bước tư vấn.
- [ ] Hiển thị đầy đủ thông tin lịch hẹn đã chốt trên màn Lịch của tôi.
- [ ] Lưu lịch sử tư vấn trong hội thoại.
- [ ] Tính nhắc lịch theo mốc bắt đầu sớm nhất thực tế.
- [ ] Nội dung nhắc lịch nêu rõ mốc sớm nhất và giờ tương ứng.
- [ ] Rà soát nội dung nhắc lịch trong tài khoản và email.
- [ ] Rà soát khả năng chọn thêm Makeup và Thuê trang phục ở các gói.
- [ ] Không cộng thêm phí makeup và thuê trang phục.
- [ ] Phân công và kiểm tra trùng lịch thợ makeup khi booking có makeup.
- [ ] Chỉ ghi nhận thuê trang phục, không kiểm tra trùng lịch trang phục.

## 6. Phạm vi và lưu ý

Tài liệu tổng hợp bốn nội dung từ hai lượt hỏi đáp với Product Owner do nhóm cung cấp. Checklist dùng để đối chiếu hệ thống hiện tại, không phải danh sách lỗi đã được xác minh trong mã nguồn. Các nội dung được PO xác nhận là tùy chọn không được xem là yêu cầu bắt buộc.
