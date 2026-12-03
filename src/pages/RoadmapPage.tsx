import { lessonCompletionKey } from '../data/progress';
import React from 'react';
import { ArrowRight, CheckCircle2, Circle, Flag, Target } from 'lucide-react';
import { KnowledgeGraph } from '../components/KnowledgeGraph';
import { FUNDAMENTAL_LESSONS } from '../data/fundamentals';
import { ROADMAP_STAGES } from '../data/roadmap';
import type { GraphNode, PageRoute } from '../types';

const lessonById = new Map(FUNDAMENTAL_LESSONS.map((lesson) => [lesson.id, lesson]));
const itemKey = (type: 'lesson' | 'article', id: string) =>
  type === 'lesson' ? lessonCompletionKey(id) : `article:${id}`;

interface Props {
  onNavigate: (route: PageRoute) => void;
  completedIds: Set<string>;
  onToggleComplete: (key: string) => void;
}

export const RoadmapPage: React.FC<Props> = ({
  onNavigate,
  completedIds,
  onToggleComplete,
}) => {
  const handleNodeSelect = (node: GraphNode) => {
    if (node.linkType === 'lesson') {
      onNavigate({ page: 'fundamentals', lessonId: node.targetId });
    } else {
      onNavigate({ page: 'library', articleId: node.targetId });
    }
  };

  return (
    <div>
      <div className="section-head" style={{ marginTop: 0 }}>
        <div>
          <h2>Agent Harness 交互式知识图谱与学习路线</h2>
          <p>
            单击图谱节点查看核心摘要，点击按钮或双击节点直达对应基础课 / 大厂精讲；下方四阶段路线支持本地打卡追踪进度。
          </p>
        </div>
      </div>

      {/* Interactive Knowledge Graph */}
      <KnowledgeGraph onSelectNode={handleNodeSelect} />

      {/* 4-Stage Learning Roadmap */}
      <div className="section-head">
        <div>
          <h2>四阶段进阶学习路线（L1 → L4）</h2>
          <p>按从易到难、从单体到平台、从手写到自动演进的工程顺序编排，拒绝碎片化刷文章。</p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {ROADMAP_STAGES.map((stage) => {
          const doneCount = stage.items.filter((it) =>
            completedIds.has(itemKey(it.type, it.targetId))
          ).length;
          const pct = Math.round((doneCount / stage.items.length) * 100);

          return (
            <section key={stage.id} className="card">
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  marginBottom: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <span className="badge badge-core" style={{ fontSize: 13, padding: '4px 11px' }}>
                    {stage.stageCode}
                  </span>
                  <h3 style={{ margin: 0, fontSize: 19 }}>{stage.title}</h3>
                  <span className="badge badge-neutral">建议周期：{stage.estimatedTime}</span>
                </div>
                <div style={{ fontSize: 13, fontWeight: 700, color: pct === 100 ? 'var(--ok-text)' : 'var(--accent)' }}>
                  进度 {doneCount}/{stage.items.length}（{pct}%）
                </div>
              </div>

              <p style={{ margin: '0 0 12px', color: 'var(--text-secondary)', fontSize: 14.5 }}>
                {stage.subtitle}
              </p>

              <div className="grid-2" style={{ marginBottom: 16 }}>
                <div style={{ padding: '10px 14px', borderRadius: 8, background: 'var(--bg-subtle)', fontSize: 13 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, marginBottom: 4 }}>
                    <Target size={14} color="var(--accent)" /> 阶段目标
                  </div>
                  <div style={{ color: 'var(--text-secondary)' }}>{stage.goal}</div>
                </div>
                <div style={{ padding: '10px 14px', borderRadius: 8, background: 'var(--ok-bg)', border: '1px solid var(--ok-border)', fontSize: 13 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: 'var(--ok-text)', marginBottom: 4 }}>
                    <Flag size={14} /> 验收里程碑
                  </div>
                  <div style={{ color: 'var(--text-secondary)' }}>{stage.milestone}</div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {stage.items.map((item) => {
                  const key = itemKey(item.type, item.targetId);
                  const checked = completedIds.has(key);
                  const lesson = item.type === 'lesson' ? lessonById.get(item.targetId) : undefined;
                  return (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 12,
                        padding: '12px 14px',
                        borderRadius: 10,
                        border: '1px solid var(--border)',
                        background: checked ? 'var(--ok-bg)' : 'var(--bg)',
                      }}
                    >
                      <button
                        aria-label="切换完成状态"
                        onClick={() => onToggleComplete(key)}
                        style={{
                          border: 'none',
                          background: 'transparent',
                          padding: 2,
                          marginTop: 1,
                          color: checked ? 'var(--ok-text)' : 'var(--text-muted)',
                          flexShrink: 0,
                        }}
                      >
                        {checked ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                      </button>

                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 3 }}>
                          <span className={`badge ${item.type === 'lesson' ? 'badge-core' : 'badge-neutral'}`}>
                            {item.type === 'lesson' ? '基础课' : '大厂精讲'}
                          </span>
                          <strong
                            style={{
                              fontSize: 14.5,
                              textDecoration: checked ? 'line-through' : 'none',
                              opacity: checked ? 0.8 : 1,
                            }}
                          >
                            {lesson ? `Step ${lesson.number}：${lesson.title}` : item.label}
                          </strong>
                        </div>
                        <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{item.why}</div>
                      </div>

                      <button
                        className="icon-btn"
                        style={{ flexShrink: 0 }}
                        onClick={() =>
                          item.type === 'lesson'
                            ? onNavigate({ page: 'fundamentals', lessonId: item.targetId })
                            : onNavigate({ page: 'library', articleId: item.targetId })
                        }
                      >
                        学习 <ArrowRight size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
