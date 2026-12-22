import React from 'react';
import {
  Archive,
  ArrowRight,
  BookOpen,
  Code2,
  ExternalLink,
  FileCode2,
  Flame,
  Radio,
  Sparkles,
} from 'lucide-react';
import { ALL_ARTICLES } from '../data/articles';
import { FUNDAMENTAL_LESSONS } from '../data/fundamentals';
import { HANDS_ON_LABS } from '../data/labs';
import { visibleCompletionCount } from '../data/progress';
import { radarSnapshot, TRACK_LABELS } from '../data/radar';
import { InlineText } from '../components/RichText';
import { ALL_TEARDOWNS } from '../data/teardowns';
import { SUBSYSTEM_BADGE_CLASS, SUBSYSTEM_LABELS } from '../data/teardowns/meta';
import type { PageRoute, TeardownSubsystem } from '../types';

interface Props {
  onNavigate: (route: PageRoute) => void;
  completedIds: Set<string>;
}

const SUBSYSTEM_DESCS: Record<TeardownSubsystem, string> = {
  compaction: '自动/异步预压缩、前缀缓存保护、原子替换与工具配对守恒',
  memory: '两阶段巩固、虚拟文件系统 Context DB、双时间轴图谱与淘汰闭环',
  subagent: 'RAII 派生守卫、权限交集、可卸载信箱、共享预算与多代理协作',
  'runtime-protocol': '多端双向 JSON-RPC、细粒度串行化、审批挂起与自进化 Skill',
  sandbox: 'macOS Seatbelt、Linux Bubblewrap/Seccomp、Windows 受限令牌与托管代理',
  'evals-observability': '评分器、历史任务重评、执行轨迹与缺失事件核对',
  retrieval: 'LSP 符号级代码检索、整文件 BM25 + RRF 与图谱混合索引',
};

