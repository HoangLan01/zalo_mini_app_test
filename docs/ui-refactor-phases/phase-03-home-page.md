# Phase 03 — Refactor trang chủ

## Mục tiêu

Refactor `src/pages/index/index.tsx` theo ngôn ngữ mockup `giao_dien1`–`giao_dien8`, dùng component/tokens đã hoàn thành ở Phase 01–02.

## Khóa phạm vi UI-only

Giữ nguyên dữ liệu, mảng shortcut, title, route/link, modal chọn loại phản ánh, lời chào, user store, scroll restoration, OA chat và mọi handler hiện tại. Không tạo dịch vụ mới chỉ vì mockup có icon tương ứng.

## Cấu trúc màn hình mục tiêu

- Header nhận diện: logo, tên phường, địa chỉ/secondary text hiện có, nền đỏ và texture trống đồng.
- Hero/banner có tỷ lệ ổn định, bo góc, lớp phủ khi cần.
- Nhóm shortcut ưu tiên/dịch vụ công theo grid touch-safe.
- Các nhóm tiện ích theo section/accordion visual nhất quán.
- Tin tức/sự kiện: card nổi bật + row/card phụ nếu dữ liệu hiện tại cho phép.
- Các khối link ngoài/báo điện tử/địa chỉ chỉ hiển thị nếu source hiện đã có dữ liệu/hành động tương ứng.
- Bottom padding đủ cho nav cố định.

## Công việc

- [ ] Lập mapping từng item hiện tại sang nhóm visual; không đổi `path`, `state` hoặc `onClick`.
- [ ] Dùng ảnh mockup làm tham chiếu layout, không copy chữ/số liệu Sơn Đồng vào sản phẩm Tùng Thiện.
- [ ] Giữ `getGreeting`, `getGreetingName`, `showFeedbackTypeModal` và `navigateFromHome` nguyên semantics.
- [ ] Giữ `handleOpenChat`, OA id và fallback nguyên vẹn.
- [ ] Giữ scroll restoration khi đi từ home sang trang con và khi bấm lại tab Trang chủ.
- [ ] Các icon shortcut có một visual family; asset raster chỉ dùng khi là logo/ảnh minh họa phù hợp.
- [ ] Dùng text wrapping tự nhiên cho tiếng Việt; không ép label quan trọng thành một dòng.
- [ ] Hero và card media khai báo aspect-ratio; ảnh dưới fold lazy-load nếu phù hợp.
- [ ] Accordion chỉ được thêm nếu việc đóng/mở không làm mất route/action và đã được test state; mặc định phải cho phép truy cập mọi action.
- [ ] Modal phản ánh giữ nguyên lựa chọn/type và navigation state.

## Không làm

- Không đổi phường thành Sơn Đồng hoặc dùng số liệu/địa chỉ từ screenshot.
- Không thêm route “Tổng hợp”, “Cá nhân” hoặc các dịch vụ chưa có.
- Không đổi thứ tự ưu tiên nghiệp vụ nếu chưa được phê duyệt; chỉ gom nhóm trình bày có thể đảo bằng CSS khi không đổi DOM/focus order.

## Validation

- [ ] Tất cả shortcut hiện tại mở đúng route/link như baseline.
- [ ] OA chat và modal phản ánh hoạt động như baseline.
- [ ] Back về home khôi phục scroll đúng.
- [ ] Không horizontal scroll ở 360px; label dài không bị cắt mất nghĩa.
- [ ] Bottom nav không che nội dung cuối trang.
- [ ] `npm run test`, `npm run typecheck`, `npm run build`.

## Tiêu chí hoàn thành

Trang chủ đạt ngôn ngữ Civic Horizon và cấu trúc thị giác gần mockup nhưng có 100% action/data contract như trước refactor.

