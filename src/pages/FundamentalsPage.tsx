import { lessonCompletionKey } from '../data/progress';
import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Code2,
  ExternalLink,
  Lightbulb,
  Play,
  Terminal,
} from 'lucide-react';
import { DiagramRenderer } from '../components/DiagramRenderer';
import { CodeBlock, InlineText } from '../components/RichText';
import { getArticleById } from '../data/articles';
import { FUNDAMENTAL_LESSONS } from '../data/fundamentals';
import { VENDOR_META } from '../data/meta';
import type { PageRoute } from '../types';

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

  const completionKey = lessonCompletionKey(lesson.id);
  const isDone = completedIds.has(completionKey);

  return (
    <div className="docs-layout">
      {/* Sidebar */}
      <aside className="docs-sidebar">
        <div className="sidebar-title">从 0 到 1 搭建 Nano Harness（{FUNDAMENTAL_LESSONS.length} 步）</div>
        {FUNDAMENTAL_LESSONS.map((item) => {
          const active = item.id === lesson.id;
          const done = completedIds.has(lessonCompletionKey(item.id));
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
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 11.5,
                    fontWeight: 700,
                    marginRight: 6,
                    color: active ? 'var(--accent)' : 'var(--text-muted)',
                  }}
                >
                  Step {item.number}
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
          <span className="badge badge-core" style={{ fontFamily: 'var(--font-mono)' }}>
            <Code2 size={12} /> STEP {lesson.number} / {FUNDAMENTAL_LESSONS.length - 1}
          </span>
          <span className="badge badge-neutral">{lesson.stage}</span>
          <span className="badge badge-neutral">{lesson.difficulty} · {lesson.duration}</span>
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
            {isDone ? '已完成本步搭建' : '标记为已跑通'}
          </button>
        </div>

        <h1 style={{ margin: '0 0 8px', fontSize: 28, lineHeight: 1.25 }}>
          Step {lesson.number}：{lesson.title}
        </h1>
        <p style={{ fontSize: 15.5, color: 'var(--text-secondary)', marginBottom: 18 }}>
          {lesson.subtitle}
        </p>

        <div className="callout callout-warning" role="note">
          <div className="callout-title"><AlertTriangle size={15} /> 仅在隔离的练习环境运行</div>
          有些示例会让模型执行命令、读写文件或把日志落盘。请使用无真实凭据和业务文件的一次性沙箱或虚拟机，不要在工作仓库运行。课程里的关键词规则与审批演示不等于操作系统级隔离。
        </div>

        {/* What You Build + Why */}
        <div className="grid-2" style={{ marginBottom: 18 }}>
          <div className="callout callout-practice" style={{ margin: 0 }}>
            <div className="callout-title" style={{ color: 'var(--ok-text)' }}>
              <Play size={14} /> 这一步你要亲手造出什么
            </div>
            <div style={{ fontSize: 13.8, color: 'var(--text)' }}>
              <InlineText text={lesson.whatYouBuild} />
            </div>
          </div>
          <div className="callout callout-insight" style={{ margin: 0 }}>
            <div className="callout-title" style={{ color: 'var(--accent)' }}>
              <Lightbulb size={15} /> 为什么要加这一层？
            </div>
            <div style={{ fontSize: 13.8, color: 'var(--text)' }}>
              <InlineText text={lesson.whyThisLayer} />
            </div>
          </div>
        </div>

        {/* Terminal Preview */}
        <div className="code-card" style={{ marginBottom: 22 }}>
          <div className="code-card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Terminal size={14} color="var(--openai)" />
              <strong style={{ fontSize: 13 }}>终端效果示意（模型输出会变化）</strong>
            </div>
            <span className="code-lang">TERMINAL</span>
          </div>
          <div className="code-card-body">
            <pre>
              <code>
                {lesson.terminalPreview.split('\n').map((line, idx) => (
                  <span key={idx} className="code-line">
                    <span className="code-text">{line || ' '}</span>
                  </span>
                ))}
              </code>
            </pre>
          </div>
        </div>

        {/* Full Runnable Code Blocks */}
        <h3>本课示例代码</h3>
        {lesson.codeBlocks.map((block, idx) => (
          <CodeBlock key={idx} block={block} />
        ))}

        {/* Key Design Decisions */}
        <h3>关键代码拆解（为什么要这样写）</h3>
        <ul>
          {lesson.keyPoints.map((kp, idx) => (
            <li key={idx}>
              <InlineText text={kp} />
            </li>
          ))}
        </ul>

        {/* Local Verify Steps */}
        <h3>本地运行与亲手验收</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 22 }}>
          {lesson.verifySteps.map((vs, idx) => (
            <div
              key={idx}
              style={{
                padding: '12px 16px',
                borderRadius: 10,
                border: '1px solid var(--border-strong)',
                background: 'var(--bg)',
              }}
            >
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 13,
                  fontWeight: 700,
                  color: 'var(--openai)',
                  marginBottom: 5,
                }}
              >
                $ {vs.command}
              </div>
              <div style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
                <strong>预期现象：</strong>
                <InlineText text={vs.expected} />
              </div>
            </div>
          ))}
        </div>

        {/* Architecture Diagram */}
        <DiagramRenderer
          id={lesson.diagramId}
          title={`Step ${lesson.number} 架构演进图`}
          caption={lesson.diagramCaption}
        />

        {/* Vendor Bridges */}
        <h3>直通大厂：你刚写的这段代码，在 OpenAI / Anthropic / Google 生产环境如何演进？</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 28 }}>
          {lesson.vendorBridges.map((bridge) => {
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
              <ArrowLeft size={15} /> 上一步：Step {prevLesson.number} {prevLesson.title}
            </button>
          ) : (
            <span />
          )}
          {nextLesson ? (
            <button
              className="btn-primary"
              onClick={() => onNavigate({ page: 'fundamentals', lessonId: nextLesson.id })}
            >
              下一步：Step {nextLesson.number} {nextLesson.title} <ArrowRight size={15} />
            </button>
          ) : (
            <button
              className="btn-primary"
              onClick={() => onNavigate({ page: 'roadmap' })}
            >
              查看完整学习路线与知识图谱 <ArrowRight size={15} />
            </button>
          )}
        </div>
      </article>
    </div>
  );
};
