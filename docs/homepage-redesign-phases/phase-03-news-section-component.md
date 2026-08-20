# Phase 03 — NewsSection Component & News Layout

> **Phân loại công việc:** 🎨 **GIAO DIỆN / FRONTEND UI (COMPONENT LEVEL)**  
> **Mục tiêu:** Xây dựng React Component `NewsSection.tsx` độc lập và bộ stylesheet hiển thị danh sách tin tức từ Zalo OA với layout đúng 100% so với ảnh mẫu thiết kế.

---

## 📌 1. Bối cảnh & Yêu cầu Thiết kế Giao diện

Dựa trên ảnh thiết kế mẫu do người dùng cung cấp (`Tin tức tổng hợp`), giao diện khối tin tức có cấu trúc trực quan như sau:

1. **Section Header:**
   - Icon đại diện hình tròn chứa dấu cộng `⊕`.
   - Tiêu đề chính: **"Tin tức tổng hợp"** (Chữ đậm màu cam nhạt / nâu đỏ).
   - Nút hành động góc phải: **"Xem tất cả ›"**.

2. **Bài viết Nổi bật (Featured Article - Bài đầu tiên):**
   - Hình ảnh thumbnail lớn trải rộng toàn chiều ngang card (`aspect-ratio: 16/9`).
   - Phủ lớp gradient tối (dark overlay) phía dưới để làm nổi bật văn bản.
   - Tag chuyên mục nổi bật (Badge màu cam): **"Truyền thông sự kiện"**.
   - Tiêu đề bài viết: Chữ trắng lớn, đè lên nền ảnh gradient.
   - Ngày đăng: Icon đồng hồ 🕒 + Ngày tháng format dạng `DD/MM/YYYY`.

3. **Danh sách Bài viết Phụ (List Articles - Từ bài 2 trở đi):**
   - Bố cục dạng dòng ngang (Row Card):
     - Bên trái: Thumbnail vuông bo góc (`width: 96px, height: 80px`, `object-fit: cover`).
     - Bên phải: Tag chuyên mục màu cam → Tiêu đề 2 dòng (`line-clamp: 2`) → Icon đồng hồ + Ngày đăng.

4. **Trạng thái Tải dữ liệu (Skeleton Loading):**
   - Khi `isLoading === true`, hiển thị hiệu ứng skeleton nhấp nháy cho bài featured và các bài row.

5. **Trạng thái Mở bài viết:**
   - Kích vào bất kỳ bài viết nào sẽ gọi hàm `openExternalUrl(article.share_url)` để mở Webview đọc bài báo gốc từ Zalo OA.

---

## 📁 2. Danh sách File cần Chỉnh sửa / Tạo mới (Giao diện Component)

