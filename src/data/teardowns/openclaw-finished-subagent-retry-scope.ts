import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-finished-subagent-retry-scope',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'subagent',
  commitSha: '14db7e44028f0e6592cb24631a1395744ddbca9a',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'OpenClaw：子任务已结束但父会话忙，旧重试占用的资源何时释放？',
  subtitle: '拆解 `subagent-registry-lifecycle-finalize-cleanup.ts` 与 `subagent-registry-lifecycle.test.ts`（14db7e4）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '子任务已结束但父会话忙，旧重试占用的资源何时释放？ 本轮复核默认分支改动。建议验收：让父会话维持忙状态使通知多次等待，核早期尝试的异步作用域逐次释放。',
  keyFindings: [
    '核心实现位于 `src/agents/subagents/registry/subagent-registry-lifecycle-finalize-cleanup.ts`（`14db7e4` L3-77，符号 `retainsSubagentRetryAfterDrain`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `src/agents/subagents/registry/subagent-registry-lifecycle.test.ts`（`14db7e4` L44-71，符号 `shared`），覆盖最小验收条件与关键反例。',
    '适用边界：不推算内存占用。',
  ],
  sourceFiles: [
    {
      id: 't-252-ev-1',
      path: 'src/agents/subagents/registry/subagent-registry-lifecycle-finalize-cleanup.ts',
      symbol: 'retainsSubagentRetryAfterDrain',
      lines: [3, 77],
      role: '实现 14db7e4（`14db7e4`）：围绕 `retainsSubagentRetryAfterDrain` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-252-ev-2',
      path: 'src/agents/subagents/registry/subagent-registry-lifecycle.test.ts',
      symbol: 'shared',
      lines: [44, 71],
      role: '测试 14db7e4（`14db7e4`）：围绕 `shared` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '子任务已结束但父会话忙，旧重试占用的资源何时释放？',
      body: [
        '本轮复核默认分支改动。建议验收：让父会话维持忙状态使通知多次等待，核早期尝试的异步作用域逐次释放。',
        '从固定提交（`14db7e4`）源码可以看到，实现侧在 `src/agents/subagents/registry/subagent-registry-lifecycle-finalize-cleanup.ts`（`retainsSubagentRetryAfterDrain`）明确收口了这一边界，并由 `src/agents/subagents/registry/subagent-registry-lifecycle.test.ts` 中的 `shared` 提供确定性对照测试。在工程落地时务必注意其适用范围：不推算内存占用。',
      ],
      evidence: ['t-252-ev-1', 't-252-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `14db7e4` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不推算内存占用。',
      },
    },
  ],
  verification: {
    input: '固定提交 `14db7e4` 的 `subagent-registry-lifecycle-finalize-cleanup.ts` 与 `subagent-registry-lifecycle.test.ts`：本轮复核默认分支改动。建议验收：让父会话维持忙状态使通知多次等待，核早期尝试的异步作用域逐次释放。',
    assertion: '实现路径（`retainsSubagentRetryAfterDrain`）与对照用例（`shared`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `14db7e4` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不推算内存占用。',
  },
  invariants: [
    '围绕 `retainsSubagentRetryAfterDrain` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不推算内存占用。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-252 (14db7e4)',
      url: 'https://github.com/openclaw/openclaw/commit/14db7e44028f0e6592cb24631a1395744ddbca9a',
      change: '【T-252 首次建立】拆解 OpenClaw「子任务已结束但父会话忙，旧重试占用的资源何时释放？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['multi-agent-and-harness2', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
