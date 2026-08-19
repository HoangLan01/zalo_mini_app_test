import React, { useEffect, useState } from 'react';
import { Page } from 'zmp-ui';
import { openExternalUrl } from '@/utils/zaloHelper';
import ExternalLinkState from '@/components/ExternalLinkState';

const TtdtPage: React.FC = () => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    openExternalUrl('https://tungthien.hanoi.gov.vn/');
    const timer = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Page className="external-page">
      <ExternalLinkState
        title="Trang TTDT Tùng Thiện"
        loading={loading}
        loadingMessage="Đang kết nối Trang TTDT Phường..."
        description="Trang Thông tin điện tử Phường Tùng Thiện cung cấp thông tin, tin tức và các hoạt động của địa phương."
        actionLabel="Mở lại Trang TTDT"
        onOpen={() => openExternalUrl('https://tungthien.hanoi.gov.vn/')}
      />
    </Page>
  );
};

export default TtdtPage;
