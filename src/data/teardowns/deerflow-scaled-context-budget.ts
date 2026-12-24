import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-scaled-context-budget',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'compaction',
  commitSha: '324c90a578429c51a684521891d6a7b2ddd2f7f0',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'DeerFlow 裁剪历史后，为什么仍可能超出上下文窗口？',
  subtitle: '分别核算消息、工具声明和系统提示占用',
  difficulty: '进阶',
  readMinutes: 2,
  oneLiner: '假设总预算 1000，系统提示和工具说明用了 800。历史只能用剩余的 200，不能把整份 1000 都交给裁剪器。',
  keyFindings: ['系统提示和工具可能已经占满预算，这条路径会记录告警并原样返回。', '工具声明与对话内容分开估算，自定义消息计数器不必接受工具参数。'],
  sourceFiles: [
    {
      id: 'ref-1',
      path: 'backend/packages/harness/deerflow/agents/middlewares/context_budget_middleware.py',
      symbol: 'use_usage_metadata_scaling',
      lines: [62, 80],
      role: '默认消息计数与工具声明的估算方式',
    },
    {
      id: 'ref-2',
      path: 'backend/packages/harness/deerflow/agents/middlewares/context_budget_middleware.py',
      symbol: 'trim_messages_to_budget',
      lines: [115, 148],
      role: '计算剩余预算和无法裁剪时的出口',
    },
    {
      id: 'test-deerflow-scaled-budget',
      path: 'backend/tests/test_context_budget_middleware.py',
      symbol: 'test_usage_metadata_scaling_trims_singleton_history_without_tool_calls',
      lines: [428, 495],
      role: '验证基于供应商 usage 缩放后的裁剪判定以及普通 callable counter 携带工具 schema 时的安全计数。',
    },
  ],
  sections: [
    {
      heading: '先确定在数什么',
      body: [
        '默认消息计数器启用实际用量校准，调用方传入自定义计数器时使用传入的实现。工具声明另行估算，因此只支持消息列表的计数函数也可以工作。',
        '上游用相同历史对照两种计数方式。校准后只发两条，最新问题仍在；普通计数下还保留那段很长的旧文本。',
      ],
      evidence: ['ref-1', 'test-deerflow-scaled-budget'],
    },
    {
      heading: '两个无法继续裁剪的出口',
      body: ['预算扣除系统提示与工具后若已经不大于零，删光旧消息也解决不了问题。另一种情况是必须丢掉当前回合才能继续缩小。代码在这两种情况下都会记录警告并返回原请求。'],
      evidence: ['ref-2'],
    },
  ],
  verification: {
    input: '给相同历史分别使用校准计数和普通计数，再让固定部分独占预算。',
    assertion: '上游对照分别发出两条和三条消息；没有正的消息预算时实现返回原请求。',
    result: '已在固定版本 324c90a5 核对 use_usage_metadata_scaling、trim_messages_to_budget、test_usage_metadata_scaling_trims_singleton_history_without_tool_calls。',
    limit: '本次未运行上游测试。本地计数是估算值，不能保证服务端必定接受请求。',
  },
  invariants: ['只能从允许丢弃的历史中回收额度，不能假设所有请求都可以裁到目标大小。'],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: '324c90a',
      url: 'https://github.com/bytedance/deer-flow/commit/324c90a578429c51a684521891d6a7b2ddd2f7f0',
      change: '【T-105 首次建立】拆解 DeerFlow 基于供应商 usage 缩放的整窗 token 重算与工具 schema 预算守卫（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 324c90a5',
      url: 'https://github.com/bytedance/deer-flow/commit/324c90a578429c51a684521891d6a7b2ddd2f7f0',
      change: '系统提示和工具可能已经占满预算，这条路径会记录告警并原样返回。',
    },
  ],
  engineeringChecklist: ['让工具声明占满预算，检查返回的消息和告警。', '在同一历史上切换计数方式，确认最新用户问题仍在。'],
  relatedLessonIds: ['context-engineering', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-context-engineering'],
};

export default teardown;
