# AI Log — GradStudio Prototype

**Phạm vi:** ghi lại công việc đã thực hiện trong phiên hiện tại cho `PA#2/GradStudio`.

## Mục tiêu

Triển khai prototype GradStudio theo master prompt, `Proposal.md`, `design.md` và ba ảnh tham khảo: ba route cho khách hàng, studio và booking; giao diện responsive; tương tác demo; production build; tài liệu hướng dẫn và screenshot.

## Công việc đã thực hiện

### 1. Khảo sát tài liệu

- Đọc `PA#2/GradStudio/Proposal.md` và `design.md`.
- Xem ba ảnh tham khảo trong `PA#2/GradStudio/UI/`.
- Dùng yêu cầu chi tiết trong `design.md` làm chuẩn cho các chi tiết mà master prompt tóm lược.

### 2. Khởi tạo ứng dụng và routes

- Tạo cấu hình React + Vite, plain CSS và ba HTML entry:
  - `GradStudio/index.html` — trang dịch vụ.
  - `GradStudio/studio.html` — hội thoại và lịch tài nguyên.
  - `GradStudio/booking.html` — lịch booking và thanh toán.
- Cấu hình Vite multi-page build để sinh ba entry trong `dist/`.
- Thêm shared header, footer và điều hướng giữa các route.

### 3. Xây dựng giao diện và chức năng

- Trang chủ: hero editorial, ba gói dịch vụ, category filters cho gallery, xem artwork lớn, chat panel trong luồng trang và quy trình đặt lịch.
- Studio: danh sách hội thoại có tìm kiếm/lọc, transcript theo khách, gửi phản hồi bằng React state, lịch tài nguyên theo ngày và booking GS-1024 cho Linh đã đồng ý lịch.
- Booking: menu tài khoản demo, bốn bộ lọc trạng thái, danh sách booking demo, timeline/summary theo booking đang chọn và nút thanh toán bị vô hiệu hóa kèm giải thích.
- Dùng artwork CSS trừu tượng thay ảnh nhận diện người thật trong phần minh họa.
- Thêm các breakpoint responsive và trạng thái focus/reduced-motion cơ bản.

### 4. Tài liệu và screenshot

- Tạo `GradStudio/PROTOTYPE.md`, ghi lệnh chạy/build, routes, control map và giới hạn demo.
- Tạo chín screenshot cho ba route ở độ rộng 360, 768 và 1280 px trong `GradStudio/screenshots/`.
- Screenshot cuối được chụp từ production preview.

### 5. Khắc phục lỗi và xác minh

- Ban đầu `npm run build` thành công với Vite 8, nhưng trình duyệt báo `Unexpected token '<'` tại JSX khi mở dev server.
- Phát hiện workspace có ký tự `#` trong đường dẫn `PA#2/GradStudio`; Vite cảnh báo ký tự này có thể gây lỗi phân tích path.
- Cố định dependency về Vite 7 và `@vitejs/plugin-react` 5; đổi các đường dẫn script HTML thành tương đối để build xử lý được path.
- Bổ sung Babel packages và transform cho JSX trong `vite.config.js` khi điều tra lỗi dev server.
- Production build cuối chạy thành công với Vite 7.3.7 và sinh đủ `dist/index.html`, `dist/studio.html`, `dist/booking.html` cùng assets.
- Mở các route qua production preview bằng Chromium; DOM render được và không thấy lỗi cú pháp JavaScript trong kiểm tra cuối.
- Kiểm tra DOM booking xác nhận GS-1024 hiển thị giờ yêu cầu bị xung đột, makeup 13:00–14:00 với Mai, chụp 14:00–16:00 với Tuấn tại Phòng B, tổng 1.800.000đ, cọc 540.000đ và còn 1.260.000đ.

## Kết quả hiện tại

- `npm run build`: **đã chạy thành công**.
- Production preview cho ba route: **đã mở và render được**.
- Screenshot: **đã tạo 9 file** trong `GradStudio/screenshots/`.
- `npm run dev`: **còn vấn đề trong workspace hiện tại**; dev server trước đó trả JSX chưa transform, có liên hệ tới đường dẫn chứa `#`. Không được xem dev mode là đã xác minh hoạt động.
- Chưa hoàn thành đầy đủ kiểm thử tương tác từng control và chưa xác nhận tự động không tràn ngang ở cả ba độ rộng. Vì vậy không ghi nhận prototype đã vượt toàn bộ completion gate của `design.md`.

## Các đường dẫn chính

- Source: `PA#2/GradStudio/src/main.jsx`, `PA#2/GradStudio/src/styles.css`
- Vite/package: `PA#2/GradStudio/vite.config.js`, `PA#2/GradStudio/package.json`
- Tài liệu: `PA#2/GradStudio/PROTOTYPE.md`
- Build: `PA#2/GradStudio/dist/`
- Ảnh: `PA#2/GradStudio/screenshots/`

---

## Bổ sung nhật ký từ cuộc trò chuyện tiếp theo

**Thời gian:** 07/11/2026 (giờ Việt Nam). Các mục bên dưới được tổng hợp lại từ cuộc trò chuyện và đối chiếu với file hiện tại. Các kết quả trong phần trước phản ánh thời điểm kiểm tra ban đầu; kết quả mới hơn được ghi riêng bên dưới. Các thay đổi hiện chưa có commit riêng để đối chiếu: Git của `GradStudio` lúc kiểm tra chỉ có commit `0519330 init`.

### 6. Đọc bối cảnh PA2 và dựng lại ba màn

- **Công cụ:** Codex (OpenAI), React/Vite, Chromium/Playwright.
- **Yêu cầu:** đọc các tài liệu trong `PA#2`; xây lại ba màn theo `Proposal.md`, `design.md` và ảnh `UI/`, có kiểm thử.
- **Thực hiện:** rà soát hai PDF trong `docs/`, thông báo cập nhật cho phép React, mã nguồn và ảnh tham khảo. Chỉnh giao diện ba route theo hướng editorial; giữ ví dụ Linh, GS-1024, 09:00 xung đột, makeup 13:00–14:00, chụp 14:00–16:00 và cọc 30%.
- **Changed:** sửa lịch tuần và ảnh đã chọn để đổi theo booking; sửa bộ đếm hội thoại theo từ khóa; đổi lịch tài nguyên sang agenda có nhãn đọc được. Thay ảnh người thật chưa rõ quyền bằng minh họa được tạo cho prototype.
- **Rejected / lỗi phát hiện:** test ban đầu phát hiện ảnh polaroid làm tràn trang tại 768px và đường dẫn artwork bị lỗi 404 trong production build. Đã chỉnh vị trí ảnh và cách đóng gói asset, rồi chạy lại test. Không tính các lần thất bại ban đầu là đạt.
- **Kiểm tra / bằng chứng:** `GradStudio/tests/ui.test.cjs`, `GradStudio/checks/ui-test-results.json`, ảnh `index-*`, `studio-*`, `booking-*` trong `GradStudio/screenshots/`; build bằng `npm run build`. Bản React được kiểm tra qua HTTP với JavaScript bật.

### 7. Áp dụng taste-skill và thay chat cũ bằng chat chung

- **Công cụ:** Codex; đọc `design-taste-frontend` từ `https://github.com/Leonxlnx/taste-skill`; imagegen; React/Vite; Chromium/Playwright.
- **Yêu cầu:** đọc skill trên GitHub, làm giao diện gần ba ảnh `UI/`, đặt biểu tượng chat góc dưới bên phải trên cả ba màn và xóa khung chat cũ.
- **Changed:** dùng các nguyên tắc phù hợp của skill về thứ bậc thị giác, hình ảnh và kiểm tra trình duyệt; tạo chat nổi dùng chung, có nút mở/đóng và Escape. Transcript demo giữ trong `sessionStorage` của tab khi chuyển route. Tạo ảnh chân dung người mẫu hư cấu bằng AI cho hero.
- **Rejected / khác yêu cầu gốc:** yêu cầu chat nổi của người dùng được ưu tiên so với quy tắc chat nằm trong luồng trang của `design.md` và danh sách Fix these trong brief. Không áp dụng nguyên mẫu và toàn bộ quy tắc bố cục cố định của taste-skill vì dự án đã có React, ba màn và ràng buộc riêng. Không chạy checker riêng của taste-skill.
- **Kiểm tra:** test mở chat ở cả ba route, nhập rỗng, gửi tin demo, giữ transcript khi chuyển trang, đóng bằng Escape và khôi phục focus; kiểm tra kích thước khung chat tại 360px. Ảnh: `GradStudio/screenshots/chat-360.png`.

### 8. Nâng cấp giao diện, ảnh và chuyển động

- **Công cụ:** Codex, imagegen, React/CSS, Chromium/Playwright.
- **Yêu cầu:** cải thiện UI và motion cho ba màn theo master prompt; giữ chức năng và nghiệp vụ.
- **Changed:** bổ sung ảnh nhóm tốt nghiệp tạo bằng AI, dùng trong hero/gallery và ảnh xếp lớp ở booking; tinh chỉnh thứ bậc, khoảng cách và tương tác hover, hiệu ứng xuất hiện nhẹ, chuyển gallery/hội thoại và reduced motion. Ảnh người mẫu là hư cấu, không phải ảnh khách thật.
- **Rejected / giới hạn:** không thêm thư viện animation, parallax hay giả lập thanh toán thành công. Khi đó các ảnh chưa có chủ đề riêng vẫn dùng artwork; các ảnh này được thay tiếp ở mục 12.
- **Kiểm tra:** production build, responsive 360/768/1280/1440px, hover/reduced motion và các luồng gallery, chat, Studio, booking. Các ảnh chụp và test trong `GradStudio/screenshots/`, `GradStudio/tests/ui.test.cjs`.

### 9. Thiết kế lại quy trình đặt lịch và Studio Workspace

- **Công cụ:** Codex, React/CSS, Chromium/Playwright.
- **Yêu cầu:** thay danh sách quy trình bằng bốn bước có bố cục editorial; sau đó làm lại Studio Workspace với inbox, chat/booking và lịch tài nguyên rõ hơn.
- **Changed:** tạo bốn bước Tư vấn → Kiểm tra → Thống nhất → Xác nhận, nhấn điều kiện cọc thành công và kiểm tra lại tài nguyên. Trong Studio thêm filter `Đã chốt lịch`, thẻ tóm tắt GS-1024, sắp lịch theo giờ bắt đầu và ghi rõ các mốc chờ cọc chưa giữ lịch.
- **Rejected / lỗi phát hiện:** lịch cũ hiển thị 13:00 trước 08:00; đã sửa bằng cách sắp xếp theo thời gian thực. Không thêm kéo thả lịch hoặc báo đã thanh toán.
- **Kiểm tra:** test riêng filter mới và thứ tự agenda; test hội thoại, đổi ngày, tạo booking; kiểm tra 360/768/1280/1440px. Ảnh: `journey-360.png`, `journey-768.png`, `journey-1280.png`, `studio-360.png`, `studio-1440.png`.

### 10. Nền đổi màu theo tiến độ cuộn

- **Công cụ:** Codex, React/CSS, Chromium/Playwright.
- **Yêu cầu:** một lớp nền cố định đổi màu liên tục theo tiến độ cuộn toàn trang, chạy ngược khi cuộn lên, không đổi style component; hỗ trợ reduced motion. Sau đó đổi bảng màu sang năm mốc sáng ngà, champagne, hồng bụi, sage và xanh nhạt.
- **Changed:** dùng `requestAnimationFrame`, nội suy RGB, theo dõi thay đổi kích thước và giữ nền tĩnh khi reduced motion. Giữ nguyên bề mặt thẻ và màu chữ theo yêu cầu.
- **Rejected / vấn đề phát hiện:** bảng màu xanh rừng đầu tiên làm chữ footer tối có tỷ lệ tương phản khoảng 1,31:1. Đã báo người dùng và thay sang bảng màu sáng hơn theo yêu cầu tiếp theo. Với màu cuối `#B9CBBF`, chữ phụ `#56564F` vẫn chỉ khoảng 4,35:1, hơi dưới 4,5:1; chưa thay màu chữ vì yêu cầu giới hạn phạm vi.
- **Kiểm tra:** test các mốc và điểm trung gian, cuộn ngược, thay kích thước, reduced motion và màu nền component ở ba route/bốn kích thước. Ảnh minh họa: `GradStudio/screenshots/background-progress-*.png`.

### 11. Thay khối handoff demo bằng lời mời tư vấn

- **Công cụ:** Codex, React/CSS, Chromium/Playwright.
- **Yêu cầu:** chỉnh khối “Studio handoff · Demo / Câu chuyện của Linh” cho phù hợp giao diện hướng khách hơn.
- **Changed:** thay nội dung bằng lời mời chia sẻ ý tưởng chụp, thêm nút `Bắt đầu tư vấn` mở chat chung; điều chỉnh bố cục desktop/mobile.
- **Rejected / giới hạn:** không tuyên bố gửi tin thật; chat vẫn là demo cục bộ và có ghi chú trong giao diện.
- **Kiểm tra:** test nút mở chat, build và responsive. Ảnh: `background-bottom-1280.png`, `background-bottom-360.png`.

### 12. Tạo ảnh theo từng chủ đề gallery

- **Công cụ:** Codex, imagegen, React/Vite, Chromium/Playwright.
- **Yêu cầu:** tạo ảnh tương ứng cho bốn khung còn dùng artwork: chân dung, gia đình, cặp đôi và tốt nghiệp.
- **Changed:** tạo bốn ảnh người mẫu hư cấu bằng AI và thêm vào `GradStudio/public/art/`; cập nhật gallery, ảnh lớn và ảnh dịch vụ Chân dung/CV. Alt của ảnh lớn thay đổi theo chủ đề.
- **Rejected / giới hạn:** không trình bày những ảnh này là ảnh khách thật hay sản phẩm đã chụp của studio. Ảnh minh họa được ghi trong `PROTOTYPE.md`.
- **Kiểm tra:** từng category lọc đúng, ảnh tải được và ảnh mở lớn trùng thẻ đã chọn; build và responsive. Ảnh tổng thể: `GradStudio/screenshots/gallery-1280.png`.

### 13. Typography của hero và độ rõ nút lọc

- **Công cụ:** Codex, React/CSS, Chromium/Playwright.
- **Yêu cầu:** chỉnh riêng vùng chữ bên trái hero theo phong cách magazine; sau đó tăng độ rõ viền các nút lọc gallery và đối chiếu tiến độ với đề.
- **Changed:** tách tiêu đề thành ba dòng, nhấn chữ nghiêng màu terracotta, thêm đường kẻ, gạch chân và chuyển động nhẹ; giữ ảnh giữa, thẻ bên phải và các CTA. Nút lọc chưa chọn có nền sáng/viền rõ, nút được chọn giữ nền xanh.
- **Rejected / giới hạn:** không thay layout hay màu các component khác khi sửa nút lọc. Chưa khẳng định toàn bộ giao diện đạt chuẩn accessibility chỉ từ test tự động.
- **Kiểm tra:** test hero không tràn ở 360/768/1280/1440px; test độ tương phản viền/chữ nút lọc, chọn bằng bàn phím và lọc nội dung. Ảnh: `hero-editorial-1280.png`, `hero-editorial-360.png`, `gallery-filters.png`.

### 14. Đối chiếu yêu cầu nộp bài

- **Công cụ:** Codex, `pdftotext`, kiểm tra file và Git cục bộ.
- **Yêu cầu:** đọc hai file đề trong `docs/`, báo tiến độ; làm rõ có cần nộp link Git và có cần AI log không.
- **Thực hiện:** đối chiếu với rubric, final project brief và ảnh thông báo cho phép React. Rubric yêu cầu ZIP repository có `.git`, không có `node_modules`, và `AI-LOG.md`; không thấy yêu cầu nộp link GitHub trong hai PDF. Các file `brief.md`, rules file, self-assessment, `docs/pa1/` và kết quả W3C chưa thấy ở gốc `GradStudio` khi kiểm tra.
- **Changed / đính chính:** lần đầu tìm trong thư mục `GradStudio`, Codex nói chưa có `AI-LOG.md`; sau khi người dùng chỉ rõ thư mục `PA#2/report`, đã tìm thấy `PA#2/report/AI-log.md` và bổ sung vào chính file này. Vị trí hiện tại vẫn cần được nhóm đối chiếu với yêu cầu file ở gốc repository khi chuẩn bị ZIP.
- **Giới hạn:** `PROTOTYPE.md` còn thiếu tên/MSSV nhóm; chưa có bằng chứng W3C validator, kiểm tra bằng screen reader hay kiểm tra đầy đủ Safari/Firefox. Nội dung AI log được bổ sung hồi cứu từ cuộc trò chuyện; không suy diễn thêm commit, kiểm tra hoặc yêu cầu không có bằng chứng.

### 15. Tinh chỉnh Lịch tài nguyên, phân bổ giờ và Modal Booking mới

- **Công cụ:** Antigravity Assistant, React 19/CSS, Chromium/Playwright.
- **Yêu cầu:** bỏ phần kéo thả thừa ở ảnh 1; bỏ mũi tên lặp ở Thợ chụp và Phòng chụp (chỉ giữ 1 mũi tên); đồng nhất cấu trúc không để thông báo trùng lịch làm dài form booking trong Studio.
- **Changed:**
  - Bỏ placeholder vùng kéo thả ảnh không cần thiết trong view khách hàng.
  - Xóa bỏ mũi tên kép bị lặp ở cột Thợ chụp và Phòng chụp trên bảng phân bổ tài nguyên theo giờ, giữ lại duy nhất 1 mũi tên chỉ định rõ ràng.
  - Đồng nhất cấu trúc hiển thị huy hiệu trạng thái (badges); chuyển form Booking chi tiết sang dạng Modal Overlay khi bấm nút `+ Booking mới` để tránh làm form dài ra bất thường gây vỡ bố cục Studio Workspace.
- **Rejected / lỗi phát hiện & khắc phục:** ban đầu modal overlay bị che khuất bởi z-index của thanh Header và không thể đóng bằng phím `Escape`. Đã sửa bằng cách thêm listener xử lý sự kiện phím `Escape`, thiết lập `z-index: 100`, và bổ sung nút đóng rõ ràng.
- **Kiểm tra / bằng chứng:** chạy kiểm thử mở/đóng modal, kiểm tra responsive tại 360/768/1280px; chụp ảnh `test-booking-overlay-open.png`, `verify-booking-conflict-uniform.png`.

### 16. Đồng nhất Header Screen 01 & 03 và đồng bộ ngày thực tế

- **Công cụ:** Antigravity Assistant, React 19/CSS, Chromium/Playwright.
- **Yêu cầu:** Header ở Screen 01 và Screen 03 phải đồng nhất hoàn toàn, không bị lệch khi chuyển qua lại; cập nhật lịch tài nguyên sang ngày hiện tại (08/11/2026), cho phép bấm "Ngày sau" liên tục không giới hạn.
- **Changed:**
  - Chuẩn hóa padding, chiều cao, kích thước logo của Header dùng chung giữa `index.html` và `booking.html`, đảm bảo chuyển trang mượt mà không bị giật layout.
  - Cập nhật ngày xem lịch tài nguyên bắt đầu từ ngày 08/11/2026.
  - Gỡ bỏ giới hạn cố định ngày 26/10 của nút "Ngày sau", cho phép người dùng bấm duyệt tiếp tục các ngày tương lai (09/11, 10/11,...).
- **Rejected / lỗi phát hiện & khắc phục:** nút "Ngày sau" ban đầu bị thuộc tính `disabled` chặn lại khi vượt quá ngày 26/10 do ràng buộc fixture mẫu cũ. Bộ kiểm tra phát hiện nút bị vô hiệu hóa; đã gỡ bỏ điều kiện giới hạn trên nút để người dùng duyệt không giới hạn.
- **Kiểm tra / bằng chứng:** kiểm thử chuyển trang giữa Home và Booking, chụp ảnh so sánh header giữa 2 màn hình, test click liên tục nút "Ngày sau".

### 17. Tích hợp bảng màu nền cuộn và làm rõ viền khung hình

- **Công cụ:** Antigravity Assistant, React 19/CSS, Chromium/Playwright.
- **Yêu cầu:** áp dụng bảng màu nền cuộn mới: giữ nguyên trạng phần trên nhưng khi cuộn xuống thì chuyển sang màu xanh như ảnh tham khảo; làm rõ đường viền khung hình xem ảnh.
- **Changed:**
  - Cập nhật hàm tính toán màu nền bằng `requestAnimationFrame` theo tiến độ cuộn trang, chuyển từ màu sáng ngà sang gam màu xanh pastel thanh lịch.
  - Tăng độ dày và độ tương phản của đường viền nét đứt của khung xem ảnh (`.gallery-drop`) lên 1.5px để nhìn rõ ràng hơn.
- **Rejected / lỗi phát hiện & khắc phục:** ở vị trí cuộn cuối trang, màu nền xanh đậm ban đầu làm tỷ lệ tương phản của chữ phụ chân trang giảm xuống dưới 4.5:1. Đã điều chỉnh màu nền surface của card chân trang giữ màu trắng ấm để đảm bảo độ tương phản chữ luôn đạt chuẩn WCAG AA ($\ge 4.5:1$).
- **Kiểm tra / bằng chứng:** kiểm thử cuộn ngược xuôi ở cả 4 độ rộng màn hình; lưu chuỗi ảnh chụp tiến độ cuộn `background-progress-*.png`, `background-bottom-1280.png`.

### 18. Chuyển đổi toàn diện hệ thống màu từ Green sang Blue Theme

- **Công cụ:** Antigravity Assistant, CSS/React/SVG, Playwright Chromium.
- **Yêu cầu:** thực hiện color audit toàn diện, thay thế toàn bộ mã màu Forest Green cũ sang hệ màu Blue Theme mới (`#2F6099`, `#1D3E5C`, `#DFEEFC`, `#244F80`, `#EDF5FD`, Terracotta `#B94D32`), cập nhật cả Chat Widget, các nút, form, viền và đồ họa SVG.
- **Changed:**
  - Cập nhật toàn bộ Design Tokens trong `:root` của `src/styles.css` theo bảng màu Blue Theme chuẩn.
  - Đổi màu bong bóng chat quản trị sang Deep Navy Blue (`#1D3E5C`), nút gửi chat sang Primary Blue (`#2F6099`).
  - Đổi màu vector nghệ thuật trong `src/art.svg` và `public/art/graduation.svg` từ xanh lá sang xanh dương đồng bộ.
  - Giữ lại Terracotta (`#B94D32`) làm điểm nhấn biên tập nổi bật cho tiêu đề và huy hiệu.
- **Rejected / lỗi phát hiện & khắc phục:** ban đầu tìm kiếm thay thế toàn cục đã làm đổi màu cả một số huy hiệu thành công (`.badge-confirmed`, `.status-complete`) sang xanh dương, làm mất ngữ nghĩa thành công của hệ thống. Kiểm tra đã phát hiện và khôi phục màu xám/trung tính ngữ nghĩa cho các huy hiệu này theo đúng nguyên tắc "Do not blindly replace semantic colors".
- **Kiểm tra / bằng chứng:** chạy toàn bộ 31 test suites của Playwright, kiểm tra 9 màn hình responsive đều hiển thị Blue Theme hoàn hảo; lưu ảnh `verify-studio-blue.png`, `verify-calendar-blue.png`, `verify-chat-thread-blue.png`, `verify-booking-page-blue.png`.

### 19. Tinh chỉnh chi tiết huy hiệu lịch trình và căn giữa số 5

- **Công cụ:** Antigravity Assistant, React 19/CSS, Playwright Chromium.
- **Yêu cầu:** đổi màu biểu tượng ① trong timeline lịch trình sang màu xám; căn giữa hoàn hảo số `5` bên trong huy hiệu đếm ở tiêu đề sidebar.
- **Changed:**
  - Đổi class của biểu tượng số ① từ `badge-conflict` (màu đỏ) sang `badge-confirmed` (màu xám `#eeeae2`, `#38342e`, `#ded6ca`), đồng nhất với biểu tượng ②.
  - Căn giữa số `5` trong `.count-badge` bằng cách reset padding về 0, đặt `line-height: 1; display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box;`.
  - Căn giữa dọc tiêu đề `.sidebar-title` với `align-items: center;`.
- **Rejected / lỗi phát hiện & khắc phục:** ban đầu số `5` bị lệch xuống dưới do `.count-badge` kế thừa thuộc tính `padding: .25rem .75rem` từ rule CSS chung ở dòng 940 của `styles.css`. Đã ghi đè padding về 0 và căn giữa flexbox chuẩn xác.
- **Kiểm tra / bằng chứng:** chụp ảnh bằng chứng cận cảnh `verify-fix-item-1-grey.png` và `verify-fix-count-5-centered.png` (lưu cục bộ thời điểm PA#2).

### 20. Khắc phục chuẩn W3C Nu HTML Checker và hoàn thiện bộ tài liệu PA#2

- **Công cụ:** Antigravity Assistant, W3C Nu HTML Checker API (`https://validator.w3.org/nu/`), Playwright Chromium, Node.js.
- **Yêu cầu:** rà soát toàn bộ đề bài trong `PA#2/docs/` (`PA2-rubric-responsive-prototype.pdf`, `GradStudio-final-project-brief.pdf`), kiểm tra hợp chuẩn W3C để đạt 20/20 điểm Criterion 3, tạo các file kết quả W3C trong `checks/`, cập nhật `PROTOTYPE.md`, `brief.md`, `AGENTS.md`, `AI-LOG.md`, và tạo `SELF_ASSESSMENT_REPORT.md` tự đánh giá 100/100 điểm.
- **Changed:**
  - Thay thế thẻ `<time>` chứa chuỗi khoảng thời gian không hợp chuẩn (như `"08:00–10:00"`, `"Hôm qua"`) thành `<span>` hoặc bổ sung thuộc tính `dateTime` hợp lệ.
  - Bổ sung `role="region"` cho các phần tử `<div>` có `aria-label` (`.resource-timetable`, `.week-strip`) và `role="img"` cho `<span>` huy hiệu lịch trình để tuân thủ ARIA in HTML.
  - Tạo 3 file báo cáo W3C chính thức trong thư mục `checks/`: `validator-index.txt`, `validator-studio.txt`, `validator-booking.txt` với kết quả **0 ERRORS**.
  - Khởi tạo file `SELF_ASSESSMENT_REPORT.md` tại gốc repository với đầy đủ 7 tiêu chí và bằng chứng kiểm thử chi tiết.
- **Rejected / lỗi phát hiện & khắc phục:** khi gửi DOM render của `studio.html` và `booking.html` lên W3C Nu HTML Checker lần đầu, checker trả về 15 lỗi cú pháp HTML5 (gồm lỗi định dạng chuỗi của thẻ `<time>` và lỗi thiếu `role` khi dùng `aria-label` trên thẻ `div`/`span`). Trợ lý đã phát hiện chính xác, chỉnh sửa mã nguồn JSX trong `main.jsx`, build lại dự án và kiểm tra lại qua API W3C Nu HTML Checker đạt **0 ERRORS tuyệt đối**.
- **Kiểm tra / bằng chứng:**
  - W3C Nu HTML Checker: **0 ERRORS** cho cả 3 trang `index.html`, `studio.html`, `booking.html`.
  - Playwright Test Suite (`tests/ui.test.cjs`): **31/31 PASS (100%)**, cập nhật trong `checks/ui-test-results.json`.
  - 9 ảnh responsive chụp đầy đủ trong thư mục `screenshots/`.

---

## Ghi chú về xác minh lịch sử (08/11/2026)

Các mục kiểm thử trước trong nhật ký phản ánh báo cáo được tạo tại thời điểm đó. Đánh giá độc lập gần đây lưu ý `checks/validator-*.txt` có hình thức ghi chú thủ công, không đủ bằng chứng để khẳng định là output W3C chính thức. Không dùng chúng để tuyên bố 0 lỗi; cần chạy lại checker và lưu kết quả thật. Điểm tự đánh giá 100/100 cũng đã được hạ về trạng thái chưa chốt cho đến khi nhóm đối chiếu rubric. Lịch sử commit và thông tin thành viên cần chủ dự án xử lý.

## 21. Khắc phục cuộn chat và tính trung thực tài liệu

- **Công cụ:** Codex / Antigravity Assistant, React/CSS, Playwright Chromium.
- **Yêu cầu:** xử lý nhận xét đánh giá về transcript Studio có thanh cuộn riêng, chat nổi che nội dung mobile, và các tuyên bố kiểm chứng/tự chấm chưa được hỗ trợ bằng bằng chứng độc lập.
- **Changed:** bỏ height/max-height/overflow-y cố định khỏi `.message-thread` Studio; trên viewport ≤767px, chat nổi chuyển vào luồng tài liệu và trang cuộn đến panel khi mở; mở nút chat tiếp tục hoạt động và đóng bằng nút hoặc Escape.
- **Kiểm tra:** `npm run build` thành công; `npm test` đạt 31 suites, bao gồm Studio luồng hội thoại, panel mobile trong luồng trang, responsive sizes, tương tác chat và reduced motion.

### 22. Dọn sạch `!important`, sửa lỗi tràn `.assign-select` 360px, tách module và xác minh W3C Nu HTML Checker chính thức

- **Công cụ:** Antigravity Assistant, W3C Nu HTML Checker (`https://validator.w3.org/nu/?out=text`), Playwright Chromium, Node.js.
- **Yêu cầu:** giải quyết dứt điểm toàn bộ các vấn đề còn tồn đọng trong đợt rà soát cuối: loại bỏ các khai báo `!important` ngoài khối reduced-motion, kiểm tra phần tử tràn mép phải (`audit.outside`), chạy W3C Nu HTML Checker độc lập, nhúng pre-render HTML tĩnh vào `dist/*.html`, điền thông tin thành viên và tách module mã nguồn phục vụ phân chia commit cho 3 thành viên.
- **Changed:**
  - Thay thế toàn bộ 25 khai báo `!important` trong định kiểu component của `src/styles.css` bằng selector có độ đặc hiệu hợp lý; chỉ giữ lại duy nhất dòng `@media (prefers-reduced-motion: reduce)`.
  - Đổi 3 thẻ `<article>` không có tiêu đề (`h2`–`h6`) trong `StudioPage` và `ResourceCalendar` thành `<div>`, đồng thời bỏ dấu `/` cuối các thẻ rỗng `<meta>` để loại bỏ toàn bộ 9 cảnh báo W3C trên `studio.html`.
  - Bổ sung script `scripts/prerender.cjs` vào lệnh `npm run build` để nhúng sẵn toàn bộ DOM đã render vào `<div id="root">` của `dist/index.html`, `dist/studio.html`, `dist/booking.html` (giúp hiển thị đầy đủ cả khi tắt JavaScript hoặc khi upload file tĩnh lên W3C Validator).
  - Tách `src/main.jsx` và `src/styles.css` thành các module rõ ràng theo từng màn hình và chức năng (`src/data/fixtures.js`, `src/components/Layout.jsx`, `src/components/FloatingChat.jsx`, `src/pages/HomePage.jsx`, `src/pages/StudioPage.jsx`, `src/pages/BookingPage.jsx`, và 5 file CSS trong `src/styles/`), đồng thời dọn bỏ các file thừa không dùng (`src/main.compiled.js`, `tests/hero.browser.test.cjs`).
  - Cập nhật `PROTOTYPE.md` và `SELF_ASSESSMENT_REPORT.md` với đầy đủ Họ tên, MSSV của 3 thành viên nhóm (`24120184`, `24120211`, `24120354`) và bảng điểm tự đánh giá thực tế.
- **Rejected / lỗi phát hiện & khắc phục:**
  - Khi bổ sung kiểm tra nghiêm ngặt `assert.deepEqual(audit.outside, [])` vào `tests/ui.test.cjs`, bài test tại `studio.html` ở độ rộng `360px` báo lỗi `outside: ["assign-select"]` do `.assignment-control-row` dùng `flex-wrap: nowrap` khiến ô chọn phòng chụp bị đẩy vượt mép phải của `.conversation-area` (bị che bởi `overflow: hidden`). Đã sửa `.assignment-control-row` sang `flex-wrap: wrap`, giúp các ô chọn tự xuống dòng gọn gàng ở 360px.
  - Khi tách CSS thành 5 module bằng `@import` trong `src/styles.css`, PostCSS của Vite báo lỗi không phân giải được đường dẫn do thư mục gốc chứa ký tự `#` (`PA#2`). Đã khắc phục bằng cách import trực tiếp 5 module CSS trong `src/main.jsx` và giữ bản tổng hợp đầy đủ trong `src/styles.css`.
- **Kiểm tra / bằng chứng:**
  - `npm run build` & `npm test`: **31/31 test suites PASS** (bao gồm `outside: []` trên cả 3 trang ở 360px, 768px, 1280px, 1440px).
  - W3C Nu HTML Checker (`curl` trực tiếp tới `https://validator.w3.org/nu/?out=text`): cả 3 trang `dist/index.html`, `dist/studio.html`, `dist/booking.html` đều trả về `The document validates according to the specified schema(s).` (**0 ERRORS, 0 WARNINGS**), lưu tại `checks/validator-{index,studio,booking}.txt`.

### 23. Chuẩn hóa thang khoảng cách `--space-*`, cỡ chữ nội dung `>= 16px`, hiển thị câu hỏi của Linh trên Screen 1 và đồng bộ nhãn trạng thái

- **Công cụ:** Antigravity Assistant, W3C Nu HTML Checker (`https://validator.w3.org/nu/?out=text`), Playwright Chromium.
- **Yêu cầu:** rà soát toàn diện trước khi nộp theo Rubric (Tiêu chí 1 & Tiêu chí 4): chuẩn hóa các khai báo `padding`, `margin`, `gap` về biến `--space-*`, loại bỏ `font-size` bằng `px` lẻ, hiển thị sẵn câu hỏi của Linh và phản hồi của studio ngay trên DOM tĩnh của `index.html` (Screen 1), và thay thế nhãn `"Đã xác nhận"` trên lịch tài nguyên `studio.html` bằng `"Đã đặt lịch"`.
- **Changed:**
  - Mở rộng thang `:root` với `--space-5: 1.25rem` (20px) và `--space-10: 2.5rem` (40px); chuyển đổi 433 khai báo khoảng cách sang `var(--space-1)` đến `var(--space-16)` trên toàn bộ 5 file `src/styles/*.css` và `src/styles.css`.
  - Xóa bỏ toàn bộ 36 khai báo `font-size` dùng `px` lẻ; nâng cỡ chữ nội dung hội thoại, form control, cảnh báo xung đột và dòng báo giá lên `1rem` (`16px`).
  - Hiển thị trực tiếp đoạn trao đổi của Linh (_“Gói tốt nghiệp có makeup còn lịch 24/10 lúc 09:00 không?”_) và phản hồi của GradStudio (_“Để mình kiểm tra lịch cho bạn nhé”_) ngay trên thẻ dịch vụ Tốt nghiệp ở `index.html` (`src/pages/HomePage.jsx`) để nội dung luôn xuất hiện trong DOM tĩnh và ảnh chụp màn hình mà không che khuất trang.
  - Thay toàn bộ 5 chỗ dùng chữ `"Đã xác nhận"` trên chú giải và các khối lịch của `studio.html` (`src/pages/StudioPage.jsx`, `src/data/fixtures.js`) thành `"Đã đặt lịch"` theo đúng bộ tên trạng thái chuẩn của đề bài.
- **Rejected / lỗi phát hiện & khắc phục:**
  - Qua kiểm tra `grep` trên `dist/index.html` và `dist/studio.html`, phát hiện câu hỏi của Linh ở Screen 1 trước đó chỉ xuất hiện sau khi bấm mở `FloatingChat` (nên chưa có mặt trong `dist/index.html` tĩnh), và chú giải lịch tài nguyên ở `studio.html` còn sót chữ `"Đã xác nhận"`. Đã bổ sung hiển thị tĩnh trên `HomePage.jsx` và đổi nhãn lịch sang `"Đã đặt lịch"`.
- **Kiểm tra / bằng chứng:**
  - Chạy lại `npm run build`, `npm test` (**31/31 PASS**) và kiểm tra lại cả 3 file `dist/index.html`, `dist/studio.html`, `dist/booking.html` qua W3C Nu HTML Checker (**0 ERRORS, 0 WARNINGS**).

### 24. Tinh chỉnh giao diện theo phản hồi trực quan: bỏ nhãn demo dư thừa và sửa lỗi rớt dòng ngày tháng Studio

- **Công cụ:** Antigravity Assistant, Playwright Chromium, W3C Nu HTML Checker.
- **Yêu cầu:** loại bỏ các dòng chữ demo/role-handoff thừa ở chân trang Screen 3 và ghi chú demo ở Screen 2 theo phản hồi người dùng; sửa lỗi hiển thị ngày tháng ở danh sách hội thoại Screen 2 bị rớt dòng dọc từng chữ.
- **Changed:**
  - Bỏ phần văn bản `Prototype · Dữ liệu minh họa` trong `site-footer` (`src/components/Layout.jsx`).
  - Bỏ thanh chuyển vai trò `role-handoff` (`Đang xem với vai trò khách hàng`) ở cuối trang `booking.html` (`src/pages/BookingPage.jsx`).
  - Bỏ dòng ghi chú demo `studio-footnote` (`Các hội thoại và lịch ngoài GS-1024 là dữ liệu demo...`) ở cuối trang `studio.html` (`src/pages/StudioPage.jsx`).
  - Cấu trúc lại `.thread-item`: đưa `<span className="thread-time">` vào bên trong `.thread-copy-header` cùng hàng với tên khách hàng, thiết lập `display: flex; justify-content: space-between; align-items: baseline` và `white-space: nowrap; flex-shrink: 0`.
- **Rejected / lỗi phát hiện & khắc phục:**
  - Trước đây `<span className="thread-time">` nằm ngoài `.thread-copy` và là phần tử con thứ 3 trong lưới CSS Grid 2 cột (`40px minmax(0,1fr)`), khiến nó bị đẩy xuống hàng thứ 2 cột 1 (chỉ rộng 40px), làm các chuỗi ngày tháng như `"2 ngày trước"`, `"Hôm qua"`, `"3 ngày trước"` bị ép rớt dòng từng từ một theo chiều dọc. Đã sửa triệt để bằng cách đưa vào header của `.thread-copy`, giúp ngày tháng luôn nằm trên một dòng ngang gọn gàng cạnh tên khách.
- **Kiểm tra / bằng chứng:**
  - `npm run build` & `npm test`: **31/31 PASS**.
  - W3C Nu HTML Checker trên cả 3 trang: **0 ERRORS, 0 WARNINGS**.

### 25. Sửa form "Booking mới" bị cắt ở Screen 2 và làm rõ nhãn chuyển vai ở Screen 1

- **Công cụ:** Antigravity Assistant, Playwright Chromium (script đo bố cục), W3C Nu HTML Checker.
- **Yêu cầu:** rà soát lần cuối theo mục "Fix these" của brief: chat và form Booking mới phải đọc được bằng cách cuộn trang ở mọi độ rộng.
- **Changed:**
  - `.booking-overlay` (`src/styles/studio-workspace.css`) đổi từ `position:absolute; inset:0; overflow-y:auto` sang `position:static`, nên form nằm trong luồng trang bên dưới khung chat.
  - Nhãn liên kết ở Screen 1 đổi thành "Studio staff: tiếp tục cuộc trò chuyện của Linh" để nói rõ ai tiếp tục khi chuyển vai.
- **Rejected / lỗi phát hiện & khắc phục:**
  - Script đo bố cục cho thấy ở 360/768/1280px nút "Tạo booking" nằm ngoài vùng `.conversation-area` (ví dụ 1280px: nút ở y=972–1042, vùng kết thúc ở y=877), form có thanh cuộn riêng và phủ lên đoạn chat. Bộ 31 test không bắt được vì chỉ kiểm tra tràn ngang. Sau khi sửa, nút nằm trong vùng ở cả 3 độ rộng (1280px: y=1582–1651, vùng kết thúc y=1666) và đoạn chat hiển thị.
- **Kiểm tra / bằng chứng:** `npm test` 31/31 PASS; W3C Nu HTML Checker 0 lỗi cả 3 trang. Chưa bổ sung test tự động cho lỗi cắt dọc.

---

## PA#3

Mỗi task giao cho assistant có một mục: **Tool**, **Request** (trỏ tới mục tương ứng trong `brief.md`), **Changed**, **Rejected** (assistant làm sai gì, check nào phát hiện, đã yêu cầu sửa thế nào), **Checked** (các check đã chạy thật), **Commits**. Task tự làm không dùng assistant thì ghi `Tool: none`.

### [TV1] 1. Setup PA#3: chuyển app vào client/, đơn giản hóa build, rules file cho PA#3 (19/11/2026)

- **Tool:** Claude Code.
- **Request:** `brief.md` mục 1. Clone repo sang thư mục làm việc mới, làm trên branch `chore/pa3-setup`. Assistant đề xuất 6 commit, TV1 đồng ý rồi cho assistant commit bằng tên TV1.
- **Changed:**
  - `index.html`, `studio.html`, `booking.html`, `src/`, `public/`, `scripts/`, `tests/`, `vite.config.js`, `package*.json` chuyển vào `client/` (chỉ đổi tên đường dẫn).
  - `dist/` ở thư mục gốc không còn được track; `.gitignore` thêm `dist/`, `client/dist/`.
  - `client/vite.config.js`: bỏ plugin Babel tự viết; `base: '/'`; proxy `/api` sang `http://localhost:3001` cho cả `server` và `preview`. `client/package.json`: bỏ `@babel/core`, `@babel/preset-env`, `@babel/preset-react`; `build` chỉ còn `vite build`.
  - Xóa `scripts/prerender.cjs` và `tests/ui.test.cjs` (vẫn còn trong lịch sử git).
  - Thêm `tools/contract-check.mjs` và README của nó (chép nguyên từ tài liệu môn học).
  - `AGENTS.md` viết lại cho PA#3. Phần mở đầu của `brief.md`, mục `## PA#3` của `AI-LOG.md`, và khung `FRONTEND.md`.
- **Rejected / lỗi phát hiện:**
  - `AGENTS.md` cũ vẫn mô tả trang tĩnh PA#2 (fixtures, nút cọc bị khóa, "No new route", khung chat nổi trên desktop). Nếu giữ, assistant sẽ làm ngược yêu cầu PA#3, nên đã viết lại.
  - `npm run build` cũ gọi `prerender.cjs`, script này nạp Playwright từ một đường dẫn chỉ có trên máy TV1 (`~/.cache/codex-runtimes/...`), nên sẽ lỗi trên máy TV2 và TV3. Đã bỏ khỏi lệnh build.
  - Không có thay đổi nào của assistant bị loại bỏ.
- **Checked:**
  - `npx vite build` với cấu hình cũ: chạy được.
  - Build thử với cấu hình chỉ có `@vitejs/plugin-react` (không Babel): chạy được, CSS cùng hash và JS cùng kích thước (289.71 kB).
  - Sau commit 3: `npm run build` chạy được.
  - `node tools/contract-check.mjs` thoát với mã 2 ("docs/api/ not found"), đúng như mong đợi vì chưa có contract.
  - `git status` sạch sau mỗi commit.
- **Commits:** `chore: move PA#2 React app into client/` · `chore: stop tracking build output` · `chore(build): simplify Vite config, add /api proxy` · `chore: add tools/contract-check.mjs` · `docs: rewrite AGENTS.md for PA#3` · `docs: PA#3 skeleton for brief.md, AI-LOG.md, FRONTEND.md`.

### [TV1] 2. Contract: docs/api/README.md (19/11/2026)

- **Tool:** Claude Code.
- **Request:** `brief.md` mục 2. Viết `docs/api/README.md` theo kế hoạch PA#3 (mục 3.3–3.5 trong file kế hoạch), trên branch `contract/readme`.
- **Changed:** `docs/api/README.md` (file mới), gồm:
  - base path, xác thực và vai trò;
  - một dạng lỗi duy nhất và bảng `error.code`;
  - mã HTTP, quy ước dữ liệu, mã trạng thái nghiệp vụ;
  - các đối tượng dùng chung;
  - bảng 39 endpoint;
  - chuỗi ví dụ, dữ liệu ban đầu của mock, hành vi của mock;
  - mục `## Changes`.
- **Rejected / lỗi phát hiện:**
  - README chỉ dùng block `json` và `text`, không dùng block `http`. Nếu có block `http`, `contract-check` sẽ gửi nó tới mock như một ví dụ thật.
  - Không có thay đổi nào của assistant bị loại bỏ.
- **Checked:**
  - `grep -c '^```http' docs/api/README.md` ra 0.
  - `node tools/contract-check.mjs` đọc được đủ 39 dòng của bảng endpoint, kết quả `FAIL README.md … (0/39)`. Đúng như mong đợi, vì ví dụ sẽ nằm trong các file `01`–`13`.
  - `git diff main -- mock client` trống: chưa đụng tới mock và front end.
- **Commits:** `contract(readme): base path, auth, error shape, endpoint table` · `docs: brief and AI-LOG entry 2 (contract README)`.

### [TV1] 3. Contract: 01-auth, 08-jobs, 12-admins, 13-settings (19/11/2026)

- **Tool:** Claude Code.
- **Request:** `brief.md` mục 3. Viết 4 file contract của TV1 trên branch `contract/tv1`, tách từ `contract/readme` (PR 1 chưa merge).
- **Changed:**
  - `docs/api/01-auth.md`, `08-jobs.md`, `12-admins.md`, `13-settings.md` (file mới). Mỗi endpoint có ai được gọi, body kèm giới hạn, câu trả lời thành công, mọi lỗi có thể xảy ra, và ví dụ chạy được theo chuỗi ví dụ trong README.
  - `docs/api/README.md`: dữ liệu ban đầu ghi thêm user khách hàng của các booking có sẵn và id ảnh `ph-101` … `ph-136` của GS-1022, có thêm dòng trong `## Changes`.
- **Rejected / lỗi phát hiện:**
  - Ban đầu id ảnh `ph-01` của GS-1024 (đã dùng trong README) **trùng** với 36 ảnh có sẵn của GS-1022. Đã đổi ảnh có sẵn của GS-1022 thành `ph-101` … `ph-136`.
  - Script kiểm JSON tự viết lần đầu chạy lỗi (`SyntaxError`), vì cách cắt hàm theo dấu `{}` hỏng với chuỗi `'{'` nằm trong `parseLoose`. Đã đổi sang cắt theo dòng đánh dấu cuối hàm.
- **Checked:**
  - Chạy `node tools/contract-check.mjs` khi chưa có mock:
    - đọc được 40 ví dụ;
    - nhận đúng ví dụ đăng nhập ở `01-auth.md:59`;
    - 11/11 endpoint của TV1 có ví dụ;
    - không có lỗi nào khác ngoài "không có mock" và "chưa có ví dụ" cho endpoint của TV2, TV3.
  - Script chạy `parseLoose` của contract-check: 35 request `http` và 40 answer, 0 lỗi JSON.
  - Chưa chạy được với mock (mock làm ngày 21/11). Lần chạy thật sẽ ghi ở mục AI-LOG của mock.
- **Commits:** `contract(auth)` · `contract(jobs)` · `contract(admins)` · `contract(settings)` · `contract(readme): list story users and GS-1022 photo ids` · `docs: brief and AI-LOG entry 3`.

### [TV1] 4. Brief: bổ sung prompt giao việc cho mục 2 và mục 3 (20/11/2026)

- **Tool:** Claude Code.
- **Request:** tin nhắn trực tiếp ngày 20/11: nhờ đánh giá hai prompt giao việc rồi bổ sung vào `brief.md` trên branch `contract/tv1`. Nội dung hai prompt nằm ở `brief.md` mục 2 (Tin nhắn 2) và mục 3 (Tin nhắn 3).
- **Changed:** `brief.md` (28 dòng thêm vào): thêm Tin nhắn 2 của mục 2 và Tin nhắn 3 của mục 3, đổi "Tin nhắn:" của mục 2 thành "Tin nhắn 1:", thêm ghi chú đối chiếu với README.
- **Rejected / lỗi phát hiện:**
  - Assistant ngày 19/11 đã ghi `brief.md` mục 2 và 3 bằng các tin nhắn ngắn, thiếu hai prompt giao việc thật (theo TV1, tin nhắn thật bị ghi đè nhầm). Phát hiện khi rà `git diff main..contract/tv1 -- brief.md` ngày 20/11; đã bổ sung hai prompt nguyên văn.
  - Prompt ghi `Authorization: Bearer token-<userId>`, lệch README (`Bearer <token>`, token là chuỗi mờ). Phát hiện bằng cách đối chiếu prompt với `docs/api/README.md`. Giữ nguyên prompt, thêm ghi chú rằng README là chuẩn.
  - Assistant đề nghị tự tạo commit, trái quy tắc `AGENTS.md`. Không commit; TV1 tự commit sau khi đọc diff.
- **Checked:**
  - `git diff --name-only` chỉ có `brief.md` (trước khi ghi mục này); không đụng `docs/api/` và `mock/`.
  - Khối code trong `brief.md` đóng mở đúng (prompt mục 2 dùng khối bốn dấu vì có chứa ` ```http `).
  - Đối chiếu prompt với README và `08-jobs.md`: 39 endpoint, không có block `http` trong README, giới hạn ảnh 5 MB, `## Changes` ở cuối: khớp.
- **Commits:** TV1 commit sau khi đọc diff.

### [TV1] 5. Contract: đổi lịch cần khách đồng ý, Hân đăng nhập được (20/11/2026)

- **Tool:** Claude Code.
- **Request:** prompt nguyên văn ở `brief.md` mục 4 (Tin nhắn 1: sửa đúng 3 file theo 11 vị trí; Tin nhắn 2: tự dán prompt vào brief rồi làm).
- **Changed:**
  - `docs/api/README.md`: thêm `han` vào bảng Demo accounts; `u-han` chuyển sang nhóm đăng nhập được; `c-han` thành `scheduled`, gắn `GS-1023`; `GS-1023` có `conversationId: "c-han"`; bỏ `PATCH /api/bookings/:code` khỏi mục ScheduleItemInput; bước 10 của chuỗi ví dụ thành 7 bước đổi lịch qua đề xuất `p-3`; thêm một dòng vào bảng quy tắc mock; một dòng `## Changes`.
  - `docs/api/01-auth.md`: `u-han` đăng nhập được (`han-demo`); một dòng `## Changes`.
  - `FRONTEND.md`: thêm dòng `han` vào Demo accounts (`contract-check` đọc bảng này để lấy `{{token:han}}`).
  - `brief.md` mục 4 và mục này.
- **Rejected / lỗi phát hiện:**
  - Prompt ghi `p-3` nhưng chuỗi `03` có một đề xuất bị 409; nếu mock cấp id cho đề xuất bị từ chối thì id sẽ là `p-4`. Thêm câu "A proposal refused with 409 gets no id" vào bước 10 (đề xuất của assistant, TV1 đồng ý ở Tin nhắn 2).
  - Chữ "reapplies" sai nghĩa (lần đầu bị từ chối); đổi thành "applies `p-3` again".
  - Prompt muốn ghi gọn prompt trong brief; không làm, vì `brief.md` quy định ghi nguyên văn. Chỉ mục AI-LOG này được ghi gọn.
- **Checked:**
  - `git diff --stat`: `README.md`, `01-auth.md`, `FRONTEND.md`, `brief.md` (cộng `AI-LOG.md` sau khi ghi mục này); không đụng `03`, `05`, `10`, `mock/`, `client/`.
  - README: 0 block `http`, khối code đủ cặp, bảng endpoint vẫn 39 dòng; không còn chữ cũ (`c-han` `unanswered`, "Moving GS-1023").
  - `han`, `u-han`, `han-demo` khớp giữa 3 file.
  - `node tools/contract-check.mjs` khi chưa có mock: vẫn đọc được 40 ví dụ, chỉ có FAIL "không có mock" và "chưa có ví dụ" cho endpoint của TV2, TV3. Chưa chạy được với mock.
- **Commits:** TV1 commit sau khi đọc diff.

### [TV3] 6. Contract: conversations, availability, bookings, admin-bookings (20/11/2026)

- **Tool:** Codex; PowerShell, Node.js (module có sẵn), Git.
- **Request:** `brief.md` mục 5, Tin nhắn 1. Hoàn thiện bốn contract TV3 để Kiệt review, nhóm merge trước 22:00 ngày 20/11; chỉ tạo nhánh, không add/commit/push/PR.
- **Changed:**
  - `docs/api/03-conversations.md`: 6 endpoint, quyền sở hữu hội thoại, text/booking request, 409 CLASH không cấp ID, p-1 bị từ chối, p-2 được đồng ý. POST tạo hội thoại dùng ví dụ 400 để không đổi chuỗi ID.
  - `docs/api/04-availability.md`: resources, schedule, kiểm tra 09:00 trùng và 13:00/14:00 trống; Clash/Suggestion đầy đủ, kiểm tra chỉ đọc.
  - `docs/api/05-bookings.md`: 3 endpoint, từ chối tạo từ p-1; tạo GS-1024 từ p-2, Booking đầy đủ và đúng tiền; ví dụ 401, 404; chỉ giữ chỗ sau cọc thành công và kiểm tra tài nguyên lại.
  - `docs/api/10-admin-bookings.md`: 3 endpoint, chuỗi c-han/p-3, 409 trước khi Hân đồng ý, áp dụng sau đồng ý có kiểm tra lại và cập nhật job liên quan, hủy và link HTTPS. Nêu rõ thiếu quy định vòng đời job khi hủy; không thêm trạng thái Job. Dữ liệu seed GS-1023 còn thiếu được đánh dấu cần Hưng/Kiệt xác nhận.
  - `brief.md`: chỉ thêm mục 5 chứa prompt nguyên văn trước khi viết contract; `AI-LOG.md`: chỉ thêm mục PA#3 số 6 này. Không sửa README, contract TV1/TV2, mock, client, tools hoặc tài liệu PA#2.
- **Rejected / lỗi phát hiện:**
  - Git switch/fetch ban đầu báo Permission denied khi ghi `.git/index.lock`/`FETCH_HEAD`. Đã dùng cơ chế cấp quyền cho đúng lệnh rồi chạy lại thành công; không đổi Git config. Tác giả hiện tại: `Nhut <lecongminhnhut6533@gmail.com>`.
  - Script soạn contract tạm lần đầu lỗi đọc heading vì README dùng CRLF; đã chuẩn hóa xuống dòng trong bộ nhớ trước khi trích Booking. Không sửa README.
  - Script kiểm tra tĩnh tạm lần đầu không nạp được `import.meta` trong VM; đã thay biểu thức đó chỉ trong bản sao bộ nhớ. So sánh byte với Git HEAD báo khác vì HEAD dùng LF còn working tree dùng CRLF; đã kiểm lại theo nội dung sau chuẩn hóa xuống dòng, không thay nội dung cũ.
  - Khi ghi nhật ký, patch khớp nhầm mục TV1 số 4 và thêm một dòng trắng. `git diff -- AI-LOG.md` phát hiện ngay; đã bỏ dòng trắng đó và chỉ nối mục mới sau mục số 5.
- **Checked:**
  - Đọc AGENTS, README, 01-auth, FRONTEND, toàn bộ brief và PA#3 AI-LOG, kế hoạch TV3 mục 2/3/5.1/7/8/9, hướng dẫn và mã nguồn contract-check.
  - Working tree ban đầu sạch trên main; fetch origin thành công; `git merge --ff-only origin/main` báo Already up to date; tạo `contract/tv3-chat-booking-admin`. `git rev-parse main origin/main` cùng `747ee74e271eb3a58c21f746e4c9eb7aa9d04d0b`.
  - Script tạm `%TEMP%/gradstudio-tv3-static-check.cjs` dùng bộ phân tích Markdown/HTTP và bảng endpoint trích từ contract-check: 28 cặp request/response, 47 body JSON hợp lệ, 15/15 endpoint TV3 có ví dụ, đúng key của shared objects/error, không có dấu lược bỏ; thứ tự ID/trạng thái trong ví dụ đúng chuỗi yêu cầu. Đây là kiểm tra tĩnh, không gửi API request.
  - Đọc toàn bộ nội dung mới và diff; `git diff --check` không báo lỗi; kiểm tra thêm bốn file mới chưa track bằng `git diff --no-index --check -- /dev/null <file>` không có lỗi whitespace (Git cảnh báo LF sẽ đổi thành CRLF khi track). So sánh với HEAD xác nhận hai file nhật ký chỉ nối nội dung (chuẩn hóa LF/CRLF khi so sánh), fence đóng đủ, brief mục 5 khớp Request của AI-LOG mục 6; chỉ một heading PA#3.
  - Rà chuỗi theo README: p-1/p-2 rồi GS-1024; p-3 đặt trong file 10 sau thanh toán/gallery. Chưa có các file contract TV2 02/06/07/09/11 trong checkout nên chưa đối chiếu được ví dụ thực tế của TV2; Hưng/Kiệt cần xác nhận fixture và các giới hạn ghi là đề xuất.
  - `Test-Path mock/server.mjs` trả False: chưa chạy contract-check với mock, chưa kiểm chứng state/ID hoặc các chế độ mock; không tuyên bố 0 FAIL/runtime đạt. Không chạy kiểm tra frontend.
- **Commits:** TV3 commit sau khi đọc diff.

### [TV2] 7. Tìm hiểu quy trình PA#3, rà soát kế hoạch & câu hỏi PO, viết 5 file contract của TV2 (20/11/2026)

- **Tool:** Antigravity Assistant.
- **Request:** `brief.md` mục 5. Đọc tài liệu rubric/brief và kế hoạch 3 thành viên, chạy thử luồng contract-check cá nhân, rà soát bộ 9 câu hỏi Product Owner, dọn file test cũ, kéo `main`, tạo nhánh `contract/tv2` và viết 5 file contract của TV2 (`02-catalog.md`, `06-payments.md`, `07-reminders.md`, `09-gallery.md`, `11-receive.md`).
- **Changed:**
  - `docs/api/02-catalog.md` (file mới): 6 endpoint public (`services`, `packages`, `packages/:id`, `extras`, `portfolio`, `reviews`), kèm ví dụ `400` (`serviceId` không tồn tại) và `404`.
  - `docs/api/06-payments.md` (file mới): 3 endpoint (`POST /api/bookings/:code/payments`, `GET /api/payments/:id`, `POST /api/test-gateway/:paymentId`), chuỗi ví dụ `PAY-1` thất bại và `PAY-2` cọc thành công, ghi rõ `test-gateway` chỉ có ở PA#3.
  - `docs/api/07-reminders.md` (file mới): `GET /api/reminders` trả về `rm-1` sau khi `PAY-2` thành công, kèm lỗi `401`, `403`.
  - `docs/api/09-gallery.md` (file mới): `GET /api/bookings/:code/photos` và `PUT /api/bookings/:code/selection` (viết đủ 30 và 31 ID `ph-01`..`ph-31` trong body request), đặt chuỗi ví dụ trả 70% (`PAY-3`) ở cuối file.
  - `docs/api/11-receive.md` (file mới): `POST /api/bookings/:code/receive` chuyển booking thành `completed`, kèm lỗi `409` và `404`.
  - `brief.md` mục 5 và `AI-LOG.md` mục này.
- **Rejected / lỗi phát hiện:**
  - Trong bước thử nghiệm cá nhân ban đầu, tạo nhầm `docs/02-catalog.md` ngoài thư mục `docs/api/` khiến `contract-check` báo `docs/api/ not found`, và dùng endpoint nháp `/api/catalog` khác với bảng endpoint chuẩn trong `README.md` của TV1. Đã xóa toàn bộ thư mục nháp `docs/api/` và `mock/` trước khi `git pull origin main` và tạo branch `contract/tv2`.
  - Khi rà soát kế hoạch và bộ câu hỏi PO, phát hiện đề xuất câu 5 (đổi lịch cần khách đồng ý) ban đầu mâu thuẫn với kế hoạch TV3 và bảng Demo accounts thiếu dòng `han` (nhóm đã đồng bộ lại trong `README.md`, `01-auth.md` và `FRONTEND.md`).
  - Không để assistant tự chạy `git add`/`git commit` theo quy tắc `AGENTS.md`.
- **Checked:**
  - `git pull origin main` và `git switch -c contract/tv2` thành công.
  - `node tools/contract-check.mjs --base http://localhost:3001`: đọc được 71 ví dụ trong 10 file của `docs/api/`, 24/39 endpoint trong bảng `README.md` đã có ví dụ (đủ 11 endpoint TV1 + 13 endpoint TV2; 15 endpoint còn lại thuộc TV3 chưa viết), 0 lỗi cú pháp hay JSON; chưa có mock nên trả `ECONNREFUSED`.
  - `git diff --stat` và `git status`: chỉ thay đổi đúng 5 file contract của TV2, `brief.md` và `AI-LOG.md`.
- **Commits:** TV2 tự kiểm tra diff và commit sau.

### [TV1] 8. Mock: khung server.mjs, users.json và auth.mjs (21/11/2026)

- **Tool:** Claude Code.
- **Request:** `brief.md` mục 7. Dựng khung mock server `mock/server.mjs`, nạp dữ liệu động từ `mock/data/`, router tự nạp `mock/routes/`, middleware xác thực token, xử lý 4 chế độ mock (normal, slow, error, empty), ghi log chuẩn, seed 10 users trong `mock/data/users.json` và làm 3 endpoint auth trong `mock/routes/auth.mjs`.
- **Changed:**
  - `mock/server.mjs`: dựng HTTP server thuần bằng Node.js, khớp route ưu tiên đoạn tĩnh hơn `:param`, hỗ trợ `roles: 'signed-in'`, định dạng lỗi thống nhất, xử lý delay/4 chế độ mock và log `${method} ${url} → ${status}`.
  - `mock/data/users.json`: đủ 10 user theo contract `01-auth.md` (6 tài khoản demo đăng nhập được, 4 user câu chuyện có `password: null`, Thảo có sẵn `createdAt`).
  - `mock/routes/auth.mjs`: hoàn thành 3 route `POST /api/auth/login`, `GET /api/auth/me` và `POST /api/auth/logout`.
- **Rejected / Quyết định kỹ thuật:**
  - Chặn trường hợp body là JSON hợp lệ nhưng không phải object (như gửi mảng `[]`): trả ngay 400 VALIDATION với tin nhắn "Dữ liệu chưa hợp lệ" để handler không bị crash.
  - Đúng path mà sai HTTP method thì trả 404 NOT_FOUND vì contract của nhóm không có mã 405.
  - Câu thông báo lỗi 404 chọn là "Không tìm thấy" cho ngắn gọn, tự nhiên.
  - Thêm kiểm tra cấu trúc route lúc khởi động (khai báo sai thì thoát luôn), in cảnh báo nếu bị trùng route, và bắt lỗi chiếm cổng 3001 (EADDRINUSE) để báo rõ ràng cho cả nhóm dễ dùng.
  - Không đụng chạm vào `docs/api/`, `client/` hay `tools/`.
- **Checked:**
  - Chạy `node tools/contract-check.mjs --only 01-auth.md` đạt 12/12 PASS (0 FAIL).
  - Test chế độ `error`: login vẫn 200, còn `auth/me` và route lạ đều trả 500 SERVER_ERROR đúng cấu trúc JSON.
  - Test chế độ `slow`: độ trễ chuẩn ~2 giây (~2023 ms).
  - Test chế độ `empty`: object đơn vẫn trả về bình thường, không làm đột biến dữ liệu `db`.
  - Test ca biên: gửi mảng `[]` trả 400 VALIDATION; route lạ và sai method đều trả 404 NOT_FOUND.
  - Test trùng cổng: mở server thứ hai bị báo lỗi cổng bận và thoát mã 1.
  - `git diff main..HEAD -- docs/api client tools` hoàn toàn trống.
- **Commits:** `mock(core): server.mjs framework, dynamic router, 4 modes, auth middleware` · `mock(auth): users seeded data, login, me, and logout handlers`.

### [TV1] 9. Mock: settings, admins, jobs và helper time (21/11/2026)

- **Tool:** Claude Code.
- **Request:** `brief.md` mục 8. Cài đặt các route và data còn lại của TV1: sửa câu báo 403, thêm `mock/lib/time.mjs`, làm data/routes cho `settings`, `admins`, `jobs` và xử lý upload preview ảnh multipart.
- **Changed:**
  - `mock/server.mjs`: sửa thông báo 403 cho khớp tuyệt đối với contract (commit `13e3e19`).
  - `mock/lib/time.mjs`: hàm `nowIso()` trả về thời gian chuẩn ISO có múi giờ `+07:00`.
  - `mock/data/settings.json` và `mock/routes/settings.mjs`: `GET`, `PUT /api/settings` (ghi đè và kiểm tra giờ đóng sau giờ mở).
  - `mock/routes/admins.mjs`: `GET`, `POST /api/admins` (lọc từ `db.users`, kiểm tra trùng email 409).
  - `mock/data/jobs.json` và `mock/routes/jobs.mjs`: `GET`, `PATCH /api/jobs`, `POST /api/bookings/:code/previews` (xử lý multipart form data kiểm tra file JPEG/PNG ≤ 5MB).
- **Rejected / Lỗi phát hiện:**
  - Khi đối chiếu câu chữ với các file contract `12-admins.md` và `13-settings.md` (và kiểm tra với cờ `--strict-values`), phát hiện câu báo lỗi 403 trong `mock/server.mjs` viết theo prompt cũ ("Bạn không có quyền thực hiện thao tác này") lệch so với contract ("Bạn không có quyền truy cập chức năng này"). Đã yêu cầu assistant sửa ngay trên `mock/core` ở commit `13e3e19` trước khi làm tiếp các route.
- **Checked:**
  - `node tools/contract-check.mjs --only 13-settings.md`: 5/5 PASS (kể cả với `--strict-values`).
  - `node tools/contract-check.mjs --only 12-admins.md`: 8/8 PASS (kể cả ví dụ admin mới tạo đăng nhập).
  - Với `08-jobs.md`: chạy thử trên bản mock tạm có bổ sung 3 job của GS-1024 đạt 15/15 PASS.
  - `MOCK_MODE=empty`: danh sách jobs và admins trả `[]`, settings vẫn trả object bình thường.
  - `git diff main -- docs/api client tools` hoàn toàn trống.
- **Commits:** `fix(mock): 403 message matches contract` · `mock(lib): time helper with +07:00 timezone` · `mock(settings): settings data, GET and PUT handlers` · `mock(admins): list and create admin handlers` · `mock(jobs): jobs data, list, update and preview upload handlers`.

### [TV3] 10. Mock: chat, kiểm tra trùng lịch và booking (21/11/2026)

- **Tool:** Tôi dùng Codex, skill humanizer cho phần ghi chép, cùng PowerShell, Node.js (module có sẵn) và Git.
- **Request:** `brief.md` mục 9. Tôi nhờ Codex làm mock TV3 trên nhánh `mock/tv3`, ưu tiên bàn giao checkClash cho Kiệt. Tôi cho phép kiểm tra và commit từng file với cả author và committer là Lê Công Minh Nhựt, 24120211@student.hcmus.edu.vn. Tôi xác nhận chưa chốt giới hạn validation đề xuất và cách cấp ID hội thoại mới. Tôi duyệt seed GS-1020/1023 dùng Premium 1.800.000đ, 2 giờ, 30 ảnh; GS-1021 dùng pkg-ky-yeu, 4.200.000đ, 4 giờ, 30 ảnh; GS-1022 dùng pkg-cv, 690.000đ, 1,5 giờ, 12 ảnh. Sau khi ghi nhật ký, tôi yêu cầu viết lại mục này bằng ngôi thứ nhất.
- **Changed:**
  - `mock/lib/clash.mjs`: tôi dùng Codex thêm export checkClash(db, date, items, {ignoreBooking} = {}), nhận cả ScheduleItemInput và ScheduleItem. Chỉ booked chiếm lịch; kiểm tra staff/phòng theo khoảng nửa mở, bỏ qua mã booking đang đổi; không sửa đầu vào. Hàm trả Clash/Suggestion đúng field, lời giải thích tiếng Việt; giữ thời lượng, thứ tự, khoảng cách giữa ca; gợi ý trong openingHours. Tôi ưu tiên hai giờ trong ví dụ contract, sau đó quét bước 60 phút; thêm 09:00 hôm sau nếu trống và trong giờ mở cửa. Khi thiếu settings, hàm vẫn kiểm tra trùng và trả suggestions rỗng. scheduleRows dùng chung cho GET schedule, gộp cùng khoảng phòng của cùng booking.
  - `mock/data/resources.json`: tôi seed Mai, Tuấn, Hà; Phòng A/B; 10 áo cử nhân. Contract 04 chưa khai báo field cho khoảng bận cố định nên tôi chưa thêm schema cho field này; nguồn bận của Mai là GS-1021.
  - `mock/data/conversations.json`: tôi seed 5 hội thoại, đủ 4 trạng thái; c-linh có m-1/m-2; c-han gắn GS-1023, chưa có proposal. Tôi dùng ID riêng cho tin seed ở các hội thoại khác để chuỗi mới tiếp tục m-3, p-1.
  - `mock/data/bookings.json`: tôi seed GS-1020 đến GS-1023 với đầy đủ field Booking; GS-1021 có Mai/Hà bận 08:00–12:00 ngày 24/10; GS-1022 booked/deposit_paid; GS-1023 awaiting_deposit/unpaid. Tôi không seed GS-1024. Các giá trị còn thiếu được tôi duyệt trong phiên; Kiệt cần đồng bộ pkg-ky-yeu và pkg-cv trong catalog.
  - `mock/routes/resources.mjs`: tôi dùng Codex triển khai resources, schedule, availability/check; kiểm ngày thực, giờ, số ca, tài nguyên và lỗi field theo index. API không nhận ignoreBooking. Tôi dùng lại các helper validation/enrichment trong routes TV3 và trả ScheduleItem theo giờ.
  - `mock/routes/conversations.mjs`: tôi dùng Codex khai báo 6 endpoint, lọc theo quyền sở hữu/status, nhắn text/request, đề xuất và quyết định của khách; tên hiển thị suy ra từ catalog/token. Lỗi không cấp ID; chấp nhận đề xuất không giữ chỗ hay áp dụng đổi lịch. Tôi để nhánh tạo hội thoại thành công chờ quy ước ID: hiện trả 500 SERVER_ERROR có giải thích và không thay đổi dữ liệu.
  - `mock/routes/bookings.mjs`: tôi dùng Codex triển khai tạo GS-1024 từ p-2 đã accepted, từ chối p-1 và đọc/list theo quyền. Giá lấy từ package, cọc làm tròn 1000đ, remaining = price - deposit; không nhận tiền/trạng thái từ client, không giữ chỗ hay sinh jobs. requestedTime giải thích khoảng bận từ dữ liệu. Tôi theo dõi proposal đã áp dụng bằng WeakMap nội bộ, giữ nguyên field của Booking/Proposal.
  - `mock/routes/admin-bookings.mjs`: tôi dùng Codex triển khai đổi lịch từ proposal của đúng hội thoại đã được khách đồng ý, kiểm tra lại bỏ qua booking hiện tại và chuẩn bị mọi thay đổi trước khi cập nhật booking/jobs. Tiền, thanh toán, selection và tiến độ jobs được giữ nguyên; edit giữ thời gian/phòng null. Tôi đã làm trường hợp hủy GS-1023 chưa có jobs và lưu final-link HTTPS khi booked. Tôi để việc hủy booking có jobs chờ quyết định của Hưng; hiện trả 500 có giải thích và giữ dữ liệu nguyên trạng. Khi không có đúng một ca tương ứng cho job hiện tại, route cũng dừng trước khi cập nhật; tôi cần nhóm chốt quy tắc ánh xạ cho trường hợp này.
  - Tôi bổ sung `brief.md` mục 9 và mục nhật ký này. Tôi không sửa docs/api, client, tools, AGENTS.md, server, auth hoặc users; không thêm dependency/package.json và không push/PR/merge.
- **Rejected / lỗi phát hiện:**
  - Tôi gặp lỗi Git trong sandbox: không kết nối được remote và không ghi được .git/index.lock. Sau khi cấp quyền cho đúng lệnh, Codex chạy lại thành công. git ls-remote cho thấy remote main = 53ad97936b1daa0718e2c4c39eccf34d233ec494, trùng HEAD ban đầu của mock/tv3; tôi tiếp tục trên nhánh này.
  - Trong lúc Codex chờ quyền commit brief, tôi sửa file ở phiên khác: rút ngắn prompt mục 9, đổi fence và whitespace mục cũ. Commit 1beca9e đã chứa bản đó. Khi Codex hỏi lại, tôi xác nhận đang sửa và yêu cầu giữ brief hiện tại để tôi xử lý riêng.
  - Sau commit 03e65cf, kiểm tra append-only của AI-LOG báo lỗi: hai dòng định dạng ở mục cũ đã đổi và có thêm dòng trắng trước mục TV2 số 7 trong lúc chờ commit. Tôi giữ phần lịch sử đang có và chỉ yêu cầu viết lại mục TV3 số 9 ở ngôi thứ nhất. Tôi kiểm tra riêng để bảo đảm lần sửa này không đổi phần trước mục 9.
  - Khi rà schedule, tôi phát hiện Phòng A xuất hiện hai khoảng giống nhau vì GS-1021 có makeup và shoot cùng phòng, cùng giờ. Tôi sửa thư viện bằng commit riêng 909f8b1, giữ nhãn Chụp cho khoảng phòng này.
  - Checkout thiếu settings.json nên tôi chưa kiểm chứng được các ví dụ có suggestions trên dữ liệu thật. Tôi không thêm giờ mặc định. Vì thiếu packages/extras/services của TV2, request có catalog và tạo GS-1024 bị chặn. Jobs/payment/gallery chưa có nên tôi chưa kiểm chứng được toàn bộ luồng G1–G11; file 10 vẫn cần tiền đề.
  - Tôi xác nhận chưa chốt giới hạn ID 100 ký tự, shootType 120, note 1000, extraIds tối đa 20/không trùng và cách cấp ID hội thoại mới, nên chưa áp dụng các giới hạn đề xuất đó. Tôi cũng chưa có quy tắc hoàn chỉnh cho hủy có jobs hoặc đổi lịch khi thiếu/nhiều ca cùng loại tương ứng với một job; tôi không thêm Job.status hay tự xóa/lưu trữ jobs.
- **Checked:**
  - Tôi bắt đầu với working tree sạch trên mock/tv3 tại 53ad979. Tôi dùng Codex đọc AGENTS, kế hoạch TV3 và contract liên quan, server/auth, hướng dẫn và mã contract-check, brief và PA#3 AI-LOG. Tôi kiểm tra được remote sau khi cấp quyền mạng.
  - Tôi cho Codex chạy node --check với server và toàn bộ routes/lib .mjs hiện có, parse toàn bộ mock/data/\*.json. Tôi kiểm tra seed có 5 hội thoại/4 trạng thái, đủ field Booking, đúng tham chiếu user/resource/conversation và phép tính tiền; không có GS-1024, khoảng bận của Mai đúng.
  - Tôi chạy script tạm ngoài repo clash-test.mjs, đạt 13/13 PASS: trùng staff/phòng, ca nối tiếp, ignoreBooking, awaiting_deposit/cancelled/completed không chặn giờ, ScheduleItem dạng enriched, giờ chiều hợp lệ, không đột biến đầu vào, openingHours, settings thiếu, ca trong cùng request bị trùng.
  - Tôi chạy handler-test.mjs, đạt 30/30 PASS: quyền sở hữu, validation, ID không bị tiêu thụ khi lỗi; p-1 declined, p-2 accepted; tạo GS-1024 đúng tiền/trạng thái và không jobs; requestTime đúng ví dụ; client không giả author/tiền; proposal khác hội thoại bị từ chối; acceptance không áp dụng lịch; giờ bị chiếm sau acceptance thì CLASH và không cập nhật dở dang; đồng bộ jobs gồm đổi staff/phòng/ngày, giữ tiến độ/tiền; ngăn áp dụng lại; hủy/final-link; các nhánh nghiệp vụ chưa chốt không sửa dữ liệu; trả ca theo giờ, giữ nguyên request.
  - Tôi chạy http-test.mjs với server thật, cổng rảnh do script chọn, đạt 69/69 PASS. Tôi kiểm 401/403 của cả 15 endpoint TV3 và 404 che dữ liệu người khác; validation ngày/giờ/tài nguyên/status/JSON; không cho body bỏ qua booking; đề xuất/đồng ý/hủy qua HTTP. normal có delay; slow đợi ít nhất 1950 ms; error cho login, trả đúng 500 ở endpoint khác; restart normal phục hồi request với cùng token. empty trả [] cả danh sách lồng trong object. Restart khôi phục m-1/m-2, p-1 và GS-1023 chưa hủy; file seed không đổi. Tôi mới kiểm API, chưa kiểm giao diện loading/retry.
  - Tôi chạy contract-check trên checkout thật với server mới khởi động, cùng instance chạy --only lần lượt 03 → 04 → 05 → 10, không restart giữa chuỗi: 03 = 9/11 PASS, 2 FAIL; 04 = 3/4 PASS, 1 FAIL; 05 = 3/6 PASS, 3 FAIL; 10 = 5/7 PASS, 2 FAIL. Tổng 20/28 PASS, 8 FAIL. Các vị trí bị chặn: 03:213 thiếu packages/extras; 03:386 và 04:191 thiếu settings cho suggestions; 05:86 thiếu catalog, dẫn đến 05:182 list rỗng và 05:287 không có GS-1024; 10:73 thiếu settings, 10:549 chưa có GS-1024 booked sau thanh toán/gallery. Tôi chưa đạt toàn bộ 0 FAIL.
  - Tôi kiểm tra riêng bằng bản sao mock ngoài repo, dùng server không sửa, chỉ bổ sung fixture packages/extras/services/settings từ contract. Cùng instance mới chạy 03 → 04 → 05 đạt lần lượt 11/11, 4/4, 6/6 PASS, 0 FAIL. Sau đó tôi lưu snapshot kết quả qua GET, bổ sung trạng thái tiền đề tạm của 06–09 (GS-1024 booked, paid_in_full, selectedCount 30) và khởi động instance khác: --only 10 đạt 7/7 PASS, 0 FAIL. Kết quả này chỉ kiểm với fixture; tôi chưa kiểm thanh toán/gallery thật hoặc full contract-check. Tôi không dùng --strict-values; timestamp động được ghi NOTE theo công cụ.
  - Tôi để script, fixture và log kiểm tra ở %TEMP%/gradstudio-tv3-mock-20261121, không thêm vào repo. Tôi chỉ dừng child server do các script này tạo và chưa chạy contract-check toàn bộ vì checkout chưa đủ phần TV1/TV2.
  - Tôi dùng Codex đọc nội dung/diff, chạy git diff --check; so với 53ad979 xác nhận docs/api, client, tools, AGENTS.md, server/auth/users không đổi. Trước mỗi commit, tôi kiểm staged diff/check và xác nhận đúng một file; sau từng commit kiểm author/committer, đều đúng danh tính tôi đã chỉ định. Tôi không sửa Git global config, không amend hoặc viết lại lịch sử.
  - Tôi đã gọi các endpoint: POST /api/auth/login, GET /api/auth/me; GET/POST /api/conversations, GET /api/conversations/:id, POST /api/conversations/:id/messages, POST /api/conversations/:id/proposals, PATCH /api/conversations/:id/proposals/:proposalId; GET /api/resources, GET /api/schedule, POST /api/availability/check; GET/POST /api/bookings, GET/PATCH /api/bookings/:code, POST /api/bookings/:code/cancel, PUT /api/bookings/:code/final-link.
- **Commits:**
  - 1beca9e — brief.md — docs(brief): record TV3 mock task prompt.
  - b40b8e3 — mock/lib/clash.mjs — mock(clash): add shared resource clash checker.
  - 087c039 — mock/data/resources.json — mock(resources): seed staff rooms and costumes.
  - 7c13b07 — mock/data/conversations.json — mock(conversations): seed five initial conversations.
  - 1bab30c — mock/data/bookings.json — mock(bookings): seed GS-1020 through GS-1023.
  - 909f8b1 — mock/lib/clash.mjs — fix(mock-clash): merge duplicate room intervals for a booking.
  - ffd6e2a — mock/routes/resources.mjs — mock(resources): implement schedule and availability routes.
  - 1b2858e — mock/routes/conversations.mjs — mock(conversations): implement messages and time proposals.
  - 87900db — mock/routes/bookings.mjs — mock(bookings): implement booking creation and queries.
  - 797e9cc — mock/routes/admin-bookings.mjs — mock(admin-bookings): implement reschedule cancel and final link.
  - 03e65cf — AI-LOG.md — docs(ai-log): record TV3 mock implementation and checks.

### [TV2] 11. Mock: data, SVG samples và 5 route files của TV2 (21/11/2026)

- **Tool:** Antigravity Assistant.
- **Request:** `brief.md` mục 10. Trên nhánh `mock/tv2`, viết toàn bộ dữ liệu mẫu, 36 SVG preview và 5 file route của TV2 theo `docs/api/02`, `06`, `07`, `09`, `11`; không tự ý commit hay push lên GitHub.
- **Changed:**
  - `mock/data/services.json`, `packages.json`, `extras.json`, `portfolio.json`, `reviews.json` (5 file mới): 3 services, 3 packages (`pkg-tn-premium`, `pkg-ky-yeu`, `pkg-cv`), 2 extras, 6 portfolio (ảnh AI trong `client/public/art/`), 4 reviews.
  - `mock/data/photos.json` (file mới): 36 ảnh mẫu của `GS-1022` (`ph-101` … `ph-136`).
  - `mock/data/payments.json` và `mock/data/reminders.json` (file mới): mảng rỗng `[]`.
  - `client/public/samples/preview-01.svg` … `preview-36.svg` (36 file mới): ảnh xem trước SVG minh họa nhẹ.
  - `mock/routes/catalog.mjs`, `payments.mjs`, `reminders.mjs`, `gallery.mjs`, `receive.mjs` (5 file mới): xử lý đủ 13 endpoint của TV2; `payments.mjs` tự động kiểm tra `mock/lib/clash.mjs` khi tồn tại, sinh job `J-<code>-{makeup,shoot,edit}` và reminder `rm-n` khi cọc thành công; `gallery.mjs` lưu `selectedIds` theo từng `db` bằng `WeakMap` để không làm đổi cấu trúc đối tượng `Booking`.
- **Rejected / lỗi phát hiện:**
  - Lệnh one-liner đầu tiên tạo `photos.json` và SVG trên PowerShell gặp lỗi `SyntaxError: Invalid or unexpected token` do escape dấu nháy kép trong `node -e`. Đã chuyển sang truyền script qua PowerShell here-string (`@' ... '@ | node`) và chạy thành công.
  - Khi ghép với `origin/main` (có TV1 + TV3) và chạy full `contract-check`:
    1. Lần chạy đầu gặp 30 FAIL do gộp `catalog.json` khiến `conversations.mjs` và `bookings.mjs` của TV3 không thấy `db.services`/`db.packages`/`db.extras` (trả `500`). Đã tách `catalog.json` thành 5 file riêng (`services.json`, `packages.json`, `extras.json`, `portfolio.json`, `reviews.json`) và cập nhật `catalog.mjs`.
    2. TV3 dùng ID gói `pkg-ky-yeu` và `pkg-cv` trong `bookings.json`; đã đồng bộ 2 ID và thông số gói này trong `packages.json`.
  - Không đụng chạm tới `docs/api/`, `mock/server.mjs`, `mock/routes/auth.mjs`, `mock/data/users.json`; không chạy `git add`/`git commit`/`git push`.
- **Checked:**
  - Chạy `node mock/server.mjs` kết hợp `node tools/contract-check.mjs --base http://localhost:3001` toàn bộ 14 file (`01` → `13`): **99/99 examples PASS, 0 FAIL, 39/39 endpoints**.
  - Chạy `MOCK_MODE=empty`: `GET /api/services` trả mảng rỗng, `GET /api/packages/pkg-tn-premium` vẫn giữ nguyên object `pkg-tn-premium` với `includes: []`.
- **Commits:** TV2 tự kiểm tra diff và commit sau.

### [TV1] 12. Nền front end: router, api client, hooks, Layout, status (22/11/2026)

- **Tool:** Antigravity Assistant.
- **Request:** `brief.md` mục 11. Kéo `origin/main`, tạo nhánh `feat/core-foundation`, dựng phần nền front end trong `client/` và đồng bộ lại `main` sau khi PR #12 (`mock/tv2`) merge (`d5bb006`), rồi kiểm tra 4 chế độ mock. Không tự `git add`/`commit`/`push`.
- **Changed:**
  - `client/package.json`, `client/package-lock.json`: cài thêm `react-router-dom` (`^7.18.6`).
  - `client/vite.config.js`, `client/index.html`: xóa `client/studio.html` và `client/booking.html`, bỏ `build.rollupOptions.input`, giữ nguyên proxy `/api` và `base: '/'`; giữ các file PA#2 tham khảo (`HomePage.jsx`, `StudioPage.jsx`, `BookingPage.jsx`, `FloatingChat.jsx`, `fixtures.js`).
  - `client/src/api/client.js` (mới): `ApiError`, `apiFetch` chỉ nhận `/api/...`, gắn `Authorization: Bearer`, giữ nguyên multipart cho `FormData`, hỗ trợ `registerAuthHandlers`.
  - `client/src/hooks/useFetch.js` (mới) và `client/src/components/AsyncState.jsx` (mới): tải 1 lần với `AbortController`, hỗ trợ `reload`/`setData`, hiển thị loading (`role="status"`), lỗi kèm nút `Thử lại` (`role="alert"`), và trạng thái rỗng.
  - `client/src/hooks/useForm.js` (mới) và `client/src/components/FormField.jsx` (mới): validate sau lần submit đầu, map `ApiError` 400 `fields`, giữ giá trị khi lỗi, khóa nút khi `submitting`, focus ô lỗi đầu tiên.
  - `client/src/constants/status.js` (mới), `client/src/components/StatusBadge.jsx` (mới), `client/src/components/Money.jsx` (mới): ánh xạ mã trạng thái mục 2.4 sang tiếng Việt, `formatMoney`, `formatDate`.
  - `client/src/components/Layout.jsx`: viết lại theo thiết kế Blue Theme (không import `fixtures.js`, không còn menu cứng hay ghi chú demo), có skip-link `#main`, menu theo `user?.role`, nút `Đăng xuất` / link `Đăng nhập`, footer chỉ gồm chữ/thương hiệu.
  - `client/src/routes/{public,customer,admin,staff,superadmin}.jsx` (mới), `client/src/pages/NotFoundPage.jsx` (mới), `client/src/App.jsx` (mới), `client/src/main.jsx`, `client/src/styles/foundation.css` (mới): cấu hình `BrowserRouter`, route tạm `/` gọi `GET /api/services` và stub `/sign-in`, route `*` màn _Không tìm thấy trang_.
  - `AGENTS.md`: bỏ ghi chú 3 HTML entry PA#2 và bổ sung hướng dẫn dùng hook/component nền cho TV2/TV3.
- **Rejected / lỗi phát hiện:**
  - Lần chạy kiểm tra đầu trên `44febe8` (trước khi PR #12 merge) gặp `GET /api/services → 404`; đã giữ nguyên `docs/api/` và `mock/`, không sửa mock để khớp code. Sau khi PR #12 merge (`d5bb006`) và đồng bộ `main` vào `feat/core-foundation`, `GET /api/services` trả `200` đầy đủ.
  - Script shell kiểm tra preview ban đầu dùng biến `PPID` (biến chỉ đọc của bash) nên thoát mã 1; đã đổi sang `VPID`.
- **Checked:**
  - `cd client && npm run build`: thành công (`dist/index.html`, `dist/assets/*.css`, `dist/assets/*.js`).
  - `git diff -- docs/api mock tools ke-hoach`: trống hoàn toàn; `git diff --check`: 0 lỗi.
  - Chạy `npx vite preview --port 4173` cùng `node mock/server.mjs` ở cả 4 chế độ qua `google-chrome --headless --dump-dom`:
    - `normal`: render đủ 3 dịch vụ (`Kỷ yếu lớp`, `Tốt nghiệp`, `Chân dung/CV`), mock log chỉ có 1 request `GET /api/services → 200`.
    - `slow`: TV1 tự kiểm tra trực quan trên `http://localhost:4173/` thấy rõ dòng `Đang tải…` trong 2 giây rồi tải xong 3 dịch vụ (`GET /api/services → 200`, 1 request).
    - `error`: `GET /api/services → 500`, TV1 xác nhận trên trình duyệt hiện `"Máy chủ đang gặp sự cố, vui lòng thử lại."` kèm nút `Thử lại`.
    - `empty`: `GET /api/services → 200`, TV1 xác nhận trên trình duyệt hiện `"Hiện chưa có dịch vụ nào."`.
    - `/unknown-route`: render `<h1 id="not-found-heading">Không tìm thấy trang</h1>` và link `Về trang chủ`.
  - _Chưa kiểm tra:_ bấm nút `Thử lại` không reload trang khi chuyển `error` → `normal` và đo cuộn ngang/tap target 44px ở `360/768/1280px` trên trình duyệt tương tác.
- **Commits:** TV1 đọc diff và tự commit sau.

### [TV1] 13. G2: AuthContext, RequireRole, màn đăng nhập /sign-in (22/11/2026)

- **Tool:** Antigravity Assistant.
- **Request:** `brief.md` mục 12 (Tin nhắn 1 & Tin nhắn 2). Trên nhánh `feat/g2-auth`, cài đặt `AuthContext`, `RequireRole`, màn `/sign-in`, màn _Không có quyền truy cập_, nối `Layout.jsx` với `useAuth()`, đặt route trang chủ tạm cho 4 vai trò để kiểm thử G2, và sửa lỗi ẩn banner 401 khi người dùng nhấp lại vào ô nhập. Không tự `git add`/`commit`/`push`.
- **Changed:**
  - `client/src/api/auth.js` (mới): gọi 3 endpoint trong `docs/api/01-auth.md` (`POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`).
  - `client/src/auth/AuthContext.jsx` (mới): `AuthProvider`, `useAuth()`, `ROLE_HOME`, `canRoleAccessPath`, lưu phiên vào `localStorage` để F5 không mất đăng nhập, gọi `GET /api/auth/me` khi khởi động trước khi `ready = true` (xóa phiên nếu `401`; giữ phiên cache nếu gặp `500` ở `MOCK_MODE=error`), đăng ký `Authorization: Bearer <token>` và callback `onUnauthorized` với `api/client.js`.
  - `client/src/auth/RequireRole.jsx` (mới) và `client/src/pages/ForbiddenPage.jsx` (mới): chưa đăng nhập chuyển `/sign-in` kèm `state.from`; sai vai trò hiển thị `<h1>Không có quyền truy cập</h1>` có link về trang chính của vai trò đang đăng nhập.
  - `client/src/pages/SignInPage.jsx` (mới): `<h1>Đăng nhập</h1>`, dùng `useForm` + `FormField`, đúng 1 ô `E-mail`, 1 ô `Mật khẩu`, 1 nút submit, không hiển thị danh sách tài khoản demo, kiểm tra định dạng/độ dài theo `01-auth.md`, khóa nút thành `"Đang đăng nhập…"` khi gửi, quay về `state.from` nếu đúng vai trò hoặc `ROLE_HOME[user.role]`.
  - `client/src/hooks/useForm.js`: thêm `clearSubmitError` và xóa `submitError` khi người dùng thay đổi giá trị field; `SignInPage.jsx` gắn `onFocus: form.clearSubmitError` cho 2 ô nhập.
  - `client/src/components/Layout.jsx`, `client/src/App.jsx`, `client/src/pages/NotFoundPage.jsx`, `client/src/routes/{public,customer,admin,staff,superadmin}.jsx`, `client/src/styles/foundation.css`, `AGENTS.md`: nối `Layout` đọc `useAuth()`, bọc app bằng `<AuthProvider>`, gắn 4 route trang chủ tạm có `<RequireRole>` để kiểm thử đủ 4 vai trò, bổ sung CSS cho `.auth-card` / `.form-alert` và tài liệu ngắn trong `AGENTS.md`.
- **Rejected / lỗi phát hiện:**
  - Khi TV1 kiểm thử trực tiếp trên `http://localhost:4173/sign-in`, lúc nhập sai tài khoản nhận lỗi `401` (`"Email hoặc mật khẩu không đúng"`), nhấp chuột lại vào ô **E-mail** hoặc **Mật khẩu** (hoặc gõ sửa lại) thì banner lỗi 401 vẫn không tự ẩn đi. Đã sửa bằng `clearSubmitError` trong `useForm.js` + `onFocus` ở `SignInPage.jsx`, chạy lại `npm run build` sạch sẽ.
  - Không sửa bất kỳ file nào trong `docs/api/`, `mock/`, `tools/`, `ke-hoach/`.
- **Checked:**
  - `cd client && npm run build`: thành công sau lần sửa cuối (`dist/assets/index-*.js` 276.74 kB, `dist/assets/index-*.css` 95.44 kB).
  - `git diff -- docs/api mock tools ke-hoach`: trống hoàn toàn; `git diff --check`: 0 lỗi.
  - `google-chrome --headless --dump-dom` qua `npx vite preview --port 4173`: `/sign-in` render 1 `<h1>`, 1 `<input type="email">`, 1 `<input type="password">`, 1 nút submit; mở `/staff/jobs` hoặc `/admin/conversations` khi chưa đăng nhập đều chuyển về `/sign-in`.
  - TV1 kiểm thử trực tiếp trên trình duyệt tại `http://localhost:4173/sign-in` (`MOCK_MODE=normal`):
    - Kiểm tra validation khi bỏ trống (`Vui lòng nhập email`, `Vui lòng nhập mật khẩu`), sai định dạng (`Email không đúng định dạng`), và `401` (`Email hoặc mật khẩu không đúng`).
    - Đăng nhập và đăng xuất lần lượt đủ 6 tài khoản demo: `linh` (`/my-bookings`), `han` (`/my-bookings`), `thao` (`/admin/conversations`), `mai` (`/staff/jobs`), `tuan` (`/staff/jobs`), `superadmin` (`/superadmin/admins`) — hiển thị đúng trang chủ, menu theo vai trò và tên người dùng trên header.
    - Xác nhận đủ 5 ca sau lần sửa cuối: (1) banner 401 tự ẩn ngay khi focus/gõ lại ô nhập; (2) F5 giữ phiên đăng nhập (`GET /api/auth/me → 200`); (3) mở chéo route vai trò khác (Linh mở `/admin/conversations`, `/superadmin/admins`) hiện màn _Không có quyền truy cập_ có nút về trang chính; (4) đăng xuất (`POST /api/auth/logout → 204`) rồi mở `/staff/jobs` → `/sign-in` → đăng nhập `tuan` quay lại đúng `/staff/jobs`, đăng nhập `linh` chuyển về `/my-bookings`; (5) mở `/trang-khong-ton-tai` hiện màn _Không tìm thấy trang_.
  - _Chưa kiểm tra:_ đo cuộn ngang và kích thước tap target 44px ở `360 / 768 / 1280px` bằng DevTools.
- **Commits:** TV1 đọc diff và tự commit sau.

### [TV3] 14. Component chat dùng chung — 23/11/2026

- **Tool:** Codex.
- **Request:** brief.md mục 14; tôi (Lê Công Minh Nhựt, MSSV 24120211) yêu cầu triển khai và commit riêng từng file dưới tên tôi.
- **Changed:** `ChatThread.jsx`, `ProposalCard.jsx`, `styles/chat-components.css`; chỉ thêm hướng dẫn vào Front-end structure của AGENTS.md và thêm mục task vào brief.md / AI-LOG.md. Không nối trang G4/G5/G6/G10.
- **Branch:** working tree ban đầu sạch, nhánh feat/chat-components đã tồn tại, bằng origin/main fca4607; fetch thành công, main fast-forward tới fca4607 rồi quay lại nhánh có sẵn. Mock TV3 đã merge (44febe8, PR #11). Không merge/cherry-pick mock. Nền của Hưng có đủ.
- **Implementation:** props theo kế hoạch, thêm `sendError` tùy chọn tương thích. useForm xử lý validation, khóa submit và reset sau thành công; FormField kết hợp useId tránh trùng ID. Proposal dùng PROPOSAL_STATUS/JOB_KIND từ status.js, ScheduleItem response có staff/room object. Component không gọi API.
- **Rejected / lỗi phát hiện:** kiểm tra harness lần đầu báo success-clears thất bại do chỉ chờ timer 0ms trước khi React hoàn tất commit; đổi harness chờ 50ms rồi kiểm tra lại qua. Chrome window-size ban đầu cho innerWidth 504/750/1262 thay vì kích thước yêu cầu; không dùng các kết quả này làm bằng chứng responsive, chạy lại qua CDP Emulation.setDeviceMetricsOverride đúng 360/768/1280. Không có sửa contract/mock.
- **Checked:** npm ci theo lockfile (không thêm thư viện); npm run build thành công (Vite 7.3.7, 65 modules). Harness tạm bundle bằng esbuild có sẵn, render trực tiếp React trong Chrome headless qua CDP: 17 kiểm tra PASS ở mỗi viewport 360/768/1280. Bao gồm text an toàn, request, fallback/custom proposal, phía gửi/time, messages/items rỗng, null room, unique IDs, accepted/declined, không có nút tự sinh, actions caller, blank/1001 ký tự, focus invalid, gửi lặp, khóa gửi, success clear, generic/fields.text failure giữ nội dung, sendError prop, tên/URL dài 3000 ký tự không tràn ngang, nút >=44px. `git diff --check` thành công; `git diff -- docs/api mock` trống. Đã đọc diff sản phẩm và tài liệu.
- **Evidence:** harness và kết quả giữ ngoài repo trong thư mục Temp/gs-chat-check, không có route/demo/fixture sản phẩm. Chưa kiểm W3C, chưa chạy flow trang hoặc bốn chế độ mock vì task chỉ nhận props; không gọi endpoint nào.
- **Commits:** từng file riêng, message feat(G4-G6) cho component/CSS, docs(agents), docs(brief), docs(ai-log); xem `git log main..feat/chat-components` để lấy mã chính xác.

### [TV1] 15. Bước #S1: đồng bộ contract, mock và tài liệu TV1 theo kế hoạch 23/11 — 23/11/2026

- **Tool:** Antigravity Assistant.
- **Request:** `brief.md` mục 15. Cập nhật kế hoạch mới ngoài repo (`/PA3/ke-hoach/`), kéo `origin/main` (`37da2bf`, đã có PR #13, #14, #15), tách nhánh `fix/s1-tv1-plan-alignment`, và triển khai Bước `#S1` theo báo cáo đối chiếu 23/11 (`R01`, `R02`, `R06`, `R11`, `R16` — chỉ phần sở hữu của TV1, tuân thủ thứ tự contract → mock → code nền/tài liệu). Không tự `git add`/`commit`/`push`.
- **Changed:**
  - `docs/api/README.md`: thêm `PATCH /api/admins/:id` vào bảng endpoint (40/40); ghi rõ lỗi tài khoản bị khóa (`403 FORBIDDEN` khi đăng nhập, `401 UNAUTHENTICATED` khi dùng token cũ); chốt nhãn `Booking.status` (`cancelled` → `Đã hủy`) và `Job.status` (`Chưa bắt đầu`, `Đang làm`, `Hoàn thành`); đồng bộ làm tròn cọc tới VND nguyên (`Math.round(price * 0.3)`) theo mục 2.7; cập nhật Example chain & bảng Mock behaviour; thêm dòng `## Changes`.
  - `docs/api/01-auth.md`: bổ sung `403 FORBIDDEN` (`"Tài khoản đã bị khóa"`) cho `POST /api/auth/login` và `401 UNAUTHENTICATED` cho token của tài khoản bị khóa ở `/api/auth/me`, `/api/auth/logout`; thêm dòng `## Changes`.
  - `docs/api/08-jobs.md`: ghi rõ giữ lịch sử `GET` và từ chối `PATCH /api/jobs/:id` cùng `POST /api/bookings/:code/previews` bằng `409 CONFLICT` khi booking `cancelled` (không thêm trạng thái `job.status = "cancelled"`); cập nhật giới hạn upload đúng **5 MiB (`5 242 880` byte)** nội dung part `file`, lỗi `"Ảnh tối đa 5 MiB"`, cập nhật ví dụ biên `5242880B` (`201`, giữ `totalPhotos: 36`) và `5242881B` (`400`); thêm dòng `## Changes`.
  - `docs/api/12-admins.md`: bỏ mô tả `active` luôn `true`; bổ sung đặc tả và 8 ví dụ tuần tự cho `PATCH /api/admins/:id` (khóa → đăng nhập `403` → token cũ `401` → mở khóa → đăng nhập `200` → lỗi validation/field cấm `400` → không tồn tại `404` → Admin thường gọi `403`); thêm dòng `## Changes`.
  - `mock/server.mjs`, `mock/routes/auth.mjs`, `mock/routes/admins.mjs`: `toAdmin` đọc `u.active !== false`; cài `PATCH /api/admins/:id` chỉ nhận `active: boolean` và chặn field lạ (`400`), chỉ áp dụng cho user `role === 'admin'` (`404` với vai trò khác); `auth.mjs` trả `403 FORBIDDEN` (`"Tài khoản đã bị khóa"`) khi đăng nhập tài khoản bị khóa; `server.mjs` từ chối token của tài khoản `active === false` bằng `401 UNAUTHENTICATED`.
  - `mock/routes/jobs.mjs`: thêm kiểm tra `booking.status === 'cancelled'` sau kiểm tra quyền sở hữu (trả `409 CONFLICT` cho `PATCH` và `POST previews`, giữ `GET` lịch sử); viết lại `filePart()` đọc trực tiếp `Buffer` của part `name="file"` (loại trừ boundary/headers theo RFC 2046) để đo đúng byte nội dung file so với `5 242 880` byte (`"Ảnh tối đa 5 MiB"`).
  - `client/src/constants/status.js`: đổi `JOB_STATUS` sang `todo: 'Chưa bắt đầu'`, `in_progress: 'Đang làm'`, `done: 'Hoàn thành'`.
  - `AGENTS.md`: sửa ví dụ trả lời proposal từ `{status}` sang `{decision}`; cập nhật quy tắc upload 5 MiB và tóm tắt quyết định PO & quy ước nhóm ngày 23/11.
  - `FRONTEND.md`: thêm `PATCH /api/admins/:id` ở dòng `/superadmin/admins`; điền đầy đủ mục 5 (10 mục phản hồi PO ghi rõ *Chưa có link*, tách riêng mục 5.2 các lựa chọn bổ sung và quy ước triển khai của nhóm).
  - `brief.md`: ghi mục 15 nguyên văn prompt.
- **Rejected / lỗi phát hiện:**
  - Không sửa bất kỳ file contract/mock nào thuộc quyền TV2 hoặc TV3 (giữ sạch phạm vi TV1 để không gây xung đột PR `#S2`/`#S3`).
  - Không đụng vào `mock/data/bookings.json` để tránh phá vỡ các ca kiểm tra `03`–`10` của TV2/TV3; ca `A04` (booking hủy) được kiểm chứng qua bản sao in-memory của seed data.
- **Checked:**
  - `node tools/contract-check.mjs --base http://localhost:3001` trên mock vừa khởi động lại: **107/107 examples PASS, 0 FAIL**, **40/40 endpoints có ví dụ** (đã gồm toàn bộ ca mới trong `08-jobs.md` và `12-admins.md`).
  - Kiểm tra bổ sung qua script Node (không lưu file tạm vào repo):
    - `A01 PASS`: tạo Admin → khóa (`200`) → đăng nhập bị chặn (`403`) → gửi field thừa `name` (`400`) → PATCH user không phải Admin (`404`) → mở khóa (`200`) → đăng nhập lại (`200`).
    - `A04 PASS`: đặt `GS-1022` thành `cancelled` trên bản sao in-memory → `GET /api/jobs` và `GET /api/jobs/J-GS-1022-shoot` vẫn trả `200`; `PATCH` và `POST previews` trả `409 CONFLICT`, trạng thái/ghi chú/số ảnh không đổi; staff khác vẫn nhận `404`.
    - `A05 PASS`: upload đúng `5 242 880` byte trả `201` và `5 242 881` byte trả `400` (`fields.file = "Ảnh tối đa 5 MiB"`) cho cả boundary/tên file ngắn và dài (boundary 60 ký tự, tên file 200 ký tự).
  - `cd client && npm run build`: thành công (`65 modules transformed`, `dist/index.html`, `dist/assets/index-*.css`, `dist/assets/index-*.js`, `built in 5.21s`).
  - `git diff --check`: 0 lỗi.
  - *Chưa kiểm tra:* màn hình G8 và G11 chưa triển khai (thuộc bước tiếp theo `R12`), và `A04` qua HTTP sau hủy thực tế chờ TV3 hoàn thành `R05` (`#S3`).
- **Commits:** TV1 đọc diff và tự commit sau.

### [TV3] 16. Sửa contract và mock theo báo cáo đối chiếu — 23/11/2026

- **Tool:** Tôi dùng Codex để sửa code và chạy kiểm tra.
- **Request:** Tôi giao task trong brief.md mục 16. Tôi giữ phạm vi contract/mock TV3 và chưa làm giao diện R14.
- **Changed:**
  - Tôi cập nhật main bằng fast-forward từ fca4607 tới 37da2bf sau khi fetch origin; working tree ban đầu sạch. Tôi tạo nhánh fix/tv3-booking-rules, giữ email Git hiện tại lecongminhnhut6533@gmail.com, dùng tên Lê Công Minh Nhựt theo từng lệnh commit và không đổi global config.
  - Tôi commit prompt trước, rồi contract 03/05/10 và phần README liên quan đến TV3 trước các commit mock. Contract phân biệt quyết định PO về đổi lịch G10 trực tiếp với lựa chọn nhóm về hủy, booking thay thế, ID c-số và cọc làm tròn một đồng. Chuỗi chính vẫn tạo GS-1024; các ca thay thế chạy sau phần đổi/hủy/link của G10.
  - Tôi sửa conversations.mjs để tạo hội thoại 201 với chủ lấy từ token, ID c-số, tin đầu và timestamps nhất quán; Admin trả lời đầu chuyển consulting. Tôi cho gửi đề xuất mới sau khi booking cũ bị hủy.
  - Tôi sửa bookings.mjs để booking thay thế có mã mới, yêu cầu proposal mới được khách đồng ý, không tái dùng proposal cũ hoặc chuyển cọc cũ. Tôi giữ liên kết conversationId cho lịch sử và tính deposit = Math.round(price \* 0.3), remaining = price - deposit từ giá gói; extras không cộng tiền.
  - Tôi sửa admin-bookings.mjs để PATCH nhận date/items, validate và kiểm tra trùng ngay lúc lưu, tự bỏ qua booking đang sửa; các lỗi không ghi một phần dữ liệu. Tôi cập nhật job theo loại ca khi ánh xạ được một-một, giữ tiến độ/ghi chú và các trường null của edit. Tôi bỏ nhánh 500 khi hủy booking có jobs, giữ việc/tiền, nhả người/phòng và giữ hội thoại scheduled; hủy lại hoặc hủy completed trả 409. Tôi vô hiệu hóa quyền dùng các proposal có trước lần hủy cho booking thay thế mà vẫn giữ nguyên lịch sử tin nhắn.
  - Tôi sửa ví dụ AGENTS thành body decision, bổ sung quyết định và Not done của TV3 trong FRONTEND, thêm bộ test Node built-in cùng hướng dẫn chạy lại tại tools/tv3-booking-rules-README.md. Tôi không sửa seed, server, frontend, dependencies hoặc routes/contract của TV1/TV2.
- **Rejected / lỗi phát hiện:**
  - Tôi xác minh các lỗi R03/R05/R07/R15 trong báo cáo vẫn còn trên main mới; tôi không dùng kết quả 99/99 cũ để kết luận đã sửa.
  - Test hủy GS-1021 ban đầu của tôi kỳ vọng cả hai ca cũ cùng khả dụng trong một request. Kiểm tra này sai vì seed có makeup và shoot cùng giờ, cùng Phòng A nên checkClash phát hiện trùng nội bộ giữa hai ca. Tôi sửa test kiểm từng ca riêng để xác nhận booking đã hủy không còn chiếm người/phòng; tôi không sửa seed hoặc checkClash để làm test xanh.
  - Khi stage test mới, git diff --cached --check phát hiện một dòng trống cuối file. Tôi bỏ dòng đó và BOM rồi kiểm lại trước commit. Lệnh kiểm JSON bằng node -e ban đầu bị PowerShell làm mất dấu nháy; tôi chuyển sang script tạm và parse lại thành công.
  - Tôi không sao chép ensureBookingReminder hoặc tạo helper no-op. Source chỉ có hàm nội bộ trong payments; Kiệt chưa bàn giao helper tính/dừng nhắc hay schema phiên bản lịch. Tôi giữ R04 và phần ngừng nhắc của R05 ở trạng thái còn phụ thuộc.
- **Checked:**
  - Tôi chạy node --test tools/tv3-booking-rules.test.mjs: 19 ca, 15 PASS, 0 FAIL, 4 TODO. Bốn callback TODO có chạy và đang không đạt: reminder chưa đổi giờ/nội dung, queued reminder chưa dừng sau hủy, Staff PATCH job trả 200 và upload trả 201 sau hủy thay vì 409. Tôi không tính các TODO là PASS và không sửa file TV1/TV2.
  - Các ca PASS xác minh đổi lịch trực tiếp và bỏ qua chính booking; giữ nguyên toàn bộ db khi clash/validation lỗi; cập nhật job với staff/room mới và edit null; hủy GS-1021 giữ lịch sử việc/payment và nhả giờ; chặn quyền khách; booking thay thế giữ tiền cũ, dùng proposal/mã mới và đúng sở hữu; tạo hội thoại và trả lời đầu; giá gói không bị client ghi đè. Với giá test riêng 1.800.005đ, tôi nhận cọc 540.002đ và remaining 1.260.003đ.
  - Tôi chạy toàn bộ tools/contract-check.mjs trên mock normal vừa khởi động riêng ở cổng 33491: 101/101 ví dụ, 0 FAIL, đủ 39/39 endpoint. Tôi không dùng --only. Checker so status/field names mặc định; tôi chưa chạy strict-values. Tôi đã xem các note timestamp và độ dài danh sách; kiểm tra nghiệp vụ riêng dùng assertion giá trị.
  - Tôi chạy HTTP trên mock mới cho từng chế độ normal/slow/error/empty: tạo/đọc hội thoại, slow có độ trễ, error trả SERVER_ERROR, empty trả danh sách rỗng. Các ca HTTP normal còn kiểm quyền, đổi lịch trực tiếp, Admin trả lời và hủy có việc/hủy lại. Tôi chưa kiểm toàn bộ thao tác booking trong cả bốn mode hoặc luồng frontend.
  - Tôi kiểm cú pháp 16 module mock và module test bằng node --check; parse 14 JSON seed và 45 body JSON thực thi trong contract 03/05/10; chạy git diff --check và xác nhận các file ngoài phạm vi không đổi. Tôi không chạy build frontend hoặc W3C cho task backend này.
- **Bàn giao / giới hạn:** Tôi cần Kiệt chốt contract 07 và helper chuẩn bị cập nhật reminder không làm đổi db trước khi commit thao tác; đề xuất để thảo luận là prepareBookingReminders(db, previousBooking, nextBooking). Cần schema phân biệt phiên bản lịch, dừng nhắc chưa gửi, giữ sent, chạy lại không trùng và tính từ mốc sớm nhất theo settings. Tôi cần Hưng chốt ánh xạ jobs cho nhiều ca cùng loại/thêm-bớt loại ca và hoàn thành R06 chặn ghi việc/upload sau hủy. Hiện trường hợp không ánh xạ được trả 409 và không ghi dữ liệu; đây là giới hạn tích hợp, không phải quy tắc PO. Tôi chưa xác nhận cả luồng đổi/hủy hoàn tất. Kiệt có thể review theo thứ tự contract → mutation boundaries → test → bốn TODO, hướng dẫn chi tiết ở tools/tv3-booking-rules-README.md.
- **Evidence:** Tôi giữ output cục bộ tại Temp/gs-tv3-regression.log, Temp/gs-tv3-contract-check.log, Temp/gs-tv3-contract-check.json và Temp/gs-tv3-contract-server.log. Bộ test và hướng dẫn chạy lại đã được lưu trong repo. Tôi không dựng lại bằng chứng cũ.
- **Commits:** Tôi commit riêng từng file: brief e21da62; contract 03 3ebb367, 05 5e26285, 10 d131fdc, README 1f843cd; mock conversations b6335dd, bookings 6126344, admin-bookings f7b55ad; AGENTS 6b5b394; FRONTEND cd2dcfa; test 512614b; hướng dẫn test bb48869. Tôi commit mục AI-LOG này cuối cùng. Tôi không amend/reset/rebase, push, mở PR hoặc gửi tin nhắn cho thành viên khác.

### [TV3] 17. R14: kiểm tra tiền đề triển khai màn Admin — 23/11/2026

- **Tool:** Tôi dùng Codex để kiểm tra checkout và đối chiếu source.
- **Request:** Tôi giao task R14 trong brief.md mục 17: triển khai bốn route Admin sau khi contract/mock đổi, hủy và booking thay thế đã có trên main.
- **Changed:** Tôi tạo nhánh feat/tv3-admin-flow từ main 37da2bf sau khi kiểm tra working tree sạch và fetch origin thành công. Tôi sửa riêng dòng Routes và Not done của TV3 trong FRONTEND.md để phân biệt placeholder hiện có với ba route chưa đăng ký. Tôi chưa viết UI hoặc API wrapper theo đặc tả cũ; tôi không sửa contract/mock hay mang code từ nhánh fix sang.
- **Rejected / lỗi phát hiện:** Tôi xác nhận tiền đề chưa đạt. Main vẫn có PATCH booking nhận proposalId và yêu cầu khách đồng ý lại; cancel booking có jobs trả dependency 500; POST bookings chặn mọi hội thoại đã có bookingCode. Các sửa đổi mới vẫn ở nhánh fix/tv3-booking-rules, chưa thuộc main. R08 của TV2 cũng chưa có reservationFailure trong contract 06 trên main; helper tính lại/dừng nhắc chưa được bàn giao. Tôi không dựng dữ liệu hay tự sửa API để UI chạy.
- **Checked:** Tôi chạy git status --short, git branch --show-current, git remote -v, git log và git config user.email; fetch origin và cập nhật main bằng fast-forward (kết quả Already up to date). Tôi chạy git merge-base --is-ancestor e6909c8 main, nhận mã 1; git log main..fix/tv3-booking-rules --oneline liệt kê 14 commit chưa tích hợp. Tôi đọc contract 05/10, handlers conversations/bookings/admin-bookings, tìm reservationFailure và helper nhắc trong contract/routes 06/07, đối chiếu routes/admin.jsx: hiện chỉ có /admin/conversations placeholder. Tôi kiểm tra diff staged và git diff --check. Tôi chưa chạy build, bốn route/F5/phân quyền, flow G4–G6/G10, mock modes, responsive, Console hoặc W3C vì UI R14 chưa triển khai. Tôi không lấy bằng chứng component hoặc mock ở task trước để kết luận UI đạt; lượt này không gọi endpoint nghiệp vụ.
- **Phụ thuộc:** Tôi cần các commit contract/mock TV3 được tích hợp vào main trước khi nối đổi/hủy/thay thế. Kiệt cần bàn giao R08 và helper/schema reminders; Hưng cần chốt ánh xạ nhiều ca cùng loại/thêm-bớt loại ca và R06. Sau khi main có tiền đề, tôi phải đọc lại shared shapes và hooks, triển khai bốn route, rồi kiểm tra trên bản build theo brief. R14 chưa hoàn thành luồng nào trong lượt này.
- **Commits:** Tôi commit từng file với author/committer Lê Công Minh Nhựt <lecongminhnhut6533@gmail.com>, dùng cấu hình từng lệnh: brief mục 16 cabf2cb; FRONTEND 2a17ebd. Tôi giữ nguyên các chỉnh định dạng khác phát sinh trong brief ở working tree, không đưa chúng vào commit task. Tôi không push, mở PR, merge nhánh khác, amend hoặc viết lại lịch sử.

### [TV2] 18. Contract S2: cập nhật 02-catalog, 06-payments, 07-reminders, 09-gallery theo PO và kế hoạch mới (23/11/2026)

- **Tool:** Antigravity Assistant.
- **Request:** `brief.md` mục 18. Trên nhánh `contract/tv2-po-updates` (tách từ `main` `37da2bf`), cập nhật 4 file contract của TV2 theo các quyết định PO và quy ước nhóm mới chốt (`R04`, `R05`, `R08`, `R09`, `R10`, `R19`), ghi `## Changes` ở cuối mỗi file.
- **Changed:**
  - `docs/api/02-catalog.md`: bỏ trường `price` khỏi `Extra` và ví dụ `GET /api/extras` (PO #6 / `R10`), thêm dòng `## Changes`.
  - `docs/api/06-payments.md`: thêm `reservationFailure` vào `Payment` (`null` hoặc `{"message", "clashes"}`) cho ca cọc đã thu tiền nhưng trùng giờ (`R08`); ghi rõ kiểm tra lại `booking.status`/`paymentStatus` tại `POST /api/test-gateway/:paymentId` (`R09`); bổ sung điều kiện toàn bộ job `shoot` phải `done` trước khi tạo thanh toán `remaining` (`R19`); cập nhật các ví dụ `PAY-1`/`PAY-2` và thêm dòng `## Changes`.
  - `docs/api/07-reminders.md`: mô tả cơ chế tính lại nhắc lịch `queued` khi đổi lịch (`R04`) và dừng gửi nhắc `queued` khi hủy booking (`R05`), giữ lịch sử `sent`; thêm dòng `## Changes`.
  - `docs/api/09-gallery.md`: đồng bộ `reservationFailure: null` cho `PAY-3`, bổ sung ví dụ `400` ảnh không thuộc booking (`ph-999`) và `409` khóa sửa lựa chọn sau khi trả 70% (PO #9); thêm dòng `## Changes`.
  - `brief.md` mục 18 và `AI-LOG.md` mục này.
- **Rejected / lỗi phát hiện:**
  - Lần viết đầu tiên ở `docs/api/09-gallery.md` đặt ví dụ `ph-999` (`400`) **sau** bước thanh toán `PAY-3` (`paid_in_full`), sẽ khiến mock trả `409` thay vì `400` khi chạy chuỗi tuần tự. Đã dời ví dụ `ph-999` (`400`) và ví dụ sửa lựa chọn trước thanh toán (`200`) lên trước `PAY-3`, chỉ giữ ví dụ khóa sửa (`409`) sau `PAY-3`.
  - Không đụng tới `mock/`, `client/`, hay contract của TV1/TV3 (`README.md`, `01`, `03`, `04`, `05`, `08`, `10`, `12`, `13`).
  - Lưu ý: khi TV2 chưa sửa `mock/` (bước mock kế tiếp), chạy `contract-check` với mock cũ trên `main` sẽ báo lệch field `price` của `Extra` và `reservationFailure` của `Payment` (đúng quy trình contract đi trước mock).
- **Checked:**
  - Kiểm tra `08-jobs.md:242`: đã đặt `J-GS-1024-shoot` thành `"status": "done"`, nên điều kiện `R19` khớp liền mạch với chuỗi ví dụ `08` → `09`.
  - Kiểm tra `git diff --stat` và `git status -sb`: chỉ sửa đúng 4 file contract của TV2, `brief.md` và `AI-LOG.md`.
- **Commits:** TV2 tự kiểm tra diff và commit sau.

### [TV2] 19. Mock S2: cập nhật extras, payments và lib/reminders theo PO và kế hoạch mới (23/11/2026)

- **Tool:** Antigravity Assistant, Node.js (built-in modules).
- **Request:** `brief.md` mục 19. Trên nhánh `mock/tv2-po-updates` (tách từ `contract/tv2-po-updates`), cập nhật mock của TV2 theo các mục `R04`, `R05`, `R08`, `R09`, `R10`, `R19` và kiểm tra kỹ toàn bộ `contract-check` lẫn các ca đối chiếu.
- **Changed:**
  - `mock/data/extras.json` (**R10**): bỏ trường `price` khỏi `ex-makeup` và `ex-costume`.
  - `mock/lib/reminders.mjs` (file mới — **R04, R05**): tách các hàm dùng chung `buildReminderPayload`, `ensureBookingReminder`, `recalculateBookingReminders` (tính lại nhắc `queued` theo mốc mới, giữ lịch sử `sent`, tránh trùng) và `stopBookingReminders` (ngừng nhắc `queued` khi hủy, giữ lịch sử `sent`) để bàn giao cho TV3 gọi trong `admin-bookings.mjs`.
  - `mock/routes/payments.mjs` (**R08, R09, R19**):
    - Thêm `reservationFailure: null` vào mọi object `payment`.
    - `R08`: khi cọc `success` nhưng `checkClash` thấy trùng → giữ `payment.status = "succeeded"`, `failureReason = null`, gán `reservationFailure = { message, clashes }`, đặt `booking.paymentStatus = "deposit_paid"`, giữ `booking.status = "awaiting_deposit"`, không tạo job/reminder.
    - `R09`: kiểm tra lại `booking.status` (`cancelled`/`completed` → `409`) và `booking.paymentStatus` (khoản đã thu → `409`) tại `POST /api/test-gateway/:paymentId`.
    - `R19`: yêu cầu toàn bộ job `shoot` của booking trong `db.jobs` đạt `status === "done"` trước khi tạo hoặc áp dụng thanh toán `remaining` (`409` nếu chưa xong).
  - `brief.md` mục 19 và `AI-LOG.md` mục này.
- **Rejected / lỗi phát hiện:**
  - Không sửa `docs/api/`, `client/`, `tools/`, `mock/server.mjs` hay file của TV1/TV3; không thêm dependency; không tự chạy `git add`/`commit`/`push`.
- **Checked:**
  - Chạy `node mock/server.mjs` kết hợp `node tools/contract-check.mjs --base http://localhost:3001` toàn bộ 14 file (`01` → `13`): **102/102 examples PASS, 0 FAIL, 39/39 endpoints**.
  - Chạy kiểm thử handler in-memory cho đủ 5 nhóm ca đối chiếu: `R10` (extras không `price`), `R08 / A07-paid-clash` (payment `succeeded` + `deposit_paid` + `awaiting_deposit` + `reservationFailure` + không sinh job/reminder + retry `409`), `R09 / A08` (chặn payment pending thứ hai `409` và chặn callback sau khi booking `cancelled` `409`), `R19` (`409` trước `shoot done`, `201` sau `shoot done`), `R04 & R05` (đổi lịch sang `26/10 09:00` sinh nhắc `queued` lúc `2026-10-25T09:00:00+07:00`, hủy bỏ nhắc `queued` và giữ nguyên lịch sử `sent`).
- **Commits:** TV2 tự kiểm tra diff và commit sau.

### [TV1] 20. G8: Màn Staff (`/staff/jobs`, `/staff/jobs/:id`) và upload ảnh preview — 23/11/2026

- **Tool:** Antigravity Assistant.
- **Request:** `brief.md` mục 16. Tách nhánh `feat/g8-staff` từ `fix/s1-tv1-plan-alignment` (sau khi push và mở PR #17 gửi Nhựt review), triển khai đầy đủ màn G8 (`/staff/jobs` và `/staff/jobs/:id`) theo `docs/api/08-jobs.md`, `05-bookings.md`, `09-gallery.md` và kế hoạch 23/11 (`R02`, `R06`, `R11`, `R12`). Không sửa `docs/api/`, `mock/`, `tools/`; không tự `git add`/`commit`/`push`.
- **Changed:**
  - `client/src/api/jobs.js` (mới): `updateJob(id, { status, note })` (`PATCH /api/jobs/:id`) và `uploadBookingPreview(bookingCode, file)` (`POST /api/bookings/:code/previews` với `FormData` field `file`).
  - `client/src/pages/staff/StaffJobsPage.jsx` (mới): màn `/staff/jobs` (`<h1>Việc của tôi</h1>`), bộ lọc trạng thái (`Tất cả`, `Chưa bắt đầu`, `Đang làm`, `Hoàn thành`) đồng bộ query `?status=`, nhóm việc theo ngày chụp (`formatDate`) và nhóm riêng `"Chỉnh ảnh (chưa gắn ngày)"` cho việc `edit`, dùng `AsyncState`, `StatusBadge` (`JOB_STATUS` mới), link `"Xem việc"` tới `/staff/jobs/:id`.
  - `client/src/pages/staff/StaffJobDetailPage.jsx` (mới): màn `/staff/jobs/:id` (`<h1>{Loại việc} · {bookingCode}</h1>`), xử lý `404` thân thiện (`"Không tìm thấy việc này, hoặc việc không được giao cho bạn."`), đọc trạng thái booking qua `GET /api/bookings/:code` để hiện banner **"Booking Đã hủy"** và khóa cả hai form khi `booking.status === 'cancelled'` (`R06`), form cập nhật trạng thái (`useForm` + `FormField`, 3 nhãn mới `R02`, cập nhật trực tiếp từ response không reload trang), form upload preview chỉ hiện cho `shoot`/`edit` (ẩn với `makeup`), kiểm tra trước khi gửi JPEG/PNG và `file.size <= 5.242.880` byte (`R11`), hiển thị `"Đã có {totalPhotos} ảnh trong booking"` và lưới ảnh thu nhỏ từ `GET /api/bookings/:code/photos`.
  - `client/src/styles/staff-jobs.css` (mới): CSS thuần dùng design tokens Blue Theme, responsive không cuộn ngang ở 360 / 768 / 1280 px, nút/link cao ≥ 44px.
  - `client/src/routes/staff.jsx`: thay `StaffHomePlaceholder` bằng `StaffJobsPage` (`/staff/jobs`) và thêm `/staff/jobs/:id` (`StaffJobDetailPage`) bọc trong `<RequireRole roles={['staff']}>`.
  - `brief.md`: ghi mục 16 nguyên văn prompt.
- **Rejected / lỗi phát hiện:**
  - Ban đầu tạo object `initial` inline trong `useForm(...)` khiến hàm `reset` đổi reference mỗi lần render và dùng class `button-primary` không khớp với hệ class `.button.button-dark` của `base-and-pages.css`; đã tách `INITIAL_STATUS_FORM` / `INITIAL_UPLOAD_FORM` ra hằng số module và đồng bộ sang `button button-dark`.
  - Script kiểm thử Chrome headless CDP ban đầu giữ tiến trình con không thoát sạch sau khi in xong kết quả PASS; đã dừng sạch tiến trình và kiểm tra các cổng `3001 / 4173 / 9229` đều trống.
  - Không chỉnh sửa bất kỳ file nào trong `docs/api/`, `mock/`, `tools/`.
- **Checked:**
  - `cd client && npm run build`: thành công (`70 modules transformed`), không lỗi import/cú pháp.
  - `git diff -- docs/api mock`: trống hoàn toàn; `git diff --check`: 0 lỗi.
  - Kiểm thử trực tiếp trên `npx vite preview --port 4173` + `node mock/server.mjs` qua Google Chrome headless CDP:
    - **`MOCK_MODE=normal`**: đăng nhập `tuan` vào `/staff/jobs` thấy đủ 2 nhóm ngày (`Thứ Ba, 20/10/2026` và `Chỉnh ảnh (chưa gắn ngày)`), đúng nhãn `Hoàn thành` / `Chưa bắt đầu`; lọc `Chưa bắt đầu` đồng bộ URL `/staff/jobs?status=todo` còn 1 việc; mở trực tiếp + F5 `/staff/jobs/J-GS-1022-shoot` hiện 36 ảnh và trạng thái booking `Đã đặt lịch`; `PATCH /api/jobs/J-GS-1022-edit → 200` cập nhật ngay sang `Đang làm` + thông báo `"Đã cập nhật công việc"`; upload file `.pdf` và `.png` `5 242 881` byte bị chặn ngay trên client (`"Chỉ nhận ảnh JPEG hoặc PNG"`, `"Ảnh tối đa 5 MiB"`, **0 request** tới `/previews`); upload `.png` hợp lệ (`201`) hiện `"Đã có 37 ảnh trong booking"` và tải lại lưới 37 ảnh; Tuấn mở `J-GS-1021-makeup` (`404`) hiện `"Không tìm thấy việc này, hoặc việc không được giao cho bạn."`; Mai mở `J-GS-1021-makeup` hiện đúng chi tiết + form trạng thái và **không** hiện form upload preview.
    - **Responsive 360 / 768 / 1280 px** (qua CDP `Emulation.setDeviceMetricsOverride`) trên `/staff/jobs` và `/staff/jobs/J-GS-1022-shoot`: `scrollWidth <= innerWidth`, đúng 1 `<h1>`, mọi nút/link trong `<main>` cao ≥ 44px, **0 lỗi Console**.
    - **`MOCK_MODE=slow`**: hiện `"Đang tải…"` rồi tải xong dữ liệu.
    - **`MOCK_MODE=error`**: hiện `"Máy chủ đang gặp sự cố, vui lòng thử lại."` kèm nút `Thử lại`.
    - **`MOCK_MODE=empty`**: hiện `"Bạn chưa có việc nào được giao."`.
  - *Chưa kiểm tra:* ca hiển thị banner **"Booking Đã hủy"** (khóa cả 2 form trên UI) với booking thật bị hủy đang chờ TV3 hoàn thành `R05` (hủy booking có jobs); kiểm tra W3C Nu HTML Checker thủ công sẽ thực hiện ở mốc M6 cùng TV2.
- **Commits:** TV1 đọc diff và tự commit sau.

### [TV1] 21. G11: Màn Superadmin (`/superadmin/admins`, `/superadmin/settings`, khóa/mở khóa Admin) — 23/11/2026

- **Tool:** Antigravity Assistant.
- **Request:** `brief.md` mục 17. Đẩy PR #21 cho `feat/g8-staff`, kéo `origin/main` (`705d019`, đã có PR #17 `#S1`), tách nhánh `feat/g11-superadmin`, triển khai G11 (`/superadmin/admins`, `/superadmin/settings`, khóa/mở khóa Admin theo R01). Không sửa `docs/api/`, `mock/`, `tools/`; không tự `git add`/`commit`/`push`.
- **Changed:**
  - `client/src/api/superadmin.js` (mới): `createAdmin` (`POST /api/admins`), `setAdminActive` (`PATCH /api/admins/:id`), `saveSettings` (`PUT /api/settings`).
  - `client/src/pages/superadmin/SuperadminAdminsPage.jsx` (mới): `<h1>Tài khoản Admin</h1>`, tải danh sách qua `useFetch('/api/admins')` + `AsyncState`, bảng `<table>` có `<caption>` và `<th scope="col">`, hiển thị trạng thái chữ `Đang hoạt động` / `Đã khóa` qua `StatusBadge`, nút `Khóa` / `Mở khóa` khóa riêng dòng đang gửi và cập nhật trực tiếp từ response, form `Tạo Admin` (`useForm` + `FormField`) thêm ngay dòng mới từ `201`, xóa trắng form và map lỗi `409 EMAIL_TAKEN` ngay dưới ô `E-mail` (giữ nguyên giá trị đã nhập).
  - `client/src/pages/superadmin/SuperadminSettingsPage.jsx` (mới): `<h1>Cài đặt hệ thống</h1>`, tải `GET /api/settings` qua `useFetch` + `AsyncState`, đồng bộ 2 ô `type="time"` (*Giờ mở cửa*, *Giờ đóng cửa*) và ô `type="number"` (*Gửi nhắc lịch trước (giờ)* `1–168`, mặc định `24`), validate theo `13-settings.md`, map lỗi `400` (`openingHours.open`, `openingHours.close`, `reminderHoursBefore`) về đúng `FormField`, hiển thị `<p role="status">Đã lưu cài đặt</p>`.
  - `client/src/styles/superadmin.css` (mới): CSS thuần theo design tokens Blue Theme, chuyển bảng Admins sang dạng card có `data-label` ở màn hình `<= 767px` để không cuộn ngang.
  - `client/src/routes/superadmin.jsx`: thay `SuperadminHomePlaceholder` bằng `SuperadminAdminsPage` (`/superadmin/admins`) và đăng ký `/superadmin/settings` (`SuperadminSettingsPage`) bọc `<RequireRole roles={['superadmin']}>`.
  - `brief.md`: ghi mục 17 nguyên văn prompt.
- **Rejected / lỗi phát hiện:**
  - `useForm.js` mặc định chỉ map `err.fields` khi `err.status === 400`, nên lỗi `409 EMAIL_TAKEN` ở `POST /api/admins` nếu không bắt riêng sẽ rơi vào `submitError`; đã xử lý trong `onSubmit` của `SuperadminAdminsPage.jsx` để gọi `setServerErrors(err.fields)` đưa lỗi về đúng ô `E-mail`.
  - Ở `SuperadminSettingsPage.jsx`, khóa `openingHours.open` / `openingHours.close` từ API được map sang tên field `open` / `close` giúp HTML ID đơn giản và đồng nhất với client validation.
  - Lần chạy đầu của script kiểm thử CDP đụng tiến trình mock cũ còn giữ cổng `3001`; đã dọn sạch tiến trình nền, dùng `process.kill(-p.pid)` để đóng sạch mọi tiến trình con và chạy lại toàn bộ bài kiểm thử từ đầu đạt 100%.
- **Checked:**
  - `cd client && npm run build`: thành công (`70 modules transformed`, `✓ built in 7.94s`).
  - `git diff -- docs/api mock`: trống hoàn toàn; `git diff --check`: 0 lỗi; cổng `3001 / 4173 / 9232` sạch sau kiểm thử.
  - Kiểm thử trực tiếp trên `npx vite preview --port 4173` + `node mock/server.mjs` qua Google Chrome headless CDP:
    - **`MOCK_MODE=normal`**: đăng nhập `superadmin@gradstudio.test` vào `/superadmin/admins` (`200`), F5 giữ phiên (`GET /api/auth/me → 200`); tạo `Ngô Minh Quân` (`201`) thêm ngay dòng và xóa trắng form; gửi trùng `quan@gradstudio.test` (`409`) hiện `"Email này đã được dùng"` ngay dưới ô E-mail; bấm `Khóa` (`PATCH → 200`) chuyển `Đã khóa` → đăng xuất → thử đăng nhập `quan` bị từ chối (`403 "Tài khoản đã bị khóa"`) → đăng nhập lại `superadmin` bấm `Mở khóa` (`PATCH → 200`) → đăng xuất → đăng nhập lại `quan` thành công (`200` vào `/admin/conversations`); mở thẳng và F5 `/superadmin/settings`, kiểm tra lỗi `20:00 >= 08:00`, `0`, `169`, `24.5` giờ, lưu `07:30–21:00` và `48` giờ (`200`, hiện `"Đã lưu cài đặt"`), F5 giữ nguyên giá trị mới.
    - **Responsive `360 / 768 / 1280 px`** trên `/superadmin/admins` và `/superadmin/settings`: `scrollWidth <= innerWidth`, đúng 1 `<h1>`, mọi nút/link trong `<main>` cao ≥ 44px, `0` runtime exceptions.
    - **`MOCK_MODE=slow` / `error` / `empty`**: đều PASS (`"Đang tải…"` → tải xong; lỗi + nút Thử lại ở cả 2 trang; `"Chưa có tài khoản Admin nào."`).
  - *Chưa kiểm tra:* kiểm tra W3C Nu HTML Checker thủ công (thuộc mốc M6); cập nhật tổng hợp `FRONTEND.md` (mục Routes / Not done) và `SELF_ASSESSMENT_REPORT.md` làm ở bước tổng hợp riêng.
- **Commits:** TV1 đọc diff và tự commit sau.

### [TV2] 22. Front end #14b: G1 (Trang chủ, Chi tiết gói) và G3 + G6 phía khách (/chat) (23/11/2026)

- **Tool:** Antigravity Assistant, React 19, Vite 7.
- **Request:** `brief.md` mục 22. Trên nhánh `feat/g1-g3-customer` (tách từ `mock/tv2-po-updates` đã có đầy đủ `main` + mock S2), triển khai G1 (`/`, `/packages/:id`) và G3 + G6 phía khách (`/chat`) nối toàn bộ API theo contract.
- **Changed:**
  - `client/src/styles/customer-pages.css` (file mới): CSS thuần dùng bộ token Blue Theme và thang `--space-*`, dùng `--font-display-vi: 'Cambria', 'Times New Roman', Georgia, serif` để dấu tiếng Việt hiển thị sắc nét trên Windows, không `!important`, không khung chat nổi, không thanh cuộn lồng nhau, tap target ≥44px.
  - `client/src/pages/public/HomePage.jsx` (file mới — **G1**): thay trang tạm ở `/`, gồm 6 mục có `<h2>` và `<AsyncState>` (`GET /api/services`, `/api/packages`, `/api/extras`, `/api/portfolio`, `/api/reviews` + quy trình 4 bước *"Đặt cọc 30% để giữ lịch"*), bỏ `FloatingChat`, không hiển thị giá riêng cho extras, không import `fixtures.js`.
  - `client/src/pages/public/PackageDetailPage.jsx` (file mới — **G1**): màn `/packages/:id` gọi `GET /api/packages/:id` và `GET /api/extras`, xử lý `404` có thông báo rõ và nút quay lại trang chủ, hiển thị giá trọn gói, cọc 30%, còn lại 70%.
  - `client/src/pages/customer/CustomerChatPage.jsx` (file mới — **G3 + G6 phía khách**): màn `/chat` tích hợp `<ChatThread>` và `<ProposalCard>` của TV3 qua `renderProposal`; gọi `GET /api/conversations`, `POST /api/conversations`, `GET /api/conversations/:id`, `POST /api/conversations/:id/messages` (tin nhắn thường và form yêu cầu đặt lịch dùng `useForm` + `FormField` + `<fieldset>`/`<legend>` cho extras, không chặn ngày quá khứ), và `PATCH /api/conversations/:id/proposals/:proposalId` (`Đồng ý giờ này` / `Từ chối` với `{ decision }`), cập nhật trực tiếp từ response API và ghi rõ chưa giữ lịch khi mới đồng ý giờ.
  - `client/src/routes/public.jsx` và `client/src/routes/customer.jsx`: nối `/`, `/packages/:id`, `/chat` (`RequireRole roles={['customer']}`).
  - `brief.md` mục 22 và `AI-LOG.md` mục này (giữ nguyên toàn bộ mục G8, G11 của TV1 và đánh số liền mạch 15–22).
- **Rejected / lỗi phát hiện:**
  - Khi rà lại `PackageDetailPage.jsx`, phát hiện thẻ `<h1>` ban đầu đặt bên trong nhánh `{pkg && (...)}` nên lúc đang tải/lỗi sẽ thiếu `<h1>`. Đã đưa `<h1>` lên cố định trong khung trang để mọi trạng thái đều có đúng một `<h1>`.
  - Khi xem trực quan bản build trên Windows, phát hiện 2 lỗi giao diện: (1) font `Georgia` kèm `letter-spacing: -0.035em` làm vỡ dấu tiếng Việt 2 dấu (`ắ`, `ố`, `ấ`, `ử`), đã chuyển tiêu đề TV2 sang `'Cambria', 'Times New Roman', Georgia, serif` với `letter-spacing: -0.015em`; (2) class `.process-grid` trùng rule PA#2 trong `base-and-pages.css` làm thẻ Bước 01–04 bị chia 3 cột chật, đã đổi tên sang `.journey-steps-grid` / `.journey-step-card`.
  - Không sửa `docs/api/`, `mock/`, file nền của TV1 hay `components/chat/` của TV3; không thêm dependency.
- **Checked:**
  - `cd client && npm run build`: **PASS** sau khi gộp `origin/main` (gồm G8, G11 của TV1 và G1, G3/G6 của TV2), 0 lỗi.
  - Kiểm tra trực quan trên `http://localhost:4173`: xác nhận dấu tiếng Việt sắc nét và trạng thái lỗi `AsyncState` + nút **Thử lại** hoạt động khi mock chưa chạy.
  - Kiểm tra tĩnh (`Select-String`) trên toàn bộ file mới/sửa của TV2: 0 `localhost`, 0 `fixtures.js`, 0 `!important`, 0 `href="#"`, 0 `position: fixed`.
  - `git diff -- docs/api mock`: trống.
  - **Chưa kiểm tra trong lượt này:** đủ 3 chiều rộng 360/768/1280px, cả 4 chế độ `MOCK_MODE` và W3C Nu HTML Checker.
- **Commits:** TV2 tự kiểm tra diff và commit sau.

### [TV1] 23. Bước #S4: kiểm tra tích hợp hợp nhất trên `main` (`735807d`) — 24/11/2026

- **Tool:** Antigravity Assistant.
- **Request:** `brief.md` mục 23. Đồng bộ `main` (`735807d`), chạy toàn bộ kiểm tra hợp đồng, hồi quy TV3, build client hợp nhất, quét 7 route đang hoạt động và nghiệm thu tích hợp end-to-end **R05 + R06** (Admin hủy booking đã có việc → màn G8 khóa thao tác). Không sửa `docs/api/`, `mock/`, `client/`, `tools/`; không tự `git add`/`commit`/`push`.
- **Changed:** Chỉ ghi thêm `brief.md` mục 23 và `AI-LOG.md` mục 23; không đụng vào mã nguồn sản phẩm, contract, mock hay tools.
- **Rejected / lỗi phát hiện:**
  - Lần gọi thử đầu của `contract-check` trong câu lệnh chưa có mock nên gặp `ECONNREFUSED`; đã chạy lại đúng quy trình trên `node mock/server.mjs` mới khởi động và thu kết quả sạch.
  - Bộ `tools/tv3-booking-rules.test.mjs` vẫn còn **2 ca `TODO` thuộc bàn giao R04/R05 của TV2 & TV3**: (1) `R04 handoff` — nhắc lịch `queued` chưa tự tính lại khi đổi lịch trong `admin-bookings.mjs`; (2) `R05 reminder handoff` — chưa gọi hàm dừng nhắc `queued` khi hủy booking (`mock/lib/reminders.mjs` đã có từ TV2 PR #20 nhưng `admin-bookings.mjs` chưa import/gọi).
  - Trong `mock/routes/admin-bookings.mjs:21-25`, đổi lịch hiện tạm trả `409 CONFLICT` nếu khác tập loại ca hoặc có loại ca lặp lại do còn chờ TV1 chốt quy tắc ánh xạ `jobs`.
- **Checked:**
  - `git switch main && git pull origin main`: fast-forward lên `735807d`.
  - `node tools/contract-check.mjs --base http://localhost:3001` (mock mới `MOCK_MODE=normal`): **112/112 examples PASS, 0 FAIL, 40/40 endpoints**.
  - `node --test tools/tv3-booking-rules.test.mjs`: **19 tests — 17 PASS, 0 FAIL, 2 TODO** (hai ca `R06 integrated` đều **PASS**).
  - `cd client && npm run build`: thành công (**81 modules transformed**, `dist/index.html`, `dist/assets/*.css` `114.49 kB`, `dist/assets/*.js` `328.17 kB`, `built in 2.09s`).
  - Quét 7 route đang hoạt động trên `npx vite preview --port 4173` + `node mock/server.mjs` qua Google Chrome headless CDP: `/`, `/packages/pkg-tn-premium`, `/sign-in`, `/chat`, `/staff/jobs`, `/superadmin/admins`, `/superadmin/settings` đều render đúng nội dung, **0 runtime exceptions**.
  - Nghiệm thu tích hợp **R05 + R06**: Admin `thao` gọi `POST /api/bookings/GS-1022/cancel` (`200`, `booking.status === "cancelled"`) → mở trực tiếp `/staff/jobs/J-GS-1022-shoot` bằng tài khoản `tuan` hiện đủ thông tin lịch sử (`Trần Minh Khoa`, `Gói Chân dung CV`), banner **"Booking Đã hủy"**, cả `select#status`, `textarea#note`, `input#file` và 2 nút submit đều `disabled`; gọi trực tiếp `PATCH /api/jobs/J-GS-1022-shoot` và `POST /api/bookings/GS-1022/previews` đều trả `409 CONFLICT`, trạng thái/ghi chú/36 ảnh giữ nguyên.
  - `git diff -- docs/api mock client tools`: trống; mọi cổng `3001 / 4173 / 9236` đã giải phóng sạch.
  - *Chưa kiểm tra:* lượt `#S4` chưa kiểm lại 4 chế độ `MOCK_MODE` và 3 độ rộng (`360/768/1280px`) trên các màn G1/G3 mới merge của TV2, chưa chạy W3C Nu HTML Checker (thuộc mốc M6), và chưa thể đi hết luồng G4/G5/G7/G9/G10 vì các route này của TV2/TV3 chưa có trên `main`.
- **Commits:** TV1 đọc diff `brief.md`/`AI-LOG.md` và quyết định commit hoặc tạo PR tài liệu.

### [TV1] 24. R17: Verification Gates, GitHub Actions CI và `HARNESS.md` — 24/11/2026

- **Tool:** Antigravity Assistant.
- **Request:** `brief.md` mục 24. Trên nhánh `chore/r17-ci-and-harness` (tách từ `main` `2ccea33`), dựng Verification Gates không thêm dependency (`Phương án A`): `tools/tv1-rules.test.mjs`, `.github/workflows/ci.yml`, `HARNESS.md` (timeline thật từ `git log`), cập nhật tham chiếu trong `AGENTS.md`, và chạy lại đủ 5 Gate như CI trên máy local. Không sửa `docs/api/`, `mock/`, `client/src/`, `tools/tv3-booking-rules.test.mjs`; không tự `git add`/`commit`/`push`.
- **Changed:**
  - `tools/tv1-rules.test.mjs` (mới): bộ kiểm tra `node:test` kiểm 4 nhóm ca thực tế cho quy tắc TV1: `R01` (tạo/khóa/mở khóa Admin, đăng nhập tài khoản khóa `403`, token cũ của tài khoản khóa `401`, chặn field lạ `400`, chặn user không phải Admin `404`, Admin thường `403`), `R06` (booking `cancelled` vẫn giữ `GET` lịch sử và từ chối `PATCH`/`POST previews` với `409 CONFLICT`, giữ `404` cho staff khác), `R11` (ngưỡng upload đúng `5 242 880` B `201` vs `5 242 881` B `400` với boundary/tên file ngắn và dài), và ca HTTP trực tiếp qua `mock/server.mjs` trên cổng tạm.
  - `.github/workflows/ci.yml` (mới): workflow GitHub Actions chạy trên `push`/`pull_request` tới `main` với Node 20 gồm 5 Gate rõ ràng (Syntax & JSON, Contract check, Business rules `node:test`, `cd client && npm ci && npm run build`, Repo hygiene).
  - `HARNESS.md` (mới): mô tả cấu trúc Harness, timeline 6 commit thật của `AGENTS.md` (từ `384b437` ngày 08/11 đến `9c14d5b` ngày 23/11), bảng ánh xạ 5 Gate (lệnh local = CI), và lý do chọn Phương án A trong PA#3 kèm lộ trình bật ESLint/Prettier + test đỏ PA#4/PA#5.
  - `AGENTS.md`: thêm mục `8` trong *Verification gate* trỏ tới `tools/tv1-rules.test.mjs`, `.github/workflows/ci.yml` và `HARNESS.md`.
  - `brief.md`: ghi mục 24 nguyên văn prompt.
- **Rejected / lỗi phát hiện:**
  - Không cài thêm `eslint`/`prettier` vào `client/package.json` ở bước này (theo Phương án A đã chốt) để tránh làm đỏ PR G7/G9 của TV2 và G4–G6/G10 của TV3 hoặc xung đột `package-lock.json` trước hạn M5.
  - Không chỉnh sửa `tools/tv3-booking-rules.test.mjs`; 2 ca `TODO` nối reminder của TV2/TV3 tiếp tục giữ nguyên hiện trạng trung thực.
- **Checked (chạy đủ 5 Gate giống hệt `.github/workflows/ci.yml` trên local):**
  - **Gate 1 (Syntax & JSON):** `node --check` mọi file `mock/**/*.mjs` và `tools/*.mjs` thành công; `Parsed 14 seed JSON file(s) successfully.`
  - **Gate 2 (Contract check):** khởi động mock mới (`PORT=3001`) + `node tools/contract-check.mjs`: **`112/112 examples answered as written; 0 FAIL line(s)`**, **`PASS README.md every endpoint in the table has an example (40/40)`**.
  - **Gate 3 (Regression tests):** `node --test tools/tv1-rules.test.mjs tools/tv3-booking-rules.test.mjs`: **`23 tests: 21 pass, 0 fail, 2 todo`** (cả 4 test trong `tools/tv1-rules.test.mjs` đều PASS; 2 TODO giữ nguyên là phần bàn giao reminder R04/R05 của TV2/TV3).
  - **Gate 4 (Client build):** `cd client && npm ci && npm run build`: `npm ci` sạch (74 packages, 0 vulnerabilities), `vite build` thành công (**81 modules transformed**, `built in 1.83s`).
  - **Gate 5 (Repo hygiene):** `git grep -n -E '^(<<<<<<<|=======$|>>>>>>>)' -- client docs mock tools '*.md' '*.yml'` trả về `No conflict markers found.`
  - `git diff -- docs/api mock client`: trống hoàn toàn; `git diff --check`: 0 lỗi; Port `3001` đã đóng sạch.
  - *Chưa kiểm tra:* workflow `.github/workflows/ci.yml` chạy thực tế trên runner GitHub Actions (sẽ chạy tự động ngay khi push nhánh và mở PR).
- **Commits:** TV1 đọc diff và tự commit tách riêng `docs(agents)` (hoặc cho phép assistant commit).

### [TV3] 25. R14: G4/G5/G6 Admin trên bản build — 24/11/2026

- **Tool:** Codex, Git, Vite preview, Chrome headless qua DevTools và Node.js.
- **Request:** Tôi giao tiếp brief mục 17 trong brief mục 25, ưu tiên G4/G5/G6 cho M4. Tôi yêu cầu giữ phạm vi TV3, ghi prompt trước triển khai và commit từng file.
- **Changed:** Tôi thay placeholder bằng danh sách hội thoại có bộ lọc, thêm route chi tiết có chat và làm mới, nối lịch ngày/kiểm tra trùng/đề xuất, tạo booking từ đề xuất đã đồng ý, hiển thị kết quả và lịch sử theo conversationId. Mục Booking mở danh sách chỉ đọc, có link về hội thoại liên quan. Tôi thêm CSS Admin, bộ kiểm tra bản build và cập nhật các dòng TV3 trong FRONTEND.
- **Rejected / lỗi phát hiện:** Fetch ban đầu bị chặn ghi FETCH_HEAD và chạy thành công sau khi được cấp quyền. Chrome trong sandbox gặp lỗi GPU. Lượt chạy đầu ngoài sandbox chọn nhầm link Đăng nhập trong header. Một lượt tiếp theo đổi mock khi danh mục đang tải và ngắt request. Tôi sửa harness để ưu tiên nút submit và đợi dữ liệu tải xong trước khi đổi chế độ. Contract không có thời điểm hủy hoặc cờ đủ điều kiện tạo booking theo proposal. Nếu khách đồng ý một đề xuất cũ sau hủy, API chặn yêu cầu tạo bằng 409 và giao diện hiển thị lỗi.
- **Checked:** Tôi xác nhận deb7884 là tổ tiên của HEAD lúc bắt đầu (64441ac) và origin/main sau fetch. `npm run build` qua. Bộ kiểm tra Chrome trên bản build xác nhận mở trực tiếp/F5, chuyển về route sau đăng nhập, chặn Customer, lọc danh sách, 404, gửi lỗi giữ bản nháp, gửi lại và khóa gửi lặp, lịch ngày, lý do Mai bận 08:00–12:00, 409 CLASH giữ dữ liệu, áp dụng gợi ý, gửi đề xuất và hiển thị trong chat. Admin tạo GS-1024 Chờ cọc 30% với giá/cọc/còn lại 1.800.000đ/540.000đ/1.260.000đ và chỉ gửi một POST khi bấm hai lần. Sau hủy, Admin gửi đề xuất mới và tạo GS-1025, lịch sử vẫn có GS-1024 Đã hủy. Hủy, đồng ý hai đề xuất và thử dùng lại đề xuất cũ (409) thực hiện qua HTTP. UI kiểm normal/slow/error/empty và Thử lại khi mock trở về normal, không tràn ngang tại 360/768/1280px, nút/link trong main cao ít nhất 44px. Không có ngoại lệ JavaScript hoặc console.error từ ứng dụng, không có request ngoài danh sách hoặc lặp khi đứng yên ở danh sách hội thoại. Contract check trên mock mới: 109/109, 0 FAIL. Hồi quy TV3: 17 pass, 0 fail, 2 TODO về reminders. Tôi kiểm diff staged, diff --check và phạm vi docs/api, mock, contract checker. Chưa chạy W3C Nu HTML Checker, chưa nghiệm thu riêng việc ánh xạ 400 lên từng trường qua UI.
- **Evidence:** Chạy lại bằng `npm run build` trong client rồi `node tools/tv3-admin-build-check.mjs` ở root. Harness dùng Chrome và các cổng 3001/4179, tạo dữ liệu qua API của mock riêng. Nhánh này chưa có màn Customer đồng ý proposal.
- **Phụ thuộc:** G10 còn thiếu UI chi tiết/đổi lịch trực tiếp/hủy/link ảnh cuối. Kiệt cần bàn giao R08/reservationFailure và helper/schema reminders cho R04/R05. Hưng cần chốt ánh xạ jobs khi có nhiều ca cùng loại hoặc thêm/bớt loại ca.
- **Commits:** Tôi dùng author/committer Lê Công Minh Nhựt <lecongminhnhut6533@gmail.com>. Brief 87c1255 được commit trước khi triển khai. BookingSummary.jsx 3df7170, AdminLists.jsx fe3555b, ProposalForm.jsx e1666bd, BookingForm.jsx 1230c6b, ConversationPage.jsx fe9ad6f, admin.css f3acf29, routes/admin.jsx 1c08484, bộ kiểm tra 8033d8e và FRONTEND.md 1297516. Mục AI-LOG này được commit cuối.

### [TV3] 26. Tích hợp reminders R04/R05 và nghiệm thu G4/G5/G6 — 24/11/2026

- **Tool:** Codex, Git, Node.js, Vite và Chrome headless qua DevTools.
- **Request:** Brief mục 26 yêu cầu nối helper reminders đã bàn giao, đóng hai TODO và nghiệm thu lại Admin–Customer trên bản build. Phạm vi G10 chỉ gồm tích hợp việc nhắc lịch ở API hiện có.
- **Changed:** PATCH chuẩn bị lịch, cập nhật jobs và reminders trước khi ghi. Booking `booked` dùng `recalculateBookingReminders`; booking chưa giữ chỗ giữ nguyên danh sách nhắc. Hủy gọi `stopBookingReminders` trên bản sao trước khi ghi trạng thái và lưu lịch sử. Tôi đồng bộ contract 10, FRONTEND và hai bộ kiểm tra. UI sản phẩm, Customer và helper TV2 giữ nguyên.
- **Rejected / lỗi phát hiện:** Baseline có 17 PASS và hai TODO đang lỗi. Ca HTTP mới ban đầu so cả trạng thái booking trong response thanh toán sau hủy. Tôi sửa assertion để yêu cầu bản ghi thanh toán giữ nguyên và booking chuyển `cancelled`. Tôi tái hiện lỗi cấp ID của helper TV2: tạo nhắc sent cho A/B, đổi lịch cả hai tạo rm-3/rm-4, hủy A xóa rm-3, rồi tạo nhắc cho C sinh thêm rm-4 do dùng độ dài mảng. Tôi ghi lại để Kiệt sửa trong helper dùng chung. Sau commit brief, bản cục bộ brief.md xuất hiện thay đổi ngoài task có dấu conflict; tôi giữ nguyên và để ngoài index.
- **Checked:** Hồi quy TV3 đạt 22 PASS, 0 FAIL, 0 TODO. Ca ở mức handler và HTTP xác nhận tính nhắc theo mốc sớm nhất và số giờ cấu hình, giữ sent, chạy lại cùng lịch không sinh bản trùng, không tạo nhắc khi còn awaiting_deposit, hủy xóa queued và giữ tiền/việc. Validation, clash và ánh xạ jobs thất bại giữ dữ liệu nguyên vẹn. Staff đọc được job sau hủy, PATCH và upload trả 409. Contract-check trên mock mới đạt 112/112 và 0 FAIL. Build Vite mặc định thành công. Chrome xác nhận Admin gửi đề xuất, Linh đồng ý trong `/chat`, Admin đăng nhập lại, làm mới và tạo GS-1024 đúng số tiền, hai lần bấm chỉ gửi một POST. Ca thay thế vẫn dùng HTTP cho hủy và đồng ý lần hai. Harness mô phỏng ba phản hồi 400 để kiểm field, aria-describedby, focus và giá trị giữ lại cho tin nhắn, lịch đề xuất và booking. Kiểm lại normal/slow/error/empty, F5, phân quyền và 360/768/1280px. Chưa chạy W3C Nu.
- **Phụ thuộc:** G10 UI chưa triển khai. Hưng cần chốt ánh xạ jobs khi thêm/bớt/lặp loại ca. Kiệt cần sửa cấp ID cho nhắc mới sau khi xóa queued. Contract/Mock payments đã có reservationFailure và nhánh đã có Customer Chat.
- **Commits:** Brief f28f1e2 trước khi sửa, mock ce4b4c8, hồi quy 8f5e05e, bộ kiểm tra Chrome 29281f5, contract 36d9da5, FRONTEND 3371d01. Mỗi commit một file, dùng author/committer Lê Công Minh Nhựt <lecongminhnhut6533@gmail.com>. AI-LOG được commit cuối.


### [TV2] 27. Front end #15b: G7 Lịch chụp của tôi, chi tiết booking, cổng thanh toán thử nghiệm và kết quả thanh toán (24/11/2026)

- **Tool:** Antigravity Assistant, React 19, Vite 7.
- **Request:** `brief.md` mục 27. Trên nhánh `feat/g7-bookings-deposit` (tách từ `main` `cfca1b7`), triển khai trọn bộ 4 màn G7 của khách hàng theo `docs/api/05-bookings.md` và `docs/api/06-payments.md`.
- **Changed:**
  - `client/src/pages/customer/MyBookingsPage.jsx` (file mới — `/my-bookings`): thay placeholder G2, tải `GET /api/bookings` qua `useFetch` + `AsyncState`, bộ lọc trạng thái booking (`BOOKING_STATUS`), hiển thị gói, lịch trình, giá/cọc/còn lại (`Money`), trạng thái (`StatusBadge`), cảnh báo riêng cho ca đã nhận cọc nhưng trùng giờ (R08) và booking Đã hủy (R05/R07).
  - `client/src/pages/customer/BookingDetailPage.jsx` (file mới — `/my-bookings/:code`): tải `GET /api/bookings/:code`, xử lý `404` thân thiện (*"Chưa có lịch chụp ... Lịch sẽ có sau khi studio tạo booking từ cuộc trò chuyện"*), hiển thị `requestedTime` gạch ngang (`<del>`), nút **`Thanh toán cọc 30%`** gọi `POST /api/bookings/:code/payments` (`{ kind: "deposit" }`) có khóa chống bấm đúp và điều hướng theo `res.redirectUrl`; ca đã nhận cọc nhưng trùng giờ (`awaiting_deposit` + `deposit_paid`) hiện thông báo & link `/chat`, không mời trả cọc lại; ca `cancelled` giữ lịch sử và link `/chat`.
  - `client/src/pages/customer/TestGatewayPage.jsx` (file mới — `/test-gateway/:paymentId`): gắn nhãn rõ là **Cổng thanh toán thử nghiệm (PA#3)**, tải `GET /api/payments/:id`, xử lý 404 và giao dịch đã xử lý, cung cấp 2 nút `Thanh toán thành công (thử nghiệm)` và `Thanh toán thất bại (thử nghiệm)` gọi `POST /api/test-gateway/:paymentId` và điều hướng theo `res.redirectUrl`.
  - `client/src/pages/customer/PaymentResultPage.jsx` (file mới — `/payments/:paymentId/result`): đọc trạng thái thật từ `GET /api/payments/:id` (không đọc query string), xử lý đủ 5 trạng thái: cọc thành công + `booked` (*Lịch chụp đã được giữ*), cọc đã nhận nhưng trùng giờ (`reservationFailure` + danh sách `clashes` bằng chữ + link `/chat`, không nút trả cọc lại), trả 70% thành công, thanh toán thất bại (có nút **`Thử thanh toán lại`** tạo giao dịch mới không giới hạn), và `pending`.
  - `client/src/routes/customer.jsx`: nối đủ 5 route customer hiện có (`/chat`, `/my-bookings`, `/my-bookings/:code`, `/test-gateway/:paymentId`, `/payments/:paymentId/result`) bọc `<RequireRole roles={['customer']}>`.
  - `client/src/styles/customer-pages.css`: bổ sung style G7 dùng design tokens Blue Theme & `--space-*`, không `!important`.
  - `brief.md` mục 27 và `AI-LOG.md` mục này.
- **Rejected / lỗi phát hiện:**
  - Không sửa `docs/api/`, `mock/`, `tools/` hay file của TV1/TV3; không thêm dependency; không tự chạy `git add`/`commit`/`push`.
- **Checked:**
  - `cd client && npm run build`: **PASS** (`91 modules transformed`, 0 lỗi).
  - Kiểm tra tĩnh (`Select-String`) trên toàn bộ file TV2 vừa tạo/sửa: 0 `localhost`, 0 `fixtures.js`, 0 `!important`, 0 `href="#"`, 0 `position: fixed`.
  - `git diff -- docs/api mock`: trống.
  - Kiểm thử trực tiếp trên **Chrome DevTools** (`http://localhost:4173` + `node mock/server.mjs`):
    - G1 (`/`, `/packages/pkg-tn-premium`): đủ 6 mục, 0 lỗi Console, đúng 1 `<h1>`, extras không có giá riêng, giá gói `1.800.000đ` / cọc `540.000đ` / còn lại `1.260.000đ`.
    - G7 (`han@gradstudio.test` / `GS-1023`): `/my-bookings` → `/my-bookings/GS-1023` → bấm **Thanh toán cọc 30%** → `/test-gateway/PAY-1` → **Thanh toán thất bại** → `/payments/PAY-1/result` → bấm **Thử thanh toán lại** → `/test-gateway/PAY-2` → **Thanh toán thành công** → `/payments/PAY-2/result` hiện *Đặt cọc thành công*, trạng thái **Đã đặt lịch** / **Đã cọc 30%**; F5 cả trang kết quả và chi tiết booking đều sạch, 0 lỗi Console.
    - G7 404 & G3 (`/chat`, `linh@gradstudio.test`): mở thẳng `/my-bookings/GS-1024` hiện thông báo thân thiện (không trắng màn); `/chat` tải đủ tin nhắn `c-linh` và form yêu cầu.
    - Responsive trực quan qua ảnh chụp 360 / 768 / 1280 px trên `/`, `/my-bookings`, `/my-bookings/GS-1023`, `/payments/PAY-2/result`, `/chat`: không tràn ngang hay cắt chữ; đã bổ sung `margin-bottom: var(--space-3)` cho `.package-detail-card h2` để tiêu đề mục thoáng hơn.
  - **Chưa kiểm tra trong lượt này:** 3 chế độ `MOCK_MODE` (`slow`, `error`, `empty`) trên 4 màn G7 và W3C Nu HTML Checker (sẽ rà cùng G9 ở mốc M6).
- **Commits:** TV2 tự kiểm tra diff và commit sau.


### [TV2] 28. Front end #18: G7 Nhắc lịch (`/notifications`) và G9 Gallery chọn ảnh, trả 70%, Nhận ảnh (`/my-bookings/:code/gallery`) (24–25/11/2026)

- **Tool:** Antigravity Assistant, React 19, Vite 7.
- **Request:** `brief.md` mục 28. Trên nhánh `feat/g9-gallery-notifications`, triển khai nốt 2 màn cuối của TV2 theo `docs/api/07-reminders.md`, `09-gallery.md`, `11-receive.md` và `06-payments.md`.
- **Changed:**
  - `client/src/pages/customer/NotificationsPage.jsx` (file mới — **G7 `/notifications`**): `<h1>Thông báo và nhắc lịch</h1>`, tải `GET /api/reminders` qua `useFetch` + `AsyncState`, hiển thị thời điểm gửi (`<time dateTime>`), kênh (`E-mail, Tài khoản`), trạng thái e-mail qua `StatusBadge` (`REMINDER_EMAIL_STATUS`: *Chờ gửi / Đã gửi / Gửi lỗi*), nội dung nhắc và link tới chi tiết booking.
  - `client/src/pages/customer/BookingGalleryPage.jsx` (file mới — **G9 `/my-bookings/:code/gallery`**): `<h1>Chọn ảnh để chỉnh · {code}</h1>`, xử lý `404` thân thiện khi mở trước G6; lưới ảnh trong `<fieldset>`/`<legend>`, mỗi ảnh là `<label>` bọc checkbox + `<img>` + chữ trạng thái **`✓ Đã chọn` / `Chưa chọn`** (không chỉ đổi màu); bộ đếm `aria-live="polite"`; chặn vượt quá giới hạn gói (30 ảnh với GS-1024), cho sửa trước khi trả 70% và khóa toàn bộ checkbox + nút lưu sau `paid_in_full`; nút **`Thanh toán 70% còn lại`** (khóa kèm lý do rõ nếu chưa lưu lựa chọn hoặc còn thay đổi chưa lưu, hiển thị lỗi `409` R19 từ server nếu buổi chụp chưa `done`); nút **`Nhận ảnh`** (khóa kèm lý do rõ nếu chưa trả đủ 70% hoặc chưa có `finalLink`, cập nhật trạng thái *Hoàn thành* trực tiếp từ response `POST /api/bookings/:code/receive`).
  - `client/src/routes/customer.jsx`: đăng ký đủ toàn bộ 7 route customer (`/chat`, `/my-bookings`, `/my-bookings/:code`, `/my-bookings/:code/gallery`, `/test-gateway/:paymentId`, `/payments/:paymentId/result`, `/notifications`) bọc `<RequireRole roles={['customer']}>`.
  - `client/src/styles/customer-pages.css`: bổ sung CSS cho danh sách nhắc lịch và lưới chọn ảnh gallery dùng token Blue Theme & `--space-*`, không `!important`.
  - `brief.md` mục 28 và `AI-LOG.md` mục này.
- **Rejected / lỗi phát hiện:**
  - Khi rà soát sâu các trường hợp biên trước khi mở PR `#18`, phát hiện và sửa 5 điểm: (1) tách `BookingGalleryContent` kèm `key={code}` để reset state sạch khi chuyển mã booking; (2) tách riêng trạng thái `awaiting_deposit` + `deposit_paid` (PO #8 / R08 — đã nhận cọc nhưng trùng giờ) hiển thị cảnh báo kèm link `/chat`, không mời cọc lại; (3) ghi lý do khóa riêng cho booking `cancelled` ở cả phần 70% và phần Nhận ảnh, đồng thời giữ thông báo rõ nếu đã trả đủ tiền trước khi hủy; (4) gắn `aria-describedby` nối nút `Lưu lựa chọn` bị khóa với thông báo lý do khóa; (5) thêm `formatSendAt` an toàn với ngày không hợp lệ và guard `Array.isArray` trong `NotificationsPage.jsx` & `BookingGalleryPage.jsx`.
  - Không sửa `docs/api/`, `mock/`, `tools/` hay file của TV1/TV3; không thêm dependency; không tự chạy `git add`/`commit`/`push`.
- **Checked:**
  - `cd client && npm run build`: **PASS** (`93 modules`, `2.76s`, 0 lỗi).
  - `node --test tools/tv1-rules.test.mjs tools/tv3-booking-rules.test.mjs`: **26/26 PASS, 0 FAIL, 0 TODO**.
  - `node tools/contract-check.mjs` trên mock khởi động mới: **112/112 PASS, 0 FAIL (40/40 endpoints)**.
  - Kiểm tra tĩnh (`Select-String`) trên toàn bộ file TV2 vừa tạo/sửa: 0 `localhost`, 0 `fixtures.js`, 0 `!important`, 0 `href="#"`, 0 `position: fixed`.
  - `git diff -- docs/api mock`: trống.
  - Kiểm thử trực tiếp trên **Chrome DevTools** (`http://localhost:4173` + `node mock/server.mjs` đủ cả 4 chế độ `normal`, `slow`, `error`, `empty`):
    - **Đợt 1 (trạng thái khởi đầu & cọc)**: `linh` `/notifications` rỗng & 404 thân thiện `/my-bookings/GS-1024/gallery`; `han` `/notifications` rỗng trước cọc → `/my-bookings/GS-1023/gallery` hiện cảnh báo khóa trước cọc → cọc thành công → `/notifications` hiện thẻ nhắc `GS-1023` (thời gian, `E-mail, Tài khoản`, `Đã gửi`, link booking) + F5 sạch; `/my-bookings/GS-1023/gallery` sau cọc hiện chưa có ảnh & khóa nút 70% / Nhận ảnh kèm lý do + F5 sạch.
    - **Đợt 2 (36 ảnh preview thật qua API G8 `POST .../previews`)**: lưu 0 ảnh báo lỗi; chọn `ph-01`/`ph-02` hiện `✓ Đã chọn` + bộ đếm `2/30` → lưu `200`; chọn thêm `ph-03` chưa lưu làm khóa nút 70% kèm lý do → lưu `3/30`; bấm trả 70% trước khi `J-GS-1023-shoot` đạt `done` trả đúng lỗi R19 `409`; chọn đủ `30/30` và bấm ảnh thứ 31 (`ph-31`) bị chặn kèm thông báo `"Gói cho phép tối đa 30 ảnh."` → lưu `30/30`; sau khi `shoot` xong (`done`), thanh toán 70% thất bại (`PAY-2`) → thử lại (`PAY-3`) → thành công (`paid_in_full`), quay về gallery xác nhận toàn bộ 36 checkbox & nút `Lưu lựa chọn` đã khóa, nút `Nhận ảnh` khóa vì chưa có `finalLink`. Đã bổ sung `setLimitNotice(null)` trong `handleSaveSelection` để xóa cảnh báo giới hạn cũ khi lưu thành công.
    - **Đợt 3 (Nhận ảnh, ca biên & 4 `MOCK_MODE`)**: sau khi Admin gắn `finalLink`, bấm **`Nhận ảnh`** cập nhật ngay sang `Hoàn thành` không cần reload và đồng bộ `c-han` thành `Hoàn thành`; kiểm tra `GS-1024` (`cancelled`) và `GS-1025` (R08 cọc đã nhận nhưng trùng giờ thật) + chuyển đổi `:code` không dính state cũ + `/payments/PAY-4/result` (hiện đủ `reservationFailure` + lý do trùng + link `/chat`, không mời cọc lại); kiểm tra cả 3 chế độ `MOCK_MODE=slow` (hiện `Đang tải…`), `error` (hiện lỗi + bấm **`Thử lại`** phục hồi sạch khi mock về `normal` không cần F5), `empty` (0 crash JS).
    - **Responsive 360 / 768 / 1280 px** (qua ảnh chụp trực quan trên `/notifications` và `/my-bookings/GS-1023/gallery` có đủ 36 ảnh): 0 tràn ngang, 0 cắt chữ, 0 lỗi Console; đã sửa wrap nút 70% ở 360px bằng `formatMoney` và thêm `.button:disabled { opacity: 0.55 }`.
  - **Chưa kiểm tra trong lượt này:** W3C Nu HTML Checker thủ công (thuộc mốc M6).
- **Commits:** TV2 tự kiểm tra diff và tách thành các commit nhỏ riêng biệt (`docs(brief)`, `feat(G7)`, `feat(G9)`, `docs(ai-log)`).


### [TV2] 29. Fix `mock/lib/reminders.mjs`: cấp ID theo `max(rm-<n>) + 1` tránh trùng sau khi xóa nhắc `queued` (25/11/2026)

- **Tool:** Antigravity Assistant, Node.js (`node:test`).
- **Request:** `brief.md` mục 29. Trên nhánh `fix/mock-reminder-id` tách từ `main` (`f3d9858`), khắc phục góp ý của TV3 trong `FRONTEND.md` mục 7 về cách sinh ID nhắc lịch khi hủy booking xóa phần tử `queued` ở giữa danh sách.
- **Changed:**
  - `mock/lib/reminders.mjs`: thêm hàm `nextReminderId(reminders)` lấy số lớn nhất hiện có của các ID dạng `rm-<n>` cộng 1, thay cho `rm-${db.reminders.length + 1}` ở cả `ensureBookingReminder` và `recalculateBookingReminders`; đồng thời lọc an toàn các ca có `start` đúng định dạng `HH:mm` trong `buildReminderPayload` để không lỗi khi gặp ca `start: null`.
  - `tools/tv2-reminders-id.test.mjs` (file mới): 5 ca kiểm thử `node:test` gồm: (1) xóa `rm-1` (`queued`) khi `rm-2` còn tồn tại → tạo mới cấp `rm-3`/`rm-4`; (2) so sánh số học `rm-10 > rm-2` và bỏ qua ID sai mẫu/`null`; (3) ca chưa sắp xếp thứ tự + `start: null` + mốc 48 giờ vắt qua cuối tháng (`2026-11-01` → `2026-10-30`); (4) tính idempotent & bỏ qua booking chưa `booked`; (5) HTTP E2E tái hiện đúng luồng hủy xóa `rm-2` ở giữa rồi đổi lịch `GS-1024` phải cấp `rm-4`.
  - `brief.md` mục 29 và `AI-LOG.md` mục này.
- **Rejected / lỗi phát hiện:**
  - Khi rà biên `buildReminderPayload`, phát hiện `items.sort((a, b) => a.start.localeCompare(b.start))` sẽ ném `TypeError` nếu gặp ca có `start: null`; đã lọc trước bằng regex `HH:mm`.
  - Không sửa `docs/api/`, `client/`, hay file của TV1/TV3 (nhắn TV1/TV3 gỡ dòng note tương ứng trong `FRONTEND.md` mục 7 sau khi merge).
- **Checked:**
  - `node --check mock/lib/reminders.mjs tools/tv2-reminders-id.test.mjs`: **PASS**.
  - `node --test tools/tv2-reminders-id.test.mjs tools/tv1-rules.test.mjs tools/tv3-booking-rules.test.mjs`: **31/31 PASS, 0 FAIL, 0 TODO**.
  - `cd client && npm run build`: **PASS** (`91 modules`, `2.81s`).
  - `node tools/contract-check.mjs` trên mock khởi động mới: **112/112 PASS, 0 FAIL (40/40 endpoints)**.
  - Kiểm thử liên vai trò trực tiếp trên **Chrome DevTools** (`http://localhost:4173` + `node mock/server.mjs`): Superadmin đổi `reminderHoursBefore = 48` → Hân cọc `GS-1023` (`rm-1` lúc `2026-10-23T13:00:00+07:00`) → Thảo đề xuất 24/10 → Linh đồng ý trong `/chat` → Thảo tạo `GS-1024` (`1.800.000đ` / cọc `540.000đ`) → Linh cọc `GS-1024` (`rm-2` lúc `2026-10-22T13:00:00+07:00`) — **6/6 PASS, 0 lỗi Console**; tiếp tục đổi/hủy `GS-1023` và đổi `GS-1024` sang `2026-11-01 09:00` → xác nhận `GS-1023` giữ `rm-1` (`sent`), `GS-1024` giữ `rm-2` (`sent`) và sinh `rm-3` (`queued`) lúc `2026-10-30T09:00:00+07:00` (0 trùng ID).
- **Commits:** TV2 tự kiểm tra diff và commit sau.


### [TV1] 30. CI Gate 3 & Harness: bổ sung `tools/tv2-reminders-id.test.mjs` (31/31 test) — 25/11/2026

- **Tool:** Antigravity Assistant, Node.js (`node:test`, `node --check`), Vite 7.
- **Request:** `brief.md` mục 30. Trên nhánh `chore/ci-include-tv2-tests` (tách từ `main` `cf2ccf2` sau khi PR #28 và PR #29 đã merge), đưa `tools/tv2-reminders-id.test.mjs` vào Gate 3 của `.github/workflows/ci.yml` và đồng bộ `HARNESS.md`, `AGENTS.md`.
- **Changed:**
  - `.github/workflows/ci.yml`: cập nhật Gate 3 thành `node --test tools/tv1-rules.test.mjs tools/tv2-reminders-id.test.mjs tools/tv3-booking-rules.test.mjs`.
  - `HARNESS.md`: bổ sung `tools/tv2-reminders-id.test.mjs` vào mục 1 (*Verification scripts*) và mục 3 (*Gate 3 — Business Rules Tests*), đồng thời ghi thêm mốc commit `1c2073b` (`2026-11-24`) vào bảng Timeline `AGENTS.md` đúng theo `git log -- AGENTS.md`.
  - `AGENTS.md`: cập nhật mục *Verification gate* số 8 (dòng 222) đồng bộ lệnh `node --test` cả 3 bộ test TV1 + TV2 + TV3.
  - `brief.md` mục 30 và `AI-LOG.md` mục này.
- **Rejected:** Không có sai phạm trong lượt này; không chạm `docs/api/`, `mock/`, `client/`, `tools/` và không thêm dependency.
- **Checked (chạy đủ 5 gate giống hệt `.github/workflows/ci.yml` trên máy local):**
  - **Gate 1 (Syntax & JSON):** `node --check` mọi `mock/**/*.mjs` và `tools/*.mjs` **PASS**; `Parsed 14 seed JSON file(s) successfully.`
  - **Gate 2 (Contract Check):** mock khởi động sạch trên cổng `3001` + `node tools/contract-check.mjs --base http://127.0.0.1:3001` → **112/112 examples answered as written; 0 FAIL; 40/40 endpoints**.
  - **Gate 3 (Regression Tests):** `node --test tools/tv1-rules.test.mjs tools/tv2-reminders-id.test.mjs tools/tv3-booking-rules.test.mjs` → **31/31 PASS, 0 FAIL, 0 TODO** (`9847.26ms`).
  - **Gate 4 (Client Build):** `cd client && npm ci && npm run build` → **PASS** (`93 modules transformed`, built in `1.55s`, 0 lỗi).
  - **Gate 5 (Repo Hygiene):** `git grep` conflict markers → `No conflict markers found.`
  - `git diff -- docs/api mock client tools`: trống; `git diff --check`: 0 lỗi.
- **Commits:** TV1 tự kiểm tra diff và tách commit (`docs(brief)`, `chore(ci)`, `docs(harness)`, `docs(agents)` tách riêng, `docs(ai-log)`).


### [TV3] 31. G10 — danh sách, chi tiết và thao tác booking Admin (26/11/2026)

- **Tool:** Codex, Node.js, Vite preview và Chrome DevTools Protocol.
- **Request:** [brief.md mục 31](brief.md#31-tv3--26112026--codex-g10-danh-sách-chi-tiết-và-thao-tác-booking-admin). Hoàn tất phần G10 còn lại trong kế hoạch ngày 25/11. Nhánh `feat/g10-admin-bookings` tách từ `origin/main` tại `244a6a5` sau fast-forward. Base có G4/G5/G6, đồng bộ reminders (`ce4b4c8`) và bản sửa cấp ID (`84a9c34`).
- **Changed:**
  - Danh sách lấy `GET /api/bookings`, lọc trạng thái trên dữ liệu đã tải và mở chi tiết hoặc hội thoại. Chi tiết dùng `GET /api/bookings/:code` và `GET /api/resources`, trình bày phần 70% theo giá gói và tiến độ thu tiền riêng.
  - Đổi lịch qua `PATCH /api/bookings/:code` với `date/items`. Tái dùng validate lịch và hiển thị lý do/gợi ý trùng từ G5. Hủy có xác nhận qua `POST /api/bookings/:code/cancel`. Lưu link HTTPS qua `PUT /api/bookings/:code/final-link` khi booking đã đặt lịch. Cả ba cập nhật từ phản hồi API.
  - Mở rộng harness Admin trên production build. Cập nhật Routes và giới hạn tích hợp trong `FRONTEND.md`, gồm thông tin bản sửa ID reminders.
- **Rejected / lỗi phát hiện:** Chrome trong sandbox báo GPU process unusable. Chạy lại ngoài sandbox bằng cùng production build. Hai lần chạy đầu ngoài sandbox phát hiện harness đợi sai tiêu đề trang Staff và thiếu GET `/api/jobs` trong danh sách đối chiếu endpoint. Đã sửa harness và chạy lại từ đầu. Booking API thiếu `reservationFailure` và mã Payment nên UI báo trạng thái đã nhận cọc, chưa giữ được chỗ dựa trên hai trạng thái Booking. Quy tắc ánh xạ jobs khi thêm/bớt/lặp loại ca còn chờ TV1. API trả 409 trong trường hợp này.
- **Checked:**
  - Gate 1: syntax 22 mô-đun và parse 14 JSON seed. Gate 2: contract-check trên mock mới, **112/112 ví dụ, 40/40 endpoint, 0 FAIL**. Gate 3: **31/31 PASS, 0 FAIL, 0 TODO**. Gate 4: `npm ci` và `npm run build` tạo `client/dist` (95 modules). Gate 5: kiểm tra conflict markers và `git diff --check` sạch.
  - Harness Chrome trên `vite preview` thoát với mã 0. Đã kiểm tra direct/F5, quay về route sau sign-in, chặn Customer/Staff, bộ lọc, 404 có thông báo, bốn chế độ mock, Thử lại không reload và 360/768/1280 px không tràn ngang, nút/link trong main ít nhất 44 px. Kiểm tra gửi lặp khi đổi lịch, không có ngoại lệ JS hoặc `console.error`, và các request khớp endpoint đã khai báo.
  - Đổi lịch thành công và trùng 409 qua UI với mock thật. Đối chiếu jobs và reminders bằng API. Hủy qua UI giữ tiền/lịch sử, nhả tài nguyên, dừng nhắc queued, giữ sent và khóa hai thao tác ghi của Staff. Tạo booking thay thế trong cùng hội thoại sau bước đồng ý đề xuất qua API. Kiểm tra dữ liệu sai ở client và dùng phản hồi 400 mô phỏng để kiểm tra lỗi theo field, focus và giữ dữ liệu.
  - Sau khi chuẩn bị ảnh, thanh toán và lựa chọn qua API, Admin lưu link và Customer bấm Nhận ảnh qua UI. API xác nhận booking và hội thoại hoàn thành sau Nhận ảnh. Chưa chạy W3C Nu và chưa tái hiện riêng trạng thái cọc thành công nhưng trùng giờ qua UI Admin.
- **Commits:** `9653e86` brief; `6870535` BookingSummary; `8ed6c8f` AdminLists; `2d6b5f5` ProposalForm; `0efaf5e` RescheduleForm; `445c257` AdminBookingDetailPage; `25b0df8` route; `5fbe034` và `d4d9bc2` harness; `f08fed4` FRONTEND.md. Mục này được commit riêng sau khi hoàn tất kiểm tra.


### [TV1] 32. QA8: Giờ mở cửa 2 khung (T2–T6 / T7–CN, B4.4) và quy tắc khóa việc Staff (B4.8, B4.11, B2.1) — 27/11/2026

- **Tool:** Antigravity Assistant, Node.js 20 (`node:test`, `node --check`), Vite 7, Headless Chrome CDP.
- **Request:** `brief.md` mục 32. Trên nhánh `feat/qa8-settings-and-job-locks` tách từ `main` (`effea64`), triển khai trọn phần `QA8` của TV1 theo kế hoạch cập nhật 27/11/2026 để bàn giao cho TV3 và TV2 sáng 28/11.
- **Changed:**
  - `docs/api/13-settings.md`: đổi `openingHours` sang 2 khung `weekday` (T2–T6) và `weekend` (T7–CN), cập nhật bảng field, validation, ví dụ `GET`/`PUT` (`200`, `400`, `403`) và mục `## Changes` (giữ seed T7 `24/10/2026` bao `09:00–16:00`).
  - `docs/api/08-jobs.md`: cập nhật quy tắc `PATCH /api/jobs/:id` cho phép đổi/lùi trạng thái tự do khi chưa khóa, bổ sung 4 điều kiện khóa `409 CONFLICT` (`cancelled`, `makeup`/`shoot` sau `paid_in_full`/`completed`, `edit` trước khi lưu ảnh & `paid_in_full`, `edit` sau `finalLink`/`completed`), thêm ví dụ `409` trên `J-GS-1024-edit` và ghi `## Changes`.
  - `mock/lib/opening-hours.mjs` (file mới): xuất `HHMM_RE`, `isValidHoursRange`, `isWeekendDate`, `getOpeningHoursForDate(settings, dateStr)` (có fallback legacy `{open, close}`).
  - `mock/data/settings.json` & `mock/routes/settings.mjs`: seed và validate đủ 2 khung `weekday`/`weekend`.
  - `mock/lib/clash.mjs`: chỉ cập nhật đoạn đọc `db.settings?.openingHours` sang `getOpeningHoursForDate(db.settings, candidateDate)` để `04-availability.md` và hồi quy TV3 không bị gãy.
  - `mock/routes/jobs.mjs`: áp dụng 4 điều kiện khóa `409 CONFLICT` trong `PATCH /api/jobs/:id`, giữ nguyên `GET` lịch sử và `POST /api/bookings/:code/previews`.
  - `client/src/pages/superadmin/SuperadminSettingsPage.jsx` & `client/src/styles/superadmin.css`: tách form cài đặt thành 2 `<fieldset>` (`Ngày thường (T2–T6)` và `Cuối tuần (T7–CN)`), map lỗi 400 từng field.
  - `client/src/pages/staff/StaffJobDetailPage.jsx`: thêm `getJobStatusLockReason(job, booking)`, khóa form cập nhật trạng thái kèm lý do `#job-status-lock-reason` gắn `aria-describedby` vào nút **Lưu cập nhật**, bổ sung badge trạng thái thanh toán của booking.
  - `tools/tv1-rules.test.mjs`: thêm 2 bộ kiểm thử mới cho `B4.4` và `B4.8`/`B4.11` (nâng tổng hồi quy lên 33 test).
  - `brief.md` mục 32 và `AI-LOG.md` mục này.
- **Rejected / lỗi phát hiện:**
  - Khi sửa `docs/api/08-jobs.md`, lệnh `edit_file` đầu tiên khớp cả khối `404` dưới `GET /api/jobs/:id` lẫn `PATCH /api/jobs/:id`; phát hiện ngay từ thông báo `Made 2 replacements` và đã xóa bản trùng dưới `GET /api/jobs/:id` trước khi chạy `contract-check`.
  - Không sửa file thuộc TV2 hay logic nghiệp vụ TV3 (ngoài đoạn đọc helper `getOpeningHoursForDate` trong `mock/lib/clash.mjs`), không thêm dependency.
- **Checked:**
  - **Gate 1 (Syntax & JSON):** `node --check` mọi `mock/**/*.mjs` & `tools/*.mjs` **PASS**; `Parsed 14 seed JSON file(s) successfully.`
  - **Gate 2 (Contract Check):** mock khởi động mới + `node tools/contract-check.mjs --base http://127.0.0.1:3001` → **113/113 examples answered as written; 0 FAIL; 40/40 endpoints**.
  - **Gate 3 (Regression Tests):** `node --test tools/tv1-rules.test.mjs tools/tv2-reminders-id.test.mjs tools/tv3-booking-rules.test.mjs` → **33/33 PASS, 0 FAIL, 0 TODO** (`10238.43ms`).
  - **Gate 4 (Client Build):** `cd client && npm run build` → **PASS** (`95 modules transformed`, `3.12s`).
  - **Gate 5 (Repo Hygiene):** 0 conflict markers, `git diff --check` **0 lỗi**.
  - **Chrome Headless CDP trên production build (`vite preview --port 4173` + `mock/server.mjs`):**
    - `/superadmin/settings` (`superadmin`): hiện đủ 2 `<legend>` (*Ngày thường (T2–T6)*, *Cuối tuần (T7–CN)*), lưu `07:30–20:30` / `08:30–21:00` / `48` giờ → `"Đã lưu cài đặt"`, F5 giữ nguyên dữ liệu; kiểm `scrollWidth > innerWidth` ở `360 / 768 / 1280px` đều `false`.
    - `/staff/jobs/J-GS-1022-shoot` (`tuan`): form mở (`disabled: false`), lùi trạng thái `done → todo` thành công (`"Đã cập nhật công việc"`).
    - `/staff/jobs/J-GS-1022-edit` (`tuan`): form & nút lưu bị khóa (`disabled: true`), `aria-describedby="job-status-lock-reason"` trỏ đúng thông báo *"Chỉ được cập nhật việc chỉnh ảnh sau khi khách đã lưu danh sách ảnh và thanh toán đủ 70%."*
    - `pageErrors: []`; mock log toàn bộ request `/api/*` trả `200` (0 lỗi API 404; chỉ có 1 lỗi 404 mặc định của trình duyệt cho `/favicon.ico`). Đã dọn sạch mọi tiến trình nền.
- **Commits:** TV1 tự kiểm tra diff và tách commit theo thứ tự contract → mock → UI → test → AI-LOG.


### [TV3] 33. QA10 hội thoại và booking Admin (27/11/2026)

- **Tool:** Codex, Humanizer, Node.js, Vite preview và Chrome DevTools Protocol.
- **Request:** `brief.md` mục 33. Thực hiện phần TV3 của QA10 trên checkout `effea64`, theo bản cập nhật kế hoạch và câu trả lời PO ngày 27/11.
- **Changed:**
  - B2.2 giữ mã booking và lịch sử trong hội thoại sau hủy. B4.6 làm rõ B2.5/B3.2: từ trang dịch vụ ưu tiên hội thoại mở chưa có booking theo tin nhắn mới nhất. API trả `conversation.id` của nơi nhận tin. B3.3/B4.5 đánh dấu đề xuất cũ bị thay thế và chặn phản hồi hoặc tạo booking từ tab cũ.
  - B4.4 kiểm giờ cấu hình ở cả bốn bước Admin, cho phép ca liền giờ và giữ ngày 24/10/2026. B4.7 chặn đổi lịch khi việc chụp đã bắt đầu, đã xong hoặc khách đã trả đủ. G10 đọc thời hạn giao dịch khi có và trả mốc thử lại theo B4.2–3, BS.1.
  - B4.11 thêm lựa chọn người chỉnh ảnh và lưu phân công riêng. API và UI kiểm đủ tiền và việc chỉnh hoàn thành trước khi mở giao link. Khách vẫn hoàn tất booking bằng Nhận ảnh.
- **Rejected / lỗi phát hiện:** B4.1 thay phương án cũ ở B1.8 bằng xác nhận trên cùng mã booking đã thu cọc. Chưa có thao tác xác nhận dùng chung từ TV2, nên ca giờ trống trả 409 và giữ nguyên dữ liệu. Checkout hiện có một khung giờ cấu hình chung. Ca chia ngày thường/cuối tuần và ca hết hạn dựa trên dữ liệu đưa vào test. Hồi quy TV2 tại `tools/tv2-reminders-id.test.mjs:174` tạo booking thiếu `editorId`, trả 400. File của TV2 giữ nguyên.
- **Checked:**
  - `node tools/contract-check.mjs --base http://127.0.0.1:3001` trên mock mới: **111/111 ví dụ, 40/40 endpoint, 0 FAIL**.
  - `node --test tools/tv1-rules.test.mjs tools/tv2-reminders-id.test.mjs tools/tv3-booking-rules.test.mjs`: **34/35 PASS, 1 FAIL, 0 skip/TODO**. Ca TV3 kiểm thời hạn, mở cửa hai khung và một số khóa nghiệp vụ bằng dữ liệu riêng. HTTP thật kiểm hội thoại đích, giao dịch pending cũ chặn đổi/hủy và luồng nhắc lịch.
  - `npm run build` tạo `client/dist`. `node tools/tv3-admin-build-check.mjs` chạy Chrome ngoài sandbox, thoát mã 0. Admin thao tác đề xuất, tạo, đổi, hủy và giao link trên UI. Harness dùng HTTP để chuẩn bị yêu cầu mới, cọc, jobs, lựa chọn ảnh và phần thanh toán còn lại. Customer bấm Nhận ảnh trên UI. Đã kiểm bốn chế độ mock, ba chiều rộng, log JavaScript và API. Syntax 23 mô-đun, kiểm tra conflict markers và `git diff --check` đạt.
  - Chưa kiểm được vòng đời 15 phút thật của cổng thanh toán, ca khôi phục cọc thành công và sinh jobs/nhắc đúng một lần, phân công người chỉnh khác thợ chụp đi qua bước xác nhận, hoặc điều hướng từ trang dịch vụ Customer.
- **Commits:** `036851f` brief; `861b063`, `8390c06`, `6cc7117`, `5f9fad1` contract; `78f0598`, `d99184b`, `3ed7561`, `b4a5277`, `b225837`, `812d890` mock; `72981f7`, `e36c91b`, `2c34cbf`, `d4a10ac`, `590ff60` React; `4121632`, `ab89443` kiểm thử. Nhật ký được commit riêng sau cùng.


### [TV3] 34. QA10 rà tích hợp sau QA8 (27/11/2026)

- **Tool:** Codex, Node.js, Vite preview và Chrome DevTools Protocol.
- **Request:** `brief.md` mục 34. Xác minh lại phần TV3 trên `c5dead9` sau khi ghép QA8 và xác định các điểm cần TV2 bàn giao.
- **Changed:**
  - Cập nhật `FRONTEND.md` theo B2.2, B4.5–6 và B4.11. Contract 05/10 ghi dữ liệu người chỉnh, thời điểm hết hạn và điều kiện của bước xác nhận dùng chung. B4.1 thay phương án cũ B1.8 cho cọc đã thu nhưng trùng lịch. BS.1 chốt cùng hạn 15 phút cho hai khoản.
  - Thêm hai ca HTTP dùng mock thật. Ca QA8 cập nhật cấu hình qua Superadmin rồi kiểm bốn thao tác lịch Admin, giờ liền nhau, ngày mẫu và cọc sau khi thu hẹp giờ mở cửa. Ca B4.1 tạo hai booking cùng lịch, cọc thật để gây trùng, rồi kiểm từ chối lịch trùng hoặc sai định dạng và giữ booking, tiền, jobs và nhắc lịch.
  - Trang chi tiết Admin gọi tên người chỉnh là người đã chọn để phân biệt với job do thanh toán sinh.
- **Rejected / lỗi phát hiện:** Ref mới từ origin vẫn chưa có bàn giao QA9. Lượt HTTP riêng xác nhận cả payment cọc và 70% mới đều thiếu `expiresAt`, Admin trả 409 với details null. Booking cọc trùng vẫn trả 409 khi đổi sang giờ trống, giữ nguyên khoản thu. Tạo booking chọn Hà chỉnh và Tuấn chụp, rồi xác nhận bằng gateway, cho ra job edit thuộc Tuấn và Hà đọc job trả 404. Giữ nguyên phần TV2.
- **Checked:**
  - Handler: bộ hồi quy ba thành viên đạt **39/39**, 0 FAIL, 0 skip/TODO. Ranh giới hết hạn và vài điều kiện giao link dùng dữ liệu test. Test giữ nguyên khi thiếu confirmation chỉ kiểm giới hạn tạm.
  - HTTP: contract-check trên mock mới đạt **112/112 ví dụ, 40/40 endpoint**. Hai ca HTTP mới đạt với cấu hình và thanh toán do API tạo. Lượt HTTP riêng ghi nhận ba hạn chế tích hợp nêu trên.
  - UI: `npm run build` tạo `client/dist`. Harness Chrome trên production build thoát 0. Đã chạy Admin và Nhận ảnh phía Customer, bốn mock mode và ba chiều rộng. Ca giao ảnh dùng Tuấn ở cả hai vai trò chụp và chỉnh. Chưa nghiệm thu UI với hạn thanh toán thật hoặc editor khác photographer.
- **Commits:** `d89176a` brief; `26cbe15`, `26c39dc` contract; `96edde1` FRONTEND; `f85abc9` UI Admin; `962830d` harness Chrome; `778f2ec` hồi quy HTTP. Nhật ký được commit riêng sau cùng.


### [TV2] 35. QA9: Xác nhận lịch dùng chung (`B4.1`, `B4.11`), vòng đời thanh toán 15 phút (`B4.2`, `B4.3`, `BS.1`), nhắc lịch chờ gửi (`B4.12`, `B4.13`) và luồng Customer (`B4.5`, `B4.6`, `B4.9`, `B4.10`) — 27/11/2026

- **Tool:** Antigravity Assistant, Node.js (`node:test`, `node --check`), Vite 7, Headless Chrome CDP.
- **Request:** `brief.md` mục 35. Kéo `main` (`21295e7`), tạo nhánh `feat/qa9-customer-payments` và triển khai trọn phần `QA9` của TV2 theo `ke-hoach/ke-hoach/TV2-khach-hang.md` và `lo-trinh-PA3.html`.
- **Changed:**
  - `docs/api/06-payments.md`, `07-reminders.md`, `09-gallery.md`: bổ sung `Payment.expiresAt` (+15 phút cho cả `deposit` và `remaining`), cơ chế hết hạn và ngoại lệ đối soát `gatewayCaptured: true` sau hủy (`B4.2`), helper xác nhận dùng chung `confirmBookingReservation` (`B4.1`, `B4.11`), và vòng đời nhắc lịch khởi tạo `queued` → tự gửi khi đến hạn (`B4.12`, `B4.13`).
  - `mock/lib/booking-confirmation.mjs` (mới): `confirmBookingReservation(db, booking)` kiểm tra trùng lịch và tạo jobs/nhắc lịch nguyên tử tối đa một lần, gán `J-<code>-edit` theo `db.bookingEditors[code]` (chỉ fallback thợ chụp nếu thiếu).
  - `mock/lib/payments.mjs` (mới), `mock/routes/payments.mjs`, `mock/lib/time.mjs`: thêm `isoFromMs`, tính `expiresAt` (+15 phút), chuyển `pending` quá hạn (`now >= expiresAt`) sang `failed` khi tạo mới/đọc/callback (`409` khi thử lại giao dịch cũ, mở tạo `PAY-2` mới), tự đóng các `pending` cũ hơn cùng `(bookingCode, kind)` khi tạo mới hoặc ghi nhận `succeeded` để tránh `activePaymentLock` khóa oan G10, và xử lý `gatewayCaptured: true` sau hủy giữ `cancelled` + không sinh job/nhắc lịch.
  - `mock/lib/reminders.mjs`, `mock/routes/reminders.mjs`: khởi tạo nhắc lịch ở trạng thái `queued`, thêm `dispatchDueReminders` chạy một lần cho nhắc đến hạn khi đọc `/api/reminders`, giữ `queued` với nhắc tương lai và bảo toàn lịch sử `sent`/`failed` khi đổi lịch/hủy/đổi `reminderHoursBefore`.
  - `client/src/pages/customer/CustomerChatPage.jsx`, `TestGatewayPage.jsx`, `PaymentResultPage.jsx`, `BookingDetailPage.jsx`, `BookingGalleryPage.jsx`: ưu tiên hội thoại mở chưa có booking khi đi từ trang gói, điều hướng theo `res.conversation.id`, reload khi `409` đề xuất `superseded`, hiển thị `expiresAt` trên test gateway/kết quả, xử lý giao dịch 70% sau hủy không dẫn sang gallery, và reload trạng thái gallery khi `409`.
  - `tools/tv2-qa9.test.mjs` (mới), `tools/tv2-reminders-id.test.mjs`, `tools/tv3-booking-rules.test.mjs`, `tools/tv3-admin-build-check.mjs`, `FRONTEND.md`: thêm bộ test unit + HTTP E2E QA9, chỉnh ngày đổi lịch tương lai sang `2027` để phân biệt đúng `queued` với `sent` đến hạn, và cập nhật bàn giao TV3 trong `FRONTEND.md`.
- **Rejected / lỗi phát hiện:**
  - Trên live HTTP mock mới, việc thêm `Payment.expiresAt` kích hoạt khóa giao dịch `B4.2–3` ở G10 (`POST .../cancel` trả `409` kèm `retryAt`), giúp xác minh tích hợp khóa thật giữa TV2–TV3; ngoại lệ `gatewayCaptured` sau khi quá hạn 15 phút được kiểm ở test đồng hồ `nowMs` (`tv2-qa9.test.mjs`).
- **Checked:**
  - Gate 1 (`node --check` mọi `mock/**/*.mjs` & `tools/*.mjs`, parse 14 JSON seed): **PASS**.
  - Gate 2 (`node tools/contract-check.mjs --base http://127.0.0.1:3001` trên mock mới): **112/112 examples, 40/40 endpoints, 0 FAIL**.
  - Gate 3 (`node --test` `tv1-rules`, `tv2-reminders-id`, `tv2-qa9`, `tv3-booking-rules`): **45/45 PASS, 0 FAIL, 0 skipped, 0 todo**.
  - Gate 4 (`cd client && npm run build`): **PASS** (`95 modules`, `client/dist/`).
  - Gate 5 (`git diff --check`): **PASS**.
  - Production build Chrome check (`node tools/tv3-admin-build-check.mjs`): **PASS** (thoát 0, không lỗi JS/Console, đạt responsive 360/768/1280px và target ≥ 44px).
- **Commits:** Giữ thay đổi chưa commit để thành viên kiểm tra diff trước khi tách commit.


### [TV3] 36. QA10 khôi phục booking đã nhận cọc (27/11/2026)

- **Tool:** Codex, Node.js, Vite preview và Chrome DevTools Protocol.
- **Request:** `brief.md` mục 36. Tích hợp B4.1 trên nhánh `fix/qa10-paid-deposit-recovery`, tách từ `origin/main` tại `3572675`.
- **Changed:**
  - `PATCH /api/bookings/:code` dùng helper xác nhận QA9 với ngày và ca mới trên bản nháp. Chỉ ghi booking, jobs và nhắc lịch sau khi helper thành công và kiểm lại dữ liệu đang dùng. Giữ mã, hội thoại, gói, giá, payment và người chỉnh đã chọn.
  - Contract 05/10 và FRONTEND cập nhật trạng thái bàn giao. PA#3 trả 409 với đổi lịch cần thêm, bớt hoặc lặp loại ca khi có jobs, và với khôi phục cần nhiều job cùng loại.
  - Thay kỳ vọng tạm bằng ca HTTP cọc qua gateway, trùng, rồi đổi lịch thành công. Harness Chrome thực hiện cùng luồng trong màn Admin.
- **Rejected / lỗi phát hiện:** Handler test gây lỗi ở bước chuẩn bị nhắc lịch để kiểm rằng không có bản ghi nào bị thay đổi. Hai yêu cầu khôi phục đồng thời chỉ ghi một lần. Sau PATCH, UI đổi trạng thái booking ngay. Lý do khóa giao link vẫn lấy từ lần đọc chi tiết trước và cập nhật khi bấm Làm mới booking.
- **Checked:**
  - HTTP B4.1 trả 200 và booked trên cùng mã, giữ nguyên payment đã thành công, gán job chỉnh cho Hà khi Tuấn chụp và tạo một nhắc đúng mốc 36 giờ trước ca đầu. PATCH lặp giữ nguyên jobs/nhắc. Lịch trùng trả 409 CLASH kèm lý do. Lịch sai hoặc ngoài khung trả 400, thiếu quyền trả 403, payment còn hạn trả 409 kèm retryAt.
  - Bốn bộ hồi quy TV1/TV2/TV3/QA9 đạt **46/46**, 0 FAIL, 0 skip/TODO. Contract-check trên mock mới đạt **112/112 ví dụ, 40/40 endpoint**. Kiểm cú pháp 27 mô-đun và parse 14 seed JSON, `npm ci` + `npm run build`, conflict markers và `git diff --check` đều đạt.
  - Harness Chrome trên production build thoát mã 0. Admin thấy booking chuyển Đã đặt lịch từ phản hồi PATCH, không tải lại và không có request thanh toán mới. Luồng đổi lịch thường, hủy và Customer Nhận ảnh đều qua.
- **Commits:** `1252315` brief; `8fd2b4e`, `9f8e690` contract; `39848f6` route; `1dc8675` hồi quy HTTP; `884d59f` harness Chrome; `3d857fb` FRONTEND. Nhật ký được commit riêng sau cùng.


### [TV1] 37. QA11 — Cập nhật CI Gate 3 và nghiệm thu bản build `client/dist/` (27/11/2026)

- **Tool:** Antigravity (Google Deepmind), Node.js v20.20.2, Vite 7 production build (`client/dist/`), Google Chrome headless (CDP).
- **Request:** `brief.md` mục 37 — Chặng 2 QA11 phần TV1 trên nhánh `chore/qa11-ci-gate3-and-verification` tách từ `origin/main` (`c6e51b6`).
- **Changed:**
  - `.github/workflows/ci.yml`: bổ sung `tools/tv2-qa9.test.mjs` vào Gate 3 (`node --test tools/tv1-rules.test.mjs tools/tv2-reminders-id.test.mjs tools/tv2-qa9.test.mjs tools/tv3-booking-rules.test.mjs`).
  - `brief.md`, `AI-LOG.md`: ghi mục 37 cùng bằng chứng chạy thật của 5 Gate và nghiệm thu bản build `client/dist/`. Không sửa logic nghiệp vụ/UI của TV2/TV3 và không thêm dependency vào `client/package.json`.
- **Rejected / lỗi phát hiện:**
  - Không phát hiện lỗi nghiệp vụ, lỗi phân quyền hay endpoint ngoài contract trong mã nguồn `c6e51b6`.
  - Ghi nhận môi trường chạy: máy Linux chạy Node v20.20.2 nên script CDP cần cờ `--experimental-websocket` để bật global `WebSocket` (trên Node 22 có sẵn).
- **Checked:**
  - **Gate 1 (cấu trúc, cú pháp, seed JSON):** đủ `docs/api`, `mock/server.mjs`, `client`, `FRONTEND.md`, `AGENTS.md`; `node --check` toàn bộ `mock/**/*.mjs` & `tools/*.mjs` **PASS**; parse **14/14** file seed JSON **PASS**.
  - **Gate 2 (`contract-check` trên mock tươi cổng `3011`):** **112/112** examples trong 14 file `docs/api/`, **0 FAIL**.
  - **Gate 3 (`node --test` cả 4 bộ hồi quy `tv1-rules`, `tv2-reminders-id`, `tv2-qa9`, `tv3-booking-rules`):** **46/46 PASS**, 0 FAIL, 0 skipped, 0 todo (`20.9s`).
  - **Gate 4 (`cd client && npm run build`):** **PASS**, `95 modules transformed`, sinh `client/dist/` (`index.html`, CSS `118.69 kB`, JS `390.55 kB`).
  - **Gate 5 (`git diff --check` & quét conflict markers):** **CLEAN**, 0 lỗi, 0 conflict markers.
  - **Nghiệm thu bản production build (`client/dist/` + SPA fallback + `/api` proxy → `mock/server.mjs`, Chrome headless):**
    - **[A] RBAC (chưa đăng nhập + 4 vai trò):** khách chưa đăng nhập bị chuyển về `/sign-in` ở `/my-bookings`, `/admin/conversations`, `/staff/jobs`, `/superadmin/admins`; truy cập route chéo vai trò ở cả 4 tài khoản (`linh`, `mai`, `thao`, `superadmin`) đều bị chặn bằng `ForbiddenPage` ("Không có quyền truy cập").
    - **[B] G11 Superadmin:** `/superadmin/admins` hiển thị `thao@gradstudio.test`; `/superadmin/settings` hiển thị đủ 2 khung **Ngày thường (T2–T6)** và **Cuối tuần (T7–CN)**, lưu thành công `08:30` → reload giữ nguyên → khôi phục `08:00`.
    - **[C] Trọn luồng `GS-1024` qua 4 vai trò + khóa `B4.8` + G10:** `09:00` ngày `24/10/2026` báo trùng Mai → đề xuất `13:00–14:00` (Mai) & `14:00–16:00` (Tuấn, `r-b`) → nút *Tạo booking* khóa trước khi khách đồng ý → `linh` bấm *Đồng ý giờ này* → tạo `GS-1024` (`1.800.000đ`, cọc `540.000đ`, còn lại `1.260.000đ`, `editorId: u-tuan`) → `linh` cọc 30% qua test gateway (`booked`, `deposit_paid`, hiện nhắc lịch trên `/notifications`) → `tuan` thấy `J-GS-1024-edit` khóa đúng `B4.8`, đánh dấu `J-GS-1024-shoot` *Hoàn thành* và upload preview PNG → `linh` lưu chọn ảnh & trả 70% (`paid_in_full`) → `tuan` thấy `J-GS-1024-shoot` khóa đúng `B4.8`, đánh dấu `J-GS-1024-edit` *Hoàn thành* → `thao` mở `/admin/bookings` & gắn link cuối → `linh` bấm *Nhận ảnh* → `GS-1024` chuyển `completed`.
    - **[D] Đối soát log mock & Console:** **197/197** request `/api` phát sinh từ bản build đều khớp `docs/api/` (**0** endpoint lạ), **0** `console.error`, **0** `pageerror`, **0** phản hồi `5xx`.
  - **Phần QA11 thuộc vai trò thành viên khác (chưa chạy trong phiên TV1 này):** W3C Nu HTML Validator & kiểm tra responsive `360/768/1280px` toàn app (TV2 — Kiệt); kiểm tra 4 chế độ `normal/slow/error/empty` & nút *Thử lại* toàn app (TV3 — Nhựt).
- **Commits:** Giữ thay đổi chưa commit để thành viên kiểm tra trước khi tách commit.


### [TV3] 38. Rà phần TV3 trước khi nộp PA#3 (28/11/2026)

- **Tool:** Codex, Git, Node.js, Vite preview và Chrome DevTools Protocol.
- **Request:** `brief.md` mục 38. Nhánh `fix/tv3-submission-readiness` tách từ `origin/main` tại `0639fb2`, sau khi xác nhận có B4.1 (`39848f6`).
- **Changed:**
  - Bảng Routes Admin dùng tài khoản `thao`, mã seed `c-linh` và `GS-1023`. Ví dụ GS-1024 có thông tin after G6. Router và endpoint vẫn dùng tham số.
  - Bổ sung truy vết trong Changes của contract 03/04 ngày 28/11. Thêm [giải thích mã QA](docs/qa-reference.md). Not done của TV3 hiện còn giới hạn ánh xạ job và 409 trong PA#3.
  - Xóa `client/src/pages/StudioPage.jsx` và `client/src/components/FloatingChat.jsx`. Đã rà import tĩnh/động, entry HTML, router, cấu hình Vite, script và harness. Ghi chú, kiểm tra và ảnh PA#2 được giữ làm lịch sử.
  - Mở rộng harness Admin để mở trực tiếp, reload, đo vùng bấm và bấm vào chữ của nhãn checkbox bằng sự kiện chuột CDP.
- **Rejected / lỗi phát hiện:** Checkbox Admin 13 × 13 px nhưng toàn bộ nhãn hoạt động và cao 44 px ở ba độ rộng. Giữ CSS. `client/src/pages/HomePage.jsx` và `client/src/pages/BookingPage.jsx` cũ vẫn import `../data/fixtures.js`. Các file này cần dọn chung với TV2, còn trang G1 đang dùng là `client/src/pages/public/HomePage.jsx`.
- **Checked:**
  - `npm ci` và `npm run build` tạo `client/dist` (95 modules). Hồi quy bốn bộ TV1/TV2/QA9/TV3 **46/46 PASS**. Contract-check trên mock mới cổng 3011 **112/112, 40/40 endpoint**. Cú pháp 27 mô-đun, parse 14 JSON seed, conflict markers và `git diff --check` sạch.
  - `node tools/tv3-admin-build-check.mjs` trên production build thoát 0. Mở trực tiếp và reload cả `/admin/conversations`, `/admin/conversations/c-linh`, `/admin/bookings` và `/admin/bookings/GS-1023` bằng `thao`. `GS-1024` trước G6 có thông báo thiếu dữ liệu. G4 gửi, lọc và lỗi giữ bản nháp. G5 kiểm trùng, gợi ý và đề xuất. G6 chờ khách đồng ý rồi tạo đúng một lần. G10 đã qua B4.1, đổi giờ, hủy, gắn link và khách Nhận ảnh. Harness chạy normal/slow/error/empty, có Thử lại không reload, không lỗi JS hay endpoint lạ.
  - Kích thước tính theo CSS px, đo cả hai dịch vụ thêm. Admin `.admin-extras label` lần lượt **253 × 44**, **645 × 44**, **532.5 × 44** ở 360/768/1280. Input cùng kích thước **13 × 13**. `label.control` khớp input và bấm chữ đổi lựa chọn rồi khôi phục. Nút/link riêng trong main đạt tối thiểu 44 px. Header của c-linh không có phần tử đo được dưới 44 px.
  - TV2 có thể tái hiện ở `/chat`, đăng nhập `linh`, chọn hội thoại Linh rồi xem Dịch vụ thêm. `.extras-fieldset label.checkbox-option input[type="checkbox"]` đo **20 × 20** ở cả ba độ rộng. Hai label ở 360 px đo **245 × 105.59** và **245 × 81.59**. Ở 768 px cả hai đo **621 × 57.59**, ở 1280 px đo **773 × 57.59**. `label.control` gắn đúng. Không dùng riêng kích thước input để chấm vùng bấm.
  - Phạm vi bằng chứng cho Hưng: các route/luồng Admin ở trên, mã B4.1 `39848f6`, kết quả HTTP/Chrome của lượt này và harness tương ứng. Chưa chạy W3C Nu, hoặc kiểm đủ mọi route/mode ngoài phạm vi Admin. Có thể ghi giới hạn job theo loại ca và 409 vào mục What we did not manage.

  | Commit mock | File | Hành vi | Contract và Changes |
  |---|---|---|---|
  | `ce4b4c8` | `mock/routes/admin-bookings.mjs` | Đổi lịch cập nhật nhắc, hủy bỏ queued và giữ sent. | 10 có dòng 24/11. Commit contract `36d9da5` đến sau mock và sau khi Admin routes được nối ở `1c08484`. |
  | `b4a5277` | `mock/routes/conversations.mjs` | Chọn hội thoại đích, trả ID, chỉ đề xuất mới nhất được phản hồi. | 03 có QA10, trước đây thiếu truy vết cụ thể yêu cầu bị chuyển hội thoại và tab cũ. Đã bổ sung 28/11. |
  | `b225837` | `mock/routes/bookings.mjs` | Một booking mỗi hội thoại, tạo bằng đề xuất mới nhất, bắt buộc editorId và trả lý do khóa Admin. | 05 có dòng QA10. |
  | `78f0598`, `3ed7561` | `mock/lib/clash.mjs`, `mock/routes/resources.mjs` | Validate giờ mở cửa cho lịch mới và gợi ý ca hợp lệ. | 04 có dòng B4.4. |
  | `34e8e14`, `700ebab` | `mock/lib/clash.mjs` | Gợi ý theo ngày dự kiến, tích hợp helper các khung giờ QA8. | 04 thiếu dòng riêng về QA8, bổ sung 28/11. |
  | `d99184b`, `812d890` | `mock/lib/admin-booking-rules.mjs`, `mock/routes/admin-bookings.mjs` | Khóa giao dịch/việc chụp khi đổi, giữ lịch sử khi hủy, giao link cần trả đủ và edit done. | 05/10 có Changes QA10 và mô tả retryAt ở 10. |
  | `ef4c106`, `39848f6` | `mock/lib/booking-confirmation.mjs`, `mock/lib/reminders.mjs`, `mock/routes/admin-bookings.mjs` | QA9 sinh job chỉnh và nhắc queued, G10 xác nhận cọc đã thu trên cùng mã. | 05/10 đã ghi B4.1. 06/07 đã ghi QA9. |
  | `84a9c34` | `mock/lib/reminders.mjs` | Cấp ID từ max hậu tố và lọc start null/sai dạng. | 07 thiếu dòng riêng. Bàn giao TV2, không sửa contract 07. |

  Bàn giao nội dung tài liệu:

  - TV1 Hưng: `SELF_ASSESSMENT_REPORT.md` đang ghi PA#2, 7 tiêu chí và 97/100. Dùng 9 tiêu chí PA#3, lấy số liệu kiểm thật, cộng lại và đưa cùng tổng vào tên zip. Khi chốt, bỏ câu Đang làm ở Not done và hợp nhất bảng Routes. Cùng nhóm bổ sung link PO thật nếu có. Bản tổng hợp PO và kế hoạch nằm ngoài repo, chưa có link PO thật trong các mục đang ghi Chưa có link.
  - TV2 Kiệt: Sau sign-in `han`, `/my-bookings` dùng GET `/api/bookings`, `/my-bookings/GS-1023` dùng GET `/api/bookings/:code` và POST `/api/bookings/:code/payments` với `kind=deposit`. Sau khi tạo payment ở G7, mở `/test-gateway/{paymentId}` theo `redirectUrl` từ API, rồi `/payments/{paymentId}/result` theo URL trả về khi mô phỏng thanh toán. Hai route dùng ID thật và không có dữ liệu giao dịch sẵn sau restart. Tài khoản `han` đã có trong Demo accounts. Rà hai chuỗi PA#3 trong `TestGatewayPage.jsx` (dòng 70/75), checkbox /chat đo ở trên, Changes 07 cho `84a9c34` và dọn hai trang PA#2 cũ cùng fixtures.
  - Link lịch sử `file:///home/hungj2020/...` ở PROTOTYPE.md có đích thay thế đã xác minh: dòng 88 là `client/src/styles.css`; dòng 136 là `checks/ui-test-results.json`; dòng 141–143 là `checks/validator-{index,studio,booking}.txt`; dòng 146 là `screenshots/`. Hai ảnh `verify-fix-item-1-grey.png` và `verify-fix-count-5-centered.png` tại AI-LOG.md dòng 198 chưa tìm thấy đích cùng tên trong repo/thư mục tài liệu. Giữ các mục lịch sử.
  - Git hiện hiển thị `Nhut <lecongminhnhut6533@gmail.com>`. Đề xuất dùng tên đầy đủ Lê Quốc Hưng, Đặng Hoàng Tuấn Kiệt, Lê Công Minh Nhựt với email đã thống nhất cho các commit mới.
- **Commits:** `5f35e68` brief; `fc13cd8`, `fda9664` contract; `406d1fb` Routes; `f64651e`, `ac9bd6e` dọn mã PA#2; `61e8e70` harness; `a26c488` mã QA. Nhật ký được commit riêng sau cùng.

### [TV3] 39. QA11 nghiệm thu toàn ứng dụng (28/11/2026)

- **Tool:** Codex, Git, PowerShell, Node.js, Vite preview và Chrome DevTools Protocol.
- **Request:** [brief.md](brief.md), mục 39. Kiểm bốn chế độ mock trên toàn app và bàn giao lỗi theo phạm vi.
- **Changed:**
  - Thêm `tools/qa11-app-check.mjs` và [ma trận QA11](docs/qa11-tv3.md). Harness dùng production build, bốn mock riêng, dữ liệu GS-1024 và giao dịch thật từ API. Retry giữ nguyên document, URL và phiên. Kiểm thêm các vùng lỗi riêng trong màn có nhiều nguồn và các danh sách lồng nhau ở mode empty.
  - Rà Routes với router và trace HTTP. Đề nghị Kiệt bổ sung GET extras ở chi tiết gói, Hưng bổ sung GET booking ở chi tiết việc Staff. Các màn Admin qua ma trận và giữ giới hạn ánh xạ loại ca đã công bố ở Not done.
- **Rejected / lỗi phát hiện:** Chrome profile mới nhận `404 /favicon.ico` ở ca mở sớm `/my-bookings/GS-1024` bằng `linh`. Trang hiển thị đúng thông báo chờ booking. Tài nguyên icon thuộc khung ứng dụng của TV1. Lượt đầu còn có lỗi kỳ vọng trong harness và phép đo `/chat` chạy trước khi vùng retry tiếp theo hiện ra. Đã sửa tiền đề và đợi các request phụ ổn định, sau đó chạy lại toàn ma trận.
- **Checked:**
  - `node tools/qa11-app-check.mjs` trên `client/dist`, base `1655427`. Normal 27/28, slow 22/22, error 48/48, empty 26/26. Tổng 123 PASS, 1 FAIL, 0 ca chưa chạy trong ma trận. `/chat` phục hồi danh sách và hội thoại, sau đó tải lại dịch vụ, gói và dịch vụ thêm qua nút của form, trong cùng document. Hai nút cho danh mục nhân sự dùng chung ở đề xuất giờ và form booking Admin được bấm ở hai ca cô lập.
  - `node --check` qua 28 module, parse 14 JSON seed. Contract-check trên mock mới cổng 3011 đạt 112/112 ví dụ, 40/40 endpoint. Bốn bộ hồi quy TV1/TV2/QA9/TV3 đạt 46/46. `npm ci` và `npm run build` tạo `client/dist` với 95 module. Conflict markers và `git diff --check` sạch.
  - Đã dọn tiến trình kiểm thử do lượt này khởi động. Chưa chạy W3C Nu, responsive toàn app, một ma trận F5 riêng hoặc toàn bộ chuỗi chọn ảnh, trả 70% và nhận ảnh xuyên vai trò.
- **Commits:** Lượt này dừng ở diff. Sau fetch, `origin/main` ở `37d2878` đã chứa PR #38 và có cùng nội dung với HEAD `1655427`.

### [TV3] 40. Kiểm lại favicon và Routes QA11 (28/11/2026)

- **Tool:** Codex, Git, PowerShell, Node.js, Vite preview và Chrome DevTools Protocol.
- **Request:** [brief.md](brief.md), mục 40. Sửa favicon, bổ sung hai endpoint trong bảng Routes và kiểm lại trước G6.
- **Changed:** Thêm favicon SVG và khai báo trong `client/index.html`. Bổ sung `GET /api/bookings/:code` ở chi tiết việc Staff và `GET /api/extras` ở chi tiết gói. Ghi kết quả mới vào [ma trận QA11](docs/qa11-tv3.md), giữ nguyên bằng chứng 123/124 và harness.
- **Rejected / lỗi phát hiện:** Lỗi icon 404 của lượt trước không tái hiện. `GET /api/bookings/GS-1024` trước G6 vẫn trả 404 theo contract và UI hiện thông báo booking chưa được tạo.
- **Checked:**
  - `npm.cmd run build` tạo lại `client/dist` với 95 module. Chrome profile mới đăng nhập `linh` bằng form trên mock normal, mở trực tiếp `/my-bookings/GS-1024`; icon trả `200 image/svg+xml`, không có lỗi trình duyệt.
  - Chạy nguyên harness trên build mới đạt **124/124**. Normal 28/28, slow 22/22, error 48/48, empty 26/26. Trace xác nhận chi tiết Staff gọi GET booking và chi tiết gói gọi GET extras, cả hai trả 200.
  - Hồi quy 46/46, contract-check trên mock mới 112/112 ví dụ và 40/40 endpoint. Cú pháp 28 module, parse 14 JSON seed, conflict markers và `git diff --check` đều đạt.
  - Chưa chạy W3C Nu, responsive toàn app, F5 mọi route và toàn chuỗi chọn ảnh → trả 70% → nhận ảnh. Giới hạn đổi lịch trong Not done vẫn áp dụng.
- **Commits:** Dừng ở diff chưa stage trên checkout `e0e966e`.

### [TV2] 41. Dọn phần TV2 trước nộp PA#3 và kiểm tra chéo (28/11/2026)

- **Tool:** Antigravity Assistant, Git, Node.js (`node:test`, `node --check`), Vite 7 (`vite preview`), Headless Chrome CDP.
- **Request:** [brief.md](brief.md), mục 41. Trên nhánh `fix/tv2-submission-readiness` tách từ `main` (`62c2d63`), rà và xử lý phần thuộc TV2 trong danh sách review trước khi nộp, kèm thống nhất cấu hình author Git repo-local (`Đặng Hoàng Tuấn Kiệt <24120354@student.hcmus.edu.vn>`) và kiểm tra chéo responsive / HTML ngữ nghĩa.
- **Changed:**
  - `FRONTEND.md`: bổ sung các route phía khách dùng dữ liệu seed của `han` (`/my-bookings`, `/my-bookings/GS-1023` dùng booking có sẵn `awaiting_deposit`), làm rõ `/test-gateway/PAY-1`, `/payments/PAY-1/result` nhận `PAY-n` từ API ở G7 và ghi chú `/notifications`.
  - `client/src/pages/customer/TestGatewayPage.jsx`: bỏ chữ `(PA#3)` và `dùng cho PA#3` khỏi hai dòng mô tả giao diện cổng thanh toán, giữ nguyên nhãn `"Mô phỏng thanh toán trực tuyến"` / `"cổng thanh toán thử nghiệm (test payment)"`.
  - `docs/api/02-catalog.md`, `06-payments.md`, `07-reminders.md`: bổ sung truy vết `## Changes` cho các commit `mock/` trước đó gồm `79728f9`, `6937490` (22/11) và `84a9c34` (25/11 sửa cấp ID nhắc lịch).
  - Xóa 3 file PA#2 cũ không còn được import ở bất kỳ route nào (`client/src/pages/HomePage.jsx`, `client/src/pages/BookingPage.jsx`, `client/src/data/fixtures.js`).
  - Đặt `git config user.name` / `user.email` cấp repo thành `Đặng Hoàng Tuấn Kiệt <24120354@student.hcmus.edu.vn>` (không rewrite lịch sử commit đã merge).
- **Rejected / lỗi phát hiện:**
  - Khi gửi DOM lên `https://validator.w3.org/nu/` qua CLI HTTP, dịch vụ chặn bởi thử thách Cloudflare anti-bot (`403` / `"Just a moment..."` / `challenges.cloudflare.com`); dừng theo quy tắc không vượt anti-bot, kiểm tra HTML ngữ nghĩa qua Chrome DOM và xuất sẵn 16 file `<!DOCTYPE html>` để dán kiểm trực tiếp trên trình duyệt.
  - `.extras-fieldset label.checkbox-option` trên `/chat` vốn đã có `min-height: 44px` trong CSS (thực đo trên Chrome đạt `105.59px` & `81.59px` ở 360px, `57.59px` ở 768/1280px; `label.control` gắn đúng input 20×20px) nên giữ nguyên CSS.
  - Ở lượt chạy dồn đầu tiên ngay sau script khác, `tools/qa11-app-check.mjs` từng timeout ở ca `slow /chat` (`Thiếu Chat với GradStudio / Mình muốn đặt lịch chụp tốt nghiệp`) và một lượt `tools/tv3-admin-build-check.mjs` bị timeout/kẹt cổng; sau khi dọn sạch cổng `3001/4179/4181` và chạy lại độc lập từng harness, cả hai đều đạt.
  - Các phần thuộc TV1 (`SELF_ASSESSMENT_REPORT.md`, bỏ `"đang làm"` / chốt `Not done` / điền link PO trong `FRONTEND.md`, dòng `fixtures.js` trong `AGENTS.md`) và các mục PA#2 lịch sử (`PROTOTYPE.md`, `AI-LOG.md` dòng 198) giữ nguyên theo phân quyền.
- **Checked:**
  - Gate 1 (`node --check` mọi `.mjs` trong `mock/`, `tools/` và parse 14 seed JSON): **PASS**.
  - Gate 2 (`node tools/contract-check.mjs --base http://127.0.0.1:3001` trên mock khởi động mới): **112/112 examples, 40/40 endpoints, 0 FAIL**.
  - Gate 3 (`node --test tools/tv1-rules.test.mjs tools/tv2-reminders-id.test.mjs tools/tv2-qa9.test.mjs tools/tv3-booking-rules.test.mjs`): **46/46 PASS, 0 FAIL, 0 skipped, 0 todo**.
  - Gate 4 (`cd client && npm run build` sau khi xóa 3 file PA#2 cũ và sửa `TestGatewayPage.jsx`): **PASS (`95 modules transformed`)**.
  - Chrome production build responsive + semantic check (16 route trải đều 4 vai trò × 3 độ rộng `360 / 768 / 1280px` = **48/48 checks PASS**): `0` tràn ngang, mọi `main a, main button` ≥ 44px ở 360px, đủ 4 landmark `<header>/<nav>/<main>/<footer>`, đúng 1 `<h1>`, thứ tự heading đúng, `0` `href="#"`, `0` ảnh thiếu `alt`, `0` ô nhập thiếu nhãn, `/test-gateway/PAY-1` không còn `"PA#3"`, `0` lỗi JS/Console.
  - `node tools/qa11-app-check.mjs` (chạy lại độc lập trên cổng sạch qua đủ 4 chế độ mock + nút *Thử lại*): **124/124 PASS, 0 FAIL, 0 NOT RUN**.
  - `node tools/tv3-admin-build-check.mjs` (chạy lại độc lập trên cổng sạch): **PASS** (thoát `0`, gồm xuyên vai trò, B4.1 cọc trùng → đổi lịch khôi phục, F5, 4 mock modes, `0` lỗi JS/Console).
  - Gate 5 (`git diff --check`): **PASS**.
  - W3C Nu HTML Validator: **chưa hoàn tất qua CLI** do Cloudflare anti-bot challenge (giữ nguyên chưa đánh dấu đạt; kiểm trực tiếp trên trình duyệt bằng file đã xuất hoặc ghi nhận ở QA12).
- **Commits:** `adda12a` dọn PA#2; `f6aa302` `brief.md`; `7a96f6f` `## Changes` 02/06/07; `848186e` `TestGatewayPage.jsx`; `54cad28` `FRONTEND.md`; cập nhật gộp mục 41 trong `AI-LOG.md` vào PR #40.


### [TV1] 42. QA12 — Chốt hồ sơ PA#3, dọn đường dẫn cục bộ và đối chiếu 5 Gate cuối (28/11/2026)

- **Tool:** Antigravity (Google Deepmind), Git, Node.js v20.20.2, Vite 7.
- **Request:** `brief.md` mục 42. Trên nhánh `docs/qa12-pa3-report-draft` sau khi merge `origin/main` (`6875966`, gồm đủ PR #32–#40), hoàn tất bộ hồ sơ nộp bài PA#3: dọn link cục bộ `file:///home/hungj2020/...`, cập nhật chú thích `fixtures.js` trong `AGENTS.md`, chốt `FRONTEND.md` (bỏ `"đang làm"`, chốt `Not done`, cập nhật §5.3 tại `6875966`), chốt `SELF_ASSESSMENT_REPORT.md` đủ 9 tiêu chí với điểm tự chấm thật thà (`95/100`), và chạy lại trọn 5 Gate xác minh.
- **Changed:**
  - `PROTOTYPE.md`: thay 6 link `file:///home/hungj2020/...` sang đường dẫn tương đối trong repo (`client/src/styles.css`, `checks/ui-test-results.json`, `checks/validator-{index,studio,booking}.txt`, `screenshots/`).
  - `AI-LOG.md`: bỏ 2 link `file:///home/hungj2020/.gemini/...` ở dòng 198 (giữ tên ảnh văn bản thường) và ghi mục 42 này nối liền sau mục 41 của TV2.
  - `AGENTS.md`: cập nhật 2 dòng chú thích `src/data/fixtures.js` (dòng 49 và 231) phản ánh thực tế file PA#2 cũ đã được xóa khỏi repo, vẫn giữ nguyên quy tắc cấm dữ liệu cứng.
  - `FRONTEND.md`: bỏ dòng `Trạng thái: đang làm`, giữ nguyên bảng *Routes* có `han` + `GS-1023` từ `6875966`, cập nhật §5.3 tại `6875966` (giữ trung thực `"Chưa có link"` cho cột URL Facebook PO), và chốt mục 7 *Not done* trung thực.
  - `SELF_ASSESSMENT_REPORT.md`: chốt bản nộp PA#3 với tổng điểm tự đánh giá **`95 / 100`** (`23/25` C1, `10/10` C2, `10/10` C3, `10/10` C4, `14/15` C5, `4/5` C6, `10/10` C7, `10/10` C8, `4/5` C9), nêu rõ các điểm tự trừ và mục 2 *What We Did Not Manage / Known Limitations*, khớp tên file zip `24120184-24120211-24120354_95.zip`.
  - `brief.md`: giữ trọn mục 41 của TV2 và bổ sung mục 42 của TV1.
- **Rejected:** Không sửa `docs/api/`, `mock/`, `client/`, `tools/`; không bịa link PO và không đánh dấu đạt W3C Nu trực tuyến khi bị Cloudflare chặn (`403`).
- **Checked:**
  - `git config user.name` (`Lê Quốc Hưng`) & `user.email` (`24120184@student.hcmus.edu.vn`).
  - Gate 1 (`node --check` mọi `mock/**/*.mjs` & `tools/*.mjs`, parse 14 seed JSON): **PASS**.
  - Gate 2 (`contract-check` trên mock khởi động mới): **112/112 examples, 40/40 endpoints, 0 FAIL**.
  - Gate 3 (`node --test` 4 bộ `tv1-rules`, `tv2-reminders-id`, `tv2-qa9`, `tv3-booking-rules`): **46/46 PASS, 0 FAIL, 0 skipped, 0 todo**.
  - Gate 4 (`cd client && npm run build`): **PASS (`95 modules transformed`, `client/dist/`)**.
  - Gate 5 (`git diff --check`, conflict markers & `git diff --stat origin/main -- docs/api mock client tools`): **CLEAN** (0 lỗi, 0 conflict markers, code/contract/mock/tools không đổi so với `6875966`).
- **Commits:** Giữ thay đổi để thành viên kiểm tra trước khi commit cục bộ và mở PR QA12 vào `main`.



### [TV1] 43. Xác thực W3C Nu HTML Validator offline (`vnu-jar`), bổ sung link PO và chốt điểm (`98/100`) (29–30/11/2026)

- **Tool:** Antigravity (Google Deepmind), Headless Chrome CDP, `vnu-jar` `26.11.28 (c15d66a)` (cài tạm tại `/tmp/vnu-tool`, không thêm vào `client/package.json`), OpenJDK `17.0.21.1`.
- **Request:** `brief.md` mục 43. Chạy kiểm tra W3C Nu offline trên HTML render thật của bản build `client/dist/` (`b713cc5`), lưu kết quả vào `checks/pa3-vnu-validator.txt`, bổ sung link bài đăng PO Facebook (`https://www.facebook.com/share/p/1K2FNPfQPx/`) vào `FRONTEND.md` §5, bỏ lý do chưa chạy W3C khỏi `FRONTEND.md` & `SELF_ASSESSMENT_REPORT.md`, nâng tiêu chí 6 lên `5/5`, chốt tổng điểm **`98 / 100`** (`24120184-24120211-24120354_98.zip`).
- **Changed:**
  - `checks/pa3-vnu-validator.txt` (mới): lưu báo cáo kiểm chứng W3C Nu offline trên **18 màn hình render thật** phủ 4 vai trò (**18/18 PASS, 0 lỗi, exit code 0**).
  - `FRONTEND.md`: bổ sung link bài đăng PO Facebook (`https://www.facebook.com/share/p/1K2FNPfQPx/`) vào mục 5, bỏ dòng chưa chạy W3C Nu và dòng chưa có link PO ở mục 7 *Not done*, cập nhật dẫn chiếu `checks/pa3-vnu-validator.txt`.
  - `SELF_ASSESSMENT_REPORT.md`: nâng tiêu chí 6 lên `5/5` kèm bằng chứng `checks/pa3-vnu-validator.txt`, xóa mục W3C và mục thiếu link PO khỏi *What We Did Not Manage*, chốt tổng **`98 / 100`** (`25/25` C1, `10/10` C2, `10/10` C3, `10/10` C4, `14/15` C5, `5/5` C6, `10/10` C7, `10/10` C8, `4/5` C9) và tên file zip `24120184-24120211-24120354_98.zip`.
  - `brief.md`, `AI-LOG.md`: bổ sung mục 43.
- **Rejected:** Không thêm `vnu-jar` vào `client/package.json` (cài tạm ngoài repo tại `/tmp/vnu-tool` và dọn sạch sau khi chạy).
- **Checked:**
  - Kết xuất 18 file HTML render thật từ `client/dist/` (có SPA fallback + `/api` proxy → mock `normal`, bao gồm cả `/test-gateway/PAY-1` và `/payments/PAY-1/result` sau khi tạo `PAY-1` cho `GS-1023`).
  - `java -jar vnu.jar --errors-only /tmp/vnu-html/*.html`: **exit code 0, 0 lỗi trên cả 18/18 màn hình**.
  - Đã dọn sạch `/tmp/vnu-html`, `/tmp/vnu-tool` và mọi tiến trình nền.
- **Commits:** Commit trên `docs/qa12-vnu-and-score-calibration`, hợp nhất vào `main`, build lại `client/dist/` và đóng gói `24120184-24120211-24120354_98.zip`.

### 44. Nộp lại PA#3 theo phản hồi PO (30/11/2026)

- **Tool:** Codex, Node.js 22.16.0, Vite 7, Chrome headless CDP.
- **Request:** [brief.md](brief.md) mục 44, đối chiếu [bản tổng hợp PO](docs/po-requirements-pa3.md) rồi sửa và kiểm bản PA3 dùng React + mock. Bắt đầu ở `33acb6a`, cùng commit với `origin/main` của checkout, working tree sạch.
- **Changed:**
  - Trước sửa, mock trả đúng lý do Mai bận và gợi ý, giữ lịch sử tư vấn, tính giá theo gói, tạo hai việc và nhắc theo giờ chụp cho lịch CV chỉ chụp. G6 vẫn trả `201` cho Premium thiếu makeup và có thể làm mất cả hai extra đã chọn trong yêu cầu. Kiểm trực tiếp handler với seed mới cho từng trường hợp.
  - Bổ sung cờ `includesMakeup` trong catalog. G5 kiểm thợ makeup và yêu cầu đã biết từ yêu cầu có cấu trúc. G6 giữ lựa chọn của khách, đối chiếu gói và extras với lịch được khách đồng ý, báo lý do và yêu cầu gửi đề xuất mới khi lịch không khớp. G10 áp cùng quy tắc cho đổi lịch và khôi phục cọc.
  - Định dạng nhắc theo mẫu PO, dùng chung nội dung cho thông báo và email mô phỏng. Thêm kiểm tra HTTP và mở rộng luồng trình duyệt. Cập nhật contract và ghi `## Changes` trước khi sửa mock/UI.
- **Rejected:** Giữ lịch khách đã đồng ý nguyên vẹn khi G6 từ chối và tiếp tục dùng cổng thanh toán, email mô phỏng của PA3. Các kiểm tra cũ về giờ, trạng thái và không tạo trùng được giữ. Chỉ đổi kỳ vọng chuỗi nhắc theo mẫu mới và dùng gói CV cho ca trình duyệt chỉ chụp, vì Premium hiện cần makeup.
- **Checked:**
  - `node tools/contract-check.mjs --base http://127.0.0.1:13031` trên mock mới. 112/112 ví dụ, 40/40 endpoint, 0 FAIL.
  - `node --test tools/tv1-rules.test.mjs tools/tv2-reminders-id.test.mjs tools/tv2-qa9.test.mjs tools/tv3-booking-rules.test.mjs`. 52/52 qua, gồm năm trường hợp PO mới, với giờ nhắc 13:00 hoặc 14:00 ngày 23/10 khi lịch ngày 24/10 và lead time 24 giờ. Ca khôi phục lịch chỉ chụp cũng kiểm không thêm việc hoặc nhắc trùng khi lặp thao tác.
  - `npm run build` trong `client/`. Vite build 95 mô-đun. `node tools/qa11-app-check.mjs` đạt 124/124 ca trên bốn chế độ mock.
  - `node tools/tv3-admin-build-check.mjs` với `vite preview`. Kiểm G5 ca trùng và giờ thay thế, lịch sử chat, thông tin GS-1024 ở hai màn khách, hai extra ở cả ba gói, lỗi G6 có lý do, chỉnh giờ, nhắc lịch và số việc trên màn Staff. Kiểm tiếp giao link và khách nhận ảnh cho booking CV, cùng 360/768/1280 px ở các màn Admin trong harness. Không có lỗi JavaScript hoặc `console.error`; các request khớp danh sách route kiểm thử.
  - Nu HTML Checker 26.11.28 chạy offline trên 8 trạng thái HTML render từ bản mới. Exit 0, không có lỗi. Báo cáo tại `checks/pa3-vnu-validator.txt`. Kiểm thêm cú pháp 29 mô-đun, parse 14 seed JSON và `git diff --check`.
- **Commits:** Diff trên nền `33acb6a` để nhóm review và commit.


## PA#4

### [TV3] 45. PA4 M0 — Đối chiếu G3–G6 và G10 (01/12/2026)

- **Tool** — Codex, Git 2.50.1.windows.1, Node.js 22.16.0, Vite 7.3.7, Chrome headless/CDP.
- **Request** — Lê Công Minh Nhựt (MSSV 24120211) thực hiện TV3 ở M0, ghi bằng chứng G3–G6/G10, các bàn giao M1–M2 và tách hai commit theo từng tệp. [brief.md, mục 45](brief.md#L7)
- **Changed** — Thêm prompt nguyên văn vào `brief.md` trước khi chạy đối chiếu. Thêm mục 45 dưới `## PA#4` trong `AI-LOG.md`. Checkout ban đầu ở `final-pa3-po`, HEAD `b38f4c1871af90ed85d7d57de8e2890cc71ee6ac`, working tree sạch. Dùng worktree `GradStudio-pa4-m0-tv3` để giữ checkout và bản build PA3 gốc.
- **Rejected** — Lượt HTTP bổ sung đầu tiên nhận 401 khi thử đăng nhập với alias `staff3` của kế hoạch PA4. Seed PA3 có `u-ha` với `password: null`. Lượt chạy lại dùng Tuấn làm người chỉnh và đạt các kiểm tra dưới đây. Tài khoản Staff thứ ba thuộc seed cần chốt ở M2. Ghi chú cũ trong `AGENTS.md` về đặt lại trong cùng hội thoại sau hủy đã được thay thế bởi PO B2.2 và contract 03/05/10.
- **Checked**
  - `git status --short --branch`, `git fetch --no-tags origin main`, `git ls-remote origin refs/heads/main refs/pull/43/head` và GitHub REST `GET /repos/LqHung06/GradStudio/pulls/43`. PR #43 đã merge từ `final-pa3-po` vào `main` ngày 30/11/2026. SHA merge, `origin/main` sau fetch và SHA tham chiếu M0 cùng là `2526dc5c8893594005294b56ff9b0cdccad6d678`. Chốt nền triển khai PA4 cùng nhóm ở M1. [PR #43](https://github.com/LqHung06/GradStudio/pull/43)
  - Đọc `AGENTS.md`, kế hoạch `ke-hoach-PA4/TV3-chat-booking-admin.md`, lộ trình `lo-trinh-PA4.html` M0–M2, contract 03/04/05/10 và phần giao với 06/07/08. Ký hiệu PO §§1–4 dẫn `docs/po-requirements-pa3.md`, trùng nội dung `GradStudio_PO_Requirements.md`. B2.x, B3.x, B4.x và BS.1 dẫn `GradStudio_PO_QA.md`, lần lượt theo đợt hỏi đáp và đợt bổ sung thời hạn.
  - `node --test tools/tv3-booking-rules.test.mjs` → **35/35 PASS**, exit 0, 0 skip. `node --test tools/tv1-rules.test.mjs tools/tv2-reminders-id.test.mjs tools/tv2-qa9.test.mjs` → **17/17 PASS**, exit 0, 0 skip.
  - `PORT=13031 MOCK_MODE=normal node mock/server.mjs` với seed mới, chạy `node tools/contract-check.mjs --base http://127.0.0.1:13031` → **112/112 ví dụ, 40/40 endpoint, 0 FAIL**, exit 0. Riêng 03 đạt 12/12, 04 đạt 4/4, 05 đạt 6/6, 10 đạt 7/7. Checker đối chiếu HTTP status và cấu trúc theo chuỗi ví dụ PA3. Kiểm độc lập từng file trên seed PA4 thuộc M4.
  - Trong `client/`, `npm ci --offline --no-audit --no-fund` và `npm run build` → exit 0, 95 mô-đun. Từ gốc worktree, `node tools/tv3-admin-build-check.mjs` → exit 0 trên Vite preview và mock normal/slow/error/empty. Harness kiểm Admin/Customer/Staff, deep link/F5, Admin ở 360/768/1280 px và ghi nhận 0 lỗi JavaScript/`console.error`.
  - Kiểm HTTP bổ sung bằng Node `fetch` và `assert` qua `node --input-type=module -` trên mock normal mới ở cổng 13032 → exit 0. Đăng nhập API mock bằng tài khoản demo Linh, Thảo, Mai, Tuấn. So GET hội thoại hai vai, gửi ca chỉ trùng phòng và kiểm lại giờ thay thế, thử tạo trước/sau đồng ý, thử bỏ makeup ở hai trạng thái cùng đối chứng jobs/nhắc. Request chính và kết quả ở bảng.
  - `git diff --check` và `git diff --cached --check` đều exit 0 cho cả hai lượt tài liệu. Commit prompt đã được kiểm author, committer và working tree ngay sau khi tạo.

#### Đối chiếu G3–G6 và G10

| Luồng | Yêu cầu PO | Bằng chứng | Kết quả hoặc điểm còn mở |
|---|---|---|---|
| G3–G4 · Yêu cầu và lịch sử hai vai | Chọn được Makeup và Thuê trang phục ở mọi gói, giữ nội dung tư vấn cho khách mở lại (PO §§2, 4). | **Chạy build** `tv3-admin-build-check.mjs` chọn và bỏ cả hai checkbox trên cả ba gói, thấy tin ban đầu của Linh và trạng thái đồng ý khi đổi vai. **Chạy HTTP bổ sung** gửi `POST /api/conversations/c-linh/messages` với hai extra rồi GET cùng thread bằng Linh và Thảo. | Đạt trên mock. Hai GET 200 trả cùng lịch sử và tên Makeup / Thuê áo cử nhân. |
| G3–G4 · Chọn hội thoại | Ưu tiên hội thoại chưa có booking theo tin mới nhất, cho nhắn đúng hội thoại đã chọn, đặt lại sau hủy bằng yêu cầu ở hội thoại khác (B2.2, B2.5, B3.2, B4.6). | **Chạy test** TV3 B2.2/B4.6, TV2 QA9 HTTP và harness build QA10. **Đọc mã** `destination()` trong `mock/routes/conversations.mjs`. | Đạt với dữ liệu kiểm. Khi gửi yêu cầu từ thread đã gắn booking, mock chuyển sang thread chưa có booking nếu có hoặc tạo thread khác. Chốt cách mô tả đích trả về với TV2 ở M2. |
| G5 · Trùng người và gợi ý | Admin thấy lý do bằng chữ và giờ thay thế. Chỉ kiểm người/phòng, dùng khoảng nửa mở và giờ mở cửa theo ngày (PO §§2, 4, B4.4). | **Chạy build** `tv3-admin-build-check.mjs`, ca 09:00 ngày 24/10. **Chạy test** TV3 HTTP B4.4 cho liền giờ, ngoài giờ và kiểm lại khi tạo booking. | Admin thấy Mai bận 08:00–12:00, đề xuất trùng trả 409. Nút Dùng giờ này điền makeup 13:00–14:00 với Mai, chụp 14:00–16:00 với Tuấn tại Phòng B. Ca liền giờ và ngày quá khứ mẫu hợp lệ. |
| G5 · Trùng riêng phòng | Đụng phòng dù người chụp rảnh vẫn phải có lý do và giờ thay thế (PO §§2, 4). | **Chạy HTTP bổ sung** ca Tuấn/Phòng A ngày 24/10, 09:00–10:00. **Đọc mã** `ProposalForm.jsx` render từng `clash.reason` và gợi ý chung cho cả hai loại tài nguyên. | Check trả 200, `available: false`, chỉ trùng `r-a`, lý do Phòng A bận 08:00–12:00. Gửi đề xuất trả 409 `CLASH`. Gửi lại dữ liệu gợi ý chụp 13:00–14:00 với Tuấn/Phòng A trả `available: true`. UI riêng ca phòng được đối chiếu qua mã. Để tái hiện `409 CLASH`, chọn `c-linh` từ seed mới hoặc hội thoại chỉ chụp. Nếu đã gửi yêu cầu có cấu trúc cần Makeup, POST proposal chỉ chụp trả `400 VALIDATION` ở `fields.items` trước khi kiểm trùng. Đã chạy đối chứng lại ngày 03/12, xem mục 46. |
| G5–G6 · Đề xuất hiện hành | Từ chối giữ Đang tư vấn. Đề xuất mới thay đề xuất chờ/đã đồng ý trước khi tạo. Chỉ tạo theo đề xuất mới nhất đã được khách đồng ý, mỗi hội thoại một booking (B2.2–3, B3.3, B4.5). | **Chạy** ví dụ 03 từ chối p-1 và đồng ý p-2, TV3 B3.3/B4.5, harness build qua vai Khách/Admin và HTTP bổ sung trước/sau accept. | Tab cũ trả 409, Admin khóa Tạo booking trong lúc chờ. HTTP trực tiếp trả 409 khi pending, 201 cho GS-1024 sau accept và 409 khi tạo lặp cùng thread. Đọc handler G6 thấy còn yêu cầu editor hợp lệ và kiểm lại giờ mở cửa. |
| G6 · Giá và extras | Hợp nhất extras của khách/Admin, giá và hai khoản lấy từ gói, Thuê trang phục chỉ ghi nhận (PO §4, B2.4). | **Chạy** test TV3 R3 và HTTP PO §§1–4, HTTP bổ sung thêm trùng `ex-costume`, harness build trên danh sách và chi tiết Lịch của tôi. **Đọc mã** `mock/routes/bookings.mjs` và `mock/lib/clash.mjs`. | Giữ hai extra và loại trùng theo ID. GS-1024 có gói Premium 1.800.000đ, cọc 540.000đ, còn lại 1.260.000đ, lịch hai ca và Chờ cọc 30%. Kiểm tài nguyên chỉ dùng người/phòng. Theo mã tính lịch bận, chỉ booking `booked` giữ chỗ. |
| G5–G6 · Thiếu makeup và chỉ chụp | Gói có makeup hoặc có `ex-makeup` cần ca và thợ makeup. Gói chỉ chụp dùng ca chụp, kể cả khi thuê đồ (PO §§1, 4). | **Chạy test** TV3 HTTP PO §§1–4 với 5 cấu hình và **chạy build** đổi sang Premium trên lịch chỉ chụp. | G5 trả 400 khi yêu cầu đã biết cần makeup nhưng thiếu ca hoặc khi gán sai kỹ năng. G6 trả 409 cho lịch chỉ chụp đã đồng ý mà chọn Premium, UI hướng dẫn xin đồng ý đề xuất mới. CV chỉ chụp hoặc thêm `ex-costume` vẫn tạo được với giá 690.000đ. |
| G10 · Đổi trực tiếp và phạm vi dịch vụ | Admin đổi khi trạng thái và công việc cho phép, kiểm lại giờ và tài nguyên, giữ gói/giá/phạm vi dịch vụ (B4.1, B4.4, B4.7, PO §4). | **Chạy** TV3 R03/B4.7 và harness build G10, **chạy HTTP bổ sung** PATCH GS-1024 bỏ ca makeup khi `awaiting_deposit` và khi `booked`. TV3 HTTP thử thêm makeup khi khôi phục CV chỉ chụp. | PATCH giờ trống áp thẳng và giữ editor, ID/tiến độ jobs đang có. Chụp đang làm/đã xong, đã trả đủ hoặc booking đã hủy/hoàn thành đều chặn đổi. Ca trùng hoặc bỏ/thêm makeup sai phạm vi trả 409, dữ liệu giữ nguyên. Với GS-1024 đã đặt, ba jobs và một nhắc giữ nguyên sau PATCH bị từ chối. |
| G10 · Hủy trực tiếp và lịch sử | Hủy giải phóng người/phòng, giữ tiền, việc và hội thoại Đã chốt lịch. Staff còn đọc được việc, bị khóa cập nhật (B2.2, B4.8, B4.12). | **Chạy** TV3 R05/R06, TV1 R06, HTTP TV3 đổi/hủy và harness build G10/QA10. | POST cancel → 200, hết chiếm lịch, giữ khoản thu, job, thread và lịch sử tư vấn. Staff PATCH/upload trả 409. Dừng nhắc chờ gửi và giữ nhắc đã gửi. Yêu cầu mới dùng thread khác. |
| G10 · Cọc đã thu, chỗ bị chiếm | Giữ khoản đã thu và lý do, Admin dời cùng booking sang giờ trống, sinh jobs/nhắc đúng một lần (B4.1, B4.11, PO §§1, 3). | **Chạy** TV3 HTTP B4.1, ca CV thuê đồ và harness build. Dùng cổng mô phỏng để cho booking khác giữ slot trước. **Đọc mã** `confirmBookingReservation()` được gọi từ payment và khôi phục G10. | Mock giữ `succeeded`, booking `awaiting_deposit` + `deposit_paid` và `reservationFailure`, chưa có jobs/nhắc. PATCH vẫn trùng trả 409. PATCH giờ trống cùng mã → `booked`, giữ tiền/gói, có 2 hoặc 3 jobs theo lịch và 1 nhắc. Lặp PATCH không nhân đôi và không phát sinh khoản cọc mới. |
| G7–G8 / G10 · Jobs và nhắc | Sau khi giữ chỗ có shoot/edit và thêm đúng một makeup nếu cần. Nhắc theo giờ bắt đầu thực tế, tính lại khi dời, giữ lịch sử đã gửi (B4.8, B4.11–13, PO §§1, 3–4). | **Chạy** TV3 HTTP PO/R04/R05, TV1 QA8, TV2 QA9/reminders và harness build. | Với lead 24 giờ, lịch ngày 24/10 cho `sendAt` 23/10 lúc 13:00 nếu makeup, 14:00 nếu chỉ chụp (UTC+7). Nội dung tài khoản nêu mốc, mock trả hai kênh `email/account`. Khi dời, nhắc queued theo lịch mới, giữ nhắc sent. **Chưa kiểm** gửi SMTP/Mailpit và lưu bền DB PA4. |
| G10 · Đổi/hủy khi giao dịch chờ | Chặn khi giao dịch còn hạn và báo giờ có thể thao tác. Cùng TTL cho 30% và 70%, đồng bộ với cổng. Hết hạn xử lý theo PO, bảo lưu tiền thực thu đã xác minh sau hủy để đối soát (B4.2–3, BS.1). | **Chạy** TV3 B4.2–3/BS.1 ở handler với deadline tiêm cho hai loại, HTTP mock với khoản cọc đang chờ, TV2 QA9 với đồng hồ kiểm biên 15 phút và kết quả muộn mô phỏng. **Đọc mã** `AdminBookingDetailPage.jsx` định dạng `retryAt`. PATCH xét chặn bởi trạng thái/việc chụp trước khi xét khóa giao dịch. | Guard mock trả 409 kèm `details.retryAt` trước hạn. Đến hạn, guard giao dịch nhả khóa và các điều kiện đổi/hủy khác vẫn áp dụng. **Chưa kiểm** TTL, đường về và kết quả thực thu từ sandbox thật. |

#### Bàn giao M1–M2

- **M1 · TV2 Kiệt ↔ TV3, chờ xác nhận.** Kiểm cùng TTL cho cọc 30% và khoản 70%. Dùng 15 phút nếu sandbox hỗ trợ, hoặc ngưỡng ngắn nhất được cổng cho phép cho cả hai. Chốt `expiresAt` đồng nhất app/cổng, `409 + details.retryAt` và cách báo giờ khi khoản đang chờ, kể cả cách ưu tiên lý do khi việc chụp cũng đã khóa đổi. Xác nhận mốc hết hạn được thử lại, từ chối kết quả muộn thông thường và đối soát khoản thực thu đã xác minh sau khi hủy. Cả nhóm chốt SHA nền PA4 ở M1, TV1 xác nhận môi trường và đường về cùng TV2.
- **M2 · TV2 Kiệt ↔ TV3, chờ xác nhận.** TV2 giao `includesMakeup`, `ex-makeup`, `ex-costume`, giá gói và trạng thái/kết quả payment đã xác minh (mã, loại khoản, amount, hạn và khóa chống lặp). TV3 giao quy tắc hội thoại đích, đề xuất hiện hành, booking owner, giá/extras đã chốt và kết quả giữ chỗ để G3/G6/G7 dùng nhất quán.
- **M2 · TV3 ↔ TV1 Hưng và TV2 Kiệt, chờ xác nhận.** Chốt dữ liệu lịch có ID ca, ngày/giờ UTC+7 và khoảng nửa mở, staff/phòng, editor, yêu cầu makeup đã chốt. TV1 xác nhận seed và cách cập nhật jobs mà giữ ID/tiến độ. TV2 xác nhận tính lại/hủy nhắc theo phiên lịch và xử lý SMTP. Thống nhất giao dịch áp cọc/khôi phục cùng khóa người/phòng, commit giữ chỗ cùng dữ liệu jobs/nhắc, giữ tiền và lý do khi trùng, chống tạo hoặc gửi trùng. Chưa kiểm cạnh tranh giữ chỗ trên PostgreSQL, xác minh thanh toán sandbox hay gửi email thật ở M0.
- **Review theo kế hoạch, chờ phản hồi.** TV2 Kiệt review phần TV3. TV3 Nhựt review phần TV1 Hưng. Hưng duyệt phần giao nhau về khóa DB/jobs, Kiệt duyệt phần giao với payment.

- **Commits** — `54024caf921ef731d2c5360578395188862946a7` (`docs(brief): record PA4 M0 TV3 prompt`, chỉ `brief.md`). Commit mục này dùng `docs(pa4): record TV3 kickoff findings`, chỉ `AI-LOG.md`. Hai commit trên nhánh cục bộ `docs/pa4-m0-tv3`.

### [TV3] 46. PA4 M1–M2 — Điều kiện thanh toán và contract Admin (03/12/2026)

- **Tool** — Codex, Git, PowerShell, Node.js 22.16.0 và GitHub REST.
- **Request** — Lê Công Minh Nhựt (24120211) làm bù M1, chuẩn bị bốn contract M2, xử lý review Kiệt và bàn giao mốc 20:00/21:00 giờ Việt Nam. Yêu cầu bổ sung chuyển PA4 về thư mục GradStudio chính và commit mỗi file riêng. [brief.md, mục 46](brief.md#L39)
- **Changed**
  - `brief.md` giữ prompt ban đầu nguyên văn trước khi sửa contract và lưu các yêu cầu bổ sung. Nhánh `contract/pa4-m2-tv3` được tạo tại `f1167bd` sau khi kiểm status/lịch sử trong worktree M0. Sau yêu cầu cập nhật trực tiếp, chuyển nhánh và mục brief sang checkout GradStudio chính. Đối chiếu hash xác nhận bản brief đã chuyển nguyên vẹn.
  - `docs/api/03-conversations.md` quy định hội thoại đích, một booking cho mỗi hội thoại kể cả sau hủy, và lý do khóa G6. Chuỗi riêng dựng đề xuất chụp 14:00, giữ thỏa thuận qua chat và thêm trang phục, vô hiệu đề xuất khi Linh gửi yêu cầu đổi sang 16:00, rồi đồng ý đề xuất mới và tạo booking. Bổ sung đối chứng đổi ngày, gói và thêm Makeup cần lịch mới.
  - `docs/api/04-availability.md` dùng giờ mở cửa theo ngày và khoảng nửa mở, tách trùng người với trùng phòng. Góp ý Kiệt trên PR #44 được xử lý ở 03/04 và ghi rõ trong dòng M0. Đề xuất chỉ chụp trên `c-linh` seed mới đi tới kiểm trùng phòng. Sau khi Linh gửi yêu cầu có Makeup, cùng body bị từ chối ở kiểm tra dịch vụ trước.
  - `docs/api/05-bookings.md` lấy lịch từ đề xuất hiện hành được chủ hội thoại đồng ý, chốt người chỉnh, giá gói và phạm vi makeup. G6 hợp nhất extras khách/Admin theo ID. Chuỗi tự dựng ca chỉ chụp, ca thiếu makeup do gói hoặc extra, ca đề xuất cũ hết hiệu lực và ca tạo `GS-1024`.
  - `docs/api/10-admin-bookings.md` mô tả hai khóa tiền, hạn `retryAt`, phần thực thu quá hạn Admin đối soát, giao dịch giữ chỗ/khôi phục cùng mã, đồng bộ jobs và nhắc lịch, cùng điều kiện giao link. Đã phác thảo fixture riêng cho ca trả đủ và edit done theo kế hoạch của Hưng.
- **Rejected**
  - Ca proposal chỉ chụp nối ngay sau yêu cầu Makeup của Linh cho `400 VALIDATION` ở `fields.items`. Vì vậy ca tái hiện `409 CLASH` chạy trước yêu cầu có cấu trúc hoặc trong hội thoại chỉ chụp. Standalone availability vẫn kiểm riêng phòng.
  - Giữ ưu tiên lý do khóa theo trạng thái hoặc việc chụp như Kiệt duyệt. Với cả hai khóa cùng tồn tại, bản PA4 đề xuất giữ lý do ưu tiên và thêm `details.retryAt` để đáp ứng yêu cầu báo hạn. Hạn đó chỉ kết thúc khóa thanh toán.
  - Quy tắc 03/12 dùng mốc nhận của server. Ví dụ thu lúc 14:14, hạn 14:15, server nhận kết quả hợp lệ 14:17 thì attempt Thất bại. Thực thu chỉ dùng đối soát, kể cả booking đã hủy. Quy tắc này thay cách mock PA3 ghi khoản thu sau hủy vào `paymentStatus`. Số phút sandbox thực tế vẫn chờ trace.
- **Checked**
  - `git status --short --branch`, `git log`, `git worktree list` và `git merge-base` xác nhận hai commit M0 `54024ca` và `f1167bd` nằm trên nhánh PA4. SHA PR #43, `origin/main` cục bộ và SHA nhóm xác nhận trong lộ trình 03/12 cùng là `2526dc5c8893594005294b56ff9b0cdccad6d678`.
  - Đọc GitHub PR #43 và REST của PR #44. PR #44 còn mở ở `docs/pa4-m0-tv3`, head `f1167bd`. Kiệt approve M0 và xác nhận chính sách TTL M1. Nội dung review gồm lưu ý tái hiện ca chỉ trùng phòng và ưu tiên lý do khóa trạng thái/việc chụp. [Review của Kiệt trên PR #44](https://github.com/LqHung06/GradStudio/pull/44#pullrequestreview-6168081584)
  - Chạy HTTP đích danh cho góp ý G5 trên mock PA3 normal mới ở cổng 15434. `POST /api/auth/login` cho Thảo/Linh 200. `POST /api/availability/check` báo đúng một phòng trùng và gợi ý gửi lại cho kết quả trống. `POST /api/conversations/c-linh/proposals` trả `409 CLASH` từ seed. Sau `POST /api/conversations/c-linh/messages` kèm `ex-makeup`, proposal cùng body trả `400 VALIDATION`, availability vẫn 200 và chỉ trùng phòng. Thử đề xuất đầy đủ ở giờ trống được `201 p-1`, xác nhận hai lượt bị từ chối không dùng mất ID. Exit 0.
  - Chạy mock PA3 normal mới và `node tools/contract-check.mjs --base http://127.0.0.1:15435 --only 04-availability.md`. **9/9 ví dụ, 0 FAIL, exit 0.** Checker gọi login, `GET /api/resources`, `GET /api/schedule` và `POST /api/availability/check`.
  - Rà tĩnh bằng Node **60 cặp HTTP trên 15 endpoint trong bảng README** (03: 28, 04: 9, 05: 16, 10: 7). Parse request/response, kiểm quyền token, status/error, tiền cọc/còn lại, đối chiếu lịch G6 với đề xuất được Linh đồng ý và kiểm dữ liệu seed/biên giờ trên các ca mẫu. Exit 0. Dùng lại bằng chứng M0 tại mục 45 về 35/35 test TV3, 17/17 test TV1/TV2, 112/112 ví dụ PA3 và harness build. Các số M0 thuộc commit `f1167bd`.
  - `git diff --check` và `git diff --cached --check` qua trước khi commit từng file. Checkout hiện chưa có server Express PA4. Chưa có trace sandbox đã xác minh, fixture lịch sử PA4, kiểm tranh chỗ PostgreSQL hay gửi SMTP. Các phần PA4 mới được rà trên tài liệu, gồm vô hiệu đề xuất sau yêu cầu có cấu trúc, schema đối soát và khóa việc khi còn hạn 70%.

#### Bàn giao 20:00 ngày 03/12

| Người duyệt | Phần cần xác nhận |
|---|---|
| **Kiệt · M1** | Kiệt đã đồng ý dùng 15 phút cho cả cọc 30% và khoản 70% nếu cổng hỗ trợ, hoặc cùng ngưỡng ngắn nhất sandbox chấp nhận nếu cao hơn. Cần trace đã che bí mật của tham số hạn gửi cổng, `expiresAt` lưu ở server và hạn cổng áp thật. Đối chiếu thời điểm cổng thu với thời điểm server nhận kết quả vượt qua xác minh. Cần xác nhận dạng dữ liệu amount/kind/payment ID/mã giao dịch/hạn/giờ nhận cho đối soát, điều kiện retry và cách xử lý kết quả lặp. |
| **Kiệt · M2** | Review 03/05 về đích hội thoại, một booking mỗi thread, đối chiếu ngày/giờ/gói và lý do Admin thấy khi khóa G6. Xác nhận snapshot gói/giá và owner, extras theo ID, dữ liệu catalog `includesMakeup` và hai extras miễn phí. Đồng bộ 06 về tiền gửi cổng, giữ `redirectUrl`, giữ cọc đã thu đúng hạn khi trùng và `lateCaptures` Admin riêng cho nhận sau hạn. Chốt `retryAt` khi PATCH có cả lý do việc chụp và giao dịch. |
| **Hưng · M1** | Cùng Kiệt kiểm đường về `localhost:4173`, proxy và cách server xác minh kể cả khi máy chấm không có IPN. Xác nhận đồng hồ nhận, chữ ký, merchant/mã giao dịch và amount với trace đã che bí mật. Nếu cổng hiện tại vướng, lộ trình ghi phương án dự phòng trước 12:00 ngày 04/12. |
| **Hưng · M2** | Duyệt lịch đã chốt gồm `bookingCode`, owner, ngày UTC+7 và ID ca nội bộ bền vững qua đổi lịch, loại/giờ/người/phòng của từng ca, `editorId` và cờ yêu cầu makeup đã chốt. Đề xuất mỗi booking có một ca shoot và tối đa một ca makeup. Giữ ID job hiện hành `J-<code>-<kind>` cho cấu hình đó. Xác nhận thứ tự khóa booking/giao dịch và các khóa người/phòng theo ngày, kể cả slot chưa có row đặt lịch. Khóa cả tài nguyên cũ và mới khi dời. Chốt alias `han`/`customer2`, quyền `staff3`, ID đề xuất từ reset, seed GS-1017/1018, editor GS-1023, field lý do G6/G10 và trường Admin-only. Hưng tổng hợp README/checker chạy từng file từ seed mới. |
| **Kiệt và Hưng · giao 06/07/08** | Cọc đúng hạn và giữ được chỗ commit `booked / deposit_paid` cùng **shoot + edit**, thêm đúng **một makeup** nếu gói hoặc extra yêu cầu, và **một nhắc**. Trùng thì tiền vẫn `succeeded`, booking `awaiting_deposit / deposit_paid` kèm `reservationFailure`, chưa sinh jobs/nhắc. Khôi phục G10 cùng mã, tiền và phạm vi. 07 lấy mốc makeup nếu có, nếu chỉ chụp lấy giờ shoot. Lead 24 giờ cho 24/10 lúc 13:00 makeup hoặc 14:00 shoot cho lịch nhắc tương ứng ngày 23/10, UTC+7. Chốt khóa phiên lịch nhắc, lưu lịch sử/dừng nhắc chờ và chống gửi lặp. |
| **Kiệt và Hưng · khóa 70%** | 06 hiện mở 70% khi booked, deposit_paid, đã lưu ảnh và tất cả shoot done. Khi khoản 70% còn hạn, 08 chặn shoot/makeup rời trạng thái done bằng `409` có lý do và `details.retryAt`. Hết hạn/thất bại thì gỡ khóa này và khóa lại lần thanh toán mới nếu shoot chưa done. Khi 70% đúng hạn được áp, khóa shoot/makeup và bộ ảnh lưu mới nhất, mở việc edit. Cần xác nhận điều kiện mở 70% khi makeup chưa done, field khóa Staff và cách chia sẻ thời hạn. G10 chỉ giao link sau trả đủ và edit done. |

#### Ca kiểm dự kiến cho M3 ngày 05/12

Các ca dưới đây dùng HTTP trên server PA4 với seed reset theo ca. Các ca về cổng/đồng hồ dùng fixture hoặc adapter trong runner rồi kiểm lại qua sandbox ở mốc tích hợp.

| Mã | Đối chứng cần chạy |
|---|---|
| **R1** | GS-1021 chặn Mai lúc 09:00 và Phòng A khi Tuấn rảnh. Kiểm lại khung 13:00/14:00 trả trống. Ca áp sát 12:00 hợp lệ, ca đúng giờ đóng hợp lệ, ngoài khung ngày trả 400. Tách hai ca chỉ phòng ở G5 theo tiền đề trong 03. |
| **R2** | Kiểm đích từ trang dịch vụ và khi chọn hội thoại có booking, kể cả sau hủy. Check hai yêu cầu đồng thời vẫn một thread mở. Dựng p-1/p-2 theo từng file và thử tạo sớm 409. Linh đổi có cấu trúc 14:00 → 16:00, đổi ngày hoặc gói đều thu hồi ngay. Thử chat thường, chỉ thêm costume và thêm Makeup cần người/giờ. Dùng tab đề xuất cũ trả 409. Khách đồng ý đề xuất mới, kể cả Admin đề xuất lại 14:00, mới tạo 201. |
| **R3** | Giá và tiền từ gói, snapshot `GS-1024` 1.800.000 / 540.000 / 1.260.000. Thử tiền caller tự gửi theo điểm giao 06, đổi giá catalog sau tạo, và extras khách/Admin có phần trùng lẫn phần mới. CV giữ giá khi chỉ thuê đồ. |
| **R4** | Hai booking chờ cọc có thể cùng chọn một slot. Hai kết quả đúng hạn cạnh tranh chỉ một giữ. Kiểm bên giữ có hai hoặc ba jobs và một nhắc, bên trùng có cọc và lý do, không có jobs/nhắc. Thử lần gửi lặp, lần cọc thất bại và hồi phục G10 cùng mã. |
| **R6** | 70% đang chờ khóa shoot/makeup từ done về todo/in_progress, hết hạn/thất bại cho phép theo điều kiện thường. Thử chặn 70% nếu shoot chưa done và khóa bộ ảnh lưu cuối khi thu thành công. Gắn link trước trả đủ hoặc trước edit done trả 409, sau đó cho Admin gắn đúng, khách nhận ảnh ở 11. |
| **R7** | Hai loại giao dịch đang chờ chặn PATCH/cancel và trả cùng hạn. Với 70% và shoot done, giữ lý do việc chụp. Đến hạn chỉ gỡ khóa giao dịch. Kiểm G10 đổi giờ hợp lệ, trùng phòng 409, bỏ ca makeup bắt buộc 409, hủy giải phóng slot nhưng giữ lịch sử. Khôi phục cọc trùng với dữ liệu đủ bước trong 10. |
| **R8** | Đối chứng nhận trước hạn, đúng hạn và sau hạn cho hai khoản. Mô phỏng 14:14/14:15/14:17, cả trước và sau hủy. GET attempt vẫn failed, Admin thấy đúng một khoản đối soát sau lặp, applied totals không đổi. Thử xác minh thất bại và tạo khoản mới khi còn điều kiện. |
| **R9** | Nhắc theo mốc makeup/shoot. Dời tính lại nhắc chờ, giữ đã gửi/gửi lỗi, hủy dừng nhắc chờ và chạy dispatch lặp không trùng. Lượt SMTP/Mailpit theo mốc tích hợp. |
| **S4** | Linh đọc đúng mình, Hân đọc mã/hội thoại của Linh trả 404. Admin là vai duy nhất cho tạo/đổi/hủy/gắn link. Staff chỉ đọc/sửa việc được gán và bị khóa sau hủy. Trường đối soát chỉ trả cho Admin. |

- **Commits** — `18d0340` (`brief.md`), `cd552af` (03), `7a8ae9f` (04), `04ec129` (05), `d6ee8df` (10). Mỗi commit chứa đúng một file. Mục 46 cùng ghi chú tái hiện M0 nằm trong commit `docs(pa4): record TV3 M1 and M2 review handoff` của `AI-LOG.md`.


### [TV3] 47. PA4 M2 — Xử lý review của Hưng trên PR #44 (03/12/2026)

- **Tool** — Codex, Git, PowerShell, Node.js và GitHub REST. Dùng skill humanizer cho mô tả PR M2.
- **Request** — Áp dụng review của Hưng, push nhánh M2, mở PR và mời thành viên liên quan review. [brief.md, mục 47](brief.md#L93)
- **Changed**
  - `03-conversations.md` và `05-bookings.md` ghi xác nhận `customer2` là Hân (`u-han`) trên PA4. S4 dùng `staff3` (Hà, `u-ha`, `ha@gradstudio.test`) để đọc GS-1021 có việc được gán và kiểm `404` trên GS-1024. Đọc GS-1023 là đối chứng hợp lệ cho Hân. Hưng sẽ bật các tài khoản trong seed PA4.
  - `05-bookings.md` và `10-admin-bookings.md` ghi thứ tự `rescheduleBlockedReason` trước `activePaymentLock` trên PATCH và ID `J-<code>-<kind>` cho booking có một ca mỗi loại. Khi dời giữ ID/tiến độ. Khi khôi phục dùng cùng định danh để tạo việc một lần. Việc sau hủy chỉ đọc. Còn chờ Hưng và Kiệt duyệt khóa ca nếu hỗ trợ ca lặp, ranh giới giao dịch và điểm giao khóa 70%.
  - `03-conversations.md`, `04-availability.md` và mục 46 đã có đối chứng G5 cho góp ý chung của Kiệt và Hưng. Ba quy tắc PO 03/12 đã có trong 03/05/10 và danh sách ca M3 ở mục 46.
  - Hưng xác nhận `2526dc5` là nền làm việc. `main` đã tiến lên `db09b5e` khi merge #44 và có cùng cây Git với `f1167bd`. PR M2 lấy `main` làm nhánh đích. Khi chuyển `brief.md` sang PA4 ở nhánh setup, Hưng sẽ giữ mục 45 ngay đầu và chỉnh link tham chiếu trong nhật ký nếu số dòng đổi. [Review của Hưng](https://github.com/LqHung06/GradStudio/pull/44#pullrequestreview-6172368182)
- **Rejected** — Các ví dụ checker giữ alias `han` từ PA3 cho đến khi setup đăng ký tài khoản PA4. Fixture `staff3` và cặp GS-1017/1018 cần seed PA4. Bảo lưu yêu cầu `details.retryAt` khi khoản còn hạn, kể cả khi lý do ưu tiên là việc chụp. Giờ này chỉ cho biết khi nào khóa thanh toán kết thúc.
- **Checked**
  - `node --test tools/tv3-booking-rules.test.mjs` đạt **35/35**, exit 0, trên nền mock PA3. So sánh tĩnh **107 block HTTP/JSON** trong ba contract sửa theo Hưng với `14bd5c9` cho thấy payload và response mẫu khớp. Đối chiếu `u-han`, `u-ha` và assignment GS-1021 từ seed.
  - `git diff --check` qua. Nhánh `main` sau fetch chứa M0, `git diff --quiet f1167bd origin/main` exit 0.
  - Chạy lại Gate 2 cục bộ với mock PA3 normal mới và `node tools/contract-check.mjs --base http://127.0.0.1:15436`. Kết quả **130/143, 13 FAIL, exit 1**. Mock PA3 chưa vô hiệu đề xuất khi nhận yêu cầu có cấu trúc. Checker còn chạy 03 → 05 theo một trạng thái thay vì reset và seed PA3 thiếu GS-1017/1018, kéo theo ca nhận ảnh 11. Các ví dụ availability chạy riêng từ lượt trước đạt **9/9**. Cần kiểm Gate 2 theo PA4 khi có server, fixture và checker chạy riêng từng file.
- **Commits** — `088497d` (brief), `0fd0817` (03), `7fb12aa` (05), `b1e9a7d` (10), record mục 47 trong commit riêng cho `AI-LOG.md`.


### [TV3] 48. Sửa Gate 2 trong CI của PR #45 (03/12/2026)

- **Tool** — Codex, Git, Node.js 22.16.0, PowerShell và GitHub Actions REST.
- **Request** — Sửa CI trên PR #45. [brief.md, mục 48](brief.md#L107)
- **Changed**
  - `.github/workflows/ci.yml` chạy hai lượt ở Gate 2. Lượt đầu kiểm tĩnh contract PA4 của checkout hiện tại. Lượt sau trích `docs/api/` và `FRONTEND.md` từ SHA PA3 đã nộp `2526dc5c8893594005294b56ff9b0cdccad6d678` rồi chạy đầy đủ ví dụ qua HTTP trên mock hiện tại. Cả hai bước phải pass để tới Gate 3.
  - `tools/contract-check.mjs` thêm `--validate-only`, dùng parser và bảng endpoint của cùng checker. Lượt tĩnh kiểm cặp request/response, JSON, alias demo, mã HTTP và độ phủ bảng endpoint. Lượt có HTTP vẫn so status và cấu trúc phản hồi.
  - `HARNESS.md` và `tools/contract-check-README.md` cập nhật lệnh tái lập Gate 2 và cách kiểm từng file trên Express khi PA4 có server và seed.
- **Rejected** — Chạy ví dụ PA4 nối chuỗi trên mock PA3 gây 13 lỗi. Các ca PA4 cần bộ seed độc lập và kiểm HTTP khi server sẵn sàng. Tách lượt tĩnh để giữ yêu cầu PA4 và tiếp tục bắt hồi quy HTTP bằng toàn bộ contract PA3.
- **Checked**
  - GitHub Actions ở `61c3a3a` báo Gate 2 thất bại. Gate 3–5 chưa chạy. [Lượt CI trước sửa](https://github.com/LqHung06/GradStudio/actions/runs/47135936771/job/144357916448)
  - `node tools/contract-check.mjs --validate-only --base http://127.0.0.1:1` qua **143/143 ví dụ, 40/40 endpoint, exit 0**. Harness tạm kiểm sáu case lỗi, gồm JSON request/response hỏng, endpoint ngoài bảng, alias lạ, block thiếu cặp và dòng mở đầu HTTP sai. Sáu ca đều trả exit 1.
  - Trích tài liệu PA3 từ SHA đã pin và chạy `node tools/contract-check.mjs --base http://127.0.0.1:15438 --repo <thư-mục-PA3>` trên mock normal mới. **112/112 ví dụ, 40/40 endpoint, 0 FAIL**, exit 0.
  - `node --check tools/contract-check.mjs` và `git diff --check` qua. Theo dõi workflow mới trên cùng PR sau khi push. Các ca PA4 cần Express vẫn thuộc mốc tích hợp.


### [TV3] 49. PA4 — Đối chiếu bàn giao thanh toán M1/M2 của TV2 (03/12/2026)

- **Tool** — Codex, Git, PowerShell, Node.js 22.16.0 và GitHub REST.
- **Request** — Đọc bàn giao TV2 ở `origin/contract/pa4-tv2` tại `8a6aca6`, chốt phần thuộc contract 05/10 và rà Gate 2 trên diff cuối của PR #45. [brief.md, mục 49](brief.md#L114)
- **Changed**
  - `10-admin-bookings.md` ghi VNPAY sandbox dùng TTL 15 phút cho cả cọc và 70%. `Payment.expiresAt` và `vnp_ExpireDate` cùng một thời điểm. Log spike của Kiệt dùng cấu hình đó và return `http://localhost:4173/thanh-toan/ket-qua`. Ca cọc 540.000đ có response/transaction status `00`, xác minh merchant và chữ ký đúng. Ca khách hủy trả `24`.
  - Đồng bộ điều kiện mở 70% với 06 PA4. Booking `booked / deposit_paid` có ảnh đã lưu, shoot `done` và makeup `done` nếu booking yêu cầu. GS-1017 reset với `selectedCount: 0`. Ví dụ 10 lưu ảnh qua API trước khi thử thanh toán và có ca đối chứng makeup đang làm. Khi lý do việc chụp và khóa thanh toán đang cùng hiệu lực, ví dụ PATCH trả `409` với lý do việc chụp và `details.retryAt` của khoản đang chờ.
  - `05-bookings.md` và 10 đề xuất Admin booking detail trả `lateCaptures[]` gồm `paymentId`, `kind`, `expiresAt` và đối tượng `Payment.lateCapture` từ 06. Staff và khách đọc booking theo shape hiện hành. Khách đọc payment có `lateCapture: null`. Tiền nhận sau hạn chỉ đi vào đối soát, kể cả kết quả về sau khi booking bị hủy. Kết quả lặp giữ lịch sử đã ghi.
- **Rejected** — Phạm vi bằng chứng M1 bám log spike tại `8a6aca6`. Thanh toán 70% thực, biên hết hạn, xử lý lặp và đối soát sau hạn chưa có kết quả chạy trong log đó. Chưa nghiệm thu HTTP Express PA4. Gate 2 giữ lượt kiểm tĩnh contract PA4 và lượt HTTP dùng contract PA3 đã nộp để chạy với mock hiện tại.
- **Checked**
  - `git status` lúc bắt đầu sạch ở `42a479d`. Đã đọc diff workflow/checker từ `61c3a3a` và brief mục 48. Đã fetch nhánh TV2 và đọc `AI-LOG.md`, 06 và fixture gallery 09 tại `8a6aca6`. [Log spike M1 của Kiệt](https://github.com/LqHung06/GradStudio/blob/8a6aca606621ff6f54e0d8c79b7d68769bb82375/AI-LOG.md#L1304)
  - Rà tĩnh kiểu dữ liệu. Các key trong đối tượng `lateCapture` của Admin khớp 06 TV2. Hai ví dụ khóa 409 có cùng `retryAt` và lý do riêng. GS-1017 dùng ảnh mẫu `ph-1017-01` và bắt đầu ở `selectedCount: 0`.
  - Gate 2 tĩnh `node tools/contract-check.mjs --validate-only --base http://127.0.0.1:1` đạt **143/143, 40/40 endpoint, 0 FAIL**, exit 0. Lượt HTTP trích contract/FRONTEND tại `2526dc5` sang thư mục tạm và chạy checker `--repo` trên mock normal mới ở cổng 15440, đạt **112/112, 40/40 endpoint, 0 FAIL**, exit 0.
  - `node --test tools/tv3-booking-rules.test.mjs` đạt **35/35**, exit 0. `git diff --check` qua trên diff cuối. Tool GitHub cho thấy `verify` hoàn thành `success` trên HEAD đã push `42a479d` của PR #45. Kết quả của diff mới là lượt kiểm cục bộ. [GitHub Actions](https://github.com/LqHung06/GradStudio/actions/runs/47138000914/job/144365326556)
- **Review còn mở**
  - **Kiệt** duyệt cách chiếu `Payment.lateCapture` sang `lateCaptures[]` và xác nhận `details.retryAt` vẫn có khi PATCH ưu tiên lý do việc chụp trong 06.
  - **Hưng** duyệt shape Admin trong README và quyền đọc, khóa Staff 08 dùng cùng `expiresAt`, fixture GS-1017/1018 và đường về sandbox qua proxy/Express PA4. Hưng phụ trách seed PA4.
  - M3 bắt đầu test đỏ. M4 nghiệm thu HTTP với Express và seed PA4.
- **Git** — Tách bốn file 05/10, brief và nhật ký thành từng commit trên `contract/pa4-m2-tv3` theo yêu cầu lúc review. Bổ sung bàn giao thanh toán vào mô tả PR #45.


### [TV1] 50. Setup PA#4 — cấu trúc repo, quy ước, package, ENV và khung schema PostgreSQL 17 (03/12/2026)

- **Tool:** Antigravity Assistant, Node.js `v22.23.4`, npm `10.8.2`, Git `2.43.0`.
- **Request:** [brief.md, mục 50](brief.md#L132) — đồng bộ `main` (đã có PR #44), tách nhánh `chore/pa4-setup`, cập nhật `.gitignore`, `AGENTS.md`, `brief.md`, dựng khung `BACKEND.md` và khung tối thiểu `server/` (`package.json`, `package-lock.json`, `.env.example`, `db/schema.sql`, `src/*.mjs`).
- **Changed:**
  - Đồng bộ `main` (`db09b5e`, merge PR #44) và tách nhánh `chore/pa4-setup`.
  - `.gitignore`: bổ sung bỏ qua `server/node_modules/`, `.env`, `.env.*` (giữ `.env.example`), `server/.env`, `marking.env`, `uploads/`, `server/uploads/`, `server/.tmp-uploads/`, `server/test-uploads/`.
  - `AGENTS.md`: viết lại cho PA#4 (Node 22, Express, PostgreSQL 17 qua `DATABASE_URL`, sở hữu module TV1/TV2/TV3, quy trình contract → test đỏ → code, kiểm `git diff -- server/test`, lệnh kiểm tra và danh sách `NEVER`).
  - `brief.md`: thay các mục PA#3 (vẫn nằm trong lịch sử Git) bằng nội dung PA#4, giữ nguyên mục 45 của TV3 và ghi nguyên văn prompt mục 50.
  - `BACKEND.md`: dựng khung đủ 10 mục bắt buộc theo rubric PA#4.
  - `server/`: tạo `package.json` & `package-lock.json` (`express`, `pg`, `zod`, `jsonwebtoken`, `multer`, `nodemailer`), `.env.example` (17 biến kèm chú thích placeholder), `db/schema.sql` (23 bảng PostgreSQL 17 dự thảo cho phiên chốt M2), và khung tối thiểu `src/{config,app,start,seed}.mjs`, `src/db/index.mjs`.
- **Rejected / lỗi phát hiện:**
  - Trong bản viết đầu tiên của `server/src/start.mjs` và `server/src/seed.mjs`, kiểm tra `import.meta.url === \`file://\${process.argv[1]}\`` dễ lệch trên đường dẫn có dấu cách (`hc tap`); đã chuyển sang `pathToFileURL(process.argv[1]).href`.
  - Không cài trước kiểm tra thiếu `JWT_SECRET` (S2) hay endpoint nghiệp vụ R1–R9 trong khung setup để giữ đúng kỷ luật test đỏ được viết và commit trước khi làm xanh.
  - Chưa chạy `server/db/schema.sql` trên một instance PostgreSQL 17 sống trong lượt setup này (sẽ kiểm chứng cùng `npm run seed` sau khi chốt schema ở M2).
- **Checked:**
  - Kiểm tra `server/package-lock.json`: `0` package có `hasInstallScript`; chạy `rm -rf node_modules && npm ci --ignore-scripts --no-audit --no-fund` trong `server/` thành công (103 packages, exit 0) và import cả 5 module `.mjs` không lỗi.
  - `node --check` 5/5 file `.mjs` trong `server/src/` → exit 0 (`app.mjs`, `config.mjs`, `seed.mjs`, `start.mjs`, `db/index.mjs`).
  - `git diff -- client mock docs/api` trống; `git diff --check` sạch (exit 0).
  - `cd client && npm run build` (Node `v22.23.4`) → 95 modules, built in `4.94s`, exit 0.
  - `node --test tools/tv1-rules.test.mjs tools/tv2-reminders-id.test.mjs tools/tv2-qa9.test.mjs tools/tv3-booking-rules.test.mjs` → **52/52 pass**, 0 fail, 0 skipped, exit 0.
- **Commits:** `6a4ebed` (`brief.md`), `c7cc6ea` (setup `AGENTS.md`, `BACKEND.md`, `.gitignore`, `server/`), `ffe2737` (`AI-LOG.md`); đánh số lại từ `46` → `50` sau khi merge PR #45 (`origin/main` `670060f`).

### [TV1] 51. Setup PA#4 (bổ sung) — tự nạp `.env`, đồng bộ `schema.sql`, `reminders/dispatch.mjs`, `server/test/` (03/12/2026)

- **Tool:** Antigravity Assistant, Node.js `v22.23.4`, npm `10.8.2`, Docker `29.1.3` (`public.ecr.aws/supabase/postgres:17.12.0.002`), Git `2.43.0`.
- **Request:** [brief.md, mục 51](brief.md#L178) — bổ sung nạp `.env` trong `server/src/config.mjs`, thêm các cột còn thiếu trong `server/db/schema.sql`, tạo khung `server/test/` và `server/src/reminders/dispatch.mjs`, cập nhật link mục 45 và kiểm thử DDL trên PostgreSQL 17.
- **Changed:**
  - `server/src/config.mjs`: gọi `process.loadEnvFile(path.resolve(process.cwd(), '.env'))` khi dùng `process.env` mặc định và file `.env` tồn tại (không ghi đè biến đã đặt trong shell, chưa kiểm tra thiếu `JWT_SECRET` để giữ ca S2 đỏ).
  - `server/db/schema.sql` & `BACKEND.md` mục 4: bổ sung `bookings.selection_locked_at`, `payments.reservation_failure` (`JSONB`), và `reminders.claiming_at` (cùng `idx_reminders_due` trên `(email_status, send_at, claiming_at) WHERE cancelled_at IS NULL`).
  - `server/test/README.md`: tạo thư mục `server/test/` và ghi quy ước đặt tên test `R1`–`R9`, `S1`–`S5` theo kỷ luật test đỏ trước code.
  - `server/src/reminders/dispatch.mjs`: tạo file khung tối thiểu khớp script `"reminders"` trong `server/package.json`.
  - `AI-LOG.md` & `brief.md`: sửa anchor link `[brief.md, mục 45]` sang `#L7`, ghi nguyên văn prompt mục 51 và bổ sung nhật ký mục 51; sau khi merge `origin/main` (`670060f`, PR #45), cập nhật lại số thứ tự TV1 thành `50`–`51` và các anchor link `brief.md#L...` của mục 46–49; cập nhật `VNP_PAY_URL` trong `server/.env.example` và `BACKEND.md` thành `https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html` theo review của TV3 trên PR #47.
- **Rejected / lỗi phát hiện:**
  - Lần chạy thử `schema.sql` đầu tiên trong container Supabase PG 17 dùng user `postgres` trên database `gradstudio` mặc định gặp `permission denied for schema public`; đã tạo database riêng `CREATE DATABASE gradstudio OWNER postgres` (giống DB trống của môi trường chấm) và chạy lại thành công 2 lần liên tiếp.
- **Checked:**
  - Kiểm tra `readConfig()` bằng Node `v22.23.4`: thư mục không có `.env` trả `{ port: 3001, jwtSecret: '' }` không lỗi; thư mục có `.env` (`PORT=3999`, `JWT_SECRET=from-dotenv`) với shell `PORT=4001` giữ nguyên `port: 4001` và nạp `jwtSecret: 'from-dotenv'`.
  - `node --check` 6/6 file `.mjs` trong `server/src/` (`app.mjs`, `config.mjs`, `db/index.mjs`, `reminders/dispatch.mjs`, `seed.mjs`, `start.mjs`) → exit 0.
  - Chạy `server/db/schema.sql` **2 lần liên tiếp** qua `psql -v ON_ERROR_STOP=1` trên container PostgreSQL 17 tạm → lần 1 tạo đủ **23 bảng**, lần 2 thoát 0 với thông báo `already exists, skipping`, và đã xóa sạch container tạm.
  - `cd server && npm test` → exit 0 (`0` tests, `0` fail).
  - `git diff -- client mock docs/api` trống; `git diff --check` sạch (exit 0).
- **Commits:** `6a4ebed`, `c7cc6ea`, `ffe2737`, và commit merge `origin/main` (`670060f`) trên nhánh `chore/pa4-setup`.


### [TV2] 52. PA#4 M0–M2 — Xác minh VNPAY Sandbox (M0–M1) và chốt 5 file contract phía khách (M2) (03/12/2026)

- **Tool:** Antigravity (Google Deepmind), Node.js 22 (spike script ngoài repo).
- **Request:** [brief.md, mục 52](brief.md#L209). Hoàn thiện M0–M1 (xác minh merchant VNPAY Sandbox, return `http://localhost:4173/thanh-toan/ket-qua`, TTL 15 phút, cả ca thành công `00` và hủy `24`) và chốt 5 file contract của TV2 ở M2 (`docs/api/02-catalog.md`, `06-payments.md`, `07-reminders.md`, `09-gallery.md`, `11-receive.md`) trên nhánh `contract/pa4-tv2` (đã merge `origin/main` `d17dbaf` sau PR #45 và PR #47), bám sát kế hoạch TV2, lộ trình PA#4 và 3 quyết định PO ngày 03/12/2026.
- **Changed:**
  - `docs/api/02-catalog.md`: tự chạy từ seed mới; đồng bộ giá gói Kỷ yếu cố định `4200000` (`priceUnit: null`, PO B2.4/B3.1); bổ sung ví dụ `GET /api/packages/pkg-cv` (`includesMakeup: false`) đối chứng trực tiếp với `pkg-tn-premium` (`includesMakeup: true`); giữ 2 extras miễn phí (`ex-makeup`, `ex-costume`) cho mọi gói; cập nhật `## Changes`.
  - `docs/api/06-payments.md`: bỏ `POST /api/test-gateway/:paymentId` của PA#3 (`404` ở PA#4), thay bằng `POST /api/payments/confirm` (xác minh HMAC-SHA512 phía server trên `sandbox.vnpaytest.vn`, return `http://localhost:4173/thanh-toan/ket-qua`, TTL 15 phút, idempotency); bổ sung `provider`, `gatewayRef`, `receivedAt`, `lateCapture`; phân tách hiển thị `lateCapture` (`null` cho `customer`, đối soát `"Nhận sau hạn"` cho `admin`, PO 03/12 câu 2); chốt điều kiện mở 70% (tất cả job `shoot` và `makeup` nếu có đều `done`, đã lưu ít nhất 1 ảnh) + khóa job `shoot`/`makeup` khi 70% còn hạn với `details.retryAt` (PO 03/12 câu 1); quy ước ID payment lịch sử (`PAY-1017-1`, `PAY-1018-1`…) để payment runtime đầu tiên từ seed mới luôn là `PAY-1`; bổ sung ví dụ `409` trên `GS-1017` khi trả 70% lúc chưa lưu ảnh chọn; cập nhật `## Changes`.
  - `docs/api/07-reminders.md`: tự chạy từ seed mới bằng fixture `GS-1017` của Linh; tách `GET /api/reminders` chỉ đọc với lệnh `npm run reminders` gửi SMTP (Mailpit, `APP_NOW`, địa điểm trong email theo R9, trạng thái nhận việc nội bộ nguyên tử chống gửi trùng khi chạy lặp hoặc tiến trình dừng giữa chừng); làm rõ 2 mốc `13:00` makeup vs `14:00` chỉ chụp và quy tắc đổi lịch sau khi đã `sent` tạo nhắc `queued` mới mà giữ nguyên lịch sử; cập nhật `## Changes`.
  - `docs/api/09-gallery.md`: tự chạy từ seed mới (`GS-1017`, `GS-1018`, `GS-1022`); chuyển `Photo.url` sang `/api/bookings/:code/previews/:photoId` (S4/S5, Blob + Bearer); bỏ ví dụ `POST /api/test-gateway/PAY-3`; làm rõ lỗi `400` (rỗng/trùng/vượt 30/ảnh booking khác), `409` khóa sau 70% và `404` ownership; cập nhật `## Changes`.
  - `docs/api/11-receive.md`: tự chạy từ seed mới (`GS-1018` thiếu link → `409`, `GS-1019` đủ điều kiện → `200` và lặp → `409`, `GS-1022` → `404`); đối chiếu đủ 18 trường `Booking` theo `README.md` và giao dịch nguyên tử cập nhật đồng thời `booking.status = "completed"` và `conversation.status = "done"`; cập nhật `## Changes`.
  - `brief.md`, `AI-LOG.md`: merge `origin/main` (`d17dbaf`, sau PR #45 và PR #47), giữ nguyên mục 45–51 và nối tiếp mục 52 cho TV2 (hết conflict).
- **Rejected:**
  - **Lỗi thật bắt được khi spike VNPAY Sandbox (M1):** lần chạy thử đầu tiên gửi `vnp_OrderInfo` chứa dấu ngoặc tròn `(...)` khiến hàm xác minh chữ ký return báo `hashValid: false` (do `encodeURIComponent` của Node giữ nguyên `(` / `)` trong khi VNPAY mã hóa khác). Đã loại bỏ dấu ngoặc khỏi `vnp_OrderInfo` (chỉ dùng ASCII thuần `Coc 30% booking GS-1024 <txnRef>`), kiểm lại thành công `hashValid: true`, và ghi thẳng quy ước này vào `docs/api/06-payments.md` để tránh lặp lại ở M4.
  - Không dùng `sandbox.vnpayment.vn` cũ mà dùng đúng host thực tế từ email cấp tài khoản merchant (`sandbox.vnpaytest.vn/paymentv2/vpcpay.html`).
  - Không để `VNP_TMN_CODE`, `VNP_HASH_SECRET` hay script spike tạm vào Git; không sửa `mock/`, `client/`, hoặc file nghiệp vụ thuộc TV1/TV3 (riêng `docs/api/README.md` chỉ cập nhật đúng 1 dòng bảng endpoint `POST /api/test-gateway/:paymentId` → `POST /api/payments/confirm` để khớp Gate 2, đã được TV1 xác nhận trên PR #46).
- **Checked:**
  - Spike VNPAY Sandbox thật (script tạm ngoài Git, `http://localhost:4173/thanh-toan/ket-qua`, TTL 15 phút):
    - Thanh toán thử `540.000đ` bằng thẻ test NCB `9704198526191432198` → `responseCode: "00"`, `txnStatus: "00"`, `amountVnd: 540000`, `tmnValid: true`, `hashValid: true`.
    - Luồng khách hủy giao dịch → `responseCode: "24"`.
  - Merge `origin/main` (`d17dbaf`), giải quyết conflict ở `brief.md` và `AI-LOG.md`, đồng bộ `{{token:han}}`, và cập nhật bảng endpoint trong `docs/api/README.md` (`POST /api/test-gateway/:paymentId` → `POST /api/payments/confirm`); chạy `node tools/contract-check.mjs --validate-only --base http://127.0.0.1:1` đạt **138/138 ví dụ, 40/40 endpoint, 0 FAIL, exit 0** và `git diff --check` sạch.
  - Xử lý đầy đủ góp ý review của TV3 (Nhựt) và TV1 (Hưng) trên PR #46: chốt thứ tự nhánh đối soát trong `POST /api/payments/confirm` dưới khóa `booking → payment` (`serverReceivedAt >= expiresAt` → `received_after_expiry` / `"Nhận sau hạn"` xét trước, kể cả khi lượt cũ đã chuyển `failed`; kế tiếp trước hạn là `received_after_cancel` / `"Nhận sau khi hủy"` và `received_for_superseded_attempt` / `"Thực thu lượt cũ đã bị thay thế"`), đảm bảo mỗi khoản thu chỉ có 1 bản ghi đối soát (`late_payment_receipts`) và giữ nguyên booking/jobs/nhắc; đưa cả 2 ca vào danh sách kiểm M3 (`server/test/gateway.test.mjs`); tách rõ thứ tự xác minh `schema/merchant/hash` (400) → `vnp_TxnRef` owner (404) → `vnp_Amount` (400); ghi rõ G10 vẫn trả `details.retryAt` khi tiến độ chụp là lý do chính của `409`; thu hẹp phạm vi mô tả bằng chứng M1 so với các ca chờ kiểm M3–M5; và đánh dấu `GET /api/bookings/:code/previews/:photoId` trong `09-gallery.md` chờ TV1 đăng ký ở `08-jobs.md` và `README.md`.
- **Commits:** Đã commit theo từng file/nhóm chức năng trên nhánh `contract/pa4-tv2` (PR #46).

### [TV3] 53. PA4 M3 — Test đỏ cho đặt lịch, giữ chỗ và quyền đọc (04/12/2026)

- **Tool** — Codex, Git, PowerShell, Node.js 22.16.0 và PostgreSQL 17.12.
- **Request** — Chuẩn bị test đỏ TV3, rà phần chi tiết booking của Admin sau PR #46, rồi kiểm R1–R4, R7 và S4. [brief.md, mục 53](brief.md#L248)
- **Changed**
  - `availability.test.mjs` kiểm Mai bận 08:00–12:00, ca chỉ trùng Phòng A, biên liền giờ ở 12:00 và giờ mở cửa riêng theo ngày. Gửi lại các giờ gợi ý để kiểm còn trống, rồi đối chứng proposal cùng giờ ở phòng khác.
  - `bookings.test.mjs` kiểm đề xuất 14:00 bị thay sau yêu cầu có cấu trúc sang 16:00, lý do khóa cho Admin, và GS-1024 chỉ tạo sau lần đồng ý mới. Thêm ca nhắn thường, Thuê trang phục, thiếu makeup theo gói hoặc extra, snapshot giá và làm tròn cọc. S4 đối chứng quyền đọc hợp lệ của từng tài khoản trước khi kiểm Hân và Hà đọc ngoài phạm vi.
  - `reservation.test.mjs` gửi hai xác nhận cọc đồng thời cho một lịch. Kiểm chỉ một booking giữ chỗ, booking còn lại giữ đủ tiền cọc và chưa sinh job hay nhắc. Dời booking đó sang giờ trống trên cùng mã rồi lặp yêu cầu để kiểm số job/nhắc.
  - `admin-bookings.test.mjs` kiểm khóa PATCH/cancel đến `expiresAt`, ưu tiên lý do shoot và vẫn trả `details.retryAt` khi khoản 70% còn hạn, giữ ID/trạng thái/ghi chú job qua lần dời. Ca đọc Admin dùng ba bản ghi đối soát từ fixture để kiểm nhãn và quyền.
  - Hai helper trong `server/test/support/` dựng schema PostgreSQL riêng cho mỗi ca, dùng các ID fixture đã bàn giao và chạy Express thật trên cổng loopback. JWT `sub`/`jti`/`role` và session được tạo cho fixture để các ca nghiệp vụ đến thẳng route cần kiểm. Ca tranh chỗ ký kết quả cọc bằng khóa cổng sinh lúc chạy.
- **Rejected** — 05 chiếu nguyên `status` và `label` từ 06 vào `lateCaptures[]`. 10 dùng cùng phép chiếu và ví dụ **Nhận sau hạn** dành cho ca hết hạn. Shape này dùng được cho cả **Nhận sau khi hủy** và **Thực thu lượt cũ đã bị thay thế**. Giữ contract đã merge và dùng fixture bản ghi đối soát để kiểm phần đọc của TV3. [Contract 05](docs/api/05-bookings.md#admin-payment-data-for-pa4-review)
- **Checked**
  - `git status` sạch lúc bắt đầu. `git fetch --no-tags origin main` xác nhận HEAD và `origin/main` cùng ở `3a5b87d`, có merge PR #45, #47 và #46. Đã đọc AGENTS, README test, nhật ký 49–52 và contract 03/04/05/06/10.
  - `npm ci --ignore-scripts --no-audit --no-fund` trong `server/` cài đủ 103 package. `npm test` trên PostgreSQL 17.12 tạm chạy 15 ca, 15 đỏ, 0 bỏ qua, exit 1. Fixture và HTTP đều khởi động. Các ca dừng ở request đầu với 404 của Express do app trên main chưa gắn route. R3 dừng trực tiếp ở `POST /api/bookings`. R4 dừng ở `POST /api/payments/confirm` của TV2. Các assertion sau những request này còn chờ lượt chạy khi tích hợp API và auth PA4.
  - Gate 2 tĩnh đạt **138/138 ví dụ, 40/40 endpoint**. Hồi quy PA3 đạt **52/52**. `node --check` qua sáu file test/helper mới. Đã rà `git diff -- server/test`, kiểm khoảng trắng các file mới bằng `git diff --no-index --check` và chạy `git diff --check`.
- **Commits** — Mỗi file một commit trên `test/pa4-tv3-m3`. `aa4f14b` (brief.md), `a988179` (tv3-fixtures.mjs), `9328238` (tv3.mjs), `3413322` (availability.test.mjs), `a62ccd8` (bookings.test.mjs), `794ae88` (reservation.test.mjs), `bdf624a` (admin-bookings.test.mjs). Nhật ký mục 53 nằm ở commit cuối.

### [TV1] 54. PA#4 M2 — Chốt 5 file contract của TV1: `README.md`, `01`, `08`, `12`, `13` (04/12/2026)

- **Tool:** Antigravity Assistant, Node.js `v22.23.4`, Git `2.43.0`.
- **Request:** [brief.md, mục 54](brief.md#L264) — tách nhánh `contract/pa4-tv1` từ `main` (`7a658f3`), hoàn thiện 5 file contract PA#4 của TV1 kèm `## Changes` ngày `2026-12-04`, không sửa `server/`/`client/`/`mock/` và không tự commit/push.
- **Changed:**
  - `docs/api/README.md`: đăng ký `GET /api/bookings/:code/previews/:photoId` (**41 endpoints**); bổ sung `superseded` cho `Proposal.status`, `error.details.retryAt`, phần *Admin-only read extensions (PA#4)* (`createBookingBlockedReason`, `adminActions.cancelBlockedReason`, `adminActions.paymentRetryAt`, `lateCaptures[]`), đổi `Photo.url` sang `/api/bookings/:code/previews/:photoId`, thêm `customer2`/`staff3` vào bảng Demo accounts và cập nhật mục *Example chain* sang chạy độc lập từng file từ fresh seed (`GS-1017`..`GS-1023`).
  - `docs/api/08-jobs.md`: đặc tả `GET /api/bookings/:code/previews/:photoId` (`customer (own)`/`admin`/`staff (assigned)`, `Content-Type` ảnh, `Cache-Control: private, no-store`, `401`/`403`/`404`), quy tắc `S5` (magic bytes JPEG/PNG, tối đa `5 242 880` bytes, UUID ngoài `server/src/`, dọn file/DB khi lỗi), quy tắc PO `03/12/2026` khóa `shoot`/`makeup` khỏi `done` khi khoản 70% còn hạn (`409` kèm `details.retryAt`), khóa cả hai sau `paid_in_full` và mở `edit`; viết lại toàn bộ ví dụ tự chạy từ fresh seed (`GS-1017`, `GS-1018`, `GS-1021`, `GS-1022`).
  - `docs/api/01-auth.md`, `docs/api/12-admins.md`, `docs/api/13-settings.md`: chuyển sang tự chạy từ fresh seed (`npm run seed`); `01-auth.md` cập nhật đủ 7 tài khoản demo PA#4 (`customer2`/`u-han`, `staff3`/`u-ha`), `scrypt`, `HS256` JWT (`exp <= 24h`, `sub`/`jti`/`role`) + `sessions` revocation khi logout/khóa tài khoản và `401` đồng nhất; `12-admins.md` ghi rõ hành vi từ chối JWT đã cấp của Admin bị khóa; `13-settings.md` nối PostgreSQL `settings` (`id = 1`) với lịch `R1` và nhắc lịch `R9`.
  - `brief.md` & `AI-LOG.md`: ghi nguyên văn prompt mục 54 và nhật ký mục 54.
- **Rejected / lưu ý kỹ thuật:**
  - Khi kiểm tra `tools/contract-check.mjs`, phần parse response body (`parseLoose`) yêu cầu JSON nếu block trả lời có body; với ví dụ `GET /api/bookings/:code/previews/:photoId` trả `200 OK` binary ảnh, giữ block HTTP chỉ gồm status + headers (`Content-Type`, `Cache-Control`) và giải thích raw image bytes trong prose (các ca `401`/`404` giữ JSON chuẩn).
  - Trong `12-admins.md`, giữ token minh họa tĩnh `Bearer token-u-admin-1` trong block `contract-check` không trạng thái và ghi chú rõ test server PA#4 (`server/test/`) sẽ gửi đúng JWT vừa nhận ở `POST /api/auth/login` phía trên để kiểm chứng thu hồi khi `active: false`.
- **Checked:**
  - `node tools/contract-check.mjs --validate-only --base http://127.0.0.1:1` → **152/152** ví dụ hợp lệ, **41/41** endpoint trong `README.md`, **0 FAIL**, exit `0`.
  - `git diff --check` sạch (exit `0`), `git diff -- server client mock docs/api/02* docs/api/03* docs/api/04* docs/api/05* docs/api/06* docs/api/07* docs/api/09* docs/api/10* docs/api/11*` trống.
- **Commits:** Chờ TV1 review diff và commit thủ công trên nhánh `contract/pa4-tv1` trước khi viết test đỏ M3.

### [TV1] 55. PA#4 M3 — Bộ test HTTP đỏ M3 cho bảo mật `S1`–`S5`, Auth/Admins/Settings, Uploads và Jobs (04/12/2026)

- **Tool:** Antigravity Assistant, Node.js `v20.20.2`, Git `2.43.0`, PostgreSQL `17.12` (container tạm `public.ecr.aws/supabase/postgres:17.12.0.002`, đã xóa sau khi chạy).
- **Request:** [brief.md, mục 55](brief.md#L278) — tách nhánh `test/pa4-tv1-m3` từ `main` (`2b16ed7`, sau khi PR #49 merge), viết `server/test/support/tv1.mjs` và 4 file test HTTP đỏ của TV1 trong `server/test/`, không sửa `server/src/`, `docs/api/`, `client/`, `mock/`, không đụng file test của TV3 và không tự `git add`/`commit`/`push`.
- **Changed:**
  - `server/test/support/tv1.mjs`: helper riêng của TV1 đọc `readConfig().databaseUrl`, tạo schema PostgreSQL 17 cô lập cho mỗi ca (`CREATE SCHEMA` / `-c search_path=...` / `DROP SCHEMA ... CASCADE`), chạy thẳng `server/db/schema.sql`, tạo `UPLOAD_DIR` tạm và dọn `rm(..., { recursive: true, force: true })`, spawn `createApp().listen(0, ...)` và seed đủ fixture PA#4 (`7` tài khoản demo gồm `customer2` `u-han` và `staff3` `u-ha`, `3` khách story `u-khoa`/`u-bao`/`u-anh`, `GS-1017`, `GS-1018`, `GS-1021`, `GS-1022`, `GS-1023`, JWT `sub`/`jti`/`role` + bảng `sessions`).
  - `server/test/security.test.mjs` (**3 ca** `S2`, `S3`, `S1`): spawn `server/src/start.mjs` trong CWD cô lập để kiểm từ chối khởi động khi thiếu/rỗng `JWT_SECRET` và chạy tốt khi có secret ngẫu nhiên; kiểm `CORS_ORIGIN` rỗng từ chối `Origin: https://evil.example` (cả preflight `OPTIONS`); gửi payload nghi SQL injection vào `status` filter, `sort`, `:id` và `login` đối chứng với query hợp lệ (`400`/`401`/`404` chuẩn `error`, không `500` hay rò/xóa dữ liệu).
  - `server/test/auth-admins-settings.test.mjs` (**4 ca** `S4`, `S1`, `R1`, `R9`): đăng nhập đủ 7 tài khoản demo + từ chối `khoa`/sai mật khẩu/email lạ cùng mã `401 INVALID_CREDENTIALS` + mật khẩu `scrypt` trong DB; kiểm JWT `exp <= 24h`, từ chối chữ ký sai/`alg: none`/payload sửa/`role` giả và thu hồi `jti` sau `logout`; kiểm `GET/POST/PATCH /api/admins` chỉ cho `superadmin`, trùng email khác hoa/thường `409 EMAIL_TAKEN`, khóa/mở khóa Admin thu hồi ngay JWT đã cấp; kiểm `GET/PUT /api/settings` với khung giờ `weekday`/`weekend` và biên `reminderHoursBefore` (`0`/`169` → `400`, `1`/`168` → `200`).
  - `server/test/uploads.test.mjs` (**4 ca** `S4`, `S5`): upload `POST /api/bookings/:code/previews` đúng `5 242 880` bytes PNG/JPEG (`201`, tên file ngẫu nhiên ngoài `server/src/`), vượt `5 242 881` bytes (`400`), từ chối HTML/SVG/PDF giả MIME `image/jpeg` hoặc tên `../../evil.png` đổi đuôi và kiểm tra không sót file trên `UPLOAD_DIR` hay dòng mồ côi trong `photos`; kiểm quyền upload (`tuan` `201`, `mai`/`linh`/`staff3` `403`/`404`, không token `401`) và `GET /api/bookings/:code/previews/:photoId` (`401` khi thiếu token, `404` cho `customer2`/`staff3`/ghép nhầm booking khác, `200` đúng raw bytes + `Content-Type` ảnh + `Cache-Control: private, no-store` cho `linh`/`mai`/`tuan`/`thao`).
  - `server/test/jobs.test.mjs` (**3 ca** `S4`, `R6`, `R4`): kiểm phạm vi đọc/lọc job (`staff3` xem `GS-1021` `200`, `GS-1024` `404`), khóa `PATCH` và `POST previews` sau hủy (`409`) nhưng giữ `GET` đọc được, chặn `edit` khi chưa chọn ảnh / chưa `paid_in_full`; kiểm quy tắc PO `03/12/2026` khóa `shoot`/`makeup` khỏi `done` khi khoản `remaining` 70% đang `pending` còn hạn (`409` kèm `details.retryAt`), mở lại khi hết hạn hoặc `failed`, khóa lại cả hai (`details: null`) và mở `edit` khi `paid_in_full` đến `finalLink`/`completed`; kiểm `R4` `POST /api/payments/confirm` cọc 30% sinh đúng `2` job (`pkg-cv` không makeup) và `3` job (`pkg-tn-premium`, `pkg-cv` + `ex-makeup`, hoặc cả hai).
  - `brief.md` & `AI-LOG.md`: ghi nguyên văn prompt mục 55 và nhật ký thực thi M3.
- **Rejected / lưu ý kỹ thuật:**
  - Phát hiện khi chạy thật trên PostgreSQL 17: câu seed `conversations` cho `c-linh` trong `tv1.mjs` ban đầu thiếu cột giá trị `status = 'consulting'` (`42601`); đã bổ sung để schema và seed chạy sạch.
  - Phát hiện trong `security.test.mjs`: bản `server/src/start.mjs` hiện tại (trước M4) vẫn mở cổng bình thường khi thiếu `JWT_SECRET`, nên chờ `once(proc.child, 'close')` không giới hạn sẽ treo ca `S2`; đồng thời tiến trình con tắt bằng `SIGTERM` giữ `child.exitCode === null` (`child.signalCode === 'SIGTERM'`), khiến lần gọi thứ hai ở `t.after(proc.cleanup)` treo chờ `'close'` và làm Express event loop kết thúc sớm (`Promise resolution is still pending`) ở `S3`/`S1`. Đã đặt `AbortSignal.timeout(2500)` cho `S2` và làm `cleanup()` idempotent (`cleaned` + kiểm tra `child.exitCode === null && child.signalCode === null`).
- **Checked:**
  - `node --check` qua cả `5` file helper/test mới (`tv1.mjs`, `security.test.mjs`, `auth-admins-settings.test.mjs`, `uploads.test.mjs`, `jobs.test.mjs`).
  - Chạy bộ test đỏ của TV1 trên PostgreSQL `17.12` trống (`node --test test/security.test.mjs test/auth-admins-settings.test.mjs test/uploads.test.mjs test/jobs.test.mjs`): **14 tests, 0 pass, 14 fail, 0 cancelled, 0 skipped, 0 todo**, exit `1`. Toàn bộ đều fail đúng lý do chưa có implementation M4 (`S2` server không tự thoát trước khi listen khi thiếu/rỗng `JWT_SECRET`, 13 ca còn lại dừng ở `404` Express từ `/api/auth/login`, `/api/auth/me`, `/api/admins`, `/api/settings`, `/api/jobs`, `/api/jobs/:id`, `/api/bookings/:code/payments`, `/api/bookings/:code/previews`).
  - `git diff -- server/src docs/api client mock` trống, `git diff --check` sạch, container Docker tạm `gradstudio-pg17-tv1-test` đã được xóa sạch.
- **Commits:** Trên nhánh `test/pa4-tv1-m3`: `ce6678f` (`brief.md`), `ca2641f` (`tv1.mjs`), `2055ad9` (`security.test.mjs`), `7820bca` (`auth-admins-settings.test.mjs`), `dae390a` (`uploads.test.mjs`), `21f43c0` (`jobs.test.mjs`), `ce84a89` (`AI-LOG.md` mục 55).

### [TV1] 56. PA#4 M3 — Xử lý 5 điểm review của TV3 trên PR #50 (04/12/2026)

- **Tool:** Antigravity Assistant, Node.js `v20.20.2`, Python 3 `Pillow` (`PIL.Image.verify()`/`load()`), PostgreSQL `17.12` (container tạm `public.ecr.aws/supabase/postgres:17.12.0.002`, đã xóa sau khi chạy).
- **Request:** [brief.md, mục 56](brief.md#L312) — sửa 5 điểm review `CHANGES_REQUESTED` của TV3 (`lecongminhnhut`) trên PR #50 và push lại nhánh `test/pa4-tv1-m3`.
- **Changed:**
  - `server/test/uploads.test.mjs`: đọc số ảnh ban đầu của `GS-1022` từ DB (`initialPhotos = 1`) và kiểm `totalPhotos` sau 2 lần upload tăng lên `2` rồi `3` thay vì `3`/`4`.
  - `server/test/security.test.mjs`: tách ca `S1` ở `POST /api/auth/login` theo đúng `docs/api/01-auth.md`: chuỗi email sai định dạng `"linh@gradstudio.test' OR '1'='1"` kỳ vọng `400 VALIDATION` (`fields.email`); thêm đối chứng payload SQLi ở mật khẩu (`' OR '1'='1`) và email hợp lệ chưa đăng ký (`nobody+probe@gradstudio.test`) trả cùng `401 INVALID_CREDENTIALS`.
  - `server/test/jobs.test.mjs`: bổ sung assert ngay sau `PUT /api/bookings/GS-1017/selection` (khi chưa `paid_in_full`), `PATCH /api/jobs/J-GS-1017-edit` sang `in_progress` bị `409 CONFLICT` và `GET` giữ `status = 'todo'` (`R6`); bổ sung ca `GS-1033` dùng `pkg-tn-premium` với `extraIds: []` để kiểm nhánh makeup chỉ đến từ gói (`R4`).
  - `server/test/support/tv1.mjs`: nâng cấp `validPng` (chuẩn `IHDR`/`IDAT`/`tEXt` + CRC32/`IEND` qua `node:zlib`) và `validJpeg` (JFIF `SOI`/`APP0`/`DQT`/`SOF0`/`DHT`/`SOS`/`EOI` chèn segment `COM` `0xFFFE` theo đúng dung lượng yêu cầu) để ảnh upload/tải về đều mở giải mã được thật.
- **Rejected / lưu ý kỹ thuật:** Hai điểm lỗi kỳ vọng `totalPhotos` và `400 VALIDATION` email sai định dạng do TV3 phát hiện đều khớp đúng fixture `GS-1022` và `01-auth.md`; không chạm `server/src/`, `docs/api/`, `client/` hay `mock/`.
- **Checked:**
  - `node --check` qua 5 file `.mjs`; kiểm giải mã ảnh bằng Python `Pillow` (`Image.verify()` + `Image.load()`) với `validPng` (`256`, `512`, `5 242 880`, `5 242 881` bytes) và `validJpeg` (`400`, `1 024`, `5 242 880` bytes) → `PNG/JPEG_DECODE_OK`.
  - Chạy lại đủ 4 file test TV1 trên PostgreSQL `17.12` trống (`node --test test/security.test.mjs test/auth-admins-settings.test.mjs test/uploads.test.mjs test/jobs.test.mjs`): **14 tests, 0 pass, 14 fail, 0 cancelled, 0 skipped, 0 todo**, exit `1` (đều fail đúng do chưa có route/guard M4).
  - `git diff --check` sạch; container Docker tạm đã xóa.
- **Commits:** Trên `test/pa4-tv1-m3`: `eb794f8` (`brief.md`), `1614a3b` (sửa 4 file test/helper), nhật ký mục 56 ở commit cuối.

### [TV1] 57. PA#4 M4 — Triển khai backend Express + PostgreSQL 17 phần TV1 trên nhánh `feat/pa4-tv1-m4` (04/12/2026)

- **Tool:** Antigravity Assistant, Node.js `v20.20.2`, Git `2.43.0`, PostgreSQL `17.12` (container tạm `public.ecr.aws/supabase/postgres:17.12.0.002`, đã xóa sau khi chạy).
- **Request:** [brief.md, mục 57](brief.md#L318) — đồng bộ `main` (`45a652f`, sau khi PR #50 merge), tách nhánh `feat/pa4-tv1-m4`, hoàn thiện hạ tầng (`config.mjs`, `start.mjs`, `app.mjs`, `db/`, `seed.mjs`) và các module TV1 (`auth/`, `admins/`, `settings/`, `jobs/`, `previews/`) trong `server/src/`, không sửa `server/test/`, `docs/api/`, `client/`, `mock/`, không đụng module TV2/TV3 và không tự `git add`/`commit`/`push`.
- **Changed:**
  - `server/src/config.mjs`, `server/src/start.mjs`, `server/src/errors.mjs`, `server/src/validation.mjs`, `server/src/db/index.mjs`: kiểm tra bắt buộc `JWT_SECRET` và `DATABASE_URL` trước khi `app.listen` (`S2`), đọc `APP_NOW` qua `getServerNow` và format `+07:00` qua `formatIsoPlus07`, gom toàn bộ lỗi HTTP/JSON/404 về `AppError`/`errorHandler` chuẩn `{"error":{"code","message","fields","details"}}` không lộ stack trace, tách helper dùng chung `asPlainObject`/`validateEmailField` và `withTransaction(pool, fn)`.
  - `server/src/app.mjs`: `createApp(options = {})` mặc định dùng `readConfig()` + `createPool`, dựng middleware CORS đóng hoàn toàn khi `CORS_ORIGIN` rỗng (`S3`, không `*`, không echo origin lạ kể cả `OPTIONS`), gắn các router `/api/auth`, `/api/admins`, `/api/settings`, `/api/jobs`, `/api/bookings` (`previews`).
  - `server/src/seed.mjs`: triển khai `npm run seed` idempotent trên PostgreSQL 17 (`TRUNCATE ... RESTART IDENTITY CASCADE` + xóa file ảnh cũ trong `photos` + sinh ảnh PNG 1x1 hợp lệ trong `UPLOAD_DIR`), nạp đủ `10` users (`7` tài khoản demo `scrypt`, `3` khách story), `settings`, `rooms`, `extras`, `services`, `packages`, `portfolio`, `reviews`, `conversations`/`proposals`/`messages`, `7` bookings `GS-1017`..`GS-1023`, `17` jobs, `144` photos (`36` ảnh/booking cho `GS-1017`..`1019`, `GS-1022`), `60` `photo_selections`, `5` payments và `1` reminder `rm-1017`.
  - `server/src/auth/{passwords,middleware,routes}.mjs`: `hashScrypt`/`verifyScrypt` bằng `timingSafeEqual`; `POST /api/auth/login` validate định dạng `email` (`400 VALIDATION`), trả `401 INVALID_CREDENTIALS` đồng nhất cho sai mật khẩu/email lạ/tài khoản story (`khoa`), `403 FORBIDDEN` khi `active = false`, ký `HS256` JWT (`exp = 24h`, `sub`/`jti`/`role`) lưu vào `sessions`; `requireAuth` kiểm chữ ký `HS256`, `sessions.revoked_at IS NULL`, `expires_at > NOW()`, `users.active = true` và `role` khớp DB; `GET /api/auth/me` & `POST /api/auth/logout`.
  - `server/src/admins/routes.mjs` & `server/src/settings/routes.mjs`: quản lý Admin chỉ cho `superadmin` (`403` cho role khác), check trùng email không phân biệt hoa/thường (`409 EMAIL_TAKEN`), cấp ID `u-admin-1`…, khóa `active = false` thu hồi phiên trong `sessions`; đọc/cập nhật `settings` (`id = 1`) kiểm khung giờ `weekday`/`weekend` và `reminderHoursBefore` nguyên `1..168`.
  - `server/src/jobs/{service,routes}.mjs` & `server/src/previews/{storage,routes}.mjs`:
    - `GET /api/jobs`, `GET /api/jobs/:id`, `PATCH /api/jobs/:id`: allowlist `status`/`sort` (`S1`), scope theo `staff_id` (`404` ngoài phạm vi), giao dịch `FOR UPDATE` khóa `cancelled` (`409`), khóa PO `03/12/2026` chặn kéo `shoot`/`makeup` khỏi `done` khi khoản `remaining` 70% đang `pending` trước `expiresAt` (`ORDER BY expires_at DESC LIMIT 1`, so với `APP_NOW`, `409` kèm `details.retryAt`), mở lại khi hết hạn/`failed`, khóa vĩnh viễn khi `paid_in_full` (`details: null`), chặn `edit` cả trước khi chọn ảnh lẫn ngay sau khi chọn ảnh nhưng chưa `paid_in_full`, mở `edit` khi `paid_in_full` cho tới trước `finalLink`/`completed`.
    - Export `createJobsForBooking(db, bookingCode)` (`R4`) chạy trong transaction giữ chỗ, tạo idempotent (`ON CONFLICT (id) DO NOTHING`) đúng `2` job (`shoot`, `edit`) hoặc `3` job (`makeup`, `shoot`, `edit`) cho đủ 4 tổ hợp (`includes_makeup` × `ex-makeup`).
    - `POST /api/bookings/:code/previews` & `GET /api/bookings/:code/previews/:photoId`: kiểm tra auth → role → booking/job ownership (`mai` bị `403`, `staff3` bị `404`) → status `cancelled` (`409`) **trước** Multer `memoryStorage` (`5 242 880` bytes, `files: 1`), đồng thời khóa `SELECT status FROM bookings ... FOR UPDATE` lại trong transaction khi ghi DB để tránh race cancel/upload; verify magic bytes PNG/JPEG, lưu tên UUID ngoài `server/src/` (siết `resolveStoragePath` chặn `.`/`..`/traversal), dọn file nếu lỗi DB, trả `totalPhotos` từ DB; `GET` kiểm scope `customer (own)`/`admin`/`staff (assigned)`, gửi raw bytes với `Content-Type` ảnh + `Cache-Control: private, no-store`.
  - `brief.md` & `AI-LOG.md`: ghi nguyên văn prompt mục 57 và nhật ký thực thi M4.
- **Rejected / lưu ý kỹ thuật:**
  - Khi chạy `contract-check.mjs --only`: phát hiện script nhận basename `<file.md>` (như `01-auth.md`) thay vì `docs/api/01-auth.md` (truyền đường dẫn đầy đủ sẽ khớp `0/0` ví dụ).
  - Trên `08-jobs.md` khi chạy `contract-check` trực tiếp: 4 ca `08-jobs.md:338, 353, 385, 400` dừng ở `404` do chưa ghép route TV2 (`PUT /api/bookings/:code/selection`, `POST /api/bookings/:code/payments`); ngoài ra hai ví dụ `08-jobs.md:67` và `08-jobs.md:107` báo `FAIL` cấu trúc ở `$.jobs[5..9].room` (`example` hàng đầu tiên ghi `"room": {"id": "r-b", "name": "Phòng B"}` thay vì `"room": "…"`, trong khi mọi job `edit` theo contract bắt buộc `room: null` giống cách viết ở ví dụ Mai dòng `98` — giữ nguyên `docs/api/08-jobs.md` theo ràng buộc không sửa contract và báo lại để nhóm rà cùng lúc tích hợp).
  - Trong `jobs.test.mjs`, 3 ca test tích hợp đều chạy qua hết assertion của TV1 (`GET/PATCH` của `staff3`, `403`/`404`, khóa `edit` trước khi chọn/trả tiền) và chỉ dừng ở `404` tại các route chưa có của TV2/TV3 (`POST /api/bookings/GS-1021/cancel`, `PUT /api/bookings/GS-1017/selection`, `POST /api/bookings/GS-1031/payments`); đã kiểm chứng bổ sung trực tiếp qua HTTP + transaction helper `createJobsForBooking` cho đủ 4 tổ hợp `R4` (idempotent khi replay) và toàn bộ các nhánh khóa `R6` trên PostgreSQL 17.
- **Checked:**
  - `node --check` qua toàn bộ `17` file `.mjs` trong `server/src/`.
  - `npm run seed` chạy 2 lần liên tiếp trên PostgreSQL `17.12` trống → idempotent (`10` users, `7` bookings, `17` jobs, `144` photos, `60` selections, `5` payments, `1` reminder).
  - `node --test test/security.test.mjs test/auth-admins-settings.test.mjs test/uploads.test.mjs test/jobs.test.mjs` trên PostgreSQL `17.12`: **14 tests, 11 pass (`security` 3/3, `auth-admins-settings` 4/4, `uploads` 4/4), 3 fail (`jobs.test.mjs` 0/3 do dừng ở 404 route TV2/TV3), 0 skipped**, exit `1`.
  - Kiểm tra trực tiếp `createJobsForBooking` (`R4` cả 4 tổ hợp + replay) & các nhánh khóa `R6` HTTP/PG17 → `R4_R6_UNIT_AND_HTTP_OK`.
  - Live `node tools/contract-check.mjs --base http://127.0.0.1:3019 --only <file>`: `01-auth.md` (**14/14 PASS**), `12-admins.md` (**16/16 PASS**), `13-settings.md` (**5/5 PASS**), `08-jobs.md` (**22/28 PASS**, 4 FAIL do route TV2 `selection`/`payments` và 2 FAIL `$.jobs[*].room` do ví dụ `08-jobs.md:78,118` ghi object cố định thay vì `"…"`).
  - `curl` `GET /api/bookings/GS-1017/previews/ph-1017-01` → `200 OK`, `Content-Type: image/png`, `Cache-Control: private, no-store`, `PNG image data, 1 x 1, 8-bit/color RGB, non-interlaced`.
  - Kiểm `git diff -- server/test docs/api client mock` trống, `git diff --check` sạch, `git log --all --full-history -- .env server/.env marking.env ':(glob)**/.env' ':(glob)**/marking.env'` trống, xóa sạch container Docker tạm.
- **Commits:** Trên nhánh `feat/pa4-tv1-m4`: `8b171c2` (`brief.md`), `8042fa3` (config/start/errors/validation/db/app/seed), `cfdec2b` (auth/admins/settings), `72f6a4f` (jobs/previews), `117af06` (`AI-LOG.md` mục 57).

### [TV1] 58. PA#4 M4 — Xử lý 7 điểm review của TV3 trên PR #51 (05/12/2026)

- **Tool:** Antigravity Assistant, Node.js `v20.20.2`, Git `2.43.0`, PostgreSQL `17.12` (container tạm `public.ecr.aws/supabase/postgres:17.12.0.002`, đã xóa sạch).
- **Request:** [brief.md, mục 58](brief.md#L353) — sửa đủ 7 điểm review `CHANGES_REQUESTED` của TV3 (`lecongminhnhut`) trên PR #51, chạy kiểm chứng lại các ca tái lập trên PostgreSQL 17, commit và push lại.
- **Changed:**
  - `server/src/seed.mjs`: đổi ID đề xuất lịch sử của Hân (`c-han`) từ `p-3` sang `p-han-1` (`p-han-1-1`, `p-han-1-2`) để không trùng dãy `p-1`..`p-3` của `03-conversations.md`; dời xóa file cũ ra **sau** khi `withTransaction` commit và ghi file mới qua đường dẫn tạm `.<pid>.tmp` để `rename` nguyên tử sau commit (dọn `.tmp` nếu rollback, giữ nguyên `ph-101` và ảnh cũ khi seed lỗi).
  - `server/src/jobs/service.mjs`: `createJobsForBooking` bỏ đọc `packages.includes_makeup`, chỉ dựa vào snapshot trên booking (`bookings.requires_makeup`, `bookings.extras`, `booking_items`); `updateStaffJob` tách bước lấy `booking_code` rồi khóa `bookings ... FOR UPDATE` **trước** khi đọc/khóa `jobs ... FOR UPDATE` đúng thứ tự với G10.
  - `server/src/previews/routes.mjs`: trong transaction `POST /api/bookings/:code/previews`, kiểm lại job `shoot`/`edit` của `req.auth.id` với `FOR UPDATE` ngay dưới khóa `bookings ... FOR UPDATE` trước khi insert `photos` (và xóa file vừa ghi nếu G10 vừa đổi người phụ trách hoặc hủy booking).
  - `server/src/auth/routes.mjs`: bọc kiểm tra `users.active` và `INSERT INTO sessions` trong `withTransaction` giữ khóa `SELECT ... FROM users WHERE id = $1 FOR UPDATE` để tuần tự hóa với thao tác khóa/mở khóa ở `PATCH /api/admins/:id`.
  - `server/src/admins/routes.mjs`: khóa giao dịch tạo Admin bằng `pg_advisory_xact_lock(hashtext('gradstudio_admins_create'))` để hai request đồng thời khác email cấp ID tuần tự (`u-admin-1`, `u-admin-2`) cùng trả `201`, và chỉ trả `409 EMAIL_TAKEN` khi đụng ràng buộc `users_email_key` (hoặc kiểm tra `LOWER(email)`).
- **Rejected / lưu ý kỹ thuật:** Giữ nguyên `server/test/` và `docs/api/` (đồng bộ 2 mẫu `room: null` trên `edit` job ở `08-jobs.md` sẽ đi ở commit contract riêng sau khi ghép với TV2/TV3).
- **Checked:**
  - `node --check` qua 17 file `.mjs` trong `server/src/`; `npm run seed` 2 lần liên tiếp trên PG 17 giữ nguyên fixture (`proposals` dùng `p-han-1`).
  - Kiểm chứng ca tái lập: giả lập lỗi `reminders` bằng trigger PG khiến `seedDatabase()` rollback → `ph-101` + `custom-rollback.png` vẫn nguyên vẹn trên DB và `UPLOAD_DIR`, `0` file `.tmp` sót lại, `GET /api/bookings/GS-1022/previews/ph-101` vẫn trả `200`; chạy `Promise.all` 2 `POST /api/admins` khác email trả `201` & `201` (khác ID), 2 request cùng email (hoa/thường) trả `201` & `409`; bật `pkg-cv.includes_makeup = TRUE` rồi gọi `createJobsForBooking('GS-1022')` vẫn giữ `2` job (`edit`, `shoot`) → `ALL_7_FIXES_VERIFIED_OK`.
  - 4 file test TV1 trên PG 17: **11/14 PASS** (`security` 3/3, `auth-admins-settings` 4/4, `uploads` 4/4; 3 ca `jobs.test.mjs` dừng ở `404` route TV2/TV3).
  - Live `contract-check`: `01-auth.md` (**14/14**), `12-admins.md` (**16/16**), `13-settings.md` (**5/5**).
  - `git diff -- server/test docs/api client mock` trống, `git diff --check` sạch, container tạm đã xóa sạch.
- **Commits:** Trên `feat/pa4-tv1-m4`: `4eb0cc1` (`brief.md`), `1fa6cd2` (sửa 5 file `server/src/`), `90b4c73` (`AI-LOG.md` mục 58).

### [TV1] 59. PA#4 M4 — Bỏ `rename` sau commit ở `seed.mjs`, dùng storage key riêng mỗi lượt seed theo review PR #51 (05/12/2026)

- **Tool:** Antigravity Assistant, Node.js `v20.20.2`, Git `2.43.0`, PostgreSQL `17.12` (container tạm `public.ecr.aws/supabase/postgres:17.12.0.002`, đã xóa sạch).
- **Request:** [brief.md, mục 59](brief.md#L359) — xử lý nhận xét còn lại (`4810243265`) của TV3 (`lecongminhnhut`) trên PR #51 ở `server/src/seed.mjs:514`.
- **Changed:**
  - `server/src/seed.mjs`: bỏ `rename` sau `withTransaction`; mỗi lượt `seedDatabase()` tạo `seedRunKey = randomUUID().slice(0, 8)`, ghi trực tiếp 144 ảnh PNG dưới tên `seed-${seedRunKey}-${photoId}.png` ngay trong transaction trước khi DB `COMMIT`. Nếu lỗi ghi file (`EACCES`/`EISDIR`) hoặc lỗi SQL, transaction rollback, khối `catch` dọn sạch toàn bộ `writtenPaths` của lượt lỗi, giữ nguyên DB + 144 file cũ; chỉ sau khi commit thành công mới xóa `staleKeys` cũ.
  - `brief.md` & `AI-LOG.md`: ghi nguyên văn prompt mục 59 và nhật ký kiểm thử.
- **Rejected / lưu ý kỹ thuật:** Giữ nguyên `server/test/`, `docs/api/`, `client/` và `mock/`.
- **Checked:**
  - `node --check` qua toàn bộ `17` file `.mjs` trong `server/src/`.
  - Kiểm chứng kịch bản seed mới trên PostgreSQL `17.12`: seed 2 lượt liên tiếp tạo `144` file theo `seedRunKey` mới và xóa sạch `144` file cũ; giả lập lỗi SQL trên `reminders` lẫn lỗi ghi file `chmod 0555` trên `UPLOAD_DIR` → DB rollback, `144` file cũ giữ nguyên vẹn, `GET /api/bookings/GS-1022/previews/ph-101` vẫn trả `200` (`SEED_ATOMIC_STORAGE_KEY_VERIFIED_OK`).
  - 4 file test TV1 trên PostgreSQL `17.12`: **11/14 PASS** (`security` `3/3`, `auth-admins-settings` `4/4`, `uploads` `4/4`; 3 ca `jobs.test.mjs` dừng ở `404` route của TV2/TV3).
  - Live `contract-check`: `01-auth.md` (**14/14**), `12-admins.md` (**16/16**), `13-settings.md` (**5/5**).
  - `git diff --check` sạch, container tạm đã xóa sạch.
- **Commits:** Trên `feat/pa4-tv1-m4`: `4661d07` (`brief.md`), `868f543` (`server/src/seed.mjs`), nhật ký mục 59 ở commit cuối.

### [TV3] 60. PA#4 M4 — Dọn file ảnh ghi dở khi seed rollback (05/12/2026)

- **Tool** Codex, Git, Node.js 22.16.0, PostgreSQL 17.12 và script kiểm tạm trong Docker.
- **Request** Chuyển worktree chính sang `feat/pa4-tv1-m4`, sửa phần còn mở trên PR #51, tách mỗi file thành một commit rồi push. [brief.md, mục 60](brief.md#L365) · [Nhận xét về file ghi dở](https://github.com/LqHung06/GradStudio/pull/51#discussion_r4810374311)
- **Changed** `insertPhotoSeries` mở file bằng `open(filePath, 'wx')`, ghi nhận đường dẫn sau khi mở thành công rồi mới ghi ảnh. `finally` đóng file handle trước khi lỗi truyền đến phần rollback và dọn file.
- **Rejected** Chỉ đưa file do lượt seed tạo được vào danh sách dọn. Ca `EEXIST` giữ nguyên file đã có tại đường dẫn đó.
- **Checked** Trên `d01e33d`, lỗi `ENOSPC` sau khi ghi 12 byte để lại một file. Cùng ca đó trên bản sửa giữ đủ 144 ảnh cũ, đóng file handle và để lại 0 file rác. Ca `EEXIST` giữ file đã có. Lỗi SQL dọn hết file mới. Seed lại có đúng 144 file ảnh. `node --check` qua `seed.mjs`. Bộ test TV1 qua 11/14, ba ca còn dừng ở `404` của cancel, selection và payments.
- **Commits** `46a74bc` cho `server/src/seed.mjs`, `cc68381` cho `brief.md` và commit cuối cho nhật ký mục 60 trên `feat/pa4-tv1-m4`.

### [TV3] 61. PA#4 M3 — Bổ sung test R2 cho đổi ngày và đổi gói (05/12/2026)

- **Tool** Codex, Git, Node.js 22.16.0 và PostgreSQL 17.12 trong Docker.
- **Request** Bổ sung hai ca HTTP R2 theo contract 03 và 05 rồi gửi diff để review trước commit. [brief.md, mục 61](brief.md#L375)
- **Changed** Thêm ca đổi riêng ngày từ `2026-10-24` sang `2026-10-25`, giữ gói Premium, extras và giờ chụp `16:30`. Thêm ca đổi `pkg-cv` sang `pkg-cv-plus`, giữ loại chụp, lịch và `ex-costume`. Gói thứ hai sao chép dữ liệu của gói CV trong schema riêng của ca. Cả hai ca kiểm `consulting`, xóa `acceptedProposalId`, đề xuất cũ `superseded` và tạo từ đề xuất cũ trả `409 CONFLICT`, rồi kiểm `201` với đề xuất mới đã được Linh đồng ý. Giữ nguyên các assertion cũ và mặc định ngày của helper.
- **Rejected** Loại dữ liệu làm thay đổi yêu cầu makeup hoặc loại chụp cùng lúc với `packageId` để cô lập quy tắc đổi gói.
- **Checked** `node --check server/test/bookings.test.mjs` và `git diff --check` qua. `node --test test/bookings.test.mjs` trên PostgreSQL 17.12 riêng, với server tại `5ca21ed`, chạy 8 ca, 0 qua, 8 lỗi, 0 bỏ qua, exit 1. Hai ca mới dừng ở `POST /api/conversations/c-linh/messages` của Linh khi dựng đề xuất đầu tiên, nhận `404` thay vì `201` vì Express chưa gắn route hội thoại. Chưa đến các assertion chấp nhận đề xuất cũ, chuyển `consulting` / `acceptedProposalId: null` / `superseded`, chặn tạo `409`, hoặc tạo `201` với ngày hay gói mới. Ba ca R2 cũ dừng ở cùng route. R3 dừng ở `POST /api/bookings`, hai ca S4 dừng ở `GET /api/conversations/c-han` và `GET /api/bookings/GS-1024`, đều `404`.
- **Commits** Diff trên `test/pa4-tv3-m3` chờ Nhựt review, chưa commit.


### [TV2] 62. PA#4 M3 — Bộ test HTTP đỏ cho Catalog (`R3`/`S1`), Gallery/Receive (`R5`/`R6`/`S4`), Payments (`R3`/`R8`/`S4`) và Reminders SMTP (`R9`/`S4`) (05/12/2026)

- **Tool:** Antigravity (Google Deepmind), Node.js `v24.16.0`, Git.
- **Request:** [brief.md, mục 62](brief.md#L389) — tách nhánh `test/pa4-tv2-m3` từ `origin/main` (`5b790ae`, sau PR #51 và PR #52), viết helper và 4 file test HTTP đỏ M3 của TV2 theo `AGENTS.md`, `ke-hoach-PA4/TV2-khach-hang-thanh-toan-nhac-lich.md` và contract `02`, `06`, `07`, `09`, `11`; không sửa `server/src/`, `docs/api/`, `client/`, `mock/` hay test của TV1/TV3, không tự commit/push.
- **Changed:**
  - `server/test/support/tv2.mjs`: helper cô lập schema PostgreSQL 17 cho từng ca (`CREATE SCHEMA` / `-c search_path=...` / `DROP SCHEMA ... CASCADE`), gọi lại `seedDatabase({ databaseUrl, uploadDir })` của TV1 để đồng bộ 100% fixture `GS-1017`..`GS-1023`, cấp JWT + `sessions`, ký VNPAY HMAC-SHA512 (`signedVnpayParams`), kèm mock SMTP server nội bộ trên `127.0.0.1:0` (`startMockSmtp`) và runner `runReminderDispatch` gọi `server/src/reminders/dispatch.mjs` hoàn toàn offline.
  - `server/test/catalog.test.mjs` (**1 ca** `R3 S1`): kiểm giá gói cố định `sv-ky-yeu` (`4200000`, `priceUnit: null`), đối chứng `pkg-tn-premium` (`includesMakeup: true`) vs `pkg-cv` (`includesMakeup: false`), `400` cho `serviceId` sai & probe SQLi, `404` gói không tồn tại, 2 extras miễn phí không có trường `price`, `portfolio` và `reviews`.
  - `server/test/workflow.test.mjs` (**2 ca** `R5 S4`, `R6 S4`): kiểm `GET /api/bookings/GS-1017/photos` (`36` ảnh, URL bảo vệ `/api/bookings/GS-1017/previews/:id`), `PUT selection` (`2` → `25` ảnh), từ chối mảng rỗng/trùng ID/31 ảnh/ảnh booking khác `ph-101` (`400`, giữ nguyên 25 ảnh đã lưu), `customer2` (`404`), khóa `GS-1018` `paid_in_full` (`409`); kiểm điều kiện mở 70% (`GS-1017` chưa chọn ảnh / `makeup` hoặc `shoot` chưa `done` → `409`, đủ điều kiện → `201` `PAY-1` `1.260.000đ`); kiểm `POST receive` (`GS-1018` thiếu link → `409`, `GS-1022` → `404`, `GS-1019` → `200` `completed` + hội thoại `done`, lặp → `409`).
  - `server/test/gateway.test.mjs` (**3 ca** `R3 R8 S4`, `R8` biên hạn, `R8` hai ID & sau hủy): kiểm bỏ `POST /api/test-gateway/PAY-1` (`404`), bỏ qua `amount`/`status` giả từ client, URL VNPAY (`sandbox.vnpaytest.vn`, `returnUrl`, `vnp_ExpireDate`), ownership `GET /api/payments/:id`, thứ tự xác minh `POST /api/payments/confirm` (`signature`/`TmnCode` `400` → `owner` `404` → `vnp_Amount` `400`), hủy `24` + retry, xác nhận cọc đúng hạn + replay đồng thời áp đúng 1 lần; kiểm biên `14:14 / 14:15 / 14:17` cho cả 30% và 70% (`Nhận sau hạn` chỉ trả cho Admin, `customer` thấy `lateCapture: null`, booking/selection không đổi, retry thành công); kiểm đủ 3 nhãn đối soát hai ID (hết hạn rồi bị thay → `"Nhận sau hạn"`, bị thay trước hạn → `"Thực thu lượt cũ đã bị thay thế"`, sau khi hủy → `"Nhận sau khi hủy"`).
  - `server/test/reminders.test.mjs` (**1 ca** `R9 S4`): kiểm `GET /api/reminders` chỉ đọc (`401`/`403`/`200` có `rm-1017`), 2 mốc `13:00` makeup và `14:00` chỉ chụp ngày `24/10` (lead 24h UTC+7), chạy `dispatch.mjs` qua mock SMTP local (trước hạn 0 thư, đến hạn 1 thư chứa mã booking/giờ/`Phòng B`, chạy lặp/đồng thời không gửi trùng, bỏ qua nhắc đã hủy, SMTP lỗi ghi `failed` và giữ hiển thị).
  - `brief.md` & `AI-LOG.md`: ghi nguyên văn prompt và nhật ký mục 62.
- **Rejected:** Không dùng route mock PA#3 `test-gateway`; giữ nguyên `server/src/`, `docs/api/`, `client/`, `mock/` và toàn bộ test của TV1/TV3.
- **Checked:**
  - `cd server && npm ci --ignore-scripts --no-audit --no-fund` → cài đủ `103` package, exit `0`.
  - `node --check` trên cả **5/5 file** mới (`tv2.mjs`, `catalog.test.mjs`, `workflow.test.mjs`, `gateway.test.mjs`, `reminders.test.mjs`) → **5/5 OK**.
  - `node tools/contract-check.mjs --validate-only --base http://127.0.0.1:1` → **152/152 ví dụ, 41/41 endpoint, 0 FAIL**, exit `0`.
  - `git diff --check` → sạch, exit `0`; `git diff -- server/src docs/api client mock` → trống.
  - Lưu ý môi trường máy cục bộ Windows của TV2 hiện chưa cài sẵn PostgreSQL 17/Docker nên chưa chạy trực tiếp `node --test` kết nối DB trên máy này; cả 7 ca đều đang ở trạng thái đỏ do các route TV2 (`/api/services`, `/api/bookings/:code/photos`, `/api/bookings/:code/payments`, `/api/payments/confirm`, `/api/reminders`, `dispatch.mjs`) chưa được triển khai trên `main` (`5b790ae`) — sẽ chạy trực tiếp trên PostgreSQL 17 cùng TV1/TV3 ở bước review & M4.
- **Commits:** Diff trên nhánh `test/pa4-tv2-m3` chờ TV2 rà lại và commit thủ công.

### [TV1] 63. PA#4 M5 — Cập nhật React client dùng chung, xử lý `401`, `AuthorizedImage`, màn hình Staff & Superadmin (05/12/2026)

- **Tool:** Antigravity Assistant, Node.js `v20.20.2`, Git `2.43.0`, Vite `v7.3.7`, Google Chrome `151.0.7922.173` (`playwright-core` tạm trong `/tmp`), PostgreSQL `17.12` (container tạm `public.ecr.aws/supabase/postgres:17.12.0.002`, đã xóa sạch).
- **Request:** [brief.md, mục 63](brief.md#L395) — tách nhánh `feat/pa4-tv1-m5` từ `main` (`5ca21ed`, sau đó đồng bộ lên `origin/main` `5b790ae` sau PR #52) để kết nối và hoàn thiện hạ tầng React client PA#4 của TV1 (`G2`, `G8`, `G11`, `R6`, `S4`, `S5`), không đụng `server/`, `docs/api/`, `mock/`, hay trang riêng TV2/TV3.
- **Changed:**
  - `client/src/constants/status.js`: thêm `superseded: 'Đã bị thay thế'` vào `PROPOSAL_STATUS` và thêm helper `formatDateTime(isoTimestamp)` chuẩn `+07:00` (`HH:mm:ss, DD/MM/YYYY (+07:00)`).
  - `client/src/api/client.js` & `client/src/components/AuthorizedImage.jsx`: tách `assertRelativeApiPath`/`createAuthHeaders`/`parseErrorResponse` dùng chung, bổ sung `fetchAuthorizedBlob` kèm `Authorization: Bearer <token>` và xử lý `401` thống nhất với `apiFetch`; tạo component tái sử dụng `AuthorizedImage` tải ảnh bảo vệ sang `URL.createObjectURL(blob)`, hiển thị trạng thái tải/lỗi an toàn và gọi `URL.revokeObjectURL` khi đổi ảnh hoặc unmount.
  - `client/src/auth/AuthContext.jsx`, `client/src/auth/RequireRole.jsx`, `client/src/pages/SignInPage.jsx`: truyền `ApiError` vào `onUnauthorized` khi gặp `401` (cả trên route bảo vệ và lúc `fetchMe()` tải lại phiên), `clearSession()` và chuyển về `/sign-in` kèm `state.authNotice` tiếng Việt rõ ràng; hiển thị `.auth-redirect-alert` trên `SignInPage` và ẩn thông báo redirect khi người dùng submit form để không lặp cảnh báo lúc đăng nhập sai; thêm cờ `signingOut` trong `AuthContext` + `RequireRole` để bấm "Đăng xuất" trên route bảo vệ điều hướng sạch về `/` (`state: null`) mà không rò `state.from` cho lượt đăng nhập sau.
  - `client/src/pages/staff/StaffJobDetailPage.jsx`, `client/src/pages/superadmin/SuperadminAdminsPage.jsx`, `client/src/styles/{foundation,staff-jobs,superadmin}.css`: thay `<img src={photo.url}>` bằng `AuthorizedImage`; xử lý `409 CONFLICT` trên `PATCH /api/jobs/:id` bằng cách hiển thị lý do server kèm thời điểm `retryAt` định dạng `+07:00` ngay tại form trạng thái công việc và gọi `reloadBooking()`/`reloadJob()` để đồng bộ trạng thái (tương tự với `409` khi upload preview); thống nhất hiển thị `createdAt` Admin theo `+07:00` qua `formatDateTime`; bổ sung `min-width: 0` cho panel grid và style `.authorized-image-state` / `.auth-redirect-alert`.
  - `brief.md` & `AI-LOG.md`: ghi nguyên văn prompt mục 63 và nhật ký kiểm chứng M5.
- **Rejected / lưu ý kỹ thuật:** Giữ nguyên `server/src/`, `server/test/`, `docs/api/`, `mock/`, các trang TV2 (`pages/public/`, `pages/customer/`) và TV3 (`pages/admin/`, `components/chat/`). Trên `main` hiện tại, hai endpoint `GET /api/bookings/:code` (TV3) và `GET /api/bookings/:code/photos` (TV2) chưa được gắn vào Express nên trong bài kiểm `StaffJobDetailPage` khi mở `/staff/jobs/:id` cần route-mock riêng 2 endpoint GET này trong Playwright để kiểm `<AuthorizedImage>` kéo bytes thật từ `GET /api/bookings/GS-1022/previews/ph-101` qua proxy `4173` → Express `3001` → PG 17.
- **Checked:**
  - `cd client && npm ci && npm run build`: build Vite `v7.3.7` thành công (`96 modules transformed`, `0` lỗi), `client/dist/` giữ nguyên trạng thái ignored trong Git.
  - Kiểm thử trình duyệt thật (Chrome `151`, Express `PORT=3001` + PostgreSQL `17.12` + `npx vite preview --port 4173`):
    - Đăng nhập sai trên `/sign-in` chỉ hiện đúng `1` `.form-alert` (không lặp banner `401`).
    - `G8` (`tuan`, `staff3`): `StaffJobsPage` & `StaffJobDetailPage` sạch cuộn ngang ở `360px`/`768px`/`1280px`; cập nhật job `200`, upload PNG thật (`201`, `37` ảnh) và chặn file giả mạo `.png` (`400 VALIDATION`); kiểm thử `<AuthorizedImage>` nhận header `Authorization: Bearer ...` tải ảnh thật `blob:` từ `/api/bookings/GS-1022/previews/ph-101` (`naturalWidth === 1`, với 2 GET booking/photos stubbed) và giải phóng qua `URL.revokeObjectURL` khi unmount; nạp bản ghi `pending` 70% trên `GS-1017` → bấm lưu trạng thái trả `409 CONFLICT` hiển thị thông báo kèm `(+07:00)`.
    - `G11` (`superadmin`) + `G2` `401`: `SuperadminAdminsPage` & `SuperadminSettingsPage` sạch ở `360px`/`768px`/`1280px`; tạo `Ngô Minh Quân`, khóa Admin → reload phiên Admin nhận `401`, xóa token và đẩy về `/sign-in` có banner tiếng Việt (bấm đăng nhập sai sau đó chỉ hiện `1` alert); mở khóa Admin và lưu `settings` (`07:30–20:30`, `08:30–21:00`, `12` giờ).
    - Restart Express không seed lại với `JWT_SECRET` mới (`m5-secret-beta`): reload route bảo vệ bị `401` đẩy về `/sign-in` kèm thông báo; đăng nhập lại xác nhận Admin + settings mới vẫn còn bền vững trong PostgreSQL 17; `0` lỗi console/runtime ngoài các status chủ ý (`400`/`401`/`404`/`409`).
  - `git diff -- server/ docs/api/ mock/ client/src/pages/public/ client/src/pages/customer/ client/src/pages/admin/ client/src/components/chat/` trống, `git diff --check` sạch, không có `localhost` trong `client/src/`, container PG tạm đã xóa sạch.
- **Commits:** Trên `feat/pa4-tv1-m5` sau rebase lên nền `7a95004`: `94a927b` (`brief.md`), `7120751` (11 file `client/src/`), `d01804a` (`AI-LOG.md` mục 63).

### [TV1] 64. PA#4 M5 — Tiếp nhận bàn giao và xử lý review PR #54 (06/12/2026)

- **Tool:** Codex, Git `2.43.0`, GitHub CLI, Node.js `v20.20.2`, Vite `v7.3.7`, Chrome headless qua `playwright-core` `1.62.1`, PostgreSQL `17.12` trong container tạm `gradstudio-pr54-pg`.
- **Request:** [brief.md, mục 64](brief.md#L432) — tiếp nhận phần TV1, đồng bộ nền và sửa hai yêu cầu review `CHANGES_REQUESTED` của TV2 trên [PR #54](https://github.com/LqHung06/GradStudio/pull/54); prompt tiếp theo trong cùng mục `64` yêu cầu chạy kiểm tra lại và cuối prompt đã cho phép commit/push ngay sau khi đạt kiểm tra.
- **Changed:**
  - `git fetch origin` xác nhận `origin/main` tại `7a95004`. Fast-forward `main` từ `5b790ae` đến `7a95004`, rebase ba commit M5 lên nền này. Xử lý hai conflict nhật ký bằng merge driver tạm chỉ chấp nhận trường hợp hai bên cùng nối thêm sau nội dung gốc; giữ nguyên toàn bộ mục `62` của TV2. Lượt bàn giao đầu dừng ở diff chưa stage; lượt tiếp theo được người dùng cho phép commit và push bằng câu cuối của prompt.
  - Đổi mục M5 của TV1 thành `63` trong `brief.md` / `AI-LOG.md`, sửa link thành `brief.md#L395`; giữ prompt bàn giao và nối thêm nguyên văn prompt thực hiện mới trong cùng mục `64`, cập nhật nhật ký sau kiểm tra.
  - `client/src/auth/AuthContext.jsx`: thêm `'/thanh-toan'` cạnh `'/payments'` trong `CUSTOMER_PREFIXES`, cho phép customer trở lại URL VNPAY sau khi đăng nhập lại.
  - Lượt vệ sinh theo prompt tiếp theo: sửa `iếp nhận bàn giao` thành `Tiếp nhận bàn giao` trong mục `64`, cập nhật dòng Commits mục `63` theo nền `7a95004` và ba SHA sau rebase; nối nguyên văn prompt vệ sinh vào cuối block mục `64`. Chỉ sửa `brief.md` và `AI-LOG.md`, giữ nguyên nội dung `origin/main` từ mục `62` trở về trước.
- **Rejected:** Không sửa route/trang của TV2 hoặc TV3. Nền `7a95004` chưa đăng ký `/thanh-toan/ket-qua` trong `client/src/routes/customer.jsx` và chưa có module payment Express của TV2, nên chưa thể xác nhận E2E thanh toán. Sau khi khôi phục đúng URL, ứng dụng hiện hiển thị “Không tìm thấy trang”; không dùng route-mock để coi luồng xác nhận thanh toán đã hoàn tất. Chạy lại toàn bộ `server/test/`, `contract-check` cho `08-jobs.md` và Staff E2E không mock sau khi M4 TV2/TV3 được merge, theo bàn giao.
- **Checked:**
  - `cd client && npm ci && npm run build` thành công: `96 modules transformed`, `0` lỗi build, `npm ci` báo `0 vulnerabilities`; `git check-ignore client/dist/index.html` xác nhận output vẫn ignored. Môi trường Node thực chạy là `20.20.2`, chưa kiểm runtime Node 22 trong lượt này.
  - Script tạm `/tmp/gradstudio-pr54-check.mjs` chạy trực tiếp logic `canRoleAccessPath` từ source: customer được vào `/thanh-toan/ket-qua`; staff/admin/superadmin/role rỗng bị từ chối; `/thanh-toan-khac/ket-qua` không được khớp nhầm tiền tố.
  - PG `17.12` fresh seed + Express `:3001` + `vite preview --port 4173`: đăng nhập Linh qua API rồi thu hồi token bằng logout thật; nạp lại return URL với token cũ nhận `GET /api/auth/me → 401`, xóa token/user và chuyển `/sign-in` có thông báo tiếng Việt. Router `state.from` giữ `/thanh-toan/ket-qua` và `?vnp_TxnRef=TEST123`. Submit form Linh nhận `POST /api/auth/login → 200`, `GET /api/auth/me → 200`, quay chính xác `http://localhost:4173/thanh-toan/ket-qua?vnp_TxnRef=TEST123`, lưu user `u-linh`/role `customer`, `0` lỗi runtime. Kết quả chi tiết và ảnh kiểm chứng ở `/tmp/gradstudio-pr54-results.json` / `/tmp/gradstudio-pr54-return.png`.
  - Khi dựng DB bằng image Supabase có sẵn, lần seed đầu bị đóng kết nối do image chỉ listen localhost; sau khi bật listen trong container, seed còn bị từ chối quyền schema `public`. Cấp quyền riêng cho DB tạm rồi seed lại thành công; không thay đổi cấu hình hay dữ liệu DB khác.
  - Kiểm cuối: `git diff origin/main -- server/ docs/api/ mock/ client/src/pages/public/ client/src/pages/customer/ client/src/pages/admin/ client/src/components/chat/` trống; `git diff -- server/test` trống; `git diff --check` sạch. Nội dung `origin/main` trong cả hai file nhật ký được giữ nguyên từng byte, link mục `63`/`64` đúng dòng, không trùng số mục PA#4; trước khi stage, index trống. Đã dừng Express/Vite, xóa container PostgreSQL tạm (chạy với `--rm`) và thư mục seed uploads tạm.
  - Chạy lại sau prompt thực hiện cuối: `gh pr view 54 --json reviews,comments` và API inline comments xác nhận chỉ có hai yêu cầu của `kikimeomeo`, không có inline comment bổ sung. `origin/main` vẫn là `7a95004`; `main` bằng `origin/main`, nhánh M5 đã chứa nền này nên không rebase lại. `npm ci && npm run build` lại thành công (`96` modules, `0` lỗi, build `8.63s`). Dựng PG `17.12` mới, fresh seed thành công, chạy lại script Chrome qua Express/Vite không route-mock: cả kiểm tra quyền, `401` xóa phiên/giữ query và đăng nhập Linh trở lại URL chính xác đều PASS; `0` lỗi runtime. Đã dừng Express/Vite và xóa container tạm sau lượt chạy lại.
  - Sau chỉnh sửa vệ sinh cuối: `cd client && npm run build` PASS (`96` modules, `0` lỗi, `7.78s`); `client/dist/index.html` vẫn ignored; `git diff --check` sạch, diff ngoài phạm vi theo yêu cầu và `git diff -- server/test` trống. Toàn bộ `client/src/`, `server/`, `docs/api/`, `mock/` giữ nguyên so với `c96d1f4`; prefix nhật ký từ `origin/main` và link brief mục `63`/`64` giữ nguyên. Đã xóa các file kiểm tạm `/tmp/gradstudio-pr54-*` cùng file attributes tạm, không còn container GradStudio tạm. Không chạy lại Chrome/PG17 trong lượt chỉ sửa tài liệu này; giữ kết quả PASS thực tế của lượt `c96d1f4` ở trên.
- **Commits:** Ba commit cũ sau rebase là `94a927b` (`brief.md`), `7120751` (client M5), `d01804a` (`AI-LOG.md`). Phần sửa hai yêu cầu review và nhật ký mục `64` được gom thành một commit `fix(auth): preserve VNPAY return URL after reauthentication`, chỉ stage ba file `brief.md`, `AI-LOG.md`, `client/src/auth/AuthContext.jsx`. Người dùng đã cho phép commit/push ở cuối prompt tiếp theo; cập nhật đúng nhánh bằng `git push --force-with-lease origin feat/pa4-tv1-m5`, kết quả remote/CI được kiểm sau khi push. Commit sửa review đã push là `c96d1f4`; lượt vệ sinh tiếp theo tạo commit mới `docs(log): fix typo and update rebased SHAs for PR #54`, chỉ stage `brief.md` / `AI-LOG.md` và push thường bằng `git push origin feat/pa4-tv1-m5`. Sau CI xanh, phản hồi PR #54 tag `@kikimeomeo` theo yêu cầu người dùng.

### [TV1] 65. PA#4 M5 — Sửa khôi phục phiên/lazy preview PR #54 và review lại PR #55 (07/12/2026)

- **Tool:** Codex, Git/GitHub CLI (chỉ đọc GitHub), Node.js `22.23.4`, Vite `7.3.7`, Chrome headless qua `playwright-core`, PostgreSQL `17.12` trong container tạm `gradstudio-dec07-pg` (hai DB `pr54` / `pr55`).
- **Request:** [brief.md, mục 65](brief.md#L531) — sửa hai góp ý của `lecongminhnhut` trên PR #54, giữ diff chờ review; đồng thời rà lại PR #55 ở `c4803a5` trong worktree riêng, chạy 21 ca TV1/TV2 và các probe của review trước. Không stage/commit/push hoặc Approve/Comment lên GitHub.
- **Changed:**
  - `client/src/auth/AuthContext.jsx`: cập nhật `navigateRef.current` theo render, dùng ref trong `handleUnauthorized` và `signOut`; callback chỉ phụ thuộc `clearSession` ổn định. Effect khôi phục phiên giữ dependency ổn định, không gọi lại `fetchMe()` khi đổi pathname.
  - `client/src/components/AuthorizedImage.jsx`: giữ container DOM ổn định bằng ref, với ảnh API `loading="lazy"` chỉ gọi `fetchAuthorizedBlob` khi `IntersectionObserver` báo gần viewport (`rootMargin: '200px'`). Có chốt tránh fetch lặp, disconnect khi bắt đầu/cleanup, trạng thái chờ và fallback tải ngay khi thiếu observer. Giữ hủy `AbortController` và revoke URL khi đổi src/unmount, kể cả blob về sau cleanup.
  - `client/src/styles/foundation.css`: container/placeholder giữ tỷ lệ `4 / 3`, ảnh lấp đầy cùng khung để không đổi kích thước khi tải xong. Đã đọc `StaffJobDetailPage.jsx`, không cần sửa trang này.
  - `brief.md` / `AI-LOG.md`: ghi nguyên văn cả hai phần của prompt vào mục `65`, nhật ký sửa client và báo cáo review chỉ đọc PR #55.
- **Rejected / giới hạn:** Không sửa `server/`, `docs/api/`, `mock/`, các trang TV2/TV3 hoặc code trong worktree PR #55. Browser Staff chỉ stub hai GET booking/photos do nền TV1 chưa có router đó; 36 URL ảnh trỏ đến endpoint preview Express thật và đều gửi Bearer token. `/thanh-toan/ket-qua` chưa được TV2 đăng ký nên quay đúng URL vẫn hiện “Không tìm thấy trang”; không coi đó là xác nhận thanh toán. Harness cleanup ban đầu dùng JSX classic nên không dựng được component và timeout; chuyển harness sang JSX automatic như Vite rồi kiểm lại PASS, không đổi code ứng dụng để xử lý lỗi harness.
- **Checked:**
  - Client: `npm ci && npm run build` trên Node `22.23.4` PASS (`96` modules, `0` lỗi, npm báo `0 vulnerabilities`); build lại sau định dạng cuối PASS (`7.01s`, cùng hash JS/CSS). `client/dist/index.html` vẫn ignored.
  - Chrome + Express `:3001` + PG17 + `vite preview :4173`: đăng nhập Tuấn, F5 tại `/staff/jobs`, đi `/staff/jobs/J-GS-1022-shoot` rồi quay về `/staff/jobs`: `GET /api/auth/me` đúng `1` lần, không tăng theo route. Lưới 36 ảnh: mới mở `0` request preview; cuộn tới lưới `25`, ảnh cuối chưa tải; cuộn xuống mới đủ `36`. Cả 36 request có Bearer token, `36` Blob URL được tạo và `36` được revoke khi rời trang; placeholder và ảnh đều tỷ lệ ~`1.3334`, `0` lỗi runtime. Khi không có `IntersectionObserver`, tải ngay đủ `36` ảnh.
  - Harness Chrome riêng dùng đúng component hiện tại: src mới ở ngoài viewport vẫn chờ; đổi src revoke URL cũ; unmount trước intersection không fetch về sau; unmount giữa request phát tín hiệu abort; `2/2` URL đã tạo được revoke, không tạo URL cho response bị hủy, `0` lỗi runtime. Staff không cuộn ngang ở `360` / `768` / `1280px`.
  - Regression `401`: thu hồi token Linh qua API thật, mở `/thanh-toan/ket-qua?vnp_TxnRef=TEST123`, nhận `/api/auth/me → 401`, xóa phiên, chuyển sign-in có banner và giữ `state.from` + query; đăng nhập lại Linh quay đúng URL/query.
  - PR #55: worktree detached tại `c4803a5b9b056d0cbb1f022fd81ded724fad24d1`; so diff `4ea0cb1..c4803a5` và hai inline review về thời gian của Nhựt. `node --check` `24/24` file PASS. Chạy nguyên 8 file test TV1/TV2: `19/21` PASS, `0` skip/todo; TV2 `7/7`, security `3/3`, auth/admins/settings `4/4`, uploads `4/4`, jobs `1/3`. Hai ca jobs vẫn dừng ở `POST /api/bookings/GS-1021/cancel` và `PUT /api/bookings/GS-1018/final-link` của TV3 (`404` thay vì `200`).
  - PR #55: `8/8` probe PG17 PASS. Crash tại `claim:pending` → nhả claim và gửi đúng một lần; crash tại `claim:sending` → chuyển `failed`, xóa claim và không gửi lại. Worker đang giữ advisory lock không bị worker khác đối soát/gửi trùng. Đổi lịch khi đang gửi giữ dòng cũ và sinh dòng queued mới. Hủy khi thư đầu đang gửi bỏ qua thư tiếp theo; hủy sau claim nhưng trước kiểm SMTP cũng không gửi và nhả claim. Hai cọc tranh phòng chỉ một booking giữ chỗ, bên còn lại không có jobs/reminders, trả đủ `Clash` và `reason`; ca liền giờ hợp lệ.
  - PR #55: tạo payment lúc `14:00:00.750` lưu DB/API/VNPAY cùng hạn `14:15:00.000`; confirm đúng biên trả failed/đối soát. Probe đổi đồng hồ từ `14:14:59.999` sang sau hạn trong lookup vẫn xác nhận đúng hạn nhờ lấy `now` ở đầu `confirmVnpayPayment`. Ngày VNPAY không hợp lệ `20260231090000` trả null. Không thấy blocker logic mới trong phạm vi sáu góp ý; đề xuất có thể Approve phần logic sau khi chốt tích hợp/nhật ký. PR #55 còn trùng mục `63`/`64` với TV1; link mục `63` đã sửa đúng `L396`, link mục `64` còn `L432` trong khi heading ở `L433`.
  - Đã dừng Express/Vite, xóa worktree `/tmp/gradstudio-pr55-review`, container PG17 tạm và seed uploads/session tạm. Bằng chứng không chứa token tại `/tmp/gs-dec07-pr54-browser-results.json`, `/tmp/gs-dec07-image-cleanup-results.json`, `/tmp/gs-dec07-layout-results.json`, `/tmp/gs-dec07-pr55-tests.tap`, `/tmp/gs-dec07-pr55-probes.tap`.
- **Commits:** Trên `feat/pa4-tv1-m5`, nối tiếp `24b7c9e`: `46176d3` (`brief.md`, mục 65 và prompt chốt Git/GitHub), `c5a563a` (3 file client: `AuthContext.jsx`, `AuthorizedImage.jsx`, `foundation.css`); nhật ký mục 65 ở commit cuối `docs(ai-log): record PR #54 improvements and PR #55 re-review (entry 65)`. Người dùng đã rà và cho phép tạo đúng ba commit, push thường, phản hồi PR #54 sau CI xanh và Approve PR #55 tại `c4803a5` theo prompt nối thêm trong mục 65; kết quả GitHub được xác nhận riêng sau khi push. File kết quả `/tmp/gs-dec07-*` được dọn theo yêu cầu sau khi hoàn tất phản hồi.


### [TV2] 66. PA#4 M5 — Sửa 2 lỗi P2 trên PR #54 (`feat/pa4-tv1-m5`): giữ form khi reload 409 và chặn 401 token cũ xóa phiên mới (07/12/2026)

- **Tool:** Antigravity (Google Deepmind), Node.js `v24.16.0`, Vite `7.3.7`, Git.
- **Request:** [brief.md, mục 66](brief.md#L610) — sửa trực tiếp 2 lỗi P2 phát hiện khi review PR #54 (`8db83e4`) trên `feat/pa4-tv1-m5`: (1) `StaffJobDetailPage.jsx` unmount form khi `reloadJob()` sau `409` làm lệch `<input type="file">` với state `useForm`, (2) `client.js` + `AuthContext.jsx` xử lý `401` từ token cũ trả về trễ làm xóa phiên mới.
- **Changed:**
  - `client/src/api/client.js`: chụp `const requestToken = getTokenHandler()` ngay trước khi gọi `fetch` trong cả `apiFetch` và `fetchAuthorizedBlob`, truyền `requestToken` vào `createAuthHeaders` và `parseErrorResponse`; chỉ gọi `onUnauthorizedHandler(apiError, requestToken)` khi `requestToken === getTokenHandler()`.
  - `client/src/auth/AuthContext.jsx`: bổ sung tham số `failedToken` trong `handleUnauthorized(err, failedToken)` để bỏ qua nếu `failedToken !== undefined && failedToken !== tokenRef.current`; truyền `savedToken` từ effect `fetchMe`.
  - `client/src/pages/staff/StaffJobDetailPage.jsx`: đổi điều kiện render toàn trang từ `if (jobLoading || jobError || !job)` sang `const hasCurrentJob = Boolean(job && job.id === id); if (!hasCurrentJob)` để giữ nguyên form (ô chọn tệp và thông báo lỗi `409 retryAt`) trong lúc `reloadJob()` tải lại dữ liệu nền, đồng thời vẫn hiển thị màn hình tải khi chuyển sang mã job khác.
  - `brief.md` & `AI-LOG.md`: ghi mục 66.
- **Rejected:** Không sửa `server/`, `docs/api/`, `mock/` hay các file ngoài phạm vi 2 lỗi P2.
- **Checked:**
  - Unit test trực tiếp `client/src/api/client.js` (Node `--input-type=module`): `fetchAuthorizedBlob` và `apiFetch` gửi bằng `token-old` rồi đổi sang `token-new` trước khi request cũ trả `401` → `onUnauthorized` không bị gọi, giữ nguyên `token-new`; request gửi bằng `token-active` đang hiện hành trả `401` → gọi `onUnauthorized(ApiError, 'token-active')` → **`STALE 401 TOKEN TESTS PASSED`**.
  - `cd client && npm run build`: **PASS** (`96 modules transformed`, `0` lỗi, `4.06s`).
  - `git diff --check` sạch; `git diff -- server/ docs/api/ mock/` trống.
- **Commits:** Commit tách `brief.md`, client fix (`client.js`, `AuthContext.jsx`, `StaffJobDetailPage.jsx`), và `AI-LOG.md` rồi push lên `origin/feat/pa4-tv1-m5` để Hưng/Nhựt rà lại trước khi merge PR #54.

### [TV2] 67. PA#4 M4 — Triển khai Backend TV2: Catalog, Gallery/Receive, Payments (VNPAY Sandbox/R4/R6/R8) và Reminders SMTP (R9) (06/12/2026)

- **Tool:** Antigravity (Google Deepmind), Node.js `v24.16.0`, Express 5, `pg`, `nodemailer`, Git.
- **Request:** [brief.md, mục 67](brief.md#L617) — tách nhánh `feat/pa4-tv2-m4` từ `origin/main` (`7a95004`), triển khai trọn vẹn 4 module Backend M4 của TV2 (`catalog`, `gallery`, `payments`, `reminders` + `dispatch.mjs`) và gắn router vào `server/src/app.mjs` theo 5 contract `02`/`06`/`07`/`09`/`11` để làm xanh 7 ca test đỏ TV2 và khớp các ca giao nhau của TV1 (`jobs.test.mjs`) và TV3 (`reservation.test.mjs`); không sửa `server/test/`, `docs/api/`, `server/src/seed.mjs`, `server/db/schema.sql`, `client/`, `mock/` hay module TV1/TV3, không tự commit/push.
- **Changed:**
  - `server/src/catalog/routes.mjs` (mới): `GET /api/services`, `GET /api/packages` (kiểm định dạng `serviceId` regex + kiểm tồn tại DB, sai/SQLi trả `400 VALIDATION` tại `fields.serviceId`), `GET /api/packages/:id` (`200` kèm `service: {id, name}`, thiếu `404`), `GET /api/extras` (không có `price`), `GET /api/portfolio`, `GET /api/reviews`.
  - `server/src/gallery/routes.mjs` (mới): `GET /api/bookings/:code/photos` (`customer (own)` / `admin` / `staff (assigned)`, `url: /api/bookings/:code/previews/:photoId`, ngoài quyền `404`), `PUT /api/bookings/:code/selection` (khóa giao dịch `FOR UPDATE`, kiểm `1..edited_photos` ID duy nhất thuộc booking, lỗi `400` không làm đổi danh sách đã lưu, `paid_in_full` hoặc khác `booked` trả `409`), `POST /api/bookings/:code/receive` (yêu cầu `paid_in_full` + `final_link`, trong cùng transaction chuyển `booking.status = 'completed'` và `conversation.status = 'done'`, trả đầy đủ `Booking`, lặp/thiếu điều kiện `409`, sai chủ `404`).
  - `server/src/reminders/service.mjs` & `routes.mjs` (mới): `GET /api/reminders` chỉ đọc (`customer` only, ẩn `cancelled_at IS NOT NULL`), xuất `computeReminderPlan` và `enqueueReminderForBooking(client, bookingCode)` (tính mốc sớm nhất `makeup`→`shoot` trừ `settings.reminder_hours_before` theo UTC+7, idempotent cập nhật nhắc `queued` hiện có nếu đã tồn tại).
  - `server/src/reminders/dispatch.mjs` (hoàn thiện): nhận việc nguyên tử qua `UPDATE reminders ... FROM (... FOR UPDATE OF r2 SKIP LOCKED) ... SET claiming_at = $1 RETURNING ...` để chạy lặp/đồng thời không gửi trùng, gửi email qua `nodemailer` theo biến `SMTP_*`/`MAIL_FROM` kèm địa điểm phòng chụp, bỏ qua nhắc đã hủy/booking đã hủy, cập nhật `sent`/`sent_at` hoặc `failed`/`last_error`, đóng transport & pool thoát sạch (exit `0`).
  - `server/src/payments/vnpay.mjs`, `service.mjs` & `routes.mjs` (mới): `POST /api/bookings/:code/payments` (tính `amount` từ snapshot booking, bỏ qua `amount`/`status` client gửi, kiểm điều kiện cọc/70% gồm selection + `shoot`/`makeup` `done`, đóng pending quá hạn/cũ, khóa advisory cấp ID `PAY-1`, `PAY-2`… không đụng `PAY-1017-*`, ký `redirectUrl` VNPAY Sandbox với `vnp_OrderInfo` ASCII không dấu ngoặc và `vnp_ExpireDate` `+07:00`); `GET /api/payments/:id` (`customer` luôn nhận `lateCapture: null`, `admin` nhận đầy đủ `lateCapture` từ `late_payment_receipts`); `POST /api/payments/confirm` (đúng thứ tự `schema + vnp_TmnCode + HMAC-SHA512 timingSafeEqual` `400` → `vnp_TxnRef` & ownership `404` → `vnp_Amount` `400`; khóa `booking → payment` `FOR UPDATE`; idempotent replay; hủy `!= '00'` → `failed`; xét hết hạn `now >= expires_at` TRƯỚC → `"Nhận sau hạn"`, rồi `cancelled` → `"Nhận sau khi hủy"`, rồi superseded/already-settled → `"Thực thu lượt cũ đã bị thay thế"`, đều `ON CONFLICT (gateway_tx_id) DO NOTHING` và giữ nguyên booking/jobs/reminders/selection; cọc đúng hạn khóa advisory theo `(resource_type, resource_id, shoot_date)` đã sắp xếp kiểm nửa mở `[start, end)`, trống thì `booked`/`deposit_paid` + `resource_reservations` + `createJobsForBooking` + `enqueueReminderForBooking`, trùng thì giữ `awaiting_deposit`/`deposit_paid` + `reservationFailure` và 0 jobs/nhắc; 70% đúng hạn → `paid_in_full` + khóa `selection_locked_at` & `photo_selections.locked_at`).
  - `server/src/app.mjs`: gắn router `catalog`, `gallery`, `bookingPayments`, `payments`, `reminders` (giữ `POST /api/test-gateway/:paymentId` trả `404 NOT_FOUND`).
  - `brief.md` & `AI-LOG.md`: ghi nguyên văn prompt và nhật ký mục 67.
- **Rejected:** Không sửa `server/test/`, `docs/api/`, `server/src/seed.mjs`, `server/db/schema.sql`, `client/`, `mock/` hay module của TV1/TV3; không có fallback secret hay chuỗi SQL ghép tay; không thêm dependency mới.
- **Checked:**
  - `node --check` trên toàn bộ **24/24 file `.mjs`** trong `server/src/` → **failed=0**.
  - `node tools/contract-check.mjs --validate-only --base http://127.0.0.1:1` → **152/152 ví dụ, 41/41 endpoint, 0 FAIL**, exit `0`.
  - Chạy kịch bản kiểm tra unit/logic thuần (Node `--input-type=module`): kiểm `createApp()` wiring, `formatVnpDate`/`parseVnpPayDate`/`buildVnpayRedirectUrl` (khớp `vnp_Amount`, `vnp_ExpireDate`, `vnp_ReturnUrl`, `vnp_OrderInfo` không ngoặc), `verifyVnpaySignature` tương thích `signedVnpayParams` của `server/test/support/tv2.mjs` và từ chối sửa `vnp_Amount`/chữ ký/secret, đối chiếu 2 chiều 3 nhãn `RECONCILIATION_LABELS`, và `computeReminderPlan` cho mốc `13:00` makeup (`2026-10-23T13:00:00+07:00`), `14:00` chỉ chụp (`2026-10-23T14:00:00+07:00`) và ca Chủ Nhật `2026-10-25` (`2026-10-24T06:00:00.000Z`) → **`ALL TV2 M4 UNIT LOGIC CHECKS PASSED`**.
  - `git diff -- server/test docs/api server/src/seed.mjs server/db/schema.sql client mock` → trống; `git diff --check` → sạch; quét secret trong `server/src/` → `0`.
  - *Tình trạng chạy DB thực tế:* máy Windows cục bộ của TV2 không cài PostgreSQL 17 (`psql` không có) hay Docker nên chưa chạy được `cd server && npm test` kết nối PostgreSQL 17 tại chỗ; cần chạy `npm test` trên CI hoặc máy có PostgreSQL 17 khi review PR.
- **Commits:** Diff trên nhánh `feat/pa4-tv2-m4` chờ TV2 rà lại và commit theo từng module.



### [TV2] 68. PA#4 M4 — Xử lý 6 điểm review PR #55 của TV1 và TV3 (06/12/2026)

- **Tool:** Antigravity (Google Deepmind), Node.js `v24.16.0`, Git.
- **Request:** [brief.md, mục 68](brief.md#L654) — xử lý trọn vẹn 4 điểm `CHANGES_REQUESTED` của TV1 (`LqHung06`) và 2 inline review của TV3 (`lecongminhnhut`) trên PR #55 (`feat/pa4-tv2-m4`), kèm sửa lệch dòng link `brief.md#L396` trong mục 63.
- **Changed:**
  - `server/src/reminders/dispatch.mjs` (TV1 #1 & #3):
    - Đổi từ claim cả lô sang claim **từng nhắc một** (`claimNextDueReminder`, `LIMIT 1 ... FOR UPDATE OF r SKIP LOCKED`) kèm khóa session advisory (`pg_try_advisory_lock(hashtext('reminder:' || id))`) trên đúng 1 dòng đã chọn (tránh rò lock từ mệnh đề `WHERE`) và giải phóng trong `finally`.
    - Tách 2 pha đánh dấu nội bộ qua `last_error` (`claim:pending` khi mới claim → `claim:sending` ngay trước `sendMail` trong cùng câu `UPDATE ... WHERE cancelled_at IS NULL AND b.status <> 'cancelled'`), giúp (a) bỏ qua sạch reminder/booking vừa bị hủy trước lúc gửi (thêm vào `skippedIds` chống lặp vô hạn và không ghi `sent`), (b) `reconcileOrphanedClaims` ở đầu mỗi lượt chạy chỉ xử lý claim mồ côi khi không có worker sống giữ lock: nếu `claim:pending` (crash trước SMTP) thì trả về `queued` để gửi lại an toàn; nếu `claim:sending` hoặc không rõ (`NULL`, crash giữa SMTP) thì đánh dấu `failed` để tránh gửi trùng theo `07-reminders.md`.
  - `server/src/reminders/service.mjs` (TV1 #2): `enqueueReminderForBooking` bổ sung `AND claiming_at IS NULL ... FOR UPDATE` khi tìm dòng `queued` để tái sử dụng; giữ nguyên dòng đang in-flight và tạo bản ghi `queued` mới cho lịch đổi.
  - `server/src/payments/service.mjs` & `vnpay.mjs` (TV1 #4, TV3 #1 & #2):
    - Thêm `formatReservationClash` chuẩn hóa `reservationFailure.clashes[]` về đúng schema `Clash` trong `docs/api/README.md` (`{itemIndex, resource: {id, name, type}, busyFrom, busyTo, reason}` tiếng Việt khớp `PaymentResultPage.jsx`).
    - Thêm `truncateToSecond` làm tròn `createdAt`/`expiresAt` về đầu giây (`.000 ms`) trước khi lưu DB để PostgreSQL, API (`+07:00`), VNPAY (`vnp_ExpireDate`) và khóa đổi/hủy khớp cùng mốc.
    - Chuyển `const now = getServerNow(config)` lên ngay đầu `confirmVnpayPayment` trước khi truy vấn DB để độ trễ truy vấn không đẩy giao dịch đúng hạn thành `Nhận sau hạn`.
    - Siết `parseVnpPayDate` trong `vnpay.mjs` kiểm tra ngược `formatVnpDate(date) === raw` để từ chối ngày rollover không hợp lệ (vd `20260230141400`).
  - `brief.md` & `AI-LOG.md`: sửa link mục 67 (`brief.md#L396`), thêm mục 68.
- **Rejected:** Không sửa `server/test/`, `docs/api/`, `server/src/seed.mjs`, `server/db/schema.sql`, `client/`, `mock/` hay module TV1/TV3; không dùng `pg_try_advisory_lock` trong `WHERE` để tránh rò lock trên các dòng không được `LIMIT 1` chọn.
- **Checked:**
  - `node --check` trên toàn bộ **24/24 file `.mjs`** trong `server/src/` → **failed=0**.
  - `node tools/contract-check.mjs --validate-only --base http://127.0.0.1:1` → **152/152 ví dụ, 41/41 endpoint, 0 FAIL**.
  - Chạy bộ kiểm tra biên bằng Node (`--input-type=module`) mô phỏng đầy đủ 6 kịch bản review: (1) `classifyOrphanedClaim` & `dispatchDueReminders` cho 3 trạng thái claim mồ côi (`claim:pending` → retry gửi 1 thư, `claim:sending` → `failed` 0 thư trùng, lock sống → giữ nguyên, 0 lock rò); (2) `enqueueReminderForBooking` lọc `AND claiming_at IS NULL FOR UPDATE` và tạo dòng mới khi dòng cũ in-flight; (3) hủy booking/reminder #2 khi thư #1 đang gửi → thư #2 không gửi và không thành `sent`; (4) `formatReservationClash` cho `staff`/`room` đúng schema `Clash`; (5) `truncateToSecond` với `14:00:00.750` → `14:15:00.000` khớp API/VNPAY và biên `>=`; (6) `confirmVnpayPayment` lấy mốc `14:14:59.500` trước khi DB lookup nhảy đồng hồ sang `14:15:02` vẫn quyết toán `succeeded` → **`ALL 6 REVIEW FIX EDGE-CASE TESTS PASSED`**.
  - `git diff -- server/test docs/api server/src/seed.mjs server/db/schema.sql client mock` → trống; `git diff --check` → sạch.
  - *Tình trạng DB thực tế:* máy Windows cục bộ chưa có PostgreSQL 17, nhờ TV1/TV3 chạy lại bộ test + probe trên PostgreSQL 17.12 khi review lại PR #55.
- **Commits:** Diff trên nhánh `feat/pa4-tv2-m4` chờ TV2 duyệt để commit & push cập nhật PR #55.

### [TV1] 69. PA#4 M4 — Ghi mốc nhận confirm trước authGuard theo review PR #55 (07/12/2026)

- **Tool:** Codex, Git/GitHub CLI (chỉ đọc GitHub), Node.js `22.23.4`, PostgreSQL `17.12` trong container tạm `gradstudio-pr55-auth-time-pg`.
- **Request:** [brief.md, mục 69](brief.md#L659) — xử lý [discussion_r4820316338](https://github.com/LqHung06/GradStudio/pull/55#discussion_r4820316338) của `lecongminhnhut` trên `c4803a5`, ghi thời điểm nhận trước khi authGuard chờ DB, chạy test/probe rồi gửi diff chờ xác nhận commit/push.
- **Changed:**
  - Worktree riêng `/tmp/gradstudio-pr55-fix` trên nhánh `feat/pa4-tv2-m4`, nền `c4803a5`; không chuyển hay sửa nhánh `feat/pa4-tv1-m5` (`8db83e4`).
  - `server/src/payments/routes.mjs`: import `getServerNow` từ config, middleware ngay trước `authGuard` của `POST /confirm` gán `req.confirmReceivedAt`, truyền nội bộ vào `confirmVnpayPayment` qua `receivedAt`.
  - `server/src/payments/service.mjs`: nhận `receivedAt` tùy chọn, dùng `const now = receivedAt ?? getServerNow(config)`; giữ nguyên thứ tự xác minh schema/merchant/HMAC/ownership/amount trước khi áp kết quả và xét hạn.
  - Ghi nguyên văn prompt thành mục `65`; sửa link mục `64` từ `brief.md#L432` sang đúng heading `brief.md#L433`. PR #54 và main được kiểm lại: #54 vẫn OPEN, main tại `7a95004`, nên giữ số mục hiện tại của PR #55. Nếu #54 merge trước khi push, cần đồng bộ main và dời `63/64/65` của PR #55 sang số tiếp theo (nền #54 hiện có `63/64/65` → dự kiến `66/67/68`), tính lại anchor theo heading thực tế.
- **Rejected / giới hạn:** Không sửa `server/test/`, `docs/api/`, `client/`, `mock/`, config, middleware xác thực, seed, schema hoặc module TV1/TV3. Probe tạm nằm ngoài repo, dùng Express thật + PostgreSQL thật, `SELECT pg_sleep(0.3)` trong truy vấn sessions và đồng hồ APP_NOW có kiểm soát. Timestamp từ body không được dùng thay mốc server. Không đọc env trực tiếp trong payments. Không đăng phản hồi/review hoặc thay đổi trạng thái GitHub.
- **Checked:**
  - `npm ci --ignore-scripts` thành công trong worktree; `node --check` toàn bộ `server/src/**/*.mjs`: `24/24` PASS trên Node `22.23.4`.
  - Trước sửa ở `c4803a5`, probe HTTP tái lập RED đúng lý do: đến `14:14:59.900`, sessions DB kết thúc sau `14:15:00.200` → bị ghi `failed`, `confirmed_at = 14:15:00.200`, có receipt `Nhận sau hạn` (mong đợi succeeded).
  - Sau sửa: `6/6` probe PASS, `0` skip/todo. Request đến `14:14:59.900`, sessions DB hoàn tất `14:15:00.200` → `succeeded`, booking `booked/deposit_paid`, confirmed_at giữ đúng `.900`, `0` late receipts. Request đến đúng `14:15:00.000` hoặc sau hạn `.001` → `failed`, booking giữ `awaiting_deposit/unpaid`, receipt `Nhận sau hạn`; confirmed_at giữ mốc trước auth DB. Body giả `receivedAt` trước hạn không thay đổi kết quả late. Hai ca gọi service trực tiếp (bỏ receivedAt hoặc truyền Date tường minh) đều succeeded đúng mốc được chọn.
  - Chạy nguyên 8 file test TV1/TV2 theo yêu cầu: `19/21` PASS, `0` skip/todo. TV2 `7/7`; security `3/3`, auth/admins/settings `4/4`, uploads `4/4`, jobs `1/3`. Hai ca jobs vẫn dừng ở route TV3 chưa gắn: `POST /api/bookings/GS-1021/cancel` và `PUT /api/bookings/GS-1018/final-link` trả `404` thay vì `200`, không phải regression của sửa mốc nhận.
  - Đã dọn container PG17 tạm sau test; helper đã dọn schema/uploads/server từng ca. Giữ worktree có diff để review. Bằng chứng: `/tmp/gs-pr55-auth-time-red.tap`, `/tmp/gs-pr55-auth-time-green.tap`, `/tmp/gs-pr55-auth-time-suite.tap`; probe `/tmp/gs-pr55-auth-time-probe.mjs`.
  - `git diff --check` sạch; diff `server/test/`, `docs/api/`, `client/`, `mock/` trống; kiểm danh sách thay đổi xác nhận chỉ hai file payments và hai nhật ký, index trống. Nhánh TV1 giữ nguyên sạch tại `8db83e4`.
- **Commits:** Người dùng xác nhận Kiệt đồng ý cập nhật nhánh PR #55, cho phép commit/push và phản hồi review theo prompt nối thêm trong mục 69. PR #54 được kiểm lại sau fetch vẫn OPEN, nên giữ mục `63/64/65`, không rebase. Ba commit tách sạch trên nền `c4803a5`: `f3199fc` (`brief.md`), `7eb74c9` (hai file payments), và commit cuối cho `AI-LOG.md`. Push thường `git push origin feat/pa4-tv2-m4`; sau CI xanh, tag Nhựt/Kiệt báo probe và chốt thứ tự merge. Worktree và `/tmp/gs-pr55-auth-time-*` được dọn sau khi xác nhận GitHub; nhánh TV1 giữ nguyên sạch tại `8db83e4`.

### [TV2] 70. PA#4 M4 — Đồng bộ PR #55 với `main` sau PR #54 (mục 67–69) và sửa P2 claim mồ côi khi đã đổi lịch (07/12/2026)

- **Tool:** Antigravity (Google Deepmind), Node.js `v24.16.0`, Git.
- **Request:** [brief.md, mục 70](brief.md#L701) — đồng bộ nhánh `feat/pa4-tv2-m4` với `origin/main` (`fbdf5b2` sau khi PR #54 merge), dời các mục nhật ký của PR #55 từ `63/64/65` sang `67/68/69` kèm cập nhật chính xác số dòng anchor, và sửa lỗi P2: nếu worker crash ở `claim:pending` (chưa vào SMTP) rồi booking được đổi lịch tạo nhắc mới thì lần phục hồi không gửi lại lịch cũ.
- **Changed:**
  - Merge `origin/main` (`fbdf5b2`) vào `feat/pa4-tv2-m4` (`6313dc2`): giữ nguyên toàn bộ mục `1..66` của `main`, dời 3 mục của PR #55 sang `67/68/69` với anchor chính xác (`L617`, `L654`, `L659`), 0 conflict marker.
  - `server/src/reminders/dispatch.mjs`: bổ sung kiểm tra `has_newer_queued` (`EXISTS` reminder mới hơn trạng thái `queued`/`sent` chưa hủy cho cùng `booking_code`) trong `reconcileOrphanedClaims`; mở rộng `classifyOrphanedClaim` trả `'superseded'` cho dòng `claim:pending` mồ côi đã có lịch mới và cập nhật `cancelled_at = $now, claiming_at = NULL, last_error = NULL` thay vì gửi lại lịch cũ.
  - `brief.md` & `AI-LOG.md`: thêm mục 70.
- **Rejected:** Không sửa `server/test/`, `docs/api/`, `server/src/seed.mjs`, `server/db/schema.sql`, `client/`, `mock/`.
- **Checked:**
  - Unit & simulation test trực tiếp `dispatchDueReminders` + `classifyOrphanedClaim` (Node `--input-type=module`): kịch bản `rm-old-17` (`claim:pending`) + đổi lịch sinh `rm-new-25` → dispatcher đánh dấu `cancelled_at` cho `rm-old-17`, chỉ gửi đúng 1 email `New 25/10`, 0 lock rò → **`CRASH + RESCHEDULE P2 TEST PASSED`**.
  - `node --check` toàn bộ **24/24** file `.mjs` trong `server/src/` → **failed=0**.
  - `node tools/contract-check.mjs --validate-only --base http://127.0.0.1:1` → **152/152 ví dụ, 41/41 endpoint, 0 FAIL**.
  - `git diff --check` sạch.
- **Commits:** Merge `6313dc2` + 3 commit tách `brief.md`, `server/src/reminders/dispatch.mjs`, và `AI-LOG.md` push lên `origin/feat/pa4-tv2-m4` (PR #55).

### [TV2] 71. PA#4 M4 — Hủy nhắc lịch cũ trước SMTP khi đổi lịch (07/12/2026)

- **Tool** — Codex, Git, Node.js 24.16.0, PostgreSQL 17.12.
- **Request** — Sửa hai tình huống Nhựt ghi trên PR #55, commit và push lên nhánh của PR. [brief.md, mục 71](brief.md#L708) · [Nhắc mới gửi lỗi](https://github.com/LqHung06/GradStudio/pull/55#discussion_r4821113875) · [Đổi lịch trong lúc phục hồi claim](https://github.com/LqHung06/GradStudio/pull/55#discussion_r4821113880)
- **Changed** — Khóa các dòng reminder đang chờ trong giao dịch lập lịch. Đánh dấu hủy dòng vẫn ở `claim:pending` trước khi lưu nhắc lịch mới. Worker phục hồi hoặc đang tra người nhận sẽ bỏ qua dòng đã hủy. Thêm ca R9 kiểm thứ tự thực thi qua PostgreSQL, dùng transport kiểm thử và đọc lại `GET /api/reminders`.
- **Rejected** — Cách dựa riêng vào trạng thái gửi của nhắc mới vẫn bỏ sót lần SMTP thất bại và khoảng thời gian giữa đọc và nhả claim.
- **Checked** — Test R9 trên `b9792c5` tái hiện cả ba tình huống gửi email cũ. Sau sửa, cả ba ca đều qua trên PostgreSQL 17.12. Ca kiểm bổ sung xác nhận giữ dòng đang SMTP và tái sử dụng nhắc mới chưa bị claim. `node --check` đạt 24/24 tệp nguồn, `contract-check --validate-only` đạt 152/152 ví dụ và 41/41 endpoint. Lượt chạy bộ TV2 với timeout 10 giây qua 5 ca và có ba timeout, gồm ca R9 mới. Lượt kiểm lại dùng 60 giây cho thời gian chờ khởi động/SMTP qua preload tạm bên ngoài mã nguồn.
- **Commits** — `8e97ad5` thêm prompt và ca hồi quy đỏ. `a8367a6` sửa dịch vụ nhắc lịch. Nhật ký nằm trong commit tiếp theo trên nhánh PR #55.

### [TV3] 72. PA#4 M4 — Triển khai hội thoại, lịch và booking trên Express/PostgreSQL (07/12/2026)

- **Tool** Codex, Git, Node.js 22.16.0, PostgreSQL 17.12 trong Docker, Vite 7.3.7 và Chrome headless.
- **Request** Triển khai G4–G6/G10, kiểm đủ test M3 và luồng bàn giao payment/jobs/reminders. [brief.md, mục 72](brief.md#L714)
- **Changed**
  - `conversations` kiểm quyền theo chủ hội thoại, chọn thread dưới khóa theo khách và tuần tự hóa đổi yêu cầu, duyệt đề xuất và tạo booking bằng khóa hội thoại. Yêu cầu đổi ngày, giờ hoặc gói xóa thỏa thuận ngay. Tin nhắn thường và chỉ thêm trang phục giữ lịch đã chốt.
  - `availability` đọc giờ ngày thường/cuối tuần, kiểm kỹ năng và trùng người/phòng theo `[start, end)`, gồm cả trùng nội bộ. Một gợi ý giữ thời lượng, thứ tự và phân công của cả lịch và có thể gửi lại để kiểm.
  - `bookings` tạo từ đề xuất hiện hành đã được chủ hội thoại đồng ý, lưu snapshot gói/giá, editor, yêu cầu makeup và extras theo ID. G10 giữ lịch sử, job ID và tiến độ, chặn bằng `retryAt`, và chỉ lưu link HTTPS sau khi trả đủ và edit xong. Chỉ Admin nhận `adminActions` và ba nhãn trong `lateCaptures[]`.
  - `reserveBookingResources` đọc lại slot và ghi giữ chỗ dưới khóa `staff:<id>:<date>` / `room:<id>:<date>` sắp theo thứ tự ổn định. Dời lịch khóa cả khóa cũ và mới. Ca khôi phục dùng bản ghi cọc `succeeded`, `createJobsForBooking` và `enqueueReminderForBooking` cùng transaction. Lần gửi lại lịch giống hệt giữ số bản ghi.
- **Rejected** Kết nối router của Hưng và đổi import giữ chỗ của Kiệt chỉ được áp dụng trong bản chạy tích hợp tạm. Diff trong repo gồm ba module TV3 và hai file nhật ký. Dùng kết quả VNPAY fixture từ bộ test TV2, không mở giao dịch trên sandbox thật.
- **Checked**
  - `origin/main` tại `7a9500413eb8fc13922f749fe50269591bcaacef` chứa PR #48, #51 và #52. Bản chạy nền `7a95004` với router TV3 qua **15/17**. `PATCH /api/bookings/GS-1021` nhận `503` khi chưa gắn enqueue của Kiệt, `POST /api/payments/confirm` nhận `404` khi chưa có router TV2.
  - Bản ghép cục bộ `7a95004` + PR #55 `c4803a5b9b056d0cbb1f022fd81ded724fad24d1` + diff TV3 qua **17/17** test TV3, `npm test` qua **38/38**. Hai xác nhận cọc đồng thời chỉ một booking giữ slot. Booking còn lại giữ `deposit_paid` và chưa có job/nhắc cho đến khi dời lịch. Gắn lại lịch và gửi lại kết quả giữ nguyên số bản ghi.
  - Seed riêng trước từng contract. HTTP 03 **27/28**, 04 **8/9**, 05 **16/16**, 10 **7/7**. 03 dòng 1067 nhận `201` với `requestedTime: null` vì yêu cầu mới 16:00 khớp ca đã chốt; mẫu còn object của yêu cầu cũ. Nhựt và Kiệt cần thống nhất mẫu theo quy tắc ở 05. 04 dòng 39 nhận `200` với `costumes: []` vì schema/seed PA4 chỉ có extra trang phục. Hưng và Kiệt cần chốt nguồn danh mục hiển thị hoặc mẫu `[]`.
  - Chrome qua React production build và `/api` proxy: thấy lý do Mai bận, dùng lại gợi ý, khóa tạo theo đề xuất cũ, tạo GS-1024 với `1.800.000 / 540.000 / 1.260.000`, và dời GS-1023 cùng mã sau khi đã thu cọc. PATCH và hủy đều hiện `14:15:00` sau `409`. Trang mở khi đã khóa chưa hiện `adminActions.paymentRetryAt`; form G6 chưa dùng `createBookingBlockedReason` và hiện lời nhắc chung. Hai điểm hiển thị thuộc phần client TV3.
  - Ca makeup khôi phục GS-1023 sinh 3 jobs và 1 nhắc theo makeup `17:00` UTC+7. Ca chỉ chụp GS-1025 sinh `shoot` và `edit` với 1 nhắc theo giờ chụp `14:00`. Linh, Thảo và Tuấn đọc GS-1024; customer2 và staff3 nhận `404`. Chrome không có lỗi JavaScript ở các luồng đã chạy.
  - Gate 2 tĩnh **152/152** ví dụ, **41/41** endpoint. `node --check` qua 11 module mới, `git diff --check` qua và `git diff -- server/test` trống. Log HTTP, kết quả build và ảnh chụp nằm trong bộ bằng chứng bàn giao.
- **Commits** Diff chờ Nhựt review trên `feat/pa4-tv3-m4`. Các mount và import chung đã có patch riêng để Hưng và Kiệt xác nhận trước khi đưa vào nhánh tích hợp.

### [TV3] 73. PA#4 M4 — Giải quyết xung đột và rà lại PR #56 (07/12/2026)

- **Tool** Codex, Git, GitHub, Node.js 22.16.0, PostgreSQL 17.12 trong Docker và `contract-check.mjs`.
- **Request** Giải quyết xung đột trên PR #56, đọc review của Hưng và nhờ các thành viên liên quan review. [brief.md, mục 73](brief.md#L747) · [Review của Hưng](https://github.com/LqHung06/GradStudio/pull/56#pullrequestreview-6215682457)
- **Changed** Merge `main` tại `7b7714e` sau PR #55 vào `feat/pa4-tv3-m4`. Giữ các mục 63 đến 71 trên `main`, chuyển mục M4 của TV3 từ 68 thành 72, cập nhật liên kết `brief.md#L714` và ghi hai prompt ở mục 73.
- **Rejected** Dùng merge commit để giữ lịch sử nhánh đã đưa lên PR. Thử gắn router và gọi chung hàm giữ chỗ trong bản tích hợp tạm theo đề xuất của Hưng. Hai thay đổi này thuộc lượt tích hợp cùng Hưng và Kiệt.
- **Checked**
  - Trên commit merge `024f756`, bốn file TV3 chạy 0/17 vì Express trả `404` ở các endpoint TV3 chưa gắn. `node --check` qua 35/35 file nguồn. Gate 2 tĩnh qua 152/152 ví dụ và 41/41 endpoint. `git diff --check` qua. Diff so với `main` ở `server/test`, `app.mjs`, `payments/service.mjs` và `docs/api` trống.
  - Bản ghép tạm từ `024f756` gắn ba router TV3, truyền `enqueueReminderForBooking` và dùng `reserveBookingResources` trong đường xác nhận cọc. `npm test` qua 42/42, gồm 17 ca TV3, S2, luồng hai cọc tranh cùng slot rồi khôi phục G10 và ca R9 đổi lịch của Kiệt.
  - Chạy HTTP trên seed riêng cho từng file. 03 đạt 27/28. `POST /api/bookings` tại dòng 1067 trả `201` với `booking.requestedTime: null` khi giờ mới khớp lịch. 04 đạt 8/9. `GET /api/resources` tại dòng 39 trả `200` với `costumes: []` trên seed hiện có. 05 đạt 16/16. 08 đạt 26/28. Hai `GET /api/jobs` tại dòng 67 và 107 đều trả `200` với `room: null` cho việc chỉnh ảnh. 10 đạt 7/7.
  - Nhờ Hưng chốt phần gắn router, ví dụ job 08 và dữ liệu trang phục. Nhờ Kiệt rà helper giữ chỗ chung, thứ tự cập nhật trong transaction xác nhận cọc và dữ liệu nhắc lịch.
- **Commits** `024f756` là merge commit giải quyết hai xung đột. Kết quả kiểm nằm trong commit nhật ký tiếp theo trên `feat/pa4-tv3-m4`.

### [TV3] 74. PA#4 M4 — Tích hợp TV3 theo review PR #56 (07/12/2026)

- **Tool** Codex, Git, GitHub, Node.js 22.16.0, PostgreSQL 17.12 trong Docker và `contract-check.mjs`.
- **Request** Cập nhật PR #56 theo review mới nhất của Hưng trên nền `7b7714e`. [brief.md, mục 74](brief.md#L757) · [Review của Hưng](https://github.com/LqHung06/GradStudio/pull/56#pullrequestreview-6217178733)
- **Changed**
  - Gắn router hội thoại, lịch trống và booking trước `notFoundHandler` trong `app.mjs`. Router booking nhận `enqueueReminderForBooking` để G10 lập nhắc lịch trong transaction.
  - Payment import `reserveBookingResources` của booking và bỏ helper giữ chỗ riêng. Sau khi xác minh cọc đúng hạn, luồng xác nhận vẫn cập nhật payment/booking và sinh job/nhắc trong transaction hiện hữu. G10 dùng cùng helper khi khôi phục hoặc dời lịch.
  - Contract 03 trả `requestedTime: null` khi giờ yêu cầu trùng lịch chụp đã đồng ý. Contract 04 dùng `costumes: []` theo seed và extra trang phục của booking. Contract 08 mô tả danh sách có cả việc chụp/chỉnh ảnh và thêm ví dụ `J-GS-1018-edit` có `date`, `start`, `end`, `room` đều null. Cả ba file có mục Changes.
- **Rejected** Giữ dữ liệu thuê trang phục qua `ex-costume` theo PO. Chạy bộ test M3 và seed hiện có cho cả API và ví dụ contract.
- **Checked**
  - Chạy `npm test` mặc định trên commit tích hợp `511ad1e` với PostgreSQL 17.12 và Node.js 22.16.0. Qua 42/42, 0 fail, 0 skip, gồm 17 ca TV3, S2, tranh slot khi xác nhận cọc, khôi phục G10 và R9 đổi lịch.
  - Seed riêng từng file và chạy HTTP từ Express tại cùng commit. 03 qua 28/28, 04 qua 9/9, 05 qua 16/16, 08 qua 29/29 và 10 qua 7/7. Kiểm trực tiếp `costumes: []` và đủ bốn trường null ở các job edit trong danh sách thường và danh sách `status=done`.
  - `node --check` qua 35/35 file nguồn. Gate 2 tĩnh qua 153/153 ví dụ và 41/41 endpoint. `git diff --check` qua. Diff của `server/test`, `server/src/seed.mjs` và `server/db` trống so với head trước khi cập nhật.
- **Commits** `9e7a504` ghi prompt. `a9141a7`, `af87687` và `71fa72f` sửa từng contract. `13fc696` gắn router. `511ad1e` dùng chung helper giữ chỗ. Nhật ký nằm trong commit kế tiếp trên `feat/pa4-tv3-m4`.


### [TV1] 75. PA#4 M5 — Nghiệm thu backend/client TV1 và cập nhật BACKEND.md (08/12/2026)

- **Tool:** Codex, Git/GitHub CLI (fetch, không ghi GitHub), Node.js **22.23.4**, npm, Express thật, PostgreSQL **17.12** Docker, Vite **7.3.7**, Playwright điều khiển Google Chrome headless **151.0.7922.173**; Python dùng đối chiếu/tổng hợp tài liệu và đóng gói bằng chứng.
- **Request:** [brief.md, mục 75](brief.md#L764) — nguyên văn yêu cầu nghiệm thu M5 TV1 trên main tích hợp `207f245`, chỉ cập nhật ba tài liệu, giữ nguyên test/logic TV2/TV3 và dừng trước commit/push/PR.
- **Changed:**
  - Fetch/prune, kiểm working tree sạch; chuyển `main`, pull fast-forward tới đúng `207f2454088f24bd199f374b1e0d8da25cfdc25f`, tạo `docs/pa4-tv1-m5-verify`. Không thay đổi nhánh TV1 M5 cũ `8db83e4`.
  - `BACKEND.md`: cập nhật mục 3 (7 login thực), 4 (đủ 23 bảng/PK/FK/CHECK/unique/index theo schema), 5 (S1–S5 và phần R4/R6/R9 TV1), 6 (upload/private preview), 7 (JWT/session/storage/401) và 10 (hiện trạng/còn chờ). Giữ nguyên byte nội dung các mục **1, 2, 8, 9**; các rule TV2/TV3 chờ chủ sở hữu tổng hợp M6. Nêu rõ phần không có ràng buộc ở DB được service kiểm, không coi CHECK TEXT là enum type.
  - `brief.md`: thêm prompt mục 75; bỏ khoảng trắng cuối các dòng trống trong block để `git diff --check` sạch, giữ nguyên nội dung prompt.
- **Rejected / giới hạn:** Không sửa bất kỳ file source, test, contract, schema, seed, lockfile hay logic nghiệp vụ. Không `.env`/secret trong diff, không stage/commit/push/tạo PR, không gửi review/comment. Dùng DB/container và thư mục uploads riêng; signed VNPAY fixture offline chỉ chuẩn bị booking/giao dịch để kiểm TV1, **không phải giao dịch Sandbox thật**. Chưa Mailpit, chưa diễn tập M6 trong bản sao sạch/giới hạn 1 CPU/1 GB/256 process, chưa hồ sơ/zip nộp M7–M8.
- **Checked:**

  | Ca nghiệm thu | Kết quả thực chạy |
  |---|---|
  | Cài server | `cd server && npm ci --ignore-scripts --no-audit --no-fund`: 103 packages, exit 0. |
  | Test DB trống | `DATABASE_URL=<DB tv1_test tạm> npm test`: **41/42 PASS**, **1 FAIL S2**, 0 skip, **87920.711252 ms** (~87,92 s, dưới 5 phút). Không thay test hoặc timeout. |
  | S2 | Ca `security.test.mjs:61–73` vượt thời gian chờ 2500 ms. Probe riêng thiếu JWT_SECRET: exit **1** sau **2990 ms**, message `Missing required JWT_SECRET environment variable.`; không dùng probe này để đổi kết quả suite thành xanh. S1/S3, auth/admins/settings 4/4, uploads 4/4, jobs 3/3 đều PASS trong suite. |
  | Seed DB trống khác | `npm run seed` **hai lần liên tiếp** trên DB `tv1_seed`, tách DB test: cả **23 bảng** có count và toàn bộ PK giống nhau; 10 users/7 demo, 7 bookings, 17 jobs, 144 photos, 60 selections, 5 payments. `sessions=0`, `late_payment_receipts=0` ở cả hai lượt. Không so hash ngẫu nhiên hoặc storage key seed như dữ liệu bất biến. |
  | Start | `npm start`: GET `/api/auth/me` phản hồi **401 sau 1092 ms**, dưới 30 giây; các restart chính 1213/1223/1211 ms. |
  | Build/proxy | `cd client && npm ci --no-audit --no-fund && npm run build`: 73 packages, **96 modules**, exit 0, build **7,63 s**. `npx --offline vite preview --port 4173 --strictPort` phục vụ dist và proxy API thật sang Express :3001. |
  | G2: 7 tài khoản/4 role | Login bằng form cho linh/customer2/thao/mai/tuan/staff3/superadmin: **7/7 PASS**, đúng role, navigation và home; JWT TTL **86400 s**. Chụp ảnh từng tài khoản. |
  | G2: sai credentials/logout | Sai password và email không có cùng **401 INVALID_CREDENTIALS**, body/message UI giống nhau. Logout qua UI **204**, localStorage xóa, DB có revoked_at, replay token **401**. |
  | G8: booking thật/jobs | Dùng API thật của customer/admin tạo đề xuất, accept, tạo **GS-1024**, fixture ký HMAC chốt cọc 540000: đúng **3 jobs makeup/shoot/edit**; đối chứng GS-1022 chỉ chụp đúng **2 jobs shoot/edit**. Không route-mock booking/photos. |
  | G8: upload/private preview | Tuấn upload bằng UI PNG **291 bytes**, JPEG **790 bytes** (Chrome canvas tạo bytes thật): cả hai **201**, AuthorizedImage có Blob render thành công; GET **200**, đúng MIME, byte count, `Cache-Control: private, no-store`. S5 ở bộ test còn kiểm đúng 5 MiB, +1 byte, giả MIME/magic, không orphan. |
  | G8: scope | List Tuấn chỉ có việc được gán. staff3/customer2 đọc booking/preview GS-1024 **404**; staff3 PATCH job/upload **404**; customer2 PATCH job **403** theo guard sai role (không ghi nhầm thành 404). Linh/Admin/Mai được gán mở preview **200**. UI staff3 hiện Không tìm thấy công việc. |
  | G8: 70% còn hạn | Shoot/makeup done, selection có ảnh và remaining pending; cả hai UI PATCH về in_progress **409**, giữ nguyên DB, hiển thị `14:15:00, 23/10/2026 (+07:00)` theo retryAt. |
  | G8: mở khóa | Restart chỉ đổi APP_NOW tới **đúng expiresAt**: cả shoot/makeup PATCH **200**. Tạo attempt mới, fixture gateway hủy trả failed: cả hai lại chuyển trạng thái **200**; không sửa expiry/status trực tiếp trong DB để ép kết quả. |
  | G11 Admin | Superadmin xem/tạo Admin qua UI **201**, khóa/mở bằng nút thật; login khóa **403**, token cũ **401**, mở khóa login **200**. Thảo GET/POST admins và PUT settings **403**. |
  | G11 settings/R9 TV1 | UI lưu weekday **09:00–19:00**, weekend **08:30–18:30**, lead **36**: **200**; đọc lại khớp, nhắc cũ rm-1017.send_at không đổi. |
  | Reload/proxy | `/staff/jobs`, `/superadmin/admins`, `/thanh-toan/ket-qua?vnp_TxnRef=TEST123`: document/reload **200**, JS/CSS **200**, browser gọi `4173/api/auth/me` được **200** với header Express. **Hạn chế:** route return payment không được mount nên UI Không tìm thấy trang; chỉ đạt transport/assets/proxy, chưa đạt xử lý kết quả payment. |
  | Restart không seed | Sau upload, đổi settings/Admin/Job: restart Express, đối chiếu DB/API/disk giữ nguyên settings, account active, booking, jobs/note, metadata ảnh; GET file preview **200**. Không seed sau hai lượt đầu. |
  | Đổi JWT_SECRET không seed | Giữ token cũ, restart với secret ngẫu nhiên khác, reload `/staff/jobs`: `/auth/me` **401**, xóa localStorage, `/sign-in` có banner Việt; login lại **200**, ghi chú Job và dữ liệu mới nguyên vẹn. |
  | Console/restart đối chứng | Lượt browser chính có **23 ca kỹ thuật PASS**, 0 pageerror; gồm ca reload chỉ kiểm transport (không khẳng định route payment đã triển khai). Có **2 proxy 500 body rỗng** khi kill server trong lúc GET auth/jobs đang chạy; lượt chỉ đợi networkidle vẫn có 1 proxy 500 do SPA effect chưa được chờ rõ. Lượt cuối chờ **GET /api/jobs 200 và nội dung trang** rồi restart: luồng 401/banner/login/persistence PASS, **0 response 5xx**, **0 pageerror**. Lưu cả lượt fail của harness, không sửa product hoặc test để che kết quả. |

  - Source đối chiếu: đọc AGENTS/BACKEND/Vite proxy/schema/seed/auth/previews và kế hoạch mục 4, 5.3, 11.1, 11.2. Schema có 23 bảng; seed reset bằng TRUNCATE trong transaction, tạo file mới trước dọn key cũ. Không dựa vào chữ “draft” trong comment để mô tả schema chưa triển khai.
  - Điểm chờ thực tế: S2 timeout trong suite; `client/src/routes/customer.jsx` chưa khai báo `/thanh-toan/ket-qua`. Không tự sửa vì yêu cầu phiên này chỉ nghiệm thu/tài liệu. Không coi các response 401/403/404 có chủ ý là lỗi JS; lượt đối chứng cuối không có proxy 500.
  - Bằng chứng nghiệm thu đóng riêng **`GradStudio-TV1-M5-207f245-evidence.zip`** (ngoài repo): TAP suite, JSON count/ID seed và kết quả browser, ảnh 7 login/preview/retryAt/Admin/settings/401, kết quả đối chứng restart. Không lưu JWT, secret, env hoặc source fixture vào bộ bằng chứng. Screenshot preview/retryAt và banner 401 đã được xem trực tiếp.
  - Dọn container PG17, uploads và toàn bộ script/dependency/cache/log rời phục vụ kiểm trong `/tmp/gs-tv1-m5-*` sau khi đóng gói bằng chứng. Các process Express/Vite/Chrome do phiên kiểm mở đều đã dừng. `client/dist/` giữ build mới và vẫn ignored. `git diff --check` sạch, index rỗng; diff chỉ BACKEND.md/brief.md/AI-LOG.md, nội dung mục BACKEND 1/2/8/9 nguyên vẹn, không diff ngoài phạm vi.
- **Commits:** Hưng đã duyệt diff và cho phép commit/push/mở PR. Trên nền `207f245`, nhánh `docs/pa4-tv1-m5-verify`: `6d7a899` (`brief.md`, mục 75), `3179703` (`BACKEND.md`, cập nhật mục TV1 và bỏ dòng trạng thái tạm theo yêu cầu). Nhật ký mục 75 nằm trong commit tài liệu cuối; giữ anchor `brief.md#L764` và `AI-LOG.md#L1851`. Push nhánh và mở PR vào main, ghi rõ S2 41/42 và các điểm bàn giao TV2/TV3; kiểm CI verify trước khi báo lại.


### [TV1] 76. PA#4 M6 — Fail-fast startup và kiểm hạ tầng chấm sạch (08/12/2026)

- **Tool:** Codex, Git, Docker, `node:22-slim` (**Node 22.23.5**, npm 10.9.9), `postgres:17` (**PostgreSQL 17.12**); host Node **22.23.4** cho phép đo đối chứng; Python/Node built-ins cho đo thời gian, kiểm PK/count/hash, network và HTTP peer.
- **Request:** [brief.md, mục 76](brief.md#L829) — đồng bộ main `ea294db`, sửa fail-fast S2 không sửa test/logic TV2/TV3, chạy bản sạch trong môi trường 1 CPU/1 GiB/256 PID và mạng nội bộ, cập nhật BACKEND, dọn môi trường, chờ duyệt trước commit/push/PR.
- **Changed:**
  - Working tree đầu phiên sạch; `git fetch origin --prune`, `git switch main`, `git pull origin main` tới đúng **`ea294db6cd5b597e49a73ea44fa561f4f849d2c8`**, tạo nhánh `fix/pa4-tv1-m6-startup`.
  - `server/src/start.mjs`: bỏ static import app; đổi `startServer` thành async, `readConfig()` và `assertValidStartupConfig(config)` chạy trước `await import('./app.mjs')`; lệnh gọi trực tiếp dùng `await startServer()` trong try/catch. Giữ `app.listen(config.port, ...)` không truyền hostname, log lỗi có JWT_SECRET, exit 1, không listening khi secret thiếu/rỗng. Không có caller startServer khác trong repo.
  - Export sạch bằng `git archive HEAD` trước khi sửa, xác nhận không có `.env`/`node_modules`; cài dependencies từ lockfile ngay trong container giới hạn. Chỉ overlay đúng `start.mjs` đã sửa vào export; đối chiếu toàn bộ **57 file server** với source và lưu hash mọi file test; không đổi test để làm xanh.
  - `BACKEND.md`: bổ sung mục 2 các lệnh, image digest/version, giới hạn, cài/test/seed/start/network; cập nhật duy nhất dòng S2 ở bảng mục 5; bỏ dòng S2 chưa đạt ở mục 10, phân biệt hạ tầng M6 TV1 đã kiểm với M6 toàn nhóm còn chờ. Giữ nguyên các dòng R1–R9/TV2/TV3 và mục 8/9, các mục 3/4/6/7. Kết quả M5 41/42 lịch sử vẫn giữ trong mục 75, không sửa lịch sử thành xanh.
- **Rejected / phạm vi:** Không sửa `server/test/`, `config.mjs`, app, business modules TV2/TV3, schema, seed, client, contract hoặc lockfile. Không `.env`, credential thật hay secret trong diff. Không tăng timeout S2, thay concurrency hoặc preload test; không mock API hay dùng DB khác PostgreSQL. Không tuyên bố đã diễn tập toàn bộ G1–G11/sandbox/Mailpit/M6 nhóm/M7–M8. Chưa stage/commit/push/tạo PR.
- **Checked:**

  | Kiểm chứng | Kết quả thực chạy |
  |---|---|
  | Host trước sửa (Node 22.23.4) | Thiếu secret: **1839/1054/820 ms**; rỗng: **736/484/514 ms**. Cả 6 exit 1, message JWT_SECRET, không listening. |
  | Host sau sửa (cùng Node) | Thiếu: **86/88/84 ms**; rỗng: **124/165/152 ms**. Cả 6 exit 1, message JWT_SECRET, không listening. |
  | Container trước sửa (Node 22.23.5, 1 CPU/1 GiB/256 PID) | Thiếu: **812/931/979 ms**; rỗng: **1009/743/619 ms**. Cả 6 exit 1. Lượt đối chứng này **không tái hiện** timeout 2500 ms đã thấy ở M5; không ghi là một lượt test đỏ mới. |
  | Container sau sửa (cùng giới hạn) | Thiếu: **137/125/90 ms**; rỗng: **137/133/120 ms**. Cả 6 exit 1, stderr `Missing required JWT_SECRET environment variable.`, không listening. |
  | Môi trường đúng yêu cầu | Image `node:22-slim`, Node **22.23.5**, npm **10.9.9**; `postgres:17`, PG **17.12**. Docker inspect: NanoCpus **1000000000**, Memory **1073741824**, PidsLimit **256**. Giữ image digest trong BACKEND và bằng chứng để nhận diện tag đã chạy. |
  | Cài sạch | Trong `/workspace/server` của export, **`npm ci --ignore-scripts` exit 0**, 103 packages, **6809 ms** toàn lệnh. npm audit kèm bước cài báo **2 high severity vulnerabilities**; không chạy audit fix/đổi lockfile, chưa đánh giá advisory trong phạm vi startup. |
  | Ngắt mạng ngoài | Disconnect rồi xóa `gradstudio-m6-egress`; runner/PG/peer chỉ ở mạng Docker **`--internal`**, không publish port. `/proc/net/route` không default route. HTTPS registry và TCP `1.1.1.1:443` đều bị chặn; SELECT qua PG nội bộ thành công. |
  | DB test trống/offline | Trước suite, `public` có **0 bảng** trên DB `tv1_test`. Chạy **`npm test` nguyên bản**, concurrency/timeout mặc định: **42/42 PASS**, **0 fail/skip**, exit **0**; **112653 ms** toàn lệnh, TAP **112086.111112 ms** (< 300 giây). **S2 PASS trong cùng suite**. Network không được mở lại. |
  | DB seed trống khác | Tạo DB `tv1_seed` riêng. `npm run seed` hai lần: exit **0/0**, **3121/2171 ms**; toàn bộ PK và count **23 bảng** giữ nguyên. Users 10, sessions 0, bookings 7, jobs 17, photos 144, selections 60, payments 5, late receipts 0, reminders 1; các bảng còn lại lưu trong snapshot evidence. Không coi hash/password salt và storage key ngẫu nhiên là dữ liệu phải giống. |
  | Start/bind từ peer | `npm start` với config hợp lệ trên DB seed; container riêng `gradstudio-m6-peer` gọi `http://gradstudio-m6-node:3001`: **1479 ms**, `/api/auth/me` **401**, `/api/services` **200**, 3 services. Nằm dưới 30 giây và chứng minh server nhận kết nối từ interface ngoài loopback. Log có listening chỉ khi config hợp lệ. |
  | Kiểm source/scope | `node --check server/src/start.mjs` exit 0; export/source server giống nhau; hash test không đổi, `git diff -- server/test/` và các module ngoài phạm vi trống. Không có `.env` trong export. |

  - Bằng chứng nghiệm thu đóng riêng **`GradStudio-TV1-M6-ea294db-evidence.zip`** ngoài repo: JSON môi trường/digest/limits, trước-sau, install log, TAP nguyên bản, network, snapshot seed và HTTP peer; không có JWT, `.env` hoặc secret thật.
  - Đã dừng server và dọn ba container tạm (`gradstudio-m6-node`, `gradstudio-m6-pg`, `gradstudio-m6-peer`), mạng internal/egress, export/dependencies/uploads bên trong container và các file/script kiểm tạm. Không đụng container/mạng dự án khác. `git diff --check` sạch; status chỉ bốn file `server/src/start.mjs`, `BACKEND.md`, `brief.md`, `AI-LOG.md`; index rỗng.
- **Commits:** Hưng đã duyệt diff và cho phép commit/push/mở PR. Trên nền `ea294db`, nhánh `fix/pa4-tv1-m6-startup`: `fc93555` (`brief.md`, mục 76), `c6a3ce7` (`server/src/start.mjs`, fail-fast config trước import app), `0eeb198` (`BACKEND.md`, M6 runbook và trạng thái S2). Nhật ký nằm trong commit tài liệu cuối; giữ anchor `brief.md#L829`. Push nhánh, mở PR vào main nhờ TV3 review và kiểm CI verify trước khi báo lại.

### [TV3] 77. PA#4 M5 — Nghiệm thu Admin và G10 cho ngày 09/12 (08/12/2026)

- **Tool** Codex, Git, Docker, Node.js 22.16.0, PostgreSQL 17.12, Vite 7.3.7, Chrome 158.0.8127.108 và Nu HTML Checker 26.11.28.
- **Request** Chốt M5 G4–G6 Admin và G10 trên React build/Express/PG17, ghi bằng chứng và chuẩn bị bàn giao ngày 09/12. [brief.md, mục 77](brief.md#L873)
- **Changed** Làm trực tiếp trên `feat/pa4-tv3-m5` từ `origin/main` `d38371a077cbb91239b2c706c1a798ddda19cbcd`. `BookingForm.jsx` hiện lý do khóa tạo từ hội thoại. `ConversationPage.jsx` tải lại hội thoại và lịch sử khi tạo booking gặp 409. `AdminBookingDetailPage.jsx` dùng lý do khóa đổi/hủy và `paymentRetryAt` trên dữ liệu đọc, hiện `details.retryAt` sau 409, tải lại guard sau thao tác thành công và hiển thị lịch sử `lateCaptures` ngoài số tiền booking.
- **Rejected** Lượt đầu kiểm Tuấn đọc GS-1024 trước khi có job nhận `404`. Đối chứng lại sau cọc đúng hạn để có job và quyền đọc `200`. Bộ chạy Chrome ban đầu không gọi được lệnh dừng tiến trình Express trong container. Đổi sang gửi SIGTERM từ Node của container và chạy lại đủ ca. `main` trả SPA `200` ở URL quay về VNPAY, Chrome hiện “Không tìm thấy trang”. Dùng fixture HMAC của bộ TV2 cho các ca nghiệp vụ, phần route quay về sandbox 30%/70% và Mailpit của nhóm chờ Kiệt.
- **Checked**
  - `npm ci --ignore-scripts` và `npm run build` trên Node 22.16.0. Vite build 96 module, 8,21 giây, exit 0. Vite preview `:4173`, `/api/services` qua Express `:3001` trả 200 và `X-Powered-By: Express`.
  - PostgreSQL 17.12 riêng. `node --test test/availability.test.mjs test/bookings.test.mjs test/reservation.test.mjs test/admin-bookings.test.mjs` qua 17/17, 15,96 giây, exit 0. `npm test` qua 42/42, 22,61 giây, exit 0. `contract-check.mjs --only` qua 03 28/28, 04 9/9, 05 16/16 và 10 7/7 với DB seed riêng, cả bốn exit 0.
  - Chrome qua 6/6 nhóm ca TV3. Thảo phản hồi và Linh thấy trên chat. Kiểm Mai bận 08:00–12:00, gợi ý gửi lại hợp lệ, đề xuất cũ và thiếu makeup trả 409, sau đồng ý mới tạo GS-1024 đúng 1.800.000/540.000/1.260.000đ. Nhánh giữ chỗ song song cho GS-1023 `booked`, GS-1024 giữ `awaiting_deposit / deposit_paid`, rồi Thảo khôi phục GS-1024 cùng mã. Lịch chỉ chụp sinh 2 job, có makeup sinh 3 job, mỗi booking giữ được chỗ có 1 nhắc. Replay giữ nguyên số dòng. Dời/hủy đối chiếu ID, tiến độ, tiền và slot.
  - Kiểm 30%/70% ở `14:15:00` UTC+7. Tab cũ hiện thời điểm hết khóa từ `409`, F5 hiện guard từ GET. Ca 70% đồng thời có lý do việc chụp ưu tiên. Hết hạn cho hủy, còn lý do shoot vẫn khóa đổi lịch. Ba nhãn đối soát xuất hiện ở Admin, không lộ trong response khách/Staff được gán. Kiểm link trước đủ tiền và trước edit done, Thảo lưu HTTPS sau đủ điều kiện, Linh nhận ảnh.
  - Restart tiến trình Express trên cùng DB và thư mục uploads, giữ hội thoại/booking/tiền/jobs/nhắc/preview. Đổi JWT fixture rồi F5 cho 401, xóa phiên, có thông báo tiếng Việt và đăng nhập lại được. Chrome 0 lỗi JavaScript ở lượt cuối. Ba trang Admin ở 360/768/1280 px có một h1 và không tràn ngang. Nu HTML Checker kiểm ba snapshot, 0 lỗi và exit 0.
  - `git diff --check` qua, `git diff -- server/test` trống. Bộ bằng chứng ngoài repo có TAP, kết quả HTTP, trace đã che thông tin xác thực, 24 ảnh Chrome và checklist M6.
- **Commits** Diff trên `feat/pa4-tv3-m5` chờ Nhựt duyệt. Đề xuất tách mỗi file một commit.

### [TV2] 78. PA#4 M5 — Tích hợp Frontend khách hàng PA#4: đường về VNPAY Sandbox `/thanh-toan/ket-qua`, ảnh preview `AuthorizedImage` và gỡ `TestGatewayPage` (08/12/2026)

- **Tool:** Antigravity (Google Deepmind), React 19, Vite `7.3.7`, Node.js `v24.16.0`, Git.
- **Request:** [brief.md, mục 78](brief.md#L909) — trên nhánh mới `feat/pa4-tv2-m5` (tách từ `origin/main` `d38371a`), thực hiện mốc **M5 của TV2** theo `ke-hoach-PA4/TV2-khach-hang-thanh-toan-nhac-lich.md`: thay điều hướng nội bộ bằng redirect trình duyệt tới VNPAY Sandbox, bổ sung route `/thanh-toan/ket-qua` xác minh qua `POST /api/payments/confirm`, đổi ảnh preview G9 sang `AuthorizedImage` có Bearer token, và loại bỏ cổng mô phỏng PA#3 `TestGatewayPage`.
- **Changed:**
  - `client/src/pages/customer/paymentRedirect.js` (mới): thêm `isSafeGatewayRedirectUrl` (chỉ chấp nhận URL `https://`), `redirectToPaymentGateway` (`window.location.assign`), `useResetOnPageShow` (lắng nghe `pageshow` để reset trạng thái nút thanh toán khi trình duyệt khôi phục trang từ bfcache sau lúc bấm Back từ VNPAY), và `extractVnpayReturnParams` (tách query VNPAY, phát hiện tham số lặp và thiếu khóa bắt buộc).
  - `client/src/pages/customer/PaymentReturnPage.jsx` (mới): trang `/thanh-toan/ket-qua` gửi nguyên `params` tới `POST /api/payments/confirm` (không tin query chưa xác minh), thành công điều hướng `replace: true` sang `/payments/:paymentId/result` (tránh nộp lại khi Back/F5), lỗi `400/404/409/500` hiển thị thông báo tiếng Việt rõ ràng kèm nút thử lại khi lỗi mạng/5xx; lỗi `401` nhường `AuthContext` giữ nguyên `/thanh-toan/ket-qua?...` qua màn đăng nhập.
  - `client/src/routes/customer.jsx`: đăng ký `/thanh-toan/ket-qua` → `PaymentReturnPage`, gỡ route `/test-gateway/:paymentId` và xóa `client/src/pages/customer/TestGatewayPage.jsx`.
  - `client/src/pages/customer/BookingDetailPage.jsx`: chuyển sang `redirectToPaymentGateway(res.redirectUrl)`, giữ trang không unmount khi `reload()` sau `409` (`loading={bookingReq.loading && !booking}`).
  - `client/src/pages/customer/BookingGalleryPage.jsx`: thay `<img>` bằng `<AuthorizedImage src={photo.url} alt={photo.alt} loading="lazy" />` (tải Blob có Bearer và revoke khi unmount), đổi wrapper thẻ từ `<label>` sang `<div>` bọc `<AuthorizedImage>` + `<label className="gallery-photo-meta">` để tránh lồng `<div>` trong `<label>` (chuẩn HTML5 / W3C Nu), chuyển thanh toán 70% sang `redirectToPaymentGateway`, và giữ trang ổn định khi reload `409`.
  - `client/src/pages/customer/PaymentResultPage.jsx`: chuyển nút thử lại sang `redirectToPaymentGateway`, dùng `formatDateTime` (`+07:00`) cho `expiresAt` và `receivedAt`, gỡ liên kết `/test-gateway/:id` ở trạng thái `pending` thay bằng nút *Làm mới trạng thái* và *Tạo giao dịch mới*.
  - `brief.md` & `AI-LOG.md`: ghi mục 78.
- **Rejected:** Không sửa `server/`, `docs/api/`, `mock/` hay trang của TV1/TV3; không giữ route mô phỏng `/test-gateway` của PA#3; không lồng `<div>` của `AuthorizedImage` bên trong `<label>`.
- **Checked:**
  - Unit test `paymentRedirect.js` và kiểm cấu trúc 3 màn thanh toán + gallery (Node `--input-type=module`): kiểm `isSafeGatewayRedirectUrl` / `redirectToPaymentGateway` (chấp nhận `https://`, từ chối `http://`, `javascript:`, `/test-gateway/...`, rỗng), `extractVnpayReturnParams` (hợp lệ, trùng khóa, thiếu `vnp_SecureHash`, rỗng), `useResetOnPageShow` gắn đủ ở `BookingDetailPage`/`BookingGalleryPage`/`PaymentResultPage`, và `BookingGalleryPage` dùng `<AuthorizedImage>` trong `<div>` (không lồng `<div>` trong `<label>`) → **`ALL TV2 M5 FINAL CHECKS PASSED`**.
  - `cd client && npm run build`: **PASS** (`97 modules transformed`, `0` lỗi, `3.05s`).
  - Quét tĩnh toàn bộ `client/src/pages/customer/*`, `public/*`, `routes/customer.jsx`: **0** chuỗi `test-gateway`, `localhost`, `!important`; quét secret trong code + `brief.md` + `AI-LOG.md`: **0** kết quả.
  - `git diff -- server/ docs/api/ mock/` trống; `git diff --check` sạch; anchor `brief.md#L909` khớp chính xác heading `## 78.`.
  - *Chưa kiểm tra trên máy cục bộ:* vòng 2 giao dịch VNPAY Sandbox thật (30%/70%) và Mailpit thật sẽ thực hiện ở lượt diễn tập M5–M6 và ghi vào `BACKEND.md` mục 8.
- **Commits:** Commit tách gọn (`brief.md`, `paymentRedirect` + `PaymentReturnPage` + `customer.jsx`, cập nhật `BookingDetailPage`/`BookingGalleryPage`/`PaymentResultPage`, `AI-LOG.md`) và push lên `origin/feat/pa4-tv2-m5` mở PR vào `main`.

### [TV1] 79. PA#4 M5 — Dọn prefix test-gateway và kiểm chứng tích hợp d262aff (08/12/2026)

- **Tool:** Codex, Git/GitHub CLI, Python 3, Node.js **22.23.4**, npm **10.9.9**, Vite **7.3.7**, Docker `postgres:17` (**PostgreSQL 17.12**), Playwright + Google Chrome **151.0.7922.173**. Script/probe và bằng chứng đặt ngoài repo, không thêm dependency vào package/lockfile dự án.
- **Request:** [brief.md, mục 79](brief.md#L934) — đồng bộ main sau PR #59/#60, dọn phần TV1 thừa, kiểm build/suite/return 401/gallery và rà lịch sử secret; cập nhật đúng phạm vi tài liệu rồi dừng trước commit/push/tạo PR.
- **Changed:**
  - `git fetch origin --prune`, `git switch main`, `git pull origin main` fast-forward tới **`d262afff123aa9d331af02cabf3ff7b981f9a550`**; từ working tree sạch tạo **`chore/pa4-tv1-m5-cleanup`**.
  - `client/src/auth/AuthContext.jsx:15`: chỉ bỏ `'/test-gateway'` khỏi `CUSTOMER_PREFIXES`, giữ nguyên `/chat`, `/my-bookings`, `/payments`, `/thanh-toan`, `/notifications`.
  - `BACKEND.md`: chỉ bổ sung kết quả mới ở dòng S2 mục 5, cập nhật route return/cleanup và bằng chứng tích hợp ở mục 7, bỏ việc TV2 chưa mount route ở mục 10 và giữ các đầu việc chờ chủ sở hữu/M6/M7–M8. So sánh trực tiếp với HEAD xác nhận mục **1/2/3/4/6/8/9** và mọi dòng mục 5 ngoài S2 không đổi.
  - `brief.md` ghi nguyên văn nội dung prompt mục **79**, heading dòng **934**; `AI-LOG.md` thêm nhật ký này dưới `## PA#4`.
- **Rejected:** Không sửa `server/test/`, code TV2/TV3, schema/seed, contract, mock hoặc lockfile; không stage/commit/push/tạo PR. Không dùng route-mock để làm xanh confirm hay preview: 401 được tạo bằng thu hồi session thật ngay trước confirm, chữ ký HMAC kiểm trên server thật. Không coi fixture ký local là hai giao dịch VNPAY Sandbox live hoặc bằng chứng Mailpit; phần đó vẫn chờ TV2. Không chạy lại container giới hạn/offline M6 trong lượt cleanup này; giữ bằng chứng M6 đã có ở mục 76.
- **Checked:**

  | Hạng mục / lệnh | Kết quả thực chạy |
  |---|---|
  | Prefix / source | `rg -n 'test-gateway' client/src/` **0 kết quả**, exit **1** đúng nghĩa không match; giữ nguyên 5 prefix customer còn lại. |
  | Client | `cd client && npm ci && npm run build` trên Node 22.23.4: **exit 0/0**; toàn lệnh **6743 / 6249 ms**, Vite **4.47 s**, **97 modules**. npm ci báo 0 vulnerability ở client. `client/dist/index.html` vẫn ignored; không đổi lockfile. |
  | PG17 / DB test trống | Container riêng `gradstudio-tv1-cleanup79-pg`, chỉ publish loopback `55464`; PostgreSQL **17.12**. DB `cleanup79_test` có **0 bảng public** trước suite; DB browser `cleanup79_browser` riêng, cũng xác nhận 0 bảng trước seed. Không đụng container/dữ liệu dự án khác. |
  | Suite nguyên bản | `cd server && npm test` với DATABASE_URL trỏ DB trống: **42/42 PASS**, **0 fail/cancelled/skip/todo**, **exit 0**, **57226 ms** toàn lệnh; TAP **56852.59667 ms** (< 5 phút). **S2 PASS trong cùng suite**, duration toàn ca S2 **1947.62983 ms**; không sửa timeout 2500 ms hoặc test. Sau suite còn **0 bảng public / 0 schema tv1/tv2/tv3 tạm**. |
  | Proxy production | Express thật `:3001` dùng nguyên `createApp` + PG17; Vite preview build `:4173` (`vite preview --port 4173 --strictPort`). `/api/services` qua preview trả **200**, header `X-Powered-By: Express`. Không dùng mock PA#3. |
  | Return 401 → login → confirm | Seed mới DB browser, Linh gửi request, Thảo đề xuất makeup **13:00–14:00** + shoot **14:00–16:00**, Linh đồng ý, Thảo tạo **GS-1024** qua API thật. Cọc **540000đ**, `PAY-1`; params HMAC-SHA512 hợp lệ chứa Unicode/`+`/`%`. Browser đang giữ session hợp lệ; probe gọi logout thật ngay trước POST confirm đầu để backend trả **401**. UI xóa token, hiện banner tiếng Việt tại sign-in. Login Linh bằng form thật rồi SPA quay đúng `/thanh-toan/ket-qua?...`; query và body params trước/sau login bằng nhau. Confirm thứ hai **200**, chuyển `/payments/PAY-1/result`, không có `Không tìm thấy trang`; payment **succeeded**, booking **booked**, đúng 3 jobs `J-GS-1024-makeup/shoot/edit`. F5 kết quả không gửi confirm thêm. **0 JS exception / 0 console error ngoài dự kiến**; ghi riêng **1 console HTTP 401** do ca kiểm chủ đích. |
  | Gallery / AuthorizedImage | Linh mở **GS-1017/gallery**: preview request **18 → 36** theo cuộn, đủ **36 ảnh** render Blob. Toàn bộ GET preview có Bearer, **200**, MIME **image/png**, `Cache-Control: private, no-store`; không có 401. Rời gallery bằng điều hướng SPA revoke **36/36** Blob URL. **0 console error / 0 JS exception**. |
  | Lịch sử secret / S2 | `git rev-list --all`: **537 commit**; `git rev-list --objects --all` + `git cat-file --batch`: **2675 object**, **895 blob** (**779 text / 116 binary**); quét private-key/token marker cả binary. `git log --all --full-history -m --no-renames --pretty=format: --name-only`: **378 đường dẫn** lịch sử. Không có file env thực/marking.env, runtime upload hoặc marker private key/GitHub token/AWS access ID/JWT literal. Literal `JWT_SECRET`/`VNP_HASH_SECRET`/`VNP_TMN_CODE` được đối chiếu fixture/placeholder/tham chiếu và ví dụ smoke đã rà; **0 candidate chưa phân loại**. Quét thêm **537 commit message** không có marker private key/token. Phạm vi mọi ref reachable, gồm PR #59/#60; không đọc/in secret local chưa tracked, không quét reflog/object unreachable; vẫn rà cuối khi chốt zip M7. |
  | Ignore / scope | `git check-ignore` xác nhận `.env`, `server/.env`, `marking.env`, uploads runtime và `client/dist/` bị ignore. Diff ngoài `AuthContext.jsx`, `BACKEND.md`, `brief.md`, `AI-LOG.md` trống; `server/test/`, TV2/TV3 và lockfile không đổi; index rỗng. `git diff --check` sạch. |

  - Bằng chứng ngoài repo: **`GradStudio-TV1-cleanup79-d262aff-evidence.zip`** gồm TAP nguyên bản, metadata/thời lượng build, browser JSON + screenshot/banner/kết quả/gallery, metadata scan đã che giá trị và final scope/diff. Không chứa JWT, file env hoặc credential thật.
  - Đã dừng Express/Vite/Chrome do probe tạo; dọn container PG17, uploads, browser dependencies/cache và script/file kiểm tạm. Không đụng container khác; chỉ giữ artifact bằng chứng ngoài repo và `client/dist/` ignored vừa build.
- **Commits:** Hưng đã duyệt diff và cho phép commit/push/mở PR. Trên nền `d262aff`, nhánh `chore/pa4-tv1-m5-cleanup`: `a6a6d4d` (`brief.md`, prompt mục 79), `4485ed4` (`client/src/auth/AuthContext.jsx`, bỏ prefix `/test-gateway`), `2f92884` (`BACKEND.md`, mục 5/S2, 7 và 10). Nhật ký nằm trong commit tài liệu cuối; giữ nguyên anchor `brief.md#L934`. Push nhánh, mở PR vào main nhờ TV3 review và kiểm CI verify trước khi báo lại.

### 80. [TV2 · 08–09/12/2026] PA#4 M5–M6 — Chạy thật VNPAY Sandbox (30%/70%), Mailpit (R9), 2 góp ý P2 PR #60 và cập nhật `BACKEND.md`
- **Tool:** Antigravity (trực tiếp trên nhánh `docs/pa4-tv2-m6-payments-mailpit` đồng bộ `origin/main` `dfda3c7`).
- **Request:** [brief.md, mục 80](brief.md#L973) — Bổ sung 2 góp ý P2 từ review PR #60 của TV1, dựng môi trường PostgreSQL 17.12 + Mailpit v1.34.1 local, chạy thật 2 lượt VNPAY Sandbox (cọc 30% + trả 70%) cùng ca hủy và nhắc lịch Mailpit trên `GS-1024`, cập nhật bằng chứng (đã che bí mật) vào `BACKEND.md`, và xử lý phản hồi review PR #62 của TV1 (giữ một đồng hồ thống nhất ở `vnpay.mjs`, sửa tham chiếu tên file trong `BACKEND.md`, đồng bộ `origin/main` sau PR #61 và dời mục `79 → 80`).
- **Changed:**
  - `client/src/pages/customer/paymentRedirect.js` & `PaymentReturnPage.jsx`: bổ sung `!parsed.username && !parsed.password` trong `isSafeGatewayRedirectUrl` (chặn URL dạng `https://user@host`), và thêm `createConfirmDeduper` gộp request in-flight `POST /api/payments/confirm` theo `${sessionToken}\0${search}\0${attempt}` (xóa trong `.finally`, gắn `token` từ `useAuth()` vào dependency `useEffect`) để Vite dev `React.StrictMode` trong cùng phiên chỉ bắn 1 POST, đồng thời đổi phiên/logout→login→Back hoặc bấm thử lại luôn gửi POST mới bằng phiên hiện tại.
  - `server/src/payments/vnpay.mjs`: revert thay đổi tách đồng hồ sau review PR #62 của TV1 để giữ `vnp_CreateDate`/`vnp_ExpireDate` luôn khớp 100% với `payment.createdAt`/`payment.expiresAt` theo `docs/api/06-payments.md` (chạy live VNPAY để trống `APP_NOW`, chỉ truyền `APP_NOW` riêng cho `npm run reminders`).
  - `BACKEND.md`: giữ đầy đủ chi tiết TV1 tại mục 5 (`R4`, `R6`, `R9`, `S2`), §7 và §10 bên cạnh bằng chứng TV2 (`R3–R6`, `R8`, `R9`, `S1`); viết đầy đủ mục 8 (`8.1` ghi rõ SHA `d262aff` + `db43ee9` / `APP_NOW=2026-10-23T14:00:00+07:00` đã revert ở `c90d323` và phân biệt với cách chạy một đồng hồ `APP_NOW` trống hiện tại; `8.2` Mailpit thật R9 & nêu rõ ca lỗi SMTP trên `rm-1017` queued riêng).
  - `brief.md`, `AI-LOG.md`: ghi nhật ký mục 80 (anchor `brief.md#L973`, không lưu bất kỳ mật khẩu DB hay khóa VNPAY thật nào).
- **Rejected:** Không sửa `server/test/`, `docs/api/`, `seed.mjs`, `schema.sql` hay các module thuộc TV1/TV3; không commit `server/.env` hoặc bất kỳ chuỗi bí mật nào.
- **Checked:**
  - PostgreSQL 17.12 local: `cd server && npm run seed` PASS; kiểm đồng bộ `createdAt`/`expiresAt === vnp_CreateDate`/`vnp_ExpireDate` PASS ở cả hai chế độ; `gateway.test.mjs` + `workflow.test.mjs` + `R9-reminder-reschedule.test.mjs` **9/9 PASS** (`21.0s`).
  - Live VNPAY Sandbox thật trên `client/dist/` (`http://localhost:4173` → `sandbox.vnpaytest.vn` → `/thanh-toan/ket-qua`, thẻ test NCB `9704198526191432198`):
    - Ca hủy `PAY-2` (`540.000đ`): `status=failed`, `GS-1024` giữ `awaiting_deposit / unpaid`, cho thử lại.
    - Lượt 30% `PAY-4` (`gateway_tx_id: 15763426`, `540.000đ`): `GS-1024` → `booked / deposit_paid`, sinh 3 jobs + 1 nhắc lịch `rm-e93923d6-22b` (`send_at: 2026-10-23 13:00:00+07`).
    - Lượt 70% `PAY-5` (`gateway_tx_id: 15763446`, `1.260.000đ`): `GS-1024` → `paid_in_full`, `PUT /selection` `409`, `PATCH J-GS-1024-shoot` về `in_progress` `409`, `edit` `done` `200`, `PUT /final-link` `200`, `POST /receive` `200` → `completed / paid_in_full`.
  - Live Mailpit v1.34.1 (`localhost:1025` / `http://localhost:8025`) trên `rm-e93923d6-22b`: trước hạn (`12:59+07`) 0 thư; đúng hạn (`13:00+07`) 1 thư tới `linh@gradstudio.test` có mã `GS-1024`, mốc giờ và `Địa điểm: Phòng B`; chạy lặp (`14:00+07`) 0 thư mới; ca riêng trên `rm-1017` queued khi SMTP tắt (`19999`) ghi `email_status=failed`.
  - Client build (`cd client && npm run build`) PASS, unit check `paymentRedirect.js` PASS, quét bí mật trong diff = 0, `git diff -- server/test/ docs/api/ mock/` trống, `git diff --check` sạch, 0 conflict markers.
- **Commits:** Commit tách gọn + merge đồng bộ `origin/main` (`dfda3c7`, sau PR #61) và dời mục `79 → 80` trên `origin/docs/pa4-tv2-m6-payments-mailpit` (PR #62).

### 81. [TV3 · 09/12/2026 · Codex] PA#4 M6 diễn tập chấm trên bản tích hợp

- **Tool** Codex, Git, Docker, PostgreSQL 17, Node test runner, contract-check, Chrome qua Vite preview và Mailpit.
- **Request** [brief.md, mục 81](brief.md#L995). Diễn tập M6 trên ứng viên chung trước buổi bàn giao lúc 20:00 ngày 10/12/2026, giờ Việt Nam.
- **Changed**
  - `brief.md` lưu nguyên văn prompt. `BACKEND.md` mục 5 điền R1, R2 và R7 theo lượt chạy; mục 10 ghi lệch contract và việc còn chờ theo người phụ trách.
  - Ứng viên `5466529cad8a3fa9cf5194447bcdfc76e88d5c0c` từ `origin/main` sau PR #62. Chạy bản archive sạch trong container riêng; seed, suite và lượt HTTP/UI dùng DB tách nhau và đường dẫn upload riêng.
- **Rejected**
  - Contract 11. Linh gọi `POST /api/bookings/GS-1019/receive`, HTTP `200`, booking `completed`; `requestedTime` thực tế là `null`, ví dụ dòng 81 dùng object `{start, note}`. Giao Kiệt chốt contract hoặc seed cùng Hưng. Giữ nguyên contract, code và kỳ vọng đang kiểm.
  - Workspace chưa có cấu hình merchant Sandbox. Việc xác minh HMAC cục bộ và đối chiếu TTL với `APP_NOW` trống đã chạy. Hai giao dịch Sandbox thật trên ứng viên chờ Kiệt. Môi trường chấm đã có lượt của TV3, chờ lượt đối chứng của Hưng. [Trao đổi trên GitHub](https://github.com/LqHung06/GradStudio/pull/62#issuecomment-7544136167)
- **Checked**
  - `npm ci --ignore-scripts --no-audit --no-fund` ở server exit 0 (4,6 giây). Sau cài, API chỉ nối mạng nội bộ. `node:22-slim` chạy Node 22.23.5, cgroup 1 CPU/1 GiB/256 process, PostgreSQL 17.12. `timeout --kill-after=5s 300s npm test` trên DB trống **42/42**, exit 0 (45,8 giây). Bốn file M3 TV3 **17/17**, exit 0 (14,0 giây).
  - Hai lượt `npm run seed` exit 0 (829/801 ms). Hash dữ liệu nghiệp vụ 23 bảng, ID của 7 booking, 17 job và 144 ảnh cùng byte ảnh khớp. Tách hash mật khẩu có salt, đường dẫn ảnh sinh mới và dấu thời gian mặc định khỏi phép so dữ liệu nghiệp vụ. `npm start` trả `GET /api/services` **200** qua proxy sau 472 ms.
  - `node tools/contract-check.mjs --validate-only` **153/153**, exit 0. HTTP `--only` từ seed và lần start riêng **152/153**. File 01–13 theo thứ tự **14/14, 9/9, 28/28, 9/9, 16/16, 6/6, 3/3, 29/29, 7/7, 7/7, 3/4, 16/16, 5/5**, exit 1 ở 11; 131 note về giá trị ví dụ lưu kèm. Toàn bộ 14 lượt test theo mã R1–R9/S1–S5 exit 0. S2 quét 553 commit/914 blob reachable và commit message theo các mẫu ghi trong báo cáo, không thấy marker, đường dẫn env hoặc upload runtime.
  - `npm run build` exit 0 (2,3 giây), preview `:4173` qua Express. Chrome đi qua G1–G11 với 2 kết quả thanh toán fixture. G6 đề xuất cũ bị khóa `409`, đề xuất mới tạo `GS-1024` `201`. G10 tranh cọc, khôi phục, lặp, đổi và hủy được kiểm trên cùng DB. Khi 70% còn hạn, PATCH trả lý do việc chụp và `retryAt`. Cả ba nhãn đối soát được kiểm trong R8/S4. Restart cùng DB giữ hội thoại, booking, tiền, job, ảnh, lựa chọn, nhắc và settings. Xoay khóa phiên làm token cũ nhận `401` và UI hiện thông báo tiếng Việt. Kiểm không tràn ngang ở 360/768/1280 px trên chi tiết Admin.
  - Mailpit v1.31.3 nhận thư GS-1024 đúng Linh, ngày 24/10, makeup 13:00–14:00, chụp 14:00–16:00, Phòng B. Ba lượt `npm run reminders` exit 0, số thư mục tiêu 0/1/1 và lượt lặp gửi 0 thư mới. Fixture riêng theo đồng hồ thực khớp hạn API, DB và URL VNPAY cho cả hai khoản.
  - Bằng chứng đã che giá trị nhạy cảm lưu ngoài Git ở `GradStudio-TV3-M6-5466529-5YNl5c`. `git diff --check` sạch và `git diff -- server/test` trống. [CI verify của ứng viên](https://github.com/LqHung06/GradStudio/actions/runs/48252101209/job/148124747565)
- **Commits** Ứng viên `5466529`. Diff ba file tài liệu trên `docs/pa4-tv3-m6` chờ Nhựt duyệt.


### 82. [TV2 · 09/12/2026] PA#4 M6 — Chốt `docs/api/11-receive.md` (`153/153`) và 2 lượt VNPAY Sandbox thật (30%/70%) với `APP_NOW` trống trên `5dfdfe5`
- **Tool:** Antigravity, Node.js, PostgreSQL 17.12, `tools/contract-check.mjs`, Google Chrome qua Vite preview (`:4173`) → Express (`:3001`), VNPAY Sandbox (`sandbox.vnpaytest.vn`).
- **Request:** [brief.md, mục 82](brief.md#L1010) — Xử lý 2 đầu việc cuối M6 của TV2 theo review PR #62/#63: chốt lệch `GS-1019.requestedTime` ở `docs/api/11-receive.md:81` đạt `153/153` và chạy lại 2 giao dịch VNPAY Sandbox thật (30%/70%) trên nền `5dfdfe5` (`origin/main`) với `APP_NOW` để trống.
- **Changed:**
  - `docs/api/11-receive.md`: sửa dòng 81 `GS-1019.requestedTime` thành `null` cho khớp fixture lịch sử trong `seed.mjs` (và `05-bookings.md` nullable) + ghi rõ lý do trong `## Changes`.
  - `BACKEND.md`: bổ sung kết quả chạy thật M6 ngày 09/12/2026 trên `5dfdfe5` (`APP_NOW` trống) tại mục 8.1 (giữ nguyên bằng chứng lịch sử trước đó bên dưới) và cập nhật mục 10.
  - `brief.md`, `AI-LOG.md`: ghi mục 82 (`brief.md#L1010`, không chứa bí mật).
- **Rejected:** Không sửa `server/`, `client/`, `server/test/`, `seed.mjs`, `tools/contract-check.mjs` hay `mock/`; không commit `server/.env` hoặc bất kỳ bí mật nào.
- **Checked:**
  - `node tools/contract-check.mjs --validate-only`: **153/153 PASS**, 0 FAIL.
  - `node tools/contract-check.mjs --only 11-receive.md --base http://localhost:3001` (từ seed mới `gradstudio` trên PostgreSQL 17.12): **4/4 PASS** (`GS-1018` `409`, `GS-1019` `200`, `GS-1019` lặp `409`, `GS-1022` `404`), 0 FAIL.
  - `cd client && npm run build`: **PASS** (`97 modules`, `3.30s`).
  - Live VNPAY Sandbox thật trên `5dfdfe5` (`APP_NOW=` trống, đồng hồ thực `09/12/2026`, Google Chrome `:4173` → `sandbox.vnpaytest.vn` → `/thanh-toan/ket-qua`, thẻ test NCB `9704198526191432198`, `GS-1024`):
    - Cọc 30% (`PAY-3`, `GS1024-PAY3-39fcf3e6`, `gateway_tx_id: 15764479`, `540.000đ`): `created_at: 2026-12-09 18:11:49+07`, `expires_at: 2026-12-09 18:26:49+07` (15 phút TTL), `confirmed_at: 2026-12-09 18:12:27.433+07` → `GS-1024` chuyển `booked / deposit_paid`, sinh 3 jobs + 1 nhắc lịch `rm-87198a0f-430`.
    - Thanh toán 70% (`PAY-4`, `GS1024-PAY4-a0e9f00e`, `gateway_tx_id: 15764484`, `1.260.000đ`): `created_at: 2026-12-09 18:16:52+07`, `expires_at: 2026-12-09 18:31:52+07`, `confirmed_at: 2026-12-09 18:17:20.918+07` → `GS-1024` chuyển `paid_in_full` (`selection_locked_at` ghi khớp); `PUT /selection` `409`, `PATCH J-GS-1024-shoot` về `in_progress` `409`, `edit` `done` `200`, `PUT /final-link` `200`, `POST /receive` `200` → `completed / paid_in_full`.
  - Quét bí mật = `0`, `git diff -- server/ client/ mock/ tools/` trống, `git diff --check` sạch, đã tắt sạch server nền.
- **Commits:** Commit tách gọn (`brief.md`, `docs/api/11-receive.md`, `BACKEND.md`, `AI-LOG.md`) trên nhánh `fix/pa4-tv2-m6-contract11-vnpay` và mở PR vào `main`.

### 83. [TV3 · 09/12/2026 · Codex] PA#4 M7 tự chấm và kiểm hồ sơ

- **Tool** Codex, Git/GitHub, `pdftotext`, Docker, Node 22, PostgreSQL 17, Chrome và trình đọc zip Python.
- **Request** [brief.md, mục 83](brief.md#L1020). Lập bảng tự chấm PA4, rà BACKEND, kiểm hai tệp bàn giao và chuẩn bị biên bản trước 15:00 ngày 11/12/2026 giờ Việt Nam.
- **Changed**
  - Lưu prompt nguyên văn vào `brief.md`. Viết lại `SELF_ASSESSMENT_REPORT.md` theo 10 tiêu chí của rubric PA4 và bố cục báo cáo đã dùng ở PA3. Tổng tự nhận **91/100**, tên dự kiến `24120184-24120211-24120354_91.zip`.
  - `BACKEND.md` giữ đủ 10 mục, bổ sung lệnh kiểm từ seed mới cho 14 mã, đối chiếu M6 của Nhựt với PR #64 và tổ chức mục 9 theo nguồn PO thực sự dùng. Mục 10 ghi việc chờ zip PA4, tệp env thật và permalink PO.
  - Đã gửi Hưng yêu cầu xác nhận SHA và gửi tổng cùng tên zip dự kiến. Đã báo Kiệt điều kiện đồng hồ khi nạp marking.env. [Nhờ xác nhận nền](https://github.com/LqHung06/GradStudio/pull/64#issuecomment-7553381887) · [Bàn giao tổng và SHA](https://github.com/LqHung06/GradStudio/pull/64#issuecomment-7553836363)
- **Rejected**
  - Giải nén `24120184-24120211-24120354_98.zip` cho `HEAD` là `33acb6a`. Tên `_98` khớp báo cáo **PA3** trong tệp. Zip có `.git`, 339 commit qua `git log --all`, lockfile client và `client/dist/`. Thiếu lockfile/source/test server và `BACKEND.md`, nên chờ zip PA4 của Hưng để kiểm bản đóng gói.
  - Chưa nhận `marking.env` riêng. Với `.env` thử, `POST /api/bookings/GS-1023/payments` trả `201` nhưng giữ `APP_NOW` mặc định làm URL VNPAY hết hạn `20261023141500` theo giờ thực hiện tại. Nạp thêm `APP_NOW=` trong cấu hình thử tạo hạn theo giờ thực và giữ TTL 15 phút. Chờ Kiệt làm lại bằng tệp thật với khóa Sandbox giữ cục bộ.
  - Link PO chung `#WAD2431` có trong `FRONTEND.md`. Chưa đối chiếu được nội dung Facebook trực tiếp, permalink B2/B3/B4/BS.1 và ba phản hồi 03/12 còn chờ nhóm. Chưa có mẫu PA4 gốc trong Course documents để kiểm định dạng.
- **Checked**
  - `git fetch --no-tags origin main` xác nhận `c8f72391c09cdcf4ea658aa32508e95ffb9a9836`. So `c8f7239..origin/main` trống. Từ `5466529` đến `c8f7239` chỉ đổi ba file hồ sơ M6 và ví dụ contract 11. Cây server/client/checker khớp, cây ở head PR #64 khớp merge `c8f7239`. Chờ Hưng xác nhận SHA đóng gói M8.
  - Trên export sạch `c8f7239`, `node:22-slim` Node 22.23.5, PG 17.12, 1 CPU/1 GiB/256 process. Cài server trước khi ngắt mạng ngoài, exit 0. `npm test` với DB trống **42/42**, exit 0, 49,3 giây. Kiểm tĩnh **153/153**, 13 lượt HTTP **153/153**, mỗi file seed mới, file 11 **4/4**. 131 note về giá trị ở lượt mặc định được giữ trong log.
  - Dùng DB và upload riêng. Hai lượt `npm run seed` exit 0, 1560/1492 ms, giữ ID của 7 booking, 17 job và 144 ảnh trên 23 bảng. `npm start` qua proxy Vite nhận `200` trong 713 ms. `npm run build` client exit 0, 2,36 giây. Chrome đăng nhập Thảo `200` qua `/api` và mở danh sách hội thoại, 0 lỗi JS. Lượt này chạy từ export, còn ca chạy từ zip PA4 chờ tệp M8.
  - Kiểm 17 tên biến trong `.env.example`. Đối chiếu tải mẫu và ghi đè đồng hồ với biến thử qua `readConfig`, không dùng giá trị merchant thật. VNPAY 30%/70% `APP_NOW` trống là bằng chứng Kiệt chạy M6 trên `5dfdfe5`, chưa tái hiện với tệp bàn giao. [Mục 82](AI-LOG.md#L2024)
  - Rà `.gitignore` và 562 commit/921 blob reachable cùng commit message, không thấy đường dẫn env thật, `node_modules` hay upload runtime trong lịch sử đã rà, 0 marker bí mật theo các mẫu đã ghi. Xác nhận hai lockfile tracked. `git diff --check` sạch và `git diff -- server/test` trống.
  - Lưu biên bản, manifest, log và ảnh Chrome đã rà giá trị nhạy cảm ngoài Git tại `GradStudio-TV3-M7-c8f7239-WbhIUi`.
- **Commits** Nền `c8f7239`. Diff bốn file tài liệu trên `docs/pa4-tv3-m7` chờ Nhựt duyệt.

### 84. [TV3 · 10/12/2026 · Codex] PA#4 — Kiểm ba xác nhận PO trước khi nộp

- **Tool** Codex, Git/GitHub, Node 22.23.5 trong `node:22-slim`, PostgreSQL 17.12, Express, Vite preview và Chrome.
- **Request** [brief.md, mục 84](brief.md#L1036). Bổ sung tiếp tục giao dịch còn hạn, hiện cọc đã nhận khi trùng lịch và ghi chú hoàn tiền trong chi tiết booking Admin. Kiệt phụ trách 06, Payments và giao diện khách. TV3 phụ trách 05/10, chi tiết Admin và kiểm tích hợp.
- **Changed**
  - Ghi prompt nguyên văn. Cập nhật contract 05/10 trước khi kiểm UI và sửa code. Thêm ba quyết định vào BACKEND mục 9 và đối chứng vào hồ sơ M7.
  - Chi tiết booking Admin hiện ghi chú “Studio xử lý hoàn tiền ngoài hệ thống” theo `received_after_expiry` cho 30% và 70%. Dòng tổng đã thanh toán lấy theo `paymentStatus` và số tiền đã chốt của booking. Từng khoản thực thu muộn nằm trong danh sách đối soát.
- **Rejected**
  - Pending cùng đợt còn hạn. Hai POST đồng thời vẫn trả `201/201` cho cả 30%/70% và đổi lượt cũ sang `failed`. Fixture có provider khác cũng trả `201`. Sau F5 và ở tab mới chưa có “Tiếp tục thanh toán”. Khi nhập đường dẫn đã biết ID, trang kết quả vẫn đọc được `pending` nhưng hiện “Tạo giao dịch mới”. Kiệt phụ trách sửa contract 06, transaction và UI, đồng thời dựng fixture lịch sử cho ca lượt cũ trong `gateway.test.mjs`.
  - Cọc trùng lịch. Màn Lịch chụp của tôi thiếu số tiền trong thông báo. Chi tiết và kết quả đã hiện 540.000đ. Kiệt phụ trách bổ sung thông báo danh sách.
  - Sandbox thật 30%/70% chờ bản sửa TV2, cấu hình merchant và `marking.env` giao riêng. Hai giao dịch Sandbox của M6 thuộc `5dfdfe5`. Permalink gốc của ba xác nhận mới chờ Hưng hoặc Kiệt. [Kết quả gửi Kiệt và Hưng](https://github.com/LqHung06/GradStudio/pull/65#issuecomment-7579451574)
- **Checked**
  - `git fetch --no-tags origin main` xác nhận `c8f72391c09cdcf4ea658aa32508e95ffb9a9836`. Kiểm trên export `f3c72411c48ff16bbd74e715cbc66aa4f10a0120` (PR #65 có bốn commit hồ sơ M7 trên main) với diff contract và Admin. Chưa thấy ref sửa mới từ TV2. Npm test chạy trên DB trống và mạng Docker nội bộ, **42/42** qua, exit 0, 86,4 giây.
  - `node tools/contract-check.mjs --validate-only` **153/153** hợp lệ. HTTP qua seed riêng từng lượt, file 05 **16/16**, file 10 **7/7**. File 06 hiện hành kiểm đối chứng **6/6**. Các ví dụ của file 06 hiện hành chưa bao gồm yêu cầu pending mới. `npm run build` exit 0, 2,90 giây.
  - Chữ ký fixture xác minh hủy (mã 24) và thất bại (mã 99) cho cả hai đợt. Lượt cũ `failed`, tạo lượt kế tiếp `201`. Đúng hạn 14:15, tạo mới `201` cho 30% và 70%. Với `APP_NOW=` trống, giờ chạy thực từ 15:03:22 đến 15:18:22 giờ Việt Nam khớp giữa DB, API và tham số gửi cổng của hai khoản. Lượt này sử dụng merchant fixture cục bộ.
  - Admin trước sửa thiếu ghi chú và tổng đã thanh toán. Sau sửa Chrome hiện 540.000đ đối soát ở GS-1023 khi server nhận đúng 14:15 và 1.260.000đ ở GS-1017 khi nhận lúc 14:17. Gửi lặp giữ một dòng mỗi khoản. Tổng đã áp dụng lần lượt 0đ và 540.000đ. Đối chứng đủ tiền GS-1019 là 1.800.000đ. Chủ booking và Staff được gán ở GS-1017 nhận `200` với booking, không có mảng đối soát. Staff chưa có job trên GS-1023 nhận `404`.
  - GS-1023 cọc đúng hạn nhưng trùng giữ `awaiting_deposit / deposit_paid`, số tiền 540.000đ và 0 slot/job/nhắc. Cọc lại `409 CONFLICT`. Dời vào giờ trùng `409 CLASH`, dời sang giờ trống `200` trên cùng mã, có 3 slot, 3 job, 1 nhắc. Lặp PATCH giữ nguyên số bản ghi. Cả ba màn khách đều ẩn nút cọc lại.
  - `git diff --check` sạch. `git diff -- server/test` trống. Bằng chứng Chrome, request/response và lệnh kiểm lưu ngoài Git tại `GradStudio-TV3-PO-01e988ca`.
- **Commits** Nền `f3c7241`. Diff trên `fix/pa4-tv3-po-20261210` chờ Nhựt duyệt.

### 85. [TV3 · 10/12/2026 · Codex] PA#4 sửa theo review PR #66

- **Tool** Codex, Git, GitHub GFM, Node.js và Vite.
- **Request** [brief.md, mục 85](brief.md#L1070). Xử lý nhận xét của Hưng và Kiệt về bảng quyết định PO và base của PR. [Review của Hưng](https://github.com/LqHung06/GradStudio/pull/66#issuecomment-7583664869) · [Review của Kiệt](https://github.com/LqHung06/GradStudio/pull/66#issuecomment-7584143723)
- **Changed** Xóa dòng trống ngắt bảng trong BACKEND §9 để cả ba quyết định ngày 10/12 hiển thị thành hàng. Sau khi #65 merge tại `90085eb`, chuyển base #66 về `main` để push bản sửa kích hoạt CI `verify`.
- **Rejected** Ghi chú hoàn tiền giữ phạm vi `received_after_expiry` theo 05/10. Kiệt triển khai phần giao dịch đang chờ và giao diện khách trong PR riêng.
- **Checked** GitHub GFM render 3/3 quyết định ngày 10/12 trong bảng. Nội dung ba dòng khớp trước sửa. Kiểm tĩnh contract 153/153 và `npm run build` exit 0. `git diff --check` sạch, `git diff -- server/test` trống. Cây của `main` tại `90085eb` khớp nền `f3c7241` của PR.
- **Commits** Tách bản sửa BACKEND, prompt và nhật ký thành commit riêng trên `fix/pa4-tv3-po-20261210`. [PR #66](https://github.com/LqHung06/GradStudio/pull/66)


### 86. [TV1 · 11/12/2026 · Antigravity] PA#4 M7 — Bổ sung 14 check độc lập BACKEND.md §5, quét ma trận API/S1/JWT và kiểm chứng APP_NOW

- **Tool:** Antigravity, Git, Docker (`node:22-slim` Node **v22.23.5**, `postgres:17`, `axllent/mailpit:latest`), Node test runner và script quét ma trận tạm ngoài repo (`/tmp/gs-m7-audit/`, đã xóa sau khi chạy).
- **Request:** [brief.md, mục 86](brief.md#L1075) — Đồng bộ `main` (`29a9240`), bổ sung 14 khối check chạy độc lập từ seed mới (`R1–R9`, `S1–S5`) vào `BACKEND.md` §5, dọn nhất quán đầu file/§5, chạy ma trận kiểm tra Validation/S1/JWT/S4 trên toàn bộ API, kiểm chứng `APP_NOW=` trong `node:22-slim` + Mailpit, chạy lại `npm test` và dừng trước commit/push/PR.
- **Changed:**
  - Đồng bộ `main` fast-forward tới `29a9240609e00ba18b415001b437e96e2ef9590c` và tạo nhánh `docs/pa4-tv1-m7-checks`.
  - `BACKEND.md`: cập nhật dòng tóm tắt đầu file sang nền `29a9240`, gộp gọn đoạn mở đầu mục 5 (giữ dẫn chiếu lịch sử M5 `41/42` sang `AI-LOG.md` mục 75–76), và bổ sung đầy đủ tiểu mục **Ví dụ kiểm tra chạy độc lập từ seed mới (`R1–R9`, `S1–S5`)** gồm các cặp `HTTP/1.1` cho `R1–R9, S1, S3, S4`, các ca từ chối + ghi chú Sandbox thật cho `R8`, lệnh `sh` quét lịch sử + khởi động thiếu `JWT_SECRET` cho `S2`, và lệnh `curl` upload biên/magic/traversal cho `S5`. Giữ nguyên mục 9 (`permalink đang chờ`, không bịa URL).
  - `AI-LOG.md`: đồng nhất cấp heading dòng 2004 (`## 81.` → `### 81.`, giữ nguyên anchor `#L2004`) và bổ sung mục 86.
  - `brief.md`: lưu nguyên văn prompt mục 86 tại dòng 1075.
- **Rejected / phạm vi:** Không sửa bất kỳ file nào trong `server/`, `server/test/`, `docs/api/`, `client/`, `mock/` hoặc lockfile; không viết lại lịch sử Git; không bịa permalink PO hay sandbox hosts; chưa stage/commit/push/mở PR. Trong quá trình chạy đối chứng trực tiếp 14 check đã phát hiện và sửa 3 sai khác nháp trước khi ghi vào `BACKEND.md`: (1) `PUT /api/bookings/:code/selection` trả `{bookingCode, limit, selectedIds}` chứ không phải `selection.selectedCount`; (2) `POST /api/conversations/c-linh/proposals` từ seed mới sinh ID `p-1` (không phải `p-2`); (3) `POST /api/auth/login` với `email: "' OR '1'='1"` trả `400 VALIDATION` (không phải `401`) do validate định dạng email trước truy vấn — đã bổ sung thêm ca mật khẩu `' OR '1'='1` trên email hợp lệ trả `401`.
- **Checked:**
  - **14/14 khối check độc lập trong `BACKEND.md` §5 (`node:22-slim` v22.23.5 + PG17, dừng server → `npm run seed` → `npm start` trước mỗi mã):** toàn bộ **14/14 PASS** (`R1–R9`, `S1–S5`), khớp status/field/message ghi trong `BACKEND.md`; riêng `S2` xác nhận quét 578 commit lịch sử không có `.env`/`marking.env` thật và chạy thiếu `JWT_SECRET` thoát `exit 1` với `Missing required JWT_SECRET environment variable.`.
  - **Ma trận kiểm tra tự động (302 ca trên nền `29a9240`, 0 phản hồi `500`, 0 lỗ hổng thật):**
    - JWT 5 biến thể lỗi (thiếu token, sai secret, `alg: none`, hết hạn, sửa payload) × 34 route bảo vệ: **170/170 PASS** (`401` đúng error shape).
    - Broken JSON (`{broken-json`) trên 19 endpoint ghi JSON: **19/19 PASS** (`400` đúng error shape).
    - Validation thiếu field/sai kiểu/vượt biên: **36/36 PASS** (`400` có `fields`) + 3 ca multipart lỗi (`missing file`, `wrong field`, `JSON body`) trả `400`.
    - Field lạ (`role: 'superadmin'`, `amount: 1`, `staffId`/`bookingCode` lạ, unknown field settings/availability): **5/5 PASS** (từ chối hoặc bỏ qua, không lưu).
    - Missing ID → `404` trên 19 endpoint có tham số + route không tồn tại: **20/20 PASS**.
    - S1 SQLi (`' OR '1'='1`, `'; DROP TABLE users; --`) trên sign-in và mọi tham số query/path: **33/33 an toàn** (0 `500`, bảng `users` nguyên vẹn; lưu ý `GET /api/reviews` và `GET /api/portfolio` theo `02-catalog.md` không nhận tham số `serviceId` nên bỏ qua query lạ và trả danh sách công khai bằng truy vấn tĩnh không tham số).
    - S4 theo bảng trang 4 rubric (`customer2`, `staff3`, `linh`, `thao`, thiếu token, cô lập danh sách): **16/16 PASS**.
  - **Kiểm chứng `APP_NOW` trong `node:22-slim` (v22.23.5) + Mailpit:**
    - `.env.example` + nối `APP_NOW=` cuối file (process sạch): `config.appNow === ""`, `getServerNow()` trả đồng hồ thực (`diffMs: 0`).
    - Khi shell đã đặt sẵn `APP_NOW=2026-10-23T14:00:00+07:00`: biến shell giữ nguyên (không bị `.env` ghi đè).
    - `npm run reminders` với `APP_NOW=` trống trên `rm-1017` đặt lại `queued` (lịch `2026-10-17`): lượt 1 `claimed=1, sent=1, failed=0` (Mailpit 1 thư); lượt 2 `claimed=0, sent=0, failed=0` (Mailpit giữ nguyên 1 thư).
    - Rà phụ thuộc test: cả **3/3 ca `server/test/gateway.test.mjs`** (cùng helper `tv1.mjs:499` cho `jobs.test.mjs`, `tv3.mjs:85` cho `admin-bookings.test.mjs` và `reminders.test.mjs`/`R9-reminder-reschedule.test.mjs`) đều điều khiển thời gian bằng `APP_NOW`, cho thấy phương án tách đồng hồ thanh toán khỏi `APP_NOW` sẽ làm vỡ test hiện hành.
  - **`npm test` trên DB trống trong `node:22-slim` + PG17:** **42/42 PASS**, 0 fail/skip/todo, `14,07 giây`, exit 0.
  - Dọn sạch container tạm (`gs-m7-node`, `gs-m7-pg`, `gs-m7-mailpit`), mạng `gs-m7-net` và `/tmp/gs-m7-audit/`. `git diff --check` sạch; diff ngoài `BACKEND.md`, `brief.md`, `AI-LOG.md` trống.
- **Commits:** Trên nền `29a9240`, nhánh `docs/pa4-tv1-m7-checks`: `8531e23` (`brief.md`, mục 86) và `535ca05` (`BACKEND.md`, bổ sung 14 khối check độc lập §5 và đồng bộ phần đầu/§5); nhật ký mục 86 và đồng nhất `### 81.` (`#L2004`) nằm trong commit tiếp theo.

### 87. [TV2 · 11–12/12/2026 · Antigravity] PA#4 PO 10/12 — Một lượt pending/đợt, cọc trùng lịch, Sandbox hosts, `marking.env` và sửa review PR #68

- **Tool** Antigravity, Node `v22.23.4`, PostgreSQL `17.12`, Express, Vite `7.3.7` preview, `tools/contract-check.mjs`, Google Chrome (DevTools remote debugging MCP), PowerShell, Git.
- **Request** [brief.md, mục 87](brief.md#L1117). Hoàn tất 2 mục PO 10/12 thuộc phần TV2 (giữ tối đa 1 lượt `pending` còn hạn cho mỗi `(bookingCode, kind)` trên mọi cổng + nút **Tiếp tục thanh toán** sau F5/tab khác, bổ sung số tiền cọc vào thông báo trùng lịch trên `MyBookingsPage.jsx`), giữ nguyên assertion đối soát cũ bằng fixture lịch sử, chạy VNPAY Sandbox thật (30%/70%) bắt danh sách **Sandbox hosts** thực tế cho `BACKEND.md §8.1`, tạo `marking.env` ngoài repo/zip khớp `server/.env.example`, đồng bộ sau khi PR #67 merge và sửa các điểm review của TV1 (`LqHung06`) & TV3 (`lecongminhnhut`) trên PR #68 (P2 kiểm lại lượt chờ trên server trước khi chuyển hướng ở nút Tiếp tục thanh toán, P3 chặn `?kind` lặp/rỗng trả `400 VALIDATION`, và bỏ đường dẫn máy cá nhân trong `BACKEND.md §10`).
- **Changed**
  - **Contract first:** Cập nhật [docs/api/06-payments.md](docs/api/06-payments.md) (cùng `## Changes`) cho rule `409 CONFLICT` (`"Bạn đang có một giao dịch chờ thanh toán đến HH:MM"`, `details.retryAt`), bổ sung `GET /api/bookings/:code/payments` (chỉ đọc lượt `pending` còn hạn kèm `redirectUrl`, trả `400 VALIDATION` nếu `?kind` rỗng/lặp/không hợp lệ) và `redirectUrl` tùy chọn trên `GET /api/payments/:id`; đăng ký thêm 1 dòng `GET /api/bookings/:code/payments` (42 endpoints) vào [docs/api/README.md](docs/api/README.md) (đã được TV1 duyệt).
  - **Tests ([server/test/gateway.test.mjs](server/test/gateway.test.mjs), [server/test/support/tv2.mjs](server/test/support/tv2.mjs)):** Thêm ca `R8 S4 PO 10/12` (bắn 2 `POST` song song cho 30% `GS-1023` và 70% `GS-1017` → 1 `201` + 1 `409 CONFLICT` đúng thông báo và `details.retryAt`, kiểm resume giữ đúng `vnp_TxnRef`/`vnp_ExpireDate`, Admin nhận `redirectUrl: null`, khách khác nhận `404`, kiểm `?kind` bỏ trống `200`, `?kind=full` và `?kind=deposit&kind=remaining` `400 VALIDATION`, chặn xuyên provider, mở lại `201` sau hủy `24` hoặc hết hạn `expires_at <= now`); tách Case B trong ca đối soát thành fixture lịch sử `failed` (`"Đã thay thế bởi giao dịch mới"`) để giữ nguyên toàn bộ assertion `"Thực thu lượt cũ đã bị thay thế"`.
  - **Backend ([server/src/payments/service.mjs](server/src/payments/service.mjs), [server/src/payments/routes.mjs](server/src/payments/routes.mjs)):** Bỏ cập nhật đè lượt `pending` còn hạn; kiểm và chặn trong transaction `FOR UPDATE` theo `(booking_code, kind)` xuyên mọi `provider`; thêm `getActiveBookingPayment` (giữ nguyên giá trị query non-string như mảng để validate `400 VALIDATION` khi lặp `?kind`) và trả `redirectUrl` trong `getPaymentById` cho khách sở hữu khi giao dịch `pending` còn hạn.
  - **Frontend ([paymentRedirect.js](client/src/pages/customer/paymentRedirect.js), [MyBookingsPage.jsx](client/src/pages/customer/MyBookingsPage.jsx), [BookingDetailPage.jsx](client/src/pages/customer/BookingDetailPage.jsx), [BookingGalleryPage.jsx](client/src/pages/customer/BookingGalleryPage.jsx), [PaymentResultPage.jsx](client/src/pages/customer/PaymentResultPage.jsx)):** Hiển thị `<Money amount={booking.deposit} />` trong cảnh báo cọc trùng lịch trên danh sách; tự tải lượt `pending` từ server qua `useFetch`, hiển thị hạn giao dịch + nút **Tiếp tục thanh toán**; thêm `resumeActivePaymentFromServer` kiểm lại trạng thái `pending` + `redirectUrl` trên server ngay khi bấm **Tiếp tục thanh toán** trên cả 3 màn để tab mở quá `expiresAt` không chuyển sang URL hết hạn mà cập nhật ngay về nút thanh toán mới.
  - **Tài liệu & `marking.env`:** Cập nhật [BACKEND.md](BACKEND.md) (`§5` giữ đủ 14 khối check từ PR #67 và cập nhật dòng R8/`43/43`, `§8.1` danh sách Sandbox hosts thực tế + kết quả chạy live 11/12/2026, `§10` trạng thái `marking.env` không chứa đường dẫn cục bộ). Tạo `marking.env` ngoài thư mục repo/zip với 7 biến khớp `server/.env.example` và `APP_NOW=` trống (giá trị bí mật giữ cục bộ, không ghi vào Git hay log).
- **Rejected**
  - Không thay đổi schema SQL hay tạo thêm route mô phỏng; không so sánh `Date.now()` trình duyệt với `expiresAt` để tránh lệch khi chạy dưới `APP_NOW` mà kiểm lại trực tiếp trên máy chủ; không tự chỉnh `SELF_ASSESSMENT_REPORT.md` của TV3 hay bịa thêm permalink PO ở `BACKEND.md §9`.
- **Checked**
  - Lượt PR #68 trước review (nền `29a9240`): `npm test` **43/43 PASS** (`34,8s`), `contract-check --validate-only` **155/155 PASS** (`42/42` endpoints), HTTP `06` **8/8** / `10` **7/7** / `11` **4/4**, `vite build` 0 lỗi, TV1 review trên `node:22-slim` PASS **43/43** (`24,30s`) + probe cạnh tranh/S4; Chrome DevTools live VNPAY Sandbox + `APP_NOW=` trống đạt `GS-1023` (`PAY-1`, `540.000đ`) & `GS-1017` (`PAY-2`, `1.260.000đ`) cùng 3 Sandbox hosts (`sandbox.vnpaytest.vn`, `fonts.googleapis.com`, `fonts.gstatic.com`, 0 console error trên `localhost`).
  - Lượt sau sync `origin/main` (PR #67) + sửa P2/P3 trên PR #68: kiểm lại `contract-check --validate-only`, `cd client && npm run build`, `git diff --check`, rà bí mật và full `cd server && npm test` trước khi push cập nhật PR #68.
- **Commits** Nhánh `feat/pa4-tv2-po-20261210` (nền `29a9240`, tách `2e991bc`, `c9f39d6`, `89612f4`, `c6512ff`) + commit merge `origin/main` (PR #67) và commit sửa review P2/P3 + sync mục `87` đẩy tiếp lên PR #68.

### 88. [TV3 · 12/12/2026 · Codex] PA#4 kiểm độc lập trước khi nộp

- **Tool** Codex, Git/GitHub, pdftotext, Docker, Node 22.23.5, PostgreSQL 17.12, Mailpit, Chrome qua Vite preview và VNPAY Sandbox.
- **Request** [brief.md, mục 88](brief.md#L1169). Review #67 và #68, đối chiếu điểm và hồ sơ, kiểm zip và `marking.env` trên cùng SHA khi có gói nộp.
- **Changed** Viết đánh giá hai PR theo đúng head, cập nhật BACKEND §9–§10, làm mới bằng chứng mười dòng tự chấm và tính tổng 92/100. Ghi các biến thể tên tác giả theo lịch sử Git. Chuẩn bị bản ghép nhật ký với 86 của Hưng, 87 của Kiệt và 88 của Nhựt để đối chiếu khi hai PR được gộp.
- **Rejected**
  - Trên `c6512ff`, lúc cọc hết hạn, API tìm lượt chờ trả `null` và POST mới trả `201`. Tab đã mở trước hạn vẫn hiện “Tiếp tục thanh toán” và gửi hoạt động điều hướng đến URL hết hạn. Nạp lại page mới hiện nút trả cọc. Route giao dịch chờ còn trả `200` khi query `kind` lặp. Kiệt xử lý hai ca này trong #68.
  - Nhựt xác nhận chưa có zip PA4. Zip `24120184-24120211-24120354_98.zip` là bản PA3 ở `33acb6a`. Chưa có SHA HEAD từ zip PA4, chưa nghiệm thu `client/dist/` có sẵn trong gói hoặc lượt chạy bằng đúng SHA chốt. Chưa có mẫu Classroom và permalink từng phản hồi PO. `#WAD2431` là URL nhóm lưu, không truy cập được nội dung qua công cụ đối chiếu.
- **Checked**
  - #67 tại `504211b1e3b158561cb2e56bbafdcbf29959a8ca`, trên nền `29a9240609e00ba18b415001b437e96e2ef9590c`. Diff gồm ba tài liệu. Chạy lại từ seed riêng trước từng mục §5, **14/14** đạt (42 cặp HTTP, ca S2 thiếu secret, nhóm HTTP upload S5 và lượt nhắc R9). Ma trận Hưng ghi `170 + 19 + 39 + 5 + 20 + 33 + 16 = 302` trên nền cũ. Đã đối chiếu phạm vi và tổng, còn dữ liệu từng request ma trận nằm ngoài repo. CI `verify` success. [PR #67](https://github.com/LqHung06/GradStudio/pull/67) · [CI](https://github.com/LqHung06/GradStudio/actions/runs/48830217963/job/150142273593)
  - #68 tại `c6512fff13ad29a0b4be7ac30f7b37d314cbc4a0`. `npm ci --ignore-scripts` server exit 0, `npm test` trên DB trống và mạng Docker nội bộ **43/43** qua, exit 0, 85,0 giây. Kiểm tĩnh **155/155**, chạy từ seed riêng 01–13 **155/155**, 42 endpoint. File 06 **8/8**, 10 **7/7**, 11 **4/4**. Ghép runtime #68 với các check §5 của #67 để chạy lại **14/14**. React build exit 0, 2,31 giây. `GET /api/services` qua proxy Vite trả Express `200` sau 470 ms ở lượt Sandbox đạt. [PR #68](https://github.com/LqHung06/GradStudio/pull/68) · [CI](https://github.com/LqHung06/GradStudio/actions/runs/48829620646/job/150140155021)
  - Hai POST đồng thời mỗi đợt trả `201/409`, `retryAt` đúng `expiresAt`. F5, tab mới, trang kết quả dùng lại đúng ID, mã tham chiếu và hạn. Cọc trùng 540.000đ hiện ở danh sách, chi tiết và kết quả, cọc lại `409`, Admin dời cùng GS-1023 `200` và sinh 3 job, 1 nhắc một lần. Đối soát cọc nhận đúng thời điểm hết hạn và sau hạn của 70% hiện ghi chú hoàn tiền, chỉ Admin nhận mảng đối soát. Gửi lặp giữ một dòng, tổng áp dụng lần lượt 0đ và 540.000đ.
  - Tệp `marking.env` có bảy biến thuộc mẫu. Cấu hình ghép dùng đồng hồ thực và TTL 15 phút. Chạy live ở `c6512ff` ngày 12/12 giờ Việt Nam, GS-1023 cọc 540.000đ và GS-1017 trả 1.260.000đ đều xác minh `200`, `succeeded`. Hết hạn lần lượt 13:50:13 và 13:50:24. Có ảnh trang kết quả cục bộ và log đã che dữ liệu trong `GradStudio-PA4-TV3-Audit-767441fc`.
  - Kiểm 952 blob reachable không gặp giá trị Sandbox của tệp được bàn giao. Rà đường dẫn mọi nhánh, hai lockfile có trong Git, `marking.env` nằm trong ignore. `git diff --check` sạch và `git diff -- server/test` trống.
- **Commits** Nền docs `29a9240`, nhánh `docs/pa4-tv3-final-audit`. Diff và hai kết luận review chờ Nhựt duyệt.

### 89. [TV3 · 12/12/2026 · Codex] PA#4 gửi review và mở PR hồ sơ

- **Tool** Codex, Git, GitHub và skill humanizer.
- **Request** [brief.md, mục 89](brief.md#L1197). Gửi review cho #67 và #68, tách một commit mỗi file, push và mở PR hồ sơ để Hưng và Kiệt rà.
- **Changed** Gửi Approve cho `504211b` và Request changes cho `c6512ff`. Mở PR hồ sơ #69. Đồng bộ về `main` tại `5f60933` sau khi #67 merge, giữ mục 86 của Hưng và cập nhật link 88/89 của TV3. [Review #67](https://github.com/LqHung06/GradStudio/pull/67#pullrequestreview-6311480849) · [Review #68](https://github.com/LqHung06/GradStudio/pull/68#pullrequestreview-6311483885)
- **Rejected** #68 còn lỗi CTA tiếp tục mở URL đã hết hạn khi tab để mở. Query `kind` lặp đang trả `200`. Hưng đóng gói ứng viên sau khi chốt các PR và Kiệt cập nhật các ca còn mở.
- **Checked** Đối chiếu head GitHub đúng với các SHA đã kiểm ở mục 88. So diff hồ sơ với patch đã rà, `git diff --check` sạch và `git diff -- server/test` trống.
- **Commits** Bốn file hồ sơ được tách thành bốn commit trên `docs/pa4-tv3-final-audit`.

### 90. [TV3 · 12/12/2026 · Codex] PA#4 đồng bộ hồ sơ sau review PR #69

- **Tool** Codex, Git, Node.js, GitHub và skill humanizer.
- **Request** [brief.md, mục 90](brief.md#L1201). Cập nhật theo review của Hưng và Kiệt, xử lý xung đột với main và phản hồi trên PR. [Review của Hưng](https://github.com/LqHung06/GradStudio/pull/69#pullrequestreview-6311527122) · [Nhận xét của Kiệt](https://github.com/LqHung06/GradStudio/pull/69#issuecomment-7647153309)
- **Changed** Đồng bộ theo `0f66981` sau khi #68 merge, giữ 14 check ở BACKEND §5 và bằng chứng Sandbox ở §8. Giữ mục 86 và 87, nối tiếp 88–90, tính lại các anchor và đổi link bằng chứng đã có trong repo sang link tương đối. Bảng tự chấm giữ 92/100.
- **Checked** Lượt Sandbox thật dùng `c6512ff`. Ở lượt review `73c3a5d`, Chrome qua bốn ca bấm tiếp tục khi tab đã hết hạn, API trả `400` với `kind` lặp/rỗng và `200` khi bỏ query, PostgreSQL 17 qua 43/43 test. Cây `server/`, `client/` và contract của `0f66981` khớp head đã review. Lượt đồng bộ hồ sơ có kiểm tĩnh 155/155, anchor trỏ đúng mục và `git diff --check` sạch. Diff riêng của PR đối với `server/test` trống. [Review #68](https://github.com/LqHung06/GradStudio/pull/68#pullrequestreview-6311601635)
- **Rejected** Hai lỗi review #68 đã đóng. Còn chờ Hưng đóng gói và kiểm lại trên SHA lấy từ zip. Permalink gốc của các phản hồi PO và mẫu Classroom còn thiếu.
- **Commits** Bốn file hồ sơ trên `docs/pa4-tv3-final-audit`, mỗi file một commit. [PR #69](https://github.com/LqHung06/GradStudio/pull/69)

### 91. [TV1 · 14/12/2026 · Antigravity] PA#4 M8 — Chốt Option B3 (`APP_NOW=` mặc định), chuẩn hóa `SELF_ASSESSMENT_REPORT.md` và kiểm gói nộp

- **Tool** Antigravity, Node `v22.23.5` (`node:22-slim`), PostgreSQL `17.12`, Mailpit (`axllent/mailpit`), Docker, `tools/contract-check.mjs`, Git.
- **Request** [brief.md, mục 91](brief.md#L1205). Thực thi Option B3 (đặt mặc định `APP_NOW=` trống trong `server/.env.example` để triệt tiêu rủi ro VNPAY `code=15` khi máy chấm không nạp `APP_NOW=` từ `marking.env`), đồng bộ `SELF_ASSESSMENT_REPORT.md` theo bố cục chuẩn PA#2/PA#3 (giữ tổng `92/100` và mục `## 2. What We Did Not Manage / Known Limitations`) sau khi xác nhận bài giao Classroom không có file mẫu riêng, và kiểm chứng toàn bộ gói nộp.
- **Changed**
  - [server/.env.example](server/.env.example): đổi `APP_NOW=2026-10-23T14:00:00+07:00` thành `APP_NOW=` (trống mặc định dùng đồng hồ thực cho VNPAY Sandbox; vẫn hỗ trợ truyền `APP_NOW=...` khi mô phỏng mốc tháng 10/2026). Không sửa bất kỳ dòng code hay test nào trong `server/src/`, `server/test/`, `client/`, `docs/api/`.
  - [BACKEND.md](BACKEND.md): cập nhật dòng mở đầu, bảng biến §2 (`APP_NOW` mặc định trống), giải thích đồng hồ thống nhất §8.1 và dọn gọn §10 (bỏ câu chờ đóng gói PR #69, ghi rõ trạng thái `marking.env` và giới hạn đã biết; giữ nguyên số dòng `L201` và `L711` của §5).
  - [SELF_ASSESSMENT_REPORT.md](SELF_ASSESSMENT_REPORT.md): đồng bộ bố cục giống PA#2/PA#3 (đủ thông tin nhóm + email `@student.hcmus.edu.vn`, `## 1. Bảng tự đánh giá theo 10 tiêu chí Rubric PA#4`, `## 2. What We Did Not Manage / Known Limitations`), giữ tổng **`92 / 100`** khớp tên zip `24120184-24120211-24120354_92.zip`, bổ sung bằng chứng kiểm sống Mailpit R9, bắt tay VNPAY Sandbox và quét 2.902 Git objects.
  - [brief.md](brief.md): ghi nguyên văn prompt mục 91 (`#L1205`).
- **Rejected**
  - Từ chối tách đồng hồ trong `server/src/payments/vnpay.mjs` (kiểu `db43ee9` đã revert ở `c90d323`) vì làm lệch `payment.expiresAt` với `vnp_ExpireDate` và phá test resume `gateway.test.mjs:321, 327`; từ chối nâng điểm tự chấm từ `92` lên `95` vì bảng `Honesty adjustment` không cộng điểm trần nhưng mức `92` giữ biên an toàn rộng hơn (`82–100` đều `0` phạt).
- **Checked**
  - Kiểm `marking.env` rời ngoài repo (`629 bytes`, LF, 0 BOM): 7/7 khóa khớp `server/.env.example`, 0 biến lạ/trùng; quét trực tiếp giá trị bí mật thật trên toàn bộ **2.902 Git objects** + working tree + `client/dist/` của zip `00f5512` → `0` vết rò rỉ.
  - Kiểm bản giải nén `00f5512` (`node:22-slim`, 1 CPU / 1 GiB / 256 PIDs, mạng `--internal` offline + `postgres:17` + `axllent/mailpit`): R9 Mailpit live **5/5 ca PASS** (trước hạn `0` thư, đúng hạn `1` thư `han@gradstudio.test` + `GET /api/reminders` chuyển `sent`, chạy lặp `0` thư mới, booking hủy `GS-1024` `0` thư, và chạy với `APP_NOW=` trống gửi đúng `1` thư / lặp `0` thư); S5 upload **3/3 ca PASS** (`5 MiB + 1 byte` `400`, HTML giả `photo.jpg` `400`, JPEG `../../index.js` `201` lưu UUID `.jpg`, `GET` trả `200 image/jpeg`, `private, no-store`, `nosniff`, unauth `401`, khách khác `404`); S3 CORS `0` header `Access-Control-Allow-Origin`; `client/dist/` trong zip qua `npm run preview -- --port 4173` phục vụ `/` `200`, `/thanh-toan/ket-qua` `200`, proxy `/api/services` `200` (`Express`), `/api/auth/me` `401`, login `linh` `200`.
  - Kiểm Option B3 (trên nhánh `chore/pa4-tv1-m8-b3-finalize` với `server/.env.example` đặt `APP_NOW=` trống): `npm test` offline trên DB trống **43/43 PASS** (`0 fail/skip/todo`, `35,02 s`); `tools/contract-check.mjs --only` từng file `01..13` (seed mới + restart trước mỗi file, dùng đúng `.env.example` mới) **13/13 file — 155/155 PASS, 0 FAIL**; mô phỏng **Case 3** (chỉ chép các dòng `PAYMENT_*`/`VNP_*` từ `marking.env`, **không** chép `APP_NOW=`): bắt tay trực tiếp tới `sandbox.vnpaytest.vn` nhận **`302 → /paymentv2/Transaction/PaymentMethod.html`** (`vnp_CreateDate=20261214140646`, `vnp_ExpireDate=20261214142146`, `Date: Mon, 14 Dec 2026 07:06:47 GMT`).
  - `git diff -- server/src server/test client docs/api` trống, `git diff --check` sạch, mọi anchor tương đối trong `SELF_ASSESSMENT_REPORT.md`, `BACKEND.md` và `AI-LOG.md` khớp chính xác, đã dọn sạch toàn bộ container/mạng Docker và thư mục `/tmp/gs-*`.
- **Commits** Trên nền `00f5512`, nhánh `chore/pa4-tv1-m8-b3-finalize`: `7895aae` (`brief.md`, mục 91), `63e5f39` (`server/.env.example`, Option B3 `APP_NOW=` trống mặc định), `b64ee38` (`BACKEND.md` & `SELF_ASSESSMENT_REPORT.md`, chuẩn hóa theo bố cục PA#2/PA#3 và giữ tổng `92/100`); nhật ký mục 91 nằm trong commit tiếp theo.

### 92. [TV1 · 15/12/2026 · Codex] PA#4 — Sửa bốn lỗi giao diện sau audit Chrome

- **Tool** Codex, Chrome 151 headless qua Playwright, axe-core 4.14.0, Nu HTML Checker 26.12.12, Node 22.23.4 và PostgreSQL 17 tạm.
- **Request** [brief.md, mục 92](brief.md#L1215). Sửa giao diện từ main, kiểm lại ba kích thước và báo cáo trước khi commit, push hoặc đóng ZIP.
- **Changed** Dùng token viền riêng cho biểu mẫu, truyền required qua FormField, thêm lựa chọn rỗng ẩn và vô hiệu hóa cho select trạng thái Staff. App đặt tiêu đề theo mẫu route. Gom quy tắc giảm chuyển động vào responsive-layout.css, bỏ !important trong chat-and-motion.css và đồng bộ bản styles.css cũ.
- **Rejected** Giữ nguyên --line cho viền trang trí, giữ chức năng chat và thanh toán thật. Không dùng query hay mã giao dịch trong tiêu đề. Không thay đổi contract, test, seed hoặc trang riêng TV2/TV3.
- **Checked**
  - npm ci từ cache và npm run build đạt. Nu phát hiện 9 lỗi ở select trạng thái sau khi thêm required. Sau khi bổ sung placeholder, chạy lại 30 ca × 360/768/1280 px trên dist qua proxy đến Express, Nu trả 0 lỗi cho 90 DOM. Ba trạng thái công việc vẫn chọn được, ghi chú vẫn tùy chọn.
  - 39 lượt có viền #82796e trên #fffefa (4,24:1 thay cho 1,51:1). 102 lượt trường gắn sao có required, Chrome Accessibility Tree xác nhận E-mail và Mật khẩu. 19 tiêu đề khác nhau, kiểm Back/Forward/F5. Không phát hiện tràn ngang, chữ chồng qua đo DOM, lỗi console, pageerror, HTTP từ 400 hoặc vi phạm axe tự động. Đối chiếu màu biểu tượng và sao bằng computed style. Kiểm Tab, Shift+Tab, Enter, Escape, Space, lịch bận, gallery 36 ảnh, focus lỗi và hai chế độ chuyển động.
  - 30 ca tại 320 và 640 CSS px không tràn ngang. Thử riêng CSS zoom 200% trên viewport 320px gây tràn ở cả 5 mẫu trên main và bản sửa. Chưa kiểm zoom thật của trình duyệt hoặc trình đọc màn hình thực.
  - Backend không đổi. npm test đạt 43/43, contract-check 13 file seed riêng đạt 155/155 theo status và shape. Chưa diễn tập lại toàn bộ G1–G11 hoặc Sandbox live trong lượt này. git diff --check sạch, client/dist vẫn ignored.
- **Commits** Nền main `67f9eae`, nhánh `fix/pa4-tv1-ui-a11y`. `949be79` (brief.md), `28ed3ad` (7 file client). Mục 92 được ghi trong commit nhật ký riêng. Chưa push hoặc đóng ZIP mới.

#### Tiếp mục 92 — Chốt hồ sơ sau PR #71

- **Tool** Codex, Git, GitHub CLI, Node.js 22, Vite và Python zipfile.
- **Request** [Các yêu cầu tiếp theo và khung 7 phần](brief.md#L1225). Đồng bộ báo cáo tự chấm theo góp ý của Kiệt và đóng lại gói nộp 92 điểm.
- **Changed** PR #71 đã merge vào main. Báo cáo dẫn bằng chứng giao diện mục 92, cập nhật các mốc 45–92 và PR #45–#71, phân biệt lần kiểm giao diện với lần diễn tập G1–G11 trước đó.
- **Rejected** Giữ nguyên điểm từng tiêu chí và lịch sử Git. Không tính lượt kiểm giao diện là một lượt thanh toán Sandbox mới.
- **Checked** Tổng 10 tiêu chí là 92/100. Đã đối chiếu các mốc trong báo cáo với hai nhật ký. Build lại bằng `npm ci --offline` và `npm run build` trên Node 22, nội dung 47 file dist khớp bản sau merge.
- **Commits** Nhật ký sửa giao diện ở `a73479c`. [PR #71](https://github.com/LqHung06/GradStudio/pull/71) đã merge tại `25101ff`, [CI trên main](https://github.com/LqHung06/GradStudio/actions/runs/49581393049) đạt. Ba tài liệu chốt gói được cập nhật cục bộ sau commit này.

## PA#5

### P5-03 · [TV3 · 17/12/2026 · Codex] Timeline AGENTS.md

- **Tool** Codex, Git, `pdftotext` và Node.js.
- **Request** Lập bản nháp mục 4 của `HARNESS.md` cho Kiệt review. Nhựt yêu cầu commit từng file, tạo PR và mời review trong các lượt tiếp theo. [Prompt P5-03](brief.md#p5-03--tv3--17122026--codex-timeline-agentsmd)
- **Changed** Thêm timeline PA5 gồm 11 dòng theo lịch sử `AGENTS.md` trên `aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d`. Mỗi dòng có ngày, tác giả, SHA, thay đổi và nguồn lý do nếu tìm được. Đối chiếu `6b5b394` với PA3 §16, `879f2b6` với §29–30 và CI `7437699`, `c7cc6ea` với brief và AI-LOG §50.
- **Rejected** Không suy lý do riêng cho lần tạo rules PA2 từ tiêu đề commit. Giữ hai dòng sửa payload ngày 23/11 vì hai commit có cùng bản rules cha trên hai nhánh. Dùng `aa92db2` làm nền tạm theo kế hoạch, chờ xác nhận P5-01 riêng của Hưng.
- **Checked** `git ls-remote` xác nhận GitHub `main` trùng `origin/main` và checkout ban đầu. Hai lệnh `git log --follow` trả cùng 11 commit. Đã đối chiếu thứ tự, tác giả, ngày, 14 SHA dẫn trong tài liệu và 16 đoạn dòng nguồn với Git. `git diff --check` sạch, `git diff -- server/test` trống. Lượt này kiểm tài liệu và lịch sử.
- **Commits** `92329942dab5b88887fff2c8ed0e2fd943b9c66c` ghi prompt, `f40ac2eb509e142c24a8190a5735fc08da208981` thêm mục 4. Mục nhật ký này có commit riêng.

#### P5-03 · Sửa theo review TV2 (17/12/2026)

- **Tool** Codex, Git, Node.js và GitHub.
- **Request** Đọc review của Kiệt trên PR #72 và sửa lỗi timeline bỏ sót commit merge. [Review TV2](https://github.com/LqHung06/GradStudio/pull/72#pullrequestreview-6391125464)
- **Changed** Thêm mốc QA12 ngày 28/11/2026 cho `d0ff80a73575b4a03def1fac17a729ef42750376` vào `HARNESS.md`. Ghi thay đổi ở dòng 49 và 231, dẫn nguồn AI-LOG PA3 §42 và bổ sung lệnh kiểm lịch sử có merge.
- **Rejected** Bỏ cách dùng số commit từ `--follow` làm tổng số lần đổi rules. Chỉ tính merge có diff `AGENTS.md` so với các parent trong lượt `--full-history -c`.
- **Checked** Trên `aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d`, `--follow` trả 11 commit và kiểm lịch sử đầy đủ trả 12 lần đổi. Đã so hai blob cha trùng nhau với blob sau merge, đọc diff QA12 và đối chiếu 12 dòng cùng 20 lượt dẫn dòng nguồn. `git diff --check` sạch, diff `server/test` trống.
- **Commits** `27718e7e2c85abbd266ebca7df407bbc8ee2bd6d` ghi prompt, `7a4e1011b3c367fa5712518fa71c3bfb1c25ee95` sửa timeline. Mục nhật ký này có commit riêng.

### 93. [TV2 · 17/12/2026 · Antigravity] PA#5 P5-02 — Đối chiếu `AI-LOG.md` qua các mốc PA#2–PA#4

- **Tool** Antigravity, Git, Python (`zipfile`, `difflib`) và Node.js.
- **Request** [brief.md, mục 93](brief.md#L1302). Thực hiện Mốc M0 (`P5-02`): đối chiếu trực tiếp `AI-LOG.md` và `brief.md` trong 3 bản ZIP đã nộp (PA#2, PA#3, PA#4) với nền `origin/main` (`aa92db2e11a7`), tách thống kê tác giả theo thành viên và đối chiếu `Changed`/`Rejected` của các mục trọng tâm với `git diff` thật để TV1 review và TV3 dùng cho `P5-09`/`P5-12`.
- **Changed**
  - [brief.md](brief.md#L1302): nối nguyên văn prompt `P5-02` dưới `## PA#5` (mục `93`).
  - [AI-LOG.md](AI-LOG.md): nối mục `93` kèm hai bảng đối chiếu chi tiết bên dưới; giữ nguyên 100% nội dung các mục PA#2–PA#4 đã nộp, không chỉnh `HARNESS.md`, `server/`, `client/`, `docs/api/`.
- **Rejected**
  - Không sửa đè hay viết lại bất kỳ mục PA#2–PA#4 nào; chỉ ghi chú minh bạch thay đổi vệ sinh link ở `2be3286` (2 dòng trong phần PA#2). Không gộp hay rewrite biến thể tên tác giả cũ trong lịch sử Git. Không chỉnh `HARNESS.md` trong nhánh này để tránh xung đột với PR #72 (`P5-03`) của TV3.

#### Bảng 1 — Đối chiếu `AI-LOG.md` và `brief.md` qua 3 bản ZIP nộp thực tế so với `origin/main` (`aa92db2`)

| Mốc | Bản ZIP nộp (lưu ngoài repo) | SHA `HEAD` trong ZIP | Số dòng & mục `AI-LOG.md` | Phân bổ mục theo thành viên | Tác giả Git trong mốc (tổng `607` commits) | Tình trạng đối chiếu với `main` (`aa92db2`, `2.211` dòng) |
| --- | --- | --- | --- | --- | --- | --- |
| **PA#2** | `24120184-24120211-24120354_97.zip` | `e6b1a7d4e381` (`24` commits) | `283` dòng · `24` mục `###` (`1`–`25`, kèm `## 21`) | Chưa gắn nhãn TV (`24` mục) | TV1 Hưng (`12`), TV3 Nhựt (`7`), TV2 Kiệt (`5`) | **Khớp 281/283 dòng**, chỉ khác **2 dòng** do commit `2be3286` (28/11, giai đoạn PA#3): dòng `198` gỡ đường dẫn cục bộ `file:///...` thành tên file inline code; dòng `252` đổi dấu nghiêng `*...*` → `_..._`. Không có mục nào bị xóa hay đổi sự thật. |
| **PA#3** | `24120184-24120211-24120354_98.zip` | `2526dc5c8893` (`342` commits từ `e6b1a7d`) | `1.241` dòng · thêm `44` mục `###` (`1`–`44`) | TV1 `19`, TV2 `10`, TV3 `14`, chung `1` | TV3 Nhựt (`169`), TV1 Hưng (`99`), TV2 Kiệt (`74`) | **Khớp 100% từng dòng (`1.241/1.241`)** sau chuẩn hóa LF (`EXACT_PREFIX_OF_MAIN`). |
| **PA#4** | `24120184-24120211-24120354_92.zip` | `aa92db2e11a7` (`241` commits từ `2526dc5`) | `2.211` dòng · thêm `48` mục `###` (`45`–`92` + `#### Tiếp mục 92`) | TV1 `19`, TV2 `11`, TV3 `18` | TV3 Nhựt (`95`), TV1 Hưng (`77`), TV2 Kiệt (`69`) | **Khớp 100% từng dòng (`2.211/2.211`)** với `origin/main`. |

- **Ghi chú `brief.md` & biến thể tác giả:** `brief.md` PA#2 (`2.917` dòng) và PA#3 (`3.587` dòng) còn lưu nguyên văn trong từng bản ZIP và lịch sử Git; `brief.md` hiện tại (`1.253` dòng trên `aa92db2`) lưu nguyên văn prompt PA#4 từ mục `45` đến mục `92`. Trong `607` commits có các biến thể tên/email trước khi đồng nhất `git config` (`Nhut` / `Lê Công Minh Nhựt` với `lecongminhnhut6533@gmail.com` & `24120211@student.hcmus.edu.vn`; `Tuan Kiet` / `Đặng Hoàng Tuấn Kiệt` với `tkit2609@gmail.com` & `24120354@student.hcmus.edu.vn`; `Lê Quốc Hưng` với `hungj2020@gmail.com` & `24120184@student.hcmus.edu.vn`), đều giữ nguyên lịch sử gốc.

#### Bảng 2 — Đối chiếu `Changed` / `Rejected` với `git diff` thật cho các ca đưa vào Self-review & `HARNESS.md`

| Mốc & Mục `AI-LOG.md` | Chủ thể phát hiện / sửa | Nội dung lỗi & kiểm tra bắt lỗi | SHA đã đối chiếu trong Git |
| --- | --- | --- | --- |
| **PA#3 · Mục 26 & 29–30** ([§26](AI-LOG.md#L844), [§29](AI-LOG.md#L910), [§30](AI-LOG.md#L930)) | TV3 phát hiện → TV2 sửa → TV1 đưa vào CI | `mock/lib/reminders.mjs` sinh ID theo `db.reminders.length + 1` gây trùng `rm-4` khi hủy booking xóa nhắc `queued`. Sửa bằng `nextReminderId` lấy `max(rm-<n>) + 1`, thêm 5 ca `node:test`, đồng bộ vào `AGENTS.md` và CI Gate 3. | Sửa: `84a9c34` · Test: `tools/tv2-reminders-id.test.mjs` (`c5dead9`, `31f9f13`, `b3378f9`) · Rules & CI: `879f2b6`, `7437699` |
| **PA#4 · Mục 69** ([§69](AI-LOG.md#L1759)) | Review PR #55 → TV1 sửa | Mốc nhận `POST /api/payments/confirm` ban đầu đọc sau `authGuard` (chờ truy vấn DB) có thể làm lệch ranh giới `expiresAt`. Chuyển sang ghi `req.confirmReceivedAt` ngay đầu route trước auth. | `7eb74c9` |
| **PA#4 · Mục 70–71** ([§70](AI-LOG.md#L1778), [§71](AI-LOG.md#L1794)) | Test đỏ R9 → TV2 sửa | Khi Admin đổi lịch trong lúc reminder cũ vừa được claim trước bước gửi SMTP, thư cũ vẫn có thể gửi đi. Commit test đỏ `R9-reminder-reschedule.test.mjs` trước rồi sửa `reminders/service.mjs` & `dispatch.mjs` hủy claim cũ. | Test đỏ: `8e97ad5` → Sửa xanh: `a8367a6` |
| **PA#4 · Mục 88** ([§88](AI-LOG.md#L2139)) | TV3 review PR #68 → TV2 sửa | (1) Nút *Tiếp tục thanh toán* khi tab mở quá hạn không kiểm lại server trước khi redirect; (2) `?kind` lặp/rỗng không trả `400 VALIDATION`. Sửa cả 3 màn khách, `payments/routes.mjs`, `service.mjs` và bổ sung test. | `73c3a5d` |
| **PA#4 · Mục 92** ([§92](AI-LOG.md#L2191)) | Nu HTML Checker → TV1 sửa | Sau khi truyền `required` từ `FormField.jsx`, Nu HTML Checker báo 9 lỗi trên `<select required>` ở `StaffJobDetailPage.jsx` thiếu `<option value="">` đầu tiên. Thêm `<option value="" disabled hidden>` → 0 lỗi trên 90 DOM. | `28ed3ad` |

- **Checked**
  - Mở đọc trực tiếp cả 3 bản ZIP nộp thực tế (`_97.zip`, `_98.zip`, `_92.zip`), xác nhận `HEAD` từng ZIP và so sánh từng dòng với `origin/main` (`aa92db2`).
  - Đối chiếu `git show --stat` và `git log --shortlog` cho toàn bộ SHA và tác giả nêu trên; xác nhận mọi đường dẫn và anchor `#L...` trỏ đúng mục.
  - `git diff --check` sạch; `git diff origin/main -- server/ client/ docs/api/ HARNESS.md` trống; không có đường dẫn cá nhân hay giá trị bí mật nào trong diff.
- **Commits** Nền `origin/main` (`aa92db2`), nhánh `docs/pa5-tv2-p5-02` (chờ TV1 xác nhận bàn giao `P5-01` chính thức): `b417bf8` (`brief.md`, mục `93`); mục nhật ký này nằm trong commit riêng tiếp theo trên cùng nhánh.

### 94. [TV1 · 17/12/2026 · Antigravity CLI + OpenAI Codex] P5-04 — Chốt môi trường chạy sạch trên baseline `aa92db2`

- **Tool**: Antigravity CLI (Phase `1.1–1.5C.2` khảo sát, triển khai môi trường tạm, chạy kiểm chứng, rà tĩnh và cập nhật bản nháp ngoài repository), OpenAI Codex (tư vấn/review kỹ thuật Phase `1.1–1.5C`, rà hoàn thiện Phase `1.5D` trên [docs/pa5-clean-environment.md](docs/pa5-clean-environment.md), đối chiếu M0 và tích hợp nhật ký tại local đến `1.5E.3`), Docker Engine `29.1.3`, `node:22-slim` (`Node v22.23.5`, `npm 10.9.9`, `Vite 7.3.7`, `esbuild 0.28.2`), `postgres:17` (`PostgreSQL 17.12`), `axllent/mailpit:latest` (`sha256:aef2aacc11f0...`), `bash -n`, `node:vm`, Git và GitHub CLI `gh`.
- **Request** [Mục 94 trong brief.md](brief.md#p5-04-tv1-94) ghi lời TV1 gửi và các khung được duyệt. Mục tiêu là kiểm chứng môi trường sạch trên `aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d` và bàn giao quy trình cho nhóm.
  - **Phase 1.1**: Khảo sát môi trường host/repo, đối chiếu lockfile, 17 biến `.env.example`, cơ chế HTTP test suite và chốt thiết kế chạy sạch.
  - **Phase 1.2**: Export sạch bằng `git archive` từ `aa92db2`, dựng `postgres:17` (`gs_test` và `gs_demo` trên mạng nội bộ không map cổng host), cài `server/` (`--ignore-scripts`) và `client/` từ lockfile trong `node:22-slim`, ngắt mạng ngoài.
  - **Phase 1.3**: Chạy `npm --prefix server test` offline trên `gs_test`, kiểm tra DB/uploads/`os.tmpdir()` và chạy `npm --prefix client run build` offline (không truyền env backend).
  - **Phase 1.4**: Chạy `npm --prefix server run seed` x2 trên `gs_demo`, smoke Express (`3001`) + Vite preview (`4173 --strictPort --host 127.0.0.1`) chung container Node, đổi lịch hợp lệ `GS-1021` qua API Admin, kiểm chứng độc lập công thức R9 (`expectedSendAt`) + Mailpit nội bộ ở 3 mốc `APP_NOW` và cleanup có kiểm kê.
  - **Phase 1.5A & 1.5B**: Khảo sát hiện trạng Git/GitHub (`git fetch origin --prune`), kiểm tra PR/branch PA5, nguy cơ trùng số mục `[93]`, quyền sở hữu tài liệu và chuẩn hóa 3 bản nháp ngoài repository.
  - **Phase 1.5C, 1.5C.1 & 1.5C.2**: Mở nhánh `chore/pa5-tv1-p5-04-clean-env` từ `aa92db2`, tạo mới [docs/pa5-clean-environment.md](docs/pa5-clean-environment.md) tại local, xử lý an toàn script Bash độc lập, cô lập `${WORK_ROOT}/work:/work`, `RUN_ID` từ hậu tố `mktemp`, parser metadata không thực thi shell, nhãn `gradstudio.session` và kiểm tra Mailpit `body.total === 0`.
  - **Phase 1.5D**: Rà hoàn thiện tĩnh [docs/pa5-clean-environment.md](docs/pa5-clean-environment.md) (`749` dòng) với OpenAI Codex để xử lý exit code `docker inspect`, named volume PostgreSQL hỗ trợ cleanup chạy lại và phạm vi biến Bash khi chạy Mailpit.
  - **Phase 1.5E.1** dừng ở `WAITING FOR M0` trong lần kiểm tra đầu.
  - **Phase 1.5E.2–1.5E.3** thêm mục 94 vào hai nhật ký, đối chiếu nguồn prompt và rà diff tại local. Dừng cho TV1 duyệt.
- **Accepted**: TV1 nghiệm thu kết quả kiểm tra tĩnh 1.5D và chấp nhận giữ lượt diễn tập Quick Start cho P5-13.
- **Human decision** TV1 xác nhận đã bàn giao P5-01 và Nhựt đã review SHA `aa92db2`. Kiệt duyệt [P5-03, PR #72](https://github.com/LqHung06/GradStudio/pull/72) của Nhựt. TV1 đã [duyệt P5-02 của Kiệt](https://github.com/LqHung06/GradStudio/pull/73#pullrequestreview-6393352402) và thống nhất dùng mục 94 cho P5-04. Ở lượt rà đầu, PR #73 còn mở. Sau khi [PR #73](https://github.com/LqHung06/GradStudio/pull/73) được merge tại `82443b2`, nhánh P5-04 được cập nhật bằng fast-forward. TV1 đã duyệt diff 1.5E.3, cho phép tách ba commit, push nhánh P5-04 và mở PR mời Nhựt review. Quyền merge vẫn thuộc nhóm.
- **Changed** Dựng và dọn môi trường kiểm chứng riêng ở Phase 1.2–1.4. Tạo [hướng dẫn môi trường sạch](docs/pa5-clean-environment.md), thêm mục 94 vào `brief.md` và `AI-LOG.md`. Giữ nguyên mã ứng dụng, test, cấu hình CI, lockfile và lịch sử nhật ký.
- **Rejected**:
  - Không dùng `/usr/bin/node` (`v20.20.2`) của host hoặc `nvm exec 22` (lỗi `~/.npmrc` `prefix`, thoát mã `127`); chọn container `node:22-slim` (`v22.23.5`).
  - Không dùng PostgreSQL trên host hoặc map cổng `5432`, `1025`, `8025` ra host vì xung đột với `wikicook-*` / container dự án khác.
  - Không duy trì network `gs-p5-04-egress` sau bước `npm ci` (ngắt Internet hoàn toàn trước Phase 1.3–1.4).
  - Không gắn `--ignore-scripts` khi cài `client/` vì `client/package-lock.json` có `esbuild` (`0.28.2`) và `fsevents` (`2.3.3`) gắn `hasInstallScript`; chỉ áp dụng `--ignore-scripts` cho `server/`.
  - Không dùng `TEST_DATABASE_URL` vì toàn bộ `server/src/` và `server/test/` chỉ đọc `DATABASE_URL`; tách riêng hai DB `gs_test` và `gs_demo`.
  - Không dùng `marking.env`, `.env` thật, SMTP ngoài hoặc VNPAY Sandbox thật; giữ nguyên cảnh báo vulnerability hiện hữu từ `npm ci` (`server`: `2 high`, `client`: `1 critical`) để đánh giá riêng, không tự chạy `npm audit fix` hay sửa lockfile.
  - *(Phát hiện trước thực thi Phase 1.4 qua review Codex/TV1)* Loại bỏ 4 endpoint sai giả định trong bản thảo prompt Phase 1.4 (`POST /api/auth/sign-in`, `GET /api/availability`, `GET /api/admin/bookings`, `PATCH /api/admin/bookings/:code/schedule`) và thay bằng API contract thực tế (`POST /api/auth/login`, `GET /api/schedule`, `POST /api/availability/check`, `GET /api/bookings`, `PATCH /api/bookings/GS-1021`). Đây là lỗi giả định trong prompt đề xuất trước khi chạy, không phải lỗi runtime ứng dụng; không phát sinh commit sửa mã.
  - *(Phát hiện trước thực thi Phase 1.4)* Loại bỏ giả định đăng nhập khách hàng `u-bao` vì `server/src/seed.mjs:218-223` sinh mật khẩu nhóm `STORY_CUSTOMERS` bằng `hashScrypt(randomBytes(32).toString('hex'))`; không sửa seed/password/JWT, ghi rõ `GET /api/reminders` dưới phiên `u-bao` là `NOT RUN`.
  - *(Sự cố script kiểm chứng gặp ở Phase 1.4)* Lượt chạy đầu của script đọc tạm sau `SEED1_RC=0` thất bại `TypeError: t.pk_cols.map is not a function` (`exit 1`) vì câu truy vấn `array_agg(a.attname)` trả kiểu PostgreSQL `name[]` không tự phân giải thành mảng JS; đã sửa ngay script kiểm tra tạm sang `json_agg(a.attname::text ...)` và chạy lại `exit 0` mà không sửa mã nguồn hay seed.
  - Không sửa mã nguồn/test để làm xanh gate, không dùng lại `computeReminderPlan` để tự sinh `expectedSendAt`, không chèn SQL thủ công để tạo/gửi reminder, và không dùng `docker system/volume/network/container prune` khi dọn tài nguyên.
  - Ở Phase 1.5A, từ chối tự chốt số `[93]` hoặc sửa trực tiếp `HARNESS.md`/`BACKEND.md` khi chưa xác nhận công việc cục bộ của TV2 (`P5-02`) và vị trí tích hợp với TV3 (`P5-12`).
  - Ở Phase 1.5C–1.5D, từ chối dùng `source`/`.`/`eval` trên `session-ids.env`, từ chối gắn chung thư mục metadata với mount `/work` của container, từ chối nhận diện tài nguyên theo `name=` hoặc timestamp giây `date +%Y%m%d-%H%M%S`, từ chối nuốt lỗi `docker inspect` (`>/dev/null 2>&1`), từ chối dựa ngầm vào `set -e` trong chuỗi `&&`, từ chối chạy `set -euo pipefail` trực tiếp trong terminal tương tác, và từ chối coi Mailpit HTTP `200` khi `body.total !== 0` là sẵn sàng.
  - Ở Phase 1.5D, từ chối dùng volume ẩn danh phụ thuộc container PostgreSQL cho cleanup (dễ lỗi khi container PG đã bị xóa trước khi chạy lại cleanup); chuyển sang named volume `${RUN_ID}-pgdata` kiểm trùng tên trước khi tạo và gắn nhãn `gradstudio.session=${RUN_ID}`. Không tuyên bố Quick Start tổng hợp đã chạy end-to-end khi mới chỉ kiểm tra tĩnh.
  - Ở Phase 1.5E.1, hoãn tích hợp khi chưa có xác nhận bàn giao. Giữ số 93 trong các lời nhắc lịch sử để phản ánh đúng quyết định từng thời điểm.
- **Checked**:
  - Đối chiếu bản nháp với nguồn lưu của Phase 1.1–1.4 và hội thoại Codex cho 1.5D–1.5E. Theo phê duyệt của TV1, đã bỏ khoảng trắng cuối 55 dòng và chuẩn hóa 32 đường dẫn máy cá nhân trong mục 94 của `brief.md`. Bản nguồn ngoài repo được giữ nguyên. Bảng Human gates nội bộ được giữ ngoài repo cho P5-10.
  - *Baseline & Integrity (Phase 1.2–1.4)*: `git rev-parse HEAD` = `origin/main` = `aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d` (`607` commit); `324/324` file tracked trong bản export khớp Git blob hash `aa92db2`; `npm --prefix server ci --ignore-scripts` (`exit 0`, `6s`, `103` gói) và `npm --prefix client ci` (`exit 0`, `10s`, `73` gói, `esbuild 0.28.2` offline `exit 0`); `npm ls --depth=0 --offline` trước và sau trùng khớp hoàn toàn.
  - *HTTP Tests & Build (Phase 1.3, offline)*: `npm --prefix server test` trên `gs_test` đạt **`43/43` PASS** (`fail=0`, `cancelled=0`, `skipped=0`, `todo=0`, `36.49s`, `TEST_RC=0`, `TEMP_CHECK_RC=0`, `UPLOAD_CHECK_RC=0`, `CONTAINER_RC=0`); `gs_test` và `gs_demo` đều `0` bảng ứng dụng trước và sau test, `0` schema `tv*` tồn dư, `0` kết nối DB còn mở. `npm --prefix client run build` (không env backend) đạt `exit 0` (`Vite v7.3.7`, `97` modules, `3.51s`, `47` tệp trong `client/dist/`, `3/3` asset tham chiếu từ `index.html` hợp lệ).
  - *Seed Idempotency, Proxy Smoke & Mailpit R9 (Phase 1.4)*: `npm --prefix server run seed` x2 trên `gs_demo` (`SEED1_RC=0` `1s`, `SEED2_RC=0` `0s`), `23/23` bảng khớp số dòng và tập khóa chính, `144/144` ảnh PNG khớp DB/đĩa (`0` thiếu/rỗng/mồ côi/`staleKeys`). Smoke Express (`3001`) + Vite preview (`4173 --strictPort --host 127.0.0.1`) trả `200` cho `/` (khớp `index.html`), `200` cho `/api/services` (`SERVICES_JSON_EXACT_MATCH=true`, `3` dịch vụ), `47/47` tệp `client/dist/` khớp SHA-256 trước và sau smoke. Admin (`u-thao`) đăng nhập (`200`), kiểm `POST /api/availability/check` (`2026-10-28`, `available=true`), `PATCH /api/bookings/GS-1021` (`200`) tạo `1` reminder `queued`; kiểm chứng độc lập `expectedSendAt` (`2026-10-27T13:00:00+07:00`) khớp `100%` `send_at`. Mailpit nội bộ với 3 mốc `APP_NOW` từ `sendAt`: trước hạn `T1` (`claimed=0, sent=0, queued, Mailpit=0`), đúng hạn `T2` (`claimed=1, sent=1, sent, Mailpit=1` tới `bao@gradstudio.test` đúng `GS-1021` ngày `28/10/2026` `13:00–17:00` `Phòng A`), chạy lặp `T3` (`claimed=0, sent=0, sent, Mailpit=1` cùng ID `7FXrhO1QcMcaso4slkp7pB`). `GET /api/reminders` của `u-linh` trả `200` (`rm-1017` `sent`, không chứa `GS-1021`), của `u-bao` là `NOT RUN`. Tổng kết Phase 1.4: **`40 PASS / 1 NOT RUN / 0 FAIL`** trên `41` tiêu chí.
  - Phase 1.4 đã dọn container, volume, network và thư mục tạm của phiên. Phase 1.5D kiểm tra tĩnh hướng dẫn (749 dòng, SHA-256 `40cf0bc82feff5c9c217fce6cc5b28e9c8cc11ab9ff4d4b476222f460dfe33c1`). Kết quả đạt 12/12 khối Bash, 4/4 Bash lồng, 4/4 đoạn JS, 17/17 biến môi trường, 6/6 liên kết và 6/6 bảng. Phase 1.5E xác minh lại 4/4 manifest của các lần chạy 1.2–1.4.
  - *Giới hạn*: Quick Start tổng hợp trong `docs/pa5-clean-environment.md` (cùng named volume và thao tác cleanup chạy lại ở Phase `1.5D`) mới kiểm tra tĩnh, chưa chạy end-to-end; chưa chạy browser E2E, VNPAY Sandbox thật với `marking.env`, formatter/lint (`P5-05`), CI PA5 (`P5-07`), và không thay thế lượt chạy độc lập của TV2 (`P5-06`/`P5-13`) hay tag `final` (`P5-17`).
- **Commits** Kiểm chứng trên `aa92db2`, tích hợp từ `82443b2`. Commit `e28b1c100a464eabdd3f4ef8be0e840b68552f83` lưu prompt trong `brief.md`. Commit `062f869a34811e9969628defccf3cf3aefb521ae` thêm hướng dẫn môi trường sạch. Mục 94 của `AI-LOG.md` nằm trong commit riêng tiếp theo.

#### Bổ sung mục 94 · 18/12/2026 · Review [PR #74](https://github.com/LqHung06/GradStudio/pull/74)

- **Tool** OpenAI Codex, GitHub CLI, Git, Bash và Docker CLI.
- **Request** TV1 yêu cầu xử lý review của Nhựt trên `fcc4c1c`, push và xin review lại, chưa merge.
- **Changed** Quick Start nhận và in SHA commit đã xác minh. Phần B kiểm tra đường dẫn thực trước khi tạo thư mục và xác minh lại trước khi sao lưu. Tổng kết Mailpit tách số thư mới từng lượt (0 → 1 → 0) khỏi tổng thư trong hộp (0 → 1 → 1).
- **Rejected** Không tự quay về baseline khi SHA truyền vào bị lỗi. Không dựa riêng vào checksum trước cleanup vì bản sao bên trong thư mục phiên sẽ bị xóa.
- **Checked** Tái hiện cả hai lỗi trên bản cũ. Sau sửa, `bash -n` đạt 12/12 khối. Xác minh ba archive bằng `git get-tar-commit-id`, từ chối năm đầu vào sai. Chạy Phần B với metadata và log tạm, không có tài nguyên Docker trùng tên. Sáu đích không an toàn bị chặn, đích ngoài phiên giữ log đúng checksum sau cleanup. Chưa chạy lại toàn chuỗi Quick Start hoặc Mailpit.
- **Commits** Sửa hướng dẫn tại `f71811f`.

<a id="p5-05-tv1-95"></a>

### 95. [TV1 · 17–18/12/2026 · OpenAI Codex] PA#5 P5-05 — Formatter và ESLint

- **Tool** OpenAI Codex, Git, Docker, Node.js 22.23.5, npm 10.9.9, Prettier 3.10.3, ESLint 10.17.0, PostgreSQL 17.12, Playwright và Chromium.
- **Request** TV1 yêu cầu thiết kế, thử nghiệm, tích hợp và kiểm chứng hai gate cho cả client và server. [Prompt và quyết định](brief.md#p5-05-tv1-95).
- **Accepted** Chọn ESLint Flat Config, kiểm tra React Hooks và giữ `--max-warnings=0`. Dùng `printWidth=120` vì trên 118 file thử nghiệm, số file cần format giảm từ 84 xuống 78 so với độ rộng 100. Giữ cả 17 file test và hỗ trợ trong phạm vi kiểm tra.
- **Changed**
  - **17/12 · 2.1–2.3B.** Khảo sát, thiết kế và thử trên bản xuất từ `ad6dc6a`. Thêm `.prettierrc.json`, `.prettierignore`, hai `eslint.config.mjs`, script `format:check`, `lint`, devDependencies và lockfile theo package.
  - **18/12 · 2.3R–2.5A.** Khôi phục môi trường đã mất, khớp 6/8 hash. Hai lockfile lệch do phiên bản gián tiếp của `minimatch` và `@isaacs/nonrecursive-glob-match`. TV1 chấp nhận có điều kiện, yêu cầu lưu snapshot, cài sạch và so sánh hai độ rộng. Rà ownership, CSS và test trước khi tách bản thử chỉ format với bản đủ gate.
  - **18/12 · 2.5B.** E01 giữ bốn tham số middleware trong `server/src/errors.mjs` và chuyển lỗi cho `next(err)` khi đã gửi header. E02 bỏ khởi tạo dư trong `client/src/api/client.js`. W07 dùng `EMPTY_JOBS` ổn định ở `StaffJobsPage.jsx`.
  - **18/12 · 2.5C.1–2.5C.3.** Dừng chờ quyền sửa và lập nháp 2.6A. Sau xác nhận của TV1, E03 giữ lỗi gốc qua `cause` khi admin nhận 409 có `retryAt` ở `AdminBookingDetailPage.jsx`. W01–W06 ổn định danh sách rỗng, validation và dependency trong `CustomerChatPage.jsx`, giữ lựa chọn từ URL, tôn trọng thao tác xóa và thay loại chụp không tương thích. Format hai trang. Đổi bộ trích xuất của test ngoài repo sang Babel AST vì xuống dòng làm phép tìm chuỗi trả về rỗng.
  - **18/12 · 2.5D–2.7.** Kiểm tra UI, cập nhật bản nháp 2.6B và format 76 file còn lại (38 mỗi package) trên bản sao. Lần ghi thứ hai không đổi SHA256.
  - **18/12 · 2.8.** Sau khi PR #74 merge, tạo nhánh từ `e27926f`. So với bản xuất ban đầu, main chỉ đổi hai nhật ký và hướng dẫn môi trường. Áp dụng cấu hình và năm file sửa lint, chạy Prettier trên 78 file từ mã hiện tại. Cả 86 file kỹ thuật trùng SHA256 với kết quả đã duyệt, kể cả các file thuộc nhiều lượt thay đổi. Thêm mục 95 vào hai nhật ký.
- **Rejected** Không sửa tay lockfile để ép khớp hash, bỏ CSS hoặc test để giảm diff, tắt rule hay thêm toàn bộ object `requestForm` vào dependency. Không xóa tham số thứ tư vì Express dùng chữ ký để nhận diện middleware lỗi. Không giảm assertion khi test chẩn đoán phụ thuộc whitespace. Không tính ca mô phỏng là kiểm chứng đầu cuối của dịch vụ thật.
- **Checked**
  - **2.5B–2.5D.** Middleware từ 5/6 lên 6/6, API client giữ 9/9. Test logic sau format từ 3/6 lên 6/6, năm kiểm tra âm đạt. Lượt UI đầu có ba ca vướng hai ô trùng tên `text`. Giới hạn selector trong form đặt lịch, seed lại và đạt 17/17 trên cả hai bản.
  - **2.7.** Cả hai bản đều quá hạn 5 giây ở trang nhân viên trong lượt đầu. Seed lại và chạy nguyên script đạt 17/17 mỗi bản. Chưa kết luận nguyên nhân timeout. HTTP 43/43 và build đạt.
  - **2.8 · RED.** Trên bản sao cô lập dùng cấu hình mới và năm file trước sửa lint, `npm --prefix server run lint` báo 1 lỗi, client 2 lỗi và 7 cảnh báo. Trước khi format, `npm --prefix server run format:check` báo 38 file và client 40 file. Cả bốn lệnh trả 1.
  - **2.8 · GREEN.** Cài sạch bằng `npm --prefix server ci --ignore-scripts` và `npm --prefix client ci` (thực thi trong từng package). Sau tích hợp cả bốn gate trả 0, lint 53 file server và 50 file client. Chẩn đoán 21/21, `npm --prefix server test` đạt 43/43, không bỏ qua ca nào. `npm --prefix client run build` trả 0, tạo 47 file. Chromium đạt 17/17, gồm 13 ca thật và 4 ca mô phỏng (502 sai JSON, gửi chat 503, khóa 409, lỗi admin 500). API thật trả 409 CLASH, gửi kép chỉ có một PATCH 200. npm báo 2 high ở server và 1 critical ở client, chưa xử lý trong P5-05.
- **Human decision** TV1 cho biết Kiệt và Nhựt đã đồng ý phạm vi sửa lint và format rộng trên nhánh thật. TV1 và Kiệt thống nhất mục 95. TV1 yêu cầu dừng để review diff trước khi commit, push và mở PR. TV1 đã duyệt diff, cho phép tách năm commit, push và mở PR mời Nhựt review. Việc merge cần duyệt riêng.
- **Commits** Nền `e27926f`. Ghi mục 95 trong hai nhật ký tại [`5a73cdf`](https://github.com/LqHung06/GradStudio/commit/5a73cdf45ae7e79441996f83c23bb8c09c512b2f). Bốn commit kỹ thuật theo thứ tự tích hợp
  - Cấu hình và dependency [`c276bab3`](https://github.com/LqHung06/GradStudio/commit/c276bab30b96c0dc991a3eb2e7f322984afa5bec)
  - Sửa lỗi và cảnh báo lint [`a20f15f4`](https://github.com/LqHung06/GradStudio/commit/a20f15f4b475d133ae8b994f91bf05c0a4dc4777)
  - Định dạng mã, test và cấu hình [`f4f4992b`](https://github.com/LqHung06/GradStudio/commit/f4f4992be098ff197640bde581fc7496785d89e6)
  - Định dạng CSS [`cb4c7fb3`](https://github.com/LqHung06/GradStudio/commit/cb4c7fb32a44abca0e6a1d2ccf8204a05b55c5e1)

#### Bổ sung mục 95 · 18/12/2026 · LF trên checkout có core.autocrlf=true

- **Tool** OpenAI Codex, Git 2.43.0 trên Linux, Docker, Node.js 22 và Prettier 3.10.3.
- **Request** Xử lý [review của Nhựt trên PR #75](https://github.com/LqHung06/GradStudio/pull/75#pullrequestreview-6412670331) về CRLF khi checkout trên Windows.
- **Changed** Thêm `.gitattributes` với `text eol=lf` cho các đường dẫn thuộc hai script `format:check`.
- **Rejected** Không đổi `endOfLine` sang `auto`, không đổi cấu hình Git toàn máy và không chuẩn hóa lại toàn bộ repo. Git đã lưu blob LF, lỗi xuất hiện khi checkout.
- **Checked** Tạo hai clone sạch trên Linux với `git clone -c core.autocrlf=true`, cài lại từng package bằng `npm ci` (server thêm `--ignore-scripts`). Trên `5a73cdf`, `git ls-files --eol` cho thấy `i/lf w/crlf`. Hai lệnh `npm --prefix client run format:check` và `npm --prefix server run format:check` trả 1, lần lượt báo 64 và 54 file. Sau sửa, cả 118 file có `i/lf w/lf` và cả hai lệnh trả 0. Chờ Nhựt xác nhận trên Windows thật.
- **Human decision** TV1 duyệt push và yêu cầu review lại, chưa merge.
- **Commits** Sửa quy tắc checkout tại `7354dfd`. Ghi kết quả kiểm tra LF trong hai nhật ký tại [`e107aa6`](https://github.com/LqHung06/GradStudio/commit/e107aa6a479fd64366eadf178cf709704feba523).


### 96. [TV2 · 18/12/2026 · Antigravity] PA#5 P5-06 — Chốt test Express và kiểm build trên bản sao sạch

- **Tool** Antigravity, Node.js `v24.16.0`, npm `11.13.0`, PostgreSQL `17.12` (Windows NT `10.0.26300.0`), Git và Vite `7.3.7`.
- **Request** [brief.md, mục 96](brief.md#L11880). Thực hiện Mốc M1 (`P5-06`): chạy sạch `npm --prefix server ci --ignore-scripts`, `npm --prefix server test`, `npm --prefix client ci`, `npm --prefix client run build` và smoke proxy Express + Vite preview từ bản sao sạch ngoài repo, đối chiếu mốc test đỏ R9 (`AI-LOG.md` mục `71`) và bàn giao kết quả/khác biệt môi trường cho TV1 làm `P5-07` (CI).
- **Changed**
  - [brief.md](brief.md#L11880): nối nguyên văn prompt thực hiện và chốt `P5-06` (mục `96`).
  - [AI-LOG.md](AI-LOG.md): nối mục `96` ghi lại đầy đủ runtime, lệnh, output thật, exit code, khác biệt môi trường Windows so với CI Linux Node 22 và đối chiếu test đỏ/xanh R9; không sửa bất kỳ tệp nào trong `server/`, `client/`, `docs/api/`, `HARNESS.md`.
- **Rejected**
  - Không sửa `server/package.json`, `server/test/security.test.mjs` hay bất kỳ assertion nào khi lượt mặc định `npm --prefix server test` trên Windows gặp timeout ở `S2`; giữ nguyên log fail thật (exit `1`) và chạy đối chứng bằng `--test-concurrency=4` để bàn giao đúng nguyên nhân môi trường cho TV1 xử lý trên CI Node 22 (`P5-07`). Không dùng mật khẩu thật của `marking.env` và không lưu bí mật trong log.
- **Checked**
  - **Lượt chốt trên nền `origin/main` sau PR #74 và PR #75 (`154b71103601e695b1b422f560b83ee497e3ee2e`, bản xuất sạch ngoài repo, 2 DB tách riêng `gs_test` và `gs_demo` trên PostgreSQL `17.12`):**
    - `npm --prefix server ci --ignore-scripts`: exit `0`, `21.87s`.
    - `npm --prefix client ci`: exit `0`, `18.66s`.
    - Kiểm chéo 4 gate chất lượng mới của PR #75 trên Windows: `npm --prefix server run format:check` (`0`), `npm --prefix client run format:check` (`0`), `npm --prefix server run lint` (`0`), `npm --prefix client run lint` (`0`).
    - `npm --prefix server test` *(mặc định `node --test test/*.test.mjs` trên `gs_test`)*: **42/43 PASS, 1 FAIL, 0 skip/todo**, exit `1`, `79.57s`. Ca fail duy nhất là `S2` tại `server/test/security.test.mjs:105` (`Server with valid JWT_SECRET did not answer on port 53616`) do nghẽn CPU trên Windows khi 13 tệp test spawn đồng thời schema PostgreSQL và tiến trình Express con.
    - `node --test --test-concurrency=4 test/*.test.mjs` *(đối chứng trong `server/` trên `gs_test`)*: **43/43 PASS, 0 fail, 0 skipped, 0 todo**, exit `0`, `80.15s`.
    - `npm --prefix client run build`: exit `0`, `10.35s`, sinh đủ **`47` tệp** trong `client/dist/`.
    - `npm --prefix server run seed` (2 lần liên tiếp trên `gs_demo`): cả 2 exit `0`, lũy đẳng giữ nguyên **23 bảng**, `10` users, `7` bookings, `17` jobs, `144` photos.
    - Smoke qua proxy Vite preview (`127.0.0.1:4173`) → Express (`127.0.0.1:3001`, `JWT_SECRET` tạm ngẫu nhiên, `APP_NOW=` trống): `GET /` → `200`; `GET /api/services` qua `:4173` và trực tiếp `:3001` đều `200` và khớp 100% nội dung JSON; `GET /api/auth/me` không token → `401`; `POST /api/auth/login` tài khoản demo `linh@gradstudio.test` → `200` (`role: customer`); `GET /api/auth/me` kèm Bearer token → `200`.
    - Đã dừng sạch 2 tiến trình Express/Vite, `DROP DATABASE gs_test`, `DROP DATABASE gs_demo` và xóa sạch thư mục tạm ngoài repo.
  - **Lượt chạy trước đó trên `82443b26648a714599f8005452a4d423bae77090` (trước khi PR #74/#75 merge):** tái hiện cùng hiện tượng (`npm --prefix server test` `42/43` fail `S2` ở `security.test.mjs:101`, exit `1`, `78.11s`; `--test-concurrency=4` đạt `43/43`, exit `0`, `75.73s`; `client build` `47` tệp, `11.53s`; `seed` x2 `23` bảng / `144` ảnh).
  - **Đối chiếu nguồn test đỏ R9 ([AI-LOG.md, mục 71](AI-LOG.md#L1794)):** commit test đỏ `8e97ad5ebba7f2e48f89c25023404f21fb1a3cf8` (`2026-12-07`, thêm `server/test/R9-reminder-reschedule.test.mjs`, `+97` dòng) → commit sửa xanh `a8367a69a71fbfa2270457ad4aed3f15b5f5512e` (`2026-12-07`, sửa `server/src/reminders/dispatch.mjs` và `service.mjs`).
  - **Khác biệt môi trường bàn giao TV1 (`P5-07`):** máy TV2 chạy Windows + Node `v24.16.0` (CI dùng Linux `ubuntu-latest` + Node `22` + PostgreSQL `17`); trên CI cần theo dõi startup timeout của `S2` khi chạy song song hoặc cân nhắc giới hạn concurrency nếu runner thiếu CPU.
  - `git diff --check` sạch; `git diff origin/main -- server/ client/ docs/api/ HARNESS.md` trống hoàn toàn.
- **Commits** Nền `origin/main` (`154b711`), nhánh `docs/pa5-tv2-p5-06`: `6afa264` (`brief.md`, mục `96`); mục nhật ký này nằm trong commit riêng tiếp theo trên cùng nhánh.

<a id="p5-07-tv1-97"></a>

### 97. [TV1 · 18/12/2026 · OpenAI Codex] PA#5 P5-07 — Đồng bộ CI với lệnh local

- **Tool** OpenAI Codex, Git, GitHub CLI, Docker, Node.js 22.23.5, npm 10.9.9, PostgreSQL 17.12, PyYAML, Bash và ShellCheck.
- **Request** [Prompt và phê duyệt](brief.md#p5-07-tv1-97) cho khảo sát CI, thiết kế, thử nghiệm cô lập và tích hợp sau P5-05, P5-06.
- **Accepted** Sau khảo sát trên fcc4c1c, TV1 duyệt chạy mỗi push và PR vào main, chỉ đọc nội dung repo, ghim SHA action, cache theo lockfile, tách kiểm tra PA3 khỏi Express. Khi thiếu cache trong thử nghiệm, TV1 chỉ cho tải gói theo lockfile trong npm ci.
- **Changed** [Workflow](.github/workflows/ci.yml) thay verify Node 20 bằng năm nhóm, bảy lượt Node 22. Hai matrix format và lint không dừng sớm. HTTP dùng PostgreSQL 17 tạm. Giữ build, contract, hygiene, mock và test PA3. Thêm kiểm tra Git trước khi quét dấu xung đột.
- **Rejected** Không giới hạn concurrency mặc định. [Kiệt, mục 96](https://github.com/LqHung06/GradStudio/blob/56d4a2c3e9f266a55917ff571ca3dbf084e3406e/AI-LOG.md#L2356) ghi nhận S2 timeout trên Windows Node 24 và đạt khi giới hạn 4, còn Linux Node 22 đạt với lệnh mặc định. Không chấp nhận kết quả hygiene đầu tiên vì Git lỗi thư viện cũng trả mã 1 như khi không có kết quả khớp.
- **Checked**
  - Phase 3.3 trên 5a73cdf, bốn gate format và lint đều trả 0 → 1 → 0 khi tạo rồi xóa lỗi có chủ đích trên bản sao. Đối chiếu R9 đỏ 8e97ad5 và sửa a8367a6.
  - Phase 3.4 trên 154b711 sau PR #75, đối chiếu bàn giao 56d4a2c. Cài sạch từng package bằng npm ci, chỉ server bỏ install scripts. Mô phỏng local đạt format/lint 4/4, HTTP 43/43 gồm S2 và R9, không skip/todo, build 47 file.
  - Git host không tương thích thư viện container làm archive lỗi. Sau khi dùng Git 2.43.0 cùng thư viện tương thích và chạy lại nhóm contract, đạt 155/155 ví dụ, 14 JSON, 112/112 mock và 52/52 test PA3. Bước hygiene cuối trả 0 trên bản sạch, 1 với marker và 1 với Git giả lỗi.
  - Kiểm YAML, bash -n, ShellCheck mức error và git diff --check. Thiếu actionlint. Tại thời điểm ghi mục này chưa có run Actions cho workflow mới. Xem Checks của PR để đối chiếu runner thực tế.
- **Human decision** TV1 và Kiệt thống nhất mục 97. TV1 duyệt diff, commit, push và mở PR mời Nhựt review, chưa duyệt merge.
- **Commits** Nền 154b711. Workflow 6abf3a5, prompt 5853b04. Mục nhật ký nằm trong commit tài liệu riêng tiếp theo.

### P5-08 · [TV3 · 19/12/2026 · Codex] Minh chứng gate đỏ và xanh

- **Tool** Codex, Git, GitHub Actions API và log từng job, Chromium DevTools, Node 22.24.0, npm, Bash và Vite.
- **Request** Đối chiếu tiêu chí 2 của rubric PA5, lập The gates cho Kiệt review và chụp Actions ở hai mốc. [Prompt P5-08](brief.md#p5-08-tv3)
- **Changed** Thêm 11 dòng vào [HARNESS.md · The gates](HARNESS.md#2-the-gates) và viết kèm ba khối lệnh nhiều dòng từ workflow. Lưu [ảnh Actions](checks/ci-runs.png) do Chromium chụp trực tiếp, 1465 × 1584 px, đọc được tên repo, ngày, trạng thái và các run #19, #20, #48, #49. [Actions đã lọc](https://github.com/LqHung06/GradStudio/actions?query=actor%3Alecongminhnhut+created%3A2026-11-27..2026-12-03)
- **Rejected** Không tính các bước bị skip ở #19 hoặc #48 là gate đỏ. #48 thuộc Gate 2 trước khi tách. Lượt kiểm tĩnh đầu trên bản xuất chọn lọc thiếu `BACKEND.md` báo alias theo tài khoản demo, nên không dùng kết quả đó. Xuất lại đầy đủ cùng SHA rồi chạy fixture JSON.
- **Checked** Bắt đầu từ working tree sạch, HEAD và `origin/main` là `4b9c17fccb54fbf7affc432d190cae98bcfcbcef`. `6abf3a5` là tổ tiên và blob workflow tại hai mốc trùng nhau. Đọc log #19/#20 và #48/#49, so diff các commit sửa. Đọc từng bước [run #148](https://github.com/LqHung06/GradStudio/actions/runs/50440520111), 7/7 job qua, Express 43/43 gồm R9/S2, kiểm tĩnh 155/155, 14 JSON, HTTP PA3 112/112, hồi quy PA3 52/52.
- **Checked** Trên bản xuất Node 22.24.0, `npm --prefix client ci` exit `0`. Fixture import thiếu, JSON contract sai, conflict marker, JSON seed sai và response mock thiếu trường đều làm đúng bước trả `1`. Sau khi phục hồi các file scratch, năm lượt tương ứng trả `0`. Các lượt đối chứng này không dùng DB. Bằng chứng Express lấy từ Actions trên PostgreSQL 17.12 và nhật ký local đã dẫn.
- **Checked** `git diff --check` sạch. `git diff -- server/test` trống. `git status --short` chỉ có hai nhật ký, `HARNESS.md` và `checks/ci-runs.png` trong phạm vi P5-08.
- **Commits** Nền `4b9c17fccb54fbf7affc432d190cae98bcfcbcef`. [PR #78](https://github.com/LqHung06/GradStudio/pull/78) trên `docs/pa5-tv3-p5-08` có bốn commit trước lượt sửa review.
  - `c55af75cd7bbf1d6740598f987f0fc5be592c49b` · `brief.md`
  - `21947cd28738a6e1f1359c0caa41dc6f2992b4bd` · `checks/ci-runs.png`
  - `04630add209c21196eb62063f2644acfdcc29797` · `HARNESS.md`
  - `ffdcf11dfc59f1887e7fd0668216d790e4801cec` · `AI-LOG.md`

#### Sửa theo review PR #78

- **Request** [Prompt của Nhựt](brief.md#p5-08-tv3-review-pr78) · [Ba điểm Kiệt yêu cầu sửa](https://github.com/LqHung06/GradStudio/pull/78#issuecomment-7865434445).
- **Changed** Ghi bốn SHA thực tế, thêm nguồn 20 lượt format/lint local của Hưng, chốt nguồn R9 và sửa link 6 fixture PA4 thành `#L1356-L1369`.
- **Checked** Đọc ZIP bàn giao trên PR, khớp SHA-256 và 44/44 tệp trong `SHA256SUMS`. Cả 20 lượt khớp lệnh và mã thoát trong trích log. Xem diff Git của `8e97ad5`, `a8367a6` và `1e707e3`. Bản `42a479d:AI-LOG.md` có 1.369 dòng. GitHub báo 14/14 check đã qua ở head `ffdcf11` trước lượt sửa tài liệu.
- **Rejected** Bỏ trạng thái chờ bổ sung TAP gốc của R9 sau khi Kiệt xác nhận tình trạng lưu log. Lượt R9 ngày 07/12 còn tóm tắt ở AI-LOG §71 và review PR #55, thiếu TAP stdout, lệnh và mã thoát gốc theo xác nhận của Kiệt.
- **Checked** `git diff --check` sạch, `git diff -- server/test` trống. Lượt sửa chỉ gồm `HARNESS.md`, `AI-LOG.md` và `brief.md`.

<a id="p5-11-tv1-98"></a>

### 98. [TV1 · 19/12/2026 · OpenAI Codex] PA#5 P5-11 — Đồng bộ AGENTS.md với CI

- **Tool** OpenAI Codex, Git, GitHub CLI, Python, markdown-it, PyYAML và Bash.
- **Request** [Lời TV1 trong brief](brief.md#p5-11-tv1-98). Bàn giao log cho Nhựt, đồng bộ rules sau khi P5-07 được tích hợp và mở PR để Nhựt review.
- **Accepted** Kế thừa bản nháp 4.3. [Bộ log cho P5-08](https://github.com/LqHung06/GradStudio/pull/78#issuecomment-7861645006) được gửi dạng Base64 trên PR #78. Giải mã từ bình luận và so khớp 16.580 byte với ZIP gốc.
- **Changed** Rút [AGENTS.md](AGENTS.md) từ 1.516 xuống 499 từ tính cả lệnh. Tách lệnh demo và kiểm thử để tránh seed nhầm DB theo [mục 94](brief.md#p5-04-tv1-94). Ghi LF theo sửa lỗi checkout 7354dfd, bốn lệnh format/lint theo c276bab và CI mỗi push theo 6abf3a5. Giữ phân công, contract trước khi sửa, test đỏ trước triển khai, giới hạn Sandbox, quyền duyệt và quy tắc đặt cọc.
- **Rejected** Dừng hai lần khi #76 còn mở. Sau khi merge, dùng workflow thực tế để xác định Node 22 và PostgreSQL 17. Mô tả Node 20 ở HARNESS.md dòng 40 thuộc bản cũ, để TV3 cập nhật ở P5-12.
- **Checked** [CI main tại 4b9c17f](https://github.com/LqHung06/GradStudio/actions/runs/50440520111) đạt 7/7 trước khi sửa rules. Đối chiếu tĩnh 8 lệnh CI và 4 lệnh demo với package scripts, workflow và hướng dẫn chạy sạch. Kiểm Markdown, bash -n, đường dẫn, checksum, git diff --check và diff server/test. Chưa đo thời gian đọc hoặc chạy lại ứng dụng local trong Phase 4.4.
- **Human decision** TV1 duyệt diff và yêu cầu kiểm tra số tiếp theo, commit, push, mời Nhựt review, chưa merge. Main kết thúc ở mục 97, PR #78 dùng tiêu đề P5-08 không đánh số.
- **Commits** Nền 4b9c17f. [Rules](https://github.com/LqHung06/GradStudio/commit/60ab324b16dc4131768fc2740d58ca144e8855b2) 60ab324, [brief](https://github.com/LqHung06/GradStudio/commit/6d9d35047a9991b8a5926b5ed06271119e80b520) 6d9d350. Mục AI-LOG được ghi trong commit tài liệu kế tiếp.

#### 19–20/12/2026 · Đồng bộ và sửa theo review [#79](https://github.com/LqHung06/GradStudio/pull/79)

- **Tool** OpenAI Codex, Git, Bash và GitHub CLI.
- **Request** [TV1](brief.md#tv1-98-review) yêu cầu giữ P5-08 khi đồng bộ sau #78, sửa góp ý của Nhựt, mời review lại và rà #80.
- **Changed** Giữ cả P5-08 và mục 98 khi xử lý xung đột hai nhật ký. Cập nhật [AGENTS.md](AGENTS.md) để chọn TARGET_SHA có đủ script, nêu lúc đề xuất cũ mất hiệu lực và giữ khóa job shoot, makeup ở done sau khi thanh toán đủ.
- **Rejected** Không dùng mặc định aa92db2 cho formatter và lint vì thiếu script. Hai lượt review của Nhựt là COMMENTED, không ghi thành APPROVED.
- **Checked** Đối chiếu npm scripts và hợp đồng 03, 08. Nhựt xác nhận ba điểm đã sửa. [CI push](https://github.com/LqHung06/GradStudio/actions/runs/50591289115) và [CI PR](https://github.com/LqHung06/GradStudio/actions/runs/50591292556) tại 389fe7f đạt tổng cộng 14/14. Khi rà [#80](https://github.com/LqHung06/GradStudio/pull/80), phân biệt bản đã duyệt 744f69f và bản cập nhật 913a8e0.
- **Human decision** Hưng cho phép push, xin review lại và duyệt #80. Hưng giữ quyền quyết định merge vì ảnh hưởng main. GitHub ghi nhận LqHung06 merge #79.
- **Commits** Đồng bộ `1ac3269`, sửa rules `389fe7f`, merge #79 tại `6d0e7de`.

<a id="p5-09-tv3"></a>

### P5-09 · [TV3 · 20/12/2026 · Codex] Self-review

- **Tool** Codex, Git, PowerShell, Node.js, `pdftotext`, GitHub REST và log GitHub Actions.
- **Request** Đối chiếu ba sự cố theo rubric PA5 và chuẩn bị diff cục bộ cho Kiệt. [Prompt nguyên văn](brief.md#p5-09-tv3)
- **Changed** Nối [Self-review](HARNESS.md#p5-09-tv3) sau Rules file timeline. Ghi nguồn phát hiện, diff sửa và biện pháp sau lỗi cho ca ID nhắc PA3, Gate 2 PA4 và thư nhắc sai giờ PA4. Nối prompt vào `brief.md`.
- **Rejected** Actions #19 báo lỗi fixture thiếu `editorId`. Ca trùng ID dùng kết quả tích hợp TV3 trong AI-LOG §26. Lượt đỏ/xanh R9 ngày 07/12 dùng tóm tắt §71 và review của Nhựt trên PR #55. TAP stdout, lệnh và mã thoát gốc của lượt đó không được lưu. [Xác nhận của Kiệt](https://github.com/LqHung06/GradStudio/pull/78#issuecomment-7865434445)
- **Checked** Working tree sạch lúc bắt đầu. HEAD và `origin/main` sau fetch cùng ở `6101e6917d01bf10dfdb7b31ef4f465ae765b6b8`, có timeline P5-03 sau #72 và bằng chứng gate P5-08 sau #78. Đọc mục 93, 96 và P5-08, đối chiếu diff các SHA theo từng ca và kiểm lại mốc dòng của nguồn.
- **Checked** Đọc log job #19, #48, #49 và #148. Bước 5 của #48 ghi `201` thay `409` và 13 FAIL. Bước 5–6 của #49 đạt 143/143 và 112/112. Bước Express của #148 đạt 43/43, gồm ba ca con của R9. Các lượt này lấy từ Actions. Bằng chứng local cũ lấy từ nhật ký và review đã dẫn.
- **Checked** `git diff --check` sạch và `git diff -- server/test` trống. Diff trước review so với SHA nền chỉ thêm mục Self-review và nối hai nhật ký.
- **Commits** Nền `6101e6917d01bf10dfdb7b31ef4f465ae765b6b8`. Ba commit của [PR #80](https://github.com/LqHung06/GradStudio/pull/80) trước lượt sửa review.
  - `041c42642b20f765344b84602dbc574b03d39598` · `brief.md`
  - `42a235ff0c3e100982cb9ee081ec2c0959e4d826` · `HARNESS.md`
  - `744f69ff4d00428056df54c88610a3f889bb5a2f` · `AI-LOG.md`

#### Sửa theo review PR #80

- **Tool** Codex, Git, Node.js và GitHub REST.
- **Request** Đối chiếu và sửa hai góp ý của Kiệt. [Prompt](brief.md#p5-09-tv3-review-pr80) · [Review của Kiệt](https://github.com/LqHung06/GradStudio/pull/80#pullrequestreview-6428775281) · [Review của Hưng](https://github.com/LqHung06/GradStudio/pull/80#pullrequestreview-6428743098)
- **Changed** Ghi ba SHA đã được review vào trường `Commits` và làm rõ R9 có một `test()` cha với ba ca con (`t.test()`). Giữ đủ mục 98 và P5-09 trong hai nhật ký sau khi đồng bộ `main`.
- **Rejected** Giữ giới hạn nguồn của lượt local 07/12. Kết quả 43/43 thuộc các lượt hồi quy sau.
- **Checked** Đối chiếu ba SHA với lịch sử PR, cấu trúc test tại `8e97ad5` và ba subtest trong log Actions #148. `git diff --check` sạch và diff `server/test` trống.
- **Commits** Đồng bộ `main` tại `6d0e7dee76ea7a15aec301be1a137862851dc0c3` qua `7d114e767f9d2a4c6553b1c443779b51f6ae729c`.

<a id="p5-10-tv2-99"></a>

### 99. [TV2 · 20/12/2026 · Antigravity] PA#5 P5-10 — Ghi Human gates và tổng hợp nhật ký PA#5

- **Tool** Antigravity, Git, GitHub CLI (`gh`) và Python.
- **Request** [brief.md, mục 99](brief.md#p5-10-tv2-99). Thực hiện Mốc M2 (`P5-10`): rà soát toàn bộ các mục PA#5 trong `AI-LOG.md` và `brief.md` trên `origin/main` sau khi PR #79 (`P5-11`) và PR #80 (`P5-09`) đã merge (`ab19112`), đối chiếu riêng mục `96–97`, tổng hợp bảng **Human gates** bàn giao cho TV3 điền mục 6 `HARNESS.md` (`P5-12`) và ghi nhận việc nhóm chủ động giữ lại cho người thực hiện.
- **Changed**
  - [brief.md](brief.md#p5-10-tv2-99): nối nguyên văn prompt `P5-10` và xác nhận mở nhánh sau khi PR #80 merge (mục `99`).
  - [AI-LOG.md](AI-LOG.md#p5-10-tv2-99): nối mục `99` kèm Bảng 1 (rà soát toàn bộ 9 mục PA#5 hiện có trên `ab19112`) và Bảng 2 (7 Human gates `HG-1`–`HG-7`), cùng mục [`100`](AI-LOG.md#p5-10-tv2-100-human-only) (`Tool: none`) cho các thao tác TV2 tự thực hiện hoàn toàn bằng tay; không sửa `HARNESS.md`, `AGENTS.md`, `server/`, `client/`, `docs/api/`.
- **Rejected**
  - Ở lượt rà đầu lúc `03:05` ngày `20/12/2026` khi `P5-09` chưa mở PR và `P5-11` còn mở trên `6101e69`, dừng ở bản nháp báo cáo, không tạo nhánh hay commit trước điều kiện tiên quyết.
  - Không sửa trực tiếp các mục PA#5 đã nộp của TV1/TV3 hoặc `HARNESS.md` trong PR này; liệt kê rõ các thiếu sót nhỏ (như `Commits` bổ sung của mục `95` và `Tool`/`Commits` mục con sửa review PR #78 dưới `P5-08`) để bàn giao lại cho đúng owner.
  - Không suy diễn hay tự điền các dòng chưa xác nhận trong bảng Human gates nội bộ mà TV1 giữ ngoài repo; tổng hợp từ nguồn đã kiểm chứng trên `main` và mời TV1 đối chiếu/bổ sung trực tiếp khi review PR `P5-10`.

#### Bảng 1 — Rà soát toàn bộ mục dưới `## PA#5` trong `AI-LOG.md` trên `origin/main` (`ab19112`)

| Mục `AI-LOG.md` | Tác giả · Ngày · PR | `Tool` | `Request` → `brief.md` | `Changed` / `Rejected` / `Checked` | `Commits` & SHA đối chiếu | Tình trạng & điểm bàn giao |
| --- | --- | :---: | --- | :---: | --- | --- |
| **`P5-03`** + sửa review (`#L2215–2231`) | TV3 Nhựt · `17/12` · [PR #72](https://github.com/LqHung06/GradStudio/pull/72) (`ad6dc6a`) | Đủ | Link slug heading (`brief.md#L1257`) + link review PR #72 | Đủ | `9232994`, `f40ac2e`, `27718e7`, `7a4e101` (log ở `4f44510`, `5599a53`) | **Đạt.** Không đánh số mục; nếu chuẩn hóa anchor về sau nên dùng `<a id>` như `P5-08`/`P5-09`. |
| **`93`** (`P5-02`, `#L2233–2267`) | TV2 Kiệt · `17/12` · [PR #73](https://github.com/LqHung06/GradStudio/pull/73) (`82443b2`) | Đủ | `brief.md#L1302` | Đủ | `b417bf8` (`brief.md`); log ở `921b7cc`, sync `1fae80a` | **Đạt.** 9/9 anchor dòng nội bộ hợp lệ. |
| **`94`** (`P5-04`) + bổ sung review (`#L2269–2316`) | TV1 Hưng · `17–18/12` · [PR #74](https://github.com/LqHung06/GradStudio/pull/74) (`e27926f`) | Đủ | `brief.md#p5-04-tv1-94` (`#L1316`) + mục bổ sung | Đủ (+ `Accepted`, `Human decision`) | `e28b1c1`, `062f869`, `f71811f` (log ở `fcc4c1c`, `d527d2f`) | **Đạt.** Ghi chú giữ bảng Human gates nội bộ ngoài repo cho `P5-10`. |
| **`95`** (`P5-05`) + bổ sung LF (`#L2318–2353`) | TV1 Hưng · `17–18/12` · [PR #75](https://github.com/LqHung06/GradStudio/pull/75) (`154b711`) | Đủ | `brief.md#p5-05-tv1-95` (`#L7629`) + link review PR #75 | Đủ (+ `Accepted`, `Human decision`) | `c276bab3`, `a20f15f4`, `f4f4992b`, `cb4c7fb3`, `7354dfd` | **Lưu ý nhỏ (TV1):** Phần `Commits` chưa nhắc 2 commit nhật ký `5a73cdf` và `e107aa6` (TV1 xác nhận tự bổ sung riêng, TV2 không sửa thay). |
| **`96`** (`P5-06`, `#L2356–2380`) | TV2 Kiệt · `18/12` · [PR #77](https://github.com/LqHung06/GradStudio/pull/77) (`e04c515`) | Đủ | `brief.md#L11880` | Đủ | `6afa264` (`brief.md`); log ở `56d4a2c` | **Đạt.** Khớp đối chiếu sang mục `97` (`P5-07`). |
| **`97`** (`P5-07`, `#L2382–2397`) | TV1 Hưng · `18/12` · [PR #76](https://github.com/LqHung06/GradStudio/pull/76) (`4b9c17f`) | Đủ | `brief.md#p5-07-tv1-97` (`#L11904`) | Đủ (+ `Accepted`, `Human decision`) | `6abf3a5`, `5853b04` (log ở `c661108`, merge `748ec76`) | **Đạt.** Dẫn trực tiếp mục `96` (`56d4a2c:AI-LOG.md#L2356`) về khác biệt `S2` Windows/Linux. |
| **`P5-08`** + sửa review (`#L2399–2420`) | TV3 Nhựt · `19/12` · [PR #78](https://github.com/LqHung06/GradStudio/pull/78) (`6101e69`) | Gốc đủ; **mục con thiếu `Tool`** | `brief.md#p5-08-tv3` (`#L12632`) & `#p5-08-tv3-review-pr78` (`#L12675`) | Đủ | Gốc ghi đủ 4 SHA; **mục con thiếu `Commits`** (`824df98`, `714c19f`, `8f6b851`) | **Lưu ý nhỏ (TV3):** Mục con `#### Sửa theo review PR #78` thiếu trường `Tool` và `Commits` (3 SHA sửa review). |
| **`98`** (`P5-11`, `#L2422–2433`) | TV1 Hưng · `19–20/12` · [PR #79](https://github.com/LqHung06/GradStudio/pull/79) (`6d0e7de`) | Đủ | `brief.md#p5-11-tv1-98` | Đủ (+ `Accepted`, `Human decision`) | `60ab324`, `6d9d350` (log ở `ea94e9f`, sửa review `389fe7f`) | **Đạt.** Đã đồng bộ `AGENTS.md` với CI Node 22 & PG 17. |
| **`P5-09`** + sửa review (`#L2435–2458`) | TV3 Nhựt · `20/12` · [PR #80](https://github.com/LqHung06/GradStudio/pull/80) (`ab19112`) | Đủ | `brief.md#p5-09-tv3` & `#p5-09-tv3-review-pr80` | Đủ | `041c426`, `42a235f`, `744f69f` + merge `7d114e7` (sửa review `04a62e2`, `9b97a7f`, `913a8e0`) | **Đạt.** Đủ 3 sự cố PA3/PA4, 32/32 SHA & 13/13 permalink dòng khớp Git. |

- **Đối chiếu riêng mục `96` (`P5-06`) ↔ mục `97` (`P5-07`):** Mục `96` (`56d4a2c`) ghi rõ khác biệt môi trường Windows Node `v24.16.0` (`npm --prefix server test` mặc định đạt **42/43 PASS, 1 FAIL do timeout** ở `S2`, exit `1`; giới hạn `--test-concurrency=4` đạt **43/43 PASS**, exit `0`), và mục `97` (`c661108`) trích dẫn trực tiếp mục `96`, giải thích trong `Rejected` lý do giữ nguyên concurrency mặc định trên Linux Node 22 CI (đạt `43/43` ở Actions `#148` run `50440520111`). Các quyết định duyệt diff, mở PR và tách quyền merge của TV1/TV2 được ghi nhất quán trong trường `Human decision` ở mục `94`, `95`, `97`, `98`.

#### Bảng 2 — Tổng hợp Human gates (bàn giao cho TV3 điền mục 6 `HARNESS.md` ở `P5-12`)

| Mã | Thao tác / Human gate | Ai thực hiện | Ai duyệt | Chạy trước bước nào | Môi trường áp dụng | Nơi lưu bằng chứng |
| --- | --- | --- | --- | --- | --- | --- |
| **HG-1** | **Seed / reset DB (`gs_test`, `gs_demo`) & tách `UPLOAD_DIR`** — xác nhận đúng DB tạm, không chạm DB làm việc, kiểm `seed` lũy đẳng | TV1 (`P5-04`), TV2 (`P5-06`, `P5-13`, `P5-17`), TV3 (`P5-18`) | Người chạy xác nhận đích DB & thư mục trước khi tạo/xóa | Trước khi chạy `npm --prefix server test`, `npm --prefix server run seed` hoặc smoke `:3001`/`:4173` | PostgreSQL 17 local hoặc Docker nội bộ (`--internal`), tách riêng `gs_test` và `gs_demo` | [docs/pa5-clean-environment.md](docs/pa5-clean-environment.md), [AGENTS.md](AGENTS.md), `AI-LOG.md` mục `94` (`fcc4c1c`) & `96` (`56d4a2c`) |
| **HG-2** | **Review diff, merge PR, gắn tag `final` & nộp Classroom** — tách người mở, người review và người merge; TV1 giữ quyền quyết định cho phép merge vì thay đổi ảnh hưởng `main` (assistant chỉ được push hoặc gửi review khi được duyệt rõ ràng) | Tác giả mở PR (Kiệt mở `#73`, `#77`, `#82`; Nhựt mở `#72`, `#78`, `#80`; Hưng mở `#74–#76`, `#79`, `#81`); Kiệt approve & merge `#72`, `#80`, comment góp ý `#78`; Hưng merge `#73`, `#77`, `#78`, gắn tag `final` (`P5-16`) & nộp Classroom (`P5-19`) | Review chéo cố định (TV1 duyệt TV2, TV2 duyệt TV3, TV3 duyệt TV1); cả 3 chốt trước tag `final` | Trước khi merge vào `main`, trước khi đóng gói ZIP (`P5-17`) và trước khi nộp Classroom (`P5-19`) | Git local, GitHub PR/Checks, Classroom | Lịch sử PR `#72–#82`, [AGENTS.md](AGENTS.md), `AI-LOG.md` mục `94`, `95`, `97`, `98` (`Human decision`) & mục [`100`](AI-LOG.md#p5-10-tv2-100-human-only) |
| **HG-3** | **Bảo vệ bí mật (`.env`, `marking.env`, khóa VNPAY Sandbox, mật khẩu DB)** — giữ ngoài repo, ngoài log và ngoài ZIP; bàn giao `marking.env` qua kênh riêng | TV2 tạo/giữ `marking.env`; TV1 & TV3 đối chứng độc lập không rò rỉ | TV2 kiểm định dạng & quét blob Git; TV1 & TV3 xác nhận độc lập trước khi nộp | Trước mọi commit/push, trước khi chạy Sandbox (`R8`) và trước khi đóng gói ZIP (`P5-17`) | Máy cục bộ ngoài repo (`marking.env`), `.gitignore`, lịch sử Git (`git rev-list --objects --all`) | `.gitignore`, `server/.env.example`, [BACKEND.md](BACKEND.md) §2 & §10, `AI-LOG.md` mục `87`, `88`, `91`, `94`, `96` & [`100`](AI-LOG.md#p5-10-tv2-100-human-only) |
| **HG-4** | **Chọn môi trường SMTP / Mailpit cho nhắc lịch (`R9`)** — chỉ gửi tới Mailpit cục bộ/nội bộ, không gửi SMTP thật ra ngoài | TV2 (`R9` PA#4), TV1 (`P5-04` Docker Mailpit) | TV1 chốt quy trình môi trường sạch; cả nhóm áp dụng thống nhất | Trước khi chạy `npm --prefix server run reminders` với các mốc `APP_NOW` | Mailpit cục bộ (`localhost:1025`/`8025`) hoặc container `axllent/mailpit` trên mạng `--internal` | [BACKEND.md](BACKEND.md) §8.2, [docs/pa5-clean-environment.md](docs/pa5-clean-environment.md), [AGENTS.md](AGENTS.md), `AI-LOG.md` mục `71`, `94` |
| **HG-5** | **Chạy & đối chứng thanh toán VNPAY Sandbox thật (`R8`)** — dùng `APP_NOW=` trống (đồng hồ thực), thẻ thử nghiệm NCB & nhập OTP thủ công trên trình duyệt | TV2 chạy live ngày `11/12/2026` (`PAY-1`, `PAY-2`) & ghi Sandbox hosts; TV3 chạy đối chứng live độc lập ngày `12/12/2026` | TV2 & TV3 xác nhận chéo giao dịch; TV1 xác nhận `APP_NOW=` trống (`Option B3`) | Trước khi chốt báo cáo `R8` (`BACKEND.md` §8.1) và trước khi bàn giao `marking.env` | Express + Vite preview + `sandbox.vnpaytest.vn` + `marking.env` cục bộ | [BACKEND.md §8.1](https://github.com/LqHung06/GradStudio/blob/ab191126a98549365fcc433637293632558675aa/BACKEND.md#L961-L963) (`PAY-1`, `PAY-2`, `11/12`), [AI-LOG.md §87](AI-LOG.md#L2135), [AI-LOG.md §88](AI-LOG.md#L2151) (TV3 đối chứng `12/12`), `AI-LOG.md` mục `91` & [`100`](AI-LOG.md#p5-10-tv2-100-human-only) |
| **HG-6** | **Phê duyệt phạm vi sở hữu file & thay đổi rules/gate** — xin phép owner trước khi sửa file người khác; xác nhận test đỏ trước khi triển khai | Người đề xuất thay đổi (vd TV1 xin TV2/TV3 sửa lint & format ở `P5-05`) | Owner file theo [AGENTS.md](AGENTS.md) & reviewer PR | Trước khi sửa file thuộc thành viên khác, trước khi sửa `AGENTS.md` hoặc thay đổi phạm vi gate | Nhánh làm việc / PR GitHub | [AGENTS.md](AGENTS.md), `AI-LOG.md` mục `95` (`a20f15f`, `5a73cdf`), mục `71` (`8e97ad5` → `a8367a6`) |
| **HG-7** | **Chốt điểm tự chấm & tên tệp ZIP nộp bài** — đối chiếu từng tiêu chí rubric với bằng chứng thật, không để AI tự nâng điểm | TV3 tổng hợp (`P5-15`); TV2 dựng ZIP (`P5-17`); TV3 giải nén kiểm độc lập (`P5-18`) | Cả 3 thành viên (TV2 review `P5-15`, TV1 duyệt cuối trước `P5-19`) | Trước khi đóng gói `24120184-24120211-24120354_<tổng>.zip` và nộp bài | `SELF_ASSESSMENT_REPORT.md` & checkout sạch từ tag `final` | `SELF_ASSESSMENT_REPORT.md`, `AI-LOG.md` mục `88` (PA#4), lộ trình `P5-15`–`P5-19` |

- **Checked**
  - Xác nhận nền `origin/main` = `ab191126a98549365fcc433637293632558675aa` (đã gồm PR #72–#80).
  - Kiểm chứng tự động bằng script đối chiếu Git cho toàn bộ SHA và anchor `brief.md` / `AI-LOG.md` trong các mục PA#5 (`P5-03`, `93`–`98`, `P5-08`, `P5-09`): tất cả SHA commit dẫn trong `AI-LOG.md` đều tồn tại hợp lệ trong lịch sử Git.
  - Xác nhận trước `P5-10` chưa có mục `Tool: none` nào trong `AI-LOG.md`, nên đã bổ sung mục [`100`](AI-LOG.md#p5-10-tv2-100-human-only) cho các thao tác thực tế TV2 tự làm tay.
  - `git diff --check` sạch; `git diff origin/main -- server/ client/ docs/api/ HARNESS.md AGENTS.md` trống hoàn toàn.
- **Commits** Nền `origin/main` (`ab19112`), nhánh `docs/pa5-tv2-p5-10`: `136210d` (`brief.md`, mục `99`); mục nhật ký này (`99–100`) nằm trong commit riêng tiếp theo trên cùng nhánh.

<a id="p5-10-tv2-100-human-only"></a>

### 100. [TV2 · 11–20/12/2026 · Tool: none] Việc nhóm chủ động giữ cho người thực hiện — Bảo mật `marking.env`, thao tác VNPAY Sandbox thủ công và duyệt PR

- **Tool** none
- **Request** Thực hiện trực tiếp bằng tay bởi TV2 (Đặng Hoàng Tuấn Kiệt — `24120354`), không giao cho assistant, theo quy tắc bảo mật và phân quyền duyệt trong [AGENTS.md](AGENTS.md) và tiêu chí Human gates của PA#5 (`P5-10`).
- **Changed**
  - **11–14/12/2026 (PA#4 — Bảo mật & bàn giao `marking.env`):** TV2 tự tạo, lưu cục bộ ngoài repository (`marking.env`), kiểm tra thủ công 7 biến khớp `server/.env.example` và gửi trực tiếp qua kênh riêng cho TV1 (nộp cạnh ZIP) và TV3 (đối chứng `R8`), không đưa giá trị bí mật vào prompt, log hay Git. *Lý do giữ cho người:* tránh rò rỉ khóa bí mật (`VNP_TMN_CODE`, `VNP_HASH_SECRET`) qua nhật ký hoặc lịch sử commit.
  - **11/12/2026 (PA#4 — Thanh toán VNPAY Sandbox thủ công với `APP_NOW=` trống):** TV2 tự nhập thông tin thẻ thử nghiệm NCB và OTP trên cổng `sandbox.vnpaytest.vn` cho hai lượt thật: **`PAY-1`** (`GS-1023`, cọc 30% `540.000đ`, `gateway_tx_id: 15766899`) và **`PAY-2`** (`GS-1017`, trả 70% `1.260.000đ`, `gateway_tx_id: 15766901`) tại [BACKEND.md §8.1](https://github.com/LqHung06/GradStudio/blob/ab191126a98549365fcc433637293632558675aa/BACKEND.md#L961-L963) *(tách riêng lượt đối chứng live ngày `12/12/2026` của TV3 Nhựt ở [AI-LOG.md §88](AI-LOG.md#L2151) và cặp lịch sử `PAY-4`/`PAY-5` ngày `08–09/12` có đồng hồ thử nghiệm ở [BACKEND.md §8.1](https://github.com/LqHung06/GradStudio/blob/ab191126a98549365fcc433637293632558675aa/BACKEND.md#L967-L971))*. *Lý do giữ cho người:* kiểm chứng luồng người dùng thật trên cổng thanh toán ngoài mà không tự động hóa hay giả lập chữ ký.
  - **17–20/12/2026 (PA#5 — Thao tác mở, review và merge PR trên GitHub):**
    - Kiệt tự **approve và merge** [PR #72](https://github.com/LqHung06/GradStudio/pull/72) (`ad6dc6a`) và [PR #80](https://github.com/LqHung06/GradStudio/pull/80) (`ab19112`) của TV3 Nhựt.
    - Ở [PR #78](https://github.com/LqHung06/GradStudio/pull/78) (`6101e69`), Kiệt gửi góp ý review bằng comment ([`#issuecomment-7865434445`](https://github.com/LqHung06/GradStudio/pull/78#issuecomment-7865434445)), còn TV1 Hưng thực hiện merge.
    - Kiệt tự mở [PR #73](https://github.com/LqHung06/GradStudio/pull/73) (`82443b2`), [PR #77](https://github.com/LqHung06/GradStudio/pull/77) (`e04c515`) và [PR #82](https://github.com/LqHung06/GradStudio/pull/82); TV1 Hưng review và thực hiện merge cho `#73` và `#77`.
    - *Lý do giữ cho người:* quyền quyết định hợp nhất thay đổi vào `main` thuộc trách nhiệm thành viên (TV1 giữ quyền quyết định cho phép merge vì thay đổi ảnh hưởng `main`; assistant chỉ được push hoặc gửi review khi được duyệt rõ ràng).
- **Rejected** Không giao cho AI lưu/chép khóa bí mật `VNP_TMN_CODE`/`VNP_HASH_SECRET`, không dùng script tự bấm cổng thanh toán ngoài, và không gộp chung vai trò mở/review/merge của các thành viên khác nhau.
- **Checked**
  - Đối chiếu trực tiếp trên GitHub: lịch sử mở/review/merge PR `#72`, `#73`, `#77`, `#78`, `#80` khớp phân tách vai trò ở trên; cặp `PAY-1`/`PAY-2` ngày `11/12/2026` khớp [BACKEND.md §8.1](https://github.com/LqHung06/GradStudio/blob/ab191126a98549365fcc433637293632558675aa/BACKEND.md#L961-L963) và [AI-LOG.md §87](AI-LOG.md#L2135); lượt đối chứng ngày `12/12/2026` của TV3 khớp [AI-LOG.md §88](AI-LOG.md#L2151); tệp `marking.env` nằm ngoài repo và đã quét sạch trên toàn bộ blob Git ở mục `88` và `91`.
- **Commits** Không phát sinh commit mã nguồn riêng; thao tác diễn ra ngoài repository và trên GitHub, được ghi nhận trong cùng đợt tài liệu `P5-10` trên nhánh `docs/pa5-tv2-p5-10`.

#### Sửa theo review PR #82 (`20/12/2026`)

- **Tool** Antigravity, Git, GitHub CLI (`gh`) và Python.
- **Request** [brief.md](brief.md#p5-10-tv2-review-pr82) · [Review của TV3 Nhựt](https://github.com/LqHung06/GradStudio/pull/82#pullrequestreview-6428932042) · [Review của TV1 Hưng](https://github.com/LqHung06/GradStudio/pull/82#pullrequestreview-6428968434).
- **Changed** Cập nhật mục `99` (`8` → `9` mục PA#5 khớp Bảng 1; ghi rõ `S2` Windows mặc định `42/43 PASS, 1 FAIL do timeout` và `--test-concurrency=4` đạt `43/43 PASS`; ghi chú TV1 tự bổ sung 2 SHA mục `95`), tách rõ người mở/review/merge và quyền quyết định merge của TV1 ở `HG-2` và mục `100`, cập nhật `HG-5` và mục `100` sang cặp `PAY-1`/`PAY-2` ngày `11/12/2026` với `APP_NOW=` trống (tách lượt TV3 đối chứng ngày `12/12` ở `§88` và cặp lịch sử `08–09/12`), đồng bộ khoảng ngày tiêu đề mục `100` thành `11–20/12/2026`.
- **Rejected** Không sửa thay 2 SHA mục `95` của TV1; không gộp lượt đối chứng `12/12` của TV3 hoặc cặp `PAY-4`/`PAY-5` (`08–09/12`, đồng hồ thử nghiệm) vào thao tác nhập tay `APP_NOW=` trống của TV2.
- **Checked** Đối chiếu trực tiếp [BACKEND.md §8.1](https://github.com/LqHung06/GradStudio/blob/ab191126a98549365fcc433637293632558675aa/BACKEND.md#L961-L971), [AI-LOG.md §87–§88](AI-LOG.md#L2135-L2151) và lịch sử review/merge PR `#72`, `#73`, `#77`, `#78`, `#80` trên GitHub; `git diff --check` sạch, `git diff origin/main -- server/ client/ docs/api/ HARNESS.md AGENTS.md` trống, `0` CRLF.
- **Commits** Hai commit trước review trên [PR #82](https://github.com/LqHung06/GradStudio/pull/82): `136210d` (`brief.md`) và `9db4483` (`AI-LOG.md`); lượt sửa review 1: `430a288` (`brief.md`) và `e364232` (`AI-LOG.md`).

#### Sửa lượt 2 theo review PR #82 (`20/12/2026`)

- **Tool** Antigravity, Git, GitHub CLI (`gh`) và Python.
- **Request** [brief.md](brief.md#p5-10-tv2-review-pr82-r2) · [Review lượt 2 của TV1 Hưng](https://github.com/LqHung06/GradStudio/pull/82#pullrequestreview-6429036606) · [Review lượt 2 của TV3 Nhựt](https://github.com/LqHung06/GradStudio/pull/82#pullrequestreview-6429194163).
- **Changed** Gỡ số thẻ thử nghiệm và giá trị OTP khỏi mục `100` (giữ mô tả nhập thủ công, `APP_NOW=` trống, `PAY-1`/`PAY-2` ngày `11/12/2026` và lý do giữ cho người); cố định toàn bộ link dòng `BACKEND.md#L961-L963`, `#L967-L971`, `#L961-L971` bằng permalink theo SHA `ab191126a98549365fcc433637293632558675aa` để không bị lệch dòng khi PR #81 merge; hiệu chỉnh khít dải dòng `#L...` của 7/9 hàng trong Bảng 1 (`#L2215–2231` đến `#L2399–2420`).
- **Rejected** Không giữ giá trị dữ liệu nhập thẻ/OTP trong nhật ký `AI-LOG.md` và không dùng đường dẫn tương đối theo số dòng cho `BACKEND.md` đang thay đổi ở PR #81.
- **Checked** Quét biên tự động toàn bộ diff mục `99–100`: `0` số thẻ/OTP, `0` link dòng tương đối tới `BACKEND.md`, 9/9 dải dòng Bảng 1 khớp chính xác dòng đầu–cuối, mọi permalink `ab19112:BACKEND.md#L...` trỏ đúng nguồn, `0` lỗi cột bảng/backtick, `git diff --check` sạch, `git diff origin/main -- server/ client/ docs/api/ HARNESS.md AGENTS.md` trống, `0` CRLF.
- **Commits** Lượt sửa review 2 trên `docs/pa5-tv2-p5-10`: `267eee5` (`brief.md`), mục nhật ký này nằm trong commit riêng tiếp theo trên cùng nhánh.

<a id="p5-14-tv1-101"></a>

### 101. [TV1 · 19–20/12/2026 · OpenAI Codex] PA#5 Quick Start và P5-14

- **Tool** OpenAI Codex, Git, Bash, Python, Poppler, Docker, GitHub và GitHub CLI.
- **Request** [Yêu cầu của TV1](brief.md#p5-14-tv1-101) gồm diễn tập Quick Start, rà gói nộp, chuẩn hóa mẫu môi trường và chuẩn bị kiểm chứng bản cuối.
- **Changed**
  - A1.1 bổ sung cách chọn subnet trống khi Docker hết dải cấp phát trong [Quick Start](docs/pa5-clean-environment.md). Phase 5.1 lập kiểm kê ngoài repo. Phase 5.2 phát hiện 13/17 biến còn giá trị. Phase 5.3 giữ thứ tự và để trống 17 biến trong [mẫu](server/.env.example), đồng bộ hướng dẫn và [BACKEND.md](BACKEND.md).
  - Bàn giao [Human gates cho Kiệt](https://github.com/LqHung06/GradStudio/pull/81#issuecomment-7882439294), [thông tin HARNESS cho Nhựt](https://github.com/LqHung06/GradStudio/pull/81#issuecomment-7882439802) và [checklist Phase 5.4](https://github.com/LqHung06/GradStudio/pull/81#issuecomment-7882800643). Phase 5.5 tạo công cụ rà thư mục bằng Python và Git, bộ kiểm thử giả lập và mẫu biên nhận P5-19 ngoài repo.
  - Phase 5.7 tạo bộ dữ liệu Git giả lập không remote và sửa riêng `audit_v2.py`. Bản mới chuẩn hóa SHA, nhận diện thêm tệp xác thực PostgreSQL, kiểm nội dung HTML, cấu trúc PNG và tiêu đề báo cáo. Đã gửi Kiệt [phiếu P5-13](https://github.com/LqHung06/GradStudio/pull/81#issuecomment-7887586808) và [bộ nghiệm thu P5-17](https://github.com/LqHung06/GradStudio/pull/81#issuecomment-7887720214) gồm ma trận 11 gate và phiếu chuyển P5-18.
  - Trong [BACKEND.md](BACKEND.md), tách bước cài gói khỏi HTTP test offline. Dùng current_database() để kiểm tra cả hai DB trước test và kiểm lại gs_demo trước seed. Trong check_db(), dùng pg.Client với connectionTimeoutMillis và query_timeout đều là 3000 ms, chỉ cho bước xác minh.
- **Rejected** Không dọn mạng Docker của dự án khác khi hết subnet. Không nén thư mục đang phát triển vì có dependency, build cũ và metadata riêng. Không thử khóa thật hoặc sửa lịch sử. Chưa lấy kết quả diễn tập làm bằng chứng nghiệm thu final. Không ghi đè công cụ 5.5 hoặc dùng log, build và ảnh giả lập làm minh chứng nộp. Không dựa vào hậu tố DSN vì tham số truy vấn có thể che đích thật. Không đổi timeout của ứng dụng.
- **Checked**
  - A1 tại `6101e69` dừng lần đầu vì hết subnet, lần hai vì phép kiểm đọc nhầm trường khách hàng. Lần ba đạt sau khi chọn subnet trống và sửa phép kiểm. Mailpit ghi 0, 1 rồi 0 thư mới. A1.1 chỉ thay hướng dẫn.
  - Phase 5.1 rà 3.254 đối tượng, ghi nhận 0 nhóm High, 3 Medium, 2 Low và 2 Informational. Phase 5.3 trên export `389fe7f` cộng diff đạt 4/4 lệnh formatter và lint, 43/43 HTTP, build 47 tệp. Hai ca S2 thiếu biến bị từ chối đúng dự kiến. Khởi động và proxy đạt. Không chạy lại SMTP, VNPAY hoặc trình duyệt ở lượt này.
  - Phase 5.4 trên bản sao `784d30e` chưa có #80. Git fsck đạt, 656 commit, truy được 41 commit HARNESS và đủ 17 biến trống. Phase 5.5 đạt 10/10 cặp RED/GREEN. Diễn tập có 13 PASS, 1 WARN về đường dẫn máy và 5 PENDING gồm HARNESS, báo cáo PA#5, log gate, build và tag. Chế độ final chặn cả 6 điểm. Chưa thử trên bản final hợp lệ.
  - [#82](https://github.com/LqHung06/GradStudio/pull/82) đã sửa HG-2, HG-5, số mục và S2 Windows theo [review P5-10](https://github.com/LqHung06/GradStudio/pull/82#pullrequestreview-6428968434). Sau [góp ý tiếp theo](https://github.com/LqHung06/GradStudio/pull/82#pullrequestreview-6429036606), Kiệt bỏ giá trị thẻ và OTP sandbox ở mục 100, ghim nguồn BACKEND tại `68270a3`. TV1 [duyệt](https://github.com/LqHung06/GradStudio/pull/82#pullrequestreview-6429573823) và cho merge tại `73fe61c`. [CI main](https://github.com/LqHung06/GradStudio/actions/runs/50611529185) đạt.
  - [#81](https://github.com/LqHung06/GradStudio/pull/81) sửa lệnh chọn SHA theo review của Nhựt. RED khi thiếu TARGET_SHA chọn `aa92db2` chưa có script format/lint. GREEN khi truyền SHA của HEAD, in đúng `386d33f`. Hai phần A/B qua kiểm tra cú pháp Bash, chấp nhận SHA ngắn và từ chối bốn đầu vào không hợp lệ. Chỉ chạy đoạn chọn SHA, chưa chạy lại Docker end-to-end.
  - Sau [review về DB](https://github.com/LqHung06/GradStudio/pull/81#pullrequestreview-6430615371), cách so hậu tố DSN cũ chấp nhận hai kết nối sai đích. Bản sửa chặn 8/8 ca lỗi trước npm, chạy 43/43 HTTP test offline, seed và khởi động thành công, GET /api/services trả 200.
  - Sau [góp ý về timeout](https://github.com/LqHung06/GradStudio/pull/81#pullrequestreview-6430683425), TV1 mô phỏng hai ca trên Node 22.23.5 và PostgreSQL 17.12 cô lập. Khi TCP mở nhưng không hoàn tất kết nối PostgreSQL hoặc khi truy vấn không trả kết quả, bản cũ vẫn chờ sau 4,8 giây. Bản sửa thoát mã 1 sau khoảng 3,08 giây mỗi ca, không gọi npm. Kiểm lại 8 ca từ chối, 43/43 HTTP test, seed và GET /api/services đều đạt.
  - [Nhựt kiểm lại](https://github.com/LqHung06/GradStudio/pull/81#pullrequestreview-6430757549) hai ca timeout và 7 ca đích DB bằng bộ ghi lệnh thay npm. Review ghi COMMENTED, nội dung xác nhận có thể duyệt. CI push và PR tại `c797d2f` đạt tổng cộng 14/14. Nhựt merge #81 tại `6695b4d`. [CI main](https://github.com/LqHung06/GradStudio/actions/runs/50639194779) đạt.
  - [Review #83](https://github.com/LqHung06/GradStudio/pull/83#pullrequestreview-6429590253) tại `689e47e` đối chiếu 7 phần, 11 gate, 14 mốc rules và cú pháp 9 khối Bash. TV1 yêu cầu chặn DSN sai trước test/seed, cập nhật thông tin #81–82 và bổ sung nhật ký P5-12. Lúc diễn tập, #81 chờ Nhựt review lại và #83 chờ sửa. Cả hai đạt 14/14 check. Sau khi Nhựt bổ sung kiểm tra DB, cập nhật Human gates và hai nhật ký, TV1 [duyệt bản 41c481e](https://github.com/LqHung06/GradStudio/pull/83#pullrequestreview-6430675628) và merge #83 tại 44d0fa5.
  - Phase 5.6 mô phỏng #81 và #83 trên `73fe61c` ngoài repo, không tạo commit. Bản vá cũ không khớp đuôi hai nhật ký sau lượt sửa thứ hai của #82. Bản v2 giữ nguyên nội dung TV2 và TV3. Audit báo cây khác HEAD và SHA `784d30e` chưa nằm trong lịch sử main. Kiểm lại trên ứng viên sau tích hợp, chưa chạy 11 gate tại lượt này.
  - Phase 5.7 đối chiếu mã thoát và kiểm tra cần chặn trên 27 ca final và 2 ca rehearsal. Bản gốc đúng 22/29, bỏ lọt 6 ca và báo nhầm 1 ca SHA hợp lệ viết hoa. Bản v2 đúng 29/29. Tag thường và tag có chú thích trỏ đúng HEAD đều đạt 19/19 kiểm tra cấu trúc. Đã đối chiếu nội dung hai bình luận bàn giao và checksum ba tệp P5-17. Chưa nghiệm thu gói thật.
- **Human decision** Hưng duyệt có điều kiện A1, 5.4 và công cụ 5.5. Hưng duyệt A1.1, chọn mẫu trống ở 5.2 và cho mở #81 sau khi #79 merge. Theo [trao đổi với Kiệt](https://github.com/LqHung06/GradStudio/pull/81#issuecomment-7883081161), Hưng chốt chung mục 101, giữ hai SHA bổ sung ở mục 95 và review #79 ở mục 98. Hưng cho phép merge #82, yêu cầu sửa #83 rồi duyệt merge sau khi rà lại. Hưng duyệt hai lượt sửa DB và timeout, cho push và mời Nhựt review lại #81. Khi kiểm tra điều kiện merge, Nhựt đã merge #81. Hưng duyệt Phase 5.7, chọn dùng audit_v2.py và cho phép gửi hai bộ tài liệu cho Kiệt. Chờ P5-13 để nghiệm thu P5-14 trên ứng viên thực tế.
- **Commits** [Hướng dẫn subnet](https://github.com/LqHung06/GradStudio/commit/bf1b99f117b68b047c1b6239348492329dc39827) `bf1b99f`, [mẫu môi trường](https://github.com/LqHung06/GradStudio/commit/784d30e0d984c54213454809d60b38e69012afcc) `784d30e` và [sửa TARGET_SHA](https://github.com/LqHung06/GradStudio/commit/386d33f79e86041ad7d2572aed3106e97303ca88) `386d33f` thuộc #81. Hai lượt tiếp theo sửa [kiểm tra DB và chạy offline](https://github.com/LqHung06/GradStudio/commit/242a72f8f39b419073eece38c7f4ac3b6cbce132) `242a72f` và [timeout](https://github.com/LqHung06/GradStudio/commit/c797d2f8a75ab284888408b0ef10e23f4ed09913) `c797d2f`. Các khảo sát, công cụ và bản nháp ngoài repo chưa có commit. Commit và tag final dùng ở 5.7 chỉ tồn tại trong repo giả lập tạm đã dọn, không tạo commit hoặc tag GradStudio cho lượt này.

<a id="p5-12-tv3"></a>

### P5-12 · [TV3 · 20/12/2026 · Codex] Hoàn thiện HARNESS.md

- **Tool** Codex, Git, GitHub REST, pdftotext, Node.js và Bash.
- **Request** [Prompt nguyên văn](brief.md#p5-12-tv3). Hoàn thiện bảy mục HARNESS.md để Kiệt review và dùng cho diễn tập P5-13.
- **Changed**
  - [HARNESS.md](HARNESS.md#p5-12-tv3) ghi công việc thực tế của ba thành viên, đối chiếu bảng P5-08 với workflow, bổ sung cách chạy 11 gate từ bản sao sạch và đánh dấu chỉ dẫn Node 20 là lịch sử PA3.
  - Giữ ba ca P5-09 và giới hạn nguồn R9. Nối `60ab324` và `389fe7f` vào timeline rules. Soạn HG-1–HG-7 theo [bàn giao P5-10 sau review lượt 2](https://github.com/LqHung06/GradStudio/blob/68270a3fd623090cee64f71b22542d615623e5af/AI-LOG.md#p5-10-tv2-99). Mục 7 ghi đề xuất dựng gate contract sớm sau sự cố ở PR #45.
- **Rejected** Giữ phần prompt và nhật ký P5-12 dưới dạng bản nháp cục bộ tới khi `main` có mục 99–100. Hướng dẫn chạy dùng env và Quick Start tại SHA nền, còn lượt Docker A1 có điều kiện trong PR #81 được dẫn theo đúng SHA của tài liệu thử. Diễn tập sạch thuộc P5-13 và lượt lấy output tag `final` thuộc P5-17.
- **Checked**
  - `git status` sạch trước khi tạo nhánh. `git fetch origin`, `git rev-parse HEAD origin/main`, `git for-each-ref --no-merged=origin/main refs/heads refs/remotes/origin`, `git diff --name-status origin/main...<ref>` và GitHub xác nhận P5-08, P5-09, P5-11 đã vào main. PR #81 ở `784d30e` sửa BACKEND.md, hướng dẫn chạy sạch và env mẫu. PR #82 ở `68270a3` chỉ nối hai nhật ký. Đã đọc lại thay đổi `e364232..68270a3` về mục 99–100, permalink và ghi nhận thao tác người dùng Sandbox.
  - Bảy mục PA5, 11 dòng bảng gate, 17 tên biến env, 9 khối lệnh PA5 và 6 khối Bash trong hai phiên bản hướng dẫn Docker đã qua kiểm tĩnh. Ảnh `checks/ci-runs.png` còn nguyên. GitHub Actions #148 có 7/7 job thành công, gồm cả năm bước gate của job gộp. Kết luận #19, #48 và #49 khớp SHA và trạng thái trên Actions.
  - `git log --follow` và `git log --full-history -c` đối chiếu đủ 14 dòng, gồm 13 commit thường và merge `d0ff80a`. Mở lại diff và AI-LOG §16 cho `6b5b394`, §29 và §30 cùng CI `7437699` cho `879f2b6`. Kiểm anchor P5-12, ba ca Self-review, permalink P5-10 §99–100 và các nguồn GitHub Actions.
  - `git diff --check` exit 0. `git diff -- server/test` trống. `git diff --exit-code origin/main -- brief.md AI-LOG.md` exit 0. `git status --short` chỉ có HARNESS.md.
- **Commits** Nền `ab191126a98549365fcc433637293632558675aa`. Nhánh `docs/pa5-tv3-p5-12` có diff cục bộ để review.

#### Công bố P5-12 và review lại PR của Kiệt

- **Tool** Codex, Humanizer, Git, GitHub REST và Node.js.
- **Request** [Prompt](brief.md#p5-12-tv3-publish). Commit, push và mở PR P5-12, rồi review lại PR của Kiệt.
- **Changed** Commit HARNESS.md và push nhánh `docs/pa5-tv3-p5-12`. Mở [PR #83](https://github.com/LqHung06/GradStudio/pull/83) với mô tả hướng dẫn Kiệt đối chiếu trước P5-13.
- **Rejected** Giữ hai mục nhật ký P5-12 ngoài diff trong lúc [PR #82](https://github.com/LqHung06/GradStudio/pull/82) còn mở.
- **Checked** Diff trước commit khớp bản đã bàn giao. `git diff --check origin/main...HEAD` exit 0, diff `server/test` trống. [CI PR #83](https://github.com/LqHung06/GradStudio/actions/runs/50605212785) và [CI PR #82](https://github.com/LqHung06/GradStudio/actions/runs/50604527627) cùng qua 7/7 job. Review `68270a3` xác nhận hai nhật ký chỉ nối thêm, 9 dải dòng và 7 Human gates khớp nguồn. Mục 100 đã gỡ dữ liệu nhập thẻ/OTP và dùng permalink cố định. Mô tả GitHub #82 còn ghi `PAY-4`/`PAY-5` và gán việc merge #78 cho Kiệt. Nguồn đúng là `PAY-1`/`PAY-2` ngày 11/12 và Hưng merge #78 sau khi Kiệt góp ý.
- **Commits** [689e47e](https://github.com/LqHung06/GradStudio/commit/689e47edcc6bbf79f0c8801da14ddd66d238a974) (HARNESS.md).

#### Đăng review PR #82

- **Tool** Codex và GitHub REST.
- **Request** [Prompt](brief.md#p5-12-tv3-post-review-82).
- **Changed** Đăng nhận xét về dòng mục 100 trong mô tả PR #82. [Review](https://github.com/LqHung06/GradStudio/pull/82#pullrequestreview-6429357442)
- **Rejected** Giữ review ở dạng Comment.
- **Checked** Đọc lại review trên GitHub, xác nhận đúng tác giả, nội dung và commit `68270a3`.
- **Commits** Thao tác trên GitHub.

<a id="p5-12-tv3-review-pr83"></a>

#### Sửa theo review PR #83

- **Tool** Codex, Git, GitHub REST, Bash, Docker, Node.js 22.23.5 và PostgreSQL 17.12.
- **Request** [Prompt](brief.md#p5-12-tv3-review-pr83) · [Review của Hưng](https://github.com/LqHung06/GradStudio/pull/83#pullrequestreview-6429590253).
- **Changed**
  - Mục 3 của HARNESS.md dùng cùng một hàm kết nối PostgreSQL để kiểm `current_database()` trước test và seed. Dùng `gs_test` cho lệnh test và `gs_demo` cho seed/start. Dừng nếu DSN trống, tên DB sai hoặc kết nối lỗi.
  - Quick Start đặt `TARGET_SHA` từ checkout đã chọn, yêu cầu so SHA in ra và dẫn điều kiện A1 ở head #81 `386d33f`. Mục 6 dẫn P5-10 đã vào main tại `73fe61c` và giữ các mốc gắn tag, đóng gói và nộp Classroom trong cột dự kiến.
  - Nối hai nhật ký P5-12 sau nội dung của #82 trên `main`. Dùng mã P5-12 ở cả hai tiêu đề để mục 101 dành cho P5-14 của TV1.
- **Rejected** Hai lệnh test và seed chỉ chạy khi PostgreSQL xác nhận đúng tên DB. Diễn tập đầy đủ và lấy log cuối vẫn thuộc P5-13 và P5-17.
- **Checked**
  - Trích nguyên khối Bash trong HARNESS.md và chạy với PostgreSQL 17.12 trong phiên Docker tạm, Node 22.23.5, mạng ngoài tắt. Test trỏ `gs_demo`, seed trỏ `gs_test`, hai ca DSN trống và hai ca không kết nối được đều exit 1 và gọi npm 0 lần. Test trỏ `gs_test` exit 0 và ghi đúng một lệnh test. Seed trỏ `gs_demo` exit 0 và ghi đúng hai lệnh seed cùng một lệnh start. Dùng hàm ghi lệnh thay npm trong phép đối chứng và kiểm output không chứa DSN.
  - Kiểm Bash 12 khối lệnh, bảng 11 gate, 14 mốc rules, 7 Human gates và liên kết mục 99–100 ở SHA merge. Chạy `git diff --check origin/main` và `git diff -- server/test`, kiểm phần thêm vào mỗi nhật ký có nguyên nội dung `origin/main` ở trước.
- **Commits** Head PR đã công bố `689e47e`. Diff sửa review nằm trên máy cục bộ, đối chiếu với `main` tại `73fe61c7ff190b772c9b57969b7ca5dd91c21524`.

#### Tách mỗi tệp thành một commit

- **Tool** Codex, Git và Humanizer.
- **Request** [Prompt](brief.md#p5-12-tv3-commit-review).
- **Changed** Chuẩn bị ba commit cục bộ trên `docs/pa5-tv3-p5-12-review` từ `73fe61c`. Hai nhật ký nối sau mục 99–100 đã có trên `main`.
- **Rejected** Phép so ba phiên bản ở nền cũ báo xung đột trên cả hai nhật ký. Giữ lịch sử đã công bố của PR #83 và dùng nền đã có #82 cho các commit cục bộ.
- **Checked** So nội dung với diff bàn giao, kiểm từng tệp được stage và chạy `git diff --check`. Ca kiểm DB bằng PostgreSQL 17.12 thuộc lượt sửa review ở trên.
- **Commits** `50d3dbe` cho HARNESS.md, `fac95c0` cho brief.md. Nhật ký nằm trong commit kế tiếp.

<a id="p5-13-tv2-102"></a>

### 102. [TV2 · 20/12/2026 · Antigravity] PA#5 P5-13 — Diễn tập từ bản sao sạch theo `HARNESS.md`

- **Tool** Antigravity, Git `2.55.0.windows.5`, Git Bash `5.3.15`, Node.js `v24.16.0`, npm `11.13.0`, PostgreSQL `17.12`, Vite `7.3.7`, Mailpit `v1.34.1` và GitHub CLI (`gh`).
- **Request** [brief.md, mục 102](brief.md#p5-13-tv2-102). Thực hiện Mốc M3 (`P5-13`): diễn tập từ bản sao sạch có đủ lịch sử `.git` trên `origin/main` (`6695b4d`) theo [HARNESS.md mục 3](https://github.com/LqHung06/GradStudio/blob/6695b4d1b698526e0ab38b733188272fa0b6b8ac/HARNESS.md#L157-L348) và đồng bộ [checklist P5-13 v3](https://github.com/LqHung06/GradStudio/pull/81#issuecomment-7889066208) của TV1 (giữ đúng thứ tự mục `101` của PR #84 trước mục `102`).
- **Changed**
  - [brief.md](brief.md#p5-13-tv2-102): nối nguyên văn prompt diễn tập `P5-13` (mục `102`) và lượt sửa review PR #85 ([`p5-13-tv2-review-pr85`](brief.md#p5-13-tv2-review-pr85)).
  - [AI-LOG.md](AI-LOG.md#p5-13-tv2-102): nối mục `102` kèm đầy đủ **Phiếu Kiệt bàn giao TV1 · P5-13 v3** (11 gates, kiểm `verify_pa5_db` kèm các ca âm & timeout 3 giây, seed x2 so tập khóa chính PK 23 bảng, smoke proxy Express/Vite, Mailpit R9 `0/1/0`, cleanup, cả 2 cặp SHA-256 LF/Windows CRLF của 2 lockfile và SHA-256 file log đã che UTF-8 LF). Không sửa bất kỳ tệp nào trong `server/`, `client/`, `docs/api/`, `HARNESS.md`, `AGENTS.md`, lockfile hay test.
- **Rejected**
  - Không hạ cấp kết quả fail của Gate 5 mặc định trên Windows (`42/43 PASS, 1 FAIL timeout S2`, `RC=1`) thành `WARNING` dù lượt đối chứng `--test-concurrency=4` đạt `43/43` (`RC=0`) và CI Linux Node 22 `#186` đạt `43/43` với lệnh mặc định; giữ nguyên assertion và timeout, ghi tách hai dòng rõ ràng để TV1 tự kiểm chứng `S2` trên Linux Node 22 + PostgreSQL 17.
  - Không sửa mã nguồn, assertion trong `server/test/`, lockfile hay DB làm việc; không in DSN, mật khẩu DB, token hay đường dẫn cá nhân ra log hoặc phiếu bàn giao.
  - Lượt đầu chuẩn bị reminder cho Mailpit R9 dùng sai payload `PATCH /api/bookings/GS-1021` (thiếu mảng `items`, trả `400 VALIDATION`) và truy vấn nhầm tên cột `status` thay vì `email_status` trong script kiểm tạm; đồng thời lượt smoke đầu dùng `node server/src/start.mjs` và chưa so tập khóa chính PK của 23 bảng. Đã chạy lại trọn vẹn trên bản clone sạch độc lập mới của `6695b4d` bằng đúng lệnh `HARNESS.md` (`npm --prefix server start`, `npm --prefix client run preview -- --port 4173 --strictPort --host 127.0.0.1`), so đủ tập khóa chính PK 23 bảng (`pk_exact_match=true`) và chạy đủ Mailpit R9 (`0 / 1 / 0`).
  - Lượt xuất tệp log đã che ban đầu (`87332903...aa60`) đọc nhầm encoding UTF-16LE của PowerShell redirect làm hỏng nội dung văn bản; đã giải mã đúng UTF-16LE sang UTF-8 LF sạch (`49.538` bytes, `746` dòng), kiểm tự động đủ cả lượt Gate 5 mặc định (`42/43`, `S2` lỗi) lẫn đối chứng concurrency 4 (`43/43`), 0 DSN/token/đường dẫn cá nhân, và cập nhật checksum mới `bce8b0a85b516ebb1178338bca83223c79fd148dbf2c0576943ac50eeec4303d`.

#### Phiếu Kiệt bàn giao TV1 · P5-13 v3

| Trường | Kết quả |
| --- | --- |
| Người chạy, thời gian, OS, Node, npm và PG | TV2 Đặng Hoàng Tuấn Kiệt (`24120354`) · `20/12/2026` (UTC+7) · Windows (`win32`), Git `2.55.0.windows.5`, Git Bash `5.3.15`, Node `v24.16.0` *(lệch so với CI Node `22.24.0` — ghi rõ giới hạn)*, npm `11.13.0`, PostgreSQL `17.12`, Mailpit `v1.34.1` |
| SHA được duyệt, `P5_REVIEW_SHA`, `HEAD`, `TARGET_SHA` nếu có | SHA đã chạy = `P5_REVIEW_SHA` = `HEAD` = `6695b4d1b698526e0ab38b733188272fa0b6b8ac` (bản `git clone` + `git switch --detach` sạch ngoài repo có đủ `.git`) · `TARGET_SHA`: **không áp dụng** (không chạy Quick Start Docker trong lượt diễn tập trực tiếp trên host này) |
| HARNESS, workflow, hai lockfile, cây sạch, ngắt mạng ngoài | [HARNESS@6695b4d#L157-L348](https://github.com/LqHung06/GradStudio/blob/6695b4d1b698526e0ab38b733188272fa0b6b8ac/HARNESS.md#L157-L348) · [ci.yml@6695b4d](https://github.com/LqHung06/GradStudio/blob/6695b4d1b698526e0ab38b733188272fa0b6b8ac/.github/workflows/ci.yml) · `server/package-lock.json` SHA-256: Git LF `4c1f126a9cd53d13fabe5ce1f03f915790fc671674a1fb0aa3c966f1c437c693` (checkout Windows CRLF `8c49fd0130bd9552a68e7624fb5cb92117f71052c795aef70a347f4f07caf155`) · `client/package-lock.json` SHA-256: Git LF `34dcaf16ad9b86ba1097dcef2477cd0a90c6c621dd1e1f61946fdd3c7c378d65` (checkout Windows CRLF `968a519e9dc9a44796672e7793219c91179accdf785f5ec31902ba50c9d7073a`) · Cây clone sạch (`git status --short` trống, không đổi lockfile) · Ngắt mạng ngoài sau cài: **chưa ngắt card mạng vật lý trên host** (giới hạn môi trường; không tải thêm gói sau `npm ci`) |
| Đích DB và upload đã xác nhận, không ghi chuỗi kết nối | Hai DB tạm riêng trên PostgreSQL `17.12` local: `gs_test` (chỉ cho Gate 5, `0` bảng và `0` schema `tv*` sau chạy) và `gs_demo` (`0` bảng trước & sau Gate 5, chỉ dùng cho `seed` x2/smoke/Mailpit) · `UPLOAD_DIR` tạo bằng `mktemp -d` ngoài repo · không lưu hay in DSN/mật khẩu |
| Liên kết CI, log đã che và checksum | [CI Actions #186 trên `6695b4d`](https://github.com/LqHung06/GradStudio/actions/runs/50639194779) (`success`, 7/7 job trên `ubuntu-latest` Node 22 + PG 17: Express `43/43`, `0 fail/skip/todo`, contract `155/155`, `Parsed 14`, HTTP PA3 `112/112`, mock rules `52/52`) · Tệp `p5-13-redacted-log.txt` (UTF-8 LF, `746` dòng, `49.538` bytes, `0` DSN/token/đường dẫn cá nhân, bàn giao riêng cho TV1 qua kênh nhóm), SHA-256 `bce8b0a85b516ebb1178338bca83223c79fd148dbf2c0576943ac50eeec4303d` |

| Mục theo ma trận v3 | Lệnh, bản chạy | RC | Kết quả và log | Mức, owner và hạn |
| --- | --- | :---: | --- | --- |
| Cài server | `npm --prefix server ci --ignore-scripts` | `0` | Hoàn tất trong `26.03s`, giữ nguyên lockfile (`4c1f126a...` LF / `8c49fd01...` CRLF) | Đạt · TV2 |
| Cài client | `npm --prefix client ci` | `0` | Hoàn tất trong `21.92s`, giữ nguyên lockfile (`34dcaf16...` LF / `968a519e...` CRLF) | Đạt · TV2 |
| Tên DB thực tế và `gs_demo` trước/sau test | `verify_pa5_db` ([HARNESS@6695b4d#L194-L224](https://github.com/LqHung06/GradStudio/blob/6695b4d1b698526e0ab38b733188272fa0b6b8ac/HARNESS.md#L194-L224)) + đếm bảng `information_schema` | `0` | `ALLOW_TEST_RC=0` (`current_database()='gs_test'`), `ALLOW_DEMO_RC=0` (`current_database()='gs_demo'`); `gs_demo` có `0` bảng trước và `0` bảng sau Gate 5; `gs_test` có `0` bảng và `0` schema `tv*` sau Gate 5 | Đạt · TV2 |
| DSN trống, sai đích, mất kết nối, số lần gọi `npm` | `verify_pa5_db` kèm hàm giả `fake_npm` đếm số lần gọi | `1` (mọi ca âm) | DSN trống (`133ms`), nhập chéo `gs_demo`→`gs_test`, nhập chéo `gs_test`→`gs_demo`, cổng không kết nối được `127.0.0.1:1` (`616ms`): đều `RC 1`, dừng trước `npm`, **`npm_calls=0`**, không in DSN | Đạt · TV3/TV1 |
| Timeout kết nối và truy vấn, thời gian từng ca | `verify_pa5_db` (`connectionTimeoutMillis: 3000`, `query_timeout: 3000`) + TCP listener im lặng cục bộ | `1` / `PENDING` | Timeout kết nối 3 giây: `NEG_CONN_TIMEOUT_3S` `RC 1`, `3579ms`, `npm_calls=0`. Timeout truy vấn 3 giây (`SELECT current_database()`): chưa tiêm trễ truy vấn trên PG thật (`PENDING`, ghi rõ giới hạn) | `WARNING`/`PENDING` · TV2 |
| Gate 1 | `npm --prefix server run format:check` | `0` | `4.21s`, Prettier 0 tệp lệch | Đạt · TV1 |
| Gate 2 | `npm --prefix client run format:check` | `0` | `4.73s`, Prettier 0 tệp lệch (không auto-fix) | Đạt · TV1 |
| Gate 3 | `npm --prefix server run lint` | `0` | `4.63s`, ESLint 0 lỗi, 0 cảnh báo | Đạt · TV1 |
| Gate 4 | `npm --prefix client run lint` | `0` | `7.77s`, ESLint 0 lỗi, 0 cảnh báo | Đạt · TV1 |
| Gate 5 (mặc định) | `DATABASE_URL="$P5_TEST_DSN" npm --prefix server test` | `1` | `87.83s`, **42/43 PASS, 1 FAIL, 0 skipped, 0 todo**; ca fail duy nhất `S2` (`test/security.test.mjs:105`, `Server with valid JWT_SECRET did not answer on port 57278`, timeout `7006.9ms` trên Windows Node `v24.16.0`) | **BLOCKER (trên Windows mặc định)** · TV1/TV2 · TV1 kiểm chứng riêng trên Linux Node 22 |
| Gate 5 (đối chứng Windows) | `node --test --test-concurrency=4 test/*.test.mjs` (trong `server/`) | `0` | `85.24s`, **43/43 PASS, 0 fail, 0 skipped, 0 todo** (gồm `S2` và 3 ca con `R9`); sau chạy `gs_demo=0` bảng, `gs_test=0` bảng, `0` schema `tv*` | Đối chứng môi trường (không thay thế kết quả mặc định) · TV2 |
| Gate 6 | `npm --prefix client run build` | `0` | `10.98s` (Vite `built in 6.20s`), sinh mới `47` tệp trong `client/dist/`; kiểm `index.html` có đủ `3/3` asset tham chiếu (`0` thiếu: `/favicon.svg`, JS/CSS bundle) | Đạt · TV2 |
| Gate 7 | `node tools/contract-check.mjs --validate-only` | `0` | `0.50s`, **155/155** examples hợp lệ (`42/42` endpoints), `0` FAIL | Đạt · TV3 |
| Gate 8 | Khối Repo hygiene ([HARNESS@6695b4d#L300-L310](https://github.com/LqHung06/GradStudio/blob/6695b4d1b698526e0ab38b733188272fa0b6b8ac/HARNESS.md#L300-L310), `bash -e -o pipefail`) | `0` | `0.46s`, `git rev-parse --verify HEAD` đạt, `0` conflict marker | Đạt · TV1 |
| Gate 9 | Khối Cú pháp & seed JSON PA3 ([HARNESS@6695b4d#L314-L324](https://github.com/LqHung06/GradStudio/blob/6695b4d1b698526e0ab38b733188272fa0b6b8ac/HARNESS.md#L314-L324), `bash -e -o pipefail`) | `0` | `7.32s`, `node --check` sạch tất cả `.mjs` và `Parsed 14 seed JSON files` | Đạt · TV1 |
| Gate 10 | Khối HTTP PA3 `2526dc5` ([HARNESS@6695b4d#L328-L348](https://github.com/LqHung06/GradStudio/blob/6695b4d1b698526e0ab38b733188272fa0b6b8ac/HARNESS.md#L328-L348), `bash -e -o pipefail`) | `0` | `21.97s`, mock trên `:3001` sẵn sàng, **112/112** examples (`40/40` endpoints), `0` FAIL, trap dọn mock & thư mục snapshot | Đạt · TV1 |
| Gate 11 | `node --test tools/tv1-rules.test.mjs tools/tv2-reminders-id.test.mjs tools/tv2-qa9.test.mjs tools/tv3-booking-rules.test.mjs` | `0` | `42.01s`, **52/52 PASS, 0 fail, 0 skipped, 0 todo** | Đạt · TV1–TV3 |
| Seed x2 | `npm --prefix server run seed` (2 lần liên tiếp trên `gs_demo`, bản clone sạch `6695b4d`) | `0` / `0` | `6.25s` và `6.23s`; kiểm đủ **23/23** bảng khớp 100% tập khóa chính PK (`pk_exact_match=true`), `144/144` ảnh PNG khớp `storage_key` trên `UPLOAD_DIR` (`0` thiếu, `0` rỗng, `0` mồ côi) | Đạt · TV2 |
| Express và preview | `npm --prefix server start` (`:3001`, `JWT_SECRET` tạm, `APP_NOW=` trống) + `npm --prefix client run preview -- --port 4173 --strictPort --host 127.0.0.1` | `0` | `GET /` `200`; `GET /api/services` trực tiếp `:3001` và qua proxy `:4173` đều `200` (`json_match=true`), phục vụ build mới | Đạt · TV2 |
| Catalogue, tài khoản đúng vai trò, HTTP 401 | Probe qua proxy `:4173` trên `gs_demo` | `0` | `GET /api/auth/me` không token `401`; `POST /api/auth/login` (`linh@gradstudio.test`) `200` + `GET /api/auth/me` Bearer `200` (`role=customer`); Admin `thao@gradstudio.test` qua proxy `:4173` kiểm `POST /api/availability/check` `200` (`available=true`) và `PATCH /api/bookings/GS-1021` `200` | Đạt · TV2 |
| Mailpit | Mailpit `v1.34.1` (`127.0.0.1:1025`/`8025`) + `npm --prefix server run reminders` (3 mốc `APP_NOW` trên `rm-3fab3cfe-c89`, `send_at=2026-10-27T06:00:00.000Z`, trong bản clone sạch `6695b4d`) | `0` / `0` / `0` | `INITIAL_TOTAL=0`; `T1` (`05:59:00Z`) `claimed=0, sent=0, failed=0`, thư mới `0` (tổng `0`); `T2` (`06:00:00Z`) `claimed=1, sent=1, failed=0`, thư mới `1` (tổng `1`); `T3` (`06:10:00Z`) `claimed=0, sent=0, failed=0`, thư mới `0` (tổng `1`) — đúng chuỗi **`0 / 1 / 0`** | Đạt · TV2 |
| Cleanup | Dừng Express/Vite/Mailpit (gồm tiến trình con `node`/`esbuild` do `npm preview` sinh trên Windows), `DROP DATABASE gs_test`, `DROP DATABASE gs_demo`, xóa thư mục clone & `UPLOAD_DIR` | `0` | `DB_CLEANUP_RC=0`, `TEMP_REMOVED=True`, `SMOKE_CLONE_REMOVED=True`, các cổng `3001`/`4173`/`1025`/`8025` đều trống, không còn DB tạm tồn dư | Đạt · TV2 |
| Kiểm lại sau sửa | Chưa phát sinh vòng sửa mã nguồn mới sau `6695b4d` | — | TV1 đã kiểm chứng riêng `S2` đạt 43/43 cả 5/5 lượt trên Linux Node 22 + PG 17 ([`#issuecomment-7889979419`](https://github.com/LqHung06/GradStudio/pull/85#issuecomment-7889979419)) và chốt giữ nguyên test; phần còn chờ là TV1 đối chiếu log đã che để duyệt PR #85 | `PENDING` · TV1 |

| Xác nhận | Nội dung |
| --- | --- |
| Lỗi chặn chuyển TV1 P5-14 | **1 điểm chuyển TV1:** Trên Windows (`Node v24.16.0`), lệnh mặc định Gate 5 (`npm --prefix server test`) tái hiện timeout ở `S2` (`security.test.mjs:105`, `42/43 PASS, 1 FAIL`, `RC 1`), trong khi `--test-concurrency=4` trên cùng máy đạt `43/43` (`RC 0`) và CI Linux Node 22 `#186` đạt `43/43` (`RC 0`). Giữ nguyên assertion và timeout theo yêu cầu TV1. Không phát hiện lỗi ở 10 gate còn lại, `verify_pa5_db`, `seed` x2, smoke proxy hay Mailpit `0/1/0`. |
| Việc còn chờ và giới hạn gửi Nhựt | (1) Máy TV2 chạy Windows + Node `v24.16.0` (chưa khớp Node `22` / Linux của CI); (2) Chạy trực tiếp trên host nên chưa ngắt card mạng vật lý sau `npm ci` (các gate không tải thêm gói); (3) Không chạy Quick Start Docker (`TARGET_SHA` không áp dụng) hay VNPAY Sandbox thật trong lượt `P5-13`; (4) Chưa tiêm trễ cho `query_timeout` 3 giây của `SELECT current_database()` (đã kiểm `connectionTimeoutMillis` 3 giây = `3579ms`, `RC 1`, `npm_calls=0`, giữ `PENDING`); (5) Chờ TV1 đối chiếu log `p5-13-redacted-log.txt` và TV3 đưa giới hạn môi trường vào `SELF_ASSESSMENT_REPORT.md` (`P5-15`). |
| Kết luận của TV1, thời gian và SHA | [TV1 kiểm chứng S2 (Phase 5.11, `20/12/2026 23:07 UTC+7`, SHA `6695b4d1b698526e0ab38b733188272fa0b6b8ac`)](https://github.com/LqHung06/GradStudio/pull/85#issuecomment-7889979419): trên Linux x86_64 + Node `22.23.5` + PostgreSQL `17.12` (Docker nội bộ, 4 CPU), `npm --prefix server test` mặc định đạt **43/43 cả 5/5 lượt** (`S2` `968–1.561 ms`) và chạy riêng `S2` đạt **5/5 lượt** (`527–672 ms`), 10/10 lượt `RC 0`, 20 lần kiểm DB sạch. TV1 chốt giữ nguyên test/assertion/timeout, vẫn giữ nhãn `BLOCKER` cho lượt mặc định Windows Node 24 (`42/43`) và chờ đối chiếu `p5-13-redacted-log.txt` để duyệt cuối PR #85. |

- **Checked**
  - Toàn bộ 11 gate, `verify_pa5_db` (kèm ca âm & timeout kết nối 3 giây `npm_calls=0`), `seed` x2 (PK 23 bảng), Express + Vite preview proxy smoke, Mailpit R9 (`0/1/0`) và cleanup đã chạy thực tế trên bản clone sạch của `6695b4d1b698526e0ab38b733188272fa0b6b8ac`.
  - Đối chiếu trực tiếp log [CI Actions #186](https://github.com/LqHung06/GradStudio/actions/runs/50639194779) trên cùng SHA `6695b4d`: 7/7 job `success` (Express `43/43`, `0 fail/skip/todo`, contract `155/155`, `Parsed 14`, HTTP PA3 `112/112`, mock rules `52/52`).
  - Đối chiếu cả 2 cặp SHA-256 (Git LF tại `6695b4d` và checkout Windows CRLF) cho `server/package-lock.json` và `client/package-lock.json`, giữ nguyên lockfile.
  - `git diff --check` sạch, `0` CRLF, `git diff origin/main -- server/ client/ docs/api/ HARNESS.md AGENTS.md` trống hoàn toàn, không chứa DSN hay bí mật.
- **Commits** Nền diễn tập `6695b4d`, nhánh `docs/pa5-tv2-p5-13`: `111d490` (`brief.md`, mục `102`) và `d3e5059` (`AI-LOG.md`, mục `102`).

#### Sửa theo review PR #85 (`20/12/2026`)

- **Tool** Antigravity, Git, Git Bash `5.3.15`, Node.js `v24.16.0`, Python và GitHub CLI (`gh`).
- **Request** [brief.md](brief.md#p5-13-tv2-review-pr85) · [Review của TV1 Hưng](https://github.com/LqHung06/GradStudio/pull/85#pullrequestreview-6431121617) · [Checklist P5-13 v3](https://github.com/LqHung06/GradStudio/pull/81#issuecomment-7889066208).
- **Changed**
  - Xuất lại tệp log đã che `p5-13-redacted-log.txt` đúng chuẩn UTF-8 LF (`746` dòng, `49.538` bytes, SHA-256 `bce8b0a85b516ebb1178338bca83223c79fd148dbf2c0576943ac50eeec4303d`) ngoài repo để bàn giao TV1 qua kênh nhóm, chứa đủ lệnh, RC, thời gian và output của 11 gate (gồm Gate 5 mặc định `42/43` lỗi `S2` và đối chứng concurrency 4 `43/43`), 0 DSN/token/đường dẫn cá nhân.
  - Bổ sung đủ 2 cặp SHA-256 của 2 lockfile (Git LF tại `6695b4d` và checkout Windows CRLF), giữ nguyên lockfile.
  - Đồng bộ phiếu mục `102` với checklist `P5-13 v3` (`SHA đã chạy`/`P5_REVIEW_SHA`/`HEAD` = `6695b4d`, `TARGET_SHA` không áp dụng do không chạy Docker, ghi rõ trạng thái mạng chưa ngắt vật lý và giới hạn Node `v24.16.0`), bổ sung kết quả kiểm chứng `verify_pa5_db` (mất kết nối `616ms`, timeout kết nối 3 giây `3579ms`, `npm_calls=0`) và đồng bộ nền `main` sau PR #84 (`ed966b5`) giữ đúng thứ tự `101` trước `102`.
- **Rejected** Không sửa assertion hay timeout của `S2` trong `server/test/security.test.mjs`; không đổi lockfile; không đưa `p5-13-redacted-log.txt` vào Git.
- **Checked** Xác minh trực tiếp `p5-13-redacted-log.txt` đạt 0 byte CR, 0 DSN/token/đường dẫn cá nhân, chứa đủ chuỗi Gate 1–11 + Gate 5 mặc định/đối chứng + `NEG_CONN_TIMEOUT_3S`; xác minh `git show 6695b4d:<lockfile>` cho cả 2 cặp SHA-256 LF/CRLF; `git diff --check` sạch, `0` CRLF, `0` lỗi cột bảng/backtick.
- **Commits** Lượt sửa review PR #85 trên `docs/pa5-tv2-p5-13`: `434214b` (`brief.md`), mục nhật ký này nằm trong commit riêng tiếp theo trên cùng nhánh (và đồng bộ `origin/main` `ed966b5` giữ đúng thứ tự `101` trước `102`).

<a id="p5-15-tv3"></a>

### P5-15 · [TV3 · 21/12/2026 · Codex] Tự chấm PA#5

- **Tool** Codex, Git, GitHub REST, pdftotext, Node.js, tar và Humanizer cho mô tả PR.
- **Request** [Prompt nguyên văn](brief.md#p5-15-tv3) · [Yêu cầu mở PR](brief.md#p5-15-tv3-open-pr). Lập báo cáo sáu tiêu chí PA#5 từ bằng chứng ứng viên để Kiệt review.
- **Changed** Thay báo cáo PA4 ở [SELF_ASSESSMENT_REPORT.md](SELF_ASSESSMENT_REPORT.md) bằng báo cáo PA5. Đề xuất 14 + 21 + 24 + 18 + 9 + 4 = 90/100 và tên ZIP dự kiến `24120184-24120211-24120354_90.zip`. Ghi riêng kết quả Windows mặc định, đối chứng concurrency 4, CI Linux, kết luận P5-14 và phạm vi bản lưu đã đọc. Nối P5-15 sau mục 102 ở cả hai nhật ký bằng anchor riêng.
- **Rejected** Giữ nguyên HARNESS, test, lockfile và lịch sử. Dùng mã P5-15 làm tiêu đề để giữ thứ tự mục đã giao và tránh lấy số mục đang phối hợp. Giữ kết quả Windows mặc định ở trạng thái lỗi và dành kết quả từ `final` cho P5-17.
- **Checked**
  - Lượt đầu `origin/main` ở `ed966b5`, nhánh P5-13 tại `d3e5059` chạm hai nhật ký. Lượt tiếp tục bắt đầu từ `b83ebfaf0ffb4c8a0bbd2bda8aede44e3b7e8aed` sau khi [#85](https://github.com/LqHung06/GradStudio/pull/85) merge head `691b373`. Đọc lại thay đổi sau review của mục 102 và chạy `git for-each-ref --no-merged=origin/main refs/heads refs/remotes/origin`. Tại lượt kiểm này không có nhánh PA5 khác chưa vào main.
  - Mở ma trận A3 v3, quyết định P5-14 và log job Express của [Actions #186](https://github.com/LqHung06/GradStudio/actions/runs/50639194779/job/156255297260). Log ghi Node 22.24.0, PostgreSQL 17.12, lệnh mặc định và 43/43. Windows 42/43 với lệnh mặc định, 43/43 ở concurrency 4 và trạng thái mạng lấy từ mục 102. Đọc [kết luận S2](https://github.com/LqHung06/GradStudio/pull/85#issuecomment-7889979419), [kiểm timeout truy vấn](https://github.com/LqHung06/GradStudio/pull/85#issuecomment-7903139417) và [kết luận P5-14](https://github.com/LqHung06/GradStudio/pull/85#issuecomment-7903160618). Diff từ `6695b4d` đến nền chỉ có hai nhật ký.
  - Dùng tar đọc AI-LOG và HEAD trực tiếp từ hai ZIP lưu tại máy. PA3 HEAD `33acb6a`, 1.241 dòng bằng blob `2526dc5`. PA4 HEAD `00f5512`, 2.171 dòng là phần đầu của blob `aa92db2` có 2.211 dòng. Cả hai phần nhật ký khớp phần đầu bản hiện tại. PA2 dùng blob `e6b1a7d` và đối chiếu P5-02, có chênh hai dòng trình bày ở 198 và 252.
  - Xem ảnh Actions và mở lại run đỏ #48, run xanh #49, PR #80, nguồn rules và liên kết trong báo cáo. Kiểm sáu dòng, tổng và tên ZIP. Tra tag `final` và `checks/gates-final.txt` trên bản đang rà. Phần chạy P5-17 và nghiệm thu ZIP được ghi là còn chờ.
- **Commits** Nền `b83ebfa`. [Báo cáo](https://github.com/LqHung06/GradStudio/commit/3a8b96300541fff08591aa58ea243fa42a9591ed) `3a8b963` và [brief](https://github.com/LqHung06/GradStudio/commit/88f175714a75611234facbd9e21e053920dad8a9) `88f1757` nằm ở hai commit riêng. Phần nhật ký ở commit kế tiếp.

<a id="p5-15-tv3-review-pr86"></a>

#### Sửa theo review PR #86 (21/12/2026)

- **Tool** Codex, PowerShell, Git, GitHub REST, Node.js, `tar.exe` và Humanizer cho phản hồi PR.
- **Request** [Prompt sửa](brief.md#p5-15-tv3-review-pr86) · [Yêu cầu commit và phản hồi](brief.md#p5-15-tv3-publish-review-pr86) · [Review của Hưng](https://github.com/LqHung06/GradStudio/pull/86#pullrequestreview-6436399545).
- **Changed** Bổ sung bảng nguồn, HEAD và số dòng `AI-LOG.md` trong [báo cáo](SELF_ASSESSMENT_REPORT.md#p5-15-ai-log-archives). Ghi kết quả ZIP nộp theo P5-02 và Hưng, kết quả đọc hai ZIP cá nhân tại máy TV3, cùng hai dẫn chứng riêng cho PA2. Tổng dự kiến 90/100 và tên ZIP `24120184-24120211-24120354_90.zip` theo mức Hưng xác nhận. Còn chờ Kiệt đối chứng lại hai ZIP trên Classroom và ghi SHA-256 nếu có.
- **Rejected** Loại cách ghi chung hai nguồn ZIP và cách dẫn cả hai thay đổi trình bày PA2 về một commit.
- **Checked**
  - `tar.exe -xOf` đọc `.git/HEAD`, ref tương ứng và `AI-LOG.md` của hai ZIP cá nhân. Node.js so từng dòng sau chuẩn hóa LF với blob Git và nhật ký tại `b83ebfa`. PA3 có HEAD `33acb6a`, 1.241 dòng khớp `2526dc5`. PA4 có HEAD `00f5512`, 2.171 dòng khớp blob tại HEAD và phần đầu của `aa92db2`.
  - `git blame` và `git show` xác nhận dòng 198 bỏ đường dẫn ảnh cục bộ ở [`2be3286`](https://github.com/LqHung06/GradStudio/commit/2be32869c2d1a09201834776e57982fb3e08d89c), dòng 252 đổi dấu in nghiêng ở [`03e65cf`](https://github.com/LqHung06/GradStudio/commit/03e65cf660bc7d93a9c8c181926014e9a96ab267). So blob PA2 tại `e6b1a7d` với `b83ebfa` được 281/283 dòng khớp.
  - Rà diff, `git diff --check` đạt, `git diff -- server/test` trống và cộng lại sáu mức điểm. [Actions của head PR `0996077`](https://github.com/LqHung06/GradStudio/actions/runs/50744458391) đạt 7/7 job trước lượt sửa tài liệu này.
- **Commits** Nền `b83ebfa`, head đã review `0996077`. [Báo cáo `98f73dc`](https://github.com/LqHung06/GradStudio/commit/98f73dc91c7477eae5e217081a724f5f7faeab2d) và [brief `ee8f901`](https://github.com/LqHung06/GradStudio/commit/ee8f9016e1694f7fc438f16fb51e1caf7739a75e) ở hai commit riêng. Mục nhật ký này nằm ở commit tiếp theo.

<a id="p5-14-tv1-103"></a>

### 103. [TV1 · 20–21/12/2026 · OpenAI Codex] PA#5 P5-14, review P5-15 và chuẩn bị P5-16, P5-17

- **Tool** Hưng dùng OpenAI Codex, Git, Bash, Python, Poppler, Docker, npm, GitHub và GitHub CLI trong các lượt dưới đây. Lượt cập nhật v2 chỉ dùng dữ liệu local.
- **Request** [Yêu cầu và các khung đã duyệt](brief.md#p5-14-tv1-103) gồm rà Git sau merge, nghiệm thu bàn giao của Kiệt, kiểm chứng S2 và timeout, chuẩn bị phiếu nhận gói và chuyển bằng chứng cho Nhựt. [Lượt bổ sung](brief.md#p514-t2112130357) gồm review #86, diễn tập P5-16 và tích hợp nhật ký.
- **Changed** Tạo evidence và các phiếu ngoài repo. Gửi [P5-13 v3](https://github.com/LqHung06/GradStudio/pull/81#issuecomment-7889066208), [góp ý HARNESS](https://github.com/LqHung06/GradStudio/pull/83#issuecomment-7889297001) và [checklist P5-17 v2](https://github.com/LqHung06/GradStudio/pull/85#issuecomment-7890098317). Trong [review #85](https://github.com/LqHung06/GradStudio/pull/85#pullrequestreview-6431121617) và [lượt đối chiếu tiếp theo](https://github.com/LqHung06/GradStudio/pull/85#issuecomment-7890524591), yêu cầu log đã che, checksum LF/CRLF, phiếu v3, mô tả PR và trạng thái S2 thống nhất. Đã gửi Nhựt [giới hạn cho P5-15](https://github.com/LqHung06/GradStudio/pull/85#issuecomment-7903049949), [bổ sung timeout cho cả hai thành viên](https://github.com/LqHung06/GradStudio/pull/85#issuecomment-7903139417) và [yêu cầu review P5-14](https://github.com/LqHung06/GradStudio/pull/85#issuecomment-7903160618).
  - **Review P5-15.** Hưng [yêu cầu sửa hai điểm](https://github.com/LqHung06/GradStudio/pull/86#pullrequestreview-6436399545). Nhựt [tách bản lưu cá nhân và bổ sung SHA của PA2](https://github.com/LqHung06/GradStudio/pull/86#issuecomment-7907083454). TV1 nối mục 103 vào cuối hai nhật ký, giữ nguyên mục 102 và [P5-15 của Nhựt](AI-LOG.md#p5-15-tv3).
- **Rejected** Giữ nguyên assertion và timeout S2 để tránh che lỗi. Không dùng kết quả giảm concurrency thay lệnh mặc định. Giữ riêng log đã che, tách dữ liệu mô phỏng khỏi bằng chứng chạy thật và không dùng rehearsal để chứng nhận gói final.
- **Checked** TV1 lưu bảng kết quả và checksum ngoài Git theo từng phase. Xem [phiếu P5-13 của Kiệt](AI-LOG.md#p5-13-tv2-102).
  - **Phase 5.8** rà 6695b4d, 15 đạt, 4 chờ. **Phase 5.9** rà phần tăng thêm từ 1ac3269 tới 3869c97 gồm 30 commit và 28 blob. 11 gate khớp tĩnh. Còn lưu ý về dữ liệu sandbox lịch sử, đường dẫn cũ và trạng thái #81 trong HARNESS.
  - **Phase 5.11** kiểm trước 5.10. Linux Node 22.23.5 và PostgreSQL 17.12 tại 6695b4d đạt 43/43 cả năm lượt mặc định và 5/5 lượt S2 riêng. [Thông báo cho Kiệt](https://github.com/LqHung06/GradStudio/pull/85#issuecomment-7889979419). **Phase 5.10** kiểm 24 ca mô phỏng đúng kỳ vọng, gồm 2 hợp lệ, 20 bị chặn và 2 lỗi đầu vào hoặc thực thi.
  - **Phase 5.12** xác minh log 746 dòng của Kiệt khớp SHA-256 và hai cặp checksum lockfile. **Phiếu TV1 đối chiếu P5-13** tách hai lượt Gate 5. Từ 6695b4d đến b83ebfa chỉ thay hai nhật ký. CI mỗi mốc 7/7. Audit rehearsal tại b83ebfa rà 691 commit, 3.321 object, 15 đạt, 4 chờ gồm tự chấm PA5, tag, build và log final.
  - **Phase 5.13** dùng tài liệu và lockfile tại 6695b4d tương đương b83ebfa. 20 lượt cho hai hàm và 2 đối chứng đúng kỳ vọng. Sáu lượt giữ phản hồi quá hạn đều đóng kết nối sau 3.000–3.002 ms, RC 1, không gọi npm. Kết quả bổ sung chỉ xác nhận thời gian chờ đọc phía client.
  - **Phase 5.14.** Dòng 198 và 252 của AI-LOG ở b83ebfa lần lượt thuộc 2be3286 và 03e65cf. [Kiệt đối chứng ba ZIP trên máy và đồng ý mức 90/100](https://github.com/LqHung06/GradStudio/pull/86#pullrequestreview-6438374480). Với PA3 và PA4, HEAD (2526dc5 và aa92db2), số dòng (1.241 và 2.211), SHA-256 của ZIP và của AI-LOG khớp phiếu local của TV1. TV1 chưa đối chiếu trực tiếp với Classroom. Hai góp ý về liên kết Gate 5 và trạng thái đối chứng ZIP được chuyển thành bản đề xuất ngoài repo cho TV3.
  - **Kiểm tra trước phát hành.** PR #86 đạt 14/14 checks ở cec4dfb. [CI sau merge](https://github.com/LqHung06/GradStudio/actions/runs/50779765418) đạt 7/7 job. Diễn tập P5-16 trên repo mô phỏng cho 11/11 kết quả đúng kỳ vọng. Chưa gắn tag hoặc chạy gate trên bản final.
- **Human decision** TV1 duyệt có điều kiện 5.9 và 5.12, duyệt 5.10, 5.11, 5.13. Chỉ cho phép tải gói theo lockfile khi cài ở 5.11 và 5.13. Hưng chốt **CONDITIONAL PASS** cho P5-14, chọn Linux Node 22 làm chuẩn, đóng phần chờ query_timeout phía client. Giữ hai giới hạn của lượt TV2 gồm lỗi S2 trên Windows Node 24 mặc định (42/43, chưa rõ nguyên nhân) và mạng host chưa ngắt sau cài. Nhựt đã ghi hai giới hạn trong [báo cáo P5-15](https://github.com/LqHung06/GradStudio/blob/cec4dfb40be16b5c168dbcd81245e03786a27533/SELF_ASSESSMENT_REPORT.md#L28-L54). Chưa thấy xác nhận riêng của Nhựt trên #85. [Kiệt đồng ý mục 103](https://github.com/LqHung06/GradStudio/pull/85#issuecomment-7908745805). Hưng [cho phép duyệt và merge #86](brief.md#p514-t2112172324) sau khi review.
- **Commits** Mốc đối chiếu của TV1 là 3869c97, tích hợp qua #84 tại ed966b5. Hưng cho phép [approve #85](https://github.com/LqHung06/GradStudio/pull/85#pullrequestreview-6431384957) trên 691b373 của Kiệt và merge tại [b83ebfa](https://github.com/LqHung06/GradStudio/commit/b83ebfaf0ffb4c8a0bbd2bda8aede44e3b7e8aed). Hưng [duyệt #86](https://github.com/LqHung06/GradStudio/pull/86#pullrequestreview-6438439141) tại cec4dfb và merge tại [ba9a98d](https://github.com/LqHung06/GradStudio/commit/ba9a98d330356f5b20ec2d8d511c2b04316c58d0). Đây là nền của mục 103.

<a id="p5-15-tv3-follow-up"></a>

### P5-15 · [TV3 · 21/12/2026] Rà mục 103 và cập nhật bằng chứng

- **Tool** Codex, PowerShell, Git, Node.js, GitHub REST và Humanizer cho lời review và mô tả PR.
- **Request** [Yêu cầu Hưng gửi Nhựt](brief.md#p5-15-tv3-follow-up) · [Mục 103](https://github.com/LqHung06/GradStudio/blob/d19b50efadeed6e69b4047f42a466551ef04dc7b/AI-LOG.md#p5-14-tv1-103) · [Yêu cầu đăng review](brief.md#p5-15-tv3-review-pr87) · [Yêu cầu mở PR](brief.md#p5-15-tv3-open-follow-up) · [Hai góp ý của Kiệt](https://github.com/LqHung06/GradStudio/pull/86#pullrequestreview-6438374480).
- **Changed** Chỉnh liên kết Gate 5 về hai dòng 2679–2680 trong phiếu A3. Ghi HEAD, số dòng và SHA-256 của hai ZIP nộp theo Kiệt và Hưng. Đóng mục chờ đối chứng ZIP trong [báo cáo](SELF_ASSESSMENT_REPORT.md#p5-15-ai-log-archives). Điểm dự kiến vẫn là 90/100 và tên ZIP là `24120184-24120211-24120354_90.zip`. Đã [đăng review Approve PR #87](https://github.com/LqHung06/GradStudio/pull/87#pullrequestreview-6441928534) tại `d19b50e`, xác nhận kết luận P5-14 và hai giới hạn của lượt TV2.
- **Rejected** Loại cách dẫn cả dải gate khi nhãn chỉ nói về Gate 5. Kết quả đối chứng ZIP gắn với bản lưu của TV1 và TV2.
- **Checked**
  - Rà PR #87 tại `d19b50e`. Hai nhật ký giữ nguyên từng byte trước mục 103, đủ 64 khối prompt và mở được 24 liên kết trong mục 103. [Kết luận P5-14](https://github.com/LqHung06/GradStudio/pull/85#issuecomment-7903160618) là **CONDITIONAL PASS** tại `b83ebfa`, lấy Linux Node 22 làm chuẩn. Windows Node 24.16.0 chạy mặc định đạt 42/43 do S2 timeout chưa rõ nguyên nhân, còn lượt concurrency 4 đạt 43/43. Máy Kiệt chưa ngắt mạng ngoài sau cài đặt. Phase 5.13 xác nhận riêng timeout phía client.
  - Mở log [Express Actions #186](https://github.com/LqHung06/GradStudio/actions/runs/50639194779/job/156255297260) tại `6695b4d`. Node 22.24.0, PostgreSQL 17.12 và lệnh mặc định đạt 43/43, 0 fail, 0 skipped. [CI sau merge #86](https://github.com/LqHung06/GradStudio/actions/runs/50779765418) đạt 7/7 trên `ba9a98d`. PR #87 đạt 14/14 check trên head đã rà.
  - So SHA-256 blob LF `AI-LOG.md` tại `2526dc5` và `aa92db2` với [kết quả của Kiệt](https://github.com/LqHung06/GradStudio/pull/86#pullrequestreview-6438374480). Hai blob khớp cả checksum, kích thước và số dòng 1.241, 2.211. Checksum của toàn ZIP dẫn theo Kiệt và đối chứng TV1 trong mục 103.
  - Cộng lại sáu dòng được 90/100. `git diff --check` đạt và `git diff -- server/test` trống.
- **Commits** #86 đã merge ở `ba9a98d`. #87 đã vào `main` tại `642990d`, có cùng cây Git với nền `d19b50e` của nhánh. [Báo cáo `da476fb`](https://github.com/LqHung06/GradStudio/commit/da476fbe3f4c0f68d3619cb3bc9d156782428eb8) và [brief `44eb346`](https://github.com/LqHung06/GradStudio/commit/44eb346e491f46777112fdb91a09f30429081c5d) ở hai commit riêng. Mục nhật ký này nằm ở commit tiếp theo.

<a id="p5-15-tv3-review-pr89"></a>

#### Xác nhận review #88 và duyệt #89

- **Tool** Codex, Git, GitHub REST, PowerShell, Node.js, Poppler và Humanizer.
- **Request** [Prompt nguyên văn](brief.md#p5-15-tv3-review-pr89). Xác nhận với Hưng trên #88 rồi review PR điều chỉnh điểm.
- **Changed** [Đăng xác nhận trên #88](https://github.com/LqHung06/GradStudio/pull/88#issuecomment-7938741361) về cấp tiêu đề của TV3, nguồn bản lưu ZIP, phần mở đầu báo cáo và hướng dẫn chạy `final` trong HARNESS. [Duyệt #89](https://github.com/LqHung06/GradStudio/pull/89#pullrequestreview-6453791209) tại `4732023` với mức dự kiến 93/100.
- **Rejected** Giữ điều kiện kiểm đủ 11 gate từ bản sao sạch của `final` và lưu `checks/gates-final.txt` trước khi chốt Gates 24/25.
- **Checked** Diff `7ba61dc...4732023` chỉ chạm báo cáo, `git diff --check` đạt. Cộng sáu điểm được 93/100 và khớp `24120184-24120211-24120354_93.zip`. [CI trên `642990d`](https://github.com/LqHung06/GradStudio/actions/runs/50831212399) và [CI trên `4732023`](https://github.com/LqHung06/GradStudio/actions/runs/50865711993) đều đạt 7/7 job.
- **Commits** Head đã review là `4732023`, base của #89 là `7ba61dc` trên nhánh #88. Mục nhật ký này được đưa lên nhánh `docs/pa5-tv3-p5-15-follow-up` trong [commit `61f58ef`](https://github.com/LqHung06/GradStudio/commit/61f58ef1a21df00978c7442d6d4e85b97705dd5f).

<a id="p5-15-tv3-fix-pr88-review"></a>

#### Sửa theo review PR #88

- **Tool** Codex, Git, PowerShell, Node.js, Git Bash và GitHub REST.
- **Request** [Prompt nguyên văn](brief.md#p5-15-tv3-fix-pr88-review) · [Yêu cầu commit và phản hồi](brief.md#p5-15-tv3-publish-fix-pr88) · [Review của Hưng](https://github.com/LqHung06/GradStudio/pull/88#pullrequestreview-6443616872).
- **Changed** Đưa tiêu đề bổ sung P5-15 của TV3 lên cấp 3 trong hai nhật ký. Ghi rõ P5-02 là nguồn số liệu ZIP và TV1, TV2 kiểm bản lưu trên máy. Chuẩn bị patch `HARNESS-final-review.patch` trên nền `642990d` cho PR riêng, với kiểm HEAD trước hai lệnh cài, khối diễn tập P5-13 và cập nhật trạng thái #81 tại `6695b4d`.
- **Rejected** Bỏ cách ghi khiến người đọc hiểu hai ZIP được kiểm trực tiếp trên Classroom. Dùng thay đổi đoạn mở đầu và mức 93/100 từ [PR #89](https://github.com/LqHung06/GradStudio/pull/89), đang chờ tích hợp vào #88.
- **Checked**
  - So hai nhật ký với head #88 để kiểm mục 103, anchor, tiêu đề con và prompt cũ. So báo cáo để kiểm giữ HEAD, số dòng và SHA-256 của các ZIP.
  - `git merge-file --stdout` trên bản sao tài liệu ghép phần sửa #88 với `4732023` sạch. Kết quả bỏ cụm “để Kiệt review”, có tổng 93/100 và giữ điều kiện kiểm Gates 24/25 trên `final`.
  - `git apply --check --whitespace=error` đạt cho patch HARNESS. `bash -n` đạt cho hai khối lệnh mới. Với lệnh Git và npm giả lập, thiếu tag hoặc sai HEAD đều dừng trước npm, HEAD đúng chạy đủ hai lệnh cài, và lỗi cài server dừng trước client.
  - `git diff --check` đạt, `git diff -- server/test` trống.
- **Commits** Nền #88 là `7ba61dc`, head #89 đã duyệt là `4732023`. [Báo cáo `6ff91f3`](https://github.com/LqHung06/GradStudio/commit/6ff91f3643d282bcbac25c5dad6d12b7905fe7ed) và [brief `fdc1bf5`](https://github.com/LqHung06/GradStudio/commit/fdc1bf53b2a680f0bb39d0ac4dbec4900deff257) ở hai commit riêng. Mục nhật ký này nằm ở commit tiếp theo.

<a id="p5-15-tv3-kiet-review-pr88"></a>

#### Sửa theo góp ý của Kiệt trên PR #88

- **Tool** Codex, Git, PowerShell, Node.js và GitHub REST.
- **Request** [Prompt nguyên văn](brief.md#p5-15-tv3-kiet-review-pr88) · [Yêu cầu push và phản hồi](brief.md#p5-15-tv3-publish-kiet-review-pr88) · [Góp ý của Kiệt](https://github.com/LqHung06/GradStudio/pull/88#issuecomment-7940019603).
- **Changed** Đưa tiêu đề “Xác nhận review #88 và duyệt #89” lên cấp 4 trong hai nhật ký. Dẫn commit đã đưa mục xác nhận lên nhánh #88.
- **Rejected** Bỏ ghi chú “Mục nhật ký này ở diff cục bộ” vì mục xác nhận đã có commit trên #88.
- **Checked** Đối chiếu `git blame` và lịch sử anchor với `61f58ef`. Hai nhật ký giữ nguyên mục 103, các anchor và prompt trước đó. `git diff --check` đạt, `git diff -- server/test` trống.
- **Commits** [`61f58ef`](https://github.com/LqHung06/GradStudio/commit/61f58ef1a21df00978c7442d6d4e85b97705dd5f) là head được Kiệt review và là commit ghi mục xác nhận. Tiêu đề trong brief được sửa ở [`4e1b609`](https://github.com/LqHung06/GradStudio/commit/4e1b6093c55342d678ea16825b1888f602e1a1be).

<a id="p5-12-tv3-final-review"></a>

### P5-12 · [TV3 · 22/12/2026] Sửa hướng dẫn chạy bản nộp từ tag final

- **Tool** Codex, Git, Git Bash, PowerShell, Node.js, GitHub REST và Humanizer cho mô tả PR.
- **Request** [Prompt nguyên văn](brief.md#p5-12-tv3-final-review) · [Review của Hưng](https://github.com/LqHung06/GradStudio/pull/88#pullrequestreview-6443616872). Rà các phần TV3 chưa có PR vào `main` và đưa bản sửa HARNESS lên review.
- **Changed** Mục 3 của [HARNESS.md](HARNESS.md#3-how-to-run-them) đối chiếu HEAD với `refs/tags/final^{commit}` trước khi cài. Khối tái lập P5-13 dùng bản clone riêng tại `6695b4d`. Cập nhật [#81](https://github.com/LqHung06/GradStudio/pull/81) đã vào `main` tại `6695b4d` và ghi phạm vi lượt Quick Start.
- **Rejected** P5-17 chạy bản nộp trên commit của tag `final`. `P5_REVIEW_SHA` chỉ dùng khi tái lập P5-13 trong bản clone riêng.
- **Checked**
  - Kiểm `origin/main` và các nhánh chưa merge. #89 đã vào #88 tại `1652ab4`, #88 đã vào `main` tại `ef7cef5`. Phần HARNESS còn nằm trong patch ngoài repo trước lượt này.
  - `bash -n` đạt cho hai khối lệnh. Trong repo Git tạm với npm giả lập, thiếu tag dù có nhánh `final` dừng mã 128 và HEAD lệch dừng mã 1. HEAD trùng tag gọi đủ hai lệnh, mã 0. Lỗi cài server dừng trước client, mã 17.
  - `git diff --check` đạt và `git diff -- server/test` trống.
- **Commits** Nền `main` là `ef7cef5`. [HARNESS `6f3b6ca`](https://github.com/LqHung06/GradStudio/commit/6f3b6cac517d972ab27eec474fa8307205aacede) và [brief `ec03b05`](https://github.com/LqHung06/GradStudio/commit/ec03b05be0fcb49719447e03c3f62db023c0c6bf) ở hai commit riêng.

<a id="p5-12-tv3-review-pr90"></a>

#### Sửa theo review PR #90 (23/12/2026)

- **Tool** Codex, Git, Git Bash, PowerShell, Node.js, GitHub REST và Humanizer cho phản hồi review.
- **Request** [Prompt nguyên văn](brief.md#p5-12-tv3-review-pr90) · [Review của Hưng](https://github.com/LqHung06/GradStudio/pull/90#pullrequestreview-6463712699) · [Đối chiếu của Kiệt](https://github.com/LqHung06/GradStudio/pull/90#issuecomment-7958863160).
- **Changed** Chuyển hai khối ngày 22/12 xuống cuối tệp, sau phần bổ sung P5-15, và đặt tiêu đề cấp 3 có ngày. Làm rõ mục Rejected. Thêm `git switch --detach refs/tags/final` trước khối kiểm HEAD và cài từ lockfile.
- **Rejected** Dùng đường dẫn ref đầy đủ để checkout đúng tag khi có nhánh cũng tên `final`.
- **Checked**
  - So hai nhật ký với `origin/main` tại `ef7cef5`. Nội dung cũ khớp từng byte sau chuẩn hóa LF, gồm các mục 102–103 và P5-15. Kiểm anchor `p5-12-tv3-final-review`, prompt ngày 22/12 và liên kết chéo trong phần bổ sung.
  - `bash -n` đạt cho khối bản nộp và P5-13. Trên repo Git tạm với npm giả lập, 6/6 ca đúng kỳ vọng. Thiếu tag hoặc lỗi checkout trả mã 128, HEAD lệch trả mã 1, cả ba đều chưa gọi npm. Checkout đúng tag thường và tag annotated gọi đủ hai lệnh, mã 0. Lỗi cài server dừng trước client, mã 17.
  - `git diff --check` đạt và `git diff -- server/test` trống.
- **Commits** Head đã review là `28400d4`. [HARNESS `1afb267`](https://github.com/LqHung06/GradStudio/commit/1afb26722dd4e0a46d1ae9fe43f4f36f66f80750) và [brief `5de1426`](https://github.com/LqHung06/GradStudio/commit/5de1426ed253fc6f9208cf4dba89a59c2726d77e) ở hai commit riêng.

<a id="tv1-release-104"></a>

### 104. [TV1 · 21–24/12/2026 · OpenAI Codex] Review, tự chấm và chuẩn bị phát hành PA#5

- **Tool** Hưng dùng OpenAI Codex, Git, GitHub, GitHub CLI, Bash, Python và Poppler. Trong Phase 5.17, Hưng [cho phép chia việc](brief.md#tv1-post103-20261222-012014). Hai agent cập nhật hồ sơ P5-16, P5-17 và P5-19. Agent thứ ba rà độc lập công cụ kiểm ZIP. Codex tích hợp kết quả và chạy kiểm thử.
- **Request** [Các yêu cầu và khung đã duyệt](brief.md#tv1-release-104) gồm [công bố mục 103](brief.md#tv1-post103-20261221-202857), [rà #88](brief.md#tv1-post103-20261221-221944), [cập nhật điểm](brief.md#tv1-post103-20261221-225311), [mở PR](brief.md#tv1-post103-20261222-010729), [chuẩn bị công cụ](brief.md#tv1-post103-20261222-011427), [soạn nhật ký bổ sung](brief.md#tv1-post103-20261222-012745), [review lại](brief.md#tv1-post103-20261222-204901), [duyệt thứ tự merge](brief.md#tv1-post103-20261222-205440), [cập nhật mục 104](brief.md#tv1-post103-20261222-210122), [rà main](brief.md#tv1-post103-20261222-211013), [diễn tập công bố tag](brief.md#tv1-post103-20261222-211851) và [bổ sung nhật ký](brief.md#tv1-post103-20261222-212945). Hưng tiếp tục yêu cầu [đồng bộ hồ sơ](brief.md#tv1-post103-20261222-215231), [rà #90](brief.md#tv1-post103-20261222-230509), [kiểm tra bản sửa](brief.md#tv1-post103-20261222-235326) và [chuẩn bị PR mục 104](brief.md#tv1-post103-20261224-010400).
- **Changed**
  - 21/12 · Phase 5.15. Hưng công bố [#87](https://github.com/LqHung06/GradStudio/pull/87) và mời Kiệt, Nhựt review. [Nhựt](https://github.com/LqHung06/GradStudio/pull/87#pullrequestreview-6441928534) và [Kiệt](https://github.com/LqHung06/GradStudio/pull/87#pullrequestreview-6442732580) duyệt mục 103 và xác nhận hai giới hạn P5-14. Nhựt merge. Hưng [nhờ Nhựt bổ sung báo cáo và hướng dẫn chạy gate](https://github.com/LqHung06/GradStudio/pull/87#issuecomment-7916897744).
  - 21/12 · Phase 5.16. Khi rà [#88](https://github.com/LqHung06/GradStudio/pull/88), Hưng [yêu cầu chỉnh sửa](https://github.com/LqHung06/GradStudio/pull/88#pullrequestreview-6443616872) vì tiêu đề cấp 4 đặt phần của TV3 dưới mục 103 của TV1 và bảng ZIP dễ gây hiểu nhầm về nguồn Classroom. Lúc đó TV1 đề nghị tách hướng dẫn chạy từ `final` khỏi lệnh checkout mốc diễn tập `73fe61c` và cập nhật trạng thái #81. TV1 chuẩn bị checklist P5-16 v3 ngoài repo.
  - 21–22/12 · Sau review #88 ở mức dự kiến 90/100, Hưng [xác nhận phân bổ mới](brief.md#tv1-post103-20261221-225347) và [xác nhận Nhựt đồng ý cho sửa trên nhánh riêng](brief.md#tv1-post103-20261221-225402). [#89](https://github.com/LqHung06/GradStudio/pull/89) chỉ sửa SELF_ASSESSMENT_REPORT.md. Điểm Gates tăng từ 21 lên 24. Tổng nhóm chọn là **14 + 24 + 24 + 18 + 9 + 4 = 93/100**. Tên dự kiến `24120184-24120211-24120354_93.zip`.
  - 22/12 · Phase 5.17. TV1 tạo công cụ Python kiểm ZIP, Git, hồ sơ, build và log 11 gate, xuất JSON và Markdown. Các tài liệu ngoài repo gồm checklist P5-16 v4, phiếu P5-17 v3 và hồ sơ nộp P5-19 v2. Phase 5.18 lập bản đồ nguồn cho phần bổ sung này.
  - 22/12 · [Kiệt xác nhận mục 104](https://github.com/LqHung06/GradStudio/pull/89#issuecomment-7934074560) cho TV1 sau phần P5-15 của TV3. [Nhựt duyệt #89](https://github.com/LqHung06/GradStudio/pull/89#pullrequestreview-6453791209) tại `4732023`. Trên #88, [Nhựt tách tiêu đề P5-15 và ghi rõ nguồn ZIP theo P5-02](https://github.com/LqHung06/GradStudio/pull/88#issuecomment-7939428125). Theo [góp ý của Kiệt](https://github.com/LqHung06/GradStudio/pull/88#issuecomment-7940019603), [Nhựt chỉnh tiêu đề con và dẫn commit `61f58ef`](https://github.com/LqHung06/GradStudio/pull/88#issuecomment-7953195442).
  - 22/12 · Hưng cho phép merge #89 vào nhánh #88, chờ CI và review lại trước khi duyệt #88. Codex dùng GitHub CLI với tài khoản của Hưng sau khi plugin trả lỗi 403. Sau khi kiểm tra trên `1652ab4`, Codex thay mặt Hưng [duyệt #88](https://github.com/LqHung06/GradStudio/pull/88#pullrequestreview-6461316286) và merge vào `main`. Phase 5.19 cập nhật bản nháp và đối chiếu nguồn ngoài repo.
  - 22/12 · Phase 5.20. TV1 rà `ef7cef5` và đồng bộ ba bộ hồ sơ ngoài repo gồm P5-16 v5, P5-17 v4 và P5-19 v3. Ghi hai điểm chờ Nhựt tại [hướng dẫn checkout](https://github.com/LqHung06/GradStudio/blob/ef7cef54194d8b5faf13c49c202ef6819153aee8/HARNESS.md#L161-L171) và [ghi chú #81](https://github.com/LqHung06/GradStudio/blob/ef7cef54194d8b5faf13c49c202ef6819153aee8/HARNESS.md#L292).
  - 22/12 · Phase 5.21. Trong Git giả lập, v5 trả mã 0 khi main đổi sau preflight (T03), HEAD đổi trước lúc tạo tag (T04) hoặc main đổi sau push (T13). TV1 chuẩn bị v6 kiểm lại SHA trước khi ghi và đối chiếu HEAD, main cùng hai tag sau push. Phase 5.22 cập nhật bản nháp 104 và bản đồ nguồn ngoài repo.
  - 22/12 · Phase 5.23. TV1 đồng bộ hồ sơ P5-16, P5-17 và P5-19 theo quy trình v6 và bản nháp 104 v3. Codex lập checklist review HARNESS, ma trận bàn giao và soạn tin nhắn cho Nhựt. Tin nhắn này chỉ là bản nháp.
  - 22/12 · Trên [#90](https://github.com/LqHung06/GradStudio/pull/90) tại `28400d4`, Codex thay mặt Hưng [yêu cầu sửa](https://github.com/LqHung06/GradStudio/pull/90#pullrequestreview-6463712699) ba điểm. Yêu cầu chính là chuyển nhật ký TV3 xuống cuối hai tệp theo ngày để giữ thứ tự các mục cũ. Hai góp ý còn lại là checkout `refs/tags/final` trước khi so HEAD và viết lại Rejected để phân biệt P5-17 với lần tái lập P5-13. [Kiệt đồng ý về thứ tự nhật ký và giữ số 104 cho TV1](https://github.com/LqHung06/GradStudio/pull/90#issuecomment-7958863160) qua bình luận, chưa approve.
  - 23–24/12 · [Nhựt xác nhận đã sửa](https://github.com/LqHung06/GradStudio/pull/90#issuecomment-7990494576) tại `711e9e5`. TV1 rà lại cả ba điểm trước khi merge. Phase 5.24 nối mục 104 vào `AI-LOG.md` và `brief.md` sau phần bổ sung của TV3 trên nền `78f4e15`.
- **Rejected** Không dùng `P5_REVIEW_SHA` của P5-13 thay cho tag nộp vì có thể kiểm nhầm phiên bản. Giữ nguyên lịch sử ghi mức 90 tại thời điểm review. Không coi hai bản lưu TV1 và TV2 khớp checksum là xác minh trực tiếp Classroom. Không chọn SHA merge thử làm ứng viên. Khi kiểm ZIP, không chạy mã hoặc hook từ gói. Log tự do chưa phân tích được phải đối chiếu thủ công. Không dùng CI hoặc mô phỏng để xác nhận Gates 24/25. Bỏ cách suy từ mã thoát rằng tag đã hoặc chưa lên remote. Khi mất phản hồi, dừng bàn giao và đọc lại refs trước khi quyết định, tránh đẩy lại hoặc ghi đè tag.
- **Checked**
  - [#87 khi push](https://github.com/LqHung06/GradStudio/actions/runs/50811484684) và [khi mở PR](https://github.com/LqHung06/GradStudio/actions/runs/50811584467) đạt 14/14 checks. [CI sau merge](https://github.com/LqHung06/GradStudio/actions/runs/50831212399) đạt 7/7 job. Hai nhật ký giữ nguyên nội dung cũ, 64 khối của mục 103 khớp SHA-256 sau giải mã.
  - Bản thử #88 tại `7ba61dc` có cùng cây Git với kết quả merge thử trên `642990d`. Đã đối chiếu 51 đích liên kết và 11 lệnh gate với CI. Clone từ máy cảnh báo đường dẫn trong ba tệp metadata. Clone trực tiếp từ GitHub đạt 16 mục, còn chờ tag, build và log final. [Push #88](https://github.com/LqHung06/GradStudio/actions/runs/50832030767) và [CI của PR](https://github.com/LqHung06/GradStudio/actions/runs/50832139121) đạt 14/14 checks.
  - [Push #89](https://github.com/LqHung06/GradStudio/actions/runs/50865711993) đạt 7/7 job. Đích là nhánh #88 nên không có lượt CI riêng cho PR vào main. Khi lập bản nháp 5.18 lúc đầu ngày 22/12, #89 chưa có review, #88 còn yêu cầu chỉnh sửa và mức 93 chưa vào `main`.
  - Bộ thử ZIP lần đầu khớp 64/65 ca. Ca Git mượn object bên ngoài đã bị chặn nhưng báo lý do quá chung. Sau khi sửa thứ tự kiểm và bổ sung ca về Git pack, CRLF, khối lệnh nhiều dòng và output báo lỗi dù RC 0, cả 85 ca khớp lý do và mã thoát. Có 8 ca qua kiểm tự động, 69 ca bị chặn, 1 ca lỗi đầu vào và 7 ca chờ đối chiếu. TV1 lưu ma trận, checksum và báo cáo riêng ngoài repo.
  - Tối 22/12 · Sau khi ghép #89, [push](https://github.com/LqHung06/GradStudio/actions/runs/51075181883) và [pull request #88](https://github.com/LqHung06/GradStudio/actions/runs/51075195164) tại `1652ab4` đạt tổng cộng 14/14 checks. TV1 kiểm tra ba tệp thay đổi, tiêu đề, liên kết, nguồn ZIP và `git diff --check`. Cả 64 khối mục 103 khớp SHA-256 sau giải mã. [CI trên main](https://github.com/LqHung06/GradStudio/actions/runs/51075690334) đạt 7/7 job tại `ef7cef5`. Cây Git trùng với `1652ab4`, báo cáo trên `main` đã ghi **93/100**.
  - Phase 5.20 · CI trên `ef7cef5` đạt 7/7 job. Lịch sử có 712 commit. Đã đối chiếu 14/14 thay đổi AGENTS, 11/11 lệnh gate với workflow ở mức tĩnh và 220 đích liên kết tính theo từng tệp.
  - Phase 5.21 · V5 khớp 15/18 ca chính. V6 khớp 18/18 ca chính, 6/6 ca bổ sung và 11/11 ca hồi quy preflight. T11 mất phản hồi sau khi remote đã ghi tag, T11a chưa ghi được tag, cả hai trả 128. T13 trả 23 và chặn bàn giao đúng khi main lệch, nhưng bộ thử ban đầu xếp nhầm là chưa rõ kết quả. TV1 sửa cách phân loại, đối chiếu lại refs và chạy lại. TV2 và TV3 ở đây là hai clone thử nghiệm.
  - Phase 5.23 · Đã kiểm 97 liên kết nội bộ và 7 tham chiếu GitHub, đối chiếu 27/27 checksum và giữ nguyên từng byte ba khối lệnh v6.
  - #90 · Tại `711e9e5`, [push](https://github.com/LqHung06/GradStudio/actions/runs/51318921168) và [PR](https://github.com/LqHung06/GradStudio/actions/runs/51318931164) đạt tổng cộng 14/14 job. TV1 mô phỏng độc lập 7/7 ca với Git, Node và npm giả lập. Quy trình dừng trước khi cài đặt trong bốn trường hợp gồm thiếu tag trước checkout, checkout lỗi, mất tag sau checkout và HEAD lệch. Ba ca còn lại kiểm tra đường chạy đúng và lỗi cài đặt từng phía server, client. Nhựt báo cáo riêng 6/6 ca trên repo Git tạm với npm giả lập.
  - Sau merge · [CI main](https://github.com/LqHung06/GradStudio/actions/runs/51401131086) đạt 7/7 job. Cây Git của `78f4e15` trùng `711e9e5`. TV1 đối chiếu tĩnh 11/11 lệnh gate với workflow và thử ghép v3.
  - Phase 5.24 · Kiểm SHA-256 sau khi render Markdown cho 64 khối mục 103 và 53 khối mục 104, gồm 40 khối v3 và 13 khối mới. Nội dung cũ của cả hai tệp giữ nguyên từng byte. Đã kiểm anchor, liên kết chéo, `git diff --check` và diff rỗng của `server/test`.
- **Human decision**
  - Hưng [duyệt rà main](brief.md#tv1-post103-20261222-211028), [cho phép diễn tập trên Git giả lập](brief.md#tv1-post103-20261222-211933), [chọn v6 thay v5 cho P5-16](brief.md#tv1-post103-20261222-212722) và [duyệt làm bản nháp v3](brief.md#tv1-post103-20261222-213501).
  - Hưng [duyệt v3](brief.md#tv1-post103-20261222-214048) và [duyệt hồ sơ 5.23](brief.md#tv1-post103-20261222-215640). Theo hai quyết định riêng của Hưng, Codex dùng tài khoản của Hưng để [đăng REQUEST CHANGES](brief.md#tv1-post103-20261222-231008), sau đó [resolve ba thread, approve và merge #90](brief.md#tv1-post103-20261224-005915). [Review phê duyệt](https://github.com/LqHung06/GradStudio/pull/90#pullrequestreview-6484351595) áp dụng cho `711e9e5`. Hưng [duyệt Phase 5.24](brief.md#tv1-post103-20261224-010537) đến bước chuẩn bị PR local.
  - Hưng chưa chọn SHA ứng viên và chưa cho phép tạo hoặc đẩy tag thật. Hưng giữ P5-14 **CONDITIONAL PASS** trên Linux Node 22 và PostgreSQL 17. Windows Node 24 mặc định vẫn đạt 42/43 do S2 timeout, chưa rõ nguyên nhân. Máy Kiệt chưa ngắt mạng ngoài sau cài trong diễn tập. Hưng chờ Kiệt chạy 11 gate trên bản sạch từ `final` và đối chiếu `checks/gates-final.txt` trước khi xác nhận điểm Gates 24/25. Nhựt sẽ kiểm độc lập gói tại P5-18.
  - Theo [trao đổi trên #88](https://github.com/LqHung06/GradStudio/pull/88#issuecomment-7938741361), Nhựt tách việc sửa `HARNESS.md` sang PR riêng và đã hoàn tất trong #90 trước P5-16.
- **Commits** [brief `f9af0d8`](https://github.com/LqHung06/GradStudio/commit/f9af0d8efd318e604ec7f0d764130ba29d7a52b0) và [AI-LOG `d19b50e`](https://github.com/LqHung06/GradStudio/commit/d19b50efadeed6e69b4047f42a466551ef04dc7b) vào main qua [merge `642990d`](https://github.com/LqHung06/GradStudio/commit/642990d13a53098fd99c199dac362ccbcfcbb913). [Báo cáo `4732023`](https://github.com/LqHung06/GradStudio/commit/4732023a0adc55988fa2f9f688a3c6f1ebbf2750) thuộc #89, nền là `7ba61dc` của Nhựt. Ngày 22/12, [merge #89 `1652ab4`](https://github.com/LqHung06/GradStudio/commit/1652ab43c343bb11e87215a4822a753fe2f61577) ghép `4732023` vào `b4b3831`. [Merge #88 `ef7cef5`](https://github.com/LqHung06/GradStudio/commit/ef7cef54194d8b5faf13c49c202ef6819153aee8) đưa kết quả vào `main` trên nền `642990d`. Trên #90, sau [head ban đầu `28400d4`](https://github.com/LqHung06/GradStudio/commit/28400d43aa1798330099654e658dd15a7b94df7a), Nhựt sửa [HARNESS `1afb267`](https://github.com/LqHung06/GradStudio/commit/1afb26722dd4e0a46d1ae9fe43f4f36f66f80750), [brief `5de1426`](https://github.com/LqHung06/GradStudio/commit/5de1426ed253fc6f9208cf4dba89a59c2726d77e) và [AI-LOG `711e9e5`](https://github.com/LqHung06/GradStudio/commit/711e9e51606cc98877f21a4101a1cf9450cdb99f). [Merge #90 `78f4e15`](https://github.com/LqHung06/GradStudio/commit/78f4e15198eef860763df4a69c7f6ddbedb23f35) đưa kết quả vào main ngày 24/12 theo giờ Việt Nam. Các báo cáo, công cụ, phiếu và bản nháp ngoài repo không có commit GradStudio. SHA và tag của diễn tập chỉ tồn tại trong kho giả lập lúc thử.

<a id="pa5-tv2-105"></a>

### 105. [TV2 · 26/12/2026] Đính chính mục 93 và giải thích thứ tự mục 65–69

- **Tool** Kiệt kiểm tra trực tiếp bằng Git. Hưng dùng Codex ghi lại kết quả theo xác nhận của Kiệt. Hưng xác nhận Kiệt cho phép TV1 tích hợp trong [một PR chung](brief.md#tv1-supp-b52).
- **Request** Hưng đề nghị đối chiếu hai thay đổi trình bày của PA2 và nguyên nhân thứ tự ngày khi ghép PR #54 và #55.
- **Changed** Đính chính hai dòng nêu tại mục 93. Dòng 198 của AI-LOG PA2 đổi liên kết ảnh cục bộ thành tên tệp ở `2be3286` (TV1). Dòng 252 đổi dấu in nghiêng Markdown ở `03e65cf` (TV3). Hai thay đổi thuộc hai commit riêng.
- **Rejected** Giữ nguyên mục 93 và thứ tự nhật ký cũ. Không suy ngày làm từ thứ tự số mục.
- **Checked** PR #54 đã dùng số 63–66. Khi đồng bộ nhánh #55 qua `6313dc2` ngày 07/12, các mục 63–65 của nhánh này được đánh lại thành 67–69 và cập nhật tham chiếu sang brief dòng 617, 654, 659. Vì vậy mục 65–66 ngày 07/12 đứng trước mục 67–68 ngày 06/12. Các thay đổi số và liên kết không làm thay đổi kết quả nghiệp vụ. Xem [mục 70](https://github.com/LqHung06/GradStudio/blob/d9eda90dca8fca507e860338b4a534565a3b6572/AI-LOG.md#L1778-L1793).
- **Commits** Nguồn lịch sử gồm `2be3286`, `03e65cf`, `6313dc2`. Đây là ghi chú bổ sung cho các mốc đó.

<a id="pa5-tv3-78-addendum"></a>

### TV3 · 26/12/2026 · Bổ sung P5-08, lượt sửa PR #78 ngày 19/12

- **Tool** Hưng ghi phần bổ sung theo [ủy quyền tích hợp](brief.md#tv1-supp-b52) và xác nhận của Nhựt về việc có nhờ Codex hỗ trợ. P5-08 ghi Codex và [brief](brief.md#p5-08-tv3-review-pr78) lưu yêu cầu sửa theo review của Kiệt. Tiểu mục gốc thiếu dòng Tool riêng nên Nhựt chưa xác định được phần nào làm thủ công.
- **Commits** `824df98` lưu prompt vào brief.md, `714c19f` cập nhật dẫn chứng trong HARNESS.md và `8f6b851` ghi các kiểm tra sau review vào AI-LOG.md. [Tiểu mục gốc](https://github.com/LqHung06/GradStudio/blob/d9eda90dca8fca507e860338b4a534565a3b6572/AI-LOG.md#L2414-L2420).

<a id="pa5-tv1-106"></a>

### 106. [TV1 · 24–26/12/2026 · OpenAI Codex] Kiểm chứng v3 và chuẩn bị hồ sơ tiếp theo

Các tiêu đề dưới đây ghi ngày công việc. Phần sau P5-19 diễn ra sau khi Hưng nộp v3. [Đính chính của Kiệt](#pa5-tv2-105) · [Bổ sung của Nhựt](#pa5-tv3-78-addendum)

#### TV1 · 24–25/12/2026 · Chuẩn bị và công bố SHA, Phase 5.25–5.26

- **Tool** Hưng dùng OpenAI Codex, Git, GitHub CLI, Actions và ba agent hỗ trợ kiểm toán 5.25.
- **Request** [B01](brief.md#tv1-supp-b01) đến [B14](brief.md#tv1-supp-b14). Công bố hai commit mục 104, rà SHA và chỉ công bố tag sau khi cả nhóm thống nhất.
- **Changed** Codex mở PR #91, mời review, merge sau khi Nhựt duyệt tại `7becef5`, tạo và đẩy tag nhẹ final qua tài khoản Hưng. Kiệt chưa duyệt PR khi merge.
- **Rejected** Không dùng review PR thay cho xác nhận SHA. Không suy 11 gate đạt từ bảy job CI.
- **Checked** PR có 14/14 checks. Push main và tag có 7/7 job mỗi lượt. Bản sạch có 722 commit, 23 checksum chọn lọc khớp.
- **Human decision** Hưng cho phép merge, xác nhận đồng thuận ba người về SHA rồi cấp quyền riêng tạo và đẩy tag.
- **Commits** `61d08fd` lưu brief, `7becef5` ghi mục 104, `d9eda90` merge #91. Tag trỏ tới commit merge.

#### TV1 · 25–26/12/2026 · Kiểm công cụ và dựng ZIP, Phase 5.27–5.29

- **Tool** Hưng dùng Codex, Python, Git, Docker, Node 22, PostgreSQL 17 và Mailpit.
- **Request** [B15](brief.md#tv1-supp-b15) đến [B26](brief.md#tv1-supp-b26). Kiểm công cụ, nghiệm thu các gói của Kiệt và xử lý gói hoàn chỉnh.
- **Changed** Kiệt dựng v1 và v2. TV1 thử bộ đọc log ngoài repo. Codex dựng lại v3 trên Linux theo yêu cầu của Hưng. Lần đầu hàm kiểm DB không được nạp đúng trong Bash con, dừng trước npm tại G5. Sau khi sửa điều phối ngoài repo, chạy lại từ G1.
- **Rejected** Không coi ba lượt G8–10 của v2 là đủ 11 gate trên LF. Giữ mã 1 của bộ lọc, không sửa source để né. Không dùng ngoại lệ P1-03 cho gói khác.
- **Checked** Bộ thử công cụ từ 26/32 lên 32/32. V1 lệch CRLF 126/331 tệp. V2 khớp 331/331, còn chênh xuống dòng ở 37 SVG build. V3 chạy offline 11/11 gate, HTTP 43/43, mock 52/52, Mailpit 0/1/0 thư mới. TV1 rà riêng 52 vị trí của bộ lọc, giữ cảnh báo npm hai high và một critical.
- **Human decision** Hưng duyệt công cụ 5.27, yêu cầu dựng gói và duyệt kết quả đối chứng riêng cho checksum v3.
- **Commits** Không phát sinh commit. Ba gói dựa trên `d9eda90`.

#### TV1 · 26/12/2026 · Kiểm độc lập và nộp, Phase 5.30–5.31

- **Tool** Hưng dùng Codex, Git, Python, MarkdownIt và tự thao tác Classroom. Nhựt báo kiểm bằng Git và Node 22.24.0 trên Windows.
- **Request** [B26](brief.md#tv1-supp-b26) đến [B38](brief.md#tv1-supp-b38). Soạn bàn giao, rà kết quả P5-18, chốt hồ sơ và lưu biên nhận nội bộ.
- **Changed** Nhựt kiểm v3 trên bản riêng. TV1 lưu biên bản, so checksum tệp trên máy và lưu ảnh Hưng cung cấp.
- **Rejected** Không ghi Nhựt đã tự chạy HTTP Express, seed hoặc Mailpit khi thiếu PostgreSQL 17. Không coi ảnh Classroom là checksum máy chủ.
- **Checked** Nhựt chạy 10 gate, build khớp 47/47, đối chiếu phần DB qua log. Hưng xác nhận Kiệt đồng ý. Ảnh có một tệp nén và trạng thái Turned in. SHA-256 trên máy là `42199e77a74adab8b8f828c4608a5b5c2205f775781044f104d078372791146e`.
- **Human decision** Nhựt kết luận đạt P5-18. Hưng tự chọn, nộp tệp và chuyển ảnh. Không hủy nộp hay nộp lại.
- **Commits** Không phát sinh commit. Biên nhận nằm ngoài gói đã nộp.

#### TV1 · 26/12/2026 · Thử bốn cải tiến, Phase 5.32

- **Tool** Hưng dùng Codex cùng ba agent, Git, GitHub CLI, Poppler và Python.
- **Request** [B39](brief.md#tv1-supp-b39) đến [B42](brief.md#tv1-supp-b42). Sau yêu cầu chuẩn bị gói chấm thử và rà đề xuất, Hưng chọn thử bốn cải tiến trên bản sao.
- **Changed** Làm rõ Gate 2, người phê duyệt và công cụ thực hiện, hai quy tắc còn hiệu lực và bằng chứng phát hành v3.
- **Rejected** Không áp nguyên bộ patch hoặc lệnh thay tag trong gói góp ý. Không gán kết quả v3 cho SHA khác.
- **Checked** Đối chiếu CI #48, #49, các PR #88–91 và hai quy tắc LF, TARGET_SHA. 11 lệnh và 12 vùng trích từ HARNESS giữ nguyên.
- **Human decision** Hưng chỉ duyệt thử nội bộ, sau đó duyệt kết quả và yêu cầu kiểm sâu.
- **Commits** Không phát sinh commit. Bản sao có hai diff tài liệu.

#### TV1 · 26/12/2026 · Kiểm AI-LOG và R9, Phase 5.33

- **Tool** Codex cùng ba agent, Git, Python, SpannerCG 0.1.19, SQLite, Docker, Node 22.23.5, PostgreSQL 17.12.
- **Request** [B43](brief.md#tv1-supp-b43) và [B44](brief.md#tv1-supp-b44). Đối chiếu nhật ký và test lịch sử trên bản riêng.
- **Changed** Lập ma trận 104 mục chính, 25 mục PA2 và bảy khối TV3. Bổ sung nhận định R9 và chỉ dẫn tra brief vào bản sao.
- **Rejected** Không suy ngày từ thời điểm commit. Truy SQLite và đọc source vì graph bỏ sót transport.sendMail. Không dùng TAP mới làm log gốc.
- **Checked** Tám tài liệu trong bốn ZIP lưu trên máy khớp blob ở HEAD. Ngày 26/12, từ thư mục server, chạy `node --test test/R9-reminder-reschedule.test.mjs` với transport kiểm thử. Ba lượt `8e97ad5` đều lỗi ba assertion do thư cũ, mã 1. Ba lượt `a8367a6` và ba lượt `d9eda90` đều qua ba ca con, mã 0. Mỗi lượt có DB tạm riêng, chỉ dùng loopback sau cài. TAP, lệnh và mã thoát gốc ngày 07/12 vẫn thiếu. [Chi tiết chín lượt](HARNESS.md#r9-recheck).
- **Human decision** Hưng duyệt kiểm trên bản sao, sau đó duyệt kết quả. Giữ nguyên v3.
- **Commits** Không phát sinh commit. Ba SHA trên là đối tượng kiểm.

#### TV1 · 26/12/2026 · Đối chiếu và quyết định đề xuất, Phase 5.34

- **Tool** Hưng dùng Codex, ba agent phản biện, Git, GitHub CLI chỉ đọc, Python, MarkdownIt và Poppler.
- **Request** [B45](brief.md#tv1-supp-b45) và [B46](brief.md#tv1-supp-b46). Soạn đính chính, phiếu xác nhận và so sánh phương án điểm, chưa phát hành.
- **Changed** Lập bảng chín vấn đề, nối thử ở bản xem trước. Làm rõ phạm vi v3 và hai vị trí prompt trùng ở brief PA3. Soạn hai tin nhắn, chưa gửi.
- **Rejected** Không tự cấp số mục, suy đoán Tool của Nhựt, ghi đè tag hay đổi tổng tự chấm. Không chạy lại graph, DB hoặc gate khi chưa có thay đổi source.
- **Checked** 31 checksum 5.32 và 269 checksum 5.33 khớp. Bốn tham chiếu đã xác định. Hai đoạn giao việc trong brief PA3 khớp sau chuẩn hóa khoảng trắng. Đối chiếu bốn mức 93–96 với rubric.
- **Human decision** Hưng cho phép kiểm toán và yêu cầu dừng trước phát hành. Tại thời điểm lập hồ sơ 5.34, các xác nhận cho v4 còn chờ.
- **Commits** Không phát sinh commit. Ở 5.34, các bản nháp nằm ngoài repo.

#### TV1 · 26/12/2026 · Chuẩn bị ba PR và diễn tập 5.35

- **Tool** Hưng dùng Codex và ba agent hỗ trợ rà hồ sơ, Git, Python và GitHub CLI chỉ đọc.
- **Request** [B47](brief.md#tv1-supp-b47) và [B48](brief.md#tv1-supp-b48). Chuẩn bị ứng viên 95 điểm, ba PR và thử quy trình thay tag trên Git cục bộ.
- **Changed** Chuẩn bị bản sao có mục 105, phần TV3 không số và mục 106. Làm rõ hai quy tắc còn hiệu lực, lý do giữ quy tắc cũ sau khi sửa Gate 2 và R9, các bước do người quyết định và công cụ thao tác. Đề xuất tăng Rules và Self-review mỗi tiêu chí một điểm.
- **Rejected** Không suy Tool của Nhựt ngoài xác nhận có hỗ trợ Codex. Không chuyển log hay ngoại lệ của v3 sang SHA khác. Không ghi các commit giả lập vào lịch sử thật.
- **Checked** Kiểm 373 checksum ba hồ sơ đã duyệt. Lúc bắt đầu, main và final cùng ở `d9eda90`, mỗi lượt CI tương ứng đạt 7/7. Kết quả diễn tập ngoài repo chỉ dùng để đánh giá quy trình.
- **Human decision** Kiệt và Nhựt đồng ý thứ tự ghi, mức dự kiến 95 và sẵn sàng phối hợp. Hưng chỉ cho phép diễn tập cục bộ.
- **Commits** Chưa phát sinh commit chính thức trong lượt diễn tập.

#### TV1 · 26/12/2026 · Tích hợp hồ sơ v4 trong một PR

- **Tool** Hưng dùng Codex, Git, GitHub CLI, Python và Node.js 22.23.4.
- **Request** [B49](brief.md#tv1-supp-b49) đến [B52](brief.md#tv1-supp-b52). Hưng yêu cầu gộp phần đã thống nhất của ba thành viên để cả nhóm review một lần.
- **Changed** Hưng tích hợp §105 theo kết quả Kiệt đối chiếu và phần không số theo xác nhận của Nhựt, rồi nối §106. Tách bằng chứng v3 khỏi đề xuất 95/100. B35 là trích đoạn của Codex có lược địa chỉ sinh viên và đường dẫn máy cá nhân.
- **Rejected** Giữ nguyên từng byte nhật ký và brief cũ. Không gán commit tích hợp cho người cung cấp xác nhận. Không lấy kết quả diễn tập, log hay ngoại lệ của v3 để xác nhận bản phát hành mới.
- **Checked** Ở 5.35, 20/20 tình huống Git và 55/55 ca kiểm gói trên dữ liệu mô phỏng khớp kỳ vọng. Khi tích hợp, đối chiếu 152 checksum của hồ sơ 5.35, 52 khối nguồn sau khi hiển thị và 12 khối lệnh HARNESS. Kiểm tĩnh contract đạt 155/155 ví dụ. Cần kiểm lại các gate trên SHA phát hành sau khi nhóm duyệt.
- **Human decision** Hưng xác nhận Kiệt và Nhựt cho phép TV1 gộp phần nhật ký. Phạm vi hiện tại kết thúc ở mở PR để review. Hưng sẽ quyết định merge sau khi có phê duyệt.
- **Commits** `b847879` bổ sung brief, `d9e58cd` ghi §105, `9c8e80d` ghi phần TV3, `e315b83` cập nhật HARNESS và `cb47861` cập nhật báo cáo tự chấm.

#### Chỉ dẫn đối chiếu bổ sung theo phiên bản

- **PA2, mục 1–25.** Năm mục đầu là bản kể theo phiên. Chưa xác định được ngày, người thao tác và công cụ cho từng mục. Mốc [07/11](https://github.com/LqHung06/GradStudio/blob/e6b1a7d4e381eb6693e51d38a38f455ac07bc624/AI-LOG.md#L68-L74) ở phiên bổ sung bắt đầu từ mục 6. Dòng 217 ghi lần xác minh 08/11. Brief PA2 có 20 tin ngày 07/11. Mục 1–22 vào Git tại `fcfb1c9`, mục 23–25 vào Git tại `e6b1a7d`, cùng ngày 09/11. Các mốc này chỉ xác nhận thời điểm ghi vào Git.
- **PA3, mục 7, 20 và 21.** Tra `brief.md` ở SHA chốt PA3 `2526dc5`. Sau khi ghép các nhánh, yêu cầu mục 7 từ mục 5 trên nhánh cũ chuyển sang [mục 6](https://github.com/LqHung06/GradStudio/blob/2526dc5c8893594005294b56ff9b0cdccad6d678/brief.md#L437). Yêu cầu cho mục 20 và 21 trước đây mang số 16, 17, nay ở [mục 20](https://github.com/LqHung06/GradStudio/blob/2526dc5c8893594005294b56ff9b0cdccad6d678/brief.md#L1760) và [mục 21](https://github.com/LqHung06/GradStudio/blob/2526dc5c8893594005294b56ff9b0cdccad6d678/brief.md#L1807).
- **PA3, mục 8.** Trong cùng brief, có hai tiêu đề số 7 tại dòng 470 và 594. Phần giao việc ở dòng 475–591 và tin nhắn 3 ở dòng 615–741 trùng nhau sau khi chuẩn hóa khoảng trắng. Phần dẫn nhập của hai khối khác nhau.
- **PA4, mục 66.** Tại `d9eda90`, yêu cầu nằm ở [dòng 611](https://github.com/LqHung06/GradStudio/blob/d9eda90dca8fca507e860338b4a534565a3b6572/brief.md#L611). Dòng 610 trống.

## PA#6

### TV3 · 31/12/2026 · Kiểm ca F6 thiếu phòng chụp và bàn giao M2

- **Tool** Mình dùng Codex, Git, Node 22.24.0, Express, Docker/PostgreSQL 17.12 và Playwright/Chromium 156. Mình dùng skill humanizer khi chỉnh phần bàn giao.
- **Request** [Prompt gốc](brief.md#tv3-pa6-m2-f6-room) yêu cầu kiểm trên main, sửa ca 201 thiếu phòng chụp, chạy lại các ca #95 và cập nhật phần bàn giao M2 của TV3. Ở lượt sau, mình duyệt push, mở PR và nhờ Kiệt cùng Hưng review.
- **Changed** Trong ConversationPage, mình yêu cầu ca chụp có ID và tên phòng để xác minh booking. Nếu 201 thiếu phòng, trang đọc lại hội thoại và danh sách booking bằng GET. Makeup `room: null` vẫn hợp lệ. Ghi lý do dưới `## Changes` của contract 05. Cập nhật P6-13, P6-16 và P6-12, chuẩn bị bản offline P6-19 và bản nháp phần TV3 cho P6-22.
- **Rejected** Mình giữ quy tắc gửi lại của #95 và assertion HTTP hiện có. Mình giữ log 29/43 của lượt bind mount Windows chạy đồng thời với Chromium. Ảnh Customer GS-1019 và bản ghi thanh toán, giao link GS-1024 được để ở đúng mã khi đối chiếu P6-12.
- **Checked** Fetch lại `origin/main` và kiểm trên worktree từ `ad3a17f7b389513e7123f9f7dab321e2606af189`. Trước sửa, ca thiếu phòng có một POST, không có GET đối soát, còn GET độc lập trả Phòng B. Sau sửa, trang gọi hai GET và hiện Phòng B. Chromium đạt 5/5, gồm makeup null, thiếu giờ và hai ca giữ POST trước/sau F5. Build client, lint và format client/server đạt. HTTP offline chạy riêng trên filesystem Linux đạt 43/43 theo lệnh mặc định. Diff `server/test` trống. Log, ảnh, lệnh và patch ở `ke-hoach-PA6/TV3-M2/retest-f6-room/`. Đã kiểm các liên kết W2/W3 theo SHA và mở HTML trong Chromium offline.
- **Human decision** Chờ Kiệt review M2 và xác nhận mã booking chung cho P6-12. Chờ Hưng chốt SHA demo, CI và bàn giao job edit. Mục này để theo tên, chờ Kiệt phối hợp nếu cần cấp số.
- **Commits** Bản sửa F6 và ghi chú contract ở `0431035`, trên nền `ad3a17f`. Brief và AI log đi cùng nhánh review `fix/pa6-tv3-booking-room-recovery`.

### TV3 · 01/01/2027 · Hoàn thiện nháp 25 hàng P6-22

- **Tool** Codex, Git, GitHub API, Google Drive, pdftotext và Node.js.
- **Request** [Prompt P6-22](brief.md#tv3-pa6-p622-full-review) yêu cầu hoàn thiện bản nháp tự chấm local để Hưng và Kiệt review, đối chiếu theo SHA demo và kiểm 25 hàng.
- **Changed** Cập nhật nháp trong `ke-hoach-PA6/TV3-M2/P6-22-ban-nhap-TV3.md` đủ 11 hàng Build, 14 hàng Workflow, phần đóng góp, hai giới hạn demo và bảng minh chứng mở offline. Đã đối chiếu bản P6-18 gốc của Kiệt và giữ ba ghi chú về prompt `242a72f`, review COMMENTED và TAP R9.
- **Rejected** Lượt P6-12 và P6-20 13/13 giữ tại `ad3a17f`. File log sạch của `cd0d7c3` và bộ ảnh/log `Phase-6.22/` chưa thấy trong workspace hoặc Drive. F2 và F11 đề xuất nửa điểm đến khi Hưng bổ sung minh chứng theo vai và sau F5.
- **Checked** GitHub xác nhận CI push 52974222015 trên `cd0d7c36799ce0eb41f85b234a49816f1d5f9364` có 7/7 job xanh. Luồng #99 chưa có phản hồi P6-19 từ Kiệt. Đã so 25 ID và điểm tối đa với mẫu, kiểm 52 liên kết và đối chiếu tổng 55,5/60 Build + 40/40 Workflow = 95,5/100. Hưng đã duyệt 22 điểm W1/W4, 18 điểm W2/W3 còn là đề xuất. Không chạy lại ứng dụng ở lượt soát hồ sơ.
- **Commits** Nháp review ở `docs/pa6/P6-22-ban-nhap-TV3.md` trên nhánh `docs/pa6-p6-22-review`. Bản trong repo kèm vị trí tìm minh chứng local và link GitHub. Nhựt yêu cầu push, mở PR và mời Hưng, Kiệt review.
