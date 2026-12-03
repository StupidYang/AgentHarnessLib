import React from 'react';
import type { DiagramId } from '../types';

export const DIAGRAM_COUNT = 19;

interface Props {
  id: DiagramId;
  caption?: string;
  title?: string;
}

const ArrowDefs = () => (
  <defs>
    <marker
      id="arrow-muted"
      viewBox="0 0 10 10"
      refX="8"
      refY="5"
      markerWidth="6"
      markerHeight="6"
      orient="auto-start-reverse"
    >
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--text-muted)" />
    </marker>
    <marker
      id="arrow-accent"
      viewBox="0 0 10 10"
      refX="8"
      refY="5"
      markerWidth="6"
      markerHeight="6"
      orient="auto-start-reverse"
    >
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
    </marker>
    <marker
      id="arrow-openai"
      viewBox="0 0 10 10"
      refX="8"
      refY="5"
      markerWidth="6"
      markerHeight="6"
      orient="auto-start-reverse"
    >
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--openai)" />
    </marker>
    <marker
      id="arrow-anthropic"
      viewBox="0 0 10 10"
      refX="8"
      refY="5"
      markerWidth="6"
      markerHeight="6"
      orient="auto-start-reverse"
    >
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--anthropic)" />
    </marker>
    <marker
      id="arrow-google"
      viewBox="0 0 10 10"
      refX="8"
      refY="5"
      markerWidth="6"
      markerHeight="6"
      orient="auto-start-reverse"
    >
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--google)" />
    </marker>
  </defs>
);

