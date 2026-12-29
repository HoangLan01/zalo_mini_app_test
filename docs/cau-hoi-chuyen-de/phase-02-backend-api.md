# Pha 02 — Schema và API chịu tải

Ngày hoàn thành local: 2026-08-28

## Mục tiêu

Tạo mô hình dữ liệu và API công khai riêng cho website “Câu hỏi chuyên đề”, không
phụ thuộc `User`, `zaloId`, JWT người dùng hoặc Zalo SDK. Một lượt làm gửi toàn bộ
đáp án trong một request và trả kết quả chi tiết ngay sau khi commit.

## Đã triển khai

### Dữ liệu

- Thêm bảy model độc lập: `Department`, `SpecialTopic`,
  `SpecialTopicQuestion`, `SpecialTopicOption`, `SpecialTopicParticipant`,
  `SpecialTopicAttempt` và `SpecialTopicAnswer`.
- Thêm enum trạng thái chuyên đề và lượt làm.
- Thêm index phục vụ danh sách chuyên đề, lọc participant/attempt và xếp hạng nội
  bộ về sau.
- Unique `(attemptId, questionId)` ngăn một câu hỏi bị ghi nhiều answer trong
  cùng lượt.
- `clientAttemptId` unique giúp retry thao tác bắt đầu không tạo hai attempt.
- Attempt lưu `topicVersion` để nộp/retry luôn dùng đúng answer key lúc bắt đầu.
- Participant lưu bản chụp tên đơn vị và chỉ lưu SHA-256 của access token.
- Migration: `20260828100000_special_topics_phase2`.

Migration mới chỉ được kiểm tra bằng Prisma schema/client ở local; chưa chạy vào
database production hoặc database VPS.

### API công khai

Base path: `/api/special-topics`.

| Method | Path                          | Xác thực          | Chức năng                                    |
| ------ | ----------------------------- | ----------------- | -------------------------------------------- |
| GET    | `/`                           | Không             | Danh sách chuyên đề mở/sắp mở                |
| GET    | `/departments`                | Không             | Danh mục đơn vị đang hoạt động               |
| GET    | `/:slug`                      | Không             | Metadata chuyên đề, không có đáp án          |
| POST   | `/:slug/participants`         | Không             | Đăng ký họ tên, đơn vị và consent            |
| POST   | `/:slug/attempts`             | Participant token | Tạo/khôi phục attempt theo `clientAttemptId` |
| GET    | `/attempts/:attemptId`        | Participant token | Khôi phục lượt hoặc trả kết quả đã nộp       |
| POST   | `/attempts/:attemptId/submit` | Participant token | Nộp toàn bộ bài một lần                      |
| GET    | `/attempts/:attemptId/result` | Participant token | Đọc lại kết quả chi tiết                     |

Token participant là chuỗi ngẫu nhiên 256 bit. API nhận token bằng
`Authorization: Bearer ...`; database chỉ lưu hash SHA-256. Middleware không gọi
JWT/Zalo user lookup.

### Nộp bài chịu retry/race

1. Xác minh attempt thuộc participant token.
2. Nạp answer key bất biến từ cache theo `topicId:version`.
3. Kiểm tra question/option và tính điểm ngoài transaction.
4. Trong transaction, conditional `updateMany` chỉ claim attempt `IN_PROGRESS`.
5. `createMany` ghi toàn bộ answer và snapshot nội dung.
6. Request thắng race trả kết quả vừa lưu; retry/request thua race đọc lại kết
   quả đã commit, không ghi đè.

Trước deadline, nộp thủ công phải đủ câu. Khi deadline do thời gian làm bài hoặc
thời điểm đóng chuyên đề đã qua, API chấp nhận phần đã làm và đánh dấu `EXPIRED`.
Deadline và `timeTaken` được tính bằng thời gian server.

Response kết quả có điểm, tổng điểm, thời gian, số câu đúng/sai và từng answer
với lựa chọn đã chọn, đáp án đúng, điểm nhận được và lời giải.

### Rate limit mạng dùng chung

- Global IP hiện có: 5.000 request/15 phút.
- Đăng ký participant: 1.000 request/IP/15 phút.
- Tạo attempt: limiter riêng 1.000 request/IP/15 phút.
- Submit: 1.000 request/IP/15 phút và 10 request/participant-token/15 phút.
- Token limiter dùng SHA-256 của token làm key, không giữ raw token trong key.

`QUESTION_APP_URL` đã được thêm vào CORS và env example. Giá trị production chưa
được đặt vì website/domain chưa được phát hành.

## Kiểm thử đã đạt

- Prisma schema validate: đạt.
- Prisma Client generate 5.22.0: đạt.
- TypeScript `npx tsc --noEmit`: đạt.
- Test trọng tâm: 3 suite, 22 test đạt.
- Toàn bộ Backend CI: 18 suite, 176 test đạt.
- Coverage riêng `specialTopic.service.ts`: 77,43% statement và 78,48% line.
- Compile vào output mới `.tmp-build-special-topic-phase2`: đạt và có
  `server.js`; thư mục tạm đã được xóa sau khi xác minh.
- Vietnamese encoding, env-example audit, Prettier và `git diff --check` được
  chạy ở bước kiểm tra cuối của pha.

`npm run build` ghi vào `backend/dist` hiện có bị Windows từ chối với `TS5033
EPERM`. Đây là file-lock của output cũ; cùng source đã compile thành công vào một
output mới. Không xóa hoặc ghi đè `backend/dist` của người dùng để né lỗi này.

## Chưa xác minh

- Chưa áp migration lên PostgreSQL local/staging/VPS.
- Chưa chạy API với PostgreSQL thật; test hiện dùng Prisma mock.
- Chưa có số liệu VPS từ script audit Pha 01.
- Chưa kiểm thử HTTPS/Nginx/PM2/PostgreSQL với 500 người và burst 300 submit;
  đây vẫn là Pha 05.
- Chưa có Admin để tạo dữ liệu hoặc nhập Excel; đây là Pha 03.
- Chưa có website React công khai; đây là Pha 04.

## Điểm dừng review

Pha 02 dừng tại đây. Trước Pha 03 cần review:

- Schema và migration có đúng phạm vi dữ liệu cần thu thập hay không.
- API public có giữ ranh giới không-Zalo hay không.
- Chính sách gửi một request, retry idempotent và hiển thị kết quả ngay.
- Rate limit có phù hợp bài kiểm thử 500 người dùng chung IP.

Không triển khai migration production hoặc bắt đầu Admin/Excel khi chưa được
phê duyệt Pha 02.
