# Pha 06 — Nâng hạ tầng theo ngưỡng đo

Ngày triển khai local: 2026-09-02

## Mục tiêu

Chuyển bằng chứng Pha 05 thành một quyết định hạ tầng có thể kiểm tra lại, thay vì tăng PM2,
Prisma pool, PostgreSQL hoặc PgBouncer theo cảm tính.

Pha này không tự thay đổi VPS. Không được áp cấu hình live nếu thiếu một trong các artefact cùng
`RUN_ID`:

- k6 capacity summary và console.
- VPS monitor.
- PostgreSQL đối soát.
- VPS audit Pha 01 và cấu hình live trước benchmark.

Hiện repository chưa có các artefact live trên, nên phần đã triển khai là công cụ phân tích,
validator và cấu hình mẫu. PM2 vẫn giữ một API instance; PgBouncer và PM2 cluster chưa bật.

## Đã triển khai

### Bộ phân tích Pha 05 → Pha 06

File: `scripts/load-tests/special-topic/analyze-phase05.mjs`

Công cụ bắt buộc nhận:

- Summary k6 thật.
- vCPU/RAM của VPS.
- Peak CPU/RAM của Node.
- PostgreSQL `max_connections`, reserved, current và peak.
- Số PM2 instances.
- Số Prisma `P2024`, OOM/restart và Nginx upstream error.

Công cụ kiểm tra lại toàn bộ cổng Pha 05, tính pool theo công thức đã khóa ở Pha 01 và trả một
trong các quyết định:

| Quyết định                | Ý nghĩa                                                     |
| ------------------------- | ----------------------------------------------------------- |
| `NO_SCALE_REQUIRED`       | Pha 05 đạt; giữ nguyên cấu hình và lưu baseline             |
| `RATE_LIMIT_REVIEW`       | Có 429; sửa đúng limiter, không tăng tài nguyên máy         |
| `DATABASE_FIRST`          | Có P2024, PostgreSQL ≥ 70% hoặc không đủ dư địa pool        |
| `MEMORY_FIRST`            | RAM peak ≥ 85% hoặc có OOM/restart                          |
| `NGINX_UPSTREAM_FIRST`    | Có upstream reset/timeout                                   |
| `API_SCALE_CANDIDATE`     | Node CPU peak ≥ 80%, DB/RAM/Nginx chưa phải nút thắt        |
| `INVESTIGATE_APPLICATION` | Bài tải trượt nhưng số liệu chưa chỉ ra tầng hạ tầng cụ thể |

Nếu kết luận là `API_SCALE_CANDIDATE`, báo cáo vẫn khóa PM2 cluster vì hai blocker hiện hữu:

- Rate limit đang dùng memory store riêng trong mỗi process.
- Reminder cron đang chạy trong API process; cluster sẽ tạo nhiều scheduler.

Chỉ được tạo cấu hình hai API worker sau khi đã dùng shared rate-limit store, tách cron thành
một worker duy nhất và tính lại pool theo tổng số instance.

### Prisma pool validator không lộ bí mật

File: `scripts/vps/validate-special-topic-capacity-env.mjs`

Validator đọc `DATABASE_URL` từ process environment, chỉ in protocol, `connection_limit` và
`pool_timeout`; không in host, user, password hoặc database name.

Pool mỗi instance được tính:

```text
available = pg_max - pg_reserved - pg_current - 20
connection_limit = min(2 * vCPU + 1, 10, floor(available / instances))
```

Điều kiện áp dụng: `available > 0`, `connection_limit >= 3` và `pool_timeout=10`. Không tăng
`pg_max` chỉ để đạt benchmark.

### Nginx upstream keep-alive

Mẫu `backend/nginx-config` đã được sửa ở source:

- Định nghĩa upstream `tung_thien_backend` tới `127.0.0.1:3000`.
- Giữ tối đa 32 idle keep-alive connection cho mỗi Nginx worker.
- Dùng HTTP/1.1 và xóa header `Connection` tới upstream.
- Bỏ ép `Connection: upgrade` và `proxy_cache_bypass` vì Backend hiện không có WebSocket.

Đây mới là file mẫu trong repository. Chưa copy lên `/etc/nginx`, chưa `reload` Nginx và chưa
có số đo trước/sau.

### Ghi chú env an toàn

`backend/.env.example` chỉ thêm hướng dẫn comment về `connection_limit`/`pool_timeout`; không
chứa connection string hoặc giá trị production.

## Cách tạo quyết định từ bằng chứng thật

### 1. Windows PowerShell — chạy analyzer

