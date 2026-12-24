import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Circle,
  Code2,
  ExternalLink,
  FileCode2,
  GitCommitHorizontal,
  GitCompare,
  History,
  Lightbulb,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { CodeBlock, InlineText } from '../components/RichText';
import { getArticleById } from '../data/articles';
import { FUNDAMENTAL_LESSONS } from '../data/fundamentals';
import { ALL_TEARDOWNS, getTeardownById } from '../data/teardowns';
import { SUBSYSTEM_BADGE_CLASS, SUBSYSTEM_LABELS } from '../data/teardowns/meta';
import type { PageRoute, SourceTeardown, TeardownSubsystem } from '../types';

function sourceUrl(article: SourceTeardown, file: SourceTeardown['sourceFiles'][number]) {
  const ref = file.commitSha ?? article.commitSha;
  const anchor = file.lines ? `#L${file.lines[0]}-L${file.lines[1]}` : '';
  return `${article.repoUrl}/blob/${ref}/${file.path.split('/').map(encodeURIComponent).join('/')}${anchor}`;
}

interface Props {
  teardownId?: string;
  subsystem?: TeardownSubsystem | 'all';
  repo?: string | 'all';
  onNavigate: (route: PageRoute, filterOnly?: boolean) => void;
  completedIds: Set<string>;
  onToggleComplete: (key: string) => void;
}

/** Split text on a delimiter only at top level (outside backticks and parentheses). */
function splitTopLevel(text: string, delimiter: string): string[] {
  const parts: string[] = [];
  let buf = '';
  let inCode = false;
  let parenDepth = 0;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '`') {
      inCode = !inCode;
      buf += ch;
    } else if (!inCode && (ch === '(' || ch === '（')) {
      parenDepth++;
      buf += ch;
    } else if (!inCode && (ch === ')' || ch === '）') && parenDepth > 0) {
      parenDepth--;
      buf += ch;
    } else if (!inCode && parenDepth === 0 && ch === delimiter) {
      parts.push(buf);
      buf = '';
    } else {
      buf += ch;
    }
  }
  if (buf) parts.push(buf);
  return parts;
}

/** Strip leading Chinese enumeration markers like "第一，" or "一是" when rendering numbered items. */
function cleanEnumPrefix(item: string): string {
  return item
    .trim()
    .replace(/^第[一二三四五六七八九十]+[，、：:]\s*/, '')
    .replace(/^[一二三四五]是[，、：:]?\s*/, '')
    .replace(/[；;]+$/, '')
    .trim();
}

const StoryCardBody: React.FC<{ text: string; preferList?: boolean }> = ({ text, preferList = false }) => {
  const trimmed = text.trim();

  // Case 1: "Intro：point1；point2；..."
  const colonIdx = trimmed.indexOf('：');
  if (colonIdx > 0 && colonIdx < trimmed.length - 8) {
    const intro = trimmed.slice(0, colonIdx + 1).trim();
    const rest = trimmed.slice(colonIdx + 1).trim();
    const rawPoints = splitTopLevel(rest, '；').map((s) => s.trim()).filter(Boolean);
    if (rawPoints.length >= 2) {
      return (
        <div className="story-body-stack">
          <p className="story-intro">
            <InlineText text={intro} />
          </p>
          <ol className="story-point-list">
            {rawPoints.map((pt, idx) => (
              <li key={idx} className="story-point-item">
                <span className="story-point-num">{idx + 1}</span>
                <span>
                  <InlineText text={cleanEnumPrefix(pt)} />
                </span>
              </li>
            ))}
          </ol>
        </div>
      );
    }
  }

  // Case 2: Multiple top-level semicolon clauses ("A；B；C") when preferList is true
  if (preferList) {
    const semiParts = splitTopLevel(trimmed, '；').map((s) => s.trim()).filter(Boolean);
    if (semiParts.length >= 2 && semiParts.every((p) => p.length >= 8)) {
      return (
        <ol className="story-point-list">
          {semiParts.map((pt, idx) => (
            <li key={idx} className="story-point-item">
              <span className="story-point-num">{idx + 1}</span>
              <span>
                <InlineText text={cleanEnumPrefix(pt)} />
              </span>
            </li>
          ))}
        </ol>
      );
    }
  }

  // Case 3: Split multi-sentence prose into clean short paragraphs on top-level "。"
  const sentences = splitTopLevel(trimmed, '。').map((s) => s.trim()).filter(Boolean);
  if (sentences.length >= 2) {
    return (
      <div className="story-body-stack">
        {sentences.map((s, idx) => (
          <p key={idx}>
            <InlineText text={/[。！？?]$/.test(s) ? s : `${s}。`} />
          </p>
        ))}
      </div>
    );
  }

  return (
    <p>
      <InlineText text={trimmed} />
    </p>
  );
};

