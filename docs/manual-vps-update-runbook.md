# Runbook cập nhật VPS thủ công

Tài liệu này dùng cho các lần cập nhật hệ thống Phường Tùng Thiện sau khi VPS đã được cài đặt. Quy trình cài đặt VPS, PostgreSQL, Nginx và SSL lần đầu nằm trong [`docs/deploy-vps.md`](./deploy-vps.md).

## 1. Phạm vi triển khai

| Thành phần                        | Cách phát hành                                             | Có cần thao tác VPS?                     |
| --------------------------------- | ---------------------------------------------------------- | ---------------------------------------- |
| Zalo Mini App                     | Zalo Mini App Extension hoặc pipeline GitLab               | Không, trừ khi thay đổi backend/API      |
| Admin                             | Build `admin/dist/`, đồng bộ lên Nginx                     | Có                                       |
| Backend API                       | Build `backend/dist/`, đồng bộ release, chạy Prisma và PM2 | Có                                       |
| Website tĩnh `phuongtungthien.vn` | Build `www/`, đồng bộ lên Nginx                            | Chỉ khi website này thực sự được sử dụng |

Deploy file tĩnh lên `phuongtungthien.vn` **không tự cập nhật phiên bản Mini App trong Zalo**.

## 2. Topology production hiện tại

```text
Admin:       https://admin.phuongtungthien.vn
API:         https://api.phuongtungthien.vn
Web tĩnh:    https://phuongtungthien.vn
VPS:         <VPS_USER>@<VPS_IP>
PM2 app:     tung-thien-backend
```

```text
/var/www/phuongtungthien/frontend   # Web tĩnh, không phải kênh phát hành Zalo
/var/www/phuongtungthien/admin      # Admin
/opt/phuongtungthien/backend        # Backend
/var/backups/phuongtungthien        # Backup trước mỗi lần deploy
```

Không ghi IP, mật khẩu, private key, access token hoặc refresh token thật vào repository.

## 3. Quy tắc an toàn

1. Kiểm tra đúng phạm vi thay đổi trước khi build.
2. Không build production với API localhost.
3. Luôn backup trước khi dùng `rsync --delete`.
4. Chỉ dùng `--delete` với đúng thư mục đích đã xác minh.
5. Không đồng bộ đè `.env`, `logs` hoặc `node_modules` của backend.
6. Không restart PM2 cho thay đổi chỉ thuộc Admin hoặc Mini App UI.
7. Không chạy `npm audit fix --force` trực tiếp trên production.
8. Không chạy `cat .env` hoặc đưa secret vào log/chat.
9. Biến shell như `$deploy_tmp` mất khi thoát SSH; sau khi đăng nhập lại, dùng đường dẫn cụ thể.
10. `set -e` kết hợp với `exit 1` sẽ đóng phiên SSH khi lệnh kiểm tra thất bại. Chỉ dùng khi đã hiểu luồng lệnh.

## 4. Kiểm tra trước khi deploy

Tại máy Windows:

```powershell
cd D:\2025\src\zalo_mini_app_test\my-app-test-1

git status --short
git diff --stat
git diff --check
```

Không build nếu có thay đổi ngoài phạm vi chưa được xem xét.

### 4.1 Mini App

```powershell
npm run check:env-examples
npm run check:vi-encoding
npm run typecheck
npm test
```

Biến build Testing/production:

```dotenv
VITE_API_URL=https://api.phuongtungthien.vn
VITE_ZALO_OA_ID=<OA_ID>
VITE_ENABLE_DEV_AUTH=false
```

### 4.2 Admin

```powershell
cd admin
npm ci
npx tsc --noEmit
$env:VITE_API_URL="https://api.phuongtungthien.vn"
npm run build
cd ..
```

### 4.3 Backend

```powershell
cd backend
npm ci
npx prisma validate
npx tsc --noEmit
npm test
npm run build

Test-Path .\dist\server.js
cd ..
```

Backend hiện dùng Node 20/CommonJS. Trước khi thay đổi dependency HTML sanitizer, kiểm tra:

```powershell
cd backend
npm ls sanitize-html htmlparser2
cd ..
```

Không nâng dependency chỉ để làm sạch audit nếu test/runtime CommonJS bị hỏng.

## 5. Kiểm tra VPS trước khi ghi dữ liệu

