# Báo cáo triển khai Phase 04 — Tái cấu trúc Trang chủ với Accordion

**Ngày thực hiện:** 2026-08-19

**Trạng thái:** Hoàn thành code tích hợp, kiểm thử tự động và production build tại local

**Phạm vi:** Tích hợp bảy nhóm accordion và `NewsSection` vào Trang chủ; chưa triển khai CSS category theming/cleanup của Phase 05.

## Đã làm được

- Cập nhật `src/pages/index/index.tsx`:
  - Giữ nguyên header topbar, hero banner 2048 × 768 không crop, citizen card, modal phản ánh, footer và dữ liệu người dùng dùng chung.
  - Loại bỏ ba khối shortcut/grid cũ và admin banner theo yêu cầu Phase 04.
  - Khai báo cấu hình typed cho 7 nhóm và 20 dịch vụ con.
  - Render các nhóm bằng `AccordionGroup` và từng dịch vụ bằng `ListRow`.
  - Mở sẵn “Thao tác nhanh”; sáu nhóm còn lại đóng mặc định.
  - Cho phép mở/đóng độc lập nhiều accordion, với `aria-expanded`, `aria-controls` và region label từ component dùng chung.
  - Giữ modal chọn loại phản ánh và hai navigation state `FIELD`/`SERVICE_ATTITUDE`.
  - Giữ handler OA chat cùng URL fallback hiện có.
  - Mở Cổng DVC Quốc gia bằng `openExternalUrl('https://dichvucong.gov.vn')`.
  - Giữ `navigateFromHome()` và cơ chế lưu vị trí cuộn trước khi chuyển route.
  - Giữ navigation state `{ title }` cho các route cũ đã dùng state; `/booking` vẫn điều hướng không kèm state như trước.
  - Gọi `useNewsStore().fetchArticles()` khi Trang chủ mount.
  - Render `NewsSection` ngay sau danh sách accordion; “Xem tất cả” chuyển tới `/events`.
- Cập nhật test Trang chủ:
  - Xác nhận đủ 7 category và trạng thái mở mặc định.
  - Xác nhận đóng/mở “Thao tác nhanh”.
  - Kiểm tra 20 service action/route, external DVC và “Xem tất cả”.
  - Kiểm tra modal phản ánh, OA chat/fallback, lưu/khôi phục scroll và tải tin tức.
  - Xác nhận admin banner cũ không còn render.
- Cập nhật test chia sẻ user Profile/Home để mock news data layer, tránh request mạng ngoài ý muốn trong unit test.
- Cập nhật marker `scripts/check-vietnamese-encoding.mjs`:
  - Bỏ marker “Khám phá thêm” đã bị Phase 04 loại bỏ.
  - Kiểm tra “Thao tác nhanh” trong Trang chủ.
  - Kiểm tra “Tin tức tổng hợp” và empty state trong `NewsSection.tsx`.

## Ảnh hưởng từ review UI/UX

- Dùng `AccordionGroup`/`ListRow` semantic thay vì tự tạo vùng click bằng `div`.
- Các accordion công bố trực tiếp expanded state và liên kết trigger/panel cho screen reader.
- Chỉ giữ state thực sự cần thiết là danh sách ID đang mở; item render được derive từ cấu hình.
- Không phụ thuộc animation-end để cập nhật trạng thái accordion.
- Giữ phần thao tác nhanh ở đầu và mở sẵn để giảm số lần chạm trên mobile.

## Kết quả kiểm tra

| Kiểm tra                                     | Kết quả                                                                       |
| -------------------------------------------- | ----------------------------------------------------------------------------- |
| Test mục tiêu Trang chủ/Profile/NewsSection  | Đạt — 3/3 file, 13/13 test                                                    |
| `npm run typecheck`                          | Đạt — không có lỗi TypeScript/JSX                                             |
| `npm run test`                               | Đạt — 13/13 file, 68/68 test                                                  |
| `npm run build`                              | Đạt — Vite production build thành công                                        |
| `npm run check:vi-encoding`                  | Đạt — 151 file source/configuration                                           |
| Prettier cho Trang chủ và các test chỉnh sửa | Đạt                                                                           |
| `git diff --check`                           | Đạt — không có whitespace error; chỉ có cảnh báo LF/CRLF của Git trên Windows |
| Khởi chạy Vite local tại `127.0.0.1:4173`    | Đạt — dev server khởi chạy được và đã được dừng sau kiểm tra                  |

Build vẫn cảnh báo JavaScript chunk lớn hơn 500 kB. Đây là cảnh báo không chặn build và không thuộc phạm vi Phase 04.

## Chưa làm được / chưa xác minh

- Chưa kiểm tra trực quan Trang chủ trong browser vì phiên làm việc không có in-app browser, Chrome hoặc Edge nào kết nối; danh sách browser khả dụng trả về rỗng.
- Chưa smoke test thực tế ở 360/390/430/768 px, landscape, Zalo Simulator hoặc thiết bị thật.
- Chưa xác minh dữ liệu Zalo OA thật trên màn hình; nếu backend/OA trả danh sách rỗng, component hiển thị empty state trung thực.
- Chưa triển khai hoặc kiểm thử trên VPS/production.
- Chưa áp dụng màu riêng cho 7 category hoặc cleanup CSS cũ; đây là phạm vi Phase 05.
- Chưa bắt đầu Phase 05; cần người dùng đồng ý riêng.

## File thuộc phần triển khai Phase 04

- `src/pages/index/index.tsx`
- `src/__tests__/pages/index-page.test.tsx`
- `src/__tests__/pages/profile-home-user-sharing.test.tsx`
- `scripts/check-vietnamese-encoding.mjs`
- `docs/homepage-redesign-phases/phase-04-implementation-report.md`

## Kết luận

Phase 04 đã đưa bảy accordion và khối tin tức lên cây render thật của Trang chủ, đồng thời bảo toàn modal phản ánh, OA chat, navigation state, banner/citizen card và scroll restoration. Các kiểm tra type, test, build và encoding tại local đều đạt. Công việc dừng tại Phase 04 để chờ xác nhận trước khi triển khai Phase 05.
