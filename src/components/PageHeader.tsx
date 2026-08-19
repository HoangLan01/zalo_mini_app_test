import React from 'react';
import { Box, Text, useNavigate } from 'zmp-ui';
import logo from '../../images/anh_logo.jpg';
import { IconButton } from './ui';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  backLabel?: string;
  onBack?: () => void;
  trailing?: React.ReactNode;
}

const PageHeader: React.FC<PageHeaderProps> = ({
  backLabel = 'Quay lại',
  onBack,
  subtitle = 'Phường Tùng Thiện',
  title,
  trailing,
}) => {
  const navigate = useNavigate();
  const handleBack = onBack ?? (() => navigate(-1));

  return (
    <Box className="app-page-header" role="banner">
      <Box flex alignItems="center" className="app-page-header__content">
        <IconButton
          label={backLabel}
          onClick={handleBack}
          variant="inverse"
          className="app-page-header__back-button"
          icon={
            <svg viewBox="0 0 24 24" className="app-page-header__back-icon">
              <path d="M19 12H5m6-6-6 6 6 6" />
            </svg>
          }
        />
        <img src={logo} alt="" aria-hidden="true" className="app-page-header__logo" />
        <div className="app-page-header__copy">
          <Text className="app-page-header__title">{title}</Text>
          <Text className="app-page-header__subtitle">{subtitle}</Text>
        </div>
        {trailing && <div className="app-page-header__trailing">{trailing}</div>}
      </Box>
    </Box>
  );
};

export default PageHeader;
