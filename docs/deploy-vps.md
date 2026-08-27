# VPS production deployment runbook

Tai lieu nay chuan bi cac buoc dua he thong len VPS theo topology production:

- Frontend mini app: `https://phuongtungthien.vn`
- Admin: `https://admin.phuongtungthien.vn`
- Backend API: `https://api.phuongtungthien.vn`

## 1. Chuan bi domain va VPS

1. Tao 3 ban ghi DNS tro ve IP VPS:
   - `A phuongtungthien.vn -> <VPS_IP>`
   - `A admin.phuongtungthien.vn -> <VPS_IP>`
   - `A api.phuongtungthien.vn -> <VPS_IP>`
2. VPS khuyen nghi:
   - Ubuntu 22.04/24.04 LTS
   - RAM tu 2 GB tro len
   - 1 vCPU tro len
   - Disk tu 30 GB tro len
3. Mo firewall:
   - `22/tcp` cho SSH
   - `80/tcp` va `443/tcp` cho web/SSL

## 2. Cai package tren VPS

Dang nhap VPS bang user co sudo, sau do cai cac thanh phan nen:

```bash
sudo apt update
sudo apt install -y nginx git curl rsync ufw certbot python3-certbot-nginx postgresql postgresql-contrib
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw --force enable
```

Kiem tra:

```bash
node -v
npm -v
pm2 -v
nginx -v
psql --version
```

## 3. Tao thu muc deploy

Vi du dung user deploy la `ubuntu`:

```bash
sudo mkdir -p /var/www/phuongtungthien/frontend
sudo mkdir -p /var/www/phuongtungthien/admin
sudo mkdir -p /opt/phuongtungthien/backend
sudo chown -R ubuntu:ubuntu /var/www/phuongtungthien /opt/phuongtungthien
```

Cac gia tri nay tuong ung GitHub Secrets:

- `DEPLOY_FRONTEND_DIR=/var/www/phuongtungthien/frontend`
- `DEPLOY_ADMIN_DIR=/var/www/phuongtungthien/admin`
- `DEPLOY_BACKEND_DIR=/opt/phuongtungthien/backend`

## 4. Tao database PostgreSQL

Dang nhap postgres va tao database/user production:

```bash
sudo -u postgres psql
```

Trong prompt `psql`:

```sql
CREATE USER tungthien_app WITH PASSWORD '<strong-db-password>';
CREATE DATABASE tungthien_prod OWNER tungthien_app;
GRANT ALL PRIVILEGES ON DATABASE tungthien_prod TO tungthien_app;
\q
```

`DATABASE_URL` se co dang:

```text
postgresql://tungthien_app:<strong-db-password>@127.0.0.1:5432/tungthien_prod?schema=public
```

## 5. Tao backend .env production

Tao file `/opt/phuongtungthien/backend/.env` tren VPS. Khong commit file nay vao git.

```bash
nano /opt/phuongtungthien/backend/.env
```

Noi dung mau:

