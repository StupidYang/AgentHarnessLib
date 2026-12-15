import type { TeardownSubsystem } from '../../types';

export const SUBSYSTEM_LABELS: Record<TeardownSubsystem, string> = {
  compaction: '上下文与 Compaction',
  memory: '记忆系统与巩固',
  subagent: 'Subagent 与多 Agent',
  retrieval: '代码检索与 RAG',
  'runtime-protocol': '执行循环与协议',
  sandbox: '沙箱与权限隔离',
  'evals-observability': '评测与可观测性',
};

export const SUBSYSTEM_BADGE_CLASS: Record<TeardownSubsystem, string> = {
  compaction: 'badge-google',
  memory: 'badge-anthropic',
  subagent: 'badge-core',
  retrieval: 'badge-openai',
  'runtime-protocol': 'badge-openai',
  sandbox: 'badge-anthropic',
  'evals-observability': 'badge-core',
};
