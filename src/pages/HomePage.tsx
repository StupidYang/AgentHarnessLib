import { lessonCompletionKey, visibleCompletionCount } from '../data/progress';
import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Code2,
  Compass,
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
import type { PageRoute, Vendor } from '../types';

interface Props {
  onNavigate: (route: PageRoute) => void;
  completedIds: Set<string>;
}

export const HomePage: React.FC<Props> = ({ onNavigate, completedIds }) => {
  const mustReads = ALL_ARTICLES.filter((a) => a.mustRead);
  const totalTrackable = FUNDAMENTAL_LESSONS.length + HANDS_ON_LABS.length + ALL_ARTICLES.length;

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <div className="hero-eyebrow">
          <Sparkles size={14} /> 基础教程 · 动手实战 · 一手文献与工程案例
        </div>
        <h1>Agent Harness 基础教学、动手实战与前沿精讲</h1>
        <p className="hero-desc">
          从手写 Agent 循环开始，逐步加上工具、审批、上下文、后台任务与评测。再用
          <strong>国内外一手文献与工程案例</strong> 对照实际实现，区分示例、实验结论和生产边界。
        </p>

        <div className="hero-cta-row">
          <button
            className="btn-primary"
            onClick={() => onNavigate({ page: 'fundamentals', lessonId: FUNDAMENTAL_LESSONS[0]?.id })}
          >
            <BookOpen size={16} /> 从 Harness 101 开始
          </button>
          <button
            className="btn-secondary"
            onClick={() => onNavigate({ page: 'labs', labId: HANDS_ON_LABS[0]?.id })}
          >
            <Code2 size={16} /> 动手手写 Nano Harness
          </button>
          <button
            className="btn-secondary"
            onClick={() => onNavigate({ page: 'roadmap' })}
          >
            <Compass size={16} /> 学习路线与知识图谱
          </button>
          <button
            className="btn-secondary"
            onClick={() => onNavigate({ page: 'library' })}
          >
            <Layers size={16} /> 浏览 {ALL_ARTICLES.length} 篇一手文献与案例
          </button>
        </div>

        <div className="stats-grid">
          <div className="stat-box">
            <div className="stat-num" style={{ color: 'var(--accent)' }}>{FUNDAMENTAL_LESSONS.length} 节</div>
            <div className="stat-label">Nano Harness 基础教程</div>
          </div>
          <div className="stat-box">
            <div className="stat-num" style={{ color: 'var(--openai)' }}>{HANDS_ON_LABS.length} 关</div>
            <div className="stat-label">从 0 到 1 手写代码实战 Lab</div>
          </div>
          <div className="stat-box">
            <div className="stat-num" style={{ color: 'var(--anthropic)' }}>{ALL_ARTICLES.length} 篇</div>
            <div className="stat-label">一手文献与工程案例</div>
          </div>
          <div className="stat-box">
            <div className="stat-num" style={{ color: 'var(--google)' }}>{DIAGRAM_COUNT} 张</div>
            <div className="stat-label">原创 SVG 图解 · 打卡 {visibleCompletionCount(completedIds)}/{totalTrackable}</div>
          </div>
        </div>
      </section>

      {/* Three Vendors Philosophy */}
      <div className="section-head">
        <div>
          <h2>三家顶级实验室的 Harness 路线分化</h2>
          <p>同一道命题，三种极具启发性的工程范式——横向对比才能拼出完整企业级架构。</p>
        </div>
        <button className="btn-secondary" onClick={() => onNavigate({ page: 'compare' })}>
          <GitCompare size={15} /> 进入三家全景对比与时间线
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
                <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{count} 篇精讲</span>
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
                <strong>核心隐喻：</strong>
                {meta.metaphor}
              </div>
              <button type="button" className="btn-secondary" style={{ marginTop: 10 }}
                onClick={() => onNavigate({ page: 'library', vendor: v })}>
                浏览 {meta.name} 文献 <ArrowRight size={14} />
              </button>
            </div>
          );
        })}
      </div>

      {/* Hands-On Labs Preview */}
      <div className="section-head">
        <div>
          <h2>动手实战：从 0 到 1 手写 Nano Harness（{HANDS_ON_LABS.length} 关渐进式代码课）</h2>
          <p>每关独立练一个机制，从工具分派到长程状态与评测；附对应的一手参考资料。</p>
        </div>
        <button
          className="btn-secondary"
          onClick={() => onNavigate({ page: 'labs', labId: HANDS_ON_LABS[0]?.id })}
        >
          开始动手写代码 <ArrowRight size={15} />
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
          <h2>基础教学：Agent Harness 101（{FUNDAMENTAL_LESSONS.length} 课从环境准备到 CLI）</h2>
          <p>建议按顺序完成这 {FUNDAMENTAL_LESSONS.length} 课建立体系化认知，再结合 Lab 和文献库深入阅读。</p>
        </div>
        <button
          className="btn-secondary"
          onClick={() => onNavigate({ page: 'fundamentals', lessonId: FUNDAMENTAL_LESSONS[0]?.id })}
        >
          进入课程目录 <ArrowRight size={15} />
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
                <span className="badge badge-core">第 {lesson.number} 课</span>
                <span style={{ fontSize: 12, color: done ? 'var(--ok-text)' : 'var(--text-muted)', fontWeight: done ? 700 : 400 }}>
                  {done ? '✓ 已学完' : `${lesson.difficulty} · ${lesson.duration}`}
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
            <p>从压缩和检索到评测与知识归档。每篇附原文、适用条件和工程自查。</p>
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
          <h2>优先精读：{mustReads.length} 篇代表性资料</h2>
          <p>适合用来对照自己的运行时、工具、上下文与评测设计。</p>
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
          <h2>架构师速查：如何博采三家之长搭建企业级 Agent 平台？</h2>
          <p>把运行时、状态与视图、工具与质量卡点、记忆与演进四层拼完整。</p>
        </div>
      </div>
      <DiagramRenderer
        id="enterprise-fusion"
        title="企业级自研 Agent 平台四层融合参考架构"
        caption="建议优先精读：OpenAI App Server 原语 + Google ADK 编译视图与作用域隔离 + Anthropic Memory 与 Evals"
      />
    </div>
  );
};