| Thao tác | Đường dẫn File | Vai trò nghiệp vụ |
|---|---|---|
| **[NEW]** | [`src/components/NewsSection.tsx`](file:///d:/2025/src/zalo_mini_app_test/my-app-test-1/src/components/NewsSection.tsx) | Component React hiển thị giao diện tin tức tổng hợp |
| **[MODIFY]** | [`src/css/app.css`](file:///d:/2025/src/zalo_mini_app_test/my-app-test-1/src/css/app.css) | Bổ sung CSS class quy định màu sắc, typography và layout cho NewsSection |

---

## 📝 3. Triển khai Chi tiết từng Bước (Step-by-Step)

### Bước 3.1: Xây dựng React Component (`src/components/NewsSection.tsx`)

#### Mã nguồn dự kiến cho `src/components/NewsSection.tsx`:
```tsx
import React from 'react';
import { Text } from 'zmp-ui';
import { Article } from '@/services/api';
import { openExternalUrl } from '@/utils/zaloHelper';

interface NewsSectionProps {
  articles: Article[];
  isLoading: boolean;
  onViewAll?: () => void;
}

const formatDate = (timestamp?: number) => {
  if (!timestamp) return '14/8/2026';
  const d = new Date(timestamp);
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
};

export const NewsSection: React.FC<NewsSectionProps> = ({
  articles,
  isLoading,
  onViewAll,
}) => {
  const displayArticles = articles.length > 0 ? articles : [
    {
      id: 'demo-1',
      title: 'Phường Tùng Thiện tổ chức hội nghị phổ biến chủ trương, chính sách bồi thường, hỗ trợ GPMB',
      description: 'Hội nghị phổ biến chính sách...',
      thumb: 'https://images.unsplash.com/photo-1577495508048-b635879837f1?w=600&h=350&fit=crop',
      share_url: 'https://zalo.me',
      status: 1,
      total_view: 120,
      created_date: Date.now() - 86400000,
      updated_date: Date.now(),
    },
    {
      id: 'demo-2',
      title: 'Tổ chức tập huấn đội xung kích phòng chống thiên tai năm 2026',
      description: 'Tập huấn phòng chống thiên tai...',
      thumb: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=300&h=200&fit=crop',
      share_url: 'https://zalo.me',
      status: 1,
      total_view: 85,
      created_date: Date.now() - 172800000,
      updated_date: Date.now(),
    },
    {
      id: 'demo-3',
      title: 'Triển khai đánh giá năng lực các đơn vị cung cấp thực phẩm, suất ăn, nước uống',
      description: 'Đánh giá an toàn thực phẩm...',
      thumb: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=300&h=200&fit=crop',
      share_url: 'https://zalo.me',
      status: 1,
      total_view: 64,
      created_date: Date.now() - 259200000,
      updated_date: Date.now(),
    },
  ];

  const featured = displayArticles[0];
  const listItems = displayArticles.slice(1);

  return (
    <section className="news-section" aria-label="Tin tức tổng hợp">
      {/* Header Section */}
      <div className="news-header">
        <div className="news-header-title-wrap">
          <span className="news-header-icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v8m-4-4h8" />
            </svg>
          </span>
          <h2 className="news-header-title">Tin tức tổng hợp</h2>
        </div>
        <button type="button" className="news-header-link" onClick={onViewAll}>
          Xem tất cả ›
        </button>
      </div>

      {isLoading ? (
        <div className="news-skeleton-wrap">
          <div className="news-skeleton news-skeleton-featured" />
          <div className="news-skeleton news-skeleton-row" />
          <div className="news-skeleton news-skeleton-row" />
        </div>
      ) : (
        <div className="news-body">
          {/* Featured Article Card */}
          {featured && (
            <article
              className="news-featured-card"
              onClick={() => openExternalUrl(featured.share_url)}
            >
              <img
                src={featured.thumb}
                alt={featured.title}
                className="news-featured-image"
                loading="lazy"
              />
              <div className="news-featured-overlay">
                <span className="news-badge">Truyền thông sự kiện</span>
                <h3 className="news-featured-title">{featured.title}</h3>
                <div className="news-meta">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 3" />
                  </svg>
                  <span>{formatDate(featured.created_date)}</span>
                </div>
              </div>
            </article>
          )}

          {/* List Articles */}
          <div className="news-list">
            {listItems.map((item) => (
              <article
                key={item.id}
                className="news-item-card"
                onClick={() => openExternalUrl(item.share_url)}
              >
                <img
                  src={item.thumb}
                  alt={item.title}
                  className="news-item-thumb"
                  loading="lazy"
                />
                <div className="news-item-content">
                  <span className="news-badge-small">Truyền thông sự kiện</span>
                  <h4 className="news-item-title">{item.title}</h4>
                  <div className="news-meta">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v5l3 3" />
                    </svg>
                    <span>{formatDate(item.created_date)}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
```

---

### Bước 3.2: Định nghĩa Stylesheet (`src/css/app.css`)

Bổ sung các quy tắc CSS vào cuối file `src/css/app.css`:

```css
/* ==========================================================================
   News Section Layout (Mockup exact design)
   ========================================================================== */
.news-section {
  margin-top: var(--space-4);
  padding: var(--space-4);
  background: var(--color-surface, #ffffff);
  border-radius: var(--radius-lg, 16px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.news-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-3);
}

.news-header-title-wrap {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.news-header-icon {
  color: #c8491c;
  display: inline-flex;
}

.news-header-title {
  font-size: 1.125rem;
  font-weight: 700;
  color: #c8491c;
  margin: 0;
}

.news-header-link {
  font-size: 0.875rem;
  color: #666666;
  background: none;
  border: none;
  cursor: pointer;
}

/* Featured Article */
.news-featured-card {
  position: relative;
  border-radius: var(--radius-md, 12px);
  overflow: hidden;
  margin-bottom: var(--space-3);
  cursor: pointer;
}

.news-featured-image {
  width: 100%;
  height: 190px;
  object-fit: cover;
  display: block;
}

.news-featured-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: var(--space-3);
  background: linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 70%, transparent 100%);
  color: #ffffff;
}

.news-badge {
  display: inline-block;
  font-size: 0.75rem;
  font-weight: 600;
  color: #d97706;
  background: rgba(255, 255, 255, 0.9);
  padding: 2px 8px;
  border-radius: 4px;
  margin-bottom: 6px;
}

.news-featured-title {
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1.35;
  color: #ffffff;
  margin: 0 0 6px 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.news-meta {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.75rem;
  opacity: 0.9;
}

/* List Article Cards */
.news-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.news-item-card {
  display: flex;
  gap: var(--space-3);
  padding-bottom: var(--space-3);
  border-bottom: 1px solid var(--color-border, #f0f0f0);
  cursor: pointer;
}

.news-item-card:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.news-item-thumb {
  width: 96px;
  height: 80px;
  border-radius: 8px;
  object-fit: cover;
  flex-shrink: 0;
}

.news-item-content {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  flex: 1;
}

.news-badge-small {
  font-size: 0.75rem;
  font-weight: 600;
  color: #d97706;
}

.news-item-title {
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.3;
  color: #1a1a1a;
  margin: 2px 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
```

---

## 🔍 4. Tiêu chí Kiểm thử & Nghiệm thu Phase 3 (Verification)

1. **TypeScript Typecheck:**
   ```bash
   npm run typecheck
   ```
   *Yêu cầu:* `NewsSection.tsx` không có lỗi JSX hay type props missing.

2. **Kiểm tra Giao diện Visual Component:**
   - Đảm bảo thẻ featured có nền gradient tối bên dưới.
   - Thẻ danh sách thứ 2 trở đi xếp theo hàng ngang (thumbnail bên trái, nội dung bên phải).
