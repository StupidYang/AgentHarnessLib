import { visibleCompletionCount } from './data/progress';
import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Code2,
  Compass,
  FileCode2,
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
import { ARTICLE_PUBLISHER_NAMES, TOPIC_LABELS } from './data/meta';
import { HANDS_ON_LABS } from './data/labs';
import { ALL_TEARDOWNS } from './data/teardowns';
import { SUBSYSTEM_LABELS } from './data/teardowns/meta';
import { ComparePage } from './pages/ComparePage';
import { FundamentalsPage } from './pages/FundamentalsPage';
import { HomePage } from './pages/HomePage';
import { LabsPage } from './pages/LabsPage';
import { LibraryPage } from './pages/LibraryPage';
import { RoadmapPage } from './pages/RoadmapPage';
import { TeardownsPage } from './pages/TeardownsPage';
import type { ArticlePublisher, PageRoute, TeardownSubsystem, TopicTag } from './types';

const STORAGE_PROGRESS_KEY = 'agent_harness_lib_progress_v1';
const STORAGE_THEME_KEY = 'agent_harness_lib_theme_v1';
const REPOSITORY_URL = 'https://github.com/StupidYang/AgentHarnessLib';

function parseHash(): PageRoute {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (!hash || hash === 'home') return { page: 'home' };
  const [path, query] = hash.split('?', 2);
  const [seg1, seg2] = path.split('/');
  if (seg1 === 'teardowns') {
    const params = new URLSearchParams(query);
    const subsystem = params.get('subsystem');
    const repo = params.get('repo');
    return {
      page: 'teardowns',
      teardownId: seg2,
      subsystem: subsystem && Object.hasOwn(SUBSYSTEM_LABELS, subsystem) ? (subsystem as TeardownSubsystem) : undefined,
      repo: repo || undefined,
    };
  }
  if (seg1 === 'fundamentals') return { page: 'fundamentals', lessonId: seg2 || FUNDAMENTAL_LESSONS[0]?.id };
  if (seg1 === 'labs') return { page: 'labs', labId: seg2 || HANDS_ON_LABS[0]?.id };
  if (seg1 === 'roadmap') return { page: 'roadmap' };
  if (seg1 === 'compare') return { page: 'compare' };
  if (seg1 === 'library') {
    const params = new URLSearchParams(query);
    const vendor = params.get('vendor');
    const tag = params.get('tag');
    return {
      page: 'library',
      articleId: seg2,
      vendor: vendor && Object.hasOwn(ARTICLE_PUBLISHER_NAMES, vendor) ? vendor as ArticlePublisher : undefined,
      tag: tag && Object.hasOwn(TOPIC_LABELS, tag) ? tag as TopicTag : undefined,
    };
  }
  return { page: 'home' };
}

