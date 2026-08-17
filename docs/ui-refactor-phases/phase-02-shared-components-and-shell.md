# Phase 02 — Component chung và application shell

## Mục tiêu

Tạo bộ primitive/pattern dùng lại trước khi refactor từng trang, giảm inline style và đảm bảo trạng thái tương tác nhất quán.

## Khóa phạm vi UI-only

Chỉ tách component trình bày, className, CSS và accessibility attributes. Giữ nguyên props/handler hiện hữu, route path, navigation target, SDK call, API/store contract và thứ tự nghiệp vụ.

## Component cần chuẩn hóa

- App shell/page container, safe-area và content bottom inset.
- `PageHeader`: nền đỏ + texture trống đồng, back affordance, logo, title/subtitle.
- `BottomNav`: visual state, icon, label, divider, safe area.
- Button: primary, secondary, ghost, danger, icon; state default/pressed/focus/disabled/loading.
- Card: base, elevated, interactive, metric, media.
- Section header và accordion group theo mockup trang chủ.
- Shortcut tile/icon grid.
- Input/select/textarea/form field/helper/error.
- Tabs/segmented control, badge/status chip.
- List row, news/media row, address row.
- Modal/sheet/scrim.
- Loading/skeleton, empty state, error state, toast visual.

## Công việc

- [ ] Thiết kế API props nhỏ, typed và thiên về presentational; không truyền `any`.
- [ ] Tái sử dụng ZMP UI semantics khi có; không thay framework.
- [ ] Di chuyển style lặp lại khỏi JSX sang token/class dùng chung theo từng nhóm nhỏ.
- [ ] Đảm bảo button/icon button có vùng chạm ≥44px và tên truy cập phù hợp.
- [ ] Decorative icon dùng `aria-hidden`; ảnh có alt theo ngữ cảnh.
- [ ] Focus ring rõ; pressed state không làm xê dịch layout xung quanh.
- [ ] Disabled/loading giữ nguyên kích thước control và không phát sinh double-submit.
- [ ] Header/nav/sticky CTA không che scroll content hoặc keyboard focus.
- [ ] Accordion có trạng thái expanded được thông báo; không tạo behavior mới cho nhóm hiện chưa collapse.
- [ ] Viết test component bằng query theo role/label thay vì phụ thuộc class/test id.

## Ranh giới đặc biệt của BottomNav

- Giữ nguyên hai hành động hiện tại: Trang chủ và Nhắn tin OA.
- Không biến mockup 4 mục thành navigation thật trong phase UI.
- Giữ nguyên `hiddenRoutes`, `clearHomeScrollRestoration`, `openChat` và fallback `window.open`.
- Chỉ thay cấu trúc hiển thị khi không làm đổi active-key semantics hoặc đích hành động.

## File dự kiến

- `src/components/PageHeader.tsx`
- `src/components/BottomNav.tsx`
- `src/components/ComingSoon.tsx`
- Các component presentational mới trong `src/components/`.
- `src/css/app.css` hoặc CSS module/file style mới đã thống nhất ở Phase 01.

## Validation

- [ ] Component tests cho keyboard/focus/disabled/loading/expanded khi áp dụng.
- [ ] `npm run test`
- [ ] `npm run typecheck`
- [ ] `npm run build`
- [ ] Visual smoke test shell ở 360, 390, 430 và 768px.

## Tiêu chí hoàn thành

- Các trang sau có thể lắp ghép từ component chung mà không tạo thêm raw hex/spacing tùy ý.
- Không có thay đổi route, SDK call hoặc hành vi nav.

