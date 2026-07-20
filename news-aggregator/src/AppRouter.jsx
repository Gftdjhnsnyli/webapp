import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import PageLayout from './components/PageLayout';
import { AdminHome, AdminResource } from './pages/AdminPages';
import AboutUs from './pages/AboutUs';
import Feedback from './pages/Feedback';
import Profile from './pages/Profile';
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

function CategoryRoute() {
  const { category } = useParams();
  return <ListingPage title={`${category.charAt(0).toUpperCase()}${category.slice(1)} news`} eyebrow="Category" mode="category" category={category} />;
}

function NotFoundPage() {
  return <main className="mx-auto max-w-2xl px-4 py-24 text-center"><p className="text-7xl font-black text-cyan-600">404</p><h1 className="mt-4 text-3xl font-black dark:text-white">That page missed the briefing.</h1><p className="mt-3 text-slate-500">The page you requested does not exist.</p><a href="/" className="mt-7 inline-flex rounded-full bg-ink px-5 py-3 text-sm font-bold text-white dark:bg-cyan-500 dark:text-slate-950">Return home</a></main>;
}

function AppRoutes({ theme, onToggleTheme }) {
  return <Routes><Route element={<PageLayout theme={theme} onToggleTheme={onToggleTheme} />}><Route path="/" element={<HomePage />} /><Route path="/latest" element={<ListingPage title="Latest news" eyebrow="The latest" />} /><Route path="/trending" element={<ListingPage title="Trending now" eyebrow="Most discussed" mode="trending" />} /><Route path="/category/:category" element={<CategoryRoute />} /><Route path="/search" element={<SearchPage />} /><Route path="/article/:slug" element={<ArticlePage />} /><Route path="/login" element={<LoginPage />} /><Route path="/register" element={<RegisterPage />} /><Route path="/forgot-password" element={<ForgotPasswordPage />} /><Route path="/profile" element={<Protected><Profile /></Protected>} /><Route path="/bookmarks" element={<Protected><BookmarksPage /></Protected>} /><Route path="/history" element={<Protected><HistoryPage /></Protected>} /><Route path="/newsletter" element={<NewsletterPage />} /><Route path="/about" element={<AboutUs />} /><Route path="/feedback" element={<Feedback />} /><Route path="/contact" element={<StaticPage title="Contact us" eyebrow="Get in touch"><p>For corrections, source questions, or partnership enquiries, contact the NewsReader team through <a className="font-bold text-cyan-700 dark:text-cyan-300" href="mailto:innocentnyali148@gmail.com" target="_blank" rel="noopener noreferrer">innocentnyali148@gmail.com</a>.</p><p>For an article correction, include the original publisher URL and a clear explanation of the issue so the team can verify the report quickly.</p><p>For product suggestions, use the <a className="font-bold text-cyan-700 dark:text-cyan-300" href="/feedback">feedback form</a> and tell us what you expected to happen.</p></StaticPage>} /><Route path="/privacy-policy" element={<StaticPage title="Privacy policy" eyebrow="Legal"><p>NewsReader stores account information, saved articles, and reading history only to provide the features requested by the user. Guest readers can browse public content without creating an account.</p><p>Account preferences such as your profile bio and username are stored with your account so they can be restored when you sign in. We do not ask for passwords through feedback, contact forms or article comments.</p><p>NewsReader links to third-party publishers and social platforms. Their handling of data is governed by their own privacy policies.</p></StaticPage>} /><Route path="/terms" element={<StaticPage title="Terms and conditions" eyebrow="Legal"><p>Use NewsReader lawfully and respect the rights of original publishers. NewsReader is a reading interface and does not republish ownership of articles, images, logos or trademarks that belong to their respective owners.</p><p>Do not misuse accounts, attempt to disrupt the service, submit harmful material or present aggregated headlines as your own reporting. We may restrict access where necessary to protect readers and the service.</p><p>NewsReader may change features, source availability or these terms as the product develops.</p></StaticPage>} /><Route path="/disclaimer" element={<StaticPage title="Disclaimer" eyebrow="Legal"><p>NewsReader organises news from third-party sources. Stories may be changed, corrected or removed by their original publishers after they appear in the reader.</p><p>Headlines and summaries are provided for discovery and general information. Consult the original publisher for the complete and most recent version of a story.</p></StaticPage>} /><Route path="/copyright" element={<StaticPage title="Copyright and content removal" eyebrow="Legal"><p>Articles, images, logos and trademarks belong to their respective owners. NewsReader aims to preserve source attribution and link readers to the original publisher.</p><p>Publishers and copyright owners may contact the team to request corrections, attribution changes or content removal. Include the relevant URL and proof of ownership where applicable.</p></StaticPage>} /><Route path="/admin" element={<AdminOnly><AdminHome /></AdminOnly>} /><Route path="/admin/:resource" element={<AdminOnly><AdminResource /></AdminOnly>} /><Route path="*" element={<NotFoundPage />} /></Route></Routes>;
}

export default function AppRouter({ theme, onToggleTheme }) {
  return <AuthProvider><AppRoutes theme={theme} onToggleTheme={onToggleTheme} /></AuthProvider>;
}
