# Báo cáo triển khai Phase 05 — CSS Theme, Cleanup & Automated Verification

**Ngày thực hiện:** 2026-08-19

**Trạng thái:** Hoàn thành CSS theme, cleanup và pipeline kiểm tra tự động tại local

**Phạm vi:** Hoàn thiện giao diện accordion Trang chủ và kiểm tra toàn bộ frontend/backend; không tạo route hoặc trang danh sách tin tức mới.

## Đã làm được

- Hoàn thiện theme Civic Horizon cho accordion Trang chủ trong `src/css/app.css`:
  - Accordion được tách thành từng card, có border, radius, surface và shadow theo token hiện có.
  - Header accordion cao tối thiểu 60 px, tiêu đề in hoa màu nâu cam, chevron nằm trong nền tròn nhẹ.
  - Trạng thái mở có nền/border riêng nhưng vẫn giữ `aria-expanded` làm trạng thái ngữ nghĩa chính.
  - Bổ sung bảy badge màu cho blue, red, green, yellow, purple, pink và orange.
  - Style `ListRow`, service icon và mũi tên bên trong panel.
  - Bổ sung hover chỉ trên thiết bị hỗ trợ hover, breakpoint dưới 360 px và reduced-motion.
  - Không dùng `:has()` để giữ khả năng tương thích tốt hơn với WebView cũ.
- Kiểm tra contrast cho bảy badge và tiêu đề:
  - Blue: 6.59:1.
  - Red: 5.30:1.
  - Green: 4.57:1.
  - Yellow: 4.51:1.
  - Purple: 5.92:1.
  - Pink: 5.14:1.
  - Orange: 4.52:1.
  - Tiêu đề accordion: 5.22:1.
- Cleanup CSS cũ:
  - Loại bỏ tổng cộng 135 selector của shortcut/grid cũ, public-service card, admin banner, explore grid và các modifier liên quan.
  - Kiểm tra lại source xác nhận các selector này không còn được JSX/TSX sử dụng.
  - Audit cuối không còn selector Trang chủ đã retired.
  - CSS production giảm từ khoảng 213.45 kB ở Phase 04 xuống 202.69 kB.
- Nâng cấp test Trang chủ:
  - Xác nhận “Dịch vụ công” và “Tiện ích công dân” có thể mở đồng thời.
  - Xác nhận `aria-expanded` chuyển sang `true`.
  - Xác nhận dịch vụ con xuất hiện sau khi mở panel.
  - Giữ các test navigation, external DVC, modal, OA chat, news và scroll restoration từ Phase 04.

## Ảnh hưởng từ review UI/UX

- Các màu foreground/background đều được đo thay vì chỉ đánh giá bằng mắt và đạt tối thiểu 4.5:1.
- Màu không phải tín hiệu duy nhất: mỗi nhóm luôn có icon, tiêu đề và expanded state.
- Touch target accordion 60 px và service row 60 px, vượt mức tối thiểu 44 px.
- Hover không được dùng làm cách tương tác duy nhất; trạng thái tap, focus và `aria-expanded` vẫn đầy đủ.
- Animation không quyết định state và được tắt khi `prefers-reduced-motion: reduce`.

## Kết quả kiểm tra

| Kiểm tra                          | Kết quả                                                                       |
| --------------------------------- | ----------------------------------------------------------------------------- |
| `npm run typecheck`               | Đạt — không có lỗi TypeScript/JSX                                             |
| `npm run test`                    | Đạt — 13/13 file, 68/68 test                                                  |
| `cd backend && npm run build`     | Đạt — backend TypeScript build thành công                                     |
| `npm run build`                   | Đạt — frontend production build thành công                                    |
| `npm run check:vi-encoding`       | Đạt — 151 file source/configuration                                           |
| Prettier cho CSS và test Phase 05 | Đạt                                                                           |
| `git diff --check`                | Đạt — không có whitespace error; chỉ có cảnh báo LF/CRLF của Git trên Windows |
| Audit selector CSS cũ             | Đạt — không còn selector retired                                              |

Build vẫn cảnh báo JavaScript chunk lớn hơn 500 kB. Đây là cảnh báo không chặn build và tối ưu bundle không nằm trong phạm vi Phase 05.

## Chưa làm được / chưa xác minh

- Chưa thực hiện visual smoke test tại 360/390/430/768 px, landscape, Zalo Simulator hoặc thiết bị thật vì phiên làm việc không có browser kết nối.
- Chưa xác minh dữ liệu bài viết Zalo OA thật trên màn hình hoặc triển khai VPS/production.
- Nút “Xem tất cả” của “Tin tức tổng hợp” vẫn chuyển tới `/events` theo tài liệu Phase 04. Dự án chưa có route `/news`; Phase 05 không định nghĩa việc tạo trang tin tức mới nên vấn đề ngữ nghĩa này chưa được thay đổi.
- Chưa kiểm tra dark mode vì ứng dụng hiện không có theme dark được khai báo cho Trang chủ.

## File thuộc phần triển khai Phase 05

- `src/css/app.css`
- `src/__tests__/pages/index-page.test.tsx`
- `docs/homepage-redesign-phases/phase-05-implementation-report.md`

## Kết luận

Phase 05 đã hoàn tất theme bảy nhóm accordion, cleanup CSS Trang chủ cũ và pipeline kiểm tra được yêu cầu. Toàn bộ chuỗi Phase 01–05 đã được triển khai tại local; các bước còn lại là visual/device QA, kiểm tra OA/VPS thật và quyết định sản phẩm cho trang “Xem tất cả” tin tức.
