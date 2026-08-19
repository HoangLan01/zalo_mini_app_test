# Phase 06 — Quiz, trang mở liên kết và placeholder

## Mục tiêu

Hoàn thiện các màn hình còn lại của Mini App bằng component chung mà không thay logic timer, kết quả, redirect hoặc external navigation.

## Khóa phạm vi UI-only

Không đổi quiz store/API, cách tính điểm, deadline, auto-submit, route state, external URL, `openWebview`/fallback hoặc nội dung “đang phát triển”.

## Quiz

Màn hình: `/quiz`, `/quiz-take`, `/quiz-result`.

- [x] Topic/set card dùng shared card/badge.
- [x] Question, option, progress và timer có hierarchy rõ; trạng thái selected/correct/error không chỉ dựa vào màu.
- [x] Giữ `startAttempt`, `submitAttempt`, `attemptId`, `answers`, `timeLeft` và auto-submit nguyên vẹn.
- [x] Modal xác nhận nộp bài giữ action/order và không phụ thuộc animation-end.
- [x] Result giữ score/maxScore/time và back route như baseline.
- [x] Không làm animation cản click hoặc timer.

## Trang mở liên kết

Màn hình: `/dvc`, `/ihanoi`, `/vneid`, `/ttdt`.

- [x] Chuẩn hóa trạng thái đang mở, fallback/retry button và PageHeader.
- [x] Giữ nguyên URL đích, `useEffect`, timeout/loading state và `openExternalUrl`.
- [x] Không tự chuyển external URL thành iframe hoặc route nội bộ.

## Placeholder

Màn hình: `/education`, `/planning`, `/services`, `/social-security`, `/health`, `/profile`, wildcard.

- [x] `ComingSoon` dùng shared empty-state.
- [x] Giữ title và back behavior.
- [x] Không biến screenshot hồ sơ thành tính năng profile nếu chưa có route/data/permission flow được duyệt.

## Validation

- [x] Quiz timer/deadline và manual-submit được khóa bằng regression test; nhánh auto-submit được giữ nguyên mã baseline.
- [x] Route state thiếu vẫn xử lý đúng fallback hiện có.
- [x] Bốn external target không đổi.
- [x] ComingSoon back đúng và không bị bottom nav che.
- [x] `npm run test`, `npm run typecheck`, `npm run build`.

## Tiêu chí hoàn thành

Mọi route Mini App hiện hữu đã nhận shared visual language mà không phát sinh feature hay behavior mới.

## Kết quả triển khai

- Ba màn hình quiz đã dùng `AppShell`, card, badge, button, state và modal dùng chung; option có `aria-pressed`, dấu kiểm và nhãn “Đã chọn”, còn phần xem lại kết quả có nhãn “Đúng”/“Chưa đúng”.
- Bốn trang external dùng chung presentation state nhưng vẫn giữ `useEffect`, timeout 2 giây, retry handler và URL đích tại từng page.
- `ComingSoon` tiếp tục dùng shared empty-state, giữ nguyên title và `navigate(-1)`; phần nội dung chừa khoảng cho bottom navigation và safe area.
- Regression suite hiện có 48 test đạt; sáu test Phase 06 khóa topic/set navigation, submit payload, timer/progress, result/back route, bốn external URL và placeholder back behavior.
- Static validation đạt: typecheck, 48 test, production build, Vietnamese encoding audit và `git diff --check`. Cảnh báo chunk Vite trên 500 kB vẫn là cảnh báo không chặn và nằm ngoài phạm vi UI-only của phase này.
