import type { ArticlePublisher, TopicTag, Vendor } from '../types';

export const VENDOR_META: Record<
  Vendor,
  {
    name: string;
    tagline: string;
    metaphor: string;
    colorClass: string;
    summary: string;
    priorityReads: string[];
    engineeringValue: string;
  }
> = {
  openai: {
    name: 'OpenAI',
    tagline: '工程化 · 协议化 · 平台化',
    metaphor: '标准化运行时协议（Item / Turn / Thread）+ 仓库级机械约束',
    colorClass: 'openai',
    summary:
      '围绕 Codex Harness 全栈演进：从底层 Agent Loop 拆解出发，向上抽象出跨客户端双向 JSON-RPC 的 App Server 协议，向外延展到代码库 Linter/架构测试防熵增，最终通过开放底座与官方托管 Agents API 平台化。',
    priorityReads: ['Harness engineering', 'Unlocking the Codex harness'],
    engineeringValue: '运行时协议设计、沙箱与人机审批流、企业代码库防熵增',
  },
  anthropic: {
    name: 'Anthropic',
    tagline: '全套方法论教材 · 实战拆解',
    metaphor: '给 Agent 一台电脑（文件系统即上下文 + 独立验证器）',
    colorClass: 'anthropic',
    summary:
      '最系统化的 Harness 工程方法论体系：从划清 Workflow 与 Agent 边界起步，完整覆盖 ACI 工具设计、上下文工程、MCP 代码化执行、跨窗口长程接力、评测体系、独立端到端验证器以及带有“做梦”机制的记忆架构。',
    priorityReads: [
      'Effective context engineering',
      'Code execution with MCP',
      'The components of agent memory',
    ],
    engineeringValue: '工具设计、长程任务防烂尾、评测集搭建、记忆纠错闭环',
  },
  google: {
    name: 'Google',
    tagline: '系统编译视角（ADK）+ 递归自演进（Harness²）',
    metaphor: '上下文即编译视图（存储与视图分离）+ 递归自优化外骨骼',
    colorClass: 'google',
    summary:
      '兼具硬核系统工程与前沿研究：在 ADK 中把上下文工程当成编译器与存储系统（持久存储与工作视图解耦、KV-Cache 分区、作用域最小化）；在研究前沿推出 Harness²，探索开放世界下外围 Harness 的递归自动改写与沉淀。',
    priorityReads: [
      'Architecting efficient context-aware multi-agent framework',
      'Harness²: Recursive Agent Harnessing',
    ],
    engineeringValue: '多 Agent 状态与视图隔离、KV-Cache 分区、自动化调优思路',
  },
};

export const TOPIC_LABELS: Record<TopicTag, string> = {
  'agent-loop': '执行循环',
  'protocol-runtime': '运行时协议',
  'context-engineering': '上下文工程',
  'tools-mcp': '工具与 MCP',
  'long-running': '长程任务',
  memory: '记忆架构',
  'evals-observability': '评测与可观测',
  'multi-agent': '多 Agent 协作',
  'auto-evolution': '自动演进',
};

export const ARTICLE_PUBLISHER_NAMES: Record<ArticlePublisher, string> = {
  openai: VENDOR_META.openai.name,
  anthropic: VENDOR_META.anthropic.name,
  google: VENDOR_META.google.name,
  deepseek: 'DeepSeek',
  meituan: '美团',
  ant: '蚂蚁',
  didi: '滴滴',
  langchain: 'LangChain',
};

export function articlePublisherBadge(publisher: ArticlePublisher) {
  return Object.hasOwn(VENDOR_META, publisher) ? `badge-${publisher}` : 'badge-neutral';
}
