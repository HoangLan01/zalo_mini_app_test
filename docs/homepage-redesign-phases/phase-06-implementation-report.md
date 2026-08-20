# Báo cáo triển khai Phase 06 — Báo điện tử, địa chỉ cơ quan và OA

**Ngày thực hiện:** 2026-08-19  
**Trạng thái:** Hoàn thành mã nguồn và kiểm tra tự động tại local  
**Phạm vi:** Frontend trang chủ; không thay backend, API tin tức, store, route hoặc accordion

## Đã triển khai

- Tạo tài liệu kế hoạch `phase-06-home-resources-and-oa.md` trước phần mã nguồn.
- Tạo `HomeResourceSections` và đặt sau `NewsSection`, trước footer bảo mật.
- Bổ sung năm nguồn Báo điện tử; toàn bộ hàng mở qua `openExternalUrl` để dùng Zalo WebView
  và browser fallback hiện có.
- Dùng placeholder SVG báo chí trung tính, không giả lập logo thương hiệu. Vùng asset có kích
  thước ổn định và hỗ trợ `object-fit: contain` khi thay logo chính thức.
- Bổ sung ba địa chỉ UBND, Công an và Trạm Y tế Phường Tùng Thiện. Mỗi hàng mở Google Maps với
  query gồm tên và địa chỉ đã được `encodeURIComponent`.
- Bổ sung khối Official Account dùng logo phường và `VITE_ZALO_OA_ID`.
- Nút “Quan tâm” gọi `followOA({ id, showDialogConfirm: true })`, khóa khi đang xử lý, chỉ chuyển
  sang “Đã quan tâm” khi SDK resolve và giữ khả năng thử lại khi SDK reject.
- Lỗi OA được thông báo bằng trạng thái `aria-live` và `showToast`; không tạo trạng thái thành
  công giả.

## Giao diện và khả năng truy cập

- Ba section dùng surface, border, radius, shadow và typography token hiện có.
- Các hàng tương tác là `button` toàn chiều rộng, cao tối thiểu 68 px; nút OA cao 44 px.
- Logo, icon và chevron có kích thước cố định để hạn chế layout shift.
- Text dài dùng `minmax(0, 1fr)` và `overflow-wrap`; breakpoint dưới 360 px chuyển nút OA xuống
  hàng riêng.
- Có focus-visible, pressed state, hover chỉ áp dụng trên thiết bị hỗ trợ hover và reduced-motion.
- Không thêm phần tử fixed/sticky; footer và khoảng đệm BottomNav/safe area hiện tại được giữ nguyên.

## Kiểm thử tự động

| Kiểm tra                     | Kết quả                                                                       |
| ---------------------------- | ----------------------------------------------------------------------------- |
| `npm run typecheck`          | Đạt — không có lỗi TypeScript                                                 |
| Test Phase 06 + trang chủ    | Đạt — 2 file, 12 test                                                         |
| `npm run test`               | Đạt — 14 file, 73 test                                                        |
| `npm run build`              | Đạt — production bundle tạo thành công                                        |
| `npm run check:env-examples` | Đạt — env example hợp lệ                                                      |
| `npm run check:vi-encoding`  | Đạt — 153 file source/configuration                                           |
| Prettier cho file Phase 06   | Đạt                                                                           |
| `git diff --check`           | Đạt — không có whitespace error; chỉ có cảnh báo LF/CRLF của Git trên Windows |
| Local HTTP smoke test        | Đạt — `http://127.0.0.1:5173/` trả HTTP 200                                   |

Local `.env` đã có `VITE_ZALO_OA_ID`; quá trình kiểm tra chỉ xác nhận trạng thái cấu hình và không
in giá trị ra log.

Build còn cảnh báo JavaScript chunk lớn hơn 500 kB (`575.43 kB`). Đây là cảnh báo không chặn
build và tối ưu bundle không thuộc phạm vi Phase 06.

## Chưa xác minh trực quan hoặc trên nền tảng

- Chưa chụp/kiểm tra trực quan tại 360, 390, 430 và 768 px. Browser plugin bị chặn khi khởi tạo
  bởi lỗi trusted dependency của môi trường, dù dev server hoạt động và trả HTTP 200.
- Chưa xác minh thao tác `followOA`, WebView báo điện tử và Google Maps trong Zalo Simulator hoặc
  thiết bị thật. Unit test chỉ xác nhận đúng SDK call, trạng thái và URL.
- Chưa có logo chính thức của năm nguồn báo; placeholder trung tính sẽ được thay sau khi nhận asset.
- Ứng dụng hiện chưa có dark theme cho trang chủ, nên Phase 06 chỉ kế thừa light theme hiện có.

## File thuộc Phase 06

- `docs/homepage-redesign-phases/phase-06-home-resources-and-oa.md`
- `docs/homepage-redesign-phases/phase-06-implementation-report.md`
- `src/components/HomeResourceSections.tsx`
- `src/pages/index/index.tsx`
- `src/css/app.css`
- `src/__tests__/components/HomeResourceSections.test.tsx`
- `src/__tests__/pages/index-page.test.tsx`
- `src/__mocks__/zmp-sdk/apis.ts`
- `src/__tests__/setup.ts`

## Kết luận

Phase 06 đã hoàn thành phần mã nguồn và kiểm tra tự động theo phạm vi đã duyệt. Hành vi tin tức,
accordion, route, API và store được giữ nguyên; phần còn lại là thay asset logo và xác minh trực
quan/nền tảng khi Browser hoặc Zalo Simulator khả dụng.
