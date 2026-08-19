# Phase 07 — Bề mặt cấp cao: Tổng hợp và Cá nhân

## Mục tiêu

Xử lý có kiểm soát phần mockup `giao_dien9`–`giao_dien12`, tránh biến yêu cầu refactor UI thành yêu cầu thêm hệ thống dữ liệu/navigation mới.

## Khóa phạm vi UI-only

Phase được phép thêm route “Tổng hợp”, thay màn `/profile` hiện có, bổ sung permission flow Zalo do người dùng chủ động kích hoạt và mở rộng BottomNav từ 2 lên 4 hành động. Không thêm API số liệu/bản đồ, không tự xin quyền khi khởi động app và không hard-code dữ liệu từ mockup.

## Nhánh A — Được phép triển khai ngay trong phạm vi UI

- [x] Thêm `/summary` theo visual card metric của `giao_dien9`–`giao_dien10`, dùng trạng thái chưa có dữ liệu; không hard-code số liệu Sơn Đồng.
- [x] Thay `/profile` bằng hai trạng thái chưa cấp quyền/đã có hồ sơ theo `giao_dien11`–`giao_dien12`.
- [x] Chỉ gọi permission SDK sau thao tác bấm nút của người dùng; kiểm tra quyền hiện có trước khi đọc hồ sơ.
- [x] Mở rộng BottomNav thành Trang chủ/Tổng hợp/Hỏi đáp/Cá nhân; Hỏi đáp giữ nguyên hành động OA chat và fallback hiện có.

## Nhánh B — Chỉ thực hiện khi có yêu cầu chức năng riêng được phê duyệt

- Lấy số liệu thôn/tổ, hộ gia đình, nhân khẩu, diện tích hoặc bản đồ.
- Xây lịch sử, thông báo, ghim/chia sẻ app.
- Xin quyền số điện thoại hoặc bổ sung flow trao đổi token số điện thoại với backend.

Các mục Nhánh B là thay đổi hệ thống, phải có đặc tả API/data/permission/navigation riêng và nằm ngoài chuỗi refactor giao diện này.

## Validation

- [x] Diff chỉ thêm route frontend `/summary`; không thêm endpoint, store method hoặc backend contract.
- [x] OA chat vẫn là hành động hiện hữu trong nav.
- [x] Permission chỉ được yêu cầu sau khi người dùng bấm CTA trên `/profile`.
- [x] Không có số liệu/địa danh Sơn Đồng lọt vào source.

## Tiêu chí hoàn thành

Mockup được khai thác về mặt visual mà không biến thành chức năng giả hoặc làm thay đổi kiến trúc điều hướng.
