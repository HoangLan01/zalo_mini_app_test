# Phase 04 — Tái cấu trúc Trang chủ với Accordion Categories

> **Phân loại công việc:** 🎨 **GIAO DIỆN / FRONTEND UI (PAGE INTEGRATION)**  
> **Mục tiêu:** Cập nhật trang chủ `src/pages/index/index.tsx` chuyển đổi các khối shortcut/card cũ sang hệ thống Accordion Collapsible 7 nhóm dịch vụ (Thao tác nhanh mở sẵn) và tích hợp khối Tin tức tổng hợp.

---

## 📌 1. Bối cảnh & Yêu cầu Tái cấu trúc Trang chủ

Trang chủ hiện tại đang phân tách thành 3 khối dạng card riêng lẻ (`home-section-quick`, `home-section-services`, `home-section-explore`).

Theo yêu cầu tái thiết kế mới:
1. **Giữ nguyên 100%:** Header Topbar, Hero Banner Image, Citizen Card (Avatar + Lời chào), Footer và Modal Phản ánh.
2. **Loại bỏ:** Khối Admin Banner giữa trang và các grid shortcut kiểu cũ.
3. **Thay thế bằng Accordion Group (7 Đầu mục):**
   - **Đầu mục 1: "Thao tác nhanh"** — Mặc định **MỞ SẴN** khi người dùng truy cập Mini App (người dùng có thể nhấn thu gọn nếu muốn).
   - **Các đầu mục 2–7:** Dịch vụ công, Tiện ích công dân, Truyền thông - Tri thức, Kinh tế - Việc làm, An sinh - Xã hội, Văn hóa - Du lịch — Mặc định **ĐÓNG**.
4. **Mỗi dịch vụ con trong Accordion:** Hiển thị dạng dòng tương tác (`ListRow`), khi chọn sẽ kích hoạt chuyển trang nội bộ (`navigate`) hoặc mở liên kết ngoài Webview (`openExternalUrl`).
5. **Khối Tin tức tổng hợp:** Đặt ở cuối trang chủ, ngay sau danh sách Accordion.

---

## 📁 2. Danh sách File cần Chỉnh sửa (Giao diện Page)

