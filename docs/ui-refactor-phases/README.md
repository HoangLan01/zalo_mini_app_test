# Kế hoạch refactor toàn bộ giao diện Civic Horizon

## 1. Mục tiêu

Bộ tài liệu này chia việc refactor giao diện thành các phase độc lập, theo thứ tự:

`baseline → design tokens → component dùng chung → màn hình Mini App → Admin → kiểm tra tổng thể`

Nguồn thiết kế chính:

- `new_design/tong_the.md` và các file Markdown còn lại trong `new_design/`.
- `images/new_images/giao_dien1.jpg` đến `giao_dien12.jpg`.
- `images/new_images/trong_dong.png`.
- Source hiện tại trong `src/`, `admin/src/` dùng để xác định route, hành vi và phạm vi không được thay đổi.

## 2. Kết luận sau khi đọc nguồn thiết kế

- 9 file Markdown trong `new_design/` có cùng SHA-256 và cùng nội dung. Chúng được xem là một đặc tả hệ thống chung, không phải 9 đặc tả màn hình khác nhau.
- Hướng thẩm mỹ là Civic Horizon: hành chính hiện đại, đỏ di sản, vàng uy tín, nền sáng lạnh, card trắng, bo góc 12–16px, glassmorphism tiết chế và texture trống đồng.
- Mockup `giao_dien1`–`giao_dien8` mô tả các đoạn khác nhau của trang chủ dài: hero/banner, dịch vụ công, nhóm tiện ích dạng accordion, tin tức, báo điện tử và địa chỉ cơ quan.
- Mockup `giao_dien9`–`giao_dien10` mô tả màn “Tổng quan toàn xã”.
- Mockup `giao_dien11`–`giao_dien12` mô tả hai trạng thái của màn cá nhân: chưa cấp quyền và đã có dữ liệu người dùng.
- Code hiện tại chưa có route “Tổng hợp”; `BottomNav` chỉ có Trang chủ và Nhắn tin OA; `/profile` đang dùng `ComingSoon`. Vì vậy không được tự ý thêm route, đổi IA hoặc thay hành vi chỉ để giống mockup.
- `docs/design-system.md` hiện là tài liệu untracked theo palette xanh cũ. Không ghi đè file này. Phase 01 sẽ tạo/migrate nguồn token đỏ–vàng trong code sau khi được duyệt.

## 3. Khóa phạm vi áp dụng cho mọi phase

Mỗi phase chỉ được thay đổi cách hệ thống hiển thị và bố trí giao diện:

- Được phép: CSS, design token, className, markup trình bày, component presentational, icon/ảnh, responsive layout, trạng thái hiển thị loading/empty/error hiện có, accessibility và visual test.
- Không được phép: thay endpoint, payload, response mapping, Prisma/database, authentication, authorization, permission flow Zalo, store contract, validation nghiệp vụ, timer, submit/cancel behavior, route path, navigation semantics, analytics, environment variable hoặc deployment topology.
- Không tự thêm tính năng có trong mockup nhưng chưa có trong hệ thống.
- Không đổi chữ nghiệp vụ, số liệu, link đích hoặc trạng thái nghiệp vụ nếu chưa có yêu cầu riêng.
- Không chỉnh `backend/` trong chuỗi phase UI này.

Nếu một thay đổi giao diện cần can thiệp logic, dừng phase và tách thành yêu cầu khác để người dùng phê duyệt.

## 4. Thứ tự phase

