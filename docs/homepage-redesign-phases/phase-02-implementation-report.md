# Báo cáo triển khai Phase 02 — Frontend API Client & State Store

**Ngày thực hiện:** 2026-08-19

**Trạng thái:** Hoàn thành code và kiểm thử local

**Phạm vi:** Chỉ data layer của Phase 02; chưa triển khai component hoặc giao diện Phase 03.

## Đã làm được

- Cập nhật `src/services/api.ts`:
  - Khai báo và export interface `Article` theo dữ liệu từ backend Phase 01.
  - Thêm `fetchArticles(offset = 0, limit = 10)` gọi public endpoint `/api/articles`.
  - Không gọi luồng đăng nhập Zalo và không gắn JWT cho request tin tức công khai.
  - Tái sử dụng `readApiResponse<T>()` để mở API envelope và giữ cách xử lý lỗi thống nhất.
- Tạo `src/store/newsStore.ts`:
  - Quản lý `articles`, `isLoading` và `error` bằng Zustand.
  - Tải 10 bài viết đầu tiên qua `fetchArticles(0, 10)`.
  - Xóa lỗi cũ khi bắt đầu request mới.
  - Cập nhật loading state ở cả nhánh thành công và thất bại.
  - Giữ lại danh sách bài viết đã cache nếu lần tải tiếp theo thất bại.
  - Xử lý rejection kiểu `unknown` và cung cấp thông báo tiếng Việt dự phòng.
- Bổ sung 7 test mới:
  - API client tạo đúng URL với `offset` và `limit`.
  - Request bài viết không có Authorization header.
  - API client chuyển tiếp thông báo lỗi từ envelope.
  - Store có initial state đúng.
  - Store tải và lưu danh sách bài viết thành công.
  - Store quản lý loading/error và giữ cache khi request lỗi.
  - Store dùng thông báo dự phòng cho rejection không phải `Error`.

## Kết quả kiểm tra

| Kiểm tra                                      | Kết quả                                                                       |
| --------------------------------------------- | ----------------------------------------------------------------------------- |
| `npm run typecheck`                           | Đạt — TypeScript không có lỗi                                                 |
| Hai test suite liên quan                      | Đạt — 11/11 test, gồm 7 test mới và 4 test API hiện có                        |
| `npm run test`                                | Đạt — 12/12 file, 61/61 test                                                  |
| `npm run build`                               | Đạt — Vite production build thành công                                        |
| `npm run check:vi-encoding`                   | Đạt — 149 file source/configuration                                           |
| Prettier trên file mới và file test chỉnh sửa | Đạt                                                                           |
| `git diff --check`                            | Đạt — không có whitespace error; chỉ có cảnh báo LF/CRLF của Git trên Windows |

Build vẫn có cảnh báo chunk JavaScript lớn hơn 500 kB. Đây là cảnh báo hiệu năng đã tồn tại ở cấp bundle, không làm build thất bại và không thuộc phạm vi Phase 02.

## Chưa làm được / chưa xác minh

- Chưa kết nối `useNewsStore` với component hoặc Trang chủ; đây là phạm vi Phase 03/04.
- Chưa hiển thị loading, error, empty state hoặc danh sách bài viết trên giao diện.
- Chưa thực hiện browser/Zalo Simulator/device smoke test vì Phase 02 chưa có UI consumer.
- Chưa xác minh request end-to-end với backend chạy thật và dữ liệu Zalo OA thật; các contract API/store đã được kiểm tra bằng mock và unit test.
- Chưa triển khai hoặc kiểm thử trên VPS/production.
- Chưa bắt đầu Phase 03; cần người dùng đồng ý riêng.

## File thuộc phần triển khai Phase 02

- `src/services/api.ts`
- `src/store/newsStore.ts`
- `src/__tests__/services/api.test.ts`
- `src/__tests__/store/newsStore.test.ts`
- `docs/homepage-redesign-phases/phase-02-implementation-report.md`

## Kết luận

Phase 02 đã hoàn thành data contract, public API client và Zustand store cho tin tức. Các kiểm tra type, test, build, format và encoding tại local đều đạt. Công việc dừng tại Phase 02 để chờ xác nhận trước khi triển khai Phase 03.
