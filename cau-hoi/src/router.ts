import { useEffect, useState } from 'react';

export const navigate = (path: string, replace = false) => {
  if (replace) window.history.replaceState({}, '', path);
  else window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
};

export const usePathname = () => {
  const [pathname, setPathname] = useState(window.location.pathname);
  useEffect(() => {
    const update = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', update);
    return () => window.removeEventListener('popstate', update);
  }, []);
  return pathname;
};

export const matchRoute = (pathname: string, prefix: string) => {
  const match = pathname.match(new RegExp(`^/${prefix}/([^/]+)/?$`));
  return match ? decodeURIComponent(match[1]) : null;
};
