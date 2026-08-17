# Phase 09 — Kiểm tra tổng thể và khóa regression

## Mục tiêu

Chứng minh refactor chỉ thay giao diện, đồng thời đạt visual consistency, responsive, accessibility và build quality trên Mini App lẫn Admin.

## Khóa phạm vi UI-only

Phase này chỉ sửa lỗi UI/a11y/regression do các phase trước gây ra. Không nhân tiện tối ưu backend, đổi API, route, store, permission, dữ liệu hoặc nghiệp vụ.

## 1. Kiểm tra diff và contract

- [ ] `git status --short` và review toàn bộ diff theo phase.
- [ ] `git diff --check`.
- [ ] Không có diff trong `backend/`, Prisma/migration, env example hoặc deployment config.
- [ ] Route path trong `src/app.tsx` không đổi.
- [ ] Endpoint, request body, response mapping và store public method không đổi.
- [ ] External URL, OA id, chat message, SDK call và permission timing không đổi.
- [ ] Không có dữ liệu/địa danh/số liệu Sơn Đồng trong sản phẩm Tùng Thiện.

## 2. Validation tự động

Tại root:

```powershell
npm run check:env-examples
npm run check:vi-encoding
npm run typecheck
npm run test
npm run build
```

Tại Admin:

```powershell
Set-Location admin
npm run build
```

## 3. Ma trận visual/responsive

- Mini App: 360×800, 375×812, 390×844, 430×932, 768×1024 và landscape.
- Admin: 375px mobile fallback, 768px, 1024px, 1280px và 1440px.
- Không horizontal scroll ngoài vùng table được thiết kế rõ ràng.
- Header, bottom nav, sticky CTA, modal và keyboard không che content/focus.
- Text scale lớn không cắt label, số hồ sơ, title hoặc CTA.
- Ảnh/banner/map không méo, không gây CLS rõ rệt.

## 4. Accessibility

- [ ] Text thường ≥4.5:1; large text và non-text UI/focus ≥3:1.
- [ ] Mọi control keyboard-accessible và có focus visible.
- [ ] Icon-only button có accessible name; decorative icon/image được ẩn đúng.
- [ ] Touch target Mini App ≥44×44px; khoảng cách giữa control đủ an toàn.
- [ ] Status/error/success không truyền đạt chỉ bằng màu.
- [ ] Form label/helper/error có quan hệ semantic.
- [ ] Modal có close/escape/focus behavior đúng component nền tảng.
- [ ] `prefers-reduced-motion` giảm animation không thiết yếu.

## 5. Regression theo hành vi

- Trang chủ: shortcut, modal phản ánh, OA chat, scroll restoration.
- Feedback: tab/list/detail/create, image/location permission, upload, submit.
- Booking: list/create/cancel và date/time.
- Rating: rating/image/OA bot/submit.
- Events/heritage: filter/search/list/detail/back.
- Quiz: start, answer, timer, auto-submit, modal, result.
- Redirect: DVC, iHanoi, VNeID, TTĐT đúng URL.
- Profile/placeholder: không phát sinh permission hoặc feature mới.
- Admin: login/password/session/role/view/navigation/CRUD/editor/upload/notification.

## 6. Visual comparison

- So sánh screenshot trước/sau theo cùng viewport và data state.
- So với mockup về màu, hierarchy, spacing, radius, texture, card/accordion/nav language.
- Ghi rõ deviation có chủ đích do bảo toàn route/action/data hiện có.
- Không tuyên bố đạt visual trên thiết bị thật nếu chỉ kiểm tra build hoặc browser local.

## 7. Tiêu chí kết thúc chương trình refactor

- Mọi phase có checklist hoàn thành và evidence validation.
- Không có regression nghiệp vụ đã biết.
- Không có page dùng palette xanh cũ ngoài trường hợp được ghi nhận/chấp thuận.
- Mini App và Admin nhất quán về brand nhưng đúng density/platform riêng.
- Các hạng mục cần thêm hệ thống như “Tổng hợp”, profile thật hoặc bottom nav 4 mục được giữ ngoài scope và lập backlog riêng nếu người dùng yêu cầu.

