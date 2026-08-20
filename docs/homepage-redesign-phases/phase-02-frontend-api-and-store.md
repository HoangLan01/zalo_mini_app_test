# Phase 02 — Frontend API Client & State Store (Data Layer)

> **Phân loại công việc:** 🔧 **HỆ THỐNG / DATA LAYER (FRONTEND STATE ENGINE)**  
> **Mục tiêu:** Cài đặt các hàm tích hợp API giao tiếp với Backend Proxy và tạo Zustand Store để quản lý trạng thái tải tin tức bài viết từ Zalo OA trên Mini App.

---

## 📌 1. Bối cảnh & Lý do triển khai Tầng Dữ liệu (Data Layer)

Để các component UI trên Mini App có thể hiển thị bài viết tin tức một cách mượt mà, quản lý tốt các trạng thái `isLoading`, `error`, và lưu bộ nhớ đệm (cache state) khi người dùng chuyển đổi tab, dự án cần:
1. Hàm `fetchArticles()` ở tầng Client Service để gọi HTTP Request lên Backend endpoint `/api/articles`.
2. Một Zustand Store độc lập `newsStore.ts` tuân theo chuẩn kiến trúc của dự án (tương tự `eventStore.ts`, `heritageStore.ts`).

---

## 📁 2. Danh sách File cần Chỉnh sửa / Tạo mới (Hệ thống Data Layer)

| Thao tác | Đường dẫn File | Vai trò nghiệp vụ |
|---|---|---|
| **[MODIFY]** | [`src/services/api.ts`](file:///d:/2025/src/zalo_mini_app_test/my-app-test-1/src/services/api.ts) | Định nghĩa `Article` Interface và xuất hàm `fetchArticles()` |
| **[NEW]** | [`src/store/newsStore.ts`](file:///d:/2025/src/zalo_mini_app_test/my-app-test-1/src/store/newsStore.ts) | Zustand Store quản lý trạng thái articles, loading, error |

---

## 📝 3. Triển khai Chi tiết từng Bước (Step-by-Step)

### Bước 2.1: Cập nhật API Client Service (`src/services/api.ts`)
- **Nhiệm vụ:** Định nghĩa kiểu dữ liệu `Article` ở phía Frontend và viết hàm `fetchArticles(offset, limit)`.
- **Đặc điểm:**
  - `fetchArticles` sử dụng phương thức `fetch()` chuẩn trực tiếp đến `BASE_URL/api/articles`.
  - Vì tin tức là nội dung công khai nên không bắt buộc đính kèm Zalo JWT token (giúp tối ưu tốc độ phản hồi).
  - Sử dụng hàm helper `readApiResponse<T>` để tự động mở gói API Envelope.

#### Mã nguồn chỉnh sửa dự kiến cho `src/services/api.ts`:
```typescript
export interface Article {
  id: string;
  title: string;
  description: string;
  thumb: string;
  share_url: string;
  status: number;
  total_view: number;
  created_date: number;
  updated_date: number;
}

export async function fetchArticles(
  offset = 0,
  limit = 10
): Promise<{ articles: Article[]; total: number }> {
  const res = await fetch(
    `${BASE_URL}/api/articles?offset=${offset}&limit=${limit}`
  );
  return readApiResponse<{ articles: Article[]; total: number }>(res);
}
```

---

### Bước 2.2: Tạo Zustand Store cho Tin tức (`src/store/newsStore.ts`)
- **Nhiệm vụ:** Quản lý state toàn cục cho tin tức bài viết.
- **State Interface:**
  - `articles`: Mảng danh sách bài viết `Article[]`.
  - `isLoading`: Trạng thái boolean đang tải dữ liệu.
  - `error`: Chuỗi thông báo lỗi (nếu có).
  - `fetchArticles`: Hàm async kích hoạt việc gọi API và lưu vào state.

#### Mã nguồn dự kiến cho `src/store/newsStore.ts`:
```typescript
import { create } from 'zustand';
import { Article, fetchArticles } from '@/services/api';

interface NewsState {
  articles: Article[];
  isLoading: boolean;
  error: string | null;
  fetchArticles: () => Promise<void>;
}

export const useNewsStore = create<NewsState>((set) => ({
  articles: [],
  isLoading: false,
  error: null,

  fetchArticles: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await fetchArticles(0, 10);
      set({ articles: data.articles, isLoading: false });
    } catch (error: any) {
      set({ error: error.message || 'Không thể tải tin tức', isLoading: false });
    }
  },
}));
```

---

## 🔍 4. Tiêu chí Kiểm thử & Nghiệm thu Phase 2 (Verification)

1. **Kiểm tra TypeScript Typecheck:**
   ```bash
   npm run typecheck
   ```
   *Yêu cầu:* TypeScript compiler xác nhận không có lỗi type mismatched giữa `Article` interface và Zustand Store.

2. **Kiểm tra Unit Test / Build:**
   ```bash
   npm run test
   ```
   *Yêu cầu:* Toàn bộ các test suite hiện tại trong `src/__tests__/` tiếp tục vượt qua 100%.
