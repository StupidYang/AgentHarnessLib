import React, { useState } from 'react';
import { ArrowRight, ExternalLink, Star } from 'lucide-react';
import { DiagramRenderer } from '../components/DiagramRenderer';
import { CHRONOLOGICAL_ARTICLES } from '../data/articles';
import { ARTICLE_PUBLISHER_NAMES, TOPIC_LABELS } from '../data/meta';
import type { PageRoute, Vendor } from '../types';

const CORE_ARTICLES = CHRONOLOGICAL_ARTICLES.filter(({ vendor }) =>
  vendor === 'openai' || vendor === 'anthropic' || vendor === 'google'
);

interface Props {
  onNavigate: (route: PageRoute) => void;
}

const COMPARE_ROWS = [
  {
    dim: '核心隐喻',
    openai: '标准化运行时协议（Item / Turn / Thread）+ 仓库级机械约束',
    anthropic: '给 Agent 一台电脑（文件系统即上下文 + 独立验证器）',
    google: '上下文即编译视图（存储与视图分离）+ 递归自优化外骨骼',
  },
  {
    dim: '核心路线风格',
    openai: '围绕 Codex Harness 的工程化、协议化与官方托管平台化',
    anthropic: '把 Harness 拆解成从入门到前沿的全套方法论与实战教材',
    google: '系统编译视角（ADK）+ 开放世界递归自动演进（Harness²）',
  },
  {
    dim: '运行时与协议原语',
    openai: '双向 JSON-RPC App Server；Thread / Turn / Item；人机审批挂起恢复',
    anthropic: 'Claude Agent SDK；Gather → Act → Verify；确定性 Hooks & Deny Rules',
    google: 'ADK（Python/Java）确定性 Workflow + LLM 路由；A2A 跨框架协作',
  },
  {
    dim: '上下文与缓存治理',
    openai: '稳定工具前缀 + 跨长会话自动 Compaction + 推理链保留（ARC-AGI-3 压低 6x Token）',
    anthropic: 'Goldilocks 合适高度 + 旧工具输出清理 + 外部结构化笔记 + 子代理隔离',
    google: 'Sessions 存储与 Working Context 视图解耦；稳定前缀保 KV-Cache；Artifact 用完即卸',
  },
  {
    dim: '工具与 MCP 演进',
    openai: '按需加载 Tool Search + 托管沙箱 Programmatic Tool Calling',
    anthropic: 'ACI 防呆接口 + 用 Agent 优化工具 + Code Execution with MCP 沙箱过滤',
    google: 'MCP 工具抽象 + 长耗时异步操作（Long-Running Operations）状态机',
  },
  {
    dim: '长程、记忆与质量',
    openai: 'Plan-as-Code + 自定义 Linter / 架构测试防熵增 + Traces/Evals/Codex 闭环',
    anthropic: 'Initializer/Coding 接力 + 独立 Playwright Evaluator + Dreaming 记忆纠错闭环',
    google: 'RAG ≠ Memory + User/Session/App 三级记忆 + OpenTelemetry Trace + 路径评估',
  },
  {
    dim: '最值得优先精读',
    openai: 'Harness engineering + Unlocking the Codex harness + Agents API',
    anthropic: 'Effective context engineering + Code execution with MCP + Components of agent memory',
    google: 'Architecting efficient context-aware multi-agent framework + Harness²',
  },
  {
    dim: '工程落地参考价值',
    openai: '运行时协议设计、沙箱与人机审批流、企业代码库防熵增',
    anthropic: '工具设计、长程任务防烂尾、评测集搭建、记忆纠错闭环',
    google: '多 Agent 状态与视图隔离、KV-Cache 分区、自动化调优思路',
  },
];

