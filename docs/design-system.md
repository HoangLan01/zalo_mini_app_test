# Design System Zalo Mini App Phường Tùng Thiện

Tài liệu này là chuẩn UI nội bộ cho các phase refactor giao diện Mini App. Mục tiêu là tạo một giao diện mobile-first, rõ ràng, đáng tin cậy và thân thiện với người dân nhiều độ tuổi trong bối cảnh hành chính công cấp phường.

Phạm vi áp dụng: frontend Mini App trong `src/`, dùng React, `zmp-ui`, ZaUI, `zmp-sdk` và CSS hiện có. Không thay đổi framework Zalo, routing, API, state management hoặc cấu trúc dữ liệu.

## 1. Nguyên Tắc Thiết Kế

- Mobile-first: ưu tiên màn hình 360px-430px, sau đó mở rộng cho tablet.
- Hành chính công: trang nhã, rõ thứ bậc, tránh cảm giác landing page marketing.
- Tin cậy: ưu tiên xanh dương, xanh lá, trắng, xám nhạt; dùng màu chức năng theo nghĩa nhất quán.
- Dễ thao tác: vùng chạm tối thiểu 44px, khoảng cách giữa control tối thiểu 8px.
- Ít chuyển động: chỉ dùng micro-interaction nhẹ cho phản hồi chạm, loading và chuyển trạng thái.
- Đồng bộ: card, button, form, list, empty/loading/error dùng cùng token và pattern.

## 2. Màu Sắc Chính

```css
:root {
  --ds-primary: #0052cc;
  --ds-primary-700: #003d9b;
  --ds-primary-600: #0b63ce;
  --ds-primary-100: #e8f1ff;
  --ds-primary-50: #f3f7ff;

  --ds-green: #0f8a63;
  --ds-green-100: #e7f6ef;
  --ds-green-50: #f3fbf7;

  --ds-cyan: #007c91;
  --ds-cyan-100: #e5f7fa;
}
```

Quy tắc dùng:

- `--ds-primary`: CTA chính, header chính, trạng thái active.
- `--ds-primary-700`: text/link quan trọng trên nền sáng.
- `--ds-primary-100` và `--ds-primary-50`: nền icon, chip, vùng nhấn nhẹ.
- `--ds-green`: trạng thái hoàn thành/thành công, không dùng thay CTA chính nếu màn hình đã có primary CTA.
- Tránh gradient mạnh. Nếu cần gradient, dùng rất nhẹ và chỉ cho header/hero nhỏ, không dùng tràn lan trên card/list/form.

## 3. Màu Nền

```css
:root {
  --ds-bg: #f6f8fb;
  --ds-bg-soft: #f9fbfd;
  --ds-surface: #ffffff;
  --ds-surface-subtle: #f1f5f9;
  --ds-surface-tint: #f3f7ff;
  --ds-border: #e2e8f0;
  --ds-border-soft: #edf2f7;
}
```

Quy tắc dùng:

- Page background dùng `--ds-bg`, không dùng trắng toàn màn hình nếu nội dung có nhiều card.
- Card/form/sheet dùng `--ds-surface`.
- Vùng thông tin nhẹ dùng `--ds-surface-subtle` hoặc `--ds-surface-tint`.
- Border dùng thay cho shadow nặng khi cần phân tách nhẹ.

## 4. Màu Chữ

```css
:root {
  --ds-text: #0f172a;
  --ds-text-secondary: #334155;
  --ds-text-muted: #64748b;
  --ds-text-placeholder: #94a3b8;
  --ds-text-inverse: #ffffff;
}
```

Quy tắc dùng:

- Nội dung chính dùng `--ds-text`, hạn chế xám nhạt cho body text.
- Text phụ dùng `--ds-text-secondary`.
- Metadata, thời gian, mã hồ sơ dùng `--ds-text-muted`.
- Placeholder không thay thế label.
- Text trên button primary dùng trắng và phải đạt contrast tối thiểu 4.5:1.

## 5. Màu Trạng Thái

