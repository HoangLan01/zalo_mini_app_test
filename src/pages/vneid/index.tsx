import React, { useEffect, useState } from 'react';
import { Page } from 'zmp-ui';
import { openExternalUrl } from '@/utils/zaloHelper';
import ExternalLinkState from '@/components/ExternalLinkState';

const VneidPage: React.FC = () => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    openExternalUrl('https://vneid.gov.vn');
    const timer = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Page className="external-page">
      <ExternalLinkState
        title="VNeID - Định danh điện tử"
        loading={loading}
        loadingMessage="Đang kết nối VNeID..."
        description="VNeID là ứng dụng định danh điện tử quốc gia do Bộ Công an phát hành. Bạn cần cài đặt ứng dụng VNeID trên thiết bị để sử dụng đầy đủ tính năng."
        actionLabel="Tìm hiểu VNeID"
        onOpen={() => openExternalUrl('https://vneid.gov.vn')}
      />
    </Page>
  );
};

export default VneidPage;
