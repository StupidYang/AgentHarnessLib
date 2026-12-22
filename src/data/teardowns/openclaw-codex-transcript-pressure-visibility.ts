import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-codex-transcript-pressure-visibility',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: '0d856cfb8626f31598b0dd9e92134238a45d256c',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'OpenClaw：读队列积压时，已保存的回答何时仍能被看见？',
  subtitle: '拆解 `transcript-mirror-write.ts` 与 `transcript-mirror.test.ts`（0d856cf）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '读队列积压时，已保存的回答何时仍能被看见？ 本轮复核默认分支改动。建议验收：测试临时读等待以及保存的回答回填，核镜像重复保护。',
  keyFindings: [
    '核心实现位于 `extensions/codex/src/app-server/transcript-mirror-write.ts`（`0d856cf` L8-71，符号 `MirroredUserMessageReceipt`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `extensions/codex/src/app-server/transcript-mirror.test.ts`（`0d856cf` L429-462，符号 `rejects mirror writes without a runtime session identity`），覆盖最小验收条件与关键反例。',
    '适用边界：不等于浏览器端实时送达。',
  ],
  sourceFiles: [
    {
      id: 't-251-ev-1',
      path: 'extensions/codex/src/app-server/transcript-mirror-write.ts',
      symbol: 'MirroredUserMessageReceipt',
      lines: [8, 71],
      role: '实现 0d856cf（`0d856cf`）：围绕 `MirroredUserMessageReceipt` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-251-ev-2',
      path: 'extensions/codex/src/app-server/transcript-mirror.test.ts',
      symbol: 'rejects mirror writes without a runtime session identity',
      lines: [429, 462],
      role: '测试 0d856cf（`0d856cf`）：围绕 `rejects mirror writes without a runtime session identity` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '读队列积压时，已保存的回答何时仍能被看见？',
      body: [
        '本轮复核默认分支改动。建议验收：测试临时读等待以及保存的回答回填，核镜像重复保护。',
        '从固定提交（`0d856cf`）源码可以看到，实现侧在 `extensions/codex/src/app-server/transcript-mirror-write.ts`（`MirroredUserMessageReceipt`）明确收口了这一边界，并由 `extensions/codex/src/app-server/transcript-mirror.test.ts` 中的 `rejects mirror writes without a runtime session identity` 提供确定性对照测试。在工程落地时务必注意其适用范围：不等于浏览器端实时送达。',
      ],
      evidence: ['t-251-ev-1', 't-251-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `0d856cf` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不等于浏览器端实时送达。',
      },
    },
  ],
  verification: {
    input: '固定提交 `0d856cf` 的 `transcript-mirror-write.ts` 与 `transcript-mirror.test.ts`：本轮复核默认分支改动。建议验收：测试临时读等待以及保存的回答回填，核镜像重复保护。',
    assertion: '实现路径（`MirroredUserMessageReceipt`）与对照用例（`rejects mirror writes without a runtime session identity`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `0d856cf` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不等于浏览器端实时送达。',
  },
  invariants: [
    '围绕 `MirroredUserMessageReceipt` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不等于浏览器端实时送达。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-251 (0d856cf)',
      url: 'https://github.com/openclaw/openclaw/commit/0d856cfb8626f31598b0dd9e92134238a45d256c',
      change: '【T-251 首次建立】拆解 OpenClaw「读队列积压时，已保存的回答何时仍能被看见？」的固定提交实现与对照测试边界（静态核验）。',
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