```css
:root {
  --ds-success: #0f8a63;
  --ds-success-bg: #e7f6ef;
  --ds-success-border: #b7e3d0;

  --ds-warning: #b7791f;
  --ds-warning-bg: #fff7e6;
  --ds-warning-border: #f7d794;

  --ds-error: #c2410c;
  --ds-error-bg: #fff1ed;
  --ds-error-border: #fed7c7;

  --ds-info: #0369a1;
  --ds-info-bg: #e8f4fb;
  --ds-info-border: #bae0f2;
}
```

Quy tắc dùng:

- Success: đã hoàn thành, đã gửi, đã xác nhận.
- Warning: chờ xử lý, cần bổ sung, đang chờ xác nhận.
- Error: lỗi gửi dữ liệu, bị từ chối, validation sai.
- Info: hướng dẫn, đang xử lý, thông tin hệ thống.
- Không truyền đạt trạng thái chỉ bằng màu; luôn có nhãn text.

## 6. Spacing Scale

```css
:root {
  --ds-space-1: 4px;
  --ds-space-2: 8px;
  --ds-space-3: 12px;
  --ds-space-4: 16px;
  --ds-space-5: 20px;
  --ds-space-6: 24px;
  --ds-space-8: 32px;
  --ds-space-10: 40px;
  --ds-page-x: 16px;
  --ds-page-bottom: calc(96px + env(safe-area-inset-bottom, 0px));
}
```

Quy tắc dùng:

- Padding ngang page: 16px, tăng lên 20px ở màn hình rộng.
- Gap trong form/list: 12px-16px.
- Khoảng cách giữa section: 24px-32px.
- Sticky CTA/bottom nav phải chừa `env(safe-area-inset-bottom)`.

## 7. Border Radius

```css
:root {
  --ds-radius-sm: 8px;
  --ds-radius-md: 12px;
  --ds-radius-lg: 16px;
  --ds-radius-xl: 20px;
  --ds-radius-pill: 999px;
}
```

Quy tắc dùng:

- Button/input/card list ưu tiên 12px-16px.
- Sheet/modal lớn dùng 20px ở góc trên.
- Pill chỉ dùng cho badge, chip, segmented control.
- Tránh radius quá lớn làm app giống landing/consumer promo.

## 8. Shadow

```css
:root {
  --ds-shadow-none: none;
  --ds-shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.05);
  --ds-shadow-md: 0 6px 18px rgba(15, 23, 42, 0.08);
  --ds-shadow-sheet: 0 -10px 28px rgba(15, 23, 42, 0.14);
}
```

Quy tắc dùng:

- List card dùng border + `--ds-shadow-sm` hoặc không shadow.
- CTA nổi/sheet dùng `--ds-shadow-md` hoặc `--ds-shadow-sheet`.
- Không dùng glow màu mạnh cho hành chính công.
- Không dùng glass blur làm lớp nền chính.

## 9. Typography

Font hiện tại là Inter trong `src/css/app.css`; tiếp tục dùng để tránh thay đổi runtime và asset loading không cần thiết.

```css
:root {
  --ds-font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;

  --ds-text-xs: 12px;
  --ds-text-sm: 13px;
  --ds-text-md: 15px;
  --ds-text-base: 16px;
  --ds-text-lg: 18px;
  --ds-text-xl: 20px;
  --ds-text-2xl: 24px;

  --ds-line-tight: 1.25;
  --ds-line-normal: 1.5;
  --ds-line-relaxed: 1.65;
}
```

Quy tắc dùng:

- Body chính nên dùng 15px-16px, line-height 1.5.
- Label form dùng 14px-15px, weight 600-700.
- Heading page dùng 18px-22px, không dùng hero-scale trừ trang chủ.
- Metadata không nhỏ hơn 12px.
- Không dùng letter-spacing âm; nội dung tiếng Việt cần khoảng cách tự nhiên.

## 10. Button Styles

Primary button:

- Height tối thiểu 48px.
- Nền `--ds-primary`, text trắng, font-weight 700.
- Border radius 12px-16px.
- Dùng cho hành động chính duy nhất của màn hình.

