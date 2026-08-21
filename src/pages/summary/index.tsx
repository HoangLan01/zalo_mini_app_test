import React, { useState } from 'react';
import { useNavigate } from 'zmp-ui';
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

const WardIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 10h16L12 4 4 10Z" />
    <path d="M6 11v7M10 11v7M14 11v7M18 11v7M4 20h16" />
  </svg>
);

const ChevronIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="m9 18 6-6-6-6" />
  </svg>
);

const metrics = [
  { label: 'Tổ dân phố', value: '12' },
  { label: 'Hộ gia đình', value: '10.753' },
  { label: 'Nhân khẩu', value: '42.139' },
  { label: 'Diện tích', value: '32,54 km²' },
];

const neighborhoods = [
  {
    name: 'Trung Sơn',
    households: '1.161',
    population: '4.594',
    officials: [
      { name: 'Bà Nguyễn Thị Ngọc Trâm', role: 'Tổ trưởng tổ dân phố' },
      { name: 'Bà Trần Thị Hồng Lý', role: 'Bí thư Chi bộ tổ dân phố' },
      { name: 'Ông Chu Văn Hiệp', role: 'Cảnh sát khu vực' },
      { name: 'Bà Nguyễn Thị Kim Dung', role: 'Cảnh sát khu vực' },
    ],
  },
  {
    name: 'Trung Hậu',
    households: '1.058',
    population: '4.172',
    officials: [
      { name: 'Ông Cao Văn Minh', role: 'Tổ trưởng tổ dân phố' },
      { name: 'Bà Nguyễn Thị Thu Hằng', role: 'Bí thư Chi bộ tổ dân phố' },
      { name: 'Ông Nguyễn Quốc Quynh', role: 'Cảnh sát khu vực' },
    ],
  },
  {
    name: 'Sơn Lộc',
    households: '1.023',
    population: '4.052',
    officials: [
      { name: 'Ông Nguyễn Hữu Hạnh', role: 'Tổ trưởng tổ dân phố' },
      { name: 'Ông Phùng Hữu Nghị', role: 'Bí thư Chi bộ tổ dân phố' },
      { name: 'Bà Đôn Thị Hằng', role: 'Cảnh sát khu vực' },
      { name: 'Ông Kiều Văn Thành', role: 'Cảnh sát khu vực' },
    ],
  },
  {
    name: 'Thanh Vị',
    households: '1.097',
    population: '4.188',
    officials: [
      { name: 'Ông Hồ Sỹ Cần', role: 'Bí thư Chi bộ tổ dân phố' },
      { name: 'Ông Nguyễn Thành Trung', role: 'Cảnh sát khu vực' },
      { name: 'Ông Hoàng Quốc Đạt', role: 'Cảnh sát khu vực' },
    ],
  },
  {
    name: 'Vị Thủy',
    households: '753',
    population: '2.959',
    officials: [
      { name: 'Ông Nguyễn Đình Biên', role: 'Tổ trưởng tổ dân phố' },
      { name: 'Ông Hà Quang Hưng', role: 'Cảnh sát khu vực' },
    ],
  },
  {
    name: 'Thanh Mỹ',
    households: '737',
    population: '2.848',
    officials: [
      { name: 'Ông Phùng Quốc Hội', role: 'Tổ trưởng tổ dân phố' },
      { name: 'Ông Nguyễn Quốc Huy', role: 'Bí thư Chi bộ tổ dân phố' },
      { name: 'Ông Lê Mạnh Đạt', role: 'Cảnh sát khu vực' },
    ],
  },
  {
    name: 'Văn Khê',
    households: '714',
    population: '2.756',
    officials: [
      { name: 'Ông Đào Mạnh Quân', role: 'Bí thư Chi bộ tổ dân phố' },
      { name: 'Ông Vũ Trung Kiên', role: 'Cảnh sát khu vực' },
    ],
  },
  {
    name: 'Nhân Lý',
    households: '704',
    population: '2.745',
    officials: [
      { name: 'Ông Lê Thành Sơn', role: 'Tổ trưởng tổ dân phố' },
      { name: 'Bà Cao Thị Hào', role: 'Bí thư Chi bộ tổ dân phố' },
      { name: 'Ông Trần Quang Huy', role: 'Cảnh sát khu vực' },
    ],
  },
  {
    name: 'Xuân Sơn',
    households: '718',
    population: '2.775',
    officials: [
      { name: 'Ông Đỗ Tiến Dũng', role: 'Tổ trưởng tổ dân phố' },
      { name: 'Ông Vũ Thái', role: 'Cảnh sát khu vực' },
    ],
  },
  {
    name: 'Xuân Khanh',
    households: '795',
    population: '3.160',
    officials: [
      { name: 'Bà Khuất Thị Hà', role: 'Tổ trưởng tổ dân phố' },
      { name: 'Ông Nguyễn Trọng Hoan', role: 'Bí thư Chi bộ tổ dân phố' },
      { name: 'Ông Kiều Thanh Tú', role: 'Cảnh sát khu vực' },
    ],
  },
  {
    name: 'Hữu Nghị',
    households: '1.134',
    population: '4.478',
    officials: [
      { name: 'Bà Vũ Thị Trinh', role: 'Tổ trưởng tổ dân phố' },
      { name: 'Ông Phan Thanh Dong', role: 'Bí thư Chi bộ tổ dân phố' },
      { name: 'Ông Lê Anh Huy', role: 'Cảnh sát khu vực' },
      { name: 'Ông Vũ Tuấn Vũ', role: 'Cảnh sát khu vực' },
    ],
  },
  {
    name: 'Thắng Lợi',
    households: '859',
    population: '3.412',
    officials: [
      { name: 'Bà Bùi Thị Anh Quỳnh', role: 'Tổ trưởng tổ dân phố' },
      { name: 'Ông Nguyễn Duy Thương', role: 'Cảnh sát khu vực' },
    ],
  },
];

