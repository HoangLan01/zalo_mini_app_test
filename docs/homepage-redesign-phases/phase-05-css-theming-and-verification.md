# Phase 05 — CSS Theme, Cleanup & Automated Verification

> **Phân loại công việc:** 🎨 **GIAO DIỆN & KIỂM THỬ (CSS THEMING & SYSTEM QA)**  
> **Mục tiêu:** Hoàn thiện bộ token màu sắc cho 7 nhóm Accordion theo đúng phong cách thiết kế Civic Horizon, dọn dẹp các selector CSS cũ và thực hiện quy trình kiểm thử tự động toàn diện.

---

## 📌 1. Bối cảnh & Yêu cầu Thiết kế Token Màu sắc Accordion

Dựa trên ảnh thiết kế mẫu (`DỊCH VỤ CÔNG`, `TIỆN ÍCH CÔNG DÂN`, `TRUYỀN THÔNG - TRI THỨC`, ...):
- Mỗi đầu mục Accordion có một **Icon Huy hiệu Hình tròn (Icon Badge)** nằm bên trái với màu sắc đặc trưng.
- Tiêu đề đầu mục viết HOA màu nâu vàng / cam đậm (`#b45309` / `#c8491c`).
- Góc phải là mũi tên thả xuống `∨` được bao trong vòng tròn mờ nhẹ.
- Khối nội dung mở rộng (`accordion-panel`) chứa các dòng dịch vụ `ListRow` phân tách bằng đường gạch mờ nhạt.

---

## 📁 2. Danh sách File cần Chỉnh sửa / Kiểm thử (Theme & Verification)

| Thao tác | Đường dẫn File | Vai trò nghiệp vụ |
|---|---|---|
| **[MODIFY]** | [`src/css/app.css`](file:///d:/2025/src/zalo_mini_app_test/my-app-test-1/src/css/app.css) | Định nghĩa CSS variables, class badge màu và style cho Accordion |
| **[MODIFY]** | [`src/__tests__/pages/index-page.test.tsx`](file:///d:/2025/src/zalo_mini_app_test/my-app-test-1/src/__tests__/pages/index-page.test.tsx) | Cập nhật bộ test tự động Vitest phù hợp với cấu trúc Accordion mới |

---

## 📝 3. Triển khai Chi tiết từng Bước (Step-by-Step)

### Bước 5.1: Định nghĩa Stylesheet cho Accordion Category Badges (`src/css/app.css`)

Bổ sung các quy tắc CSS quy định phong cách hiển thị cho 7 nhóm Accordion:

```css
/* ==========================================================================
   Accordion Category Styling (Civic Horizon Theme)
   ========================================================================== */
.home-accordion-section .app-accordion {
  border: none;
  background: transparent;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.home-accordion-section .app-accordion__item {
  border: 1px solid rgba(226, 232, 240, 0.8);
  border-radius: 16px;
  background: #ffffff;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.03);
  overflow: hidden;
  transition: all 0.2s ease;
}

.home-accordion-section .app-accordion__trigger {
  min-height: 58px;
  padding: 12px 16px;
  background: #fffdfa;
  font-size: 0.95rem;
  font-weight: 700;
  color: #b45309;
  letter-spacing: 0.01em;
}

.home-accordion-section .app-accordion__trigger[aria-expanded='true'] {
  background: #fff9f2;
  border-bottom: 1px solid #fef3c7;
}

/* Category Icon Badges (Hình tròn chứa icon bên trái) */
.category-icon-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  flex-shrink: 0;
  border: 1.5px solid rgba(255, 255, 255, 0.8);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

/* 7 Tone màu đặc trưng cho 7 Đầu mục */
.category-badge-blue { background: #e0f2fe; color: #0284c7; }
.category-badge-red { background: #fee2e2; color: #dc2626; }
.category-badge-green { background: #dcfce7; color: #16a34a; }
.category-badge-yellow { background: #fef3c7; color: #d97706; }
.category-badge-purple { background: #f3e8ff; color: #9333ea; }
.category-badge-pink { background: #fce7f3; color: #db2777; }
.category-badge-orange { background: #ffedd5; color: #ea580c; }

/* ListRow bên trong Accordion Panel */
.accordion-service-list {
  display: flex;
  flex-direction: column;
  padding-top: var(--space-2);
}

.accordion-service-list .app-list-row {
  padding: 12px 8px;
  border-bottom: 1px solid #f5f5f5;
  border-radius: 8px;
}

.accordion-service-list .app-list-row:last-child {
  border-bottom: none;
}

.service-row-icon {
  color: #78350f;
  display: inline-flex;
}

.service-row-arrow {
  color: #a1a1aa;
}
```

---

### Bước 5.2: Cập nhật Unit Test (`src/__tests__/pages/index-page.test.tsx`)

Nâng cấp các kịch bản kiểm thử Vitest để verify:
1. "Thao tác nhanh" xuất hiện và ở trạng thái mở sẵn khi render trang chủ (`aria-expanded="true"`).
2. Kích hoạt toggle mở/đóng các nhóm Accordion khác ("Dịch vụ công", "Tiện ích công dân").
3. Thao tác click vào dịch vụ con kích hoạt đúng navigation hoặc hàm `openWebview`.

---

## 🔍 4. Quy trình Kiểm thử & Xác nhận Chất lượng Toàn diện (QA Pipeline)

Thực thi bộ 4 lệnh kiểm tra chuẩn của dự án:

```bash
# 1. Kiểm tra TypeScript Frontend
npm run typecheck

# 2. Chạy Vitest Suite Frontend
npm run test

# 3. Kiểm tra Biên dịch Backend TypeScript
cd backend && npm run build

# 4. Kiểm tra Biên dịch Production Bundle Frontend
cd .. && npm run build
```

### ✅ Tiêu chuẩn Nghiệm thu Cuối cùng:
- [x] Không có lỗi TypeScript (`0 errors`).
- [x] Tất cả các bài test trong Vitest (`npm run test`) đều đạt kết quả PASSED.
- [x] Cả Frontend và Backend đều biên dịch thành công cho môi trường Production.
- [x] Trang chủ đạt đúng cấu trúc Accordion + Tin tức từ Zalo OA như yêu cầu thiết kế.