Secondary button:

- Height tối thiểu 44px.
- Nền trắng hoặc `--ds-primary-50`, border `--ds-border`, text `--ds-primary-700`.
- Dùng cho hành động phụ như xem lại, mở lại liên kết, hủy nhẹ.

Danger button:

- Dùng `--ds-error` hoặc border/text error cho hành động hủy/xóa.
- Cần wording rõ ràng, tránh chỉ dùng icon.

Interaction:

- Dùng `:active`/pressed state, không phụ thuộc hover.
- Disabled state giảm opacity và giữ cursor/semantics đúng.
- Loading button giữ nguyên chiều cao để tránh layout shift.

## 11. Card Styles

Base card:

- Background `--ds-surface`.
- Border `1px solid --ds-border-soft`.
- Radius 16px.
- Padding 14px-16px.
- Shadow nhẹ hoặc không shadow.

List card:

- Nội dung chính ở trái, status/code/date dễ quét.
- Tappable card cần min-height 72px và feedback khi nhấn.
- Image thumbnail cần width/height cố định hoặc aspect-ratio.

Information card:

- Dùng nền nhẹ `--ds-surface-tint` hoặc `--ds-success-bg`.
- Không dùng gradient mạnh cho thông tin thường xuyên.

## 12. Form Styles

Form group:

- Label luôn hiển thị, không chỉ dùng placeholder.
- Helper text đặt ngay dưới label hoặc field.
- Required indicator dùng text/ký hiệu rõ ràng, không chỉ màu.

Input/select/textarea:

- Height input/select tối thiểu 48px.
- Border `--ds-border`, radius 12px.
- Focus border `--ds-primary` và focus ring nhẹ.
- Textarea min-height 112px-128px, line-height 1.5.

Validation:

- Error nên hiển thị gần field trong phase refactor sau.
- Snackbar vẫn giữ cho thông báo tổng, nhưng không thay thế lỗi tại trường.
- Form submit giữ nguyên payload/API; chỉ đổi layout và state hiển thị.

## 13. List Item Styles

List item chuẩn:

- Padding 14px-16px.
- Gap 12px.
- Có title, metadata, status badge.
- Tappable area toàn card hoặc nút rõ ràng tối thiểu 44px.

Badge:

- Pill radius.
- Font 12px, weight 700.
- Dùng nền nhạt + text đậm theo trạng thái.
- Label trạng thái phải đầy đủ, dễ hiểu.

Tabs/segmented controls:

- Height 40px-44px.
- Active state rõ bằng nền hoặc underline, không chỉ đổi màu chữ.
- Không dùng hover-only.

## 14. Empty State

Empty state chuẩn gồm:

- Icon SVG hoặc hình minh họa rất nhẹ.
- Title ngắn, ví dụ "Chưa có phản ánh nào".
- Mô tả một câu hướng dẫn bước tiếp theo.
- CTA nếu có hành động tự nhiên, ví dụ "Tạo phản ánh mới".

Quy tắc:

- Không dùng emoji làm icon chính.
- Không chiếm toàn màn hình nếu người dùng vẫn cần thấy header/tab.
- Text căn giữa, width tối đa khoảng 280px trên mobile.

## 15. Loading State

Loading ngắn dưới 1 giây:

- Spinner nhỏ hoặc text nhẹ là đủ.

Loading danh sách/trang dài:

- Ưu tiên skeleton card để giảm cảm giác trống.
- Skeleton phải giữ kích thước gần với nội dung thật để tránh layout shift.

Loading button:

- Disable action.
- Text đổi rõ như "Đang gửi..." hoặc giữ label kèm spinner.
- Không thay đổi chiều cao button.

Motion:

- Shimmer nhẹ, duration khoảng 1.2s-1.6s.
- Tôn trọng `prefers-reduced-motion`.

## 16. Error State

Error state chuẩn gồm:

