import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import AboutExperience from './components/AboutExperience';
import SkillsSection from './components/SkillsSection';
import ProjectsSection from './components/ProjectsSection';
import AchievementsContact from './components/AchievementsContact';
import CommandPalette from './components/CommandPalette';
import ResumeModal from './components/ResumeModal';
import AdminPage from './components/AdminPage';
import { PortfolioDataProvider } from './context/PortfolioDataContext';

function AppShell() {
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const [darkMode, setDarkMode] = useState(() => {
    try {
      const saved = localStorage.getItem('sk-v2-theme');
      return saved ? saved === 'dark' : true;
    } catch (_err) {
      return true;
    }
  });
  const [commandOpen, setCommandOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [projectSearchQuery, setProjectSearchQuery] = useState('');
  const [toast, setToast] = useState('');
  const [githubStats, setGithubStats] = useState(null);

  useEffect(() => {
    const onPop = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = (path) => {
    window.history.pushState({}, '', path);
    setPathname(path);
    window.scrollTo({ top: 0 });
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem('sk-v2-theme', darkMode ? 'dark' : 'light');
    } catch (_err) {
      // ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    if (pathname.startsWith('/admin')) return;
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setCommandOpen(false);
        setResumeOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pathname]);

  useEffect(() => {
    fetch('https://api.github.com/users/ShivpujanKr-NITJsr')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && data.public_repos) {
          setGithubStats({
            public_repos: data.public_repos,
            followers: data.followers,
          });
        }
      })
      .catch(() => {});
  }, []);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? '' : curr));
    }, 2800);
  };

  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return <AdminPage onNavigateHome={() => navigate('/')} />;
  }

  return (
    <div className="min-h-screen bg-slate-100/90 text-slate-900 dark:bg-obsidian dark:text-slate-100 transition-colors duration-300">
      <Navbar
        darkMode={darkMode}
        onToggleTheme={() => setDarkMode((d) => !d)}
        onOpenCommand={() => setCommandOpen(true)}
        onOpenResume={() => setResumeOpen(true)}
      />

      <main>
        <Hero
          onOpenResume={() => setResumeOpen(true)}
          githubStats={githubStats}
        />
        <AboutExperience />
        <SkillsSection />
        <ProjectsSection externalQuery={projectSearchQuery} />
        <AchievementsContact onNotify={notify} />
      </main>

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        darkMode={darkMode}
        onToggleTheme={() => setDarkMode((d) => !d)}
        onOpenResume={() => setResumeOpen(true)}
        onSelectProjectSearch={(q) => setProjectSearchQuery(q)}
        onNotify={notify}
      />

      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 18 }}
            className="no-print fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-6 sm:right-6 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-semibold shadow-xl border border-white/10 text-center sm:text-left"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <PortfolioDataProvider>
      <AppShell />
    </PortfolioDataProvider>
  );
}
