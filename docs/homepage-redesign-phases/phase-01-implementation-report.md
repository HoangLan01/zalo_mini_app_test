# Báo cáo triển khai Phase 01 — Backend Article API Proxy

**Ngày thực hiện:** 2026-08-19  
**Trạng thái:** Hoàn thành phần code và kiểm thử tĩnh/tự động tại local  
**Phạm vi:** Chỉ Phase 01; chưa triển khai Phase 02 hoặc bất kỳ thay đổi frontend nào.

## Đã làm được

- Tạo `backend/src/services/article.service.ts`:
  - Tái sử dụng `getOAToken()` để lấy OA access token.
  - Gọi `GET https://openapi.zalo.me/v2.0/article/getslice` với `type=normal`, `offset` và `limit`.
  - Không ghi access token vào log hoặc phản hồi API.
  - Trả về `{ articles: [], total: 0 }` khi không có token, khi Zalo báo lỗi, hoặc khi phản hồi không có `data`.
- Tạo `backend/src/controllers/article.controller.ts`:
  - Chuẩn hóa `offset` về số nguyên không âm, mặc định `0`.
  - Giới hạn `limit` trong khoảng `1..20`, mặc định `10`.
  - Trả response theo envelope chung `{ success: true, data }` bằng `sendSuccess()`.
  - Chuyển lỗi ngoài dự kiến sang error middleware hiện có.
- Tạo route public `GET /api/articles` trong `backend/src/routes/article.routes.ts`.
- Đăng ký route trong `backend/src/app.ts` với `publicQuizRateLimiter` theo tài liệu Phase 01.
- Bổ sung 6 test tự động:
  - Không gọi Zalo khi thiếu OA token.
  - Gửi đúng token, `offset`, `limit` và `type=normal` tới Zalo OA API.
  - Fallback về danh sách rỗng khi Zalo trả mã lỗi.
  - Endpoint có thể truy cập không cần JWT và trả đúng envelope.
  - Chuẩn hóa giá trị âm/quá giới hạn.
  - Dùng giá trị mặc định khi query không phải số.

## Kết quả kiểm tra

| Kiểm tra                      | Kết quả                                                                                                 |
| ----------------------------- | ------------------------------------------------------------------------------------------------------- |
| `cd backend && npm run build` | Đạt — TypeScript biên dịch không lỗi                                                                    |
| Hai test suite mới            | Đạt — 6/6 test                                                                                          |
| Toàn bộ backend test suite    | Đạt — 15/15 suite, 149/149 test                                                                         |
| Prettier trên các file mới    | Đạt                                                                                                     |
| `npm run check:vi-encoding`   | Đạt — 147 file được kiểm tra                                                                            |
| `git diff --check`            | Đạt — không có whitespace error; Git chỉ cảnh báo quy đổi LF/CRLF cho `backend/src/app.ts` trên Windows |

## Chưa làm được / chưa xác minh

- Chưa hoàn tất smoke test bằng một tiến trình backend thật và `curl`/HTTP tới cổng local. Lần thử khởi chạy tiến trình nền bị chính sách môi trường chặn trước khi server được chạy. Route đã được kiểm tra ở cấp Express bằng Supertest.
- Chưa xác minh dữ liệu bài viết thật từ Zalo OA vì bước đó phụ thuộc database, OA token còn hiệu lực và kết nối tới Zalo Open API tại runtime.
- Chưa triển khai hoặc kiểm thử trên VPS/production.
- Chưa triển khai Phase 02, frontend API client, store, component tin tức hoặc thay đổi Trang chủ. Các phần này được giữ nguyên để chờ sự đồng ý của người dùng.

## File thuộc phần triển khai Phase 01

- `backend/src/services/article.service.ts`
- `backend/src/controllers/article.controller.ts`
- `backend/src/routes/article.routes.ts`
- `backend/src/app.ts`
- `backend/src/__tests__/services/article.service.test.ts`
- `backend/src/__tests__/integration/article.routes.test.ts`
- `docs/homepage-redesign-phases/phase-01-implementation-report.md`

## Kết luận

Phase 01 đã đáp ứng phạm vi code backend và các tiêu chí kiểm tra tự động tại local. Cần có xác nhận riêng trước khi bắt đầu Phase 02.
