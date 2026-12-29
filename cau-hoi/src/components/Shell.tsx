import type { PropsWithChildren, RefObject } from 'react';
import { ArrowLeft, Home } from 'lucide-react';
import wardLogo from '../../../admin/src/assets/logo.jpg';
import { navigate } from '../router';

export default function Shell({
  children,
  mainRef,
  showBack = false,
}: PropsWithChildren<{ mainRef: RefObject<HTMLElement>; showBack?: boolean }>) {
  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">
        Bỏ qua đến nội dung chính
      </a>
      <header className="site-header">
        <div className="site-header-inner">
          <button
            type="button"
            className="header-brand"
            onClick={() => navigate('/')}
            aria-label="Về trang danh sách chuyên đề"
          >
            <img src={wardLogo} alt="Logo phường Tùng Thiện" width="56" height="56" />
            <span>
              <strong>Phường Tùng Thiện</strong>
              <small>Câu hỏi chuyên đề</small>
            </span>
          </button>
          {showBack && (
            <button
              type="button"
              className="button button-ghost header-back"
              onClick={() => window.history.back()}
            >
              <ArrowLeft size={18} aria-hidden="true" /> Quay lại
            </button>
          )}
        </div>
      </header>
      <main id="main-content" ref={mainRef} tabIndex={-1} className="main-content">
        {children}
      </main>
      <footer className="site-footer">
        <div>
          <Home size={18} aria-hidden="true" />
          <span>Cổng câu hỏi chuyên đề phường Tùng Thiện</span>
        </div>
        <small>Thông tin được sử dụng phục vụ tổ chức, chấm và thống kê chuyên đề.</small>
      </footer>
    </div>
  );
}
