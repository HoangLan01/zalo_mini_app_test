# Pha 03 — Admin, danh mục đơn vị và Excel

Ngày hoàn thành local: 2026-08-28

## Mục tiêu

Thêm mục “Câu hỏi chuyên đề” vào Admin hiện có, quản lý toàn bộ vòng đời chuyên
đề/câu hỏi, danh mục đơn vị, nhập Excel và kết quả. Không triển khai website công
khai của Pha 04 trong pha này.

## Đã triển khai

### Backend Admin API

Base path: `/api/admin/special-topics`.

- CRUD chuyên đề nháp; cấu hình slug, mô tả, lịch mở/đóng, thời lượng, thứ tự và
  cho phép làm lại.
- Xuất bản, mở ngay, đóng, nhân bản và lưu trữ.
- Khóa sửa nội dung khi chuyên đề không còn là bản nháp.
- Batch-save 1–100 câu hỏi; mỗi câu 2–10 đáp án và đúng một đáp án đúng.
- CRUD mềm danh mục đơn vị; không xóa đơn vị đã dùng khỏi lịch sử.
- Kết quả phân trang phía server, lọc theo đơn vị/trạng thái/họ tên và đánh dấu
  người trùng tên/đơn vị hoặc có nhiều lượt.
- Tổng hợp số người, số lượt, số đã nộp/hết giờ và điểm trung bình.
- Xuất CSV và XLSX. Workbook XLSX có hai sheet `Kết quả` và `Câu trả lời`, header
  cố định, filter và định dạng ngày.
- CSV/XLSX chống formula injection đối với chuỗi bắt đầu bằng `=`, `+`, `-`, `@`.
- `ADMIN` được quản lý nội dung/xem kết quả; chỉ `SUPER_ADMIN` được ẩn danh hoặc
  xóa vĩnh viễn participant và toàn bộ attempt/answer liên quan.
- Mutation được bảo vệ bằng admin cookie, role, Origin/CSRF và audit log.

### Nhập Excel

Backend dùng `exceljs@4.4.0`; file chỉ được giữ trong request memory, không lưu
tạm trên server.

Luồng ba bước:

1. `inspect`: đọc sheet, header và tối đa năm dòng mẫu.
2. `preview`: ánh xạ cột tên/mã/thứ tự/trạng thái, kiểm tra công thức, kiểu dữ
   liệu, dòng trùng và xung đột với database.
3. `commit`: trình duyệt gửi lại cùng file + mapping; Backend parse/validate lại
   và upsert trong transaction.

Quy tắc:

- Chỉ nhận `.xlsx`, tối đa 5 MB và 5.000 dòng/sheet.
- Tên đơn vị bắt buộc; mã tối đa 50 ký tự.
- Không nhận công thức Excel trong các cột đã ánh xạ.
- Upsert theo mã trước, sau đó tên chuẩn hóa.
- Không tự xóa hoặc vô hiệu hóa dòng không có trong file mới.
- Nếu dữ liệu thay đổi giữa preview và commit, unique conflict làm rollback toàn
  bộ và yêu cầu preview lại.

### Admin UI

- Thêm menu và route query `view=special-topics`, độc lập “Chuyển đổi số”.
- Component riêng `SpecialTopicManagement.tsx`, tránh tăng thêm state nghiệp vụ
  vào `main.tsx`.
- Bốn tab ổn định: `Chuyên đề`, `Câu hỏi`, `Đơn vị`, `Kết quả`.
- Form inline có label thật, trạng thái loading, confirm trước thao tác phá hủy và
  focus vào summary khi preview Excel có lỗi.
- Editor câu hỏi hỗ trợ A–J, radio chọn đúng một đáp án và nút thêm/xóa.
- Import hiển thị mapping, năm dòng mẫu, tổng thêm/cập nhật/không đổi/lỗi và tối
  đa 100 dòng preview để tránh render 5.000 DOM row.
- Bảng kết quả có phân trang, export và action dữ liệu cá nhân theo role.
- CSS responsive tại 1.100 px và 720 px; tab/nút chính có vùng bấm tối thiểu 44
  px và focus-visible.

## Dependency và bảo mật

- Thêm `exceljs@4.4.0` cho Backend.
- Override `uuid` lên `11.1.1` để loại advisory transitive của ExcelJS.
- Override đúng `brace-expansion@1.1.14` lên `1.1.18`; không ép các nhánh 2.x
  xuống sai major.
- Sau override, audit không còn advisory gắn trực tiếp với `exceljs`, `uuid` hoặc
  `brace-expansion` 1.x.
- Audit production vẫn báo `nanoid`, `postcss` và `sanitize-html` trong chuỗi
  `sanitize-html@2.17.4`, cùng `body-parser` mức thấp. Đây là dependency có trước
  Pha 03; không chạy `npm audit fix --force` hoặc nâng sanitizer ngoài phạm vi khi
  chưa có regression test HTML đầy đủ.

## Kiểm thử đã đạt

- Workbook parser thật: sheet/header/sample, mapping, trạng thái tiếng Việt,
  công thức và sheet không tồn tại.
- Excel preview/commit: create/update, không delete và transaction.
- Export XLSX được mở lại bằng ExcelJS và xác minh hai sheet/dữ liệu.
- Backend Admin API: auth, Origin/CSRF, upload `.xlsx`, role SUPER_ADMIN.
- Toàn bộ Backend CI: 21 suite, 193 test đạt.
- Backend TypeScript và compile sang output tạm mới: đạt.
- Admin Vitest: 1 file, 3 test đạt.
- Admin TypeScript: đạt.
- Admin Vite production build với `VITE_API_URL=http://localhost:3001`: đạt.
- Vite còn cảnh báo chunk JavaScript khoảng 655 kB; không chặn Pha 3 vì tối ưu
  bundle không thuộc phạm vi hiện tại.
- Encoding, env examples, Prettier và `git diff --check` được chạy ở vòng kiểm tra
  cuối.

## Chưa xác minh

- Chưa áp migration Pha 02 lên PostgreSQL local, staging hoặc VPS.
- Chưa thử import file Excel thật của người dùng; test dùng workbook có cùng cấu
  trúc chức năng.
- Chưa chạy Admin với session/database thật.
- Không có Browser được kết nối, nên chưa có visual QA tại
  375/768/1024/1440 px.
- Chưa triển khai Admin build hoặc Backend lên VPS.
- Chưa có website công khai; đây là Pha 04.
- Chưa load test 500 người/300 submit; đây là Pha 05.

## Điểm dừng review

Pha 03 dừng tại đây. Trước Pha 04 cần review:

- Cấu trúc bốn tab và luồng quản trị chuyên đề/câu hỏi.
- Quy tắc inspect → preview → commit và ánh xạ file Excel thực tế.
- Quyền xem/export so với quyền ẩn danh/xóa.
- Các phần chưa xác minh với PostgreSQL/browser/VPS.

Không bắt đầu website công khai hoặc áp migration production khi chưa được phê
duyệt Pha 03.
