# Pha 01 — Khảo sát VPS và thiết kế năng lực Backend

Ngày lập: 2026-08-28

## Mục tiêu

Thu thập số liệu thực của VPS trước khi thay đổi Prisma pool, PM2, Redis,
PgBouncer hoặc PostgreSQL. Pha này không thay đổi runtime production.

Mục tiêu tải sẽ dùng cho các pha sau:

- 500 người đang làm bài đồng thời.
- 300 lượt nộp trong 10 giây.
- Submit p95 không quá 2 giây và p99 không quá 5 giây.
- Không mất bài, không ghi trùng đáp án, không có 429 hợp lệ, 5xx hoặc Prisma
  `P2024`.

## Quan sát đã xác minh từ repository

- Backend dùng một `PrismaClient` dùng chung trong `backend/src/server.ts`.
- `DATABASE_URL` mẫu chưa khai báo `connection_limit` hoặc `pool_timeout`.
- PM2 hiện chạy `instances: 1`, giới hạn restart bộ nhớ 512 MB.
- Cron reminder đang khởi động trong cùng tiến trình API; nếu dùng PM2 cluster về
  sau phải tách cron thành một worker duy nhất.
- Nginx proxy API tới `127.0.0.1:3000`, timeout 60 giây và chưa có upstream
  keep-alive riêng.
- Global shared-IP limit hiện là 5.000 request/15 phút. Giới hạn riêng của module
  chuyên đề chỉ được thêm ở Pha 02 sau khi Pha 01 được review.
- Quiz hiện có đã dùng conditional `updateMany` và unique
  `(attemptId, questionId)` để bảo vệ retry/race. Pha 02 sẽ áp dụng cùng nguyên tắc
  cho bảng chuyên đề riêng.

Các quan sát trên chỉ mô tả source hiện tại, không chứng minh cấu hình live hoặc
năng lực chịu tải của VPS.

## Script audit chỉ-đọc

File: `scripts/vps/audit-special-topic-capacity.sh`

Script thu thập:

- CPU, load average, RAM, disk và open-file limit.
- Phiên bản Node, npm, PM2, Nginx và PostgreSQL.
- Trạng thái Nginx/PostgreSQL, danh sách PM2 và tài nguyên tiến trình Backend.
- Các cổng 80, 443, 3000 và 5432 đang lắng nghe.
- `worker_processes` và kết quả `nginx -t` nếu có quyền.
- `max_connections`, connection dành riêng và số connection PostgreSQL theo
  trạng thái nếu có passwordless sudo.
- `somaxconn`, SYN backlog và file-max.

Script không đọc `.env`, không in token/mật khẩu, không restart dịch vụ, không sửa
cấu hình và không ghi database.

## Cách chạy

### 1. Từ Windows PowerShell, tải script lên VPS

Thay các placeholder bằng user/IP và key deploy thực tế. Không dán private key
vào chat.

```powershell
cd D:\2025\src\zalo_mini_app_test\my-app-test-1

scp `
  -i "$env:USERPROFILE\.ssh\<DEPLOY_KEY>" `
  .\scripts\vps\audit-special-topic-capacity.sh `
  <VPS_USER>@<VPS_IP>:/tmp/audit-special-topic-capacity.sh
```

### 2. Đăng nhập VPS

```powershell
ssh `
  -i "$env:USERPROFILE\.ssh\<DEPLOY_KEY>" `
  <VPS_USER>@<VPS_IP>
```

### 3. Trên VPS Bash, chạy audit

```bash
bash /tmp/audit-special-topic-capacity.sh \
  | tee /tmp/special-topic-vps-audit.txt
```

Nếu phần PostgreSQL báo `SKIP`, chạy riêng các lệnh chỉ-đọc sau bằng tài khoản có
quyền PostgreSQL:

```bash
sudo -u postgres psql -X -Atqc "SHOW server_version;"
sudo -u postgres psql -X -Atqc "SHOW max_connections;"
sudo -u postgres psql -X -Atqc "SHOW superuser_reserved_connections;"
sudo -u postgres psql -X -Atqc "SELECT count(*) FROM pg_stat_activity;"
sudo -u postgres psql -X -Atqc "SELECT count(*) FROM pg_stat_activity WHERE state = 'active';"
sudo -u postgres psql -X -Atqc "SELECT count(*) FROM pg_stat_activity WHERE state = 'idle';"
```

Chỉ gửi lại nội dung `/tmp/special-topic-vps-audit.txt` và sáu kết quả đếm trên;
không gửi `.env`, password, private key hoặc connection string.

## Quy tắc quyết định sau audit

Gọi:

- `cpu` là số vCPU thực tế.
- `pg_max` là `max_connections`.
- `pg_reserved` là `superuser_reserved_connections`.
- `pg_current` là số connection hiện tại.
- `instances` ban đầu bằng 1.

Connection tối đa còn lại cho toàn bộ API:

```text
available = pg_max - pg_reserved - pg_current - 20
```

Pool khởi điểm cho mỗi API worker:

```text
pool_per_instance = min(2 * cpu + 1, 10, floor(available / instances))
```

Điều kiện an toàn:

- `available` phải dương và `pool_per_instance` ít nhất bằng 3.
- Dùng `pool_timeout=10`.
- Không tăng `max_connections` PostgreSQL chỉ để vượt qua một load test.
- Giữ một API instance cho lần benchmark đầu.
- Chỉ chuyển sang hai PM2 API worker khi VPS có ít nhất 2 vCPU/4 GB và kết quả
  chứng minh Node CPU là nút thắt.
- Khi chuyển cluster: tách cron thành một worker, chuyển rate-limit sang store
  dùng chung, rồi tính lại pool.
- Chỉ xem xét PgBouncer khi có `P2024` hoặc connection vượt 70% sau khi query và
  index đã được tối ưu.

## Đã hoàn thành

- [x] Kiểm tra source cấu hình Prisma, PM2, cron, Nginx và rate limit hiện tại.
- [x] Tạo script audit chỉ-đọc, không thu thập bí mật.
- [x] Khóa công thức pool và điều kiện xem xét PM2 cluster/PgBouncer.
- [x] Tách rõ bằng chứng source/local khỏi bằng chứng VPS/live.

## Chưa xác minh

- [ ] vCPU, RAM, disk và open-file limit thực tế.
- [ ] Phiên bản live của Node, PM2, Nginx và PostgreSQL.
- [ ] `max_connections`, connection đang dùng và dư địa pool.
- [ ] Cấu hình Nginx/PM2 live có trùng với repository hay không.
- [ ] Năng lực 500 người/300 lượt gửi dồn; đây là phạm vi Pha 05.

## Điểm dừng review

Pha 02 chưa được bắt đầu. Sau khi nhận output audit, cần điền bảng sau và review:

| Chỉ số                       | Giá trị live  | Đánh giá           |
| ---------------------------- | ------------- | ------------------ |
| vCPU                         | Chưa có       | Chờ audit          |
| RAM                          | Chưa có       | Chờ audit          |
| Disk trống                   | Chưa có       | Chờ audit          |
| PostgreSQL `max_connections` | Chưa có       | Chờ audit          |
| Connection hiện tại          | Chưa có       | Chờ audit          |
| Pool/worker đề xuất          | Chưa tính     | Chờ audit          |
| PM2 instances                | 1 theo source | Cần đối chiếu live |
| Nginx worker/process config  | Chưa có       | Chờ audit          |

Chỉ sau khi Pha 01 được duyệt mới triển khai migration và API ở Pha 02.