Thay toàn bộ số liệu bằng giá trị cùng lần chạy Pha 05. Không đoán hoặc lấy peak từ một thời
điểm khác.

```powershell
cd D:\2025\src\zalo_mini_app_test\my-app-test-1

$runId = '<RUN_ID>'

node .\scripts\load-tests\special-topic\analyze-phase05.mjs `
  --summary ".\scripts\load-tests\special-topic\results\$runId-capacity-summary.json" `
  --output ".\scripts\load-tests\special-topic\results\$runId-phase06-decision.md" `
  --vcpus <VCPU> `
  --ram-mb <RAM_MB> `
  --node-cpu-peak-percent <NODE_CPU_PEAK> `
  --memory-peak-percent <MEMORY_PEAK> `
  --pg-max <PG_MAX_CONNECTIONS> `
  --pg-reserved <PG_RESERVED> `
  --pg-current <PG_CONNECTIONS_BEFORE_TEST> `
  --pg-peak <PG_CONNECTIONS_PEAK> `
  --instances 1 `
  --p2024-count <P2024_COUNT> `
  --oom-restart-count <OOM_OR_RESTART_COUNT> `
  --nginx-upstream-error-count <NGINX_UPSTREAM_ERROR_COUNT>
```

Thiếu bất kỳ telemetry bắt buộc nào làm công cụ exit code 2. Báo cáo Markdown và JSON console
phải được lưu cùng bộ artefact Pha 05.

### 2. Cổng quyết định

- `NO_SCALE_REQUIRED`: không sửa pool/PM2/PostgreSQL; có thể đánh dấu Pha 06 đạt sau review.
- `RATE_LIMIT_REVIEW`: xác định đúng limiter từ response/log, thêm regression test rồi chạy lại
  Pha 05 với `RUN_ID` mới.
- `DATABASE_FIRST`: lấy slow query/`EXPLAIN (ANALYZE, BUFFERS)` trên staging, kiểm tra index và
  transaction. Không bật PgBouncer ngay.
- `MEMORY_FIRST`: đo heap/RSS và payload; không tăng `max_memory_restart` để che leak.
- `NGINX_UPSTREAM_FIRST`: đối chiếu error log, keep-alive và timeout; không scale Node trước.
- `API_SCALE_CANDIDATE`: giữ một instance cho đến khi hai blocker cluster được xử lý.

Mọi thay đổi phải có backup, một `RUN_ID` benchmark mới và so sánh trước/sau. Không gộp nhiều
thay đổi hạ tầng vào cùng một lần thử vì sẽ mất khả năng xác định tác động.

## Áp Prisma pool sau khi có quyết định DATABASE_FIRST

### 1. VPS Bash — backup và xác minh file đích

```bash
cd /opt/phuongtungthien/backend

test -f /opt/phuongtungthien/backend/.env
phase06_backup="/opt/phuongtungthien/backups/phase06-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$phase06_backup"
cp -a /opt/phuongtungthien/backend/.env "$phase06_backup/backend.env"
sha256sum "$phase06_backup/backend.env"
```

Không `cat .env`. Sửa duy nhất query params của `DATABASE_URL`, giữ nguyên credentials và các
tham số có sẵn. Nếu URL đã có `?`, nối bằng `&`; ký tự đặc biệt trong credentials phải tiếp tục
được percent-encode.

Ví dụ hình thức, không phải giá trị production:

```text
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DB?schema=public&connection_limit=<CALCULATED>&pool_timeout=10
```

### 2. Windows PowerShell — tải validator lên VPS

```powershell
scp `
  -i "$env:USERPROFILE\.ssh\<DEPLOY_KEY>" `
  .\scripts\vps\validate-special-topic-capacity-env.mjs `
  <VPS_USER>@<VPS_IP>:/tmp/validate-special-topic-capacity-env.mjs
```

### 3. VPS Bash — kiểm tra mà không in bí mật

Node 20 đọc file env trực tiếp, không `source` file vào shell:

```bash
cd /opt/phuongtungthien/backend

node --env-file=/opt/phuongtungthien/backend/.env \
  /tmp/validate-special-topic-capacity-env.mjs \
  --expected-connection-limit <CALCULATED>
```

Chỉ khi validator exit 0 mới được `pm2 startOrReload`. Sau reload phải kiểm tra health, PM2 log
và chạy lại smoke trước capacity.

## Áp Nginx keep-alive có rollback

Chỉ thực hiện trong cửa sổ bảo trì sau khi review diff với cấu hình live. `backend/nginx-config`
là mẫu toàn bộ virtual host, không được ghi đè mù lên file live có khác biệt chưa hợp nhất.

### 1. Windows PowerShell — đưa file mẫu lên `/tmp`

```powershell
scp `
  -i "$env:USERPROFILE\.ssh\<DEPLOY_KEY>" `
  .\backend\nginx-config `
  <VPS_USER>@<VPS_IP>:/tmp/phuongtungthien-phase06.nginx
```

