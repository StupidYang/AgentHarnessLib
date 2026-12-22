import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Code2, FileCode2, FileText, Search, X } from 'lucide-react';
import { ALL_ARTICLES } from '../data/articles';
import { FUNDAMENTAL_LESSONS } from '../data/fundamentals';
import { HANDS_ON_LABS } from '../data/labs';
import { ARTICLE_PUBLISHER_NAMES } from '../data/meta';
import { ALL_TEARDOWNS } from '../data/teardowns';
import { SUBSYSTEM_LABELS } from '../data/teardowns/meta';
import type { PageRoute } from '../types';

interface Props {
  open: boolean;
  onClose: () => void;
  onNavigate: (route: PageRoute) => void;
}

export const SearchModal: React.FC<Props> = ({ open, onClose, onNavigate }) => {
  const [q, setQ] = useState('');
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement;
    inputRef.current?.focus();
    return () => { if (previous instanceof HTMLElement && previous.isConnected) previous.focus(); };
  }, [open]);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    const teardowns = ALL_TEARDOWNS.filter((t) => {
      if (!term) return true;
      return `${t.repo} ${t.subsystem} ${SUBSYSTEM_LABELS[t.subsystem]} ${t.title} ${t.oneLiner} ${t.sourceFiles.map((f) => [f.path, f.symbol].join(' ')).join(' ')}`
        .toLowerCase()
        .includes(term);
    }).slice(0, 6);

    const lessons = FUNDAMENTAL_LESSONS.filter((l) => {
      if (!term) return true;
      return `${l.title} ${l.subtitle} ${l.whatYouBuild}`.toLowerCase().includes(term);
    }).slice(0, 4);

    const labs = HANDS_ON_LABS.filter((lab) => {
      if (!term) return true;
      return `${lab.code} ${lab.title} ${lab.motto} ${lab.mechanism}`.toLowerCase().includes(term);
    }).slice(0, 4);

    const articles = ALL_ARTICLES.filter((a) => {
      if (!term) return Boolean(a.mustRead);
      return `${ARTICLE_PUBLISHER_NAMES[a.vendor]} ${a.titleZh} ${a.titleEn} ${a.oneLiner} ${a.keyTakeaways.join(' ')}`
        .toLowerCase()
        .includes(term);
    }).slice(0, 8);

    return { teardowns, lessons, labs, articles };
  }, [q]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        ref={dialogRef}
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-label="全局搜索"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(event) => {
          if (event.key !== 'Tab') return;
          const controls = dialogRef.current?.querySelectorAll<HTMLElement>('input, button');
          if (!controls?.length) return;
          const first = controls[0];
          const last = controls[controls.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '12px 16px',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <Search size={17} color="var(--text-muted)" />
          <input
            ref={inputRef}
            aria-label="搜索关键词"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={`全局搜索 ${ALL_TEARDOWNS.length} 篇源码拆解、基础课、代码实战 Lab 或 ${ALL_ARTICLES.length} 篇文献...`}
            style={{
              flex: 1,
              border: 'none',
              background: 'transparent',
              color: 'var(--text)',
              fontSize: 14.5,
              outline: 'none',
            }}
          />
          <span className="kbd-hint">ESC</span>
          <button
            onClick={onClose}
            aria-label="关闭搜索"
            style={{
              border: 'none',
              background: 'transparent',
              color: 'var(--text-muted)',
              padding: 4,
            }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ maxHeight: '64vh', overflowY: 'auto', padding: 12 }}>
          {results.teardowns.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <div className="sidebar-title">一线开源源码拆解</div>
              {results.teardowns.map((t) => (
                <button
                  key={t.id}
                  className="sidebar-item"
                  onClick={() => {
                    onNavigate({ page: 'teardowns', teardownId: t.id });
                    onClose();
                  }}
                >
                  <FileCode2 size={15} style={{ marginTop: 2, color: 'var(--accent)', flexShrink: 0 }} />
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--text)' }}>
                      [{t.repo}] {t.title}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>@{t.commitSha.slice(0, 7)} · {t.oneLiner}</div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {results.lessons.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <div className="sidebar-title">Harness 101 基础课</div>
              {results.lessons.map((l) => (
                <button
                  key={l.id}
                  className="sidebar-item"
                  onClick={() => {
                    onNavigate({ page: 'fundamentals', lessonId: l.id });
                    onClose();
                  }}
                >
                  <BookOpen size={15} style={{ marginTop: 2, color: 'var(--accent)', flexShrink: 0 }} />
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--text)' }}>
                      第 {l.number} 课：{l.title}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{l.subtitle}</div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {results.labs.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <div className="sidebar-title">动手实战 Lab（手写 Nano Harness）</div>
              {results.labs.map((lab) => (
                <button
                  key={lab.id}
                  className="sidebar-item"
                  onClick={() => {
                    onNavigate({ page: 'labs', labId: lab.id });
                    onClose();
                  }}
                >
                  <Code2 size={15} style={{ marginTop: 2, color: 'var(--openai)', flexShrink: 0 }} />
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--text)' }}>
                      {lab.code.toUpperCase()}：{lab.title}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{lab.motto}</div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {results.articles.length > 0 && (
            <div>
              <div className="sidebar-title">{q ? '匹配的文献精讲' : '优先精读推荐'}</div>
              {results.articles.map((a) => (
                <button
                  key={a.id}
                  className="sidebar-item"
                  onClick={() => {
                    onNavigate({ page: 'library', articleId: a.id });
                    onClose();
                  }}
                >
                  <FileText size={15} style={{ marginTop: 2, color: `var(--${a.vendor}, var(--accent))`, flexShrink: 0 }} />
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--text)' }}>
                      [{ARTICLE_PUBLISHER_NAMES[a.vendor]}] {a.titleZh}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{a.titleEn}</div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {results.teardowns.length === 0 && results.lessons.length === 0 && results.labs.length === 0 && results.articles.length === 0 && (
            <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13.5 }}>
              未找到匹配结果
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
