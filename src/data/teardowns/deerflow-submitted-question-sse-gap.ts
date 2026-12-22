import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-submitted-question-sse-gap',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: 'aea0241a639054103de67def6fd75dc4a0350224',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'DeerFlow：提交问题后 SSE 回放有缺口，问题为何还能在消息列表里？',
  subtitle: '拆解 `message-order.ts` 与 `message-order.test.ts`（aea0241）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '提交问题后 SSE 回放有缺口，问题为何还能在消息列表里？ 本轮复核默认分支改动。建议验收：在已提交问题与迟到历史之间制造事件间隙，校验不抹除已提交状态。',
  keyFindings: [
    '核心实现位于 `frontend/src/core/threads/message-order.ts`（`aea0241` L39-65，符号 `MESSAGE_SEQ_KEY`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `frontend/tests/unit/core/threads/message-order.test.ts`（`aea0241` L698-726，符号 `an echo`），覆盖最小验收条件与关键反例。',
    '适用边界：不保证所有事件都能回放。',
  ],
  sourceFiles: [
    {
      id: 't-248-ev-1',
      path: 'frontend/src/core/threads/message-order.ts',
      symbol: 'MESSAGE_SEQ_KEY',
      lines: [39, 65],
      role: '实现 aea0241（`aea0241`）：围绕 `MESSAGE_SEQ_KEY` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-248-ev-2',
      path: 'frontend/tests/unit/core/threads/message-order.test.ts',
      symbol: 'an echo',
      lines: [698, 726],
      role: '测试 aea0241（`aea0241`）：围绕 `an echo` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '提交问题后 SSE 回放有缺口，问题为何还能在消息列表里？',
      body: [
        '本轮复核默认分支改动。建议验收：在已提交问题与迟到历史之间制造事件间隙，校验不抹除已提交状态。',
        '从固定提交（`aea0241`）源码可以看到，实现侧在 `frontend/src/core/threads/message-order.ts`（`MESSAGE_SEQ_KEY`）明确收口了这一边界，并由 `frontend/tests/unit/core/threads/message-order.test.ts` 中的 `an echo` 提供确定性对照测试。在工程落地时务必注意其适用范围：不保证所有事件都能回放。',
      ],
      evidence: ['t-248-ev-1', 't-248-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `aea0241` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不保证所有事件都能回放。',
      },
    },
  ],
  verification: {
    input: '固定提交 `aea0241` 的 `message-order.ts` 与 `message-order.test.ts`：本轮复核默认分支改动。建议验收：在已提交问题与迟到历史之间制造事件间隙，校验不抹除已提交状态。',
    assertion: '实现路径（`MESSAGE_SEQ_KEY`）与对照用例（`an echo`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `aea0241` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不保证所有事件都能回放。',
  },
  invariants: [
    '围绕 `MESSAGE_SEQ_KEY` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不保证所有事件都能回放。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-248 (aea0241)',
      url: 'https://github.com/bytedance/deer-flow/commit/aea0241a639054103de67def6fd75dc4a0350224',
      change: '【T-248 首次建立】拆解 DeerFlow「提交问题后 SSE 回放有缺口，问题为何还能在消息列表里？」的固定提交实现与对照测试边界（静态核验）。',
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
