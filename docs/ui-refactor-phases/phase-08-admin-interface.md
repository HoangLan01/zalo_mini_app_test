# Phase 08 — Refactor toàn bộ giao diện Admin

## Mục tiêu

Đưa Admin về cùng nhận diện Civic Horizon nhưng giữ layout desktop-first, mật độ thông tin, khả năng scan bảng và toàn bộ nghiệp vụ quản trị.

## Khóa phạm vi UI-only

Chỉ sửa `admin/src/main.tsx`, `admin/src/styles.css` và component presentational tách ra từ đó. Không đổi API helper, auth/session, role gate, endpoint, payload, rich-text data, notification state, CRUD semantics hoặc backend.

## Phạm vi view

- Login và bắt buộc đổi mật khẩu.
- Dashboard tổng quan.
- Ngân hàng câu hỏi và editor bộ câu hỏi.
- Tin tức và sự kiện.
- Lịch hẹn và phản ánh.
- Thủ tục hành chính.
- Người dùng và quản trị viên.
- Hướng dẫn và cài đặt.
- Sidebar, topbar, breadcrumb, notification popover, modal, table và mobile admin nav.

## Hướng thiết kế

- Dùng cùng primitive đỏ–vàng/neutral, logo và typography với Mini App.
- Không copy fixed-width 768px hoặc bottom nav mobile sang Admin desktop.
- Component token Admin có density riêng cho table, toolbar, form editor và sidebar.
- Đỏ brand dùng cho nhận diện/primary có kiểm soát; status giữ semantic success/warning/error, không ép mọi thứ thành đỏ/cam.
- Glassmorphism chỉ dùng cho shell/surface phụ; table và form phải có contrast, border và khả năng scan tốt.

## Công việc

- [ ] Tách shell/sidebar/topbar khỏi view nếu việc tách không đổi state/handler.
- [ ] Chuẩn hóa button, icon button, input, select, toolbar, stat card, table, chip, badge, pagination, modal và toast.
- [ ] Chuẩn hóa table responsive: desktop table, mobile stacking/overflow có chủ đích; không làm mất cột/hành động.
- [ ] Giữ toàn bộ `VIEW_CONFIG`, role visibility và navigation behavior.
- [ ] Giữ login, change-password, logout và session-invalid behavior.
- [ ] Giữ editor Tiptap, upload ảnh, undo/redo, sanitize/serialization.
- [ ] Giữ notification read state và popover interactions.
- [ ] Loại dần inline style lặp lại nhưng không rewrite logic file lớn trong một bước.
- [ ] Icon-only controls có `aria-label`; focus order/dialog focus hợp lý.
- [ ] Kiểm tra empty/loading/error/large dataset/long Vietnamese text.

## Chia nhỏ nội bộ

1. Admin tokens + shell.
2. Login/security surfaces.
3. Dashboard/stats.
4. Table/list management views.
5. Editors/forms/modals.
6. Responsive/mobile admin navigation.

Mỗi nhánh là một commit/PR reviewable nếu triển khai thực tế.

## Validation

- [ ] `cd admin; npm run build`
- [ ] Smoke test 1024, 1280, 1440px và mobile admin width.
- [ ] Kiểm tra role ADMIN/SUPER_ADMIN và view visibility.
- [ ] Kiểm tra CRUD action, modal, editor, upload và notification giống baseline.
- [ ] Không có thay đổi trong `backend/`.

## Tiêu chí hoàn thành

Tất cả 12 view Admin dùng cùng brand system, vẫn scan nhanh và vận hành đúng như baseline.