export const ComparePage: React.FC<Props> = ({ onNavigate }) => {
  const [vendorFilter, setVendorFilter] = useState<'all' | Vendor>('all');

  const timelineItems =
    vendorFilter === 'all'
      ? CORE_ARTICLES
      : CORE_ARTICLES.filter((a) => a.vendor === vendorFilter);

  const openaiCount = CORE_ARTICLES.filter((a) => a.vendor === 'openai').length;
  const anthropicCount = CORE_ARTICLES.filter((a) => a.vendor === 'anthropic').length;
  const googleCount = CORE_ARTICLES.filter((a) => a.vendor === 'google').length;

  return (
    <div>
      <div className="section-head" style={{ marginTop: 0 }}>
        <div>
          <h2>OpenAI vs Anthropic vs Google：三大厂路线全景对比</h2>
          <p>对照站内已收录的三家一手资料，按运行时、上下文、工具和评测等维度梳理差异。</p>
        </div>
      </div>

      {/* Comparison Matrix */}
      <div className="table-wrap" style={{ marginBottom: 28 }}>
        <table>
          <thead>
            <tr>
              <th style={{ width: '16%' }}>对比维度</th>
              <th style={{ width: '28%', color: 'var(--openai)' }}>OpenAI（Codex 全栈）</th>
              <th style={{ width: '28%', color: 'var(--anthropic)' }}>Anthropic（方法论教材）</th>
              <th style={{ width: '28%', color: 'var(--google)' }}>Google（编译视角 + Harness²）</th>
            </tr>
          </thead>
          <tbody>
            {COMPARE_ROWS.map((row) => (
              <tr key={row.dim}>
                <td style={{ fontWeight: 700, color: 'var(--text)' }}>{row.dim}</td>
                <td>{row.openai}</td>
                <td>{row.anthropic}</td>
                <td>{row.google}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Enterprise Fusion Diagram */}
      <DiagramRenderer
        id="enterprise-fusion"
        title="企业级自研 Agent 平台：博采三家之长的四层融合架构"
        caption="如果要直接指导自研企业级 Agent 平台，优先啃：OpenAI App Server 原语 + Google ADK 编译视图与作用域隔离 + Anthropic Memory 与 Evals"
      />

      {/* Chronological Timeline */}
      <div className="section-head">
        <div>
          <h2>三家资料时间线（本站已收录 {CORE_ARTICLES.length} 篇）</h2>
          <p>按时间脉络还原行业如何从“Workflow vs Agent”一步步走到“托管平台、Dreaming 记忆与 Harness² 自演进”。</p>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {(
            [
              ['all', `全部三家 (${CORE_ARTICLES.length})`],
              ['openai', `OpenAI (${openaiCount})`],
              ['anthropic', `Anthropic (${anthropicCount})`],
              ['google', `Google (${googleCount})`],
            ] as ['all' | Vendor, string][]
          ).map(([val, label]) => (
            <button
              key={val}
              className={`chip ${vendorFilter === val ? 'active' : ''}`}
              onClick={() => setVendorFilter(val)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: 'relative', paddingLeft: 26, borderLeft: '2px solid var(--border-strong)', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {timelineItems.map((article) => (
          <div key={article.id} style={{ position: 'relative' }}>
            <span
              style={{
                position: 'absolute',
                left: -34,
                top: 20,
                width: 14,
                height: 14,
                borderRadius: '50%',
                background: `var(--${article.vendor})`,
                border: '3px solid var(--bg)',
              }}
            />
            <div className="card" style={{ padding: '16px 20px' }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 6 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5, fontWeight: 700, color: 'var(--text-muted)' }}>
                  {article.date}
                </span>
                <span className={`badge badge-${article.vendor}`}>
                  {ARTICLE_PUBLISHER_NAMES[article.vendor]}
                </span>
                {article.mustRead && (
                  <span className="badge badge-must">
                    <Star size={11} /> 优先精读
                  </span>
                )}
                {article.tags.slice(0, 3).map((t) => (
                  <span key={t} className="badge badge-neutral">
                    {TOPIC_LABELS[t]}
                  </span>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
                <div style={{ flex: '1 1 240px', minWidth: 0, overflowWrap: 'anywhere' }}>
                  <h3 style={{ margin: '0 0 3px', fontSize: 16.5 }}>{article.titleZh}</h3>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginBottom: 6 }}>
                    {article.titleEn}
                  </div>
                  <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)' }}>
                    {article.oneLiner}
                  </p>
                </div>

                <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noreferrer"
                    className="icon-btn"
                    style={{ textDecoration: 'none' }}
                  >
                    原文 <ExternalLink size={13} />
                  </a>
                  <button
                    className="btn-primary"
                    style={{ padding: '7px 13px', fontSize: 13 }}
                    onClick={() => onNavigate({ page: 'library', articleId: article.id })}
                  >
                    精讲 <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
