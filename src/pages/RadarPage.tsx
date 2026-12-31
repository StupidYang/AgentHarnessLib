import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  ExternalLink,
  FileCode2,
  Flame,
  GitCommitHorizontal,
  Radio,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { radarSnapshot, TRACK_LABELS } from '../data/radar';
import { ALL_TEARDOWNS } from '../data/teardowns';
import { SUBSYSTEM_LABELS } from '../data/teardowns/meta';
import type { PageRoute, TeardownSubsystem } from '../types';

interface Props {
  onNavigate: (route: PageRoute) => void;
}

const STATUS_LABELS: Record<string, string> = {
  HOT: '近期活跃', WATCH: '观察中', STALE: '长期无提交', UNKNOWN: '证据不足', ERROR: '读取失败',
};

const TASK_BOARD_URL =
  'https://github.com/StupidYang/AgentHarnessLib/blob/main/docs/TEARDOWN-TASK-BOARD.md';

export const RadarPage: React.FC<Props> = ({ onNavigate }) => {
  const [track, setTrack] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [testsOnly, setTestsOnly] = useState(false);

  const teardownsByRepo = useMemo(() => {
    return new Map(radarSnapshot.repos.map((r) => [
      r.repo, ALL_TEARDOWNS.filter((t) => t.repo === r.repo || r.aliases.includes(t.repo)),
    ]));
  }, []);

  const hotCount = radarSnapshot.repos.filter((r) => r.status === 'HOT').length;
  const watchCount = radarSnapshot.repos.filter((r) => r.status === 'WATCH').length;
  const staleCount = radarSnapshot.repos.filter((r) => r.status === 'STALE').length;

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return radarSnapshot.repos.filter((r) => {
      if (track !== 'all' && r.track !== track) return false;
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      return [r.repo, ...r.aliases, r.language, ...r.subsystems].join(' ').toLowerCase().includes(term);
    });
  }, [track, statusFilter, query]);

  const candidates = filtered.flatMap((r) => r.notable
    .filter((c) => !testsOnly || c.testPath)
    .map((c) => ({ ...c, repo: r.repo })))
    .sort((a, b) => b.date.localeCompare(a.date) || Number(!!b.testPath) - Number(!!a.testPath));
  const incomplete = radarSnapshot.repos.filter((r) => r.failed > 0 || !r.latest);

  return (
    <div>
      <div className="section-head" style={{ marginTop: 0 }}>
        <div>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Radio size={20} color="var(--accent)" /> 前沿开源项目演进雷达（{radarSnapshot.repos.length} 个监控仓库）
          </h2>
          <p>
            快照日期 {radarSnapshot.generatedAt} UTC。活跃度使用近期提交样本中核到的源码变更日期。
            仅当最新提交已超过 {radarSnapshot.staleAfterDays} 天才标记为 STALE。
          </p>
        </div>
        <a
          className="btn-primary"
          href={TASK_BOARD_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          查看任务看板 <ExternalLink size={14} />
        </a>
      </div>

      {incomplete.length > 0 && (
        <p role="status" className="callout callout-warning">
          本轮读取不完整，涉及 {incomplete.map((r) => r.repo).join('、')}。下方只列已核对的样本。
        </p>
      )}
      {/* Summary Stats */}
      <div className="stats-grid" style={{ marginTop: 0, marginBottom: 20 }}>
        <div className="stat-box">
          <div className="stat-num" style={{ color: 'var(--ok-text)' }}>{hotCount} 个</div>
          <div className="stat-label">近期有源码改动（≤{radarSnapshot.hotMaxDays} 天）</div>
        </div>
        <div className="stat-box">
          <div className="stat-num" style={{ color: 'var(--warn-text)' }}>{watchCount} 个</div>
          <div className="stat-label">观察期（{radarSnapshot.hotMaxDays + 1}–{radarSnapshot.staleAfterDays} 天）</div>
        </div>
        <div className="stat-box">
          <div className="stat-num" style={{ color: 'var(--text-muted)' }}>{staleCount} 个</div>
          <div className="stat-label">长期无提交（&gt;{radarSnapshot.staleAfterDays} 天无提交）</div>
        </div>
        <div className="stat-box">
          <div className="stat-num" style={{ color: 'var(--accent)' }}>{ALL_TEARDOWNS.length} 篇</div>
          <div className="stat-label">已收录源码拆解</div>
        </div>
      </div>

      {/* Filters */}
      <div className="filter-panel">
        <div className="search-wrap">
          <Search
            size={15}
            style={{ position: 'absolute', left: 12, color: 'var(--text-muted)', pointerEvents: 'none' }}
          />
          <input
            className="search-input"
            style={{ width: '100%' }}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索监控仓库、语言或子系统..."
            aria-label="搜索雷达仓库"
          />
          {query && (
            <button className="search-clear-btn" onClick={() => setQuery('')} aria-label="清除搜索词">
              <X size={14} />
            </button>
          )}
        </div>

        <div className="filter-row">
          <span className="filter-label">按赛道筛选</span>
          <div className="filter-chips">
            {Object.entries({ all: '全部赛道', ...TRACK_LABELS }).map(([key, label]) => (
              <button
                key={key}
                className={`chip ${track === key ? 'active' : ''}`}
                aria-pressed={track === key}
                onClick={() => setTrack(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-row">
          <span className="filter-label">按活跃状态筛选</span>
          <div className="filter-chips">
            {Object.entries({ all: '全部状态', ...STATUS_LABELS }).map(([val, label]) => (
              <button
                key={val}
                className={`chip ${statusFilter === val ? 'active' : ''}`}
                aria-pressed={statusFilter === val}
                onClick={() => setStatusFilter(val)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-summary">
          <div>
            匹配 <strong>{filtered.length}</strong> / {radarSnapshot.repos.length} 个仓库 · <strong>{candidates.length}</strong> 条候选提交
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            {(track !== 'all' || statusFilter !== 'all' || query.trim()) && (
              <button
                className="btn-secondary"
                style={{ padding: '4px 10px', fontSize: 12 }}
                onClick={() => {
                  setTrack('all');
                  setStatusFilter('all');
                  setQuery('');
                }}
              >
                <RotateCcw size={12} /> 清空筛选
              </button>
            )}
            <a
              href="#radar-changes"
              style={{ fontSize: 13, fontWeight: 600 }}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('radar-changes')?.scrollIntoView({ block: 'start' });
              }}
            >
              查看筛选结果中的候选提交 ↓
            </a>
          </div>
        </div>
      </div>
      {/* Repo Liveness Matrix */}
      <div className="table-wrap" style={{ marginBottom: 28 }}>
        <table>
          <thead>
            <tr>
              <th style={{ width: '24%' }}>项目仓库</th>
              <th style={{ width: '13%' }}>赛道 / 语言</th>
              <th style={{ width: '13%' }}>状态 / 最近代码</th>
              <th style={{ width: '26%' }}>最近提交</th>
              <th style={{ width: '24%' }}>站内拆解进度</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => {
              const matchedTeardowns = teardownsByRepo.get(item.repo) ?? [];
              const badgeStyle =
                item.status === 'HOT'
                  ? { background: 'var(--ok-bg)', color: 'var(--ok-text)', borderColor: 'var(--ok-border)' }
                  : item.status === 'WATCH'
                  ? { background: 'var(--warn-bg)', color: 'var(--warn-text)', borderColor: 'var(--warn-border)' }
                  : {};
              return (
                <tr key={item.repo}>
                  <td>
                    <a
                      href={`https://github.com/${item.repo}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 13 }}
                    >
                      {item.repo} <ExternalLink size={11} style={{ verticalAlign: 'middle' }} />
                    </a>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 5 }}>
                      {item.subsystems.map((sub) => (
                        <span key={sub} className="badge badge-neutral" style={{ fontSize: 10.5 }}>
                          {SUBSYSTEM_LABELS[sub as TeardownSubsystem] ?? sub}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td style={{ fontSize: 12.5 }}>
                    <div style={{ fontWeight: 600 }}>{TRACK_LABELS[item.track] ?? item.track}</div>
                    <div style={{ color: 'var(--text-muted)' }}>{item.language}</div>
                  </td>
                  <td>
                    <span className="badge" style={badgeStyle}>
                      {item.status === 'HOT' ? <Flame size={11} /> : <Activity size={11} />}
                      {item.status}{item.daysAgo !== null ? ' · ' + item.daysAgo + ' 天' : ''}
                    </span>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 4 }}>
                      {item.code ? (
                        <a href={item.code.url} title={item.code.path} target="_blank" rel="noopener noreferrer">
                          {item.code.date} · {item.code.sha}
                        </a>
                      ) : STATUS_LABELS[item.status]}
                      <div>已查 {item.inspected} 条差异{item.failed > 0 && ' · 失败 ' + item.failed}</div>
                    </div>
                  </td>
                  <td style={{ fontSize: 12.5 }}>
                    {item.latest ? (
                      <>
                        <a
                          href={item.latest.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}
                        >
                          <GitCommitHorizontal size={12} style={{ verticalAlign: 'middle' }} /> {item.latest.date} · {item.latest.sha}
                        </a>
                        <div style={{ color: 'var(--text-secondary)', marginTop: 3, lineHeight: 1.45 }}>
                          {item.latest.title}
                        </div>
                      </>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td>
                    {matchedTeardowns.length > 0 ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {matchedTeardowns.slice(0, 2).map((td) => (
                          <button
                            key={td.id}
                            className="btn-secondary"
                            style={{ padding: '5px 9px', fontSize: 12, textAlign: 'left', whiteSpace: 'normal', justifyContent: 'space-between', lineHeight: 1.4 }}
                            onClick={() => onNavigate({ page: 'teardowns', teardownId: td.id })}
                          >
                            <span>
                              <FileCode2 size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                              {td.title.length > 34 ? `${td.title.slice(0, 34)}…` : td.title}
                            </span>
                            <ArrowRight size={12} style={{ flexShrink: 0 }} />
                          </button>
                        ))}
                        {matchedTeardowns.length > 2 && (
                          <button
                            className="chip-toggle-btn"
                            style={{ alignSelf: 'flex-start' }}
                            onClick={() => onNavigate({ page: 'teardowns', filters: { repo: [matchedTeardowns[0].repo] } })}
                          >
                            查看全部 {matchedTeardowns.length} 篇拆解 →
                          </button>
                        )}
                      </div>
                    ) : (
                      <a
                        href={TASK_BOARD_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ fontSize: 12.5, color: 'var(--text-muted)' }}
                      >
                        查看选题进度 →
                      </a>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div id="radar-changes" className="section-head" style={{ scrollMarginTop: 90 }}>
        <div>
          <h2>候选提交 · {candidates.length} 条</h2>
          <p>沿用上方筛选。候选需命中关注路径，或标题与主题相关且含源码变更。同改测试文件不代表测试通过。</p>
        </div>
        <button className={`chip ${testsOnly ? 'active' : ''}`} aria-pressed={testsOnly} onClick={() => setTestsOnly(!testsOnly)}>
          只看同改测试的提交
        </button>
      </div>
      {!candidates.length && <p>当前筛选下没有可核对的候选提交。</p>}
      <div className="grid-2">
        {candidates.map((c) => (
          <article key={c.url} className="card radar-change">
            <div className="radar-meta">
              <strong>{c.repo}</strong>
              <span>{c.date} · {c.sha}</span>
            </div>
            <h3><a href={c.url} target="_blank" rel="noopener noreferrer">{c.title} ↗</a></h3>
            <div>{c.match === 'path' ? '关注路径' : '标题匹配'} · <code>{c.path}</code></div>
            {c.testPath && <div>同改测试 · <code>{c.testPath}</code></div>}
          </article>
        ))}
      </div>
    </div>
  );
};
