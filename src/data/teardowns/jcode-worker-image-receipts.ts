import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'jcode-worker-image-receipts',
  repo: '1jehuang/jcode',
  repoUrl: 'https://github.com/1jehuang/jcode',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: '79bef91f9034ba432e3abff68f8be031ed2c7f63',
  analyzedDate: '2026.12',
  sortOrder: 20261220,
  title: 'jcode：Worker 读出的图片能否跟着工具结果到达并回放？',
  subtitle: '拆解 `receipt_images.rs` 与 `tool_images.rs`（79bef91）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: 'Worker 读出的图片能否跟着工具结果到达并回放？ 本轮默认分支改动。建议验收：以远端读图为输入，比较即时事件与保存后回放；图像和文本归同一个回执，不能多生成一轮；非真实云端联测。',
  keyFindings: [
    '核心实现位于 `crates/jcode-app-core/src/tool/remote_exec/receipt_images.rs`（`79bef91` L1-49，符号 `remember`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `crates/jcode-app-core/src/serverless_client/worker_live_tests/tool_images.rs`（`79bef91` L1-49，符号 `pngs`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-133-ev-1',
      path: 'crates/jcode-app-core/src/tool/remote_exec/receipt_images.rs',
      symbol: 'remember',
      lines: [1, 49],
      role: '实现（`79bef91`）：围绕 `remember` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-133-ev-2',
      path: 'crates/jcode-app-core/src/serverless_client/worker_live_tests/tool_images.rs',
      symbol: 'pngs',
      lines: [1, 49],
      role: '测试（`79bef91`）：围绕 `pngs` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: 'Worker 读出的图片能否跟着工具结果到达并回放？',
      body: [
        '本轮默认分支改动。建议验收：以远端读图为输入，比较即时事件与保存后回放；图像和文本归同一个回执，不能多生成一轮；非真实云端联测。',
        '从固定提交（`79bef91`）源码可以看到，实现侧在 `crates/jcode-app-core/src/tool/remote_exec/receipt_images.rs`（`remember`）明确收口了这一边界，并由 `crates/jcode-app-core/src/serverless_client/worker_live_tests/tool_images.rs` 中的 `pngs` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-133-ev-1', 't-133-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `79bef91` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `79bef91` 的 `receipt_images.rs` 与 `tool_images.rs`：本轮默认分支改动。建议验收：以远端读图为输入，比较即时事件与保存后回放；图像和文本归同一个回执，不能多生成一轮；非真实云端联测。',
    assertion: '实现路径（`remember`）与对照用例（`pngs`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `79bef91` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `remember` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.20',
      ref: 'T-133 (79bef91)',
      url: 'https://github.com/1jehuang/jcode/commit/79bef91f9034ba432e3abff68f8be031ed2c7f63',
      change: '【T-133 首次建立】拆解 jcode「Worker 读出的图片能否跟着工具结果到达并回放？」的固定提交实现与对照测试边界（静态核验）。',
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
