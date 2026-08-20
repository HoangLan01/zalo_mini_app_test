# Báo cáo triển khai Phase 03 — NewsSection Component & News Layout

**Ngày thực hiện:** 2026-08-19

**Trạng thái:** Hoàn thành code component, CSS và kiểm thử tự động tại local

**Phạm vi:** Chỉ component `NewsSection` và style liên quan; chưa tích hợp vào Trang chủ hoặc triển khai Phase 04.

## Đã làm được

- Tạo `src/components/NewsSection.tsx`:
  - Hiển thị header “Tin tức tổng hợp”, icon SVG và nút “Xem tất cả”.
  - Hiển thị bài đầu tiên dưới dạng featured card tỷ lệ 16:9 với gradient tối, badge, tiêu đề và ngày đăng.
  - Hiển thị các bài còn lại dưới dạng row card với thumbnail 96 × 80 px, badge, tiêu đề hai dòng và ngày đăng.
  - Chuẩn hóa timestamp dạng giây hoặc mili-giây về `DD/MM/YYYY` theo múi giờ Việt Nam.
  - Mở chính xác `article.share_url` bằng `openExternalUrl()` khi chọn bài viết.
  - Hiển thị ba skeleton khi đang tải và cung cấp trạng thái `role="status"` cho screen reader.
  - Hiển thị empty state trung thực khi không có bài viết.
- Bổ sung 311 dòng style có phạm vi `.news-*` vào cuối `src/css/app.css`:
  - Dùng các token màu, khoảng cách, radius, shadow và focus ring hiện có.
  - Có featured overlay, row layout, line clamp, skeleton, empty state và breakpoint tablet.
  - Có trạng thái hover chỉ cho thiết bị hỗ trợ hover, pressed state cho cảm ứng và focus-visible cho bàn phím.
  - Nút “Xem tất cả” và các article card có vùng tương tác phù hợp; card list có chiều cao tối thiểu 104 px.
  - Skeleton tuân thủ `prefers-reduced-motion`.
- Bổ sung 5 test component:
  - Loading state và số lượng skeleton.
  - Empty state không tạo bài viết giả.
  - Featured/list article, alt text và định dạng ngày.
  - Mở đúng URL của từng bài viết.
  - Trạng thái enabled/disabled và callback của “Xem tất cả”.

## Điều chỉnh so với mã dự kiến trong tài liệu

- Không dùng ba bài viết demo tự tạo khi `articles` rỗng. Trong ứng dụng dịch vụ công, nội dung demo có thể bị hiểu nhầm là tin chính thức; component hiển thị empty state thay thế.
- Dùng `<button type="button">` cho article card thay vì `<article onClick>`, nhờ đó hỗ trợ bàn phím và có accessible name mặc định.
- Không dùng emoji đồng hồ; toàn bộ icon là SVG cùng ngôn ngữ nét vẽ.
- Nút “Xem tất cả” bị disable khi không có `onViewAll`, tránh hiển thị một control trông có thể thao tác nhưng không thực hiện hành động.
- Màu metadata ở list dùng `--color-text-secondary` thay vì muted token để tăng khả năng đọc đối với chữ 12 px.

Các điều chỉnh này xuất phát từ review accessibility/touch/responsive của skill `ui-ux-pro-max` và không thay đổi API, store, route hoặc SDK contract.

## Kết quả kiểm tra

| Kiểm tra                                          | Kết quả                                                                       |
| ------------------------------------------------- | ----------------------------------------------------------------------------- |
| `npm run typecheck`                               | Đạt — không có lỗi TypeScript/JSX                                             |
| Test riêng `NewsSection`                          | Đạt — 5/5 test                                                                |
| `npm run test`                                    | Đạt — 13/13 file, 66/66 test                                                  |
| `npm run build`                                   | Đạt — Vite production build thành công                                        |
| `npm run check:vi-encoding`                       | Đạt — 151 file source/configuration                                           |
| Prettier cho component, test và toàn bộ `app.css` | Đạt                                                                           |
| `git diff --check`                                | Đạt — không có whitespace error; chỉ có cảnh báo LF/CRLF của Git trên Windows |

Build vẫn cảnh báo JavaScript chunk lớn hơn 500 kB. Đây là cảnh báo không chặn build và không thuộc phạm vi component Phase 03.

## Chưa làm được / chưa xác minh

- Chưa mount `NewsSection` vào Trang chủ; việc này thuộc Phase 04.
- Chưa nối trực tiếp component với `useNewsStore`; Phase 03 giữ component độc lập qua props theo tài liệu.
- Chưa thực hiện visual smoke test tại 360/390/430/768 px, landscape, Zalo Simulator hoặc thiết bị thật vì component chưa có route/page consumer để hiển thị độc lập.
- Chưa xác minh ảnh và dữ liệu thật từ Zalo OA trong browser/device.
- Chưa triển khai hoặc kiểm thử trên VPS/production.
- Chưa bắt đầu Phase 04; cần người dùng đồng ý riêng.

## File thuộc phần triển khai Phase 03

- `src/components/NewsSection.tsx`
- `src/css/app.css`
- `src/__tests__/components/NewsSection.test.tsx`
- `docs/homepage-redesign-phases/phase-03-implementation-report.md`

## Kết luận

Phase 03 đã hoàn thành component tin tức độc lập, các trạng thái loading/empty, layout featured/list và tương tác mở bài viết. Kiểm tra type, test, build, format và encoding tại local đều đạt. Công việc dừng tại Phase 03 để chờ xác nhận trước khi triển khai Phase 04.
