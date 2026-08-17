# Phase 06 — Quiz, trang mở liên kết và placeholder

## Mục tiêu

Hoàn thiện các màn hình còn lại của Mini App bằng component chung mà không thay logic timer, kết quả, redirect hoặc external navigation.

## Khóa phạm vi UI-only

Không đổi quiz store/API, cách tính điểm, deadline, auto-submit, route state, external URL, `openWebview`/fallback hoặc nội dung “đang phát triển”.

## Quiz

Màn hình: `/quiz`, `/quiz-take`, `/quiz-result`.

- [ ] Topic/set card dùng shared card/badge.
- [ ] Question, option, progress và timer có hierarchy rõ; trạng thái selected/correct/error không chỉ dựa vào màu.
- [ ] Giữ `startAttempt`, `submitAttempt`, `attemptId`, `answers`, `timeLeft` và auto-submit nguyên vẹn.
- [ ] Modal xác nhận nộp bài giữ action/order và không phụ thuộc animation-end.
- [ ] Result giữ score/maxScore/time và back route như baseline.
- [ ] Không làm animation cản click hoặc timer.

## Trang mở liên kết

Màn hình: `/dvc`, `/ihanoi`, `/vneid`, `/ttdt`.

- [ ] Chuẩn hóa trạng thái đang mở, fallback/retry button và PageHeader.
- [ ] Giữ nguyên URL đích, `useEffect`, timeout/loading state và `openExternalUrl`.
- [ ] Không tự chuyển external URL thành iframe hoặc route nội bộ.

## Placeholder

Màn hình: `/education`, `/planning`, `/services`, `/social-security`, `/health`, `/profile`, wildcard.

- [ ] `ComingSoon` dùng shared empty-state.
- [ ] Giữ title và back behavior.
- [ ] Không biến screenshot hồ sơ thành tính năng profile nếu chưa có route/data/permission flow được duyệt.

## Validation

- [ ] Quiz timer/auto-submit/manual-submit cho cùng kết quả baseline.
- [ ] Route state thiếu vẫn xử lý đúng fallback hiện có.
- [ ] Bốn external target không đổi.
- [ ] ComingSoon back đúng và không bị bottom nav che.
- [ ] `npm run test`, `npm run typecheck`, `npm run build`.

## Tiêu chí hoàn thành

Mọi route Mini App hiện hữu đã nhận shared visual language mà không phát sinh feature hay behavior mới.

