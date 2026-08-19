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

- [x] Dùng FormField chung với label, helper, required, error và focus state.
- [x] Chuẩn hóa list card, status badge, empty/loading/error và sticky CTA.
- [x] Giữ content inset để CTA/bottom nav không che field cuối.
- [x] Loading button không đổi chiều cao và vẫn ngăn double-submit.
- [x] Không dùng màu là tín hiệu duy nhất cho trạng thái.
- [ ] Kiểm tra keyboard mobile, text scale và focus không bị sticky UI che.

## Phản ánh

- [x] Giữ tab `mine`/các tab hiện có và type state khi đi create/back.
- [x] Giữ `chooseImage`, `authorize`, `getLocation`, `uploadFeedbackImages` đúng thời điểm và thứ tự.
- [x] Giữ giới hạn ảnh, category, location, score, phone và payload hiện tại.
- [x] Gallery/detail không đổi URL ảnh hoặc mapping status.

## Lịch hẹn

- [x] Giữ category/date/time formatting và validation hiện tại.
- [x] Giữ create/cancel endpoint, confirm và navigation replace.
- [x] Phân biệt rõ trạng thái lịch bằng badge text + màu/token.

## Đánh giá

- [x] Giữ rating, unit, phone, content, image và submit flow.
- [x] Giữ bot OA draggable/click behavior; chỉ thay skin/hit area nếu không đổi gesture semantics.
- [x] Cung cấp visible button alternative nếu gesture drag gây khó dùng, nhưng chỉ nối vào handler OA đã có.

## Validation

- [x] So sánh request body trước/sau cho submit phản ánh hiện trường và đặt lịch bằng regression test.
- [ ] Upload ảnh, lấy vị trí, permission denied, submit success/error đều đúng baseline.
- [x] Giữ nguyên cancel endpoint và route replace; route replace đã có regression test.
- [ ] Test field dài, lỗi validation, loading, data rỗng và API lỗi.
- [x] `npm run test`, `npm run typecheck`, `npm run build`.

## Kết quả triển khai 2026-08-18

- Sáu route Phase 05 đã dùng `AppShell`, semantic card/badge/state, form controls chung và CTA có loading state ổn định.
- Regression suite hiện có 42 test đạt; hai test Phase 05 khóa request body của phản ánh hiện trường và đặt lịch cùng navigation state/replace.
- `npm run check:vi-encoding` và `git diff --check` đạt. Production build đạt; cảnh báo chunk lớn hơn 500 kB là cảnh báo có sẵn và không thuộc phạm vi UI-only.
- Chưa có Browser được kết nối trong phiên để smoke test visual. Các mục keyboard mobile/text scale, upload ảnh, permission vị trí, cancel runtime, OA drag/click và các viewport 360/390/430/768 px vẫn phải xác minh trên Browser/Zalo Simulator hoặc thiết bị thật trước khi khóa Phase 09.

## Tiêu chí hoàn thành

Các workflow nhìn đồng nhất với design system, dễ thao tác hơn nhưng tạo ra cùng request, cùng navigation và cùng kết quả nghiệp vụ.
