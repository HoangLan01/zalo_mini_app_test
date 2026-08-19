import React from 'react';
import PageHeader from '@/components/PageHeader';
import { AppCard, AppShell } from '@/components/ui';

const SummaryIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 20V11" />
    <path d="M12 20V4" />
    <path d="M19 20v-6" />
  </svg>
);

const NeighborhoodIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="4" y="4" width="6" height="6" rx="1" />
    <rect x="14" y="4" width="6" height="6" rx="1" />
    <rect x="4" y="14" width="6" height="6" rx="1" />
    <rect x="14" y="14" width="6" height="6" rx="1" />
  </svg>
);

const ChevronIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="m9 18 6-6-6-6" />
  </svg>
);

const metrics = [
  { label: 'Thôn/Tổ dân phố', value: '12' },
  { label: 'Hộ gia đình', value: '10.753' },
  { label: 'Nhân khẩu', value: '42.139' },
  { label: 'Diện tích', value: '32,54 km²' },
];

const neighborhoods = [
  { name: 'Trung Sơn', households: '1.161', population: '4.594' },
  { name: 'Trung Hậu', households: '1.058', population: '4.172' },
  { name: 'Sơn Lộc', households: '1.023', population: '4.052' },
  { name: 'Thanh Vị', households: '1.097', population: '4.188' },
  { name: 'Vị Thủy', households: '753', population: '2.959' },
  { name: 'Thanh Mỹ', households: '737', population: '2.848' },
  { name: 'Văn Khê', households: '714', population: '2.756' },
  { name: 'Nhân Lý', households: '704', population: '2.745' },
  { name: 'Xuân Sơn', households: '718', population: '2.775' },
  { name: 'Xuân Khanh', households: '795', population: '3.160' },
  { name: 'Hữu Nghị', households: '1.134', population: '4.478' },
  { name: 'Thắng Lợi', households: '859', population: '3.412' },
];

const SummaryPage: React.FC = () => (
  <AppShell
    className="summary-page"
    header={<PageHeader title="Tổng hợp" subtitle="Phường Tùng Thiện" />}
    contentClassName="summary-page__content"
  >
    <AppCard className="summary-overview" variant="metric">
      <div className="summary-overview__heading">
        <span className="summary-overview__icon">
          <SummaryIcon />
        </span>
        <div>
          <h1>Tổng quan Phường Tùng Thiện</h1>
          <p>Thông tin dân cư và diện tích địa bàn</p>
        </div>
      </div>

      <dl className="summary-metrics" aria-label="Số liệu tổng quan Phường Tùng Thiện">
        {metrics.map(({ label, value }) => (
          <div className="summary-metric" key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </AppCard>

    <section className="summary-detail" aria-labelledby="summary-detail-title">
      <h2 id="summary-detail-title">Thông tin chi tiết</h2>

      <details className="summary-neighborhoods app-card">
        <summary className="summary-neighborhoods__access">
          <span className="summary-neighborhoods__icon">
            <NeighborhoodIcon />
          </span>
          <span className="summary-neighborhoods__copy">
            <strong>Tổ dân phố</strong>
            <span>Danh sách 12 tổ dân phố</span>
          </span>
          <span className="summary-neighborhoods__chevron">
            <ChevronIcon />
          </span>
        </summary>

        <div className="summary-neighborhoods__table-wrap">
          <table aria-label="Danh sách tổ dân phố Phường Tùng Thiện">
            <thead>
              <tr>
                <th scope="col">Tổ dân phố</th>
                <th scope="col">Số hộ</th>
                <th scope="col">Số nhân khẩu</th>
              </tr>
            </thead>
            <tbody>
              {neighborhoods.map(({ name, households, population }) => (
                <tr key={name}>
                  <th scope="row">{name}</th>
                  <td>{households}</td>
                  <td>{population}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  </AppShell>
);

export default SummaryPage;