### 2. VPS Bash — backup, diff và test file tạm

```bash
test -f /etc/nginx/sites-available/phuongtungthien

phase06_nginx_backup="/etc/nginx/sites-available/phuongtungthien.phase06.$(date +%Y%m%d-%H%M%S).bak"
sudo cp -a /etc/nginx/sites-available/phuongtungthien "$phase06_nginx_backup"
sudo sha256sum "$phase06_nginx_backup" /tmp/phuongtungthien-phase06.nginx
sudo diff -u /etc/nginx/sites-available/phuongtungthien /tmp/phuongtungthien-phase06.nginx
```

Sau khi review và hợp nhất khác biệt live, kiểm tra trước khi reload:

```bash
sudo cp /tmp/phuongtungthien-phase06.nginx /etc/nginx/sites-available/phuongtungthien

if ! sudo nginx -t; then
  sudo cp "$phase06_nginx_backup" /etc/nginx/sites-available/phuongtungthien
  sudo nginx -t
  exit 1
fi

sudo systemctl reload nginx
curl -fsS -w '\nHTTP %{http_code}\n' https://api.phuongtungthien.vn/health
```

Nếu health lỗi, khôi phục backup, chạy `nginx -t`, reload và ghi lại sự cố. Sau khi health đạt,
chạy smoke rồi Pha 05 với `RUN_ID` mới để có so sánh trước/sau.

## Điều chưa được phép triển khai

### PM2 cluster

Không đổi `instances: 1`. Trước hai instance cần:

1. Shared rate-limit store có kiểm thử shared-IP và token.
2. Reminder job thành một worker duy nhất.
3. `connection_limit` tính theo hai instance và tổng pool nằm trong dư địa PostgreSQL.
4. Graceful reload và test retry/idempotency qua cả hai worker.

### PgBouncer

Chỉ xem xét khi sau tối ưu query/index/pool vẫn có P2024 hoặc PostgreSQL connection saturation.
Migration/backup/admin command phải tiếp tục có đường kết nối trực tiếp phù hợp; không chuyển
mọi tác vụ qua transaction pooler mà chưa đánh giá session behavior.

### PostgreSQL `max_connections`

Không tăng chỉ để vượt benchmark. Mỗi connection tốn RAM; ưu tiên giảm query time, transaction
time và tính pool đúng trước.

## Kiểm tra local đã thực hiện

- [x] Analyzer kiểm tra đủ 10 cổng k6 của Pha 05.
- [x] Analyzer tính pool có buffer 20 connection và khóa tối đa 10/instance.
- [x] Unit test cho summary đạt, pool, CPU bottleneck và telemetry thiếu.
- [x] Validator không in host/user/password/database.
- [x] Nginx template dùng upstream HTTP/1.1 keep-alive và clear `Connection`.
- [x] PM2 vẫn một instance; không thêm PgBouncer hoặc tăng PostgreSQL connection.

## Chưa xác minh

- [ ] Chưa có artefact Pha 05/VPS audit thật để chạy analyzer với số liệu live.
- [ ] Chưa xác nhận quyết định nào trong bảy nhánh bằng benchmark.
- [ ] Chưa sửa `DATABASE_URL` production hoặc chạy validator trên VPS.
- [ ] Chưa áp Nginx template, `nginx -t`, reload hoặc đo trước/sau.
- [ ] Chưa triển khai shared rate-limit store/reminder worker; PM2 cluster vẫn bị khóa.
- [ ] Chưa triển khai hoặc chứng minh cần PgBouncer.

## Điểm dừng review

Pha 06 dừng ở trạng thái khung quyết định và cấu hình mẫu đã hoàn thành local. Chưa được chuyển
sang Pha 07 hoặc tuyên bố nâng hạ tầng thành công.

Review cần xác nhận:

- Bộ telemetry bắt buộc có đủ và cùng `RUN_ID` hay không.
- Quyết định do analyzer tạo có khớp log thực tế hay không.
- Có áp Prisma pool/Nginx hay giữ nguyên hay không.
- Nếu đề xuất cluster/PgBouncer, blocker tương ứng đã được xử lý hay chưa.

Chỉ sau một lần benchmark mới đạt và có đối soát đầy đủ mới khóa cấu hình cuối cho Pha 07.