| Thao tác | Đường dẫn File | Vai trò nghiệp vụ |
|---|---|---|
| **[MODIFY]** | [`src/pages/index/index.tsx`](file:///d:/2025/src/zalo_mini_app_test/my-app-test-1/src/pages/index/index.tsx) | Tái cấu trúc giao diện trang chủ chính của Mini App |

---

## 📝 3. Triển khai Chi tiết từng Bước (Step-by-Step)

### Bước 4.1: Tổ chức Cấu trúc Data cho 7 Nhóm Accordion
Khai báo mảng dữ liệu cấu hình `serviceCategories` chứa thông tin từng đầu mục và danh sách dịch vụ con tương ứng:

```typescript
export interface SubService {
  id: string;
  title: string;
  description?: string;
  iconName: IconName;
  path?: string;
  externalUrl?: string;
  actionType?: 'FEEDBACK_MODAL' | 'ZALO_OA_CHAT';
}

export interface ServiceCategory {
  id: string;
  title: string;
  iconName: IconName;
  tone: 'blue' | 'red' | 'green' | 'yellow' | 'purple' | 'pink' | 'orange';
  services: SubService[];
}
```

#### Chi tiết 7 Nhóm Dịch vụ:
1. **Thao tác nhanh (`id: 'quick-actions'`) — Tone Blue — MỞ SẴN:**
   - Phản ánh kiến nghị → Action: Mở `showFeedbackTypeModal`.
   - Đặt lịch làm việc → Path: `/booking`.
   - Nhắn OA trực tuyến → Action: `handleOpenChat`.
2. **Dịch vụ công (`id: 'dvc'`) — Tone Red:**
   - Cổng DVC Quốc gia → External URL: `https://dichvucong.gov.vn`.
   - iHaNoi — Phản ánh Hà Nội → Path: `/ihanoi`.
   - VNeID — Định danh điện tử → Path: `/vneid`.
3. **Tiện ích công dân (`id: 'citizen-services'`) — Tone Green:**
   - Thủ tục hành chính → Path: `/dvc`.
   - Tra cứu hồ sơ DVC → Path: `/dvc`.
   - Chứng thực điện tử → Path: `/dvc`.
4. **Truyền thông - Tri thức (`id: 'media-knowledge'`) — Tone Yellow:**
   - Trang thông tin điện tử → Path: `/ttdt`.
   - Kiến thức CĐS (Thi trắc nghiệm) → Path: `/quiz`.
   - Sự kiện & Thông báo → Path: `/events`.
5. **Kinh tế - Việc làm (`id: 'economy-jobs'`) — Tone Purple:**
   - Thông tin việc làm → Path: `/services`.
   - Hỗ trợ doanh nghiệp & HKD → Path: `/services`.
6. **An sinh - Xã hội (`id: 'social-security'`) — Tone Pink:**
   - Bảo trợ xã hội & Quỹ từ thiện → Path: `/social-security`.
   - Y tế & Khám chữa bệnh → Path: `/health`.
   - Bảo hiểm xã hội → Path: `/social-security`.
7. **Văn hóa - Du lịch (`id: 'culture-tourism'`) — Tone Orange:**
   - Di tích lịch sử & Di sản → Path: `/heritage`.
   - Lễ hội truyền thống → Path: `/events`.
   - Du lịch cộng đồng → Path: `/heritage`.

---

### Bước 4.2: Cập nhật State & Component Render (`src/pages/index/index.tsx`)

#### Logic quản lý Accordion State:
```typescript
// Khởi tạo state với 'quick-actions' nằm sẵn trong mảng -> Thao tác nhanh luôn MỞ SẴN
const [expandedIds, setExpandedIds] = useState<string[]>(['quick-actions']);

const handleToggleAccordion = (categoryId: string) => {
  setExpandedIds((prev) =>
    prev.includes(categoryId)
      ? prev.filter((id) => id !== categoryId)
      : [...prev, categoryId]
  );
};
```

#### Hook Tải Tin tức từ NewsStore:
```typescript
const { articles, isLoading, fetchArticles } = useNewsStore();

useEffect(() => {
  fetchArticles();
}, [fetchArticles]);
```

#### Cấu trúc Render trong `<main className="home-content">`:
```tsx
<main className="home-content">
  {/* 1. Thẻ Định danh Công dân */}
  <AppCard className="citizen-card" variant="elevated" aria-label="Định danh công dân">
    {/* Giữ nguyên profile avatar & greeting */}
  </AppCard>

  {/* 2. Danh sách Accordion 7 Đầu mục Dịch vụ */}
  <section className="home-accordion-section" aria-label="Danh mục dịch vụ">
    <AccordionGroup
      label="Danh sách dịch vụ công ích"
      expandedIds={expandedIds}
      onToggle={handleToggleAccordion}
      items={serviceCategories.map((category) => ({
        id: category.id,
        title: category.title,
        icon: (
          <span className={`category-icon-badge category-badge-${category.tone}`}>
            <Icon name={category.iconName} size={18} />
          </span>
        ),
        content: (
          <div className="accordion-service-list">
            {category.services.map((service) => (
              <ListRow
                key={service.id}
                title={service.title}
                description={service.description}
                leading={
                  <span className="service-row-icon">
                    <Icon name={service.iconName} size={18} />
                  </span>
                }
                trailing={
                  <svg className="service-row-arrow" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                }
                onClick={() => handleServiceClick(service)}
              />
            ))}
          </div>
        ),
      }))}
    />
  </section>

  {/* 3. Khối Tin tức Tổng hợp Zalo OA */}
  <NewsSection
    articles={articles}
    isLoading={isLoading}
    onViewAll={() => navigateFromHome('/events')}
  />

  {/* 4. Footer Bảo mật */}
  <footer className="security-footer">
    <Icon name="lock" size={17} />
    <Text>Dữ liệu được bảo vệ an toàn</Text>
    <Text>NỀN TẢNG PHỤC VỤ CÔNG DÂN SỐ</Text>
  </footer>
</main>
```

---

## 🔍 4. Tiêu chí Kiểm thử & Nghiệm thu Phase 4 (Verification)

1. **Kiểm tra Mở sẵn Accordion Thao tác nhanh:**
   - Khi vừa mount trang chủ, khối "Thao tác nhanh" tự động hiển thị 3 dòng dịch vụ (Phản ánh, Đặt lịch, Nhắn OA).
   - Người dùng có thể nhấn vào header "Thao tác nhanh" để đóng/mở linh hoạt.

2. **Kiểm tra Click Dịch vụ:**
   - Chọn "Phản ánh kiến nghị" → Mở Modal chọn loại phản ánh.
   - Chọn "Cổng DVC Quốc gia" → Mở trang Webview `https://dichvucong.gov.vn`.
   - Chọn "Đặt lịch làm việc" → Chuyển hướng nội bộ sang route `/booking`.

3. **Bảo toàn Chức năng Cũ:**
   - Đảm bảo tính năng khôi phục vị trí cuộn trang `consumeHomeScrollRestoration` hoạt động không bị ảnh hưởng.