```dotenv
NODE_ENV=production
PORT=3000
TRUST_PROXY=1

APP_URL=https://phuongtungthien.vn
ADMIN_APP_URL=https://admin.phuongtungthien.vn
COOKIE_DOMAIN=api.phuongtungthien.vn
ADMIN_COOKIE_SAME_SITE=strict

DATABASE_URL=postgresql://tungthien_app:<strong-db-password>@127.0.0.1:5432/tungthien_prod?schema=public

JWT_SECRET=<long-random-secret>
JWT_EXPIRES_IN=2h
ADMIN_JWT_EXPIRES_IN=8h

SUPER_ADMIN_EMAIL=<admin-email>
SUPER_ADMIN_INITIAL_PASSWORD=<initial-password>
SUPER_ADMIN_DISPLAY_NAME=<display-name>

ENABLE_DEV_AUTH=false

ZALO_APP_ID=<zalo-app-id>
ZALO_APP_SECRET=<zalo-app-secret>
ZALO_OA_ID=<zalo-oa-id>
ZALO_OA_ACCESS_TOKEN=<zalo-oa-access-token>
ZALO_OA_REFRESH_KEY=<zalo-oa-refresh-key>
ZALO_OA_SECRET_KEY=<zalo-oa-secret-key>
ZALO_FEEDBACK_ADMIN_USER_IDS=
ZALO_BOOKING_ADMIN_USER_IDS=
ZALO_LEADER_USER_ID=

ZALO_ZNS_OA_TOKEN=
ZNS_TEMPLATE_BOOKING_RECEIVED=
ZNS_TEMPLATE_BOOKING_CONFIRMED=
ZNS_TEMPLATE_BOOKING_REJECTED=
ZNS_TEMPLATE_BOOKING_REMINDER=
ZNS_TEMPLATE_FEEDBACK_RECEIVED=
ZNS_TEMPLATE_FEEDBACK_UPDATED=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_CREATION_WINDOW_MS=900000
RATE_LIMIT_GLOBAL_MAX_REQUESTS=1000
RATE_LIMIT_GLOBAL_IP_MAX_REQUESTS=5000
RATE_LIMIT_ZALO_LOGIN_MAX_REQUESTS=500
RATE_LIMIT_ADMIN_LOGIN_MAX_REQUESTS=30
RATE_LIMIT_ADMIN_QUIZ_MAX_REQUESTS=500
RATE_LIMIT_ADMIN_BOOKING_MAX_REQUESTS=500
RATE_LIMIT_PUBLIC_QUIZ_MAX_REQUESTS=500
RATE_LIMIT_PUBLIC_CONTENT_MAX_REQUESTS=3000
RATE_LIMIT_FEEDBACK_CREATE_IP_MAX_REQUESTS=10
RATE_LIMIT_FEEDBACK_CREATE_MAX_REQUESTS=10
RATE_LIMIT_BOOKING_CREATE_IP_MAX_REQUESTS=10
RATE_LIMIT_BOOKING_CREATE_MAX_REQUESTS=10
RATE_LIMIT_RATING_CREATE_IP_MAX_REQUESTS=10
RATE_LIMIT_RATING_CREATE_MAX_REQUESTS=10
```

Tao secret manh:

```bash
openssl rand -base64 48
```

## 6. Cap SSL va cau hinh Nginx

Cap mot certificate Let's Encrypt gom ca 3 domain. Buoc nay can DNS da tro dung VPS va port 80 dang mo:

```bash
sudo systemctl stop nginx
sudo certbot certonly --standalone \
  -d phuongtungthien.vn \
  -d admin.phuongtungthien.vn \
  -d api.phuongtungthien.vn
sudo systemctl start nginx
```

Vi certificate standalone can dung port 80 khi gia han, tao renewal hook:

```bash
sudo mkdir -p /etc/letsencrypt/renewal-hooks/pre /etc/letsencrypt/renewal-hooks/post
printf '#!/bin/sh\nsystemctl stop nginx\n' | sudo tee /etc/letsencrypt/renewal-hooks/pre/stop-nginx >/dev/null
printf '#!/bin/sh\nsystemctl start nginx\n' | sudo tee /etc/letsencrypt/renewal-hooks/post/start-nginx >/dev/null
sudo chmod +x /etc/letsencrypt/renewal-hooks/pre/stop-nginx /etc/letsencrypt/renewal-hooks/post/start-nginx
```

Copy noi dung tu `backend/nginx-config` len VPS. File mau nay dung chung certificate tai `/etc/letsencrypt/live/phuongtungthien.vn/` cho ca 3 virtual host:

```bash
sudo nano /etc/nginx/sites-available/phuongtungthien
sudo ln -s /etc/nginx/sites-available/phuongtungthien /etc/nginx/sites-enabled/phuongtungthien
sudo nginx -t
sudo systemctl reload nginx
```

Kiem tra tu dong gia han:

```bash
sudo certbot renew --dry-run
```

## 7. Deploy lan dau thu cong

Chay pre-deploy check tren may local:

```powershell
.\scripts\pre-deploy-check.ps1
```

Build frontend mini app:

```powershell
$env:VITE_API_URL="https://api.phuongtungthien.vn"
$env:VITE_ZALO_OA_ID="<zalo-oa-id>"
npm ci
npm run build
rsync -az --delete www/ ubuntu@<VPS_IP>:/var/www/phuongtungthien/frontend/
```

