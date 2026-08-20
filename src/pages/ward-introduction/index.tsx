import React from 'react';
import PageHeader from '@/components/PageHeader';
import { AppShell } from '@/components/ui';

const SOURCE_URL =
  'https://tungthien.hanoi.gov.vn/gioi-thieu-chung/gioi-thieu-chung-ve-phuong-tung-thien-2694250629230214497.htm';

const IntroductionIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 10h16L12 4 4 10Z" />
    <path d="M6 11v7M10 11v7M14 11v7M18 11v7M4 20h16" />
  </svg>
);

const WardIntroductionPage: React.FC = () => (
  <AppShell
    className="ward-introduction-page"
    header={<PageHeader title="Giới thiệu về phường" subtitle="Phường Tùng Thiện" />}
    contentClassName="ward-introduction-page__content"
    contentLabel="Giới thiệu chung về Phường Tùng Thiện"
  >
    <article className="ward-introduction">
      <header className="ward-introduction__header">
        <span className="ward-introduction__icon">
          <IntroductionIcon />
        </span>
        <div>
          <p className="ward-introduction__eyebrow">Giới thiệu chung</p>
          <h1>Phường Tùng Thiện</h1>
          <p className="ward-introduction__lead">
            Từ ngày 01/07/2025, Phường Tùng Thiện chính thức đi vào hoạt động, tạo nền tảng cho tổ
            chức và hoạt động của chính quyền địa phương theo mô hình hai cấp.
          </p>
        </div>
      </header>

      <dl className="ward-introduction__facts" aria-label="Thông tin chung về Phường Tùng Thiện">
        <div>
          <dt>Diện tích tự nhiên</dt>
          <dd>32,34 km²</dd>
        </div>
        <div>
          <dt>Quy mô dân số</dt>
          <dd>42.052 người</dd>
        </div>
      </dl>

      <div className="ward-introduction__body">
        <section aria-labelledby="ward-formation-title">
          <h2 id="ward-formation-title">Sự hình thành và vị trí</h2>
          <p>
            Phường được hình thành trên cơ sở sắp xếp toàn bộ diện tích và dân số của Xuân Khanh,
            Xuân Sơn, Trung Sơn Trầm; phần lớn xã Thanh Mỹ; cùng một phần các phường Trung Hưng và
            Sơn Lộc trước đây.
          </p>
          <p>
            Tên gọi Tùng Thiện gắn với địa danh lịch sử lâu đời của vùng Sơn Tây. Phường nằm ở cửa
            ngõ phía Tây Bắc Hà Nội, tiếp giáp Phường Sơn Tây và các xã Phúc Thọ, Suối Hai, Đoài
            Phương, Quảng Oai, Yên Bài; đồng thời kết nối với Quốc lộ 21A và đường Hồ Chí Minh.
          </p>
        </section>

        <section aria-labelledby="ward-economy-title">
          <h2 id="ward-economy-title">Đặc điểm kinh tế</h2>
          <p>
            Kinh tế địa phương phát triển theo hướng đa ngành, gồm thương mại, dịch vụ, nông nghiệp
            chất lượng cao và du lịch sinh thái. Các khu vực đô thị cũ có lợi thế về thương mại và
            tiêu dùng; Thanh Mỹ, Xuân Sơn có điều kiện phát triển nông nghiệp đô thị, nông nghiệp
            sinh thái và liên kết tiêu thụ nông sản.
          </p>
          <p>
            Với vị trí kết nối đô thị Sơn Tây và vùng sinh thái Ba Vì, Tùng Thiện có nhiều tiềm năng
            phát triển du lịch nghỉ dưỡng gắn với bảo tồn cảnh quan và phát triển bền vững.
          </p>
        </section>

        <section aria-labelledby="ward-culture-title">
          <h2 id="ward-culture-title">Văn hóa và xã hội</h2>
          <p>
            Tùng Thiện hội tụ nét văn hóa làng xã Bắc Bộ, hệ thống di tích lịch sử và các lễ hội
            truyền thống của vùng xứ Đoài. Đây cũng là địa bàn có môi trường giáo dục, quốc phòng
            đặc trưng, góp phần tạo nên không gian văn hóa đa dạng ở phía Tây Bắc Thủ đô.
          </p>
          <p>
            Hệ thống trường học, trạm y tế và các bệnh viện trong khu vực tạo điều kiện để người dân
            tiếp cận các dịch vụ giáo dục, chăm sóc sức khỏe ban đầu và khám chữa bệnh chuyên sâu.
          </p>
        </section>
      </div>

      <footer className="ward-introduction__source">
        <span>Nguồn: Trang thông tin điện tử Phường Tùng Thiện, đăng ngày 29/06/2025.</span>
        <a href={SOURCE_URL} target="_blank" rel="noreferrer">
          Xem nội dung gốc
        </a>
      </footer>
    </article>
  </AppShell>
);

export default WardIntroductionPage;
