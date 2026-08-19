# Phase 04 — Trang nội dung: Sự kiện và Di tích

## Mục tiêu

Đồng bộ giao diện các trang duyệt/đọc nội dung với card media và section hierarchy của Civic Horizon.

## Khóa phạm vi UI-only

Không đổi event/heritage store, fetch timing, filter semantics, ID lookup, query/state navigation, DOMPurify hoặc dữ liệu hiển thị.

## Màn hình

- `/events` — `src/pages/events/index.tsx`
- `/events-detail` — `src/pages/events/detail.tsx`
- `/heritage` — `src/pages/heritage/index.tsx`
- `/heritage-detail` — `src/pages/heritage/detail.tsx`

## Công việc

- [x] Áp dụng PageHeader/shell chung.
- [x] Chuẩn hóa featured card, media card, metadata, category/status badge và empty/loading/error.
- [x] Giữ nguyên `activeStatus` và filter upcoming/ongoing/past.
- [x] Giữ nguyên URL/query `id`, navigation state và fallback lấy detail.
- [x] Giữ nguyên DOMPurify và cách render rich HTML sự kiện.
- [x] Search di tích giữ nguyên state/filter; chỉ đổi field container và result layout.
- [x] Ảnh thumbnail/detail có aspect-ratio, object-fit, placeholder và alt phù hợp.
- [x] Nội dung dài có line-height/measure hợp lý; URL/token dài được wrap an toàn.
- [x] Empty state có CTA chỉ khi handler tương ứng đã tồn tại.

## Validation

- [ ] List → detail → back giữ đúng item/filter/scroll theo baseline.
- [x] Event HTML đã sanitize vẫn render đúng heading/list/image/link.
- [x] Search di tích trả cùng kết quả trước và sau refactor.
- [ ] Kiểm tra ảnh thiếu, text rất dài và data rỗng.
- [x] `npm run test`, `npm run typecheck`, `npm run build`.

## Kết quả triển khai 2026-08-18

- Bốn trang sự kiện/di tích đã chuyển sang `AppShell`, card/state/section dùng chung và semantic token Civic Horizon; không còn inline style hoặc emoji cấu trúc trong phạm vi Phase 04.
- Giữ nguyên store, fetch timing, `activeStatus`, search filter, URL/query/state, ID lookup, navigation và cấu hình DOMPurify.
- Test mới tại `src/__tests__/pages/content-pages.test.tsx` khóa filter sự kiện, list → detail, query fallback, sanitize HTML, search/clear di tích và lookup theo navigation state.
- Đã đạt: 7 test files/40 tests, typecheck, production build, Prettier, kiểm tra UTF-8 tiếng Việt và `git diff --check`.
- Chưa xác minh trực quan ở 360/375/390/430/768px, thao tác back/khôi phục scroll trong Zalo Simulator, ảnh lỗi và dữ liệu cực dài vì phiên làm việc không có browser backend. Hai mục validation tương ứng được giữ mở cho manual QA.

## Tiêu chí hoàn thành

Toàn bộ trang content dùng shared patterns, không hard-code style mới và không thay cách lấy/chọn dữ liệu.