- Title ngắn, ví dụ "Không tải được dữ liệu".
- Mô tả dễ hiểu, không lộ chi tiết kỹ thuật.
- CTA thử lại nếu màn hình có hàm retry sẵn.
- Màu error dùng nền nhạt, text đậm; tránh mảng đỏ lớn gây căng thẳng.

Quy tắc:

- Không thay đổi API/retry logic khi refactor UI.
- Với form, lỗi field đặt gần field; lỗi tổng dùng snackbar hoặc block error.
- Với list/detail, giữ không gian ổn định để tránh nhảy layout.

## 17. Responsive Mobile

Breakpoints tham chiếu:

```css
:root {
  --ds-screen-small: 360px;
  --ds-screen-phone: 390px;
  --ds-screen-large-phone: 430px;
  --ds-screen-tablet: 768px;
}
```

Quy tắc:

- Thiết kế mặc định cho 360px.
- Grid 2 cột chỉ dùng khi label ngắn và card đủ rộng.
- Grid 3-4 cột chỉ dùng cho icon shortcut ngắn, có wrap text.
- Không để horizontal scroll.
- Ảnh dùng `object-fit: cover` hoặc `contain` theo ngữ cảnh và có kích thước ổn định.
- Header, bottom nav, sticky CTA phải xử lý safe area.
- Nội dung dài tiếng Việt phải được wrap tự nhiên, không cắt mất thông tin hành chính quan trọng.

## 18. Accessibility Cơ Bản

- Contrast text tối thiểu 4.5:1 cho nội dung thường.
- Control tương tác tối thiểu 44px, gap tối thiểu 8px.
- Icon button cần `aria-label`; icon trang trí cần `aria-hidden`.
- Không dùng màu là tín hiệu duy nhất cho trạng thái.
- Focus state phải nhìn thấy khi dùng keyboard hoặc công cụ hỗ trợ.
- Hỗ trợ `prefers-reduced-motion` cho animation không thiết yếu.
- Không dùng hover-only interaction.
- Form có label rõ ràng, helper text, thông báo lỗi dễ hiểu.
- Modal/sheet có nút đóng rõ ràng và không che CTA chính.
- Sticky header/footer không che nội dung đang focus.

## 19. Quy Tắc Áp Dụng Cho Các Phase Sau

- Giữ nguyên `zmp-ui`, ZaUI và `zmp-sdk`.
- Giữ nguyên route path trong `src/app.tsx`.
- Giữ nguyên API endpoint, request body, response mapping và state store.
- Không thêm UI framework mới.
- Không biến trang chủ thành landing page marketing.
- Refactor UI theo hướng thay inline style lặp lại bằng token/class dùng chung.
- Ưu tiên CSS class và token trong `src/css/app.css` khi triển khai, nhưng chỉ sau khi phase implementation được duyệt.
- Khi đổi màn hình có logic, chỉ đổi layout/class/style; không đổi handler, validation, payload, navigation hoặc effect.

## 20. Mapping Sang Token Hiện Có

Các token hiện có trong `src/css/app.css` có thể được chuyển dần sang chuẩn mới:

| Hiện tại | Chuẩn mới đề xuất | Ghi chú |
| --- | --- | --- |
| `--primary` | `--ds-primary` | Giữ màu brand xanh dương |
| `--primary-dark` | `--ds-primary-700` | Dùng cho text/link quan trọng |
| `--primary-light` | `--ds-primary-100` | Nền active/chip nhẹ |
| `--surface` | `--ds-bg` | Nền page |
| `--surface-raised` | `--ds-surface` | Card/form/sheet |
| `--text-primary` | `--ds-text` | Text chính |
| `--text-secondary` | `--ds-text-secondary` | Text phụ |
| `--text-muted` | `--ds-text-muted` | Metadata |
| `--danger` | `--ds-error` | Error/danger |
| `--success` | `--ds-success` | Success/completed |
| `--warning` | `--ds-warning` | Pending/waiting |

Không cần đổi tên token ngay nếu gây churn lớn. Phase implementation có thể map alias trong CSS trước, rồi chuyển từng màn hình dần.
