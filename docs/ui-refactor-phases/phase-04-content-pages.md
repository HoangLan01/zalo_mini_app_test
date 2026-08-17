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

- [ ] Áp dụng PageHeader/shell chung.
- [ ] Chuẩn hóa featured card, media card, metadata, category/status badge và empty/loading/error.
- [ ] Giữ nguyên `activeStatus` và filter upcoming/ongoing/past.
- [ ] Giữ nguyên URL/query `id`, navigation state và fallback lấy detail.
- [ ] Giữ nguyên DOMPurify và cách render rich HTML sự kiện.
- [ ] Search di tích giữ nguyên state/filter; chỉ đổi field container và result layout.
- [ ] Ảnh thumbnail/detail có aspect-ratio, object-fit, placeholder và alt phù hợp.
- [ ] Nội dung dài có line-height/measure hợp lý; URL/token dài được wrap an toàn.
- [ ] Empty state có CTA chỉ khi handler tương ứng đã tồn tại.

## Validation

- [ ] List → detail → back giữ đúng item/filter/scroll theo baseline.
- [ ] Event HTML đã sanitize vẫn render đúng heading/list/image/link.
- [ ] Search di tích trả cùng kết quả trước và sau refactor.
- [ ] Kiểm tra ảnh thiếu, text rất dài và data rỗng.
- [ ] `npm run test`, `npm run typecheck`, `npm run build`.

## Tiêu chí hoàn thành

Toàn bộ trang content dùng shared patterns, không hard-code style mới và không thay cách lấy/chọn dữ liệu.

