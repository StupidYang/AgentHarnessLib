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
    tagline: '运行时协议 · 仓库级护栏 · 托管基础设施',
    metaphor: '以双向事件协议解耦多端交互，以仓库级自动化规则约束代理行为',
    colorClass: 'openai',
    summary:
      '围绕 Codex 体系公开了从单轮循环到云端托管的完整栈：底层明确指令优先级、沙箱权限注入与前缀缓存；中层通过双向 JSON-RPC App Server（Thread / Turn / Item）解耦多端界面与审批流；工程侧强调计划入库、自定义 Linter 与架构测试，并进一步下沉为托管 Agents API。',
    priorityReads: ['Harness engineering', 'Unlocking the Codex harness', 'Introducing the Agents API'],
    engineeringValue: '多端共用的无头运行时协议、审批挂起与恢复、高频 AI 提交下的代码库治理',
  },
  anthropic: {
    name: 'Anthropic',
    tagline: '工具与上下文治理 · 长程接力 · 独立验收闭环',
    metaphor: '以文件系统与代码沙箱为工作台，配合独立黑盒验收与离线记忆整理',
    colorClass: 'anthropic',
    summary:
      '围绕 Claude Code 与 Claude Agent SDK 持续总结可复现的工程实践：从区分确定性 Workflow 与自主 Agent 起步，深入 ACI（Agent-Computer Interface）工具设计、上下文预算治理、MCP 沙箱代码化执行、跨窗口状态接力、多维评分器评测，以及生成与验收分离和离线 Dreaming 记忆整理。',
    priorityReads: [
      'Effective context engineering',
      'Code execution with MCP',
      'The components of agent memory',
    ],
    engineeringValue: '高信噪比工具契约设计、大规模 MCP 降耗、长任务跨窗口交接与防放水验收',
  },
  google: {
    name: 'Google',
    tagline: '编译视图与状态分层（ADK）· 企业治理 · 递归调优',
    metaphor: '持久化会话存储与单次编译视图分离，辅以多级状态作用域与组件化演进',
    colorClass: 'google',
    summary:
      '兼顾多 Agent 生产框架与自动化调优研究：在 ADK 中将上下文管理建模为“持久化事件存储 + 有序编译视图”，明确区分 Session、State 与跨会话 Memory 作用域以保护 KV-Cache 并隔离多 Agent 状态；研究侧通过 Harness² 探索无标准答案任务下的外围组件递归调优。',
    priorityReads: [
      'Architecting efficient context-aware multi-agent framework',
      'Conversational Context: Session, State, and Memory',
      'Harness²: Recursive Agent Harnessing',
    ],
    engineeringValue: '多 Agent 状态与视图解耦、KV-Cache 稳定前缀设计、异步长操作与跨框架互操作',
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
