import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Circle,
  Lightbulb,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Wrench,
  X,
} from 'lucide-react';
import { ArticleLinks } from '../components/ArticleLinks';
import { DiagramRenderer } from '../components/DiagramRenderer';
import { InlineText } from '../components/RichText';
import { ALL_ARTICLES, getArticleById } from '../data/articles';
import { FUNDAMENTAL_LESSONS } from '../data/fundamentals';
import { ARTICLE_PUBLISHER_NAMES, TOPIC_LABELS, articlePublisherBadge } from '../data/meta';
import type { ArticlePublisher, PageRoute, TopicTag } from '../types';

interface Props {
  articleId?: string;
  vendor?: ArticlePublisher | 'all';
  tag?: TopicTag | 'all';
  onNavigate: (route: PageRoute, filterOnly?: boolean) => void;
  completedIds: Set<string>;
  onToggleComplete: (key: string) => void;
}

export const LibraryPage: React.FC<Props> = ({
  articleId,
  vendor = 'all',
  tag = 'all',
  onNavigate,
  completedIds,
  onToggleComplete,
}) => {
  const [mustOnly, setMustOnly] = useState(false);
  const [query, setQuery] = useState('');

  const publisherOptions = (Object.keys(ARTICLE_PUBLISHER_NAMES) as ArticlePublisher[])
    .map((publisher) => [publisher, `${ARTICLE_PUBLISHER_NAMES[publisher]} (${ALL_ARTICLES.filter((a) => a.vendor === publisher).length})`] as const);
  const vendorOptions = [['all', `全部来源 (${ALL_ARTICLES.length})`] as const, ...publisherOptions];

  const selectedArticle = articleId ? getArticleById(articleId) : undefined;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_ARTICLES.filter((a) => {
      if (vendor !== 'all' && a.vendor !== vendor) return false;
      if (tag !== 'all' && !a.tags.includes(tag)) return false;
      if (mustOnly && !a.mustRead) return false;
      if (q) {
        const hay = `${ARTICLE_PUBLISHER_NAMES[a.vendor]} ${a.titleZh} ${a.titleEn} ${a.oneLiner} ${a.keyTakeaways.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [vendor, tag, mustOnly, query]);

  if (selectedArticle) {
    const completionKey = `article:${selectedArticle.id}`;
    const isDone = completedIds.has(completionKey);
    const publisher = ARTICLE_PUBLISHER_NAMES[selectedArticle.vendor];
    const translation = selectedArticle.licensedTranslation;

    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
          <button
            className="btn-secondary"
            style={{ padding: '7px 13px', fontSize: 13.5 }}
            onClick={() => onNavigate({ page: 'library', vendor, tag })}
          >
            <ArrowLeft size={15} /> 返回全部 {ALL_ARTICLES.length} 篇文献精讲库
          </button>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              className="icon-btn"
              style={{
                borderColor: isDone ? 'var(--ok-border)' : undefined,
                background: isDone ? 'var(--ok-bg)' : undefined,
                color: isDone ? 'var(--ok-text)' : undefined,
              }}
              onClick={() => onToggleComplete(completionKey)}
            >
              {isDone ? <CheckCircle2 size={15} /> : <Circle size={15} />}
              {isDone ? '已精读打卡' : '标记为已精读'}
            </button>
          </div>
        </div>

        <article className="card prose" style={{ padding: '30px 34px' }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
            <span className={`badge ${articlePublisherBadge(selectedArticle.vendor)}`}>{publisher}</span>
            <span className="badge badge-neutral">{selectedArticle.date}</span>
            <span className="badge badge-neutral">{selectedArticle.difficulty}</span>
            <span className="badge badge-neutral">精读约 {selectedArticle.readMinutes} 分钟</span>
            {selectedArticle.mustRead && (
              <span className="badge badge-must">
                <Star size={11} /> 优先精读
              </span>
            )}
          </div>

          <h1 style={{ margin: '0 0 6px', fontSize: 28, lineHeight: 1.25 }}>
            {selectedArticle.titleZh}
          </h1>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 13.5,
              color: 'var(--text-muted)',
              marginBottom: 16,
            }}
          >
            原文标题：{selectedArticle.titleEn}
          </div>
          <ArticleLinks article={selectedArticle} showCompanion />
          {selectedArticle.sourceArchive?.note && (
            <p style={{ color: 'var(--text-secondary)', fontSize: 13.5 }}>
              {selectedArticle.sourceArchive.note}{' '}
              {selectedArticle.sourceArchive.licenseUrl && (
                <a href={selectedArticle.sourceArchive.licenseUrl} target="_blank" rel="noopener noreferrer">
                  原件许可
                </a>
              )}
            </p>
          )}
          <p style={{ color: 'var(--text-secondary)', fontSize: 13.5 }}>
            {translation ? '站内全文译文 · 非官方中文版' : '本站中文导读 · 非全文译文'}
          </p>

          <p style={{ fontSize: 15.5, color: 'var(--text)', lineHeight: 1.8 }}>
            {selectedArticle.oneLiner}
          </p>

          {/* Key Takeaways Box */}
          <div className="callout callout-insight" style={{ marginTop: 18 }}>
            <div className="callout-title" style={{ color: 'var(--accent)' }}>
              <Sparkles size={15} /> {translation ? '本站阅读提示（非译文）' : '核心要点速览'}
            </div>
            <ul style={{ margin: '6px 0 0', paddingLeft: 20 }}>
              {selectedArticle.keyTakeaways.map((kt, idx) => (
                <li key={idx} style={{ color: 'var(--text)', fontSize: 14, marginBottom: 6 }}>
                  <InlineText text={kt} />
                </li>
              ))}
            </ul>
          </div>

          {/* Architecture Diagram */}
          {selectedArticle.diagramId && (
            <DiagramRenderer
              id={selectedArticle.diagramId}
              title={`${publisher} 方案核心原理图解`}
              caption={selectedArticle.diagramCaption}
            />
          )}

          {translation && (
            <section className="callout callout-insight" aria-label="译文来源与许可">
              <h2>授权全文译文</h2>
              <p>{translation.credit}</p>
              <div className="article-links">
                <a href={translation.sourceUrl} target="_blank" rel="noopener noreferrer">查看译文所据原文版本</a>
                <a href={`${import.meta.env.BASE_URL}${translation.licenseFile}`} target="_blank" rel="noopener noreferrer">
                  {translation.licenseName} 许可全文
                </a>
              </div>
            </section>
          )}
          {/* Article text */}
          {selectedArticle.sections.map((sec) => (
            <section key={sec.heading}>
              <h3>{sec.heading}</h3>
              {sec.body.map((p, idx) => (
                <p key={idx}><InlineText text={p} /></p>
              ))}
              {sec.bullets && (
                <ul>
                  {sec.bullets.map((b, idx) => (
                    <li key={idx}><InlineText text={b} /></li>
                  ))}
                </ul>
              )}
              {sec.callout && (
                <div className={`callout callout-${sec.callout.type}`}>
                  <div className="callout-title">
                    {sec.callout.type === 'warning' ? (
                      <AlertTriangle size={15} />
                    ) : sec.callout.type === 'practice' ? (
                      <Wrench size={15} />
                    ) : (
                      <Lightbulb size={15} />
                    )}
                    {sec.callout.title}
                  </div>
                  <div style={{ fontSize: 13.8, color: 'var(--text)' }}>
                    <InlineText text={sec.callout.content} />
                  </div>
                </div>
              )}
            </section>
          ))}

          {/* Engineering Checklist */}
          <div className="callout callout-practice" style={{ marginTop: 24 }}>
            <div className="callout-title" style={{ color: 'var(--ok-text)' }}>
              <CheckCircle2 size={15} /> {translation ? '本站工程自查（非译文）' : '工程落地自查清单（Checklist）'}
            </div>
            <ul style={{ margin: '8px 0 0', paddingLeft: 20 }}>
              {selectedArticle.engineeringChecklist.map((item, idx) => (
                <li key={idx} style={{ color: 'var(--text)', fontSize: 14, marginBottom: 5 }}>
                  <InlineText text={item} />
                </li>
              ))}
            </ul>
          </div>

          {/* Related Fundamental Lessons */}
          {selectedArticle.relatedLessonIds.length > 0 && (
            <div style={{ marginTop: 26, paddingTop: 18, borderTop: '1px solid var(--border)' }}>
              <div style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 10, color: 'var(--text-secondary)' }}>
                关联的 Harness 101 基础课：
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {selectedArticle.relatedLessonIds.map((lid) => {
                  const lesson = FUNDAMENTAL_LESSONS.find((l) => l.id === lid);
                  if (!lesson) return null;
                  return (
                    <button
                      key={lid}
                      className="btn-secondary"
                      style={{ padding: '7px 13px', fontSize: 13 }}
                      onClick={() => onNavigate({ page: 'fundamentals', lessonId: lid })}
                    >
                      <BookOpen size={14} /> 第 {lesson.number} 课：{lesson.title}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </article>
      </div>
    );
  }

  return (
    <div>
      <div className="section-head" style={{ marginTop: 0 }}>
        <div>
          <h2>Agent Harness 一手文献与工程案例（共 {ALL_ARTICLES.length} 篇）</h2>
          <p>
            「站内全文译文」附原文版本及许可；「官方中文」链接到发布方中文版；「中文导读」是本站解读，不是全文译本。「站内授权原文」保留发布方的资料版本与许可。
          </p>
        </div>
      </div>

      {/* Filter Panel */}
      <div className="filter-panel">
        <div className="search-wrap">
          <Search
            size={15}
            style={{ position: 'absolute', left: 12, color: 'var(--text-muted)', pointerEvents: 'none' }}
          />
          <input
            className="search-input"
            style={{ width: '100%' }}
            aria-label="搜索文献库"
            placeholder="搜索标题、关键词（如 KV-Cache、Dreaming、App Server、MCP）..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button className="search-clear-btn" onClick={() => setQuery('')} aria-label="清除搜索词">
              <X size={14} />
            </button>
          )}
        </div>

        <div className="filter-row">
          <span className="filter-label">按来源筛选</span>
          <div className="filter-chips">
            {vendorOptions.map(([val, label]) => (
              <button
                key={val}
                className={`chip ${vendor === val ? 'active' : ''}`}
                aria-pressed={vendor === val}
                onClick={() => {
                  const nextVendor = val;
                  if (nextVendor !== 'all' && tag !== 'all') {
                    const hasMatch = ALL_ARTICLES.some((a) => a.vendor === nextVendor && a.tags.includes(tag));
                    if (!hasMatch) {
                      onNavigate({ page: 'library', vendor: nextVendor, tag: 'all' }, true);
                      return;
                    }
                  }
                  onNavigate({ page: 'library', vendor: nextVendor, tag }, true);
                }}
              >
                {label}
              </button>
            ))}
            <button
              className={`chip ${mustOnly ? 'active' : ''}`}
              aria-pressed={mustOnly}
              onClick={() => setMustOnly((v) => !v)}
            >
              ★ 仅看优先精读
            </button>
          </div>
        </div>

        <div className="filter-row">
          <span className="filter-label">按主题筛选</span>
          <div className="filter-chips">
            <button
              className={`chip ${tag === 'all' ? 'active' : ''}`}
              aria-pressed={tag === 'all'}
              onClick={() => onNavigate({ page: 'library', vendor, tag: 'all' }, true)}
            >
              全部主题
            </button>
            {(Object.keys(TOPIC_LABELS) as TopicTag[]).map((t) => {
              const count = ALL_ARTICLES.filter(
                (a) => (vendor === 'all' || a.vendor === vendor) && (!mustOnly || a.mustRead) && a.tags.includes(t)
              ).length;
              return (
                <button
                  key={t}
                  className={`chip ${tag === t ? 'active' : ''} ${count === 0 && tag !== t ? 'is-empty' : ''}`}
                  aria-pressed={tag === t}
                  onClick={() => onNavigate({ page: 'library', vendor, tag: t }, true)}
                >
                  {TOPIC_LABELS[t]} <span className="chip-count">{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="filter-summary">
          <div>
            当前显示 <strong>{filtered.length}</strong> / {ALL_ARTICLES.length} 篇文献与工程案例
          </div>
          {(vendor !== 'all' || tag !== 'all' || mustOnly || query.trim()) && (
            <button
              className="btn-secondary"
              style={{ padding: '4px 10px', fontSize: 12 }}
              onClick={() => {
                setQuery('');
                setMustOnly(false);
                onNavigate({ page: 'library', vendor: 'all', tag: 'all' }, true);
              }}
            >
              <RotateCcw size={12} /> 清空筛选
            </button>
          )}
        </div>
      </div>

      {/* Article Cards */}
      {filtered.length === 0 ? (
        <div className="card empty-state">
          <div>没有找到匹配的文献，试试清空筛选条件或更换搜索词。</div>
          <button
            className="btn-primary"
            onClick={() => {
              setQuery('');
              setMustOnly(false);
              onNavigate({ page: 'library', vendor: 'all', tag: 'all' }, true);
            }}
          >
            <RotateCcw size={14} /> 清空全部筛选
          </button>
        </div>
      ) : (
        <div className="grid-2">
          {filtered.map((article) => {
            const done = completedIds.has(`article:${article.id}`);
            return (
              <div
                key={article.id}
                className="card card-interactive"
                onClick={() => onNavigate({ page: 'library', articleId: article.id, vendor, tag })}
              >
                <div style={{ display: 'flex', gap: 7, alignItems: 'center', flexWrap: 'wrap', marginBottom: 8 }}>
                  <span className={`badge ${articlePublisherBadge(article.vendor)}`}>
                    {ARTICLE_PUBLISHER_NAMES[article.vendor]}
                  </span>
                  <span className="badge badge-neutral">{article.date}</span>
                  {article.mustRead && (
                    <span className="badge badge-must">
                      <Star size={11} /> 优先精读
                    </span>
                  )}
                  <span
                    style={{
                      marginLeft: 'auto',
                      fontSize: 12,
                      color: done ? 'var(--ok-text)' : 'var(--text-muted)',
                      fontWeight: done ? 700 : 400,
                    }}
                  >
                    {done ? '✓ 已精读' : `${article.difficulty} · ${article.readMinutes} 分钟`}
                  </span>
                </div>

                <h3 style={{ margin: '0 0 4px', fontSize: 17 }}>{article.titleZh}</h3>
                <div
                  style={{
                    fontSize: 12,
                    color: 'var(--text-muted)',
                    fontFamily: 'var(--font-mono)',
                    marginBottom: 8,
                  }}
                >
                  {article.titleEn}
                </div>
                <p style={{ margin: '0 0 12px', fontSize: 13.5, color: 'var(--text-secondary)' }}>
                  {article.oneLiner}
                </p>

                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {article.tags.map((t) => (
                    <span key={t} className="badge badge-neutral" style={{ fontSize: 11.5 }}>
                      {TOPIC_LABELS[t]}
                    </span>
                  ))}
                </div>
                <ArticleLinks
                  article={article}
                  onOpen={() => onNavigate({ page: 'library', articleId: article.id, vendor, tag })}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
