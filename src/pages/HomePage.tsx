import { lessonCompletionKey, visibleCompletionCount } from '../data/progress';
import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Code2,
  FileCode2,
  GitCompare,
  Layers,
  Sparkles,
  Star,
} from 'lucide-react';
import { ArticleLinks } from '../components/ArticleLinks';
import { DIAGRAM_COUNT, DiagramRenderer } from '../components/DiagramRenderer';
import { ENGINEERING_ARTICLES } from '../data/articlesEngineering';
import { ALL_ARTICLES } from '../data/articles';
import { FUNDAMENTAL_LESSONS } from '../data/fundamentals';
import { HANDS_ON_LABS } from '../data/labs';
import { ARTICLE_PUBLISHER_NAMES, VENDOR_META, articlePublisherBadge } from '../data/meta';
import { ALL_TEARDOWNS } from '../data/teardowns';
import { SUBSYSTEM_BADGE_CLASS, SUBSYSTEM_LABELS } from '../data/teardowns/meta';
import type { PageRoute, Vendor } from '../types';

interface Props {
  onNavigate: (route: PageRoute) => void;
  completedIds: Set<string>;
}

export const HomePage: React.FC<Props> = ({ onNavigate, completedIds }) => {
  const mustReads = ALL_ARTICLES.filter((a) => a.mustRead);
  const totalTrackable =
    FUNDAMENTAL_LESSONS.length + HANDS_ON_LABS.length + ALL_ARTICLES.length + ALL_TEARDOWNS.length;

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <div className="hero-eyebrow">
          <Sparkles size={14} /> 一线开源源码拆解 · 最小原理教程 · 工程案例与文献
        </div>
        <h1>Agent Harness 源码拆解、原理实战与工程知识库</h1>
        <p className="hero-desc">
          直读 <strong>openai/codex、opencode、deepseek-harness、letta、serena</strong> 等前沿开源仓库的真实源码（钉死 Commit SHA），按上下文压缩、记忆巩固、Subagent、代码检索与沙箱协议横切对比；同时保留从 0 到 1 的最小 Harness 教程作为原理底座。
        </p>

        <div className="hero-cta-row">
          <button
            className="btn-primary"
            onClick={() => onNavigate({ page: 'teardowns' })}
          >
            <FileCode2 size={16} /> 浏览一线源码拆解 ({ALL_TEARDOWNS.length})
          </button>
          <button
            className="btn-secondary"
            onClick={() => onNavigate({ page: 'fundamentals', lessonId: FUNDAMENTAL_LESSONS[0]?.id })}
          >
            <BookOpen size={16} /> 基础原理教程 Step 00–11
          </button>
          <button
            className="btn-secondary"
            onClick={() => onNavigate({ page: 'labs', labId: HANDS_ON_LABS[0]?.id })}
          >
            <Code2 size={16} /> 动手实战 Lab
          </button>
          <button
            className="btn-secondary"
            onClick={() => onNavigate({ page: 'library' })}
          >
            <Layers size={16} /> {ALL_ARTICLES.length} 篇一手文献与案例
          </button>
        </div>

        <div className="stats-grid">
          <div className="stat-box">
            <div className="stat-num" style={{ color: 'var(--accent)' }}>{ALL_TEARDOWNS.length} 篇</div>
            <div className="stat-label">钉死 Commit 的一线源码拆解</div>
          </div>
          <div className="stat-box">
            <div className="stat-num" style={{ color: 'var(--openai)' }}>{FUNDAMENTAL_LESSONS.length} 步 + {HANDS_ON_LABS.length} 关</div>
            <div className="stat-label">最小 Harness 原理课与 Lab</div>
          </div>
          <div className="stat-box">
            <div className="stat-num" style={{ color: 'var(--anthropic)' }}>{ALL_ARTICLES.length} 篇</div>
            <div className="stat-label">一手公开文献与工程案例</div>
          </div>
          <div className="stat-box">
            <div className="stat-num" style={{ color: 'var(--google)' }}>{DIAGRAM_COUNT} 张+</div>
            <div className="stat-label">原创 SVG 架构图 · 已打卡 {visibleCompletionCount(completedIds)}/{totalTrackable}</div>
          </div>
        </div>
      </section>

      {/* Latest Source Teardowns */}
      {ALL_TEARDOWNS.length > 0 && (
        <section>
          <div className="section-head">
            <div>
              <h2>最新一线开源项目源码拆解</h2>
              <p>拒绝只看 README 讲概念：直接钉死 Commit SHA 拆解关键源码文件、状态机不变量与跨仓库取舍。</p>
            </div>
            <button className="btn-secondary" onClick={() => onNavigate({ page: 'teardowns' })}>
              查看全部源码拆解 <ArrowRight size={15} />
            </button>
          </div>
          <div className="grid-2">
            {ALL_TEARDOWNS.slice(0, 4).map((item) => (
              <div
                key={item.id}
                className="card card-interactive"
                onClick={() => onNavigate({ page: 'teardowns', teardownId: item.id })}
              >
                <div style={{ display: 'flex', gap: 7, alignItems: 'center', flexWrap: 'wrap', marginBottom: 8 }}>
                  <span className={`badge ${SUBSYSTEM_BADGE_CLASS[item.subsystem]}`}>
                    {SUBSYSTEM_LABELS[item.subsystem]}
                  </span>
                  <span className="badge badge-neutral" style={{ fontFamily: 'var(--font-mono)' }}>
                    {item.repo}
                  </span>
                  <span className="badge badge-neutral" style={{ fontFamily: 'var(--font-mono)' }}>
                    @{item.commitSha.slice(0, 7)}
                  </span>
                </div>
                <h3 style={{ margin: '0 0 6px', fontSize: 16.5 }}>{item.title}</h3>
                <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)' }}>{item.oneLiner}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Three Vendors Philosophy */}
      <div className="section-head">
        <div>
          <h2>OpenAI、Anthropic 与 Google 的 Harness 架构侧重</h2>
          <p>围绕状态同步、上下文预算、工具扩展与质量验证，三家形成各有侧重的工程方案，适合结合业务约束对照参考。</p>
        </div>
        <button className="btn-secondary" onClick={() => onNavigate({ page: 'compare' })}>
          <GitCompare size={15} /> 查看三家横向对比与时间线
        </button>
      </div>

      <div className="grid-3">
        {(['openai', 'anthropic', 'google'] as Vendor[]).map((v) => {
          const meta = VENDOR_META[v];
          const count = ALL_ARTICLES.filter((a) => a.vendor === v).length;
          return (
            <div
              key={v}
              className="card"
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span className={`badge badge-${v}`}>{meta.name}</span>
                <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{count} 篇资料</span>
              </div>
              <h3 style={{ margin: '0 0 6px', fontSize: 17 }}>{meta.tagline}</h3>
              <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', margin: '0 0 12px' }}>
                {meta.summary}
              </p>
              <div
                style={{
                  fontSize: 12.5,
                  padding: '9px 11px',
                  borderRadius: 8,
                  background: 'var(--bg-subtle)',
                  color: 'var(--text)',
                }}
              >
                <strong>架构重心：</strong>
                {meta.metaphor}
              </div>
              <button type="button" className="btn-secondary" style={{ marginTop: 10 }}
                onClick={() => onNavigate({ page: 'library', vendor: v })}>
                浏览 {meta.name} 资料 <ArrowRight size={14} />
              </button>
            </div>
          );
        })}
      </div>

      {/* Hands-On Labs Preview */}
      <div className="section-head">
        <div>
          <h2>动手实战：从 0 到 1 手写 Nano Harness（{HANDS_ON_LABS.length} 关独立机制练习）</h2>
          <p>每关聚焦一项核心机制，在不推翻主循环的前提下逐步叠加工具分派、Hooks、上下文编译、长程接力与评测。</p>
        </div>
        <button
          className="btn-secondary"
          onClick={() => onNavigate({ page: 'labs', labId: HANDS_ON_LABS[0]?.id })}
        >
          进入实战 Lab <ArrowRight size={15} />
        </button>
      </div>

      <div className="grid-2">
        {HANDS_ON_LABS.slice(0, 4).map((lab) => {
          const done = completedIds.has(`lab:${lab.id}`);
          return (
            <div
              key={lab.id}
              className="card card-interactive"
              onClick={() => onNavigate({ page: 'labs', labId: lab.id })}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span className="badge badge-core" style={{ fontFamily: 'var(--font-mono)' }}>
                  {lab.code.toUpperCase()}
                </span>
                <span style={{ fontSize: 12, color: done ? 'var(--ok-text)' : 'var(--text-muted)', fontWeight: done ? 700 : 400 }}>
                  {done ? '✓ 已手写' : `${lab.stage} · ${lab.duration}`}
                </span>
              </div>
              <h3 style={{ margin: '0 0 6px', fontSize: 16.5 }}>{lab.title}</h3>
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)' }}>
                {lab.motto}
              </p>
            </div>
          );
        })}
      </div>

      {/* Harness 101 Overview */}
      <div className="section-head">
        <div>
          <h2>基础教程：Nano Harness 渐进构建（共 {FUNDAMENTAL_LESSONS.length} 步）</h2>
          <p>按顺序从原生 LLM 客户端搭到交互式 CLI，每步均附完整可运行代码、本地验证命令与生产级对照。</p>
        </div>
        <button
          className="btn-secondary"
          onClick={() => onNavigate({ page: 'fundamentals', lessonId: FUNDAMENTAL_LESSONS[0]?.id })}
        >
          查看完整目录 <ArrowRight size={15} />
        </button>
      </div>

      <div className="grid-3">
        {FUNDAMENTAL_LESSONS.map((lesson) => {
          const done = completedIds.has(lessonCompletionKey(lesson.id));
          return (
            <div
              key={lesson.id}
              className="card card-interactive"
              onClick={() => onNavigate({ page: 'fundamentals', lessonId: lesson.id })}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span className="badge badge-core" style={{ fontFamily: 'var(--font-mono)' }}>Step {lesson.number}</span>
                <span style={{ fontSize: 12, color: done ? 'var(--ok-text)' : 'var(--text-muted)', fontWeight: done ? 700 : 400 }}>
                  {done ? '✓ 已完成' : `${lesson.difficulty} · ${lesson.duration}`}
                </span>
              </div>
              <h3 style={{ margin: '0 0 6px', fontSize: 16 }}>{lesson.title}</h3>
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)' }}>
                {lesson.subtitle}
              </p>
            </div>
          );
        })}
      </div>

      <section aria-labelledby="engineering-cases">
        <div className="section-head">
          <div>
            <h2 id="engineering-cases">精选工程案例</h2>
            <p>围绕上下文压缩重建、检索基线公平性、评测器校准、线上对照验证与经验归档，附原文链接、适用前提与工程自查。</p>
          </div>
        </div>
        <div className="grid-2">
          {ENGINEERING_ARTICLES.map((article) => (
            <button type="button" className="card card-interactive case-entry" key={article.id}
              onClick={() => onNavigate({ page: 'library', articleId: article.id })}>
              <span className="badge badge-neutral">{ARTICLE_PUBLISHER_NAMES[article.vendor]}</span>
              <strong>{article.titleZh}</strong>
              <span>{article.oneLiner}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Must-Read Deep Dives */}
      <div className="section-head">
        <div>
          <h2>优先精读：{mustReads.length} 篇核心文献</h2>
          <p>覆盖编排选型、运行时协议、上下文编译、MCP 代码化执行、长程验证与记忆整理的关键一手资料。</p>
        </div>
        <button className="btn-secondary" onClick={() => onNavigate({ page: 'library' })}>
          查看全部 {ALL_ARTICLES.length} 篇 <ArrowRight size={15} />
        </button>
      </div>

      <div className="grid-2">
        {mustReads.map((article) => (
          <div
            key={article.id}
            className="card card-interactive"
            onClick={() => onNavigate({ page: 'library', articleId: article.id })}
          >
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8, flexWrap: 'wrap' }}>
              <span className={`badge ${articlePublisherBadge(article.vendor)}`}>
                {ARTICLE_PUBLISHER_NAMES[article.vendor]}
              </span>
              <span className="badge badge-must">
                <Star size={11} /> 优先精读
              </span>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 'auto' }}>
                {article.date} · {article.readMinutes} 分钟
              </span>
            </div>
            <h3 style={{ margin: '0 0 4px', fontSize: 16.5 }}>{article.titleZh}</h3>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 8, fontFamily: 'var(--font-mono)' }}>
              {article.titleEn}
            </div>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)' }}>
              {article.oneLiner}
            </p>
            <ArticleLinks
              article={article}
              onOpen={() => onNavigate({ page: 'library', articleId: article.id })}
            />
          </div>
        ))}
      </div>

      {/* Enterprise Architecture Fusion Teaser */}
      <div className="section-head">
        <div>
          <h2>平台架构参考：企业级 Agent 运行时四层结构</h2>
          <p>按客户端与协议层、会话存储与编译视图、工具沙箱与确定性护栏、评测与记忆闭环拆解核心职责。</p>
        </div>
      </div>
      <DiagramRenderer
        id="enterprise-fusion"
        title="企业级 Agent 平台四层参考架构"
        caption="延伸阅读：协议层参考 OpenAI App Server，存储与编译视图参考 Google ADK，工具治理、独立验收与评测参考 Anthropic 实践"
      />
    </div>
  );
};
