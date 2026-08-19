import React, { useEffect, useState } from 'react';
import { Page } from 'zmp-ui';
import { openExternalUrl } from '@/utils/zaloHelper';
import ExternalLinkState from '@/components/ExternalLinkState';

const DvcPage: React.FC = () => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    openExternalUrl('https://dichvucong.gov.vn');
    const timer = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Page className="external-page">
      <ExternalLinkState
        title="Dịch vụ công"
        loading={loading}
        loadingMessage="Đang mở Cổng Dịch vụ công Quốc gia..."
        description="Nếu hệ thống không tự động chuyển hướng, vui lòng nhấn nút bên dưới."
        actionLabel="Mở lại Dịch vụ công"
        onOpen={() => openExternalUrl('https://dichvucong.gov.vn')}
      />
    </Page>
  );
};

export default DvcPage;
