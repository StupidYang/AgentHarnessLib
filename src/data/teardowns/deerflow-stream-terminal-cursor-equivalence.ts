import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-stream-terminal-cursor-equivalence',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'b9aa575c872183cbcfe589d7d07e2b4a39eb226d',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'DeerFlow：同一个 Redis 结束游标的不同写法会让 SSE 假等待吗？',
  subtitle: '拆解 `redis.py` 与 `test_stream_bridge.py`（b9aa575）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '同一个 Redis 结束游标的不同写法会让 SSE 假等待吗？ 本轮复核默认分支改动。建议验收：把末尾游标换成短写、完整及补零格式；等价时消耗迭代应立即结束，早一项作对照。',
  keyFindings: [
    '核心实现位于 `backend/packages/harness/deerflow/runtime/stream_bridge/redis.py`（`b9aa575` L802-827，符号 `_resolve_start_stream_id`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `backend/tests/test_stream_bridge.py`（`b9aa575` L1037-1075，符号 `test_redis_invalid_last_event_id_tails_live_events`），覆盖最小验收条件与关键反例。',
    '适用边界：不覆盖真实重连代理。',
  ],
  sourceFiles: [
    {
      id: 't-172-ev-1',
      path: 'backend/packages/harness/deerflow/runtime/stream_bridge/redis.py',
      symbol: '_resolve_start_stream_id',
      lines: [802, 827],
      role: '实现 b9aa575（`b9aa575`）：围绕 `_resolve_start_stream_id` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-172-ev-2',
      path: 'backend/tests/test_stream_bridge.py',
      symbol: 'test_redis_invalid_last_event_id_tails_live_events',
      lines: [1037, 1075],
      role: '测试 b9aa575（`b9aa575`）：围绕 `test_redis_invalid_last_event_id_tails_live_events` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '同一个 Redis 结束游标的不同写法会让 SSE 假等待吗？',
      body: [
        '本轮复核默认分支改动。建议验收：把末尾游标换成短写、完整及补零格式；等价时消耗迭代应立即结束，早一项作对照。',
        '从固定提交（`b9aa575`）源码可以看到，实现侧在 `backend/packages/harness/deerflow/runtime/stream_bridge/redis.py`（`_resolve_start_stream_id`）明确收口了这一边界，并由 `backend/tests/test_stream_bridge.py` 中的 `test_redis_invalid_last_event_id_tails_live_events` 提供确定性对照测试。在工程落地时务必注意其适用范围：不覆盖真实重连代理。',
      ],
      evidence: ['t-172-ev-1', 't-172-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `b9aa575` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不覆盖真实重连代理。',
      },
    },
  ],
  verification: {
    input: '固定提交 `b9aa575` 的 `redis.py` 与 `test_stream_bridge.py`：本轮复核默认分支改动。建议验收：把末尾游标换成短写、完整及补零格式；等价时消耗迭代应立即结束，早一项作对照。',
    assertion: '实现路径（`_resolve_start_stream_id`）与对照用例（`test_redis_invalid_last_event_id_tails_live_events`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `b9aa575` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不覆盖真实重连代理。',
  },
  invariants: [
    '围绕 `_resolve_start_stream_id` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不覆盖真实重连代理。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-172 (b9aa575)',
      url: 'https://github.com/bytedance/deer-flow/commit/b9aa575c872183cbcfe589d7d07e2b4a39eb226d',
      change: '【T-172 首次建立】拆解 DeerFlow「同一个 Redis 结束游标的不同写法会让 SSE 假等待吗？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'evals-and-verification'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
