import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  ExternalLink,
  FileCode2,
  Flame,
  GitCommitHorizontal,
  Radio,
} from 'lucide-react';
import radarSnapshot from '../data/radarSnapshot.json';
import { ALL_TEARDOWNS } from '../data/teardowns';
import { SUBSYSTEM_LABELS } from '../data/teardowns/meta';
import type { PageRoute, TeardownSubsystem } from '../types';

interface Props {
  onNavigate: (route: PageRoute) => void;
}

const TRACK_LABELS: Record<string, string> = {
  all: '全部赛道',
  harness: '全栈 Harness',
  'memory-context': '记忆与上下文库',
  'self-evolution': '自进化与 Skill',
  'multi-agent': '多 Agent 协作',
  retrieval: '代码检索与 RAG',
};

const TASK_BOARD_URL =
  'https://github.com/StupidYang/AgentHarnessLib/blob/main/docs/TEARDOWN-TASK-BOARD.md';

export const RadarPage: React.FC<Props> = ({ onNavigate }) => {
  const [track, setTrack] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'HOT' | 'WATCH' | 'STALE'>('all');

  const teardownsByRepo = useMemo(() => {
    const map = new Map<string, typeof ALL_TEARDOWNS>();
    for (const t of ALL_TEARDOWNS) {
      const list = map.get(t.repo) ?? [];
      list.push(t);
      map.set(t.repo, list);
    }
    return map;
  }, []);

  const hotCount = radarSnapshot.repos.filter((r) => r.status === 'HOT').length;
  const watchCount = radarSnapshot.repos.filter((r) => r.status === 'WATCH').length;
  const staleCount = radarSnapshot.repos.filter((r) => r.status === 'STALE').length;

  const filtered = useMemo(() => {
    return radarSnapshot.repos.filter((r) => {
      if (track !== 'all' && r.track !== track) return false;
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      return true;
    });
  }, [track, statusFilter]);

  return (
    <div>
      <div className="section-head" style={{ marginTop: 0 }}>
        <div>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Radio size={20} color="var(--accent)" /> 前沿开源项目演进雷达（{radarSnapshot.repos.length} 个监控仓库）
          </h2>
          <p>
            基于 GitHub 实时提交记录验活（最新扫描：{radarSnapshot.generatedAt}）。只盯持续高速迭代的一线项目，超过{' '}
            <strong>{radarSnapshot.staleAfterDays} 天</strong>无实质提交自动标记淘汰。
          </p>
        </div>
        <a
          className="btn-primary"
          href={TASK_BOARD_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          认领多 AI 拆解任务 <ExternalLink size={14} />
        </a>
      </div>

      {/* Summary Stats */}
      <div className="stats-grid" style={{ marginTop: 0, marginBottom: 20 }}>
        <div className="stat-box">
          <div className="stat-num" style={{ color: 'var(--ok-text)' }}>{hotCount} 个</div>
          <div className="stat-label">🔥 高频活跃（≤{radarSnapshot.hotMaxDays} 天有提交）</div>
        </div>
        <div className="stat-box">
          <div className="stat-num" style={{ color: 'var(--warn-text)' }}>{watchCount} 个</div>
          <div className="stat-label">🟡 观察期（{radarSnapshot.hotMaxDays + 1}–{radarSnapshot.staleAfterDays} 天）</div>
        </div>
        <div className="stat-box">
          <div className="stat-num" style={{ color: 'var(--text-muted)' }}>{staleCount} 个</div>
          <div className="stat-label">🗑️ 待淘汰（&gt;{radarSnapshot.staleAfterDays} 天无提交）</div>
        </div>
        <div className="stat-box">
          <div className="stat-num" style={{ color: 'var(--accent)' }}>{ALL_TEARDOWNS.length} 篇</div>
          <div className="stat-label">已交付钉死 Commit 源码拆解</div>
        </div>
      </div>

      {/* Filters */}
      <div className="filter-bar" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {Object.entries(TRACK_LABELS).map(([key, label]) => (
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
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginLeft: 'auto' }}>
          {(
            [
              ['all', '全部状态'],
              ['HOT', `🔥 HOT (${hotCount})`],
              ['WATCH', `🟡 WATCH (${watchCount})`],
              ['STALE', `🗑️ STALE (${staleCount})`],
            ] as const
          ).map(([val, label]) => (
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

      {/* Repo Liveness Matrix */}
      <div className="table-wrap" style={{ marginBottom: 28 }}>
        <table>
          <thead>
            <tr>
              <th style={{ width: '24%' }}>项目仓库</th>
              <th style={{ width: '13%' }}>赛道 / 语言</th>
              <th style={{ width: '13%' }}>活跃状态</th>
              <th style={{ width: '26%' }}>最新提交 / 关注子系统</th>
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
                      {item.status} · {item.daysAgo ?? '?'}d
                    </span>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 4 }}>
                      {item.latestDate ?? '—'}
                    </div>
                  </td>
                  <td style={{ fontSize: 12.5 }}>
                    {item.latestUrl && item.latestSha ? (
                      <>
                        <a
                          href={item.latestUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}
                        >
                          <GitCommitHorizontal size={12} style={{ verticalAlign: 'middle' }} /> {item.latestSha}
                        </a>
                        <div style={{ color: 'var(--text-secondary)', marginTop: 3, lineHeight: 1.45 }}>
                          {item.latestTitle}
                        </div>
                      </>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td>
                    {matchedTeardowns.length > 0 ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                        {matchedTeardowns.map((td) => (
                          <button
                            key={td.id}
                            className="btn-secondary"
                            style={{ padding: '4px 9px', fontSize: 12, justifyContent: 'space-between' }}
                            onClick={() => onNavigate({ page: 'teardowns', teardownId: td.id })}
                          >
                            <span>
                              <FileCode2 size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                              {SUBSYSTEM_LABELS[td.subsystem]}
                            </span>
                            <ArrowRight size={12} />
                          </button>
                        ))}
                      </div>
                    ) : (
                      <a
                        href={TASK_BOARD_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ fontSize: 12.5, color: 'var(--text-muted)' }}
                      >
                        待认领（前往看板）→
                      </a>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Recent High-Signal Commits */}
      <div className="section-head">
        <div>
          <h2>近期高信号架构提交精选</h2>
          <p>自动过滤依赖升级与杂项提交，只保留涉及压缩、记忆、子代理、沙箱、协议与检索的实质性变更。</p>
        </div>
      </div>

      <div className="grid-2">
        {filtered
          .filter((r) => r.notable.length > 0)
          .slice(0, 8)
          .map((item) => (
            <div key={item.repo} className="card" style={{ padding: '16px 20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <strong style={{ fontFamily: 'var(--font-mono)', fontSize: 13.5 }}>{item.repo}</strong>
                <span className="badge badge-neutral">{TRACK_LABELS[item.track] ?? item.track}</span>
              </div>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: 'var(--text-secondary)' }}>
                {item.notable.map((c) => (
                  <li key={c.sha} style={{ marginBottom: 5 }}>
                    <a
                      href={c.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}
                    >
                      {c.sha}
                    </a>{' '}
                    <span style={{ color: 'var(--text-muted)', fontSize: 11.5 }}>({c.date})</span> {c.title}
                  </li>
                ))}
              </ul>
            </div>
          ))}
      </div>
    </div>
  );
};
