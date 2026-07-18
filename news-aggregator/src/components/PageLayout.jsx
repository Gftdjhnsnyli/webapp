import { Outlet, useLocation } from 'react-router-dom';
import SiteFooter from './SiteFooter';
import SiteHeader from './SiteHeader';

export default function PageLayout({ theme, onToggleTheme }) {
  const location = useLocation();
  const isAbout = location.pathname === '/about';
  return <div className="min-h-screen bg-paper text-ink dark:bg-slate-950 dark:text-slate-100"><SiteHeader theme={theme} onToggleTheme={onToggleTheme} /><main id="main-content" className="min-h-[65vh]"><Outlet /></main>{!isAbout && <SiteFooter />}</div>;
}
