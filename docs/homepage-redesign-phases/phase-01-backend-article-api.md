# Phase 01 — Backend Article API Proxy (Zalo OA News API)

> **Phân loại công việc:** 🔧 **HỆ THỐNG / BACKEND (SYSTEM ENGINE)**  
> **Mục tiêu:** Xây dựng endpoint proxy trên Express Backend để tự động kết nối và lấy danh sách bài viết/tin tức từ Zalo Official Account (OA) thông qua Zalo Open API v2.0.

---

## 📌 1. Bối cảnh & Lý do triển khai Hệ thống

Zalo OA cho phép quản trị viên đăng tải các bài viết tuyên truyền, tin tức địa phương. Tuy nhiên, trình duyệt trong Zalo Mini App không thể trực tiếp gọi API của Zalo Open API (`https://openapi.zalo.me`) do rào cản CORS và yêu cầu bảo mật `access_token` của OA.

Do đó, **Hệ thống Backend Express** đóng vai trò Proxy:
1. Tự động lấy và duy trì `access_token` của Zalo OA thông qua `getOAToken()` từ `zaloOA.service.ts`.
2. Gọi endpoint chính thức của Zalo OA: `GET https://openapi.zalo.me/v2.0/article/getslice`.
3. Chuẩn hóa dữ liệu trả về theo format Envelope API chung của dự án (`{ success: true, data: { articles: [...], total: N } }`).

---

## 📁 2. Danh sách File cần Chỉnh sửa / Tạo mới (Hệ thống)

