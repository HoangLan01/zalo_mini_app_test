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

- [x] Lập mapping từng item hiện tại sang nhóm visual; không đổi `path`, `state` hoặc `onClick`.
- [x] Dùng ảnh mockup làm tham chiếu layout, không copy chữ/số liệu Sơn Đồng vào sản phẩm Tùng Thiện.
- [x] Giữ `getGreeting`, `getGreetingName`, `showFeedbackTypeModal` và `navigateFromHome` nguyên semantics.
- [x] Giữ `handleOpenChat`, OA id và fallback nguyên vẹn.
- [x] Giữ scroll restoration khi đi từ home sang trang con và khi bấm lại tab Trang chủ.
- [x] Các icon shortcut có một visual family; asset raster chỉ dùng khi là logo/ảnh minh họa phù hợp.
- [x] Dùng text wrapping tự nhiên cho tiếng Việt; không ép label quan trọng thành một dòng.
- [x] Hero dùng ảnh `thumbnail.png` với kích thước nội tại `2048 × 768`, `height: auto` và `object-fit: contain` để giữ đúng tỷ lệ, không crop; đây là ảnh above-the-fold nên tải eager.
- [x] Không thêm accordion mới, vì vậy mọi action vẫn hiển thị và truy cập trực tiếp.
- [x] Modal phản ánh giữ nguyên lựa chọn/type và navigation state.

## Không làm

- Không đổi phường thành Sơn Đồng hoặc dùng số liệu/địa chỉ từ screenshot.
- Không thêm route “Tổng hợp”, “Cá nhân” hoặc các dịch vụ chưa có.
- Không đổi thứ tự ưu tiên nghiệp vụ nếu chưa được phê duyệt; chỉ gom nhóm trình bày có thể đảo bằng CSS khi không đổi DOM/focus order.

## Validation

- [x] Tất cả shortcut hiện tại mở đúng route/link như baseline (Vitest).
- [x] OA chat, fallback web và hai lựa chọn modal phản ánh hoạt động như baseline (Vitest).
- [x] Home khôi phục vị trí scroll đã lưu khi mount (Vitest); thao tác back/tab thực tế còn chờ Simulator.
- [ ] Không horizontal scroll ở 360px; label dài không bị cắt mất nghĩa.
- [ ] Bottom nav không che nội dung cuối trang.
- [x] `npm run test`, `npm run typecheck`, `npm run build`.

## Kết quả triển khai 2026-08-17

- Trang chủ dùng lại `AppCard`, `InteractiveCard`, `SectionHeader` và `ShortcutTile` từ Phase 02.
- Header/hero, section, card, sheet phản ánh và trạng thái focus/pressed đã chuyển sang semantic token Civic Horizon đỏ–vàng; texture trống đồng chỉ dùng với opacity thấp.
- Test mới tại `src/__tests__/pages/index-page.test.tsx` khóa route/state cho toàn bộ nhóm shortcut, OA chat + fallback, hai type phản ánh và scroll restoration.
- Đã đạt: 36 test, typecheck, production build, Prettier, kiểm tra UTF-8 tiếng Việt và `git diff --check`.
- Chưa xác minh trực quan tại 360/375/390/430/768px, Zalo Simulator hoặc thiết bị thật vì phiên làm việc không có browser backend. Hai mục responsive/BottomNav phía trên để mở cho manual QA.

## Tiêu chí hoàn thành

Trang chủ đạt ngôn ngữ Civic Horizon và cấu trúc thị giác gần mockup nhưng có 100% action/data contract như trước refactor.
