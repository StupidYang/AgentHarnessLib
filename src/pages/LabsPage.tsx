import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Code2,
  ExternalLink,
  Lightbulb,
  Quote,
} from 'lucide-react';
import { DiagramRenderer } from '../components/DiagramRenderer';
import { CodeBlock, InlineText } from '../components/RichText';
import { getArticleById } from '../data/articles';
import { FUNDAMENTAL_LESSONS } from '../data/fundamentals';
import { HANDS_ON_LABS } from '../data/labs';
import { VENDOR_META } from '../data/meta';
import type { PageRoute } from '../types';

interface Props {
  labId?: string;
  onNavigate: (route: PageRoute) => void;
  completedIds: Set<string>;
  onToggleComplete: (key: string) => void;
}

export const LabsPage: React.FC<Props> = ({
  labId,
  onNavigate,
  completedIds,
  onToggleComplete,
}) => {
  const currentIdx = Math.max(
    0,
    HANDS_ON_LABS.findIndex((l) => l.id === labId)
  );
  const lab = HANDS_ON_LABS[currentIdx] || HANDS_ON_LABS[0];
  const prevLab = HANDS_ON_LABS[currentIdx - 1];
  const nextLab = HANDS_ON_LABS[currentIdx + 1];

  const completionKey = `lab:${lab.id}`;
  const isDone = completedIds.has(completionKey);

  return (
    <div className="docs-layout">
      {/* Sidebar */}
      <aside className="docs-sidebar">
        <div className="sidebar-title">从 0 到 1 手写 Nano Harness（{HANDS_ON_LABS.length} 关）</div>
        {HANDS_ON_LABS.map((item) => {
          const active = item.id === lab.id;
          const done = completedIds.has(`lab:${item.id}`);
          return (
            <button
              key={item.id}
              className={`sidebar-item ${active ? 'active' : ''}`}
              onClick={() => onNavigate({ page: 'labs', labId: item.id })}
            >
              <span
                style={{
                  flexShrink: 0,
                  marginTop: 2,
                  color: done ? 'var(--ok-text)' : 'var(--text-muted)',
                }}
              >
                {done ? <CheckCircle2 size={15} /> : <Circle size={15} />}
              </span>
              <span>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 11.5,
                    fontWeight: 700,
                    marginRight: 6,
                    color: active ? 'var(--accent)' : 'var(--text-muted)',
                  }}
                >
                  {item.code}
                </span>
                {item.title}
              </span>
            </button>
          );
        })}
      </aside>

      {/* Main Content */}
      <article className="card prose" style={{ padding: '28px 32px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 12 }}>
          <span className="badge badge-core">
            <Code2 size={12} /> 动手实战 {lab.code.toUpperCase()} / 共 {HANDS_ON_LABS.length} 关
          </span>
          <span className="badge badge-neutral">{lab.stage}</span>
          <span className="badge badge-neutral">{lab.difficulty} · {lab.duration}</span>
          <button
            className="icon-btn"
            style={{
              marginLeft: 'auto',
              borderColor: isDone ? 'var(--ok-border)' : undefined,
              background: isDone ? 'var(--ok-bg)' : undefined,
              color: isDone ? 'var(--ok-text)' : undefined,
            }}
            onClick={() => onToggleComplete(completionKey)}
          >
            {isDone ? <CheckCircle2 size={15} /> : <Circle size={15} />}
            {isDone ? '已完成本关实战' : '标记为已手写'}
          </button>
        </div>

        <h1 style={{ margin: '0 0 10px', fontSize: 28, lineHeight: 1.25 }}>
          {lab.code.toUpperCase()}：{lab.title}
        </h1>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '12px 16px',
            borderRadius: 10,
            background: 'var(--bg-subtle)',
            borderLeft: '4px solid var(--accent)',
            fontSize: 15,
            fontWeight: 600,
            color: 'var(--text)',
            marginBottom: 20,
          }}
        >
          <Quote size={17} color="var(--accent)" style={{ flexShrink: 0 }} />
          <span>{lab.motto}</span>
        </div>

        {/* Problem vs Mechanism */}
        <div className="grid-2" style={{ marginBottom: 20 }}>
          <div className="callout callout-warning" style={{ margin: 0 }}>
            <div className="callout-title" style={{ color: 'var(--warn-text)' }}>
              痛点问题（为什么需要加这一层？）
            </div>
            <div style={{ fontSize: 13.8, color: 'var(--text)' }}>
              <InlineText text={lab.problem} />
            </div>
          </div>
          <div className="callout callout-insight" style={{ margin: 0 }}>
            <div className="callout-title" style={{ color: 'var(--accent)' }}>
              <Lightbulb size={15} /> 最小增量机制（不推翻主循环）
            </div>
            <div style={{ fontSize: 13.8, color: 'var(--text)' }}>
              <InlineText text={lab.mechanism} />
            </div>
          </div>
        </div>

        {/* Code Blocks */}
        <h3>最小可运行核心代码</h3>
        {lab.codeBlocks.map((block, idx) => (
          <CodeBlock key={idx} block={block} />
        ))}

        {/* Walkthrough */}
        <h3>代码拆解与工程要点</h3>
        <ul>
          {lab.walkthrough.map((w, idx) => (
            <li key={idx}>
              <InlineText text={w} />
            </li>
          ))}
        </ul>

        {/* Diagram */}
        {lab.diagramId && (
          <DiagramRenderer
            id={lab.diagramId}
            title={`${lab.code.toUpperCase()} 架构映射图`}
          />
        )}

        {/* Vendor Bridges */}
        <h3>直通大厂：这段极简代码在三大厂生产环境如何演进？</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
          {lab.vendorBridges.map((bridge) => {
            const art = getArticleById(bridge.articleId);
            if (!art) return null;
            return (
              <div
                key={bridge.articleId}
                className="card card-interactive"
                style={{ padding: '14px 18px' }}
                onClick={() => onNavigate({ page: 'library', articleId: art.id })}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
                  <span className={`badge badge-${bridge.vendor}`}>
                    {VENDOR_META[bridge.vendor].name}
                  </span>
                  <strong style={{ fontSize: 14.5 }}>{art.titleZh}</strong>
                  <ExternalLink size={13} style={{ marginLeft: 'auto', color: 'var(--text-muted)' }} />
                </div>
                <div style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
                  <InlineText text={bridge.howItScales} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Related Fundamental Lessons */}
        {lab.relatedLessonIds.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 8, color: 'var(--text-secondary)' }}>
              配套概念基础课：
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {lab.relatedLessonIds.map((lid) => {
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

        {/* Prev / Next */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 12,
            paddingTop: 18,
            borderTop: '1px solid var(--border)',
            flexWrap: 'wrap',
          }}
        >
          {prevLab ? (
            <button
              className="btn-secondary"
              onClick={() => onNavigate({ page: 'labs', labId: prevLab.id })}
            >
              <ArrowLeft size={15} /> 上一关：{prevLab.code.toUpperCase()} {prevLab.title}
            </button>
          ) : (
            <span />
          )}
          {nextLab ? (
            <button
              className="btn-primary"
              onClick={() => onNavigate({ page: 'labs', labId: nextLab.id })}
            >
              下一关：{nextLab.code.toUpperCase()} {nextLab.title} <ArrowRight size={15} />
            </button>
          ) : (
            <button
              className="btn-primary"
              onClick={() => onNavigate({ page: 'library' })}
            >
              进入三大厂文献精讲库 <ArrowRight size={15} />
            </button>
          )}
        </div>
      </article>
    </div>
  );
};