function routeToHash(route: PageRoute): string {
  switch (route.page) {
    case 'home':
      return '#/home';
    case 'teardowns': {
      const params = new URLSearchParams();
      if (route.subsystem && route.subsystem !== 'all') params.set('subsystem', route.subsystem);
      if (route.repo && route.repo !== 'all') params.set('repo', route.repo);
      const path = route.teardownId ? `#/teardowns/${route.teardownId}` : '#/teardowns';
      return params.size ? `${path}?${params}` : path;
    }
    case 'fundamentals':
      return `#/fundamentals/${route.lessonId || FUNDAMENTAL_LESSONS[0]?.id}`;
    case 'labs':
      return `#/labs/${route.labId || HANDS_ON_LABS[0]?.id}`;
    case 'roadmap':
      return '#/roadmap';
    case 'compare':
      return '#/compare';
    case 'library': {
      const params = new URLSearchParams();
      if (route.vendor && route.vendor !== 'all') params.set('vendor', route.vendor);
      if (route.tag && route.tag !== 'all') params.set('tag', route.tag);
      const path = route.articleId ? `#/library/${route.articleId}` : '#/library';
      return params.size ? `${path}?${params}` : path;
    }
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

  const navigate = (next: PageRoute, filterOnly = false) => {
    setRoute(next);
    const hash = routeToHash(next);
    if (filterOnly) {
      window.history.replaceState(null, '', hash);
    } else {
      window.location.hash = hash;
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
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

  const totalItems =
    FUNDAMENTAL_LESSONS.length + HANDS_ON_LABS.length + ALL_ARTICLES.length + ALL_TEARDOWNS.length;

  const navItems: { page: PageRoute['page']; label: string; icon: React.ReactNode }[] = [
    { page: 'home', label: '总览', icon: <Home size={15} /> },
    { page: 'teardowns', label: `源码拆解 (${ALL_TEARDOWNS.length})`, icon: <FileCode2 size={15} /> },
    { page: 'fundamentals', label: '基础教学 101', icon: <BookOpen size={15} /> },
    { page: 'labs', label: '动手实战 Lab', icon: <Code2 size={15} /> },
    { page: 'roadmap', label: '路线与图谱', icon: <Compass size={15} /> },
    { page: 'compare', label: '三家对比', icon: <GitCompare size={15} /> },
    { page: 'library', label: `文献库 (${ALL_ARTICLES.length})`, icon: <Layers size={15} /> },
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
              <span className="brand-sub">教程 · 实战 · 一手工程资料</span>
            </div>
          </button>

          <nav className="nav-links" aria-label="主导航">
            {navItems.map((item) => (
              <button
                key={item.page}
                className={`nav-btn ${route.page === item.page ? 'active' : ''}`}
                aria-current={route.page === item.page ? 'page' : undefined}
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
              aria-label="全局搜索"
            >
              <Search size={15} />
              <span className="topbar-action-label">搜索</span>
            </button>
            <button
              className="icon-btn"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              title="切换浅色/深色主题"
              aria-label="切换浅色/深色主题"
            >
              {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
            </button>
            <a className="icon-btn repository-link" href={REPOSITORY_URL} target="_blank" rel="noopener noreferrer"
              aria-label="GitHub 源码（新标签页）">
              <Code2 size={15} aria-hidden="true" />
              <span className="repository-label">GitHub<span className="topbar-action-label"> 源码</span></span>
            </a>
          </div>
        </div>

        {/* Mobile Nav */}
        <nav className="mobile-nav" aria-label="移动端导航">
          {navItems.map((item) => (
            <button
              key={item.page}
              className={`nav-btn ${route.page === item.page ? 'active' : ''}`}
              style={{ flexShrink: 0 }}
              aria-current={route.page === item.page ? 'page' : undefined}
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
        {route.page === 'teardowns' && (
          <TeardownsPage
            teardownId={route.teardownId}
            subsystem={route.subsystem || 'all'}
            repo={route.repo || 'all'}
            onNavigate={navigate}
            completedIds={completedIds}
            onToggleComplete={toggleComplete}
          />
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
            articleId={route.articleId}
            vendor={route.vendor || 'all'}
            tag={route.tag || 'all'}
            onNavigate={navigate}
            completedIds={completedIds}
            onToggleComplete={toggleComplete}
          />
        )}
      </main>

      <footer className="footer">
        <strong>Agent Harness 知识库</strong>
        <span>
          {' '}
          · {ALL_TEARDOWNS.length} 篇源码拆解 · {FUNDAMENTAL_LESSONS.length} 节基础课 · {HANDS_ON_LABS.length} 关 Lab · {ALL_ARTICLES.length} 篇一手文献与工程案例
        </span>
        <div className="footer-links">
          <a href={REPOSITORY_URL} target="_blank" rel="noopener noreferrer">GitHub 仓库</a>
          <a href={`${REPOSITORY_URL}/blob/main/README.md`} target="_blank" rel="noopener noreferrer">项目说明</a>
          <a href={`${REPOSITORY_URL}/blob/main/AGENTS.md`} target="_blank" rel="noopener noreferrer">维护指南</a>
        </div>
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
