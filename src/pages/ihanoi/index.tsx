import React, { useEffect, useState } from 'react';
import { Page } from 'zmp-ui';
import { openExternalUrl } from '@/utils/zaloHelper';
import ExternalLinkState from '@/components/ExternalLinkState';

const IhanoiPage: React.FC = () => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    openExternalUrl('https://ihanoi.gov.vn');
    const timer = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Page className="external-page">
      <ExternalLinkState
        title="iHanoi"
        loading={loading}
        loadingMessage="Đang kết nối iHanoi..."
        description="iHanoi là nền tảng số của Thành phố Hà Nội, cung cấp dịch vụ hành chính và tiện ích cho người dân và doanh nghiệp."
        actionLabel="Mở iHanoi"
        onOpen={() => openExternalUrl('https://ihanoi.gov.vn')}
      />
    </Page>
  );
};

export default IhanoiPage;