```powershell
ssh `
  -i "$env:USERPROFILE\.ssh\<DEPLOY_KEY>" `
  <VPS_USER>@<VPS_IP>
```

Trên VPS:

```bash
test -d /var/www/phuongtungthien/admin
test -d /opt/phuongtungthien/backend
test -f /opt/phuongtungthien/backend/.env

nginx -t
pm2 status

curl -fsS \
  -w '\nHTTP %{http_code}\n' \
  https://api.phuongtungthien.vn/health
```

Yêu cầu:

- Nginx hợp lệ.
- `tung-thien-backend` ở trạng thái `online`.
- API trả HTTP 200.

## 6. Tạo backup chung

Trên VPS:

```bash
release_stamp=$(date +%Y%m%d_%H%M%S)
backup_root="/var/backups/phuongtungthien/$release_stamp"

mkdir -p "$backup_root/admin"
mkdir -p "$backup_root/backend"

rsync -a \
  /var/www/phuongtungthien/admin/ \
  "$backup_root/admin/"

cd /opt/phuongtungthien/backend

cp -a \
  dist \
  prisma \
  package.json \
  package-lock.json \
  ecosystem.config.js \
  .env \
  "$backup_root/backend/"

test -f "$backup_root/admin/index.html"
test -f "$backup_root/backend/dist/server.js"
test -f "$backup_root/backend/.env"

echo "BACKUP_ROOT=$backup_root"
du -sh "$backup_root/admin" "$backup_root/backend"
```

Ghi lại `BACKUP_ROOT`. Không xóa backup cho đến khi hệ thống đã chạy ổn định.

## 7. Deploy Admin thủ công

### 7.1 Đóng gói local

```powershell
cd D:\2025\src\zalo_mini_app_test\my-app-test-1

$releaseDir = Join-Path $env:TEMP "phuongtungthien-admin-release"
New-Item -ItemType Directory -Path $releaseDir -Force | Out-Null

cd admin
$env:VITE_API_URL="https://api.phuongtungthien.vn"
npm run build

tar -czf "$releaseDir\admin.tar.gz" -C dist .
cd ..

Get-Item "$releaseDir\admin.tar.gz"
```

### 7.2 Upload

```powershell
scp `
  -i "$env:USERPROFILE\.ssh\<DEPLOY_KEY>" `
  "$releaseDir\admin.tar.gz" `
  <VPS_USER>@<VPS_IP>:/tmp/admin-release.tar.gz
```

### 7.3 Staging và deploy trên VPS

```bash
admin_stage=$(mktemp -d /tmp/phuongtungthien-admin.XXXXXX)

tar -xzf /tmp/admin-release.tar.gz -C "$admin_stage"

test -f "$admin_stage/index.html"
grep 'rel="icon"' "$admin_stage/index.html" || true

rsync -a --delete \
  "$admin_stage/" \
  /var/www/phuongtungthien/admin/

nginx -t

curl -fsSI https://admin.phuongtungthien.vn | head -n 5
```

Admin là file tĩnh; không restart PM2.

## 8. Deploy backend thủ công

Chỉ thực hiện khi source trong `backend/`, Prisma, API, auth, OA hoặc cấu hình backend thay đổi.

### 8.1 Đóng gói local

```powershell
cd D:\2025\src\zalo_mini_app_test\my-app-test-1\backend

npm ci
npx prisma validate
npm test
npm run build

Test-Path .\dist\server.js

$releaseDir = Join-Path $env:TEMP "phuongtungthien-backend-release"
New-Item -ItemType Directory -Path $releaseDir -Force | Out-Null

tar -czf "$releaseDir\backend.tar.gz" `
  dist `
  prisma `
  package.json `
  package-lock.json `
  ecosystem.config.js

Get-Item "$releaseDir\backend.tar.gz"
```

Không đưa `.env`, `node_modules` hoặc `logs` vào archive.

### 8.2 Upload

```powershell
scp `
  -i "$env:USERPROFILE\.ssh\<DEPLOY_KEY>" `
  "$releaseDir\backend.tar.gz" `
  <VPS_USER>@<VPS_IP>:/tmp/backend-release.tar.gz
```

### 8.3 Staging trên VPS

```bash
backend_stage=$(mktemp -d /tmp/phuongtungthien-backend.XXXXXX)

