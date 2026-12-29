# Pha 05 — Kịch bản k6 và kiểm thử tải

Ngày triển khai local: 2026-09-02

## Mục tiêu

Tạo bộ kiểm thử tải chạy từ một máy bên ngoài VPS qua đúng đường đi
HTTPS → Nginx → Express/PM2 → PostgreSQL, với hai tiêu chí nghiệp vụ:

- 500 người có phiên làm bài đồng thời.
- 300 lượt nộp được lập lịch trong một cửa sổ 10 giây.

Ngưỡng đạt:

- Submit p95 dưới 2 giây và p99 dưới 5 giây.
- Đủ đúng 300 request submit và 300 kết quả thành công.
- Không có iteration bị rơi, HTTP 429, HTTP 5xx hoặc request lỗi.
- Đọc lại đủ 300 kết quả sau burst; 20 retry mẫu trả đúng kết quả đã commit.
- PostgreSQL có 500 participant, 500 attempt, 300 attempt đã nộp, 200 attempt còn làm,
  đúng số answer dự kiến và 0 nhóm trùng `(attemptId, questionId)`.

Không được tuyên bố hệ thống đạt tải cho đến khi có đủ summary k6, log giám sát VPS và kết
quả đối soát PostgreSQL của cùng một `RUN_ID`.

## Đã triển khai

### Kịch bản

- `scripts/load-tests/special-topic/smoke.js`: một luồng đăng ký → tạo lượt → nộp → đọc kết
  quả, dùng để xác nhận dữ liệu và hợp đồng API trước khi chạy tải.
- `scripts/load-tests/special-topic/capacity.js`: chuẩn bị 500 participant/attempt theo batch,
  giữ 500 VU ở trạng thái phiên hoạt động, lập lịch 30 submit/giây trong 10 giây, đọc lại 300
  kết quả và retry idempotent 20 mẫu.
- `scripts/load-tests/special-topic/verify-run.sql`: transaction chỉ-đọc để đối soát số bản
  ghi, trạng thái và answer trùng theo `RUN_ID`.
- `scripts/vps/monitor-special-topic-load.sh`: lấy mẫu CPU/RAM của Node, kết nối TCP và
  connection PostgreSQL trong lúc chạy; không đọc `.env` và không thay đổi dịch vụ.
- Summary JSON được ghi vào `scripts/load-tests/special-topic/results/`; output thực tế bị
  git-ignore để không commit bằng chứng tạm hoặc dữ liệu môi trường.

### Guard an toàn

- Mọi lần chạy phải khai báo rõ `BASE_URL`, `TOPIC_SLUG`, `RUN_ID`, `TARGET_ENV` và
  `LOAD_TEST_APPROVAL=PHASE05-<RUN_ID>`.
- Bài capacity từ chối `local`, HTTP và loopback; chỉ nhận staging/production qua HTTPS.
- Bài capacity yêu cầu thêm
  `CAPACITY_TEST_APPROVED=500USERS-300SUBMITS-<RUN_ID>`.
- Tên synthetic có dạng `K6 P05 <RUN_ID> <số thứ tự>` để đối soát riêng từng lần chạy.
- Kịch bản không chứa token, mật khẩu, connection string hoặc dữ liệu người thật.

### Sửa xung đột rate limit trước benchmark

Public special-topic trước đây vẫn đi qua limiter generic 1.000 request/IP/15 phút. Token
participant là opaque, không phải JWT, nên 500 người cùng một IP sẽ dùng chung quota generic
và chắc chắn có nguy cơ 429 trước khi hoàn thành luồng.

`globalRateLimiter` nay bỏ qua riêng path public `/special-topics`; traffic vẫn chịu:

- Global IP: 5.000 request/IP/15 phút.
- Đăng ký participant: 1.000 request/IP/15 phút.
- Tạo attempt: 1.000 request/IP/15 phút.
- Submit: 1.000 request/IP/15 phút và 10 request/token/15 phút.

Admin special-topic và các API khác không nằm trong điều kiện skip. Test middleware mới gửi
1.500 request public special-topic cùng IP qua quota generic để chống hồi quy.

## Điều kiện trước khi chạy

- Pha 02 migration đã được áp trên database staging/VPS mục tiêu và trạng thái migration sạch.
- Có một chuyên đề test đang `OPEN`, thời gian đóng còn xa hơn toàn bộ lần chạy, có 1–100 câu
  hợp lệ và ít nhất một đơn vị đang hoạt động.
