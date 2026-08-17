import React from 'react';
import { Box, Text, useNavigate } from 'zmp-ui';
import logo from '../../images/anh_logo.jpg';

interface PageHeaderProps {
  title: string;
}

const PageHeader: React.FC<PageHeaderProps> = ({ title }) => {
  const navigate = useNavigate();

  return (
    <Box className="app-page-header">
      <Box flex alignItems="center" className="app-page-header__content">
        <button type="button" onClick={() => navigate(-1)} className="app-page-header__back-button">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="app-page-header__back-icon"
            aria-hidden="true"
          >
            <path
              d="M19 12H5m6-6-6 6 6 6"
              stroke="white"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <img src={logo} alt="Logo Phường Tùng Thiện" className="app-page-header__logo" />

          <div className="app-page-header__copy">
            <Text className="app-page-header__title">{title}</Text>
            <Text className="app-page-header__subtitle">Phường Tùng Thiện</Text>
          </div>
        </button>
      </Box>
    </Box>
  );
};

export default PageHeader;
