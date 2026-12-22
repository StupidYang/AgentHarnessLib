import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'pi-committed-transcript-context-tabs',
  repo: 'earendil-works/pi',
  repoUrl: 'https://github.com/earendil-works/pi',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: '14b2f72c509293ca8dc9f947a4a5a5ef7cfbfc7c',
  analyzedDate: '2026.12',
  sortOrder: 20261220,
  title: 'pi：查看压缩摘要或交接说明，为什么先信已提交的 transcript？',
  subtitle: '拆解 `context-view.tsx` 与 `context-view.stand-ins.test.tsx`（14b2f72）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '查看压缩摘要或交接说明，为什么先信已提交的 transcript？ 本轮默认分支改动。建议验收：已有条目不读 worker；缺条目时读取，失败可再试，条目身份或种类不匹配不显示；仅 P4 标签页。',
  keyFindings: [
    '核心实现位于 `apps/p4/plugins/transcript/context-view.tsx`（`14b2f72` L1-58，符号 `ContextTabName`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `apps/p4/plugins/transcript/test/context-view.stand-ins.test.tsx`（`14b2f72` L124-159，符号 `rejects malformed or ambiguous entry addresses`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-145-ev-1',
      path: 'apps/p4/plugins/transcript/context-view.tsx',
      symbol: 'ContextTabName',
      lines: [1, 58],
      role: '实现（`14b2f72`）：围绕 `ContextTabName` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-145-ev-2',
      path: 'apps/p4/plugins/transcript/test/context-view.stand-ins.test.tsx',
      symbol: 'rejects malformed or ambiguous entry addresses',
      lines: [124, 159],
      role: '测试（`14b2f72`）：围绕 `rejects malformed or ambiguous entry addresses` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '查看压缩摘要或交接说明，为什么先信已提交的 transcript？',
      body: [
        '本轮默认分支改动。建议验收：已有条目不读 worker；缺条目时读取，失败可再试，条目身份或种类不匹配不显示；仅 P4 标签页。',
        '从固定提交（`14b2f72`）源码可以看到，实现侧在 `apps/p4/plugins/transcript/context-view.tsx`（`ContextTabName`）明确收口了这一边界，并由 `apps/p4/plugins/transcript/test/context-view.stand-ins.test.tsx` 中的 `rejects malformed or ambiguous entry addresses` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-145-ev-1', 't-145-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `14b2f72` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `14b2f72` 的 `context-view.tsx` 与 `context-view.stand-ins.test.tsx`：本轮默认分支改动。建议验收：已有条目不读 worker；缺条目时读取，失败可再试，条目身份或种类不匹配不显示；仅 P4 标签页。',
    assertion: '实现路径（`ContextTabName`）与对照用例（`rejects malformed or ambiguous entry addresses`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `14b2f72` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `ContextTabName` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.20',
      ref: 'T-145 (14b2f72)',
      url: 'https://github.com/earendil-works/pi/commit/14b2f72c509293ca8dc9f947a4a5a5ef7cfbfc7c',
      change: '【T-145 首次建立】拆解 pi「查看压缩摘要或交接说明，为什么先信已提交的 transcript？」的固定提交实现与对照测试边界（静态核验）。',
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