- Backend đã chứa thay đổi rate limit nêu trên và health check trả 200.
- Đã backup PostgreSQL và ghi checksum trước khi tạo dữ liệu synthetic.
- Máy phát tải nằm ngoài VPS, đồng hồ đúng giờ và không dùng chung CPU/RAM/network với hệ
  thống cần đo.
- Có cửa sổ kiểm thử được phê duyệt; production không có người dùng thật đang làm bài.
- Ghi lại cấu hình live: commit SHA, PM2 instances, Prisma pool, PostgreSQL connection limit,
  Nginx config và thông số máy phát tải.

## Cách chạy có cổng xác nhận

### 1. Windows PowerShell — cài và kiểm tra k6 trên máy phát tải

Repository hiện tại chưa có `k6` trong PATH. Cài trên máy phát tải bên ngoài:

```powershell
winget install k6 --source winget
k6 version
```

Không chạy bài 500/300 từ chính VPS.

### 2. Windows PowerShell — smoke test

Thay placeholder bằng API HTTPS và chuyên đề test thật. Smoke test cũng tạo một participant
synthetic, vì vậy chỉ chạy sau khi backup và được phép ghi dữ liệu test.

```powershell
cd D:\2025\src\zalo_mini_app_test\my-app-test-1

$runId = Get-Date -Format 'yyyyMMdd-HHmmss'
$env:BASE_URL = 'https://<API_HOST>'
$env:TOPIC_SLUG = '<TOPIC_SLUG>'
$env:RUN_ID = "$runId-smoke"
$env:TARGET_ENV = 'staging'
$env:LOAD_TEST_APPROVAL = "PHASE05-$($env:RUN_ID)"

k6 run .\scripts\load-tests\special-topic\smoke.js
```

Chỉ tiếp tục nếu k6 exit code bằng 0, hai check đạt và không có HTTP lỗi. Nếu smoke chạy cùng
IP với bài capacity, kiểm tra quota còn lại hoặc đợi hết cửa sổ rate limit trước bước tiếp theo.

### 3. Windows PowerShell — đưa monitor chỉ-đọc lên VPS

```powershell
scp `
  -i "$env:USERPROFILE\.ssh\<DEPLOY_KEY>" `
  .\scripts\vps\monitor-special-topic-load.sh `
  <VPS_USER>@<VPS_IP>:/tmp/monitor-special-topic-load.sh
```

### 4. VPS Bash — bắt đầu monitor trước k6

Chạy trong một SSH session riêng và giữ nguyên output theo `RUN_ID` của bài capacity:

```bash
bash /tmp/monitor-special-topic-load.sh 120 2 \
  | tee /tmp/special-topic-phase05-<RUN_ID>-vps-monitor.txt
```

Nếu PostgreSQL báo `SKIP`, mở một session chỉ-đọc bằng tài khoản PostgreSQL phù hợp để lấy
`pg_stat_activity`; không đưa mật khẩu hoặc connection string vào log/chat.

### 5. Windows PowerShell — bài capacity 500/300

Sau khi người vận hành xác nhận monitor đã chạy:

```powershell
$runId = Get-Date -Format 'yyyyMMdd-HHmmss'
$env:BASE_URL = 'https://<API_HOST>'
$env:TOPIC_SLUG = '<TOPIC_SLUG>'
$env:RUN_ID = $runId
$env:TARGET_ENV = 'staging'
$env:LOAD_TEST_APPROVAL = "PHASE05-$runId"
$env:CAPACITY_TEST_APPROVED = "500USERS-300SUBMITS-$runId"
$env:PREPARE_BATCH_SIZE = '20'
$env:PREPARE_BATCH_PAUSE_SECONDS = '1'

k6 run .\scripts\load-tests\special-topic\capacity.js 2>&1 `
  | Tee-Object ".\scripts\load-tests\special-topic\results\$runId-capacity-console.txt"

$LASTEXITCODE
```

Không tăng rate limit, PostgreSQL `max_connections`, PM2 instances hoặc pool giữa lần chạy để
“làm đẹp” kết quả. Nếu thay đổi cấu hình, đó là một lần chạy mới với `RUN_ID` mới và thuộc quyết
định Pha 06.

### 6. Windows PowerShell — tải script đối soát lên VPS

