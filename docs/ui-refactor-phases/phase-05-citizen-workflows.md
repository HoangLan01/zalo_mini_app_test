# Phase 05 — Luồng công dân: Phản ánh, lịch hẹn và đánh giá

## Mục tiêu

Refactor các form/list/detail nghiệp vụ thành giao diện dễ đọc, touch-safe và nhất quán mà không thay quy trình xử lý.

## Khóa phạm vi UI-only

Không đổi endpoint, payload, validation, quyền vị trí/ảnh, upload, snackbar, trạng thái submit, cancel, navigation hoặc OA chat. Không yêu cầu permission sớm hơn hành động người dùng hiện tại.

## Màn hình

- Phản ánh: `/feedback`, `/feedback-create`, `/feedback-detail`.
- Đánh giá: `/rating`.
- Lịch hẹn: `/booking`, `/booking-create`.

## Công việc chung

- [ ] Dùng FormField chung với label, helper, required, error và focus state.
- [ ] Chuẩn hóa list card, status badge, empty/loading/error và sticky CTA.
- [ ] Giữ content inset để CTA/bottom nav không che field cuối.
- [ ] Loading button không đổi chiều cao và vẫn ngăn double-submit.
- [ ] Không dùng màu là tín hiệu duy nhất cho trạng thái.
- [ ] Kiểm tra keyboard mobile, text scale và focus không bị sticky UI che.

## Phản ánh

- [ ] Giữ tab `mine`/các tab hiện có và type state khi đi create/back.
- [ ] Giữ `chooseImage`, `authorize`, `getLocation`, `uploadFeedbackImages` đúng thời điểm và thứ tự.
- [ ] Giữ giới hạn ảnh, category, location, score, phone và payload hiện tại.
- [ ] Gallery/detail không đổi URL ảnh hoặc mapping status.

## Lịch hẹn

- [ ] Giữ category/date/time formatting và validation hiện tại.
- [ ] Giữ create/cancel endpoint, confirm và navigation replace.
- [ ] Phân biệt rõ trạng thái lịch bằng badge text + màu/token.

## Đánh giá

- [ ] Giữ rating, unit, phone, content, image và submit flow.
- [ ] Giữ bot OA draggable/click behavior; chỉ thay skin/hit area nếu không đổi gesture semantics.
- [ ] Cung cấp visible button alternative nếu gesture drag gây khó dùng, nhưng chỉ nối vào handler OA đã có.

## Validation

- [ ] So sánh request body trước/sau cho từng submit.
- [ ] Upload ảnh, lấy vị trí, permission denied, submit success/error đều đúng baseline.
- [ ] Cancel booking và route replace đúng baseline.
- [ ] Test field dài, lỗi validation, loading, data rỗng và API lỗi.
- [ ] `npm run test`, `npm run typecheck`, `npm run build`.

## Tiêu chí hoàn thành

Các workflow nhìn đồng nhất với design system, dễ thao tác hơn nhưng tạo ra cùng request, cùng navigation và cùng kết quả nghiệp vụ.

