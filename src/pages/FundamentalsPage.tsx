import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Circle, ExternalLink, Lightbulb } from 'lucide-react';
import { getArticleById } from '../data/articles';
import { FUNDAMENTAL_LESSONS } from '../data/fundamentals';
import { VENDOR_META } from '../data/meta';
import type { PageRoute } from '../types';
import { DiagramRenderer } from '../components/DiagramRenderer';
import { InlineText } from '../components/RichText';

interface Props {
  lessonId?: string;
  onNavigate: (route: PageRoute) => void;
  completedIds: Set<string>;
  onToggleComplete: (key: string) => void;
}

export const FundamentalsPage: React.FC<Props> = ({
  lessonId,
  onNavigate,
  completedIds,
  onToggleComplete,
}) => {
  const currentIdx = Math.max(
    0,
    FUNDAMENTAL_LESSONS.findIndex((l) => l.id === lessonId)
  );
  const lesson = FUNDAMENTAL_LESSONS[currentIdx] || FUNDAMENTAL_LESSONS[0];
  const prevLesson = FUNDAMENTAL_LESSONS[currentIdx - 1];
  const nextLesson = FUNDAMENTAL_LESSONS[currentIdx + 1];

  const completionKey = `lesson:${lesson.id}`;
  const isDone = completedIds.has(completionKey);

  return (
    <div className="docs-layout">
      {/* Sidebar */}
      <aside className="docs-sidebar">
        <div className="sidebar-title">Harness 101 基础课程（{FUNDAMENTAL_LESSONS.length} 节）</div>
        {FUNDAMENTAL_LESSONS.map((item) => {
          const active = item.id === lesson.id;
          const done = completedIds.has(`lesson:${item.id}`);
          return (
            <button
              key={item.id}
              className={`sidebar-item ${active ? 'active' : ''}`}
              onClick={() => onNavigate({ page: 'fundamentals', lessonId: item.id })}
            >
              <span style={{ flexShrink: 0, marginTop: 2, color: done ? 'var(--ok-text)' : 'var(--text-muted)' }}>
                {done ? <CheckCircle2 size={15} /> : <Circle size={15} />}
              </span>
              <span>
                <span style={{ fontSize: 11.5, opacity: 0.75, marginRight: 6 }}>{item.number}</span>
                {item.title}
              </span>
            </button>
          );
        })}
      </aside>

      {/* Main Content */}
      <article className="card prose" style={{ padding: '28px 32px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 12 }}>
          <span className="badge badge-core">第 {lesson.number} 课 / 共 {FUNDAMENTAL_LESSONS.length} 课</span>
          <span className="badge badge-neutral">{lesson.difficulty}</span>
          <span className="badge badge-neutral">预计阅读 {lesson.duration}</span>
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
            {isDone ? '已完成本课' : '标记为已学完'}
          </button>
        </div>

        <h1 style={{ margin: '0 0 8px', fontSize: 28, lineHeight: 1.25 }}>{lesson.title}</h1>
        <p style={{ fontSize: 15.5, color: 'var(--text-secondary)', marginBottom: 18 }}>
          {lesson.subtitle}
        </p>

        <div className="callout callout-insight">
          <div className="callout-title" style={{ color: 'var(--accent)' }}>
            <Lightbulb size={15} /> 本课核心问题
          </div>
          <div style={{ fontSize: 14, color: 'var(--text)' }}>{lesson.coreQuestion}</div>
        </div>

        <p style={{ fontSize: 15, color: 'var(--text)', lineHeight: 1.8 }}>{lesson.summary}</p>

        {/* Architecture Diagram */}
        <DiagramRenderer
          id={lesson.diagramId}
          title={`第 ${lesson.number} 课核心原理图`}
          caption={lesson.diagramCaption}
        />

        {/* Core Concepts */}
        <h3>核心概念词典（中英对照）</h3>
        <div className="grid-3" style={{ marginBottom: 20 }}>
          {lesson.concepts.map((c) => (
            <div
              key={c.term}
              style={{
                background: 'var(--bg)',
                border: '1px solid var(--border)',
                borderRadius: 10,
                padding: 14,
              }}
            >
              <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 2 }}>{c.term}</div>
              <div style={{ fontSize: 11.5, color: 'var(--accent)', fontFamily: 'var(--font-mono)', marginBottom: 8 }}>
                {c.en}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                {c.explanation}
              </div>
            </div>
          ))}
        </div>

        {/* Deep Explain */}
        {lesson.deepExplain.map((sec) => (
          <section key={sec.heading}>
            <h3>{sec.heading}</h3>
            {sec.paragraphs.map((p, idx) => (
              <p key={idx}><InlineText text={p} /></p>
            ))}
            {sec.bullets && (
              <ul>
                {sec.bullets.map((b, idx) => (
                  <li key={idx}><InlineText text={b} /></li>
                ))}
              </ul>
            )}
          </section>
        ))}

        {/* Anti-patterns vs Best Practices */}
        <h3>常见误区 vs 推荐工程实践</h3>
        <div className="table-wrap" style={{ marginBottom: 24 }}>
          <table>
            <thead>
              <tr>
                <th style={{ width: '48%', color: 'var(--anthropic)' }}>常见反模式（容易踩坑）</th>
                <th style={{ width: '52%', color: 'var(--ok-text)' }}>Harness 推荐做法</th>
              </tr>
            </thead>
            <tbody>
              {lesson.antiPatterns.map((row, idx) => (
                <tr key={idx}>
                  <td><InlineText text={row.bad} /></td>
                  <td><InlineText text={row.good} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Related Deep Dives */}
        <h3>延伸精读：关联的大厂一手文献</h3>
        <div className="grid-2" style={{ marginBottom: 28 }}>
          {lesson.relatedArticleIds.map((aid) => {
            const art = getArticleById(aid);
            if (!art) return null;
            return (
              <div
                key={art.id}
                className="card card-interactive"
                style={{ padding: 14 }}
                onClick={() => onNavigate({ page: 'library', articleId: art.id })}
              >
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 6 }}>
                  <span className={`badge badge-${art.vendor}`}>{VENDOR_META[art.vendor].name}</span>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{art.date}</span>
                  <ExternalLink size={13} style={{ marginLeft: 'auto', color: 'var(--text-muted)' }} />
                </div>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{art.titleZh}</div>
                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>{art.oneLiner}</div>
              </div>
            );
          })}
        </div>

        {/* Prev / Next Navigation */}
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
          {prevLesson ? (
            <button
              className="btn-secondary"
              onClick={() => onNavigate({ page: 'fundamentals', lessonId: prevLesson.id })}
            >
              <ArrowLeft size={15} /> 上一课：{prevLesson.title}
            </button>
          ) : (
            <span />
          )}
          {nextLesson ? (
            <button
              className="btn-primary"
              onClick={() => onNavigate({ page: 'fundamentals', lessonId: nextLesson.id })}
            >
              下一课：{nextLesson.title} <ArrowRight size={15} />
            </button>
          ) : (
            <button
              className="btn-primary"
              onClick={() => onNavigate({ page: 'roadmap' })}
            >
              进入完整学习路线与图谱 <ArrowRight size={15} />
            </button>
          )}
        </div>
      </article>
    </div>
  );
};