const SummaryPage: React.FC = () => {
  const navigate = useNavigate();
  const [isNeighborhoodView, setIsNeighborhoodView] = useState(false);
  const [selectedNeighborhoodIndex, setSelectedNeighborhoodIndex] = useState(0);
  const selectedNeighborhood = neighborhoods[selectedNeighborhoodIndex];

  if (isNeighborhoodView) {
    return (
      <AppShell
        className="summary-page summary-neighborhood-detail"
        header={
          <PageHeader
            title={`Chi tiết TDP ${selectedNeighborhood.name}`}
            subtitle="Phường Tùng Thiện"
            backLabel="Quay lại Tổng hợp"
            onBack={() => setIsNeighborhoodView(false)}
          />
        }
        contentClassName="summary-page__content summary-neighborhood-detail__content"
      >
        <section
          className="summary-neighborhood-selector"
          aria-labelledby="summary-neighborhood-selector-title"
        >
          <div className="summary-neighborhood-selector__heading">
            <h1 id="summary-neighborhood-selector-title">Chọn tổ dân phố</h1>
            <span>Tổng: {neighborhoods.length} tổ dân phố</span>
          </div>

          <div
            className="summary-neighborhood-selector__scroller"
            role="group"
            aria-label="Chọn tổ dân phố"
          >
            {neighborhoods.map(({ name }, index) => {
              const isSelected = selectedNeighborhoodIndex === index;

              return (
                <button
                  type="button"
                  className="summary-neighborhood-selector__item"
                  aria-label={`Chọn TDP ${name}`}
                  aria-pressed={isSelected}
                  key={name}
                  onClick={() => setSelectedNeighborhoodIndex(index)}
                >
                  <strong>{index + 1}</strong>
                  <span>TDP {name}</span>
                </button>
              );
            })}
          </div>
        </section>

        <AppCard className="summary-neighborhood-summary" variant="metric" aria-live="polite">
          <div className="summary-neighborhood-summary__heading">
            <span className="summary-neighborhood-summary__number" aria-hidden="true">
              {selectedNeighborhoodIndex + 1}
            </span>
            <div>
              <h2>TDP {selectedNeighborhood.name}</h2>
              <p>Chi tiết số liệu thống kê dân cư</p>
            </div>
          </div>

          <dl
            className="summary-neighborhood-summary__metrics"
            aria-label={`Số liệu dân cư TDP ${selectedNeighborhood.name}`}
          >
            <div className="summary-neighborhood-summary__metric">
              <dt>Hộ gia đình</dt>
              <dd>{selectedNeighborhood.households}</dd>
            </div>
            <div className="summary-neighborhood-summary__metric">
              <dt>Dân số</dt>
              <dd>{selectedNeighborhood.population}</dd>
            </div>
          </dl>
        </AppCard>

        <section className="summary-officials" aria-labelledby="summary-officials-title">
          <div className="summary-officials__heading">
            <h2 id="summary-officials-title">Cán bộ phụ trách</h2>
          </div>

          <div className="summary-officials__list">
            {selectedNeighborhood.officials.map(({ name, role }) => (
              <article className="summary-official-card app-card" key={`${role}-${name}`}>
                <div className="summary-official-card__copy">
                  <h3>{name}</h3>
                  <p>{role}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </AppShell>
    );
  }

  return (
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

        <div className="summary-detail__items">
          <button
            type="button"
            className="summary-introduction summary-neighborhoods__access app-card"
            onClick={() => navigate('/ward-introduction')}
          >
            <span className="summary-neighborhoods__icon">
              <WardIcon />
            </span>
            <span className="summary-neighborhoods__copy">
              <strong>Giới thiệu về phường</strong>
              <span>Tổng quan về Phường Tùng Thiện</span>
            </span>
            <span className="summary-neighborhoods__chevron">
              <ChevronIcon />
            </span>
          </button>

          <button
            type="button"
            className="summary-introduction summary-neighborhoods__access app-card"
            onClick={() => setIsNeighborhoodView(true)}
          >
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
          </button>
        </div>
      </section>
    </AppShell>
  );
};

export default SummaryPage;