function renderSvg(id: DiagramId): React.ReactNode {
  switch (id) {
    case 'harness-anatomy':
      return (
        <svg viewBox="0 0 820 340" width="820" height="340" role="img" aria-label="Agent Harness 全景解剖图">
          <ArrowDefs />
          {/* Outer Harness Shell */}
          <rect x="20" y="16" width="780" height="308" rx="16" fill="var(--bg-elevated)" stroke="var(--accent)" strokeWidth="2" strokeDasharray="6 4" />
          <text x="40" y="42" fill="var(--accent)" fontSize="13" fontWeight="700">AGENT HARNESS（确定性运行时控制面 / 外骨骼系统）</text>

          {/* Top 3 modules */}
          <rect x="40" y="60" width="225" height="72" rx="10" fill="var(--openai-soft)" stroke="var(--openai-border)" strokeWidth="1.5" />
          <text x="56" y="84" fill="var(--openai)" fontSize="13" fontWeight="700">1. 执行循环与协议层</text>
          <text x="56" y="104" fill="var(--text-secondary)" fontSize="11.5">Thread / Turn / Item 状态机</text>
          <text x="56" y="121" fill="var(--text-muted)" fontSize="11">流式事件 · 审批挂起 · 退出熔断</text>

          <rect x="297" y="60" width="225" height="72" rx="10" fill="var(--google-soft)" stroke="var(--google-border)" strokeWidth="1.5" />
          <text x="313" y="84" fill="var(--google)" fontSize="13" fontWeight="700">2. 上下文编译与缓存</text>
          <text x="313" y="104" fill="var(--text-secondary)" fontSize="11.5">持久存储 ↔ 工作视图解耦</text>
          <text x="313" y="121" fill="var(--text-muted)" fontSize="11">KV-Cache 稳定前缀 · Compaction</text>

          <rect x="554" y="60" width="226" height="72" rx="10" fill="var(--anthropic-soft)" stroke="var(--anthropic-border)" strokeWidth="1.5" />
          <text x="570" y="84" fill="var(--anthropic)" fontSize="13" fontWeight="700">3. 工具契约与沙箱（ACI）</text>
          <text x="570" y="104" fill="var(--text-secondary)" fontSize="11.5">Tool Search · 代码化调用</text>
          <text x="570" y="121" fill="var(--text-muted)" fontSize="11">权限隔离 · 沙箱脚本聚合</text>

          {/* Center Model Core */}
          <rect x="245" y="152" width="330" height="60" rx="30" fill="var(--accent)" />
          <text x="410" y="178" textAnchor="middle" fill="#ffffff" fontSize="15" fontWeight="800">基础大模型（Foundation Model）</text>
          <text x="410" y="198" textAnchor="middle" fill="rgba(255,255,255,0.88)" fontSize="11.5">概率性推理与规划核心（本身无状态、无权限、无验证）</text>

          {/* Bottom 3 modules */}
          <rect x="40" y="232" width="225" height="72" rx="10" fill="var(--anthropic-soft)" stroke="var(--anthropic-border)" strokeWidth="1.5" />
          <text x="56" y="256" fill="var(--anthropic)" fontSize="13" fontWeight="700">4. 记忆与外部状态锚定</text>
          <text x="56" y="276" fill="var(--text-secondary)" fontSize="11.5">Git / 特性清单 / Dreaming</text>
          <text x="56" y="293" fill="var(--text-muted)" fontSize="11">User/Session/App 三级记忆</text>

          <rect x="297" y="232" width="225" height="72" rx="10" fill="var(--openai-soft)" stroke="var(--openai-border)" strokeWidth="1.5" />
          <text x="313" y="256" fill="var(--openai)" fontSize="13" fontWeight="700">5. 机械护栏与独立验证</text>
          <text x="313" y="276" fill="var(--text-secondary)" fontSize="11.5">Linter / Hooks / Deny Rules</text>
          <text x="313" y="293" fill="var(--text-muted)" fontSize="11">Playwright E2E 独立验收</text>

          <rect x="554" y="232" width="226" height="72" rx="10" fill="var(--google-soft)" stroke="var(--google-border)" strokeWidth="1.5" />
          <text x="570" y="256" fill="var(--google)" fontSize="13" fontWeight="700">6. 评测、Trace 与自演进</text>
          <text x="570" y="276" fill="var(--text-secondary)" fontSize="11.5">Traces → Evals 回归飞轮</text>
          <text x="570" y="293" fill="var(--text-muted)" fontSize="11">Harness² 8 组件自动优化</text>

          {/* Connectors */}
          <line x1="152" y1="132" x2="290" y2="152" stroke="var(--text-muted)" strokeWidth="1.5" markerEnd="url(#arrow-muted)" />
          <line x1="410" y1="132" x2="410" y2="150" stroke="var(--text-muted)" strokeWidth="1.5" markerEnd="url(#arrow-muted)" />
          <line x1="667" y1="132" x2="530" y2="152" stroke="var(--text-muted)" strokeWidth="1.5" markerEnd="url(#arrow-muted)" />
          <line x1="290" y1="212" x2="152" y2="232" stroke="var(--text-muted)" strokeWidth="1.5" markerEnd="url(#arrow-muted)" />
          <line x1="410" y1="212" x2="410" y2="230" stroke="var(--text-muted)" strokeWidth="1.5" markerEnd="url(#arrow-muted)" />
          <line x1="530" y1="212" x2="667" y2="232" stroke="var(--text-muted)" strokeWidth="1.5" markerEnd="url(#arrow-muted)" />
        </svg>
      );

    case 'openai-codex-loop':
      return (
        <svg viewBox="0 0 820 270" width="820" height="270" role="img" aria-label="OpenAI Codex Agent Loop">
          <ArrowDefs />
          {/* Step 1: Assemble */}
          <rect x="20" y="34" width="185" height="160" rx="12" fill="var(--bg-elevated)" stroke="var(--openai)" strokeWidth="1.8" />
          <text x="34" y="58" fill="var(--openai)" fontSize="13" fontWeight="700">1. Responses API 组装</text>
          <rect x="34" y="72" width="157" height="32" rx="6" fill="var(--openai-soft)" />
          <text x="44" y="92" fill="var(--text)" fontSize="11.5" fontWeight="600">instructions（系统指令）</text>
          <rect x="34" y="110" width="157" height="32" rx="6" fill="var(--openai-soft)" />
          <text x="44" y="130" fill="var(--text)" fontSize="11.5" fontWeight="600">tools（稳定有序 Schema）</text>
          <rect x="34" y="148" width="157" height="34" rx="6" fill="var(--bg-subtle)" />
          <text x="44" y="169" fill="var(--text-secondary)" fontSize="11">input + 沙箱权限模板</text>

          <line x1="205" y1="114" x2="245" y2="114" stroke="var(--openai)" strokeWidth="2" markerEnd="url(#arrow-openai)" />

          {/* Step 2: Model Stream */}
          <rect x="250" y="58" width="155" height="112" rx="12" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.8" />
          <text x="327" y="86" textAnchor="middle" fill="var(--accent)" fontSize="13" fontWeight="700">2. 模型流式推理</text>
          <text x="327" y="108" textAnchor="middle" fill="var(--text-secondary)" fontSize="11.5">SSE 增量输出文本</text>
          <text x="327" y="128" textAnchor="middle" fill="var(--text-secondary)" fontSize="11.5">+ 推理摘要</text>
          <text x="327" y="148" textAnchor="middle" fill="var(--text)" fontSize="11.5" fontWeight="600">+ function_call</text>

          <line x1="405" y1="114" x2="445" y2="114" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-accent)" />

          {/* Step 3: Guardrail & Approval */}
          <rect x="450" y="58" width="155" height="112" rx="12" fill="var(--warn-bg)" stroke="var(--warn-border)" strokeWidth="1.8" />
          <text x="527" y="86" textAnchor="middle" fill="var(--warn-text)" fontSize="13" fontWeight="700">3. 权限与护栏检查</text>
          <text x="527" y="108" textAnchor="middle" fill="var(--text-secondary)" fontSize="11.5">角色优先级校验</text>
          <text x="527" y="128" textAnchor="middle" fill="var(--text-secondary)" fontSize="11.5">高危命令触发人工审批</text>
          <text x="527" y="148" textAnchor="middle" fill="var(--text-muted)" fontSize="11">循环上限 / 熔断检测</text>

          <line x1="605" y1="114" x2="645" y2="114" stroke="var(--openai)" strokeWidth="2" markerEnd="url(#arrow-openai)" />

          {/* Step 4: Sandbox */}
          <rect x="650" y="58" width="150" height="112" rx="12" fill="var(--bg-elevated)" stroke="var(--openai)" strokeWidth="1.8" />
          <text x="725" y="86" textAnchor="middle" fill="var(--openai)" fontSize="13" fontWeight="700">4. 沙箱工具执行</text>
          <text x="725" y="108" textAnchor="middle" fill="var(--text-secondary)" fontSize="11.5">Shell / Patch / MCP</text>
          <text x="725" y="128" textAnchor="middle" fill="var(--text-secondary)" fontSize="11.5">捕获 stdout / stderr</text>
          <text x="725" y="148" textAnchor="middle" fill="var(--text)" fontSize="11" fontWeight="600">function_call_output</text>

          {/* Return loop */}
          <path d="M 725 170 L 725 232 L 112 232 L 112 198" fill="none" stroke="var(--openai)" strokeWidth="2" strokeDasharray="5 4" markerEnd="url(#arrow-openai)" />
          <rect x="305" y="217" width="235" height="28" rx="14" fill="var(--openai-soft)" stroke="var(--openai-border)" />
          <text x="422" y="235" textAnchor="middle" fill="var(--openai)" fontSize="11.5" fontWeight="700">追加观察结果 → 下一轮循环（直至无工具调用）</text>
        </svg>
      );

    case 'openai-app-server':
      return (
        <svg viewBox="0 0 820 310" width="820" height="310" role="img" aria-label="Codex App Server 原语与协议">
          <ArrowDefs />
          {/* Left: Clients */}
          <rect x="20" y="34" width="155" height="236" rx="12" fill="var(--bg-elevated)" stroke="var(--border-strong)" strokeWidth="1.5" />
          <text x="97" y="60" textAnchor="middle" fill="var(--text)" fontSize="13" fontWeight="700">多端薄客户端</text>
          <rect x="38" y="78" width="119" height="38" rx="8" fill="var(--bg-subtle)" />
          <text x="97" y="101" textAnchor="middle" fill="var(--text-secondary)" fontSize="12">Codex CLI</text>
          <rect x="38" y="128" width="119" height="38" rx="8" fill="var(--bg-subtle)" />
          <text x="97" y="151" textAnchor="middle" fill="var(--text-secondary)" fontSize="12">VS Code / IDE</text>
          <rect x="38" y="178" width="119" height="38" rx="8" fill="var(--bg-subtle)" />
          <text x="97" y="201" textAnchor="middle" fill="var(--text-secondary)" fontSize="12">Desktop / Web</text>
          <text x="97" y="246" textAnchor="middle" fill="var(--text-muted)" fontSize="11">仅负责渲染与审批交互</text>

          {/* Bi-directional JSON-RPC */}
          <line x1="175" y1="125" x2="265" y2="125" stroke="var(--openai)" strokeWidth="2" markerEnd="url(#arrow-openai)" />
          <line x1="265" y1="168" x2="175" y2="168" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-accent)" />
          <text x="220" y="114" textAnchor="middle" fill="var(--openai)" fontSize="11" fontWeight="700">双向 JSON-RPC</text>
          <text x="220" y="186" textAnchor="middle" fill="var(--accent)" fontSize="10.5">流式事件 / 审批弹窗</text>

          {/* Right: App Server Primitives */}
          <rect x="272" y="24" width="528" height="260" rx="14" fill="var(--openai-soft)" stroke="var(--openai)" strokeWidth="1.8" />
          <text x="292" y="50" fill="var(--openai)" fontSize="13.5" fontWeight="800">Codex App Server（持久化状态机与运行时原语）</text>

          {/* Thread */}
          <rect x="292" y="66" width="488" height="198" rx="10" fill="var(--bg-elevated)" stroke="var(--openai-border)" strokeWidth="1.5" />
          <text x="310" y="90" fill="var(--text)" fontSize="13" fontWeight="700">Thread（可持久化恢复、回滚与分叉 Fork 的会话容器）</text>

          {/* Turn */}
          <rect x="310" y="104" width="452" height="142" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
          <text x="326" y="126" fill="var(--text)" fontSize="12.5" fontWeight="700">Turn（单次用户请求驱动的完整任务周期）</text>

          {/* Items */}
          <rect x="326" y="140" width="132" height="88" rx="8" fill="var(--bg-elevated)" stroke="var(--accent-border)" />
          <text x="392" y="162" textAnchor="middle" fill="var(--accent)" fontSize="12" fontWeight="700">Item: Reasoning</text>
          <text x="392" y="182" textAnchor="middle" fill="var(--text-muted)" fontSize="10.5">started → delta</text>
          <text x="392" y="198" textAnchor="middle" fill="var(--text-muted)" fontSize="10.5">→ completed</text>

          <rect x="470" y="140" width="142" height="88" rx="8" fill="var(--warn-bg)" stroke="var(--warn-border)" />
          <text x="541" y="162" textAnchor="middle" fill="var(--warn-text)" fontSize="12" fontWeight="700">Item: Approval</text>
          <text x="541" y="182" textAnchor="middle" fill="var(--text-secondary)" fontSize="10.5">挂起 Turn 等待确认</text>
          <text x="541" y="198" textAnchor="middle" fill="var(--text-secondary)" fontSize="10.5">批准后无缝续跑</text>

          <rect x="624" y="140" width="124" height="88" rx="8" fill="var(--bg-elevated)" stroke="var(--openai-border)" />
          <text x="686" y="162" textAnchor="middle" fill="var(--openai)" fontSize="12" fontWeight="700">Item: Tool/Diff</text>
          <text x="686" y="182" textAnchor="middle" fill="var(--text-muted)" fontSize="10.5">命令输出流式回传</text>
          <text x="686" y="198" textAnchor="middle" fill="var(--text-muted)" fontSize="10.5">写入事件日志</text>
        </svg>
      );

    case 'openai-repo-guardrails':
      return (
        <svg viewBox="0 0 820 270" width="820" height="270" role="img" aria-label="仓库级机械约束闭环">
          <ArrowDefs />
          <rect x="20" y="26" width="220" height="216" rx="12" fill="var(--bg-elevated)" stroke="var(--border-strong)" strokeWidth="1.5" />
          <text x="38" y="54" fill="var(--text)" fontSize="13.5" fontWeight="700">代码库一等公民上下文</text>
          <rect x="38" y="70" width="184" height="44" rx="8" fill="var(--openai-soft)" />
          <text x="48" y="89" fill="var(--openai)" fontSize="12" fontWeight="700">极简 AGENTS.md / CLAUDE.md</text>
          <text x="48" y="106" fill="var(--text-muted)" fontSize="10.5">只做目录索引，拒绝巨型腐烂 Prompt</text>
          <rect x="38" y="124" width="184" height="44" rx="8" fill="var(--accent-soft)" />
          <text x="48" y="143" fill="var(--accent)" fontSize="12" fontWeight="700">Plan-as-Code（计划入库）</text>
          <text x="48" y="160" fill="var(--text-muted)" fontSize="10.5">需求拆解与进度随 Git 演进</text>
          <rect x="38" y="178" width="184" height="44" rx="8" fill="var(--bg-subtle)" />
          <text x="48" y="197" fill="var(--text)" fontSize="12" fontWeight="700">按模块拆分的 docs/</text>
          <text x="48" y="214" fill="var(--text-muted)" fontSize="10.5">按需读取，保持上下文高信噪比</text>

          <line x1="240" y1="134" x2="286" y2="134" stroke="var(--openai)" strokeWidth="2" markerEnd="url(#arrow-openai)" />

          {/* Agent */}
          <rect x="292" y="76" width="170" height="116" rx="12" fill="var(--openai-soft)" stroke="var(--openai)" strokeWidth="2" />
          <text x="377" y="110" textAnchor="middle" fill="var(--openai)" fontSize="14" fontWeight="800">编码 Agent</text>
          <text x="377" y="134" textAnchor="middle" fill="var(--text-secondary)" fontSize="11.5">写代码 · 开 PR</text>
          <text x="377" y="154" textAnchor="middle" fill="var(--text-secondary)" fontSize="11.5">修构建 · 回应 Review</text>
          <text x="377" y="176" textAnchor="middle" fill="var(--text-muted)" fontSize="10.5">在机械边界内自主闭环</text>

          <line x1="462" y1="112" x2="516" y2="112" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-accent)" />

          {/* Mechanical Guardrails */}
          <rect x="522" y="26" width="276" height="216" rx="12" fill="var(--warn-bg)" stroke="var(--warn-border)" strokeWidth="1.8" />
          <text x="542" y="54" fill="var(--warn-text)" fontSize="13.5" fontWeight="700">确定性机械护栏（防熵增）</text>
          <rect x="540" y="70" width="240" height="44" rx="8" fill="var(--bg-elevated)" stroke="var(--border)" />
          <text x="552" y="89" fill="var(--text)" fontSize="12" fontWeight="700">自定义 Linter + 架构依赖测试</text>
          <text x="552" y="106" fill="var(--text-muted)" fontSize="10.5">报错文案自带修复指南，直接教 Agent 改</text>
          <rect x="540" y="124" width="240" height="44" rx="8" fill="var(--bg-elevated)" stroke="var(--border)" />
          <text x="552" y="143" fill="var(--text)" fontSize="12" fontWeight="700">Hooks & Deny Rules</text>
          <text x="552" y="160" fill="var(--text-muted)" fontSize="10.5">硬拦截危险命令，提交前强制跑测试</text>
          <rect x="540" y="178" width="240" height="44" rx="8" fill="var(--bg-elevated)" stroke="var(--border)" />
          <text x="552" y="197" fill="var(--text)" fontSize="12" fontWeight="700">定期后台架构 GC Agent</text>
          <text x="552" y="214" fill="var(--text-muted)" fontSize="10.5">持续清理重复代码与陈旧规范</text>

          <path d="M 522 162 L 466 162" fill="none" stroke="var(--anthropic)" strokeWidth="2" strokeDasharray="5 3" markerEnd="url(#arrow-anthropic)" />
          <text x="492" y="180" textAnchor="middle" fill="var(--anthropic)" fontSize="10.5" fontWeight="700">打回自修</text>
        </svg>
      );

    case 'openai-improvement-loop':
      return (
        <svg viewBox="0 0 820 265" width="820" height="265" role="img" aria-label="OpenAI Traces Evals Codex 改进闭环">
          <ArrowDefs />
          <rect x="20" y="20" width="780" height="225" rx="14" fill="var(--bg-elevated)" stroke="var(--openai)" strokeWidth="1.8" />
          <text x="40" y="48" fill="var(--openai)" fontSize="14" fontWeight="800">OpenAI Cookbook：Traces → Evals → Codex 自动化改进闭环</text>

          <rect x="40" y="70" width="165" height="96" rx="10" fill="var(--openai-soft)" stroke="var(--openai-border)" />
          <text x="122" y="96" textAnchor="middle" fill="var(--openai)" fontSize="12.5" fontWeight="700">1. 采集生产 Traces</text>
          <text x="122" y="118" textAnchor="middle" fill="var(--text-secondary)" fontSize="11">Agents SDK 自动记录</text>
          <text x="122" y="136" textAnchor="middle" fill="var(--text-secondary)" fontSize="11">工具入参 / 输出 / 耗时</text>
          <text x="122" y="154" textAnchor="middle" fill="var(--text-muted)" fontSize="10.5">聚类高频失败切片</text>

          <line x1="205" y1="118" x2="238" y2="118" stroke="var(--openai)" strokeWidth="2" markerEnd="url(#arrow-openai)" />

          <rect x="242" y="70" width="165" height="96" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
          <text x="324" y="96" textAnchor="middle" fill="var(--text)" fontSize="12.5" fontWeight="700">2. 固化为 Eval 用例</text>
          <text x="324" y="118" textAnchor="middle" fill="var(--text-secondary)" fontSize="11">失败 Trace 转最小复现</text>
          <text x="324" y="136" textAnchor="middle" fill="var(--text-secondary)" fontSize="11">编写确定性断言 / Judge</text>
          <text x="324" y="154" textAnchor="middle" fill="var(--text-muted)" fontSize="10.5">建立持续回归基线</text>

          <line x1="407" y1="118" x2="440" y2="118" stroke="var(--openai)" strokeWidth="2" markerEnd="url(#arrow-openai)" />

          <rect x="444" y="70" width="165" height="96" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" />
          <text x="526" y="96" textAnchor="middle" fill="var(--accent)" fontSize="12.5" fontWeight="700">3. Codex 自动修复</text>
          <text x="526" y="118" textAnchor="middle" fill="var(--text-secondary)" fontSize="11">读取失败 Trace + 源码</text>
          <text x="526" y="136" textAnchor="middle" fill="var(--text-secondary)" fontSize="11">改 Prompt / 工具 / 编排</text>
          <text x="526" y="154" textAnchor="middle" fill="var(--text-muted)" fontSize="10.5">生成可审查 PR 补丁</text>

          <line x1="609" y1="118" x2="642" y2="118" stroke="var(--openai)" strokeWidth="2" markerEnd="url(#arrow-openai)" />

          <rect x="646" y="70" width="134" height="96" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" />
          <text x="713" y="96" textAnchor="middle" fill="var(--ok-text)" fontSize="12.5" fontWeight="700">4. 回归门禁放行</text>
          <text x="713" y="118" textAnchor="middle" fill="var(--text-secondary)" fontSize="11">全量 Eval 跑绿</text>
          <text x="713" y="136" textAnchor="middle" fill="var(--text-secondary)" fontSize="11">确认旧错修好</text>
          <text x="713" y="154" textAnchor="middle" fill="var(--text-muted)" fontSize="10.5">且无能力回退</text>

          <path d="M 713 166 L 713 216 L 122 216 L 122 170" fill="none" stroke="var(--openai)" strokeWidth="1.8" strokeDasharray="5 3" markerEnd="url(#arrow-openai)" />
          <rect x="305" y="201" width="230" height="26" rx="13" fill="var(--openai-soft)" stroke="var(--openai-border)" />
          <text x="420" y="218" textAnchor="middle" fill="var(--openai)" fontSize="11" fontWeight="700">基于真实证据持续迭代（替代凭感觉改提示词）</text>
        </svg>
      );

    case 'openai-arc-benchmark':
      return (
        <svg viewBox="0 0 820 260" width="820" height="260" role="img" aria-label="ARC-AGI-3 实测数据对比">
          {/* Left Chart: Score */}
          <rect x="20" y="20" width="375" height="220" rx="12" fill="var(--bg-elevated)" stroke="var(--border)" strokeWidth="1.5" />
          <text x="42" y="50" fill="var(--text)" fontSize="14" fontWeight="700">ARC-AGI-3 公开集得分（同一模型：GPT-5.6 Sol）</text>
          <text x="42" y="70" fill="var(--text-muted)" fontSize="11.5">固定模型权重，仅启用跨步推理保留 + 上下文 Compaction</text>

          <text x="42" y="114" fill="var(--text-secondary)" fontSize="12" fontWeight="600">默认评测 Harness（丢弃跨步推理 + 滚动截断）</text>
          <rect x="42" y="124" width="110" height="28" rx="6" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
          <text x="162" y="143" fill="var(--text-secondary)" fontSize="13" fontWeight="700">13.3%</text>

          <text x="42" y="178" fill="var(--openai)" fontSize="12" fontWeight="700">启用 Codex Harness（保留推理 + 摘要压缩）</text>
          <rect x="42" y="188" width="295" height="30" rx="6" fill="var(--openai)" />
          <text x="346" y="208" fill="var(--openai)" fontSize="14" fontWeight="800">38.3%</text>
          <text x="190" y="208" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="700">≈ 2.88× 得分提升</text>

          {/* Right Chart: Token */}
          <rect x="420" y="20" width="380" height="220" rx="12" fill="var(--bg-elevated)" stroke="var(--border)" strokeWidth="1.5" />
          <text x="442" y="50" fill="var(--text)" fontSize="14" fontWeight="700">输出 Token 消耗对比</text>
          <text x="442" y="70" fill="var(--text-muted)" fontSize="11.5">减少跨步失忆与重复无效试探，准确率提高同时降低开销</text>

          <text x="442" y="114" fill="var(--text-secondary)" fontSize="12" fontWeight="600">默认评测基线（6.0×）</text>
          <rect x="442" y="124" width="320" height="28" rx="6" fill="var(--anthropic-soft)" stroke="var(--anthropic-border)" />
          <text x="602" y="143" textAnchor="middle" fill="var(--anthropic)" fontSize="12" fontWeight="700">跨步遗忘导致反复重建假设与无效探索</text>

          <text x="442" y="178" fill="var(--accent)" fontSize="12" fontWeight="700">启用 Codex Harness 后（1.0×）</text>
          <rect x="442" y="188" width="54" height="30" rx="6" fill="var(--accent)" />
          <text x="508" y="208" fill="var(--accent)" fontSize="14" fontWeight="800">输出 Token 降至约 1/6</text>
        </svg>
      );

    case 'openai-agents-api':
      return (
        <svg viewBox="0 0 820 265" width="820" height="265" role="img" aria-label="OpenAI Agents API 四大基础设施能力">
          <rect x="20" y="18" width="780" height="228" rx="14" fill="var(--bg-elevated)" stroke="var(--openai)" strokeWidth="1.8" />
          <text x="40" y="46" fill="var(--openai)" fontSize="14" fontWeight="800">OpenAI Agents API（官方托管版 Codex Harness 基础设施层）</text>

          <rect x="40" y="66" width="175" height="156" rx="10" fill="var(--openai-soft)" stroke="var(--openai-border)" />
          <text x="54" y="92" fill="var(--openai)" fontSize="13" fontWeight="700">1. 自动上下文压缩</text>
          <text x="54" y="112" fill="var(--text-muted)" fontSize="11">Auto Compaction</text>
          <text x="54" y="138" fill="var(--text-secondary)" fontSize="11.5">长会话逼近阈值时</text>
          <text x="54" y="156" fill="var(--text-secondary)" fontSize="11.5">平台自动无感折叠历史</text>
          <text x="54" y="174" fill="var(--text-secondary)" fontSize="11.5">无需业务手写总结</text>

          <rect x="228" y="66" width="175" height="156" rx="10" fill="var(--google-soft)" stroke="var(--google-border)" />
          <text x="242" y="92" fill="var(--google)" fontSize="13" fontWeight="700">2. 按需 Tool Search</text>
          <text x="242" y="112" fill="var(--text-muted)" fontSize="11">KV-Cache Friendly</text>
          <text x="242" y="138" fill="var(--text-secondary)" fontSize="11.5">海量工具懒加载检索</text>
          <text x="242" y="156" fill="var(--text-secondary)" fontSize="11.5">避免 Schema 撑爆前缀</text>
          <text x="242" y="174" fill="var(--text-secondary)" fontSize="11.5">保护前缀缓存命中率</text>

          <rect x="416" y="66" width="175" height="156" rx="10" fill="var(--anthropic-soft)" stroke="var(--anthropic-border)" />
          <text x="430" y="92" fill="var(--anthropic)" fontSize="13" fontWeight="700">3. 代码化工具调用</text>
          <text x="430" y="112" fill="var(--text-muted)" fontSize="11">Programmatic Calling</text>
          <text x="430" y="138" fill="var(--text-secondary)" fontSize="11.5">模型写脚本在沙箱内</text>
          <text x="430" y="156" fill="var(--text-secondary)" fontSize="11.5">并发拉取并过滤大结果</text>
          <text x="430" y="174" fill="var(--text-secondary)" fontSize="11.5">只回传精简高信号结论</text>

          <rect x="604" y="66" width="176" height="156" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" />
          <text x="618" y="92" fill="var(--accent)" fontSize="13" fontWeight="700">4. 独立子 Agent 并行</text>
          <text x="618" y="112" fill="var(--text-muted)" fontSize="11">Isolated Subagents</text>
          <text x="618" y="138" fill="var(--text-secondary)" fontSize="11.5">一键扇出干净上下文</text>
          <text x="618" y="156" fill="var(--text-secondary)" fontSize="11.5">子任务并行探索不互扰</text>
          <text x="618" y="174" fill="var(--text-secondary)" fontSize="11.5">主窗口仅汇总最终结果</text>
        </svg>
      );

    case 'anthropic-workflow-vs-agent':
      return (
        <svg viewBox="0 0 820 275" width="820" height="275" role="img" aria-label="Workflow vs Agent 对比">
          <ArrowDefs />
          {/* Left: Workflows */}
          <rect x="20" y="20" width="410" height="235" rx="12" fill="var(--bg-elevated)" stroke="var(--border-strong)" strokeWidth="1.5" />
          <text x="40" y="48" fill="var(--text)" fontSize="14" fontWeight="700">Workflows（代码预定义控制流 · 确定性高）</text>
          <text x="40" y="68" fill="var(--text-muted)" fontSize="11.5">适用：步骤清晰、成本敏感、强合规场景（优先选用）</text>

          <rect x="40" y="86" width="175" height="44" rx="8" fill="var(--bg-subtle)" />
          <text x="52" y="105" fill="var(--text)" fontSize="12" fontWeight="700">1. Prompt Chaining</text>
          <text x="52" y="121" fill="var(--text-muted)" fontSize="10.5">分步流水线 + 中间门禁</text>

          <rect x="235" y="86" width="175" height="44" rx="8" fill="var(--bg-subtle)" />
          <text x="247" y="105" fill="var(--text)" fontSize="12" fontWeight="700">2. Routing</text>
          <text x="247" y="121" fill="var(--text-muted)" fontSize="10.5">先意图分类再定向路由</text>

          <rect x="40" y="140" width="175" height="44" rx="8" fill="var(--bg-subtle)" />
          <text x="52" y="159" fill="var(--text)" fontSize="12" fontWeight="700">3. Parallelization</text>
          <text x="52" y="175" fill="var(--text-muted)" fontSize="10.5">分片并发 / 多路投票</text>

          <rect x="235" y="140" width="175" height="44" rx="8" fill="var(--bg-subtle)" />
          <text x="247" y="159" fill="var(--text)" fontSize="12" fontWeight="700">4. Orchestrator-Workers</text>
          <text x="247" y="175" fill="var(--text-muted)" fontSize="10.5">动态拆任务派发汇总</text>

          <rect x="40" y="194" width="370" height="44" rx="8" fill="var(--anthropic-soft)" stroke="var(--anthropic-border)" />
          <text x="54" y="213" fill="var(--anthropic)" fontSize="12" fontWeight="700">5. Evaluator-Optimizer（生成 ↔ 评估反馈迭代）</text>
          <text x="54" y="229" fill="var(--text-secondary)" fontSize="10.5">明确评分标准下的高质量打磨模式</text>

          {/* Right: Autonomous Agent */}
          <rect x="455" y="20" width="345" height="235" rx="12" fill="var(--anthropic-soft)" stroke="var(--anthropic)" strokeWidth="1.8" />
          <text x="475" y="48" fill="var(--anthropic)" fontSize="14" fontWeight="700">Autonomous Agent（模型自主循环）</text>
          <text x="475" y="68" fill="var(--text-secondary)" fontSize="11.5">适用：步数不可预测的开放探索（如修 Bug）</text>

          <rect x="520" y="92" width="215" height="44" rx="10" fill="var(--bg-elevated)" stroke="var(--anthropic)" />
          <text x="627" y="119" textAnchor="middle" fill="var(--text)" fontSize="12.5" fontWeight="700">LLM 动态规划与决策</text>

          <line x1="627" y1="136" x2="627" y2="174" stroke="var(--anthropic)" strokeWidth="2" markerEnd="url(#arrow-anthropic)" />
          <text x="675" y="160" fill="var(--anthropic)" fontSize="11" fontWeight="600">Action (ACI)</text>

          <rect x="520" y="178" width="215" height="50" rx="10" fill="var(--bg-elevated)" stroke="var(--border-strong)" />
          <text x="627" y="200" textAnchor="middle" fill="var(--text)" fontSize="12.5" fontWeight="700">真实环境（工具 / 终端 / 测试）</text>
          <text x="627" y="218" textAnchor="middle" fill="var(--text-muted)" fontSize="10.5">返回 Ground-Truth 反馈信号</text>

          <path d="M 520 203 L 486 203 L 486 114 L 516 114" fill="none" stroke="var(--anthropic)" strokeWidth="2" markerEnd="url(#arrow-anthropic)" />
        </svg>
      );

    case 'anthropic-context-goldilocks':
      return (
        <svg viewBox="0 0 820 295" width="820" height="295" role="img" aria-label="上下文工程合适高度与三大件">
          {/* Top: Goldilocks Spectrum */}
          <rect x="20" y="18" width="780" height="118" rx="12" fill="var(--bg-elevated)" stroke="var(--border)" strokeWidth="1.5" />
          <text x="40" y="44" fill="var(--text)" fontSize="13.5" fontWeight="700">系统提示词的“合适高度（Goldilocks Zone）”</text>

          <rect x="40" y="60" width="215" height="58" rx="8" fill="var(--warn-bg)" stroke="var(--warn-border)" />
          <text x="147" y="83" textAnchor="middle" fill="var(--warn-text)" fontSize="12" fontWeight="700">飞得太低：过度硬编码</text>
          <text x="147" y="102" textAnchor="middle" fill="var(--text-secondary)" fontSize="11">满篇脆弱 if-else，极易冲突腐烂</text>

          <rect x="285" y="56" width="250" height="66" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" strokeWidth="2" />
          <text x="410" y="82" textAnchor="middle" fill="var(--ok-text)" fontSize="13" fontWeight="800">★ Goldilocks 合适高度 ★</text>
          <text x="410" y="103" textAnchor="middle" fill="var(--text-secondary)" fontSize="11.5">清晰启发式原则 + 边界 + 精选示例</text>

          <rect x="565" y="60" width="215" height="58" rx="8" fill="var(--warn-bg)" stroke="var(--warn-border)" />
          <text x="672" y="83" textAnchor="middle" fill="var(--warn-text)" fontSize="12" fontWeight="700">飞得太高：空洞笼统</text>
          <text x="672" y="102" textAnchor="middle" fill="var(--text-secondary)" fontSize="11">“请写好代码”，缺乏可执行约束</text>

          {/* Bottom: 3 Weapons against Context Rot */}
          <text x="24" y="166" fill="var(--anthropic)" fontSize="13.5" fontWeight="800">对抗长程上下文腐烂（Context Rot）的三大件</text>

          <rect x="20" y="180" width="248" height="98" rx="10" fill="var(--anthropic-soft)" stroke="var(--anthropic-border)" />
          <text x="38" y="206" fill="var(--anthropic)" fontSize="13" fontWeight="700">1. 轻量级 Compaction</text>
          <text x="38" y="228" fill="var(--text-secondary)" fontSize="11.5">优先清理多轮前的冗长原始工具输出</text>
          <text x="38" y="248" fill="var(--text-secondary)" fontSize="11.5">保留关键架构决策与未决问题摘要</text>
          <text x="38" y="266" fill="var(--text-muted)" fontSize="10.5">低风险、收益最高的第一步</text>

          <rect x="286" y="180" width="248" height="98" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" />
          <text x="304" y="206" fill="var(--accent)" fontSize="13" fontWeight="700">2. 外部结构化笔记</text>
          <text x="304" y="228" fill="var(--text-secondary)" fontSize="11.5">将进度、依赖与待办写入磁盘文件</text>
          <text x="304" y="248" fill="var(--text-secondary)" fontSize="11.5">上下文重置后按需读回关键状态</text>
          <text x="304" y="266" fill="var(--text-muted)" fontSize="10.5">文件系统充当持久化外存</text>

          <rect x="552" y="180" width="248" height="98" rx="10" fill="var(--google-soft)" stroke="var(--google-border)" />
          <text x="570" y="206" fill="var(--google)" fontSize="13" fontWeight="700">3. 子 Agent 上下文隔离</text>
          <text x="570" y="228" fill="var(--text-secondary)" fontSize="11.5">高噪音搜索/试错关进独立子窗口</text>
          <text x="570" y="248" fill="var(--text-secondary)" fontSize="11.5">主 Agent 只回收 1-2K 干净结论</text>
          <text x="570" y="266" fill="var(--text-muted)" fontSize="10.5">保持主推理窗口高度纯净</text>
        </svg>
      );

    case 'anthropic-mcp-code-exec':
      return (
        <svg viewBox="0 0 820 300" width="820" height="300" role="img" aria-label="Code Execution with MCP 对比">
          <ArrowDefs />
          {/* Top: Traditional */}
          <rect x="20" y="16" width="780" height="118" rx="12" fill="var(--warn-bg)" stroke="var(--warn-border)" strokeWidth="1.5" />
          <text x="38" y="40" fill="var(--warn-text)" fontSize="13" fontWeight="700">传统 MCP 直连痛点（Token 爆炸 + 延迟高）</text>

          <rect x="38" y="54" width="180" height="62" rx="8" fill="var(--bg-elevated)" stroke="var(--border)" />
          <text x="128" y="79" textAnchor="middle" fill="var(--text)" fontSize="12" fontWeight="700">全量注入 100+ 工具</text>
          <text x="128" y="99" textAnchor="middle" fill="var(--text-muted)" fontSize="11">开局吃掉 50K+ Token</text>

          <line x1="218" y1="85" x2="270" y2="85" stroke="var(--text-muted)" strokeWidth="2" markerEnd="url(#arrow-muted)" />

          <rect x="275" y="54" width="225" height="62" rx="8" fill="var(--bg-elevated)" stroke="var(--border)" />
          <text x="387" y="79" textAnchor="middle" fill="var(--text)" fontSize="12" fontWeight="700">模型上下文（被迫当数据中转站）</text>
          <text x="387" y="99" textAnchor="middle" fill="var(--anthropic)" fontSize="11">10,000 行表格全量过模型再转发</text>

          <line x1="500" y1="85" x2="552" y2="85" stroke="var(--text-muted)" strokeWidth="2" markerEnd="url(#arrow-muted)" />

          <rect x="558" y="54" width="222" height="62" rx="8" fill="var(--bg-elevated)" stroke="var(--border)" />
          <text x="669" y="79" textAnchor="middle" fill="var(--text)" fontSize="12" fontWeight="700">逐条串行调用下游工具</text>
          <text x="669" y="99" textAnchor="middle" fill="var(--text-muted)" fontSize="11">往返几十轮 · 贵且易抄错</text>

          {/* Bottom: Code Execution with MCP */}
          <rect x="20" y="152" width="780" height="132" rx="12" fill="var(--ok-bg)" stroke="var(--ok-border)" strokeWidth="1.8" />
          <text x="38" y="176" fill="var(--ok-text)" fontSize="13.5" fontWeight="800">新范式：Code Execution with MCP（渐进式披露 + 沙箱代码聚合，省 90%+ Token）</text>

          <rect x="38" y="192" width="185" height="74" rx="8" fill="var(--bg-elevated)" stroke="var(--ok-border)" />
          <text x="130" y="216" textAnchor="middle" fill="var(--text)" fontSize="12" fontWeight="700">1. 按需渐进式披露</text>
          <text x="130" y="236" textAnchor="middle" fill="var(--text-secondary)" fontSize="11">./servers/crm/*.ts</text>
          <text x="130" y="253" textAnchor="middle" fill="var(--text-muted)" fontSize="10.5">只读当前需要的 2 个接口</text>

          <line x1="223" y1="229" x2="266" y2="229" stroke="var(--openai)" strokeWidth="2" markerEnd="url(#arrow-openai)" />

          <rect x="272" y="192" width="280" height="74" rx="8" fill="var(--bg-elevated)" stroke="var(--openai)" strokeWidth="1.8" />
          <text x="412" y="216" textAnchor="middle" fill="var(--openai)" fontSize="12.5" fontWeight="700">2. 沙箱脚本并发过滤与脱敏</text>
          <text x="412" y="236" textAnchor="middle" fill="var(--text-secondary)" fontSize="11">循环拉取 10,000 行 → 过滤出目标 5 行</text>
          <text x="412" y="253" textAnchor="middle" fill="var(--text-muted)" fontSize="10.5">PII 隐私脱敏 · 中间状态落盘不入窗口</text>

          <line x1="552" y1="229" x2="595" y2="229" stroke="var(--openai)" strokeWidth="2" markerEnd="url(#arrow-openai)" />

          <rect x="600" y="192" width="180" height="74" rx="8" fill="var(--bg-elevated)" stroke="var(--ok-border)" />
          <text x="690" y="216" textAnchor="middle" fill="var(--ok-text)" fontSize="12" fontWeight="700">3. 精简结论回传模型</text>
          <text x="690" y="236" textAnchor="middle" fill="var(--text-secondary)" fontSize="11">仅 5 行高信号结果</text>
          <text x="690" y="253" textAnchor="middle" fill="var(--text-muted)" fontSize="10.5">好用脚本沉淀为 Skill</text>
        </svg>
      );

    case 'anthropic-long-running-relay':
      return (
        <svg viewBox="0 0 820 275" width="820" height="275" role="img" aria-label="长程任务跨窗口接力范式">
          <ArrowDefs />
          {/* Window 1 */}
          <rect x="20" y="26" width="215" height="145" rx="12" fill="var(--anthropic-soft)" stroke="var(--anthropic)" strokeWidth="1.8" />
          <text x="38" y="54" fill="var(--anthropic)" fontSize="13" fontWeight="800">窗口 1：Initializer Agent</text>
          <text x="38" y="78" fill="var(--text-secondary)" fontSize="11.5">• 搭建初始项目脚手架</text>
          <text x="38" y="98" fill="var(--text-secondary)" fontSize="11.5">• 拆解全量 JSON 特性清单</text>
          <text x="38" y="118" fill="var(--text-secondary)" fontSize="11.5">• 编写 init.sh 冒烟启动脚本</text>
          <text x="38" y="138" fill="var(--text-secondary)" fontSize="11.5">• 创建初始 Git 基线提交</text>

          {/* Shared External Environment */}
          <rect x="275" y="186" width="285" height="72" rx="10" fill="var(--bg-elevated)" stroke="var(--accent)" strokeWidth="1.8" />
          <text x="417" y="210" textAnchor="middle" fill="var(--accent)" fontSize="12.5" fontWeight="800">外部持久化锚点（磁盘 + Git）</text>
          <text x="417" y="230" textAnchor="middle" fill="var(--text-secondary)" fontSize="11">feature_list.json · progress.txt · init.sh · Git Log</text>
          <text x="417" y="246" textAnchor="middle" fill="var(--text-muted)" fontSize="10.5">跨会话交接的持久化事实来源（Source of Truth）</text>

          {/* Window 2 */}
          <rect x="290" y="26" width="235" height="145" rx="12" fill="var(--bg-elevated)" stroke="var(--openai)" strokeWidth="1.8" />
          <text x="308" y="54" fill="var(--openai)" fontSize="13" fontWeight="800">窗口 2：Coding Agent</text>
          <text x="308" y="78" fill="var(--text-secondary)" fontSize="11.5">1. 读进度日志 + Git + 跑 init.sh</text>
          <text x="308" y="98" fill="var(--text-secondary)" fontSize="11.5">2. 只认领 1 个 passes=false 特性</text>
          <text x="308" y="118" fill="var(--text-secondary)" fontSize="11.5">3. 端到端测试通过后翻转 true</text>
          <text x="308" y="138" fill="var(--text-secondary)" fontSize="11.5">4. 原子 Git Commit + 写交接日志</text>

          {/* Window N */}
          <rect x="575" y="26" width="225" height="145" rx="12" fill="var(--bg-elevated)" stroke="var(--openai)" strokeWidth="1.8" strokeDasharray="5 3" />
          <text x="593" y="54" fill="var(--openai)" fontSize="13" fontWeight="800">窗口 N：持续接力完成</text>
          <text x="593" y="78" fill="var(--text-secondary)" fontSize="11.5">• 每轮启动全新干净上下文</text>
          <text x="593" y="98" fill="var(--text-secondary)" fontSize="11.5">• 避免长上下文退化与半途失焦</text>
          <text x="593" y="118" fill="var(--text-secondary)" fontSize="11.5">• 严禁删改 JSON 验收条目</text>
          <text x="593" y="138" fill="var(--text-secondary)" fontSize="11.5">• 全部特性 passes=true 收工</text>

          <line x1="235" y1="98" x2="285" y2="98" stroke="var(--text-muted)" strokeWidth="2" markerEnd="url(#arrow-muted)" />
          <line x1="525" y1="98" x2="570" y2="98" stroke="var(--text-muted)" strokeWidth="2" markerEnd="url(#arrow-muted)" />
          <line x1="127" y1="171" x2="310" y2="210" stroke="var(--accent)" strokeWidth="1.5" markerEnd="url(#arrow-accent)" />
          <line x1="407" y1="186" x2="407" y2="173" stroke="var(--accent)" strokeWidth="1.5" markerEnd="url(#arrow-accent)" />
          <line x1="530" y1="205" x2="660" y2="173" stroke="var(--accent)" strokeWidth="1.5" markerEnd="url(#arrow-accent)" />
        </svg>
      );

    case 'anthropic-evals-pyramid':
      return (
        <svg viewBox="0 0 820 270" width="820" height="270" role="img" aria-label="Agent 评测与 Trace 改进飞轮">
          <ArrowDefs />
          {/* Left: 3 Graders */}
          <rect x="20" y="20" width="350" height="230" rx="12" fill="var(--bg-elevated)" stroke="var(--border-strong)" strokeWidth="1.5" />
          <text x="40" y="48" fill="var(--text)" fontSize="13.5" fontWeight="700">三类 Grader 协同评测金字塔</text>

          <rect x="95" y="66" width="200" height="44" rx="8" fill="var(--anthropic-soft)" stroke="var(--anthropic-border)" />
          <text x="195" y="86" textAnchor="middle" fill="var(--anthropic)" fontSize="12" fontWeight="700">Human Grader（人工抽检）</text>
          <text x="195" y="102" textAnchor="middle" fill="var(--text-muted)" fontSize="10.5">校准裁判 · 排查 0% pass@100 歧义</text>

          <rect x="65" y="122" width="260" height="48" rx="8" fill="var(--accent-soft)" stroke="var(--accent-border)" />
          <text x="195" y="143" textAnchor="middle" fill="var(--accent)" fontSize="12" fontWeight="700">Model-based Grader（LLM 裁判）</text>
          <text x="195" y="160" textAnchor="middle" fill="var(--text-secondary)" fontSize="10.5">按 Rubric 评主观质量、语气与推理合理性</text>

          <rect x="38" y="182" width="314" height="50" rx="8" fill="var(--ok-bg)" stroke="var(--ok-border)" />
          <text x="195" y="203" textAnchor="middle" fill="var(--ok-text)" fontSize="12.5" fontWeight="700">Code-based Grader（确定性代码基石）</text>
          <text x="195" y="221" textAnchor="middle" fill="var(--text-secondary)" fontSize="10.5">单测 · 状态断言 · Schema/AST（快、稳、零漂移）</text>

          {/* Right: Flywheel */}
          <rect x="395" y="20" width="405" height="230" rx="12" fill="var(--bg-elevated)" stroke="var(--accent)" strokeWidth="1.5" />
          <text x="415" y="48" fill="var(--accent)" fontSize="13.5" fontWeight="700">Trace → Eval → 自动修复飞轮</text>

          <rect x="415" y="68" width="165" height="62" rx="8" fill="var(--bg-subtle)" />
          <text x="497" y="93" textAnchor="middle" fill="var(--text)" fontSize="12" fontWeight="700">1. 线上执行 Trace</text>
          <text x="497" y="112" textAnchor="middle" fill="var(--text-muted)" fontSize="10.5">采集 20-50 个真实失败</text>

          <line x1="580" y1="99" x2="615" y2="99" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-accent)" />

          <rect x="620" y="68" width="160" height="62" rx="8" fill="var(--bg-subtle)" />
          <text x="700" y="93" textAnchor="middle" fill="var(--text)" fontSize="12" fontWeight="700">2. 固化为 Eval 用例</text>
          <text x="700" y="112" textAnchor="middle" fill="var(--text-muted)" fontSize="10.5">正负样本防单边偏差</text>

          <line x1="700" y1="130" x2="700" y2="162" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-accent)" />

          <rect x="620" y="168" width="160" height="62" rx="8" fill="var(--openai-soft)" stroke="var(--openai-border)" />
          <text x="700" y="193" textAnchor="middle" fill="var(--openai)" fontSize="12" fontWeight="700">3. Codex 改 Harness</text>
          <text x="700" y="212" textAnchor="middle" fill="var(--text-secondary)" fontSize="10.5">改 Prompt / 工具 / 编排</text>

          <line x1="620" y1="199" x2="585" y2="199" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-accent)" />

          <rect x="415" y="168" width="165" height="62" rx="8" fill="var(--ok-bg)" stroke="var(--ok-border)" />
          <text x="497" y="193" textAnchor="middle" fill="var(--ok-text)" fontSize="12" fontWeight="700">4. pass@k & pass^k</text>
          <text x="497" y="212" textAnchor="middle" fill="var(--text-secondary)" fontSize="10.5">回归全绿放行上线</text>

          <line x1="497" y1="168" x2="497" y2="134" stroke="var(--accent)" strokeWidth="1.8" strokeDasharray="4 3" markerEnd="url(#arrow-accent)" />
        </svg>
      );

    case 'anthropic-planner-gen-eval':
      return (
        <svg viewBox="0 0 820 260" width="820" height="260" role="img" aria-label="Planner Generator Evaluator 三角色分离">
          <ArrowDefs />
          <rect x="20" y="54" width="205" height="122" rx="12" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.8" />
          <text x="122" y="84" textAnchor="middle" fill="var(--accent)" fontSize="14" fontWeight="800">1. Planner Agent</text>
          <text x="122" y="108" textAnchor="middle" fill="var(--text-secondary)" fontSize="11.5">把简短需求扩写为</text>
          <text x="122" y="128" textAnchor="middle" fill="var(--text-secondary)" fontSize="11.5">完整产品 Spec 与契约</text>
          <text x="122" y="154" textAnchor="middle" fill="var(--text-muted)" fontSize="10.5">对齐全局视觉与功能标准</text>

          <line x1="225" y1="115" x2="275" y2="115" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-accent)" />

          <rect x="280" y="54" width="225" height="122" rx="12" fill="var(--openai-soft)" stroke="var(--openai)" strokeWidth="1.8" />
          <text x="392" y="84" textAnchor="middle" fill="var(--openai)" fontSize="14" fontWeight="800">2. Generator Agent</text>
          <text x="392" y="108" textAnchor="middle" fill="var(--text-secondary)" fontSize="11.5">按 Sprint 增量编码实现</text>
          <text x="392" y="128" textAnchor="middle" fill="var(--text-secondary)" fontSize="11.5">构建前端、后端与数据库</text>
          <text x="392" y="154" textAnchor="middle" fill="var(--text-muted)" fontSize="10.5">只管交付，不做最终裁判</text>

          <line x1="505" y1="115" x2="555" y2="115" stroke="var(--openai)" strokeWidth="2" markerEnd="url(#arrow-openai)" />

          <rect x="560" y="34" width="240" height="162" rx="12" fill="var(--anthropic-soft)" stroke="var(--anthropic)" strokeWidth="2" />
          <text x="680" y="64" textAnchor="middle" fill="var(--anthropic)" fontSize="14" fontWeight="800">3. Independent Evaluator</text>
          <text x="680" y="86" textAnchor="middle" fill="var(--text)" fontSize="11.5" fontWeight="700">挂载 Playwright MCP 真实操作</text>
          <text x="680" y="110" textAnchor="middle" fill="var(--text-secondary)" fontSize="11.5">• 真实点击按钮、填写表单</text>
          <text x="680" y="130" textAnchor="middle" fill="var(--text-secondary)" fontSize="11.5">• 抓控制台报错与接口状态</text>
          <text x="680" y="150" textAnchor="middle" fill="var(--text-secondary)" fontSize="11.5">• 截图审查 UI 与交互质感</text>
          <text x="680" y="176" textAnchor="middle" fill="var(--anthropic)" fontSize="11" fontWeight="700">上下文与职责隔离，避免自测放水</text>

          {/* Feedback loop */}
          <path d="M 680 196 L 680 234 L 392 234 L 392 180" fill="none" stroke="var(--anthropic)" strokeWidth="2" strokeDasharray="5 3" markerEnd="url(#arrow-anthropic)" />
          <rect x="448" y="218" width="180" height="26" rx="13" fill="var(--bg-elevated)" stroke="var(--anthropic-border)" />
          <text x="538" y="235" textAnchor="middle" fill="var(--anthropic)" fontSize="11" fontWeight="700">不达标则输出 Bug 清单打回返工</text>
        </svg>
      );

    case 'anthropic-memory-dreaming':
      return (
        <svg viewBox="0 0 820 275" width="820" height="275" role="img" aria-label="Agent Memory 与 Dreaming 后台整理">
          <ArrowDefs />
          {/* Online */}
          <rect x="20" y="34" width="215" height="145" rx="12" fill="var(--bg-elevated)" stroke="var(--border-strong)" strokeWidth="1.5" />
          <text x="38" y="60" fill="var(--text)" fontSize="13" fontWeight="700">在线会话执行（Online）</text>
          <text x="38" y="84" fill="var(--text-secondary)" fontSize="11.5">• 正常处理用户任务</text>
          <text x="38" y="104" fill="var(--text-secondary)" fontSize="11.5">• 记录报错与踩坑轨迹</text>
          <text x="38" y="124" fill="var(--text-secondary)" fontSize="11.5">• 写入轻量原始观测日志</text>
          <text x="38" y="152" fill="var(--text-muted)" fontSize="10.5">不阻塞前台响应速度</text>

          <line x1="235" y1="106" x2="285" y2="106" stroke="var(--anthropic)" strokeWidth="2" markerEnd="url(#arrow-anthropic)" />

          {/* Dreaming */}
          <rect x="290" y="22" width="250" height="170" rx="12" fill="var(--anthropic-soft)" stroke="var(--anthropic)" strokeWidth="2" />
          <text x="415" y="48" textAnchor="middle" fill="var(--anthropic)" fontSize="13.5" fontWeight="800">后台“做梦”整理（Dreaming）</text>
          <rect x="308" y="62" width="214" height="32" rx="6" fill="var(--bg-elevated)" />
          <text x="415" y="82" textAnchor="middle" fill="var(--text)" fontSize="11.5">1. 回放多会话轨迹，提炼共性模式</text>
          <rect x="308" y="102" width="214" height="32" rx="6" fill="var(--bg-elevated)" />
          <text x="415" y="122" textAnchor="middle" fill="var(--text)" fontSize="11.5">2. 去重合并，淘汰过时/矛盾记忆</text>
          <rect x="308" y="142" width="214" height="34" rx="6" fill="var(--ok-bg)" stroke="var(--ok-border)" />
          <text x="415" y="163" textAnchor="middle" fill="var(--ok-text)" fontSize="11.5" fontWeight="700">3. 对照历史失败验证规则有效性</text>

          <line x1="540" y1="106" x2="590" y2="106" stroke="var(--openai)" strokeWidth="2" markerEnd="url(#arrow-openai)" />

          {/* Persistent Memory Dir */}
          <rect x="595" y="34" width="205" height="145" rx="12" fill="var(--openai-soft)" stroke="var(--openai)" strokeWidth="1.8" />
          <text x="613" y="60" fill="var(--openai)" fontSize="13" fontWeight="800">持久记忆目录（可审计）</text>
          <text x="613" y="84" fill="var(--text-secondary)" fontSize="11.5">• 结构化业务规则文件</text>
          <text x="613" y="104" fill="var(--text-secondary)" fontSize="11.5">• 人类可读、可 Review</text>
          <text x="613" y="124" fill="var(--text-secondary)" fontSize="11.5">• 面向“预测未来所需”</text>
          <text x="613" y="152" fill="var(--text-muted)" fontSize="10.5">降低黑盒检索噪声与错误记忆污染</text>

          {/* Predictive Injection back */}
          <path d="M 697 179 L 697 238 L 127 238 L 127 183" fill="none" stroke="var(--openai)" strokeWidth="2" strokeDasharray="5 3" markerEnd="url(#arrow-openai)" />
          <rect x="290" y="222" width="250" height="28" rx="14" fill="var(--bg-elevated)" stroke="var(--openai-border)" />
          <text x="415" y="240" textAnchor="middle" fill="var(--openai)" fontSize="11.5" fontWeight="700">新任务启动：按需预测并注入相关记忆规则</text>
        </svg>
      );

    case 'anthropic-deterministic-hooks':
      return (
        <svg viewBox="0 0 820 270" width="820" height="270" role="img" aria-label="Claude Code 软性引导 vs 确定性控制">
          <ArrowDefs />
          {/* Left: Soft Guidance */}
          <rect x="20" y="22" width="265" height="224" rx="12" fill="var(--bg-elevated)" stroke="var(--border-strong)" strokeWidth="1.5" />
          <text x="38" y="50" fill="var(--text)" fontSize="13.5" fontWeight="700">软性引导层（概率性建议）</text>
          <text x="38" y="70" fill="var(--text-muted)" fontSize="11">CLAUDE.md · System Prompt · Skills</text>
          <rect x="38" y="86" width="229" height="44" rx="8" fill="var(--bg-subtle)" />
          <text x="50" y="105" fill="var(--text)" fontSize="12" fontWeight="600">架构风格与模块地图</text>
          <text x="50" y="122" fill="var(--text-muted)" fontSize="10.5">帮助模型少走弯路、对齐偏好</text>
          <rect x="38" y="140" width="229" height="44" rx="8" fill="var(--bg-subtle)" />
          <text x="50" y="159" fill="var(--text)" fontSize="12" fontWeight="600">上下文卫生习惯</text>
          <text x="50" y="176" fill="var(--text-muted)" fontSize="10.5">换任务用 /clear · 先探索写计划</text>
          <text x="38" y="224" fill="var(--anthropic)" fontSize="11" fontWeight="700">⚠ 不可用于硬性安全底线</text>

          <line x1="285" y1="134" x2="328" y2="134" stroke="var(--anthropic)" strokeWidth="2" markerEnd="url(#arrow-anthropic)" />

          {/* Right: Deterministic Control */}
          <rect x="334" y="22" width="466" height="224" rx="12" fill="var(--anthropic-soft)" stroke="var(--anthropic)" strokeWidth="1.8" />
          <text x="354" y="50" fill="var(--anthropic)" fontSize="14" fontWeight="800">Harness 确定性控制面（代码级强制执行）</text>

          <rect x="354" y="68" width="426" height="48" rx="8" fill="var(--bg-elevated)" stroke="var(--anthropic-border)" />
          <text x="370" y="88" fill="var(--text)" fontSize="12.5" fontWeight="700">1. Hooks（PreToolUse / PostToolUse / Stop 生命周期钩子）</text>
          <text x="370" y="106" fill="var(--text-secondary)" fontSize="11">改文件后自动格式化 · 结束前强制跑单测，未通过则阻断收工</text>

          <rect x="354" y="126" width="426" height="48" rx="8" fill="var(--bg-elevated)" stroke="var(--anthropic-border)" />
          <text x="370" y="146" fill="var(--text)" fontSize="12.5" fontWeight="700">2. Deny Rules（显式拒绝规则）</text>
          <text x="370" y="164" fill="var(--text-secondary)" fontSize="11">在执行前拦截敏感路径与高危命令（配合沙箱隔离生效）</text>

          <rect x="354" y="184" width="426" height="48" rx="8" fill="var(--bg-elevated)" stroke="var(--anthropic-border)" />
          <text x="370" y="204" fill="var(--text)" fontSize="12.5" fontWeight="700">3. Managed Settings（企业级托管策略）</text>
          <text x="370" y="222" fill="var(--text-secondary)" fontSize="11">组织统一锁定允许的 MCP 列表、模型路由与合规审计</text>
        </svg>
      );

    case 'google-adk-compiled-view':
      return (
        <svg viewBox="0 0 820 300" width="820" height="300" role="img" aria-label="Google ADK 上下文编译视图架构">
          <ArrowDefs />
          {/* Storage */}
          <rect x="20" y="28" width="180" height="180" rx="12" fill="var(--bg-elevated)" stroke="var(--border-strong)" strokeWidth="1.5" />
          <text x="110" y="54" textAnchor="middle" fill="var(--text)" fontSize="13" fontWeight="700">持久化存储层</text>
          <rect x="34" y="68" width="152" height="54" rx="8" fill="var(--bg-subtle)" />
          <text x="110" y="90" textAnchor="middle" fill="var(--text)" fontSize="12" fontWeight="700">Sessions 事件流</text>
          <text x="110" y="108" textAnchor="middle" fill="var(--text-muted)" fontSize="10.5">全量不可变审计记录</text>
          <rect x="34" y="134" width="152" height="58" rx="8" fill="var(--google-soft)" stroke="var(--google-border)" />
          <text x="110" y="157" textAnchor="middle" fill="var(--google)" fontSize="12" fontWeight="700">Artifacts 对象库</text>
          <text x="110" y="176" textAnchor="middle" fill="var(--text-secondary)" fontSize="10.5">大文件/CSV 按需加载</text>

          <line x1="200" y1="118" x2="245" y2="118" stroke="var(--google)" strokeWidth="2" markerEnd="url(#arrow-google)" />

          {/* Processor Pipeline */}
          <rect x="250" y="28" width="210" height="180" rx="12" fill="var(--google-soft)" stroke="var(--google)" strokeWidth="1.8" />
          <text x="355" y="54" textAnchor="middle" fill="var(--google)" fontSize="13" fontWeight="800">有序 Processor 编译管道</text>
          <rect x="268" y="68" width="174" height="32" rx="6" fill="var(--bg-elevated)" />
          <text x="355" y="88" textAnchor="middle" fill="var(--text)" fontSize="11.5">1. 过滤与作用域裁剪</text>
          <rect x="268" y="108" width="174" height="32" rx="6" fill="var(--bg-elevated)" />
          <text x="355" y="128" textAnchor="middle" fill="var(--text)" fontSize="11.5">2. 递归摘要与记忆注入</text>
          <rect x="268" y="148" width="174" height="38" rx="6" fill="var(--bg-elevated)" />
          <text x="355" y="171" textAnchor="middle" fill="var(--text)" fontSize="11.5">3. Artifact 句柄按需挂载</text>

          <line x1="460" y1="118" x2="505" y2="118" stroke="var(--google)" strokeWidth="2" markerEnd="url(#arrow-google)" />

          {/* Compiled Working Context */}
          <rect x="510" y="28" width="290" height="180" rx="12" fill="var(--bg-elevated)" stroke="var(--google)" strokeWidth="2" />
          <text x="655" y="54" textAnchor="middle" fill="var(--google)" fontSize="13" fontWeight="800">单次编译视图（Working Context）</text>

          <rect x="528" y="68" width="254" height="52" rx="8" fill="var(--ok-bg)" stroke="var(--ok-border)" strokeWidth="1.5" />
          <text x="655" y="90" textAnchor="middle" fill="var(--ok-text)" fontSize="12" fontWeight="800">稳定前缀（Stable Prefix）</text>
          <text x="655" y="108" textAnchor="middle" fill="var(--text-secondary)" fontSize="10.5">保持前缀字节稳定 → 提高服务端 KV-Cache 命中率</text>

          <rect x="528" y="130" width="254" height="62" rx="8" fill="var(--accent-soft)" stroke="var(--accent-border)" />
          <text x="655" y="153" textAnchor="middle" fill="var(--accent)" fontSize="12" fontWeight="700">动态后缀（Dynamic Suffix）</text>
          <text x="655" y="173" textAnchor="middle" fill="var(--text-secondary)" fontSize="10.5">近期对话 + 当前轮 Artifact（用完即卸）</text>

          {/* Bottom Scoped Subagent Note */}
          <rect x="20" y="226" width="780" height="54" rx="10" fill="var(--bg-subtle)" stroke="var(--border)" />
          <text x="410" y="249" textAnchor="middle" fill="var(--text)" fontSize="12.5" fontWeight="700">多 Agent 委派默认原则：最小化作用域（Minimal-Scope Delegation）</text>
          <text x="410" y="268" textAnchor="middle" fill="var(--text-muted)" fontSize="11.5">父 Agent 派活给子 Agent 时只传精准任务书 + Artifact 引用，严防父会话冗长历史污染子 Agent 上下文</text>
        </svg>
      );

    case 'google-cloud-memory-scopes':
      return (
        <svg viewBox="0 0 820 265" width="820" height="265" role="img" aria-label="RAG 与 Memory 解耦及三级作用域">
          {/* Left: RAG */}
          <rect x="20" y="24" width="245" height="216" rx="12" fill="var(--bg-elevated)" stroke="var(--border-strong)" strokeWidth="1.5" />
          <text x="142" y="54" textAnchor="middle" fill="var(--text)" fontSize="14" fontWeight="800">RAG（世界事实知识）</text>
          <text x="142" y="76" textAnchor="middle" fill="var(--text-muted)" fontSize="11.5">静态 · 客观 · 共享</text>
          <rect x="40" y="96" width="205" height="36" rx="7" fill="var(--bg-subtle)" />
          <text x="142" y="119" textAnchor="middle" fill="var(--text-secondary)" fontSize="12">产品文档 / API 手册</text>
          <rect x="40" y="142" width="205" height="36" rx="7" fill="var(--bg-subtle)" />
          <text x="142" y="165" textAnchor="middle" fill="var(--text-secondary)" fontSize="12">公司规章 / 行业法规</text>
          <rect x="40" y="188" width="205" height="36" rx="7" fill="var(--bg-subtle)" />
          <text x="142" y="211" textAnchor="middle" fill="var(--text-secondary)" fontSize="12">代码仓库静态索引</text>

          {/* Center VS */}
          <text x="295" y="138" textAnchor="middle" fill="var(--google)" fontSize="16" fontWeight="800">≠</text>

          {/* Right: Memory 3 Scopes */}
          <rect x="325" y="24" width="475" height="216" rx="12" fill="var(--google-soft)" stroke="var(--google)" strokeWidth="1.8" />
          <text x="562" y="54" textAnchor="middle" fill="var(--google)" fontSize="14" fontWeight="800">Agent Memory（动态演化的经验与认知 · 三级作用域）</text>

          <rect x="345" y="74" width="136" height="146" rx="10" fill="var(--bg-elevated)" stroke="var(--google-border)" />
          <text x="413" y="100" textAnchor="middle" fill="var(--google)" fontSize="13" fontWeight="700">Session 级</text>
          <text x="413" y="124" textAnchor="middle" fill="var(--text-secondary)" fontSize="11.5">当前任务短期态</text>
          <text x="413" y="146" textAnchor="middle" fill="var(--text-muted)" fontSize="11">事件流 + 后台</text>
          <text x="413" y="164" textAnchor="middle" fill="var(--text-muted)" fontSize="11">异步递归摘要</text>
          <text x="413" y="196" textAnchor="middle" fill="var(--text-muted)" fontSize="10.5">生命周期：单会话</text>

          <rect x="495" y="74" width="136" height="146" rx="10" fill="var(--bg-elevated)" stroke="var(--google-border)" />
          <text x="563" y="100" textAnchor="middle" fill="var(--google)" fontSize="13" fontWeight="700">User 级</text>
          <text x="563" y="124" textAnchor="middle" fill="var(--text-secondary)" fontSize="11.5">跨会话个人认知</text>
          <text x="563" y="146" textAnchor="middle" fill="var(--text-muted)" fontSize="11">用户习惯、偏好</text>
          <text x="563" y="164" textAnchor="middle" fill="var(--text-muted)" fontSize="11">与常用项目背景</text>
          <text x="563" y="196" textAnchor="middle" fill="var(--text-muted)" fontSize="10.5">生命周期：个人长期</text>

          <rect x="645" y="74" width="136" height="146" rx="10" fill="var(--bg-elevated)" stroke="var(--google-border)" />
          <text x="713" y="100" textAnchor="middle" fill="var(--google)" fontSize="13" fontWeight="700">Application 级</text>
          <text x="713" y="124" textAnchor="middle" fill="var(--text-secondary)" fontSize="11.5">组织级沉淀经验</text>
          <text x="713" y="146" textAnchor="middle" fill="var(--text-muted)" fontSize="11">团队共用排障规则</text>
          <text x="713" y="164" textAnchor="middle" fill="var(--text-muted)" fontSize="11">与验证后最佳实践</text>
          <text x="713" y="196" textAnchor="middle" fill="var(--text-muted)" fontSize="10.5">生命周期：全局共享</text>
        </svg>
      );

    case 'google-harness2-loop':
      return (
        <svg viewBox="0 0 820 300" width="820" height="300" role="img" aria-label="Google Harness² 递归自演进架构">
          <ArrowDefs />
          {/* Left: 8 Editable Components */}
          <rect x="20" y="20" width="420" height="258" rx="12" fill="var(--bg-elevated)" stroke="var(--google)" strokeWidth="1.8" />
          <text x="40" y="48" fill="var(--google)" fontSize="13.5" fontWeight="800">Harness 外围的 8 大可编辑标准组件</text>

          {[
            ['1. System Prompt', '核心角色与原则'],
            ['2. Guardrails', '安全与行为护栏'],
            ['3. Memory', '跨任务经验沉淀'],
            ['4. Tool Guidance', '工具防呆与策略'],
            ['5. Subagents', '专职子代理配置'],
            ['6. Skills', '领域工作流技能'],
            ['7. Scripts', '确定性辅助脚本'],
            ['8. Plugins', '外部能力插件'],
          ].map(([title, sub], idx) => {
            const col = idx % 2;
            const row = Math.floor(idx / 2);
            const x = 38 + col * 198;
            const y = 64 + row * 50;
            return (
              <g key={title}>
                <rect x={x} y={y} width="184" height="40" rx="7" fill="var(--google-soft)" stroke="var(--google-border)" />
                <text x={x + 12} y={y + 18} fill="var(--text)" fontSize="11.5" fontWeight="700">{title}</text>
                <text x={x + 12} y={y + 33} fill="var(--text-muted)" fontSize="10">{sub}</text>
              </g>
            );
          })}

          {/* Right: Propose -> Probe -> Compose */}
          <rect x="475" y="20" width="325" height="258" rx="12" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.8" />
          <text x="637" y="48" textAnchor="middle" fill="var(--accent)" fontSize="13.5" fontWeight="800">开放世界递归演进环（无标准答案）</text>

          <rect x="510" y="68" width="255" height="48" rx="9" fill="var(--bg-elevated)" stroke="var(--accent-border)" />
          <text x="637" y="90" textAnchor="middle" fill="var(--accent)" fontSize="12.5" fontWeight="700">1. Propose（提议多路改写）</text>
          <text x="637" y="107" textAnchor="middle" fill="var(--text-secondary)" fontSize="11">针对瓶颈生成候选 Harness 组件补丁</text>

          <line x1="637" y1="116" x2="637" y2="136" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-accent)" />

          <rect x="510" y="140" width="255" height="48" rx="9" fill="var(--bg-elevated)" stroke="var(--google-border)" />
          <text x="637" y="162" textAnchor="middle" fill="var(--google)" fontSize="12.5" fontWeight="700">2. Probe（探针受控验证）</text>
          <text x="637" y="179" textAnchor="middle" fill="var(--text-secondary)" fontSize="11">在真实环境跑并行/串行探针检验增益</text>

          <line x1="637" y1="188" x2="637" y2="208" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#arrow-accent)" />

          <rect x="510" y="212" width="255" height="48" rx="9" fill="var(--ok-bg)" stroke="var(--ok-border)" />
          <text x="637" y="234" textAnchor="middle" fill="var(--ok-text)" fontSize="12.5" fontWeight="700">3. Compose（择优组合沉淀）</text>
          <text x="637" y="251" textAnchor="middle" fill="var(--text-secondary)" fontSize="11">合并有效改动，跨任务持续进化</text>

          {/* Bridge arrows */}
          <line x1="440" y1="100" x2="472" y2="100" stroke="var(--google)" strokeWidth="2" markerEnd="url(#arrow-google)" />
          <line x1="475" y1="236" x2="443" y2="236" stroke="var(--openai)" strokeWidth="2" markerEnd="url(#arrow-openai)" />
        </svg>
      );

    case 'enterprise-fusion':
      return (
        <svg viewBox="0 0 820 310" width="820" height="310" role="img" aria-label="自研企业级 Agent 平台融合参考架构">
          <rect x="20" y="16" width="780" height="278" rx="14" fill="var(--bg-elevated)" stroke="var(--accent)" strokeWidth="2" />
          <text x="40" y="44" fill="var(--accent)" fontSize="14" fontWeight="800">自研企业级 Agent 平台“四层融合参考架构”（博采 OpenAI + Google + Anthropic 之长）</text>

          {/* Layer 1: OpenAI */}
          <rect x="40" y="60" width="740" height="48" rx="8" fill="var(--openai-soft)" stroke="var(--openai-border)" />
          <text x="58" y="81" fill="var(--openai)" fontSize="12.5" fontWeight="800">L1 协议与运行时层（借鉴 OpenAI App Server）</text>
          <text x="58" y="99" fill="var(--text-secondary)" fontSize="11.5">双向事件流 · Thread / Turn / Item 三级持久化原语 · 人机审批挂起恢复 · 多端统一接入</text>

          {/* Layer 2: Google */}
          <rect x="40" y="118" width="740" height="48" rx="8" fill="var(--google-soft)" stroke="var(--google-border)" />
          <text x="58" y="139" fill="var(--google)" fontSize="12.5" fontWeight="800">L2 上下文编译与状态层（借鉴 Google ADK）</text>
          <text x="58" y="157" fill="var(--text-secondary)" fontSize="11.5">Sessions 存储与 Working Context 视图解耦 · 稳定前缀保 KV-Cache · Artifact 卸载 · 子 Agent 最小作用域</text>

          {/* Layer 3: Anthropic */}
          <rect x="40" y="176" width="740" height="48" rx="8" fill="var(--anthropic-soft)" stroke="var(--anthropic-border)" />
          <text x="58" y="197" fill="var(--anthropic)" fontSize="12.5" fontWeight="800">L3 工具、记忆与质量卡点层（借鉴 Anthropic 工程实践）</text>
          <text x="58" y="215" fill="var(--text-secondary)" fontSize="11.5">Code Execution with MCP · 确定性 Hooks/Linter · 独立 Evaluator 端到端验收 · Dreaming 记忆巩固闭环</text>

          {/* Layer 4: Evolution */}
          <rect x="40" y="234" width="740" height="44" rx="8" fill="var(--accent-soft)" stroke="var(--accent-border)" />
          <text x="58" y="254" fill="var(--accent)" fontSize="12.5" fontWeight="800">L4 可观测与演进层（Traces + Evals + Harness² 组件化）</text>
          <text x="58" y="270" fill="var(--text-secondary)" fontSize="11.5">OpenTelemetry 全链路 Trace → 20-50 失败用例冷启动 Eval → 8 大 Harness 组件版本化与自动优化</text>
        </svg>
      );
  }
}

export const DiagramRenderer: React.FC<Props> = ({ id, caption, title }) => {
  return (
    <figure className="diagram-frame">
      <div className="diagram-header">
        <span>{title || '架构图解 / Architecture Diagram'}</span>
        <span style={{ fontSize: 11, opacity: 0.8 }}>SVG 原创图解</span>
      </div>
      <div className="diagram-body">{renderSvg(id)}</div>
      {caption && <figcaption className="diagram-caption">{caption}</figcaption>}
    </figure>
  );
};
