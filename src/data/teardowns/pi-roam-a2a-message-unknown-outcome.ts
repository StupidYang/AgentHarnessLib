import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'pi-roam-a2a-message-unknown-outcome',
  repo: 'earendil-works/pi',
  repoUrl: 'https://github.com/earendil-works/pi',
  language: 'TypeScript',
  subsystem: 'subagent',
  commitSha: 'a4e87da5d0db0fc6ab039a75be7dcafca68a4e55',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'pi：跨会话传信时，明确拒绝与回执丢失为何不能都重发？',
  subtitle: '拆解 `broker.ts` 与 `broker.test.ts`（a4e87da）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '跨会话传信时，明确拒绝与回执丢失为何不能都重发？ 本轮复核默认分支改动。建议验收：假目标分别返回明确拒绝、已放置和未知，对照再次提交同一请求，核重复计数和明确失败可恢复的区别。',
  keyFindings: [
    '核心实现位于 `apps/p4/plugins/agent-to-agent/broker.ts`（`a4e87da` L1-57，符号 `Broker`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `apps/p4/plugins/agent-to-agent/test/broker.test.ts`（`a4e87da` L1-59，符号 `network`），覆盖最小验收条件与关键反例。',
    '适用边界：不宣称端到端送达或任意渠道恰好一次。',
  ],
  sourceFiles: [
    {
      id: 't-209-ev-1',
      path: 'apps/p4/plugins/agent-to-agent/broker.ts',
      symbol: 'Broker',
      lines: [1, 57],
      role: '实现 a4e87da（`a4e87da`）：围绕 `Broker` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-209-ev-2',
      path: 'apps/p4/plugins/agent-to-agent/test/broker.test.ts',
      symbol: 'network',
      lines: [1, 59],
      role: '测试 a4e87da（`a4e87da`）：围绕 `network` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '跨会话传信时，明确拒绝与回执丢失为何不能都重发？',
      body: [
        '本轮复核默认分支改动。建议验收：假目标分别返回明确拒绝、已放置和未知，对照再次提交同一请求，核重复计数和明确失败可恢复的区别。',
        '从固定提交（`a4e87da`）源码可以看到，实现侧在 `apps/p4/plugins/agent-to-agent/broker.ts`（`Broker`）明确收口了这一边界，并由 `apps/p4/plugins/agent-to-agent/test/broker.test.ts` 中的 `network` 提供确定性对照测试。在工程落地时务必注意其适用范围：不宣称端到端送达或任意渠道恰好一次。',
      ],
      evidence: ['t-209-ev-1', 't-209-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `a4e87da` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不宣称端到端送达或任意渠道恰好一次。',
      },
    },
  ],
  verification: {
    input: '固定提交 `a4e87da` 的 `broker.ts` 与 `broker.test.ts`：本轮复核默认分支改动。建议验收：假目标分别返回明确拒绝、已放置和未知，对照再次提交同一请求，核重复计数和明确失败可恢复的区别。',
    assertion: '实现路径（`Broker`）与对照用例（`network`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `a4e87da` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不宣称端到端送达或任意渠道恰好一次。',
  },
  invariants: [
    '围绕 `Broker` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不宣称端到端送达或任意渠道恰好一次。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-209 (a4e87da)',
      url: 'https://github.com/earendil-works/pi/commit/a4e87da5d0db0fc6ab039a75be7dcafca68a4e55',
      change: '【T-209 首次建立】拆解 pi「跨会话传信时，明确拒绝与回执丢失为何不能都重发？」的固定提交实现与对照测试边界（静态核验）。',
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