tar -xzf /tmp/backend-release.tar.gz -C "$backend_stage"

test -f "$backend_stage/dist/server.js"
test -f "$backend_stage/package-lock.json"
test -f "$backend_stage/prisma/schema.prisma"

echo "BACKEND_STAGE=$backend_stage"
du -sh "$backend_stage"
```

Nếu release thêm route mới, kiểm tra file/route tương ứng trước khi deploy.

### 8.4 Đồng bộ nhưng chưa restart

```bash
cd /opt/phuongtungthien/backend

rsync -a --delete \
  "$backend_stage/dist/" \
  /opt/phuongtungthien/backend/dist/

rsync -a --delete \
  "$backend_stage/prisma/" \
  /opt/phuongtungthien/backend/prisma/

cp -a \
  "$backend_stage/package.json" \
  "$backend_stage/package-lock.json" \
  "$backend_stage/ecosystem.config.js" \
  /opt/phuongtungthien/backend/

test -f .env

npm ci
npx prisma generate
npx prisma migrate status
```

Chỉ tiếp tục khi Prisma báo schema up to date hoặc đã xác định rõ migration cần áp dụng.

### 8.5 Migration và restart

Nếu có migration pending:

```bash
npx prisma migrate deploy
```

Sau đó:

```bash
npm prune --omit=dev

pm2 startOrReload ecosystem.config.js --update-env

sleep 5

pm2 status

curl -fsS \
  -w '\nHTTP %{http_code}\n' \
  https://api.phuongtungthien.vn/health
```

Yêu cầu backend `online` và health HTTP 200.

## 9. Kiểm tra OA Article API

Backend ưu tiên cặp token trong bảng PostgreSQL `oa_tokens`. `.env` chỉ dùng để bootstrap khi database chưa có token.

Tên biến đúng trên VPS:

```dotenv
ZALO_OA_ACCESS_TOKEN=<OA_ACCESS_TOKEN>
ZALO_OA_REFRESH_KEY=<OA_REFRESH_TOKEN>
```

`ZALO_REFRESH_TOKEN` trong GitLab là token của pipeline Mini App, không phải OA refresh token.

Kiểm tra mà không in secret:

```bash
cd /opt/phuongtungthien/backend

node dist/check_db.js

http_code=$(curl -sS \
  -o /tmp/oa-articles-check.json \
  -w '%{http_code}' \
  'https://api.phuongtungthien.vn/api/articles?offset=0&limit=10')

echo "ARTICLES_HTTP=$http_code"

node -e "
const fs = require('fs');
const result = JSON.parse(fs.readFileSync('/tmp/oa-articles-check.json', 'utf8'));
console.log({
  success: result.success,
  total: result.data?.total,
  articleCount: result.data?.articles?.length,
  errorCode: result.error?.code,
  errorMessage: result.error?.message
});
"
```

Yêu cầu:

- HTTP 200.
- `success: true`.
- `articleCount` lớn hơn 0 khi OA có bài.
- `OAToken in DB: Found`.

Access token được làm mới theo yêu cầu khi còn dưới 10 phút. Backend lưu cả access token và refresh token đã xoay vào database; `.env` không tự thay đổi.

## 10. Phát hành Zalo Mini App

Mini App không được cập nhật chỉ bằng cách deploy lên VPS.

Trước khi deploy Testing:

```dotenv
VITE_API_URL=https://api.phuongtungthien.vn
VITE_ZALO_OA_ID=<OA_ID>
VITE_ENABLE_DEV_AUTH=false
```

Quy trình:

1. Dừng Preview/Dev cũ.
2. Trong VS Code nhấn `Ctrl+Shift+P`.
3. Chọn `Developer: Reload Window`.
4. Deploy bản Testing mới bằng Zalo Mini App Extension hoặc GitLab pipeline.
5. Quét QR Testing mới, không dùng QR cũ.
6. Kiểm tra API, quyền Zalo, WebView và UI trên thiết bị.

`.env` local bị Git ignore. Nếu build bằng GitLab, tạo CI/CD Variables:

```text
VITE_API_URL=https://api.phuongtungthien.vn
VITE_ZALO_OA_ID=<OA_ID>
VITE_ENABLE_DEV_AUTH=false
```

## 11. Kiểm tra sau deploy

```bash
curl -fsSI https://admin.phuongtungthien.vn | head -n 5

