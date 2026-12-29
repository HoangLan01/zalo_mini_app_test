# Câu hỏi chuyên đề

Thư mục này lưu các artefact triển khai theo pha cho website độc lập
`cau-hoi.phuongtungthien.vn`.

## Nguyên tắc phạm vi

- Không phụ thuộc Zalo Mini App, Zalo SDK, Zalo OA hoặc tài khoản Zalo.
- Dùng Admin và Express/PostgreSQL hiện có qua các module riêng.
- Không tuyên bố đạt 500 người đồng thời nếu chưa vượt qua load test từ bên ngoài
  qua HTTPS, Nginx, Node và PostgreSQL.
- Mỗi pha phải ghi rõ phần đã hoàn thành, chưa xác minh và việc tiếp theo.
- Không chuyển sang pha kế tiếp khi chưa có xác nhận review.

## Trạng thái

| Pha | Nội dung                                       | Trạng thái                               |
| --- | ---------------------------------------------- | ---------------------------------------- |
| 01  | Khảo sát VPS và khóa thiết kế năng lực Backend | Đã review local; còn chờ số liệu VPS     |
| 02  | Schema, API công khai và cơ chế nộp idempotent | Đã review local                          |
| 03  | Admin, danh mục đơn vị và nhập Excel           | Đã review local                          |
| 04  | Website làm bài và kết quả chi tiết            | Hoàn tất local; chờ review               |
| 05  | Kịch bản k6 và kiểm thử tải                    | Đã triển khai local; chưa chạy tải ngoài |
| 06  | Nâng hạ tầng theo ngưỡng đo                    | Khung quyết định local; chưa áp live     |
| 07  | DNS, SSL, Nginx và phát hành                   | Chưa bắt đầu                             |

Tài liệu Pha 01: [phase-01-vps-capacity-audit.md](./phase-01-vps-capacity-audit.md).

Tài liệu Pha 02: [phase-02-backend-api.md](./phase-02-backend-api.md).

Tài liệu Pha 03: [phase-03-admin-excel.md](./phase-03-admin-excel.md).

Tài liệu Pha 04: [phase-04-public-website.md](./phase-04-public-website.md).

Tài liệu Pha 05: [phase-05-k6-load-test.md](./phase-05-k6-load-test.md).

Tài liệu Pha 06: [phase-06-capacity-tuning.md](./phase-06-capacity-tuning.md).
