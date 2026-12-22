import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-cron-late-repair-alerts',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: 'a31e7e54679bf078649e46c94b3427ebd860e83f',
  analyzedDate: '2026.12',
  sortOrder: 20261220,
  title: 'OpenClaw：修复任务迟到，旧告警为何不能照常发布？',
  subtitle: '拆解 `notification-dispatch.ts` 与 `service.failure-repair.test.ts`（a31e7e5）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '修复任务迟到，旧告警为何不能照常发布？ 本轮默认分支改动。建议验收：在修复未结束时插入新成功、取消或移除，随后再放出旧结论，核对过期告警被抑制；不外推所有通知出口。',
  keyFindings: [
    '核心实现位于 `src/cron/service/notification-dispatch.ts`（`a31e7e5` L1-46，符号 `dispatchCronNotification`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `src/cron/service.failure-repair.test.ts`（`a31e7e5` L12-56，符号 `expectNotifications`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-157-ev-1',
      path: 'src/cron/service/notification-dispatch.ts',
      symbol: 'dispatchCronNotification',
      lines: [1, 46],
      role: '实现（`a31e7e5`）：围绕 `dispatchCronNotification` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-157-ev-2',
      path: 'src/cron/service.failure-repair.test.ts',
      symbol: 'expectNotifications',
      lines: [12, 56],
      role: '测试（`a31e7e5`）：围绕 `expectNotifications` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-157-e1-ev-1',
      commitSha: 'e0ba69f2f619166d654f87040f273729f17e80b8',
      path: 'src/cron/service/timer-outcomes.ts',
      symbol: 'state',
      lines: [172, 199],
      role: '演进（T-157-E1）：实现 e0ba69f（`e0ba69f`）：围绕 `state` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-157-e1-ev-2',
      commitSha: 'e0ba69f2f619166d654f87040f273729f17e80b8',
      path: 'src/cron/service/failure-alerts.outcome.test.ts',
      symbol: 'sendCronFailureAlert',
      lines: [639, 666],
      role: '演进（T-157-E1）：测试 e0ba69f（`e0ba69f`）：围绕 `sendCronFailureAlert` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '修复任务迟到，旧告警为何不能照常发布？',
      body: [
        '本轮默认分支改动。建议验收：在修复未结束时插入新成功、取消或移除，随后再放出旧结论，核对过期告警被抑制；不外推所有通知出口。',
        '从固定提交（`a31e7e5`）源码可以看到，实现侧在 `src/cron/service/notification-dispatch.ts`（`dispatchCronNotification`）明确收口了这一边界，并由 `src/cron/service.failure-repair.test.ts` 中的 `expectNotifications` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-157-ev-1', 't-157-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `a31e7e5` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
    {
      heading: '演进（T-157-E1）：静默时段压住的旧失败告警什么时候补送？',
      body: [
        '本轮复核默认分支改动。建议验收：旧失败尚未送达、下一次任务被跳过，离开静默时段仅补一次；记录不能伪造成这次跳过失败。',
        '固定提交 `e0ba69f` 在 `src/cron/service/timer-outcomes.ts`（`state`）中落地该演进，并由 `src/cron/service/failure-alerts.outcome.test.ts`（`sendCronFailureAlert`）提供对照测试。边界说明：不证明外部渠道恰好一次。（静态核验，未运行本地测试）。',
      ],
      evidence: ['t-157-e1-ev-1', 't-157-e1-ev-2'],
    },
  ],
  verification: {
    input: '固定提交 `a31e7e5` 的 `notification-dispatch.ts` 与 `service.failure-repair.test.ts`：本轮默认分支改动。建议验收：在修复未结束时插入新成功、取消或移除，随后再放出旧结论，核对过期告警被抑制；不外推所有通知出口。',
    assertion: '实现路径（`dispatchCronNotification`）与对照用例（`expectNotifications`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `a31e7e5` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `dispatchCronNotification` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.20',
      ref: 'T-157 (a31e7e5)',
      url: 'https://github.com/openclaw/openclaw/commit/a31e7e54679bf078649e46c94b3427ebd860e83f',
      change: '【T-157 首次建立】拆解 OpenClaw「修复任务迟到，旧告警为何不能照常发布？」的固定提交实现与对照测试边界（静态核验）。',
    },
    {
      date: '2026.12.21',
      ref: 'T-157-E1 (e0ba69f)',
      url: 'https://github.com/openclaw/openclaw/commit/e0ba69f2f619166d654f87040f273729f17e80b8',
      change: '【T-157-E1 演进】静默时段压住的旧失败告警什么时候补送？ 本轮复核默认分支改动。建议验收：旧失败尚未送达、下一次任务被跳过，离开静默时段仅补一次；记录不能伪造成这次跳过失败。（静态核验）。',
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
