# Kế hoạch Triển khai Tái thiết kế Trang chủ Zalo Mini App

Tài liệu này định nghĩa chi tiết từng Phase triển khai để nâng cấp giao diện trang chủ Zalo Mini App Phường Tùng Thiện theo yêu cầu:
1. **Các đầu mục Accordion Collapsible** (Thao tác nhanh, Dịch vụ công, Tiện ích công dân, Truyền thông - Tri thức, Kinh tế - Việc làm, An sinh xã hội, Văn hóa - Du lịch).
2. **"Thao tác nhanh" dạng List Row mở sẵn** khi vào app (người dùng có thể thu gọn nếu muốn).
3. **Mục Tin tức tổng hợp** lấy bài viết tự động từ Zalo OA Article API qua backend proxy.
4. **Mở Webview / Navigation** khi người dùng bấm vào từng dịch vụ con.
5. **Giữ nguyên Header Topbar, Hero Banner và Citizen Card**.

---

## 📊 Phân loại Phạm vi (Hệ thống vs Giao diện)

| Phase | Tên Phase | Loại công việc | Chi tiết phạm vi | File Markdown |
|---|---|---|---|---|
| **Phase 1** | Backend Article API Proxy | 🔧 **HỆ THỐNG / BACKEND** | Tạo Service, Controller, Route Express backend proxy gọi Zalo OA API (`v2.0/article/getslice`) | [`phase-01-backend-article-api.md`](./phase-01-backend-article-api.md) |
| **Phase 2** | Frontend API Client & State Store | 🔧 **HỆ THỐNG / DATA LAYER** | Định nghĩa TypeScript Interface, hàm `fetchArticles` trong `api.ts` và Zustand `newsStore.ts` | [`phase-02-frontend-api-and-store.md`](./phase-02-frontend-api-and-store.md) |
| **Phase 3** | Component Tin tức `NewsSection` | 🎨 **GIAO DIỆN / FRONTEND UI** | Xây dựng React UI component `NewsSection.tsx` (Featured Card + List Card + Loading Skeleton) | [`phase-03-news-section-component.md`](./phase-03-news-section-component.md) |
| **Phase 4** | Tái cấu trúc Trang chủ Accordion | 🎨 **GIAO DIỆN / FRONTEND UI** | Cập nhật `src/pages/index/index.tsx` chuyển đổi các section sang `AccordionGroup` & nhúng NewsSection | [`phase-04-homepage-accordion-restructure.md`](./phase-04-homepage-accordion-restructure.md) |
| **Phase 5** | CSS Theme, Cleanup & Verification | 🎨 **GIAO DIỆN & KIỂM THỬ** | Bổ sung CSS token colors cho 7 accordion categories, responsive layout và bộ test tự động | [`phase-05-css-theming-and-verification.md`](./phase-05-css-theming-and-verification.md) |

---

## 🎯 Quy trình Triển khai Chuẩn (Workflow)

```mermaid
flowchart TD
    A[Phase 1: Backend Article API Proxy\n🔧 Hệ thống Backend] --> B[Phase 2: Frontend Data Layer\n🔧 Hệ thống Frontend]
    B --> C[Phase 3: Component NewsSection\n🎨 Giao diện UI Component]
    C --> D[Phase 4: Tái cấu trúc Trang chủ\n🎨 Giao diện Page Integration]
    D --> E[Phase 5: CSS Theme & Verification\n🎨 Giao diện & Kiểm thử]
```

1. **Thực hiện lần lượt theo đúng thứ tự từ Phase 1 đến Phase 5**.
2. **Mỗi Phase có file Markdown riêng biệt** mô tả chi tiết:
   - Mục tiêu & Phạm vi (Hệ thống hay Giao diện).
   - Danh sách file tạo mới / chỉnh sửa.
   - Mô tả chi tiết mã nguồn / Logic nghiệp vụ.
   - Tiêu chí kiểm thử & nghiệm thu (Verification criteria).