export const TeardownsPage: React.FC<Props> = ({
  teardownId,
  subsystem = 'all',
  repo = 'all',
  onNavigate,
  completedIds,
  onToggleComplete,
}) => {
  const [query, setQuery] = useState('');
  const [repoQuery, setRepoQuery] = useState('');
  const [sortBy, setSortBy] = useState<'latest' | 'refs'>('latest');
  const filterKey = `${repo}|${subsystem}|${query}|${sortBy}`;
  const [pagination, setPagination] = useState<{ key: string; count: number }>({ key: filterKey, count: 24 });
  const visibleCount = pagination.key === filterKey ? pagination.count : 24;

  const repos = useMemo(() => {
    const counts = new Map<string, number>();
    for (const t of ALL_TEARDOWNS) {
      counts.set(t.repo, (counts.get(t.repo) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, []);

  const visibleRepos = useMemo(() => {
    const q = repoQuery.trim().toLowerCase();
    if (!q) return repos;
    return repos.filter(([name]) => name.toLowerCase().includes(q));
  }, [repos, repoQuery]);

  const selected = teardownId ? getTeardownById(teardownId) : undefined;

  const queryMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_TEARDOWNS;
    return ALL_TEARDOWNS.filter((t) => {
      const hay = `${t.repo} ${t.language} ${SUBSYSTEM_LABELS[t.subsystem]} ${t.title} ${t.subtitle} ${t.oneLiner} ${t.sourceFiles.map((f) => `${f.path} ${f.symbol ?? ''}`).join(' ')} ${t.keyFindings.join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [query]);

  const subsystemCounts = useMemo(() => {
    const counts = new Map<TeardownSubsystem, number>();
    for (const t of queryMatches) {
      if (repo !== 'all' && t.repo !== repo) continue;
      counts.set(t.subsystem, (counts.get(t.subsystem) ?? 0) + 1);
    }
    return counts;
  }, [queryMatches, repo]);

  const totalForCurrentRepo = useMemo(() => {
    let total = 0;
    for (const c of subsystemCounts.values()) total += c;
    return total;
  }, [subsystemCounts]);

  const filtered = useMemo(() => {
    const list = queryMatches.filter((t) => {
      if (subsystem !== 'all' && t.subsystem !== subsystem) return false;
      if (repo !== 'all' && t.repo !== repo) return false;
      return true;
    });
    if (sortBy === 'refs') {
      return [...list].sort((a, b) => b.sourceFiles.length - a.sourceFiles.length || b.sortOrder - a.sortOrder);
    }
    return list;
  }, [queryMatches, subsystem, repo, sortBy]);

  const hasActiveFilters = repo !== 'all' || subsystem !== 'all' || query.trim().length > 0;

  const handleSelectRepo = (nextRepo: string | 'all') => {
    if (nextRepo !== 'all' && subsystem !== 'all') {
      const hasMatch = queryMatches.some((t) => t.repo === nextRepo && t.subsystem === subsystem);
      if (!hasMatch) {
        onNavigate({ page: 'teardowns', subsystem: 'all', repo: nextRepo }, true);
        return;
      }
    }
    onNavigate({ page: 'teardowns', subsystem, repo: nextRepo }, true);
  };

  const handleResetFilters = () => {
    setQuery('');
    onNavigate({ page: 'teardowns', subsystem: 'all', repo: 'all' }, true);
  };

  if (selected) {
    const completionKey = `teardown:${selected.id}`;
    const isDone = completedIds.has(completionKey);
    const shortSha = selected.commitSha.slice(0, 7);
    const multipleRevisions = selected.sourceFiles.some((f) => f.commitSha && f.commitSha !== selected.commitSha);
    const verification = selected.verification;
    const commitUrl = `${selected.repoUrl.replace(/\/$/, '')}/tree/${selected.commitSha}`;

    return (
      <div className="teardown-shell">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
          <button
            className="btn-secondary"
            style={{ padding: '7px 13px', fontSize: 13.5 }}
            onClick={() => onNavigate({ page: 'teardowns', subsystem, repo })}
          >
            <ArrowLeft size={15} /> 返回全部 {ALL_TEARDOWNS.length} 篇源码拆解
          </button>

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
            {isDone ? '已研读打卡' : '标记为已研读'}
          </button>
        </div>

        <article className="card prose teardown-article">
          <header className="teardown-header">
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 14 }}>
              <span className={`badge ${SUBSYSTEM_BADGE_CLASS[selected.subsystem]}`}>
                {SUBSYSTEM_LABELS[selected.subsystem]}
              </span>
              <span className="badge badge-neutral" style={{ fontFamily: 'var(--font-mono)' }}>
                {selected.repo}
              </span>
              <span className="badge badge-neutral">{selected.language}</span>
              <span className="badge badge-neutral">{selected.difficulty} · 约 {selected.readMinutes} 分钟</span>
              <span className="badge badge-neutral">核对：{selected.analyzedDate}</span>
            </div>

            <h1 className="teardown-title"><InlineText text={selected.title} /></h1>
            <p className="teardown-subtitle"><InlineText text={selected.subtitle} /></p>

            <div className="article-links" style={{ marginTop: 0 }}>
              <a
                className="btn-secondary article-link"
                href={selected.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Code2 size={14} /> GitHub 仓库 <ExternalLink size={13} />
              </a>
              <a
                className="btn-secondary article-link"
                href={commitUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                <GitCommitHorizontal size={14} /> {multipleRevisions ? '基准版本' : '源码版本'} {shortSha} <ExternalLink size={13} />
              </a>
            </div>
          </header>

          <blockquote className="teardown-lead">
            <InlineText text={selected.oneLiner} />
          </blockquote>

          {/* 5-Step Story Guide: Scenario -> Problem -> Options -> Why This -> Solution */}
          {selected.storyGuide ? (
            <div className="story-flow">
              <div className="story-pair">
                <div className="story-card story-card-scenario">
                  <div className="story-step-tag">
                    <span className="story-step-num">01</span> 场景 · 先建立概念
                  </div>
                  <StoryCardBody text={selected.storyGuide.scenario} />
                </div>

                <div className="story-card story-card-problem">
                  <div className="story-step-tag">
                    <span className="story-step-num">02</span> 问题 · 不处理会怎样
                  </div>
                  <StoryCardBody text={selected.storyGuide.problem} preferList />
                </div>
              </div>

              <div className="story-card">
                <div className="story-step-tag">
                  <span className="story-step-num">03</span> 有哪几种方案 · 常见路线对比
                </div>
                <div className="option-grid">
                  {selected.storyGuide.options.map((opt) => (
                    <div key={opt.name} className={`option-card${opt.chosen ? ' is-chosen' : ''}`}>
                      <div className="option-card-head">
                        <span className="option-name">{opt.name}</span>
                        {opt.chosen && <span className="option-chosen-pill">✓ 本项目采用</span>}
                      </div>
                      <div className="option-row">
                        <strong>做法：</strong>
                        <InlineText text={opt.how} />
                      </div>
                      <div className="option-row">
                        <strong>优点：</strong>
                        <InlineText text={opt.pros} />
                      </div>
                      <div className="option-row">
                        <strong>短板：</strong>
                        <InlineText text={opt.cons} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="story-card story-card-why">
                <div className="story-step-tag">
                  <span className="story-step-num">04</span> 为什么选这个方案 · 核心取舍
                </div>
                <StoryCardBody text={selected.storyGuide.whyThis} />
              </div>

              <div className="story-card">
                <div className="story-step-tag">
                  <span className="story-step-num">05</span> 具体怎么解决 · 落地步骤
                </div>
                <ol className="solution-timeline">
                  {selected.storyGuide.solutionSteps.map((step, idx) => (
                    <li key={idx} className="solution-step">
                      <span className="solution-step-index">{idx + 1}</span>
                      <span>
                        <InlineText text={step} />
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          ) : (
            <div className="callout callout-insight" style={{ marginTop: 18 }}>
              <div className="callout-title" style={{ color: 'var(--accent)' }}>
                <Sparkles size={15} /> 关键发现
              </div>
              <ul style={{ margin: '6px 0 0', paddingLeft: 20 }}>
                {selected.keyFindings.map((item, idx) => (
                  <li key={idx} style={{ color: 'var(--text)', fontSize: 14, marginBottom: 8, lineHeight: 1.7 }}>
                    <InlineText text={item} />
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Optional Self-Contained Theme-Aware SVG Diagram (Mental Model First) */}
          {selected.diagramSvg && (
            <figure className="diagram-frame" style={{ marginTop: 26 }}>
              <div className="diagram-header">
                <span>{selected.diagramTitle || `${selected.repo} · 架构与流程拆解图`}</span>
                <span style={{ fontSize: 11, opacity: 0.8 }}>SVG 原创拆解图</span>
              </div>
              <div
                className="diagram-body"
                dangerouslySetInnerHTML={{ __html: selected.diagramSvg }}
              />
              {selected.diagramCaption && (
                <figcaption className="diagram-caption">{selected.diagramCaption}</figcaption>
              )}
            </figure>
          )}

          {/* Deep-Dive Sections */}
          {selected.sections.map((sec) => (
            <section key={sec.heading} className="teardown-section">
              <h3>{sec.heading}</h3>
              {sec.body.map((p, idx) => (
                <p key={idx}>
                  <InlineText text={p} />
                </p>
              ))}
              {sec.bullets && (
                <ul>
                  {sec.bullets.map((b, idx) => (
                    <li key={idx}>
                      <InlineText text={b} />
                    </li>
                  ))}
                </ul>
              )}
              {sec.evidence && (
                <div className="evidence-links">
                  {sec.evidence.map((id) => {
                    const file = selected.sourceFiles.find((f) => f.id === id);
                    if (!file) return null;
                    return (
                      <a key={id} href={sourceUrl(selected, file)} target="_blank" rel="noopener noreferrer"
                        title={file.role}>
                        <GitCommitHorizontal size={14} />
                        <span>{file.symbol ?? file.path} · {(file.commitSha ?? selected.commitSha).slice(0, 8)}
                          {file.lines && ' L' + file.lines.join('–')}</span>
                        <ExternalLink size={11} />
                      </a>
                    );
                  })}
                </div>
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
                  <div style={{ fontSize: 14, color: 'var(--text)', lineHeight: 1.75 }}>
                    <InlineText text={sec.callout.content} />
                  </div>
                </div>
              )}
            </section>
          ))}

          {verification && (
            <section className="teardown-section">
              <h3>复核这个例子</h3>
              <dl className="verification-list">
                {[
                  ['输入', verification.input],
                  ['判定条件', verification.assertion],
                  ['核验记录', verification.result],
                  ['适用边界', verification.limit],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd><InlineText text={value} /></dd>
                  </div>
                ))}
              </dl>
              {verification.command && (
                <CodeBlock block={{ title: '在对应上游版本运行', lang: 'shell', code: verification.command }} />
              )}
            </section>
          )}

          {/* Engineering Checklist (Takeaways right after main narrative) */}
          <div className="callout callout-practice" style={{ marginTop: 24 }}>
            <div className="callout-title" style={{ color: 'var(--ok-text)' }}>
              <CheckCircle2 size={15} /> 工程自查
            </div>
            <ul style={{ margin: '8px 0 0', paddingLeft: 20 }}>
              {selected.engineeringChecklist.map((item, idx) => (
                <li key={idx} style={{ color: 'var(--text)', fontSize: 14, marginBottom: 6, lineHeight: 1.7 }}>
                  <InlineText text={item} />
                </li>
              ))}
            </ul>
          </div>

          {/* Cross-Repo Comparison */}
          {selected.crossRepoCompare && selected.crossRepoCompare.length > 0 && (
            <section style={{ marginTop: 24 }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <GitCompare size={17} color="var(--accent)" /> 跟其他方案比，各有什么取舍？
              </h3>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th style={{ width: '22%' }}>项目仓库</th>
                      <th style={{ width: '40%' }}>核心做法</th>
                      <th style={{ width: '38%' }}>优缺点与适用场景</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selected.crossRepoCompare.map((row) => (
                      <tr key={row.repo}>
                        <td style={{ fontWeight: 700, fontFamily: 'var(--font-mono)', fontSize: 12.5 }}>{row.repo}</td>
                        <td><InlineText text={row.approach} /></td>
                        <td><InlineText text={row.tradeoff} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Collapsible Source Evidence & Technical Appendix */}
          <section
            style={{
              marginTop: 28,
              paddingTop: 18,
              borderTop: '1px dashed var(--border-strong)',
            }}
          >
            <div
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: 'var(--text-muted)',
                marginBottom: 12,
                letterSpacing: '0.02em',
              }}
            >
              源码、测试与版本演进
            </div>

            {/* Source File Map Drawer */}
            <details
              style={{
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border)',
                borderRadius: 10,
                padding: '10px 14px',
                marginBottom: 10,
              }}
            >
              <summary
                style={{
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: 14,
                  color: 'var(--text)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <FileCode2 size={16} color="var(--accent)" />
                源码地图（{selected.sourceFiles.length} 条引用 · {multipleRevisions ? '各行分别标注版本' : shortSha}）
              </summary>
              <div className="table-wrap" style={{ marginTop: 12 }}>
                <table>
                  <thead>
                    <tr>
                      <th style={{ width: '40%' }}>源码路径</th>
                      <th style={{ width: '24%' }}>关键符号 / 模块</th>
                      <th style={{ width: '36%' }}>职责说明</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selected.sourceFiles.map((f) => {
                      const fileUrl = sourceUrl(selected, f);
                      return (
                        <tr key={f.id ?? fileUrl + (f.symbol ?? '')}>
                          <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5 }}>
                            <a href={fileUrl} target="_blank" rel="noopener noreferrer">
                              {f.path} <ExternalLink size={11} style={{ verticalAlign: 'middle' }} />
                              <small style={{ display: 'block' }}>
                                {(f.commitSha ?? selected.commitSha).slice(0, 8)}
                                {f.lines && ' · L' + f.lines.join('–')}
                              </small>
                            </a>
                          </td>
                          <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5, color: 'var(--text)' }}>
                            {f.symbol || '—'}
                          </td>
                          <td>
                            <InlineText text={f.role} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </details>

            {/* Engineering Invariants Drawer */}
            <details
              style={{
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border)',
                borderRadius: 10,
                padding: '10px 14px',
                marginBottom: 10,
              }}
            >
              <summary
                style={{
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: 14,
                  color: 'var(--text)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <ShieldCheck size={16} color="var(--warn-text)" />
                硬性边界与不变量清单（{selected.invariants.length} 条）
              </summary>
              <ul style={{ margin: '10px 0 4px', paddingLeft: 20 }}>
                {selected.invariants.map((inv, idx) => (
                  <li key={idx} style={{ color: 'var(--text)', fontSize: 13.8, marginBottom: 6, lineHeight: 1.7 }}>
                    <InlineText text={inv} />
                  </li>
                ))}
              </ul>
            </details>

            {/* Optional Code Excerpts Drawer */}
            {selected.codeExcerpts && selected.codeExcerpts.length > 0 && (
              <details
                style={{
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: '10px 14px',
                  marginBottom: 10,
                }}
              >
                <summary
                  style={{
                    cursor: 'pointer',
                    fontWeight: 700,
                    fontSize: 14,
                    color: 'var(--text)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <FileCode2 size={16} color="var(--accent)" />
                  关键代码与示例（{selected.codeExcerpts.length} 段）
                </summary>
                <div style={{ marginTop: 12 }}>
                  {selected.codeExcerpts.map((block, idx) => (
                    <CodeBlock key={idx} block={block} />
                  ))}
                </div>
              </details>
            )}

            {/* Evolution Log Drawer */}
            {selected.evolutionLog && selected.evolutionLog.length > 0 && (
              <details
                style={{
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: '10px 14px',
                }}
              >
                <summary
                  style={{
                    cursor: 'pointer',
                    fontWeight: 700,
                    fontSize: 14,
                    color: 'var(--text)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <History size={16} color="var(--accent)" />
                  上游演进记录（Evolution Log · {selected.evolutionLog.length} 条）
                </summary>
                <ul style={{ margin: '10px 0 4px', paddingLeft: 20 }}>
                  {selected.evolutionLog.map((ev, idx) => (
                    <li key={idx} style={{ fontSize: 13.8, marginBottom: 8, lineHeight: 1.7 }}>
                      <strong>{ev.date}</strong> ·{' '}
                      {ev.url ? (
                        <a href={ev.url} target="_blank" rel="noopener noreferrer" style={{ fontFamily: 'var(--font-mono)' }}>
                          {ev.ref}
                        </a>
                      ) : (
                        <code>{ev.ref}</code>
                      )}
                      ：<InlineText text={ev.change} />
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </section>

          {/* Related Lessons & Articles */}
          {((selected.relatedLessonIds && selected.relatedLessonIds.length > 0) ||
            (selected.relatedArticleIds && selected.relatedArticleIds.length > 0)) && (
            <div style={{ marginTop: 26, paddingTop: 18, borderTop: '1px solid var(--border)' }}>
              <div style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 10, color: 'var(--text-secondary)' }}>
                关联原理底座与延伸资料：
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {selected.relatedLessonIds?.map((lid) => {
                  const lesson = FUNDAMENTAL_LESSONS.find((l) => l.id === lid);
                  if (!lesson) return null;
                  return (
                    <button
                      key={lid}
                      className="btn-secondary"
                      style={{ padding: '7px 13px', fontSize: 13 }}
                      onClick={() => onNavigate({ page: 'fundamentals', lessonId: lid })}
                    >
                      <BookOpen size={14} /> Step {lesson.number}：{lesson.title}
                    </button>
                  );
                })}
                {selected.relatedArticleIds?.map((aid) => {
                  const art = getArticleById(aid);
                  if (!art) return null;
                  return (
                    <button
                      key={aid}
                      className="btn-secondary"
                      style={{ padding: '7px 13px', fontSize: 13 }}
                      onClick={() => onNavigate({ page: 'library', articleId: aid })}
                    >
                      {art.titleZh}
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
          <h2>一线开源项目源码拆解（共 {ALL_TEARDOWNS.length} 篇）</h2>
          {teardownId && !selected && (
            <p role="status">这篇文章已撤下或链接有误。你可以在下方按仓库或主题查找其他拆解。</p>
          )}
          <p>
            按问题、仓库或子系统筛选。通过固定版本的文件和测试核对实现，演进记录保留不同时间的行为差异。
          </p>
        </div>
      </div>

      <div className="teardowns-layout">
        {/* Left Sticky Repo Sidebar */}
        <aside className="repo-sidebar" aria-label="按仓库筛选">
          <div className="repo-sidebar-head">
            <span>仓库目录</span>
            <span style={{ fontFamily: 'var(--font-mono)' }}>{repos.length}</span>
          </div>
          <input
            className="repo-sidebar-search"
            aria-label="过滤仓库列表"
            placeholder="过滤仓库名..."
            value={repoQuery}
            onChange={(e) => setRepoQuery(e.target.value)}
          />
          <div className="repo-nav-list">
            <button
              className={`repo-nav-item is-all ${repo === 'all' ? 'active' : ''}`}
              aria-pressed={repo === 'all'}
              onClick={() => handleSelectRepo('all')}
            >
              <span className="repo-nav-name">全部仓库</span>
              <span className="repo-nav-count">{ALL_TEARDOWNS.length}</span>
            </button>
            {visibleRepos.map(([repoName, count]) => (
              <button
                key={repoName}
                className={`repo-nav-item ${repo === repoName ? 'active' : ''}`}
                aria-pressed={repo === repoName}
                title={repoName}
                onClick={() => handleSelectRepo(repoName)}
              >
                <span className="repo-nav-name">{repoName}</span>
                <span className="repo-nav-count">{count}</span>
              </button>
            ))}
          </div>
        </aside>

        {/* Right Main Explorer */}
        <div className="teardowns-main">
          <div className="filter-panel" style={{ padding: '14px 16px', gap: 12 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <div className="search-wrap">
                <Search
                  size={15}
                  style={{
                    position: 'absolute',
                    left: 12,
                    color: 'var(--text-muted)',
                    pointerEvents: 'none',
                  }}
                />
                <input
                  className="search-input"
                  style={{ width: '100%' }}
                  aria-label="搜索源码拆解"
                  placeholder="搜索机制、文件名或符号（如 compact.rs、handoff、sqlite）..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                {query && (
                  <button
                    className="search-clear-btn"
                    onClick={() => setQuery('')}
                    aria-label="清除搜索词"
                    title="清除搜索词"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0 }}>
                <button
                  className={`chip ${sortBy === 'latest' ? 'active' : ''}`}
                  onClick={() => setSortBy('latest')}
                >
                  最新优先
                </button>
                <button
                  className={`chip ${sortBy === 'refs' ? 'active' : ''}`}
                  onClick={() => setSortBy('refs')}
                >
                  引用最多
                </button>
              </div>
            </div>

            <div className="filter-chips">
              <button
                className={`chip ${subsystem === 'all' ? 'active' : ''}`}
                aria-pressed={subsystem === 'all'}
                onClick={() => onNavigate({ page: 'teardowns', subsystem: 'all', repo }, true)}
              >
                全部子系统 <span className="chip-count">{totalForCurrentRepo}</span>
              </button>
              {(Object.keys(SUBSYSTEM_LABELS) as TeardownSubsystem[]).map((sub) => {
                const count = subsystemCounts.get(sub) ?? 0;
                return (
                  <button
                    key={sub}
                    className={`chip ${subsystem === sub ? 'active' : ''} ${count === 0 && subsystem !== sub ? 'is-empty' : ''}`}
                    aria-pressed={subsystem === sub}
                    onClick={() => onNavigate({ page: 'teardowns', subsystem: sub, repo }, true)}
                  >
                    {SUBSYSTEM_LABELS[sub]} <span className="chip-count">{count}</span>
                  </button>
                );
              })}
            </div>

            <div className="filter-summary" style={{ paddingTop: 10 }}>
              <div>
                显示 <strong>{filtered.length}</strong> / {ALL_TEARDOWNS.length} 篇
                {repo !== 'all' && <> · <code>{repo}</code></>}
                {subsystem !== 'all' && <> · <strong>{SUBSYSTEM_LABELS[subsystem]}</strong></>}
              </div>
              {hasActiveFilters && (
                <button
                  className="btn-secondary"
                  style={{ padding: '4px 10px', fontSize: 12 }}
                  onClick={handleResetFilters}
                >
                  <RotateCcw size={12} /> 清空筛选
                </button>
              )}
            </div>
          </div>

          {/* Teardown Cards */}
          {filtered.length === 0 ? (
            <div className="card empty-state">
              <div>
                当前筛选下暂无源码拆解
                {repo !== 'all' && subsystem !== 'all' && (
                  <>（<code>{repo}</code> 暂无「{SUBSYSTEM_LABELS[subsystem]}」类拆解）</>
                )}
                。
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
                {hasActiveFilters && (
                  <button className="btn-primary" onClick={handleResetFilters}>
                    <RotateCcw size={14} /> 清空全部筛选
                  </button>
                )}
                {repo !== 'all' && subsystem !== 'all' && (
                  <button
                    className="btn-secondary"
                    onClick={() => onNavigate({ page: 'teardowns', subsystem: 'all', repo }, true)}
                  >
                    查看 {repo} 全部子系统 ({totalForCurrentRepo})
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="grid-2">
                {filtered.slice(0, visibleCount).map((item) => {
                  const done = completedIds.has(`teardown:${item.id}`);
                  return (
                    <div
                      key={item.id}
                      className="card card-interactive teardown-card"
                      onClick={() => onNavigate({ page: 'teardowns', teardownId: item.id, subsystem, repo })}
                    >
                      <div className="card-meta-row">
                        <span className={`badge ${SUBSYSTEM_BADGE_CLASS[item.subsystem]}`}>
                          {SUBSYSTEM_LABELS[item.subsystem]}
                        </span>
                        <span className="card-meta-mono">
                          {item.repo} · @{item.commitSha.slice(0, 7)}
                        </span>
                        <span
                          style={{
                            marginLeft: 'auto',
                            fontSize: 12,
                            color: done ? 'var(--ok-text)' : 'var(--text-muted)',
                            fontWeight: done ? 600 : 400,
                          }}
                        >
                          {done ? '✓ 已研读' : `${item.language} · ${item.readMinutes} min`}
                        </span>
                      </div>

                      <h3 className="teardown-card-title"><InlineText text={item.title} /></h3>
                      <p className="teardown-card-desc">
                        <InlineText text={item.oneLiner} />
                      </p>

                      <div className="teardown-card-footer">
                        <span>{item.sourceFiles.length} 条源码引用</span>
                        {item.evolutionLog && item.evolutionLog.length > 1 && (
                          <span>· {item.evolutionLog.length} 次演进</span>
                        )}
                        {item.crossRepoCompare && item.crossRepoCompare.length > 0 && (
                          <span>· {item.crossRepoCompare.length} 仓对比</span>
                        )}
                        <span style={{ marginLeft: 'auto', color: 'var(--accent)', fontWeight: 600 }}>阅读拆解 →</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {visibleCount < filtered.length && (
                <div className="load-more-bar">
                  <button
                    className="btn-primary"
                    onClick={() => setPagination({ key: filterKey, count: visibleCount + 24 })}
                  >
                    加载更多（剩余 {filtered.length - visibleCount} 篇）
                  </button>
                  <button
                    className="btn-secondary"
                    onClick={() => setPagination({ key: filterKey, count: filtered.length })}
                  >
                    展开全部 {filtered.length} 篇
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
