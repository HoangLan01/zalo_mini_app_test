# Phase 07 — Bề mặt cấp cao: Tổng hợp và Cá nhân

## Mục tiêu

Xử lý có kiểm soát phần mockup `giao_dien9`–`giao_dien12`, tránh biến yêu cầu refactor UI thành yêu cầu thêm hệ thống dữ liệu/navigation mới.

## Khóa phạm vi UI-only

Phase mặc định chỉ được restyle route `/profile` hiện có và component nav hiện có. Không thêm route “Tổng hợp”, không thêm API số liệu/bản đồ, không thay permission flow Zalo và không mở rộng BottomNav từ 2 lên 4 hành động.

## Nhánh A — Được phép triển khai ngay trong phạm vi UI

- [ ] Dùng style card metric của `giao_dien9`–`giao_dien10` làm pattern dùng lại cho dữ liệu đã tồn tại ở nơi khác; không hard-code số liệu Sơn Đồng.
- [ ] Restyle `/profile` ở trạng thái ComingSoon theo shell chung.
- [ ] Nếu code hiện có đã cung cấp trạng thái user/permission cho một surface khác, chỉ trình bày lại trạng thái đó; không gọi thêm SDK/API.
- [ ] Restyle BottomNav 2 hành động hiện tại theo ngôn ngữ mockup nhưng giữ nguyên target/active semantics.

## Nhánh B — Chỉ thực hiện khi có yêu cầu chức năng riêng được phê duyệt

- Thêm route/màn “Tổng hợp”.
- Lấy số liệu thôn/tổ, hộ gia đình, nhân khẩu, diện tích hoặc bản đồ.
- Thay BottomNav thành 4 mục Trang chủ/Tổng hợp/Hỏi đáp/Cá nhân.
- Xây profile thật, lịch sử, thông báo, ghim/chia sẻ app.
- Tạo/cập nhật flow xin quyền Zalo.

Các mục Nhánh B là thay đổi hệ thống, phải có đặc tả API/data/permission/navigation riêng và nằm ngoài chuỗi refactor giao diện này.

## Validation

- [ ] Diff không thêm route, endpoint, store method hoặc SDK permission call.
- [ ] OA chat vẫn là hành động hiện hữu trong nav.
- [ ] `/profile` giữ cùng behavior trước refactor.
- [ ] Không có số liệu/địa danh Sơn Đồng lọt vào source.

## Tiêu chí hoàn thành

Mockup được khai thác về mặt visual mà không biến thành chức năng giả hoặc làm thay đổi kiến trúc điều hướng.