| Thao tác | Đường dẫn File | Vai trò nghiệp vụ |
|---|---|---|
| **[NEW]** | [`backend/src/services/article.service.ts`](file:///d:/2025/src/zalo_mini_app_test/my-app-test-1/backend/src/services/article.service.ts) | Service giao tiếp với Zalo OA Open API |
| **[NEW]** | [`backend/src/controllers/article.controller.ts`](file:///d:/2025/src/zalo_mini_app_test/my-app-test-1/backend/src/controllers/article.controller.ts) | Controller tiếp nhận request, validate query params |
| **[NEW]** | [`backend/src/routes/article.routes.ts`](file:///d:/2025/src/zalo_mini_app_test/my-app-test-1/backend/src/routes/article.routes.ts) | Định nghĩa đường dẫn `GET /api/articles` |
| **[MODIFY]** | [`backend/src/app.ts`](file:///d:/2025/src/zalo_mini_app_test/my-app-test-1/backend/src/app.ts) | Khai báo và đăng ký route `/api/articles` vào Express App |

---

## 📝 3. Triển khai Chi tiết từng Bước (Step-by-Step)

### Bước 1.1: Tạo Article Service (`backend/src/services/article.service.ts`)
- **Nhiệm vụ:** Tái sử dụng `getOAToken()` từ `zaloOA.service.ts` để gọi API Zalo.
- **Cấu trúc dữ liệu bài viết (OAArticle Interface):**
  - `id`: Mã bài viết.
  - `title`: Tiêu đề bài viết.
  - `description`: Tóm tắt nội dung bài viết.
  - `thumb`: URL hình ảnh đại diện (thumbnail).
  - `share_url`: Link bài viết gốc trên Zalo OA.
  - `created_date`: Ngày tạo (timestamp).
  - `total_view`: Lượt xem.
- **Logic xử lý lỗi:** Nếu không lấy được OA Token hoặc Zalo trả về mã lỗi (`error !== 0`), log cảnh báo qua `logger.warn` và trả về mảng rỗng `{ articles: [], total: 0 }` để giao diện frontend không bị sập.

#### Mã nguồn dự kiến cho `backend/src/services/article.service.ts`:
```typescript
import axios from 'axios';
import { getOAToken } from './zaloOA.service';
import logger from '../utils/logger';

export interface OAArticle {
  id: string;
  title: string;
  description: string;
  thumb: string;
  status: number;
  type: number;
  total_view: number;
  share_url: string;
  created_date: number;
  updated_date: number;
}

interface OAArticleSliceResponse {
  error: number;
  message: string;
  data?: {
    articles: OAArticle[];
    total: number;
  };
}

export async function getOAArticles(
  offset = 0,
  limit = 10
): Promise<{ articles: OAArticle[]; total: number }> {
  const token = await getOAToken();

  if (!token) {
    logger.warn('No OA token available, cannot fetch articles');
    return { articles: [], total: 0 };
  }

  const res = await axios.get<OAArticleSliceResponse>(
    'https://openapi.zalo.me/v2.0/article/getslice',
    {
      headers: { access_token: token },
      params: { offset, limit, type: 'normal' },
    }
  );

  if (res.data.error !== 0 || !res.data.data) {
    logger.warn('Zalo OA Article API error:', {
      error: res.data.error,
      message: res.data.message,
    });
    return { articles: [], total: 0 };
  }

  return res.data.data;
}
```

---

### Bước 1.2: Tạo Article Controller (`backend/src/controllers/article.controller.ts`)
- **Nhiệm vụ:** Đọc query params `offset` và `limit` từ request người dùng.
- **Ràng buộc bảo mật & Giới hạn:**
  - `offset`: Ép kiểu số nguyên, tối thiểu = 0.
  - `limit`: Ép kiểu số nguyên, tối thiểu = 1, tối đa = 20 (tránh bị lạm dụng bandwidth).
- **Phản hồi:** Trả về HTTP Status 200 kèm JSON chuẩn `{ success: true, data: { articles, total } }`.

#### Mã nguồn dự kiến cho `backend/src/controllers/article.controller.ts`:
```typescript
import { Request, Response, NextFunction } from 'express';
import { getOAArticles } from '../services/article.service';

export const getArticles = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const offset = Math.max(0, parseInt(req.query.offset as string) || 0);
    const limit = Math.min(20, Math.max(1, parseInt(req.query.limit as string) || 10));

    const data = await getOAArticles(offset, limit);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};
```

---

### Bước 1.3: Tạo Article Route (`backend/src/routes/article.routes.ts`)
- **Nhiệm vụ:** Khai báo HTTP GET endpoint cho bài viết.
- **Lưu ý bảo mật:** Tin tức công cộng không yêu cầu đăng nhập JWT, cho phép truy cập public.

#### Mã nguồn dự kiến cho `backend/src/routes/article.routes.ts`:
```typescript
import { Router } from 'express';
import * as articleController from '../controllers/article.controller';

const router = Router();

router.get('/', articleController.getArticles);

export default router;
```

---

### Bước 1.4: Đăng ký Route trong `backend/src/app.ts`
- **Nhiệm vụ:** Import `articleRoutes` và gắn vào ứng dụng Express tại `/api/articles`.
- **Rate Limiting:** Sử dụng `publicQuizRateLimiter` để chống DDOS / spam request.

#### Mã nguồn chỉnh sửa dự kiến trong `backend/src/app.ts`:
```typescript
// Import route
import articleRoutes from './routes/article.routes';

// Đăng ký route với Rate Limiter công cộng
app.use('/api/articles', publicQuizRateLimiter, articleRoutes);
```

---

## 🔍 4. Tiêu chí Kiểm thử & Nghiệm thu Phase 1 (Verification)

1. **Biên dịch TypeScript Backend:**
   ```bash
   cd backend
   npm run build
   ```
   *Yêu cầu:* `tsc` hoàn tất không có bất kỳ lỗi Syntax hay Type error nào.

2. **Kiểm tra Endpoint thực tế:**
   Chạy backend dev server (`npm run dev` trong thư mục `backend`) và thực hiện HTTP GET:
   ```bash
   curl http://localhost:3001/api/articles?offset=0&limit=5
   ```
   *Yêu cầu:* Kết quả trả về JSON có dạng:
   ```json
   {
     "success": true,
     "data": {
       "articles": [],
       "total": 0
     }
   }
   ```