curl -fsS \
  -w '\nHTTP %{http_code}\n' \
  https://api.phuongtungthien.vn/health

pm2 status
pm2 logs tung-thien-backend --lines 100 --nostream
```

Kiểm tra trên trình duyệt/Zalo:

- Admin đăng nhập và chuyển trang bình thường.
- Mini App dùng API production, không gọi localhost.
- OA articles hiển thị và mở chi tiết được.
- Permission chỉ được yêu cầu theo đúng luồng người dùng.
- BottomNav, sticky action và safe-area không che nội dung cuối trang.

## 12. Rollback Admin

Thay `<BACKUP_ROOT>` bằng đường dẫn đã ghi ở bước backup:

```bash
rsync -a --delete \
  <BACKUP_ROOT>/admin/ \
  /var/www/phuongtungthien/admin/

nginx -t
curl -fsSI https://admin.phuongtungthien.vn | head -n 5
```

## 13. Rollback backend

```bash
cd /opt/phuongtungthien/backend

rsync -a --delete \
  <BACKUP_ROOT>/backend/dist/ \
  ./dist/

rsync -a --delete \
  <BACKUP_ROOT>/backend/prisma/ \
  ./prisma/

cp -a \
  <BACKUP_ROOT>/backend/package.json \
  <BACKUP_ROOT>/backend/package-lock.json \
  <BACKUP_ROOT>/backend/ecosystem.config.js \
  <BACKUP_ROOT>/backend/.env \
  ./

npm ci
npx prisma generate
npm prune --omit=dev

pm2 startOrReload ecosystem.config.js --update-env

curl -fsS \
  -w '\nHTTP %{http_code}\n' \
  https://api.phuongtungthien.vn/health
```

Rollback code không tự rollback dữ liệu database. Nếu migration có thay đổi phá vỡ schema/dữ liệu, cần kế hoạch database riêng trước khi deploy.

## 14. Dọn staging sau khi xác minh

Chỉ dọn sau khi Admin/API/Mini App đã được kiểm tra.

```bash
rm -f /tmp/admin-release.tar.gz
rm -f /tmp/backend-release.tar.gz
rm -f /tmp/oa-articles-check.json
```

Với thư mục `mktemp`, dùng đường dẫn cụ thể đã in ra. Không dựa vào biến shell sau khi đăng nhập SSH lại.

Ví dụ:

```bash
ls -ld /tmp/phuongtungthien-admin.ABC123
rm -rf -- /tmp/phuongtungthien-admin.ABC123
```

Không xóa `BACKUP_ROOT` ngay sau deploy.

## 15. Checklist kết thúc

- [ ] Source đã được kiểm tra và commit phù hợp.
- [ ] Test/typecheck/build đúng phạm vi đều đạt.
- [ ] Build production không chứa API localhost.
- [ ] Backup Admin/backend đã được tạo và ghi lại đường dẫn.
- [ ] `.env` backend vẫn tồn tại và không bị ghi đè.
- [ ] Prisma status/migration đã được kiểm tra.
- [ ] PM2 backend online.
- [ ] API health HTTP 200.
- [ ] OA articles trả dữ liệu nếu tính năng liên quan.
- [ ] Admin đã kiểm tra trực quan.
- [ ] Mini App đã phát hành bằng Zalo Testing/Production, không chỉ deploy VPS.
- [ ] Staging tạm đã dọn; backup vẫn được giữ.

## 16. Tự động hóa sau này

GitHub Actions nên dùng các cấu hình sau:

Repository Variables:

```text
PROD_API_URL=https://api.phuongtungthien.vn
PROD_ZALO_OA_ID=<OA_ID>
```

Repository Secrets:

```text
SSH_HOST
SSH_USER
SSH_PRIVATE_KEY
DEPLOY_FRONTEND_DIR
DEPLOY_ADMIN_DIR
DEPLOY_BACKEND_DIR
```

Workflow cần:

- Chỉ deploy phần có thay đổi.
- Có quality gate trước khi ghi VPS.
- Không restart backend cho thay đổi frontend/Admin.
- Giữ nguyên `.env`, `logs`, `node_modules` backend.
- Kiểm tra HTTP/health sau deploy.
- Hỗ trợ chạy thủ công theo target để thử nghiệm trước.
