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
    dim: '架构设计重心',
    openai: '以标准化协议解耦运行时与多端界面，以仓库级自动化规则约束代理行为',
    anthropic: '以文件系统和代码沙箱承接长上下文与工具组合，以独立角色执行端到端验收',
    google: '以编译器管道分离会话存储与推理视图，以显式作用域管理多 Agent 状态与记忆',
  },
  {
    dim: '运行时与协议层',
    openai: 'Responses API 分层组装；双向 JSON-RPC App Server（Thread / Turn / Item）；协议级审批挂起与恢复',
    anthropic: 'Claude Agent SDK（Gather → Act → Verify 循环）；Pre/PostToolUse 确定性 Hooks 与权限规则',
    google: 'ADK 确定性 Workflow Agent（顺序 / 并行 / 循环）与 LLM 动态路由组合；A2A 跨框架协作协议',
  },
  {
    dim: '上下文与缓存策略',
    openai: '固定 instructions 与 tools 顺序保缓存；支持请求内自动压缩与 /responses/compact 显式压缩续跑',
    anthropic: '控制提示词抽象粒度；清理旧工具输出、维护外部结构化笔记，并用子 Agent 隔离局部探索历史',
    google: 'Sessions 事件存储与 Working Context 编译视图解耦；稳定前缀与动态后缀分区；大对象存为 Artifact 按需挂载',
  },
  {
    dim: '工具契约与 MCP 扩展',
    openai: '工具风险分级护栏；托管环境下支持按需 Tool Search 与沙箱代码化工具调用（Programmatic Tool Calling）',
    anthropic: '强调 ACI 工具防呆与基于 Trace 迭代接口；将大规模 MCP 映射为沙箱代码模块按需读取并本地过滤聚合',
    google: '统一 MCP 工具抽象；针对慢速外部任务提供长耗时异步操作（Long-Running Operations）句柄与回调机制',
  },
  {
    dim: '长程执行与记忆机制',
    openai: '执行计划入库版本化（Plan-as-Code）；跨轮保留关键推理状态以减少长程重复探索（如 ARC-AGI-3 实测）',
    anthropic: 'Initializer + Coding Agent 跨窗口接力（JSON 特性清单 + 原子提交）；四层持久记忆与离线 Dreaming 整理',
    google: '严格区分 Session（会话事件）、State（当前工作态）与 Memory（跨会话检索），并与静态 RAG 知识库解耦',
  },
  {
    dim: '评测、验证与调优',
    openai: '自定义 Linter 与架构依赖测试左移拦截；串联线上 Trace、回归 Eval 与 Codex 自动生成修复补丁',
    anthropic: '20–50 个真实失败用例冷启动，区分 pass@k 与 pass^k；拆分独立 Evaluator 挂 Playwright MCP 黑盒验收',
    google: 'ADK 内置工具调用轨迹（Trajectory）与结果评估；接入 OpenTelemetry 追踪；Harness² 探索 8 组件递归调优',
  },
  {
    dim: '代表性公开资料',
    openai: 'Unrolling / Unlocking the Codex harness、Harness engineering、Introducing the Agents API',
    anthropic: 'Building effective agents、Effective context engineering、Code execution with MCP、Components of agent memory',
    google: 'Architecting efficient context-aware multi-agent framework、Conversational Context、Harness²',
  },
  {
    dim: '适用场景与选型参考',
    openai: '自研多端共用的无头 Agent 服务、设计人机审批挂起协议、治理 AI 高频提交的大型代码仓库',
    anthropic: '打磨高可靠编码与通用 Agent 工具集、治理多 MCP 接入 Token 膨胀、设计长任务交接与独立验收',
    google: '构建异构多 Agent 协作系统、精细优化高并发推理 KV-Cache 命中率、规划多级会话状态与可观测体系',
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
          <h2>OpenAI、Anthropic 与 Google：技术路线横向对比</h2>
          <p>基于站内收录的三家一手公开资料，按运行时协议、上下文治理、工具扩展、长程验证与适用场景梳理异同。</p>
        </div>
      </div>

      {/* Comparison Matrix */}
      <div className="table-wrap" style={{ marginBottom: 28 }}>
        <table>
          <thead>
            <tr>
              <th style={{ width: '16%' }}>对比维度</th>
              <th style={{ width: '28%', color: 'var(--openai)' }}>OpenAI（Codex 运行时与托管栈）</th>
              <th style={{ width: '28%', color: 'var(--anthropic)' }}>Anthropic（Claude Code 与 SDK 实践）</th>
              <th style={{ width: '28%', color: 'var(--google)' }}>Google（ADK 架构与递归调优研究）</th>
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
        title="企业级 Agent 平台：综合三家实践的四层参考架构"
        caption="参考组合思路：协议与多端解耦借鉴 OpenAI App Server，状态存储与编译视图参考 Google ADK，工具治理、独立验收与评测闭环参考 Anthropic 实践"
      />

      {/* Chronological Timeline */}
      <div className="section-head">
        <div>
          <h2>三家公开资料时间线（已收录 {CORE_ARTICLES.length} 篇）</h2>
          <p>按发布与核对时间排列，观察行业重心如何从单轮编排逐步延伸到协议原语、上下文编译、独立验收与组件化调优。</p>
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
                    {article.licensedTranslation ? '译文' : '导读'} <ArrowRight size={14} />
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
