# Phase 06 — Báo điện tử, địa chỉ cơ quan và OA

**Phân loại:** Giao diện trang chủ và tích hợp Zalo SDK hiện có  
**Vị trí:** Sau “Tin tức tổng hợp”, trước footer bảo mật  
**Phạm vi:** Chỉ frontend; không thay backend, API tin tức, store, route hoặc accordion

## 1. Mục tiêu

- Bổ sung ba khối theo thứ tự: Báo điện tử, Địa chỉ các cơ quan và Quan tâm OA.
- Giữ phong cách Civic Horizon, sử dụng hàng tương tác toàn chiều rộng và touch target tối thiểu 48 px.
- Dùng `openExternalUrl` cho WebView, Google Maps cho địa chỉ và `followOA` cho hành động quan tâm.
- Không đưa nội dung Sơn Đồng từ ảnh tham chiếu vào sản phẩm Phường Tùng Thiện.

## 2. Dữ liệu hiển thị

### Báo điện tử

1. Trang TTĐT Phường Tùng Thiện — `https://tungthien.hanoi.gov.vn/`
2. Báo Hànộimới — `https://hanoimoi.vn/`
3. Báo và Phát thanh, Truyền hình Hà Nội — `https://hanoionline.vn/`
4. An ninh Thủ đô — `https://anninhthudo.vn/`
5. Quân đội nhân dân — `https://www.qdnd.vn/`

Logo báo tạm thời dùng biểu tượng báo chí trung tính. Vùng logo giữ kích thước cố định và hỗ trợ
`object-fit: contain` để thay bằng asset chính thức mà không đổi bố cục.

### Địa chỉ các cơ quan

1. UBND Phường Tùng Thiện — Số 66 đường Thanh Mỹ, TDP Thủ Trung, phường Tùng Thiện, TP Hà Nội.
2. Công an Phường Tùng Thiện — Số 02 đường Đá Bạc, phường Tùng Thiện, TP Hà Nội.
3. Trạm Y tế Phường Tùng Thiện — Số 97 đường Thanh Mỹ, TDP Thủ Trung, phường Tùng Thiện, TP Hà Nội.

Mỗi hàng mở Google Maps WebView bằng URL tìm kiếm có query được mã hóa từ tên và địa chỉ.

### Official Account

- Hiển thị logo phường hiện có và tên “Chính quyền điện tử Phường Tùng Thiện”.
- Tái sử dụng `VITE_ZALO_OA_ID`.
- Nút “Quan tâm” gọi `followOA({ id, showDialogConfirm: true })`.
- Có trạng thái đang xử lý, thành công và lỗi; lỗi không được chuyển thành trạng thái thành công giả.

## 3. Cấu trúc triển khai

- Tạo `src/components/HomeResourceSections.tsx` chứa kiểu dữ liệu nội bộ, danh sách đã duyệt và UI.
- Tích hợp component trong `src/pages/index/index.tsx` ngay sau `NewsSection`.
- Bổ sung style có phạm vi `home-resource-*` trong `src/css/app.css`.
- Bổ sung test component và test thứ tự hiển thị trên trang chủ.

## 4. Tiêu chí nghiệm thu

- Đúng thứ tự ba section; không thay đổi hành vi của NewsSection, accordion và footer.
- Năm nguồn báo mở đúng URL qua `openExternalUrl`.
- Ba cơ quan mở đúng Google Maps query.
- OA dùng đúng ID môi trường, khóa nút khi đang xử lý và chỉ báo thành công khi SDK resolve.
- Không cuộn ngang; nội dung dài được xuống dòng; focus/pressed state rõ ràng.
- Đạt typecheck, test, build, kiểm tra encoding và `git diff --check`.
- Visual QA được báo cáo riêng cho browser, Zalo Simulator và thiết bị thật.
