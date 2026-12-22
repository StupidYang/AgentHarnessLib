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
  title: 'DeerFlow 为什么删除几条消息后要重算整窗 token？',
  subtitle: '拆解 `context_budget_middleware.py`：用供应商实测 usage 校准本地估算倍率后，让 guard 判定与裁剪器共用同一缩放口径。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '面对含中文的多轮历史和庞大的工具 schema，本地粗算往往严重低估真实 token 数；当供应商实测 usage 显示实际 token 高于本地估算时，DeerFlow 用缩放系数校准整个窗口，并在裁剪删掉若干旧消息后按同一缩放口径重算整窗 token，防止 guard 认为已过线但实际仍触发 400 超窗。',
  keyFindings: [
    '`context_budget_middleware.py`（`324c90a5`）在声明了 `context_window` 时同时计入消息与工具 schema（`_count_tools`），并与供应商返回的 total tokens 对齐，避免只算消息正文而忽略工具定义开销。',
    '单测 `test_usage_metadata_scaling_trims_singleton_history_without_tool_calls` 构造了未缩放时看似刚好装下、按供应商 usage 缩放后实则超限的历史，验证 guard 与 `trim_messages_to_budget` 采用一致的缩放口径并在裁剪后重算整窗。',
    '该机制用于离线/中间件层的窗口预算校准，不等同于真实模型服务端计价或精确 tokenizer 账单。',
  ],
  sourceFiles: [
    {
      id: 'deerflow-budget-middleware',
      path: 'backend/packages/harness/deerflow/agents/middlewares/context_budget_middleware.py',
      symbol: 'ContextBudgetMiddleware',
      lines: [52, 110],
      role: '上下文窗口预算守卫：结合工具 schema 计数与供应商实测 usage 缩放系数，确保准入判断与裁剪重算口径一致。',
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
      heading: '本地估算与供应商实测偏差下，为什么 guard 和裁剪必须同口径重算？',
      body: [
        '在多语言（尤其是中文）对话叠加大量 JSON 工具 schema 的场景下，本地字符估算常比供应商真实分词少算一截。如果中间件只在触发守卫时看一次供应商 `usage_metadata`，裁剪时却按未缩放的本地估算逐条扣减，就会出现“本地以为已经删够了，发出去依然撞供应商 400 超窗”的循环失败。',
        '`ContextBudgetMiddleware`（`324c90a5`）把工具 schema（`_count_tools`）与消息一起纳入总预算，并依据供应商实测 usage 计算缩放系数，让守卫检查和 `trim_messages_to_budget` 在删除旧消息后按同一缩放口径重算整窗（`test_context_budget_middleware.py` L428-495 静态核验；该校准只服务于出站防超窗，不是真实模型测价）。',
      ],
      evidence: ['deerflow-budget-middleware', 'test-deerflow-scaled-budget'],
    },
  ],
  verification: {
    input: '固定提交 `324c90a5` 的 `context_budget_middleware.py` 与 `test_context_budget_middleware.py`：含中文历史、供应商 usage 与工具 schema，构造未缩放刚好、缩放后超限的对照。',
    assertion: 'guard 与裁剪器共享缩放口径，裁剪后按整窗重算确保不再低于实测预算，且普通 callable counter 带工具不崩溃。',
    result: '本轮未在本地安装 DeerFlow 测试依赖运行 pytest；结论基于固定提交 `324c90a5` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地 pytest，且不代表真实模型服务端的精确分词或计费结果。',
    command: '在 deer-flow/backend 目录安装依赖后运行：pytest -q tests/test_context_budget_middleware.py -k "scaling or plain_callable_counter"',
  },
  invariants: [
    '窗口守卫（guard）与实际裁剪器必须共享同一套含工具 schema 的缩放估算口径，并在删除消息后重算整窗。',
    '仅在模型声明了 `context_window` 时启用预算守卫，未声明时不做盲目裁剪。',
  ],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: '324c90a',
      url: 'https://github.com/bytedance/deer-flow/commit/324c90a578429c51a684521891d6a7b2ddd2f7f0',
      change: '【T-105 首次建立】拆解 DeerFlow 基于供应商 usage 缩放的整窗 token 重算与工具 schema 预算守卫（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '把工具 schema 开销纳入上下文预算，不要只统计对话消息正文。',
    '用最近一次供应商实测 `input_tokens` 校准本地估算倍率，并让守卫与裁剪器共用同一重算函数。',
  ],
  relatedLessonIds: ['context-engineering', 'compaction-and-summarization'],
  relatedArticleIds: ['anthropic-context-engineering'],
};

export default teardown;