export const HomePage: React.FC<Props> = ({ onNavigate, completedIds }) => {
  const totalTrackable =
    FUNDAMENTAL_LESSONS.length + HANDS_ON_LABS.length + ALL_ARTICLES.length + ALL_TEARDOWNS.length;
  const hotReposCount = radarSnapshot.repos.filter((r) => r.status === 'HOT').length;
  const totalSourceFiles = ALL_TEARDOWNS.reduce((sum, t) => sum + t.sourceFiles.length, 0);

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <div className="hero-eyebrow">
          <Sparkles size={14} /> 一线源码拆解 · 前沿演进雷达 · 从零手写教程
        </div>
        <h1>Agent Harness 一线源码拆解与从零实战库</h1>
        <p className="hero-desc">
          从 <strong>Step 00–11</strong> 手写一个能调用工具、等待审批和断点续跑的 Agent。再对照开源实现，看清实际项目如何处理失败、保存状态和评估结果。
        </p>

        <div className="hero-cta-row">
          <button className="btn-primary" onClick={() => onNavigate({ page: 'teardowns' })}>
            <FileCode2 size={16} /> 浏览源码拆解 ({ALL_TEARDOWNS.length})
          </button>
          <button className="btn-secondary" onClick={() => onNavigate({ page: 'radar' })}>
            <Radio size={16} /> 前沿项目雷达 ({radarSnapshot.repos.length})
          </button>
          <button
            className="btn-secondary"
            onClick={() => onNavigate({ page: 'fundamentals', lessonId: FUNDAMENTAL_LESSONS[0]?.id })}
          >
            <BookOpen size={16} /> 从零手写 Nano Harness
          </button>
        </div>

        <div className="stats-grid">
          <div className="stat-box">
            <div className="stat-num" style={{ color: 'var(--accent)' }}>{ALL_TEARDOWNS.length} 篇</div>
            <div className="stat-label">固定版本的源码拆解 · {totalSourceFiles} 条源码引用</div>
          </div>
          <div className="stat-box">
            <div className="stat-num" style={{ color: 'var(--ok-text)' }}>
              {hotReposCount} / {radarSnapshot.repos.length}
            </div>
            <div className="stat-label">近 {radarSnapshot.hotMaxDays} 天核到源码变更的仓库</div>
          </div>
          <div className="stat-box">
            <div className="stat-num" style={{ color: 'var(--openai)' }}>
              {FUNDAMENTAL_LESSONS.length} 步 + {HANDS_ON_LABS.length} 关
            </div>
            <div className="stat-label">从零手写基础教程与机制 Lab</div>
          </div>
          <div className="stat-box">
            <div className="stat-num" style={{ color: 'var(--google)' }}>
              {visibleCompletionCount(completedIds)}/{totalTrackable}
            </div>
            <div className="stat-label">本地学习打卡进度（含 {ALL_ARTICLES.length} 篇归档文献）</div>
          </div>
        </div>
      </section>

      {/* Subsystems */}
      <div className="section-head">
        <div>
          <h2>按核心子系统阅读</h2>
          <p>从想解决的问题出发，比较不同项目的实现与适用条件。</p>
        </div>
        <button className="btn-secondary" onClick={() => onNavigate({ page: 'teardowns' })}>
          全部拆解 <ArrowRight size={15} />
        </button>
      </div>

      <div className="grid-4">
        {(Object.keys(SUBSYSTEM_LABELS) as TeardownSubsystem[]).map((sub) => {
          const count = ALL_TEARDOWNS.filter((t) => t.subsystem === sub).length;
          return (
            <div
              key={sub}
              className="card card-interactive"
              style={{ padding: '18px 18px', display: 'flex', flexDirection: 'column', gap: 8 }}
              onClick={() => onNavigate({ page: 'teardowns', subsystem: sub })}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <span className={`badge ${SUBSYSTEM_BADGE_CLASS[sub]}`}>{SUBSYSTEM_LABELS[sub]}</span>
                <span style={{ fontSize: 12, fontWeight: 700, fontFamily: 'var(--font-mono)', color: count > 0 ? 'var(--text-secondary)' : 'var(--text-muted)' }}>
                  {count} 篇
                </span>
              </div>
              <p style={{ margin: 0, fontSize: 12.8, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                {SUBSYSTEM_DESCS[sub]}
              </p>
            </div>
          );
        })}
        <div
          className="card card-interactive"
          style={{
            padding: '18px 18px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 8,
            background: 'linear-gradient(135deg, var(--accent-soft), var(--bg-elevated))',
            borderColor: 'var(--accent-border)',
          }}
          onClick={() => onNavigate({ page: 'teardowns' })}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="badge badge-core">全部拆解索引</span>
            <ArrowRight size={15} color="var(--accent)" />
          </div>
          <p style={{ margin: 0, fontSize: 12.8, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            按 {new Set(ALL_TEARDOWNS.map((t) => t.repo)).size} 个一线开源仓库、子系统或关键词检索全部 {ALL_TEARDOWNS.length} 篇固定版本拆解。
          </p>
        </div>
      </div>

      {/* Latest Source Teardowns */}
      <div className="section-head">
        <div>
          <h2>最新上线源码拆解</h2>
          <p>跟着文章里的例子，打开固定版本的源文件，核对关键分支和测试。</p>
        </div>
        <button className="btn-secondary" onClick={() => onNavigate({ page: 'teardowns' })}>
          进入源码拆解库 <ArrowRight size={15} />
        </button>
      </div>

      <div className="grid-2">
        {ALL_TEARDOWNS.slice(0, 6).map((item) => {
          const done = completedIds.has(`teardown:${item.id}`);
          return (
            <div
              key={item.id}
              className="card card-interactive teardown-card"
              onClick={() => onNavigate({ page: 'teardowns', teardownId: item.id })}
            >
              <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', marginBottom: 10 }}>
                <span className={`badge ${SUBSYSTEM_BADGE_CLASS[item.subsystem]}`}>
                  {SUBSYSTEM_LABELS[item.subsystem]}
                </span>
                <span className="badge badge-neutral" style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5 }}>
                  {item.repo}
                </span>
                <span className="badge badge-neutral" style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5 }}>
                  @{item.commitSha.slice(0, 7)}
                </span>
                <span
                  style={{
                    marginLeft: 'auto',
                    fontSize: 12,
                    color: done ? 'var(--ok-text)' : 'var(--text-muted)',
                    fontWeight: done ? 700 : 400,
                  }}
                >
                  {done ? '✓ 已研读' : `${item.language} · ${item.readMinutes} 分钟`}
                </span>
              </div>
              <h3 className="teardown-card-title"><InlineText text={item.title} /></h3>
              <p className="teardown-card-desc"><InlineText text={item.oneLiner} /></p>
              <div className="teardown-card-footer">
                <span>{item.sourceFiles.length} 条源码引用 · {item.invariants.length} 条工程不变量</span>
                <span style={{ marginLeft: 'auto', color: 'var(--accent)', fontWeight: 600 }}>进入拆解 →</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Radar Teaser */}
      <div className="section-head">
        <div>
          <h2>前沿开源雷达 · {radarSnapshot.generatedAt} UTC</h2>
          <p>查看各仓库的近期提交、已核对的源码路径和站内拆解。</p>
        </div>
        <button className="btn-secondary" onClick={() => onNavigate({ page: 'radar' })}>
          查看完整雷达与最新提交 <ArrowRight size={15} />
        </button>
      </div>

      <div className="card" style={{ padding: '18px 22px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {Object.entries(TRACK_LABELS).map(([key, label]) => {
            const list = radarSnapshot.repos.filter((r) => r.track === key);
            return (
              <div
                key={key}
                style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}
              >
                <span style={{ minWidth: 112, fontSize: 12.5, fontWeight: 700, color: 'var(--text-secondary)' }}>
                  {label}
                </span>
                {list.map((r) => (
                  <a
                    key={r.repo}
                    href={`https://github.com/${r.repo}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="badge badge-neutral"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 11.5,
                      textDecoration: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    {r.status === 'HOT' && <Flame size={11} color="var(--ok-text)" />}
                    {r.repo}
                    <ExternalLink size={10} style={{ opacity: 0.65 }} />
                  </a>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom 2-Card Foundation + Archive */}
      <div className="grid-2" style={{ marginTop: 28 }}>
        <div className="card" style={{ padding: '22px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <BookOpen size={18} color="var(--openai)" />
            <h3 style={{ margin: 0, fontSize: 17.5 }}>从零手写 Nano Harness（原理底座）</h3>
          </div>
          <p style={{ margin: '0 0 14px', fontSize: 13.8, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
            想先打牢底座再读大型开源仓库？完整保留 <strong>Step 00–11 零框架手写教程</strong>（全部通过严格 TypeScript 编译验证）与 <strong>{HANDS_ON_LABS.length} 关单点机制 Lab</strong>，带你亲手跑通循环、工具、Hooks、压缩、后台任务、MCP 与 Eval。
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              className="btn-primary"
              style={{ padding: '7px 14px', fontSize: 13.5 }}
              onClick={() => onNavigate({ page: 'fundamentals', lessonId: FUNDAMENTAL_LESSONS[0]?.id })}
            >
              <BookOpen size={14} /> 从 Step 00 开始手写
            </button>
            <button
              className="btn-secondary"
              style={{ padding: '7px 14px', fontSize: 13.5 }}
              onClick={() => onNavigate({ page: 'labs', labId: HANDS_ON_LABS[0]?.id })}
            >
              <Code2 size={14} /> 进入 {HANDS_ON_LABS.length} 关 Lab
            </button>
          </div>
        </div>

        <div className="card" style={{ padding: '22px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <Archive size={18} color="var(--text-secondary)" />
            <h3 style={{ margin: 0, fontSize: 17.5 }}>历史文献、三家对比与知识图谱归档</h3>
          </div>
          <p style={{ margin: '0 0 14px', fontSize: 13.8, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
            保留站内已整理的 <strong>{ALL_ARTICLES.length} 篇一手公开文献与国内工程案例</strong>（OpenAI / Anthropic / Google / DeepSeek / 美团 / 蚂蚁 / 滴滴 / LangChain）、三家路线对比表与交互式知识图谱，作为背景字典随时查阅。
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              className="btn-secondary"
              style={{ padding: '7px 14px', fontSize: 13.5 }}
              onClick={() => onNavigate({ page: 'library' })}
            >
              浏览 {ALL_ARTICLES.length} 篇文献库
            </button>
            <button
              className="btn-secondary"
              style={{ padding: '7px 14px', fontSize: 13.5 }}
              onClick={() => onNavigate({ page: 'compare' })}
            >
              三家路线对比
            </button>
            <button
              className="btn-secondary"
              style={{ padding: '7px 14px', fontSize: 13.5 }}
              onClick={() => onNavigate({ page: 'roadmap' })}
            >
              知识图谱
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
