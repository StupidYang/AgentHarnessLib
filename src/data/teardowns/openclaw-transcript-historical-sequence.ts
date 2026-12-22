import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-transcript-historical-sequence',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: 'ccbfc6a19504d987ffe7e762c5ef12968f523860',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'OpenClaw：恢复的 Worker 回答该按写入时间还是已有历史序号发布？',
  subtitle: '拆解 `transcript-commit.kernel.ts` 与 `transcript-commit-policy.test.ts`（ccbfc6a）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '恢复的 Worker 回答该按写入时间还是已有历史序号发布？ 本轮复核默认分支改动。建议验收：交错新回复与恢复旧回复，核后者按历史序号定位；新记录是正控。',
  keyFindings: [
    '核心实现位于 `src/gateway/worker-environments/transcript-commit.kernel.ts`（`ccbfc6a` L26-53，符号 `prepareTranscriptCommit`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `src/gateway/worker-environments/transcript-commit-policy.test.ts`（`ccbfc6a` L118-130，符号 `recoverPersistedBatch`），覆盖最小验收条件与关键反例。',
    '适用边界：不保证下游客户端都消除乱序。',
  ],
  sourceFiles: [
    {
      id: 't-254-ev-1',
      path: 'src/gateway/worker-environments/transcript-commit.kernel.ts',
      symbol: 'prepareTranscriptCommit',
      lines: [26, 53],
      role: '实现 ccbfc6a（`ccbfc6a`）：围绕 `prepareTranscriptCommit` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-254-ev-2',
      path: 'src/gateway/worker-environments/transcript-commit-policy.test.ts',
      symbol: 'recoverPersistedBatch',
      lines: [118, 130],
      role: '测试 ccbfc6a（`ccbfc6a`）：围绕 `recoverPersistedBatch` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '恢复的 Worker 回答该按写入时间还是已有历史序号发布？',
      body: [
        '本轮复核默认分支改动。建议验收：交错新回复与恢复旧回复，核后者按历史序号定位；新记录是正控。',
        '从固定提交（`ccbfc6a`）源码可以看到，实现侧在 `src/gateway/worker-environments/transcript-commit.kernel.ts`（`prepareTranscriptCommit`）明确收口了这一边界，并由 `src/gateway/worker-environments/transcript-commit-policy.test.ts` 中的 `recoverPersistedBatch` 提供确定性对照测试。在工程落地时务必注意其适用范围：不保证下游客户端都消除乱序。',
      ],
      evidence: ['t-254-ev-1', 't-254-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `ccbfc6a` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不保证下游客户端都消除乱序。',
      },
    },
  ],
  verification: {
    input: '固定提交 `ccbfc6a` 的 `transcript-commit.kernel.ts` 与 `transcript-commit-policy.test.ts`：本轮复核默认分支改动。建议验收：交错新回复与恢复旧回复，核后者按历史序号定位；新记录是正控。',
    assertion: '实现路径（`prepareTranscriptCommit`）与对照用例（`recoverPersistedBatch`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `ccbfc6a` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不保证下游客户端都消除乱序。',
  },
  invariants: [
    '围绕 `prepareTranscriptCommit` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不保证下游客户端都消除乱序。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-254 (ccbfc6a)',
      url: 'https://github.com/openclaw/openclaw/commit/ccbfc6a19504d987ffe7e762c5ef12968f523860',
      change: '【T-254 首次建立】拆解 OpenClaw「恢复的 Worker 回答该按写入时间还是已有历史序号发布？」的固定提交实现与对照测试边界（静态核验）。',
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
