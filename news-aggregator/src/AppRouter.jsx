import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import PageLayout from './components/PageLayout';
import { AdminHome, AdminResource } from './pages/AdminPages';
import AboutPage from './pages/AboutPage';
import {
  ArticlePage,
  BookmarksPage,
  ErrorState,
  ForgotPasswordPage,
  HistoryPage,
  HomePage,
  ListingPage,
  LoginPage,
  NewsletterPage,
  ProfilePage,
  RegisterPage,
  SearchPage,
  StaticPage,
} from './pages/Pages';

function Protected({ children }) {
  const { user, checking } = useAuth();
  if (checking) return <div className="p-16 text-center font-bold text-slate-500">Checking your session...</div>;
  return user ? children : <Navigate to="/login" replace />;
}

function AdminOnly({ children }) {
  const { user, checking } = useAuth();
  if (checking) return <div className="p-16 text-center font-bold text-slate-500">Checking administrator access...</div>;
  return user?.role === 'admin' ? children : <Navigate to="/login" replace />;
}

function AppRoutes({ theme, onToggleTheme }) {
  return <Routes><Route element={<PageLayout theme={theme} onToggleTheme={onToggleTheme} />}><Route path="/" element={<HomePage />} /><Route path="/latest" element={<ListingPage title="Latest news" eyebrow="The latest" />} /><Route path="/trending" element={<ListingPage title="Trending now" eyebrow="Most discussed" mode="trending" />} /><Route path="/category/:category" element={<CategoryRoute />} /><Route path="/search" element={<SearchPage />} /><Route path="/article/:slug" element={<ArticlePage />} /><Route path="/login" element={<LoginPage />} /><Route path="/register" element={<RegisterPage />} /><Route path="/forgot-password" element={<ForgotPasswordPage />} /><Route path="/profile" element={<Protected><ProfilePage /></Protected>} /><Route path="/bookmarks" element={<Protected><BookmarksPage /></Protected>} /><Route path="/history" element={<Protected><HistoryPage /></Protected>} /><Route path="/newsletter" element={<NewsletterPage />} /><Route path="/about" element={<AboutPage />} /><Route path="/contact" element={<StaticPage title="Contact us" eyebrow="Get in touch"><p>For corrections, source questions, or partnership enquiries, contact the NewsReader team through your deployment email address.</p><p>For an article correction, include the original publisher URL and a clear explanation of the issue.</p></StaticPage>} /><Route path="/privacy-policy" element={<StaticPage title="Privacy policy" eyebrow="Legal"><p>NewsReader stores account information, saved articles, and reading history only to provide the features requested by the user.</p><p>Never place API keys or passwords in client-side code. Authentication tokens are stored locally by this demo client and should be moved to secure, HttpOnly cookies for production.</p></StaticPage>} /><Route path="/terms" element={<StaticPage title="Terms and conditions" eyebrow="Legal"><p>Use NewsReader lawfully and respect the rights of original publishers. NewsReader is a reading interface and does not republish ownership rights over third-party content.</p></StaticPage>} /><Route path="/disclaimer" element={<StaticPage title="Disclaimer" eyebrow="Legal"><p>NewsReader aggregates information from external news providers. We do not guarantee the accuracy, completeness, or availability of third-party reporting.</p></StaticPage>} /><Route path="/copyright" element={<StaticPage title="Copyright and DMCA" eyebrow="Legal"><p>Copyright belongs to the original publishers. Send copyright concerns with the relevant source URL and proof of ownership so the issue can be reviewed.</p></StaticPage>} /><Route path="/admin" element={<AdminOnly><AdminHome /></AdminOnly>} /><Route path="/admin/:resource" element={<AdminOnly><AdminResource /></AdminOnly>} /><Route path="*" element={<NotFoundPage />} /></Route></Routes>;
}

function CategoryRoute() {
  const { category } = useParams();
  return <CategoryContent category={category} />;
}

function CategoryContent({ category }) {
  return <ListingPage title={`${category.charAt(0).toUpperCase()}${category.slice(1)} news`} eyebrow="Category" mode="category" category={category} />;
}

function NotFoundPage() {
  return <main className="mx-auto max-w-2xl px-4 py-24 text-center"><p className="text-7xl font-black text-cyan-600">404</p><h1 className="mt-4 text-3xl font-black dark:text-white">That page missed the briefing.</h1><p className="mt-3 text-slate-500">The page you requested does not exist.</p><a href="/" className="mt-7 inline-flex rounded-full bg-ink px-5 py-3 text-sm font-bold text-white dark:bg-cyan-500 dark:text-slate-950">Return home</a></main>;
}

export default function AppRouter({ theme, onToggleTheme }) {
  return <AuthProvider><AppRoutes theme={theme} onToggleTheme={onToggleTheme} /></AuthProvider>;
}