```powershell
scp `
  -i "$env:USERPROFILE\.ssh\<DEPLOY_KEY>" `
  .\scripts\load-tests\special-topic\verify-run.sql `
  <VPS_USER>@<VPS_IP>:/tmp/verify-special-topic-phase05.sql
```

### 7. VPS Bash — đối soát PostgreSQL chỉ-đọc

```bash
sudo -u postgres psql -X -d <DB_NAME> \
  -v run_id=<RUN_ID> \
  -f /tmp/verify-special-topic-phase05.sql \
  | tee /tmp/special-topic-phase05-<RUN_ID>-database.txt
```

Kỳ vọng với chuyên đề không hết giờ trong lúc test:

| Chỉ số                           | Giá trị kỳ vọng                        |
| -------------------------------- | -------------------------------------- |
| Participant                      | 500                                    |
| Attempt                          | 500                                    |
| `SUBMITTED` + `EXPIRED`          | 300; bình thường phải là 300 SUBMITTED |
| `IN_PROGRESS`                    | 200                                    |
| Answer row                       | 300 × số câu hỏi                       |
| Nhóm trùng attempt/question      | 0                                      |
| `special_topic_submit_requests`  | 300                                    |
| `special_topic_submit_successes` | 300                                    |
| `dropped_iterations`, 429 và 5xx | 0                                      |

## Cách đọc kết quả

Một lần chạy chỉ đạt khi đồng thời:

1. k6 exit code bằng 0 và tất cả threshold đạt.
2. `special_topic_submit_duration` đạt p95 dưới 2.000 ms, p99 dưới 5.000 ms.
3. Counter submit request/success đều đúng 300; không dropped iteration, 429, 5xx hoặc
   result mismatch.
4. SQL đối soát khớp bảng kỳ vọng và duplicate bằng 0.
5. Log VPS không có OOM/restart, Prisma `P2024`, PostgreSQL connection saturation hoặc Nginx
   upstream error.
6. Máy phát tải không bị nghẽn CPU/network; nếu máy phát tải là nút thắt thì kết quả không hợp
   lệ dù server trông nhàn.

## Kiểm tra local đã thực hiện

- [x] Đối chiếu endpoint và response với public API Pha 02/Pha 04.
- [x] Khóa profile capacity ở 500 phiên và 300 submit/10 giây.
- [x] Thêm threshold p95/p99, exact counter, dropped iteration, 429/5xx và result mismatch.
- [x] Thêm guard HTTPS/môi trường/xác nhận hai lớp.
- [x] Thêm đối soát PostgreSQL chỉ-đọc và monitor VPS chỉ-đọc.
- [x] Bổ sung regression test cho xung đột limiter generic/shared IP.

## Chưa xác minh

- [ ] Chưa cài/chạy k6 trong môi trường hiện tại; máy hiện tại báo không tìm thấy lệnh `k6`.
- [ ] Chưa áp migration hoặc kiểm tra dữ liệu với PostgreSQL staging/VPS thật.
- [ ] Chưa có kết quả audit VPS Pha 01 để đối chiếu pool/PM2/PostgreSQL live.
- [ ] Chưa chạy smoke qua HTTPS/Nginx/PM2/PostgreSQL.
- [ ] Chưa chạy capacity từ máy ngoài; chưa có p95/p99, error rate hoặc dropped iteration thật.
- [ ] Chưa có log CPU/RAM/TCP/PostgreSQL đồng thời với bài tải.
- [ ] Chưa có SQL đối soát 500/500/300/200 và duplicate thực tế.

## Điểm dừng review

Pha 05 dừng ở trạng thái đã triển khai và kiểm tra local. Chưa có đủ bằng chứng để tuyên bố đạt
500 người/300 submit hoặc chuyển sang Pha 06.

Trước Pha 06 cần review cùng một bộ artefact theo `RUN_ID`:

- `*-capacity-summary.json` và `*-capacity-console.txt` từ máy phát tải.
- `*-vps-monitor.txt` từ VPS.
- `*-database.txt` từ PostgreSQL.
- Commit SHA và cấu hình live đã ghi trước lúc chạy.

Nếu bất kỳ ngưỡng nào không đạt, giữ nguyên bằng chứng thất bại, xác định nút thắt rồi mới đề
xuất thay đổi hạ tầng ở Pha 06; không chỉnh cấu hình trong giữa một lần benchmark.
