# Pha 04 — Website công khai và kết quả chi tiết

Ngày hoàn thành local: 2026-09-01

## Mục tiêu

Tạo website React/Vite độc lập trong `cau-hoi/`, dành cho người tham gia qua tên
miền dự kiến `cau-hoi.phuongtungthien.vn`. Website không import Zalo SDK, không
đăng nhập Zalo và không sử dụng bảng `User`/`zaloId`.

## Đã triển khai

### Ứng dụng và điều hướng

- Ứng dụng React 18/Vite riêng, dev port 3200 và env riêng `VITE_API_URL`.
- Bốn deep link:
  - `/`: danh sách chuyên đề mở/sắp mở.
  - `/chuyen-de/:slug`: thông tin và đăng ký người tham gia.
  - `/lam-bai/:attemptId`: làm từng câu, kiểm tra và nộp.
  - `/ket-qua/:attemptId`: điểm và toàn bộ bài làm.
- SPA tự xử lý `history.pushState`/`popstate`; Nginx Pha 07 cần fallback về
  `index.html`.
- Dùng trực tiếp logo chính thức đã có trong Admin; Vite bundle ảnh vào output,
  không tạo bản logo suy đoán.

### Luồng người tham gia

- Trang chủ hiển thị trạng thái bằng chữ “Đang mở”/“Sắp mở”, số câu, thời lượng
  và lịch.
- Form đăng ký bắt buộc họ tên, đơn vị và consent. Có label thật, inline error,
  `aria-invalid`, `aria-describedby` và error summary nhận focus.
- Participant token opaque được lưu theo slug; người dùng có thể bắt đầu lượt
  mới với thông tin đã lưu hoặc đổi người tham gia.
- `clientAttemptId` được tạo/lưu trước request start, nên retry không tạo hai
  attempt.
- Token của từng attempt được lưu riêng; deep link attempt/result không dùng JWT
  hoặc token Zalo.

### Làm bài và khả năng phục hồi

- Hiển thị từng câu, lựa chọn A–J, tiến độ, câu trước/sau và màn hình kiểm tra.
- Đáp án nằm trong React state và `localStorage` theo attempt; không gọi Backend
  khi đổi từng câu.
- Nếu browser storage bị quota/private-mode error, React state vẫn tiếp tục giữ
  bài trong phiên hiện tại.
- Deadline là thời điểm sớm hơn giữa `startedAt + timeLimitSeconds` và
  `closesAt`; timer chỉ auto-submit sau khi đã đồng bộ lần đầu, tránh race giá trị
  khởi tạo bằng 0.
- Nộp thủ công yêu cầu trả lời đủ câu; hết giờ được gửi phần đã làm.
- Submit gửi một request chứa toàn bộ answer. Nút bị khóa và có
  `aria-busy`/thông báo “Đang ghi nhận bài làm”.
- Network/5xx được retry cùng attempt/payload sau 0,5 s, 1 s và 2 s. Validation
  4xx không bị retry.
- Nếu retry vẫn thất bại, bài vẫn còn trên thiết bị và có nút “Thử gửi lại”.

### Kết quả ngay sau gửi

- Response submit được lưu local và chuyển thẳng tới trang kết quả.
- Hiển thị điểm/tổng điểm, phần trăm, số đúng/chưa đúng và thời gian.
- Mỗi câu có nội dung, đáp án đã chọn, đáp án đúng, điểm và lời giải.
- Trạng thái có icon + chữ “Đúng”/“Chưa đúng”, không chỉ dùng màu.
- Nút “Làm lượt mới” chỉ hiển thị khi API trả `allowRetake=true`.
- Hỗ trợ in/lưu kết quả bằng print stylesheet.

### UI/UX và accessibility

- Thiết kế một cột, mobile-first, phong cách Civic Horizon với màu đỏ thương
  hiệu; màu vàng chỉ dùng trang trí, không dùng cho chữ nhỏ trên nền trắng.
- Font hệ thống, không tải font bên thứ ba; body từ 16 px.
- Touch target chính tối thiểu 44–48 px, focus-visible 3 px, skip link và focus
  main sau route change.
- Responsive tại 820 px và 560 px; không dùng gesture/hover làm thao tác duy nhất.
- Tôn trọng `prefers-reduced-motion`.
- Loading/error/empty state đều có text, role và đường phục hồi.

### Công cụ local

- `npm run dev:mock-api` chạy mock API memory-only tại port 3202, hỗ trợ hoàn
  chỉnh luồng danh sách → đăng ký → làm bài → kết quả để QA local.
- Mock không ghi file/database và không được dùng làm bằng chứng production.
- Repo-level env/UTF-8 audit đã được mở rộng để quét `cau-hoi/`.

### Điều chỉnh hợp đồng Backend

- Result và attempt restore trả thêm `topic.allowRetake`; không thay đổi schema,
  scoring, token hay transaction.
- Toàn bộ Backend regression test vẫn đạt.

## Kiểm thử đã đạt

- Website Vitest: 2 file, 7 test đạt.
- Bao phủ danh sách open/upcoming, validation và focus error summary, đăng ký +
  opaque token, start attempt, local answer, một request submit, retry, kết quả
  chi tiết và race timer khởi tạo.
- Website TypeScript: đạt.
- Website production build với `VITE_API_URL=https://api.phuongtungthien.vn`:
  đạt.
- Output build:
  - JavaScript 175,24 kB; gzip 55,86 kB.
  - CSS 13,05 kB; gzip 3,52 kB.
  - Logo 85,50 kB.
- Website production dependency audit: 0 lỗ hổng.
- Backend full CI: 21 suite, 193 test đạt.
- Repo env-example audit và Vietnamese encoding audit: đạt; 199 file được quét.
- Prettier và `git diff --check` được chạy ở vòng kiểm tra cuối.

## Chưa xác minh

- Chưa áp migration lên PostgreSQL local/staging/VPS.
- Chưa chạy website với Backend/PostgreSQL thật; unit/integration UI dùng mock
  fetch, còn visual mock server chỉ phục vụ local.
- Mock API và Vite dev đã khởi động thành công, nhưng không có Browser được kết
  nối nên chưa chụp/kiểm tra trực quan tại 375/768/1024/1440 px.
- Chưa kiểm tra refresh/deep link qua Nginx thật.
- Chưa triển khai DNS, SSL, CORS production hoặc static build lên VPS; đây là Pha 07.
- Chưa kiểm thử 500 người và burst 300 submit; đây là Pha 05.

## Điểm dừng review

Pha 04 dừng tại đây. Trước Pha 05 cần review:

- Luồng danh sách → đăng ký → làm bài → kết quả.
- Nội dung consent và chính sách lưu token/bài nháp trên thiết bị.
- Cách retry và thông báo khi gửi bài thất bại.
- Giao diện kết quả chi tiết và quyền làm lại.
- Các phần visual/database/VPS chưa xác minh.

Không chạy load test hoặc triển khai production khi chưa được phê duyệt Pha 04.
