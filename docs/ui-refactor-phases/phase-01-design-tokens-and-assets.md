# Phase 01 — Design tokens, typography và tài sản hình ảnh

## Mục tiêu

Xây nền tảng thiết kế 3 lớp `primitive → semantic → component` để các phase sau không hard-code màu, spacing, radius, shadow và motion theo từng màn hình.

## Khóa phạm vi UI-only

Chỉ thay CSS token, font loading và cách khai báo/sử dụng asset trình bày. Không đổi code gọi API, store, route, dữ liệu, permission hoặc logic component.

## Quyết định nguồn

- Palette mới từ `new_design/*.md`: đỏ di sản `#8f000d`, vàng uy tín `#d4af37`, canvas `#f0f2f5`, ivory `#fdf5e6`, institutional blue `#2a303d`.
- Typography mục tiêu: Plus Jakarta Sans cho heading, Be Vietnam Pro cho body/UI. Trước khi đưa vào production phải xác định cách self-host hoặc fallback để không phụ thuộc mạng không ổn định.
- `trong_dong.png` dùng như texture trang trí ở header/hero với opacity thấp và lớp phủ đảm bảo contrast.
- `docs/design-system.md` palette xanh hiện có là tài liệu untracked và không được ghi đè; nguồn thiết kế đỏ–vàng có ưu tiên cho đợt refactor này.

## Công việc

- [ ] Định nghĩa primitive color scale cho red, gold, neutral, status và overlay.
- [ ] Định nghĩa primitive spacing theo nhịp 4px; typography, radius, shadow, z-index, opacity và duration/easing.
- [ ] Định nghĩa semantic token: background, surface, text, border, primary, secondary, success, warning, error, info, focus, scrim.
- [ ] Định nghĩa component token tối thiểu cho header, bottom nav, button, icon button, card, accordion, input, select, textarea, tab, badge, list row, modal, toast, skeleton và admin table.
- [ ] Alias token cũ sang token mới trước; tránh đổi tên đồng loạt gây diff khó kiểm soát.
- [ ] Tách token Mini App và Admin ở lớp component/density, nhưng dùng chung primitive brand.
- [ ] Kiểm tra mọi cặp foreground/background bằng công cụ contrast; không mặc định vàng/cam nào cũng đủ contrast với trắng.
- [ ] Chuẩn hóa icon size/stroke; ưu tiên icon vector nhất quán cho control. Logo cơ quan giữ đúng tỷ lệ, không recolor tùy ý.
- [ ] Quy định texture trống đồng: vị trí, crop, opacity, overlay, `background-size`, fallback và reduced-data nếu có.
- [ ] Khai báo width/height hoặc aspect-ratio cho ảnh để tránh layout shift.
- [ ] Thêm motion tokens và nhánh `prefers-reduced-motion`.
- [ ] Audit 342 inline-style và 152 hex occurrence trong Mini App; lập danh sách migrate theo phase, không buộc xóa hết trong một commit.

## File dự kiến

- `src/css/app.css` và, nếu được tách mới, các file CSS token được import từ đây.
- `admin/src/styles.css` cho alias primitive/semantic tương ứng.
- Asset trong `src/assets/` hoặc `images/` chỉ khi cần copy/optimize có kiểm soát; giữ nguyên file gốc trong `images/new_images/`.

## Không làm trong phase này

- Không đổi layout màn hình.
- Không thay route hoặc bottom-nav item.
- Không thêm dark mode nếu sản phẩm chưa yêu cầu; chỉ đặt token đủ khả năng mở rộng.
- Không cài thêm UI framework hoặc icon package nếu chưa được duyệt.

## Validation

- [ ] `npm run typecheck`
- [ ] `npm run build`
- [ ] `npm run check:vi-encoding`
- [ ] Tìm hard-coded màu mới trong component; màu còn lại phải được ghi vào migration list.
- [ ] Contrast text/control/focus đạt ngưỡng.

## Tiêu chí hoàn thành

- Token 3 lớp có naming, purpose và ownership rõ.
- Mini App và Admin cùng nhận diện đỏ–vàng nhưng có component/density phù hợp nền tảng.
- Chưa có thay đổi chức năng hoặc bố cục trang.