| Phase | File | Phạm vi chính | Phụ thuộc |
| --- | --- | --- | --- |
| 00 | [phase-00-baseline-and-contract.md](phase-00-baseline-and-contract.md) | Baseline, inventory, khóa hành vi | Không |
| 01 | [phase-01-design-tokens-and-assets.md](phase-01-design-tokens-and-assets.md) | Token 3 lớp, font, ảnh, icon | Phase 00 |
| 02 | [phase-02-shared-components-and-shell.md](phase-02-shared-components-and-shell.md) | Header, nav, card, form, state chung | Phase 01 |
| 03 | [phase-03-home-page.md](phase-03-home-page.md) | Trang chủ `/` theo mockup 1–8 | Phase 02 |
| 04 | [phase-04-content-pages.md](phase-04-content-pages.md) | Sự kiện và di tích | Phase 02 |
| 05 | [phase-05-citizen-workflows.md](phase-05-citizen-workflows.md) | Phản ánh, lịch hẹn, đánh giá | Phase 02 |
| 06 | [phase-06-quiz-external-and-placeholder-pages.md](phase-06-quiz-external-and-placeholder-pages.md) | Quiz, redirect, ComingSoon | Phase 02 |
| 07 | [phase-07-top-level-summary-and-profile.md](phase-07-top-level-summary-and-profile.md) | Tổng hợp/Cá nhân trong giới hạn route hiện có | Phase 02–06 |
| 08 | [phase-08-admin-interface.md](phase-08-admin-interface.md) | Toàn bộ giao diện Admin | Phase 01–02 |
| 09 | [phase-09-system-wide-qa.md](phase-09-system-wide-qa.md) | Regression, responsive, accessibility, visual QA | Phase 03–08 |

Chỉ bắt đầu phase tiếp theo khi checklist và tiêu chí hoàn thành của phase trước đã đạt.

## 5. Ma trận nguồn hình ảnh

| Nguồn | Áp dụng | Không được suy diễn |
| --- | --- | --- |
| `giao_dien1` | Header/hero, banner, dịch vụ công, carousel | Không tự thêm dịch vụ hoặc link mới |
| `giao_dien2`–`giao_dien3` | Tin/truyền thông, báo điện tử, địa chỉ cơ quan | Không thay API tin tức hoặc dữ liệu địa chỉ |
| `giao_dien4`–`giao_dien8` | Accordion nhóm tiện ích và lưới shortcut | Không tạo tính năng chưa có route/handler |
| `giao_dien9`–`giao_dien10` | Ngôn ngữ visual cho số liệu, map, card chi tiết | Không thêm route/data tổng hợp |
| `giao_dien11`–`giao_dien12` | Hai trạng thái UI hồ sơ/quyền Zalo | Không tự gọi permission khi vào app |
| `trong_dong.png` | Texture nền/overlay có opacity thấp | Không dùng làm nền gây giảm tương phản |

## 6. Quy tắc nghiệm thu chung

- Diff của mỗi phase chỉ chứa file UI đã liệt kê trong phase đó.
- `git diff --check`, `npm run typecheck`, `npm run build` và test liên quan phải đạt.
- Không có thay đổi trong `backend/`, Prisma, API contract, route path hoặc store public interface.
- Kiểm tra tối thiểu ở 360, 375, 390, 430 và 768px; Admin thêm 1024 và 1440px.
- Không có horizontal scroll; fixed header/nav/CTA không che nội dung hoặc focus.
- Text thường đạt contrast tối thiểu 4.5:1; control/focus indicator đạt 3:1.
- Vùng chạm Mini App tối thiểu 44×44 CSS px; trạng thái focus/pressed/disabled/loading rõ ràng.
- Tôn trọng `prefers-reduced-motion`; ảnh có kích thước/aspect ratio ổn định để hạn chế CLS.
- Build/typecheck là kiểm tra tĩnh, không thay thế kiểm tra trong Zalo Simulator và thiết bị thật.

## 7. Cách triển khai từng phase

1. Đọc lại file phase và các file nguồn được liệt kê.
2. Chụp/ghi baseline của màn hình và hành vi trước khi sửa.
3. Kiểm tra `git status --short`; bảo toàn thay đổi có sẵn của người dùng.
4. Chỉ sửa file trong phạm vi phase.
5. Chạy validation được ghi trong file phase.
6. Cập nhật checklist và ghi rõ phần chưa xác minh trên Simulator/thiết bị thật.
7. Chỉ chuyển phase khi người dùng đồng ý hoặc checklist đã được duyệt.

