import { useEffect, useRef } from 'react';
import Shell from './components/Shell';
import { ErrorState } from './components/States';
import AttemptPage from './pages/AttemptPage';
import HomePage from './pages/HomePage';
import ResultPage from './pages/ResultPage';
import TopicPage from './pages/TopicPage';
import { matchRoute, navigate, usePathname } from './router';

export default function App() {
  const pathname = usePathname();
  const mainRef = useRef<HTMLElement>(null);
  const topicSlug = matchRoute(pathname, 'chuyen-de');
  const attemptId = matchRoute(pathname, 'lam-bai');
  const resultAttemptId = matchRoute(pathname, 'ket-qua');

  useEffect(() => {
    mainRef.current?.focus();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  const showBack = pathname !== '/';
  return (
    <Shell mainRef={mainRef} showBack={showBack}>
      {pathname === '/' ? (
        <HomePage />
      ) : topicSlug ? (
        <TopicPage slug={topicSlug} />
      ) : attemptId ? (
        <AttemptPage attemptId={attemptId} />
      ) : resultAttemptId ? (
        <ResultPage attemptId={resultAttemptId} />
      ) : (
        <ErrorState
          title="Không tìm thấy trang"
          message="Đường dẫn không tồn tại hoặc đã thay đổi."
          onRetry={() => navigate('/')}
        />
      )}
    </Shell>
  );
}