Build admin:

```powershell
cd admin
$env:VITE_API_URL="https://api.phuongtungthien.vn"
npm ci
npm run build
rsync -az --delete dist/ ubuntu@<VPS_IP>:/var/www/phuongtungthien/admin/
cd ..
```

Build va upload backend:

```powershell
cd backend
npm ci
npx prisma generate
npm run build
rsync -az --delete dist prisma package.json package-lock.json ecosystem.config.js ubuntu@<VPS_IP>:/opt/phuongtungthien/backend/
cd ..
```

Tren VPS:

```bash
cd /opt/phuongtungthien/backend
npm ci --omit=dev
npx prisma generate
npx prisma migrate deploy
mkdir -p logs
pm2 startOrReload ecosystem.config.js --update-env
pm2 startup
```

`pm2 startup` se in ra mot lenh `sudo ...`. Copy va chay lenh do, sau do:

```bash
pm2 save
```

Neu chua tao tai khoan super admin:

```bash
cd /opt/phuongtungthien/backend
node dist/bootstrapSuperAdmin.js
pm2 restart tung-thien-backend --update-env
```

## 8. Bat GitHub Actions CD

Tao GitHub Repository Variables:

- `PROD_API_URL=https://api.phuongtungthien.vn`
- `PROD_ZALO_OA_ID=<zalo-oa-id>`

Tao GitHub Secrets:

- `SSH_HOST=<VPS_IP_or_domain>`
- `SSH_USER=ubuntu`
- `SSH_PRIVATE_KEY=<private-key-for-deploy>`
- `DEPLOY_FRONTEND_DIR=/var/www/phuongtungthien/frontend`
- `DEPLOY_ADMIN_DIR=/var/www/phuongtungthien/admin`
- `DEPLOY_BACKEND_DIR=/opt/phuongtungthien/backend`

Kiem tra deploy bang `workflow_dispatch` truoc khi merge/push len `main`.

## 9. Kiem tra sau deploy

```bash
curl -I https://phuongtungthien.vn
curl -I https://admin.phuongtungthien.vn
curl https://api.phuongtungthien.vn/health
pm2 status
pm2 logs tung-thien-backend --lines 100
```

Can thay:

- Frontend tra ve HTTP 200.
- Admin tra ve HTTP 200.
- API `/health` tra ve JSON co `status: ok`.
- PM2 app `tung-thien-backend` o trang thai `online`.

## 10. Backup va van hanh

Thiet lap backup database hang ngay:

```bash
sudo mkdir -p /opt/phuongtungthien/backups
sudo chown -R ubuntu:ubuntu /opt/phuongtungthien/backups
crontab -e
```

Cron mau:

```cron
15 2 * * * pg_dump "postgresql://tungthien_app:<strong-db-password>@127.0.0.1:5432/tungthien_prod" | gzip > /opt/phuongtungthien/backups/tungthien_$(date +\%Y\%m\%d_\%H\%M\%S).sql.gz && find /opt/phuongtungthien/backups -type f -name "*.sql.gz" -mtime +14 -delete
```

Len lich kiem tra dinh ky:

- `pm2 status`
- `pm2 logs tung-thien-backend --lines 200`
- `df -h`
- `sudo certbot certificates`
- Thu restore backup tren moi truong staging truoc khi can dung that

## 11. Checklist truoc khi go-live

- DNS 3 domain da tro ve VPS.
- SSL Let's Encrypt hop le cho ca 3 domain.
- Backend `.env` production da dien du secret that.
- `ENABLE_DEV_AUTH=false` va `VITE_ENABLE_DEV_AUTH` khong bat tren production.
- `DATABASE_URL` dung database production.
- Da rotate moi secret neu secret tung xuat hien trong repo/file mau.
- `.\scripts\pre-deploy-check.ps1` pass tren local.
- GitHub Actions CI pass.
- `/health` pass sau deploy.
- Tao duoc tai khoan super admin va dang nhap admin thanh cong.
- Mini app goi API production thanh cong trong moi truong Zalo.
