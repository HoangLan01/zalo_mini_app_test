# Phase 00 — Baseline và khóa hợp đồng hệ thống

## Mục tiêu

Tạo bằng chứng trước refactor để các phase sau chỉ thay UI mà không làm trôi hành vi hệ thống.

## Khóa phạm vi UI-only

Phase này chỉ đọc, kiểm kê, chụp trạng thái và bổ sung test bảo vệ nếu cần. Không sửa business logic, API, store, route, quyền Zalo, dữ liệu hoặc backend.

## File/miền cần kiểm kê

- Routing: `src/app.tsx`.
- Shared shell: `src/components/PageHeader.tsx`, `BottomNav.tsx`, `ComingSoon.tsx`.
- Mini App screens: toàn bộ `src/pages/**/*.tsx`.
- Styling: `src/css/app.css`.
- Stores/services: `src/store/*.ts`, `src/services/api.ts` chỉ đọc để khóa contract.
- Admin: `admin/src/main.tsx`, `admin/src/styles.css`.
- Nguồn thiết kế: `new_design/*.md`, `images/new_images/*`.

## Công việc

- [ ] Lưu `git status --short`; đánh dấu file người dùng đang sửa và không ghi đè.
- [ ] Lập route matrix gồm route, component, dữ liệu, handler, trạng thái loading/empty/error và bottom-nav visibility.
- [ ] Ghi snapshot các endpoint/path, request body và store method mà từng màn hình sử dụng.
- [ ] Ghi snapshot navigation: `navigate`, `replace`, state/query param, back behavior, external URL và OA chat.
- [ ] Ghi snapshot Zalo SDK: `openChat`, `chooseImage`, `getLocation`, `authorize`, `openWebview`.
- [ ] Chụp baseline visual ở các viewport mục tiêu nếu runtime local chạy được.
- [ ] Ghi các trạng thái khó tái tạo: chưa cấp quyền, dữ liệu rỗng, API lỗi, đang submit, timer quiz, upload ảnh.
- [ ] Đánh dấu khác biệt giữa mockup và code: 4 mục bottom nav so với 2 hành động hiện tại; màn Tổng hợp chưa có route; `/profile` là ComingSoon.
- [ ] Xác nhận Admin có 12 view mode và không dùng layout mobile của Mini App một cách máy móc.

## Deliverable

Ket qua thuc thi Phase 00: xem `docs/ui-refactor-phases/phase-00-baseline-deliverable.md`.

- Route/behavior matrix dùng làm phụ lục kiểm thử cho Phase 09.
- Bộ screenshot baseline hoặc danh sách rõ màn nào chưa chụp được.
- Danh sách file được phép sửa cho từng phase sau.

## Tiêu chí hoàn thành

- Mọi route trong `src/app.tsx` đã có dòng đối chiếu.
- Mọi view Admin trong `VIEW_CONFIG` đã có dòng đối chiếu.
- Không có file source runtime bị sửa trong phase này.
- Mọi khoảng trống giữa mockup và hệ thống được đánh dấu là “không tự triển khai”.
