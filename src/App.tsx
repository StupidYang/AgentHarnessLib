import { visibleCompletionCount } from './data/progress';
import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Code2,
  Compass,
  GitCompare,
  Home,
  Layers,
  Moon,
  Search,
  Sun,
} from 'lucide-react';
import { SearchModal } from './components/SearchModal';
import { ALL_ARTICLES } from './data/articles';
import { FUNDAMENTAL_LESSONS } from './data/fundamentals';
import { HANDS_ON_LABS } from './data/labs';
import { ComparePage } from './pages/ComparePage';
import { FundamentalsPage } from './pages/FundamentalsPage';
import { HomePage } from './pages/HomePage';
import { LabsPage } from './pages/LabsPage';
import { LibraryPage } from './pages/LibraryPage';
import { RoadmapPage } from './pages/RoadmapPage';
import type { PageRoute } from './types';

const STORAGE_PROGRESS_KEY = 'agent_harness_lib_progress_v1';
const STORAGE_THEME_KEY = 'agent_harness_lib_theme_v1';

function parseHash(): PageRoute {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (!hash || hash === 'home') return { page: 'home' };
  const [seg1, seg2] = hash.split('/');
  if (seg1 === 'fundamentals') return { page: 'fundamentals', lessonId: seg2 || FUNDAMENTAL_LESSONS[0]?.id };
  if (seg1 === 'labs') return { page: 'labs', labId: seg2 || HANDS_ON_LABS[0]?.id };
  if (seg1 === 'roadmap') return { page: 'roadmap' };
  if (seg1 === 'compare') return { page: 'compare' };
  if (seg1 === 'library') return { page: 'library', articleId: seg2 };
  return { page: 'home' };
}

function routeToHash(route: PageRoute): string {
  switch (route.page) {
    case 'home':
      return '#/home';
    case 'fundamentals':
      return `#/fundamentals/${route.lessonId || FUNDAMENTAL_LESSONS[0]?.id}`;
    case 'labs':
      return `#/labs/${route.labId || HANDS_ON_LABS[0]?.id}`;
    case 'roadmap':
      return '#/roadmap';
    case 'compare':
      return '#/compare';
    case 'library':
      return route.articleId ? `#/library/${route.articleId}` : '#/library';
  }
}

export const App: React.FC = () => {
  const [route, setRoute] = useState<PageRoute>(() => parseHash());
  const [searchOpen, setSearchOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem(STORAGE_THEME_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  });
  const [completedIds, setCompletedIds] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PROGRESS_KEY);
      if (raw) return new Set(JSON.parse(raw) as string[]);
    } catch {
      // ignore storage errors
    }
    return new Set();
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    const onHash = () => setRoute(parseHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigate = (next: PageRoute) => {
    setRoute(next);
    window.location.hash = routeToHash(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleComplete = (key: string) => {
    setCompletedIds((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      try {
        localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify([...next]));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const totalItems = FUNDAMENTAL_LESSONS.length + HANDS_ON_LABS.length + ALL_ARTICLES.length;

  const navItems: { page: PageRoute['page']; label: string; icon: React.ReactNode }[] = [
    { page: 'home', label: '总览', icon: <Home size={15} /> },
    { page: 'fundamentals', label: '基础教学 101', icon: <BookOpen size={15} /> },
    { page: 'labs', label: '动手实战 Lab', icon: <Code2 size={15} /> },
    { page: 'roadmap', label: '路线与图谱', icon: <Compass size={15} /> },
    { page: 'compare', label: '三家对比', icon: <GitCompare size={15} /> },
    { page: 'library', label: `文献精讲 (${ALL_ARTICLES.length})`, icon: <Layers size={15} /> },
  ];

  const handleNavClick = (page: PageRoute['page']) => {
    if (page === 'fundamentals') {
      navigate({ page: 'fundamentals', lessonId: FUNDAMENTAL_LESSONS[0]?.id });
    } else if (page === 'labs') {
      navigate({ page: 'labs', labId: HANDS_ON_LABS[0]?.id });
    } else {
      navigate({ page } as PageRoute);
    }
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <button className="brand" onClick={() => navigate({ page: 'home' })}>
            <div className="brand-mark">AH</div>
            <div className="brand-text">
              <span className="brand-title">Agent Harness 知识库</span>
              <span className="brand-sub">基础课 · 动手实战 · 三大厂精讲</span>
            </div>
          </button>

          <nav className="nav-links" aria-label="主导航">
            {navItems.map((item) => (
              <button
                key={item.page}
                className={`nav-btn ${route.page === item.page ? 'active' : ''}`}
                onClick={() => handleNavClick(item.page)}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>

          <div className="topbar-actions">
            <span className="progress-pill" title="已完成的课程、实战与精讲数量">
              <CheckCircle2 size={13} /> {visibleCompletionCount(completedIds)}/{totalItems}
            </span>
            <button
              className="icon-btn"
              onClick={() => setSearchOpen(true)}
              title="全局搜索 (Ctrl+K)"
            >
              <Search size={15} />
              <span style={{ fontSize: 12 }}>搜索</span>
            </button>
            <button
              className="icon-btn"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              title="切换浅色/深色主题"
            >
              {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        <nav className="mobile-nav" aria-label="移动端导航">
          {navItems.map((item) => (
            <button
              key={item.page}
              className={`nav-btn ${route.page === item.page ? 'active' : ''}`}
              style={{ flexShrink: 0 }}
              onClick={() => handleNavClick(item.page)}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="main-container">
        {route.page === 'home' && (
          <HomePage onNavigate={navigate} completedIds={completedIds} />
        )}
        {route.page === 'fundamentals' && (
          <FundamentalsPage
            lessonId={route.lessonId}
            onNavigate={navigate}
            completedIds={completedIds}
            onToggleComplete={toggleComplete}
          />
        )}
        {route.page === 'labs' && (
          <LabsPage
            labId={route.labId}
            onNavigate={navigate}
            completedIds={completedIds}
            onToggleComplete={toggleComplete}
          />
        )}
        {route.page === 'roadmap' && (
          <RoadmapPage
            onNavigate={navigate}
            completedIds={completedIds}
            onToggleComplete={toggleComplete}
          />
        )}
        {route.page === 'compare' && <ComparePage onNavigate={navigate} />}
        {route.page === 'library' && (
          <LibraryPage
            key={`${route.vendor || 'all'}-${route.tag || 'all'}`}
            articleId={route.articleId}
            initialVendor={route.vendor || 'all'}
            initialTag={route.tag || 'all'}
            onNavigate={navigate}
            completedIds={completedIds}
            onToggleComplete={toggleComplete}
          />
        )}
      </main>

      <footer className="footer">
        <strong>Agent Harness 知识库（AgentHarnessLib）</strong> · 覆盖基础教学 101（{FUNDAMENTAL_LESSONS.length} 课）、从 0 到 1 动手实战（{HANDS_ON_LABS.length} 关）与 OpenAI / Anthropic / Google 一手资料中文精讲（{ALL_ARTICLES.length} 篇） · 遵循 <code>AGENTS.md</code> 规范持续演进。
      </footer>

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={navigate}
      />
    </div>
  );
};

export default App;
