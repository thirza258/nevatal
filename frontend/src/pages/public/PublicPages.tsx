import { useEffect } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { GITHUB_URL, PORTFOLIO_PRODUCT_URL } from '../../constant';
import CoursesPage from '../courses/CoursesPage';
import CoursePage from '../courses/CoursePage';
import AboutPage from '../about/AboutPage';
import PrivacyPage from './PrivacyPage';
import TermsPage from './TermsPage';
import NotFoundPage from '../NotFoundPage';
import { useTheme } from '../../context/ThemeContext';
import SantaHat from '../../components/christmas/SantaHat';
import ChristmasLights from '../../components/christmas/ChristmasLights';
import ChristmasThemeToggle from '../../components/christmas/ChristmasThemeToggle';
import Snowfall from '../../components/christmas/Snowfall';

/** Shared by the browser and the static HTML build; no session is needed to read. */
export default function PublicPages() {
  const { pathname, hash } = useLocation();
  const { isChristmas } = useTheme();
  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
    // Leaving a long lesson for the landing page must reveal the key form,
    // rather than carrying the lesson's scroll position into the new page.
    return () => window.scrollTo(0, 0);
  }, [pathname, hash]);

  return (
    <div className="flex min-h-screen flex-col bg-white text-gray-900 relative">
      <Snowfall />
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-3 focus:rounded-md focus:bg-blue-600 focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
      <header className="relative bg-gray-900 text-white overflow-visible">
        <ChristmasLights className="bottom-0" />
        <nav aria-label="Main" className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2 text-lg font-bold">
            <div className="relative inline-flex items-center">
              <img src="/logo.png" alt="" width={32} height={24} className="h-6 w-auto" />
              {isChristmas && (
                <SantaHat className="absolute -top-3.5 -left-2.5 w-7 h-7 -rotate-12 pointer-events-none drop-shadow-md" />
              )}
            </div>
            Nevatal
          </Link>
          <div className="flex items-center gap-3 text-sm sm:gap-5">
            <ChristmasThemeToggle variant="navbar" />
            <NavLink to="/courses" className={({ isActive }) => isActive ? 'font-semibold text-white' : 'text-gray-300 hover:text-white'}>Courses</NavLink>
            <NavLink to="/about" className={({ isActive }) => isActive ? 'font-semibold text-white' : 'text-gray-300 hover:text-white'}>About</NavLink>
            <Link to="/prompt" className="rounded-md bg-blue-600 px-3 py-2 font-semibold hover:bg-blue-500">Open workspace</Link>
          </div>
        </nav>
      </header>
      <main id="main-content" className="flex-1">
        <Routes>
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/courses/:slug" element={<CoursePage />} />
          <Route path="/about" element={<div className="px-4 py-10 sm:px-6"><AboutPage /></div>} />
          <Route path="/privacy" element={<div className="px-4 py-10 sm:px-6"><PrivacyPage /></div>} />
          <Route path="/terms" element={<div className="px-4 py-10 sm:px-6"><TermsPage /></div>} />
          <Route path="*" element={<NotFoundPage homePath="/courses" homeLabel="Browse courses" />} />
        </Routes>
      </main>
      <footer className="border-t border-gray-200 bg-gray-50">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-gray-600 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row">
            <p>Nevatal — practical AI tools and free courses.</p>
            <nav aria-label="Footer" className="flex flex-wrap gap-5">
              <Link to="/" className="hover:text-blue-700">Home</Link>
              <Link to="/courses" className="hover:text-blue-700">Courses</Link>
              <Link to="/about" className="hover:text-blue-700">About</Link>
              <Link to="/privacy" className="hover:text-blue-700">Privacy Policy</Link>
              <Link to="/terms" className="hover:text-blue-700">Terms of Service</Link>
              <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="hover:text-blue-700">Source on GitHub</a>
            </nav>
          </div>
          <div className="border-t border-gray-200/80 pt-4 text-xs text-gray-500 leading-relaxed space-y-2">
            <p className="font-medium text-gray-700">
              This project is under nevatal.id for educational purposes.{' '}
              <a
                href={PORTFOLIO_PRODUCT_URL}
                target="_blank"
                rel="noopener noreferrer me"
                className="underline underline-offset-2 hover:text-blue-700"
              >
                Built by Thirza <span aria-hidden="true">→</span>
              </a>
            </p>
            <p>
              Nevatal is an independent, personal open-source software project developed in Indonesia, documented as technical articles and educational prototypes. All Nevatal projects are strictly personal projects and are not affiliated with any commercial entity. The name was sourced from an automated business name generator for hackathon projects. It is 100% free, non-profit, takes zero commercial profits, and is not affiliated with, sponsored by, or endorsed by any external corporate entities or medical EMR platforms sharing a similar name. Any SEO and social media outreach is undertaken purely for educational purposes to observe organic distribution effectiveness.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
