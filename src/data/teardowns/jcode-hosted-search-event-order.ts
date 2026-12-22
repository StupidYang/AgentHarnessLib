import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'jcode-hosted-search-event-order',
  repo: '1jehuang/jcode',
  repoUrl: 'https://github.com/1jehuang/jcode',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: 'dcb67ba4e086afabc75264392b273eecfa95106d',
  analyzedDate: '2026.12',
  sortOrder: 20261220,
  title: 'jcode：托管搜索为什么不能把半截参数当完整输入？',
  subtitle: '拆解 `turn_streaming_mpsc.rs` 与 `serverless_runtime_tests.rs`（dcb67ba）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '托管搜索为什么不能把半截参数当完整输入？ 本轮默认分支改动。建议验收：输入分多帧到达，比较失败搜索及下一次成功查询，只有完整输入后才发输入事件，结果和错误各归原调用；不外推其他提供方。',
  keyFindings: [
    '核心实现位于 `crates/jcode-app-core/src/agent/turn_streaming_mpsc.rs`（`dcb67ba` L698-725，符号 `duration_secs`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `crates/jcode-app-core/src/serverless_runtime_tests.rs`（`dcb67ba` L355-384，符号 `hosted_search_streams_one_input_before_exec_and_replays_the_final_items`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-132-ev-1',
      path: 'crates/jcode-app-core/src/agent/turn_streaming_mpsc.rs',
      symbol: 'duration_secs',
      lines: [698, 725],
      role: '实现（`dcb67ba`）：围绕 `duration_secs` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-132-ev-2',
      path: 'crates/jcode-app-core/src/serverless_runtime_tests.rs',
      symbol: 'hosted_search_streams_one_input_before_exec_and_replays_the_final_items',
      lines: [355, 384],
      role: '测试（`dcb67ba`）：围绕 `hosted_search_streams_one_input_before_exec_and_replays_the_final_items` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '托管搜索为什么不能把半截参数当完整输入？',
      body: [
        '本轮默认分支改动。建议验收：输入分多帧到达，比较失败搜索及下一次成功查询，只有完整输入后才发输入事件，结果和错误各归原调用；不外推其他提供方。',
        '从固定提交（`dcb67ba`）源码可以看到，实现侧在 `crates/jcode-app-core/src/agent/turn_streaming_mpsc.rs`（`duration_secs`）明确收口了这一边界，并由 `crates/jcode-app-core/src/serverless_runtime_tests.rs` 中的 `hosted_search_streams_one_input_before_exec_and_replays_the_final_items` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-132-ev-1', 't-132-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `dcb67ba` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `dcb67ba` 的 `turn_streaming_mpsc.rs` 与 `serverless_runtime_tests.rs`：本轮默认分支改动。建议验收：输入分多帧到达，比较失败搜索及下一次成功查询，只有完整输入后才发输入事件，结果和错误各归原调用；不外推其他提供方。',
    assertion: '实现路径（`duration_secs`）与对照用例（`hosted_search_streams_one_input_before_exec_and_replays_the_final_items`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `dcb67ba` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `duration_secs` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.20',
      ref: 'T-132 (dcb67ba)',
      url: 'https://github.com/1jehuang/jcode/commit/dcb67ba4e086afabc75264392b273eecfa95106d',
      change: '【T-132 首次建立】拆解 jcode「托管搜索为什么不能把半截参数当完整输入？」的固定提交实现与对照测试边界（静态核验）。',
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
