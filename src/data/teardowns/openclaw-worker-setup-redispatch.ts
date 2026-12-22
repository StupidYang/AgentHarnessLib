import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-worker-setup-redispatch',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: 'f848058a220cc6fb1a1e6561566185540c10fc24',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'OpenClaw：Worker 安装失败后切到 Gateway 推理，为什么可以再试？',
  subtitle: '拆解 `worker-placement-redispatch.ts` 与 `server.required-worker-profile.test.ts`（f848058）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: 'Worker 安装失败后切到 Gateway 推理，为什么可以再试？ 本轮复核默认分支改动。建议验收：同会话先收到失败的部署计划，再切换推理方式并发起请求，核对旧失败不会把新计划挡住。',
  keyFindings: [
    '核心实现位于 `src/gateway/worker-environments/worker-placement-redispatch.ts`（`f848058` L1-39，符号 `createWorkerPlacementRedispatch`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `src/gateway/server.required-worker-profile.test.ts`（`f848058` L948-975，符号 `record`），覆盖最小验收条件与关键反例。',
    '适用边界：不代表真实 Worker 安装成功。',
  ],
  sourceFiles: [
    {
      id: 't-168-ev-1',
      path: 'src/gateway/worker-environments/worker-placement-redispatch.ts',
      symbol: 'createWorkerPlacementRedispatch',
      lines: [1, 39],
      role: '实现 f848058（`f848058`）：围绕 `createWorkerPlacementRedispatch` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-168-ev-2',
      path: 'src/gateway/server.required-worker-profile.test.ts',
      symbol: 'record',
      lines: [948, 975],
      role: '测试 f848058（`f848058`）：围绕 `record` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: 'Worker 安装失败后切到 Gateway 推理，为什么可以再试？',
      body: [
        '本轮复核默认分支改动。建议验收：同会话先收到失败的部署计划，再切换推理方式并发起请求，核对旧失败不会把新计划挡住。',
        '从固定提交（`f848058`）源码可以看到，实现侧在 `src/gateway/worker-environments/worker-placement-redispatch.ts`（`createWorkerPlacementRedispatch`）明确收口了这一边界，并由 `src/gateway/server.required-worker-profile.test.ts` 中的 `record` 提供确定性对照测试。在工程落地时务必注意其适用范围：不代表真实 Worker 安装成功。',
      ],
      evidence: ['t-168-ev-1', 't-168-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `f848058` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不代表真实 Worker 安装成功。',
      },
    },
  ],
  verification: {
    input: '固定提交 `f848058` 的 `worker-placement-redispatch.ts` 与 `server.required-worker-profile.test.ts`：本轮复核默认分支改动。建议验收：同会话先收到失败的部署计划，再切换推理方式并发起请求，核对旧失败不会把新计划挡住。',
    assertion: '实现路径（`createWorkerPlacementRedispatch`）与对照用例（`record`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `f848058` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不代表真实 Worker 安装成功。',
  },
  invariants: [
    '围绕 `createWorkerPlacementRedispatch` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不代表真实 Worker 安装成功。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-168 (f848058)',
      url: 'https://github.com/openclaw/openclaw/commit/f848058a220cc6fb1a1e6561566185540c10fc24',
      change: '【T-168 首次建立】拆解 OpenClaw「Worker 安装失败后切到 Gateway 推理，为什么可以再试？」的固定提交实现与对照测试边界（静态核验）。',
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
