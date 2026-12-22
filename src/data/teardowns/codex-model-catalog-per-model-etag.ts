import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'codex-model-catalog-per-model-etag',
  repo: 'openai/codex',
  repoUrl: 'https://github.com/openai/codex',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: '2a2b04163ea87a6eb750136439166ad538b16403',
  analyzedDate: '2026.12',
  sortOrder: 20261220,
  title: 'Codex：整个目录有缓存时，单个模型的版本变化怎么识别？',
  subtitle: '拆解 `manager.rs` 与 `client_websockets_catalog_etag.rs`（2a2b041）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '整个目录有缓存时，单个模型的版本变化怎么识别？ 本轮默认分支改动。建议验收：模拟请求返回本模型和其他模型的版本提示，核对匹配所请求模型才触发相应刷新；不等于当前真实服务正下发提示。',
  keyFindings: [
    '核心实现位于 `codex-rs/models-manager/src/manager.rs`（`2a2b041` L1-87，符号 `for_originator`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `codex-rs/core/tests/suite/client_websockets_catalog_etag.rs`（`2a2b041` L33-60，符号 `close_after_requests`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-150-ev-1',
      path: 'codex-rs/models-manager/src/manager.rs',
      symbol: 'for_originator',
      lines: [1, 87],
      role: '实现（`2a2b041`）：围绕 `for_originator` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-150-ev-2',
      path: 'codex-rs/core/tests/suite/client_websockets_catalog_etag.rs',
      symbol: 'close_after_requests',
      lines: [33, 60],
      role: '测试（`2a2b041`）：围绕 `close_after_requests` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '整个目录有缓存时，单个模型的版本变化怎么识别？',
      body: [
        '本轮默认分支改动。建议验收：模拟请求返回本模型和其他模型的版本提示，核对匹配所请求模型才触发相应刷新；不等于当前真实服务正下发提示。',
        '从固定提交（`2a2b041`）源码可以看到，实现侧在 `codex-rs/models-manager/src/manager.rs`（`for_originator`）明确收口了这一边界，并由 `codex-rs/core/tests/suite/client_websockets_catalog_etag.rs` 中的 `close_after_requests` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-150-ev-1', 't-150-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `2a2b041` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `2a2b041` 的 `manager.rs` 与 `client_websockets_catalog_etag.rs`：本轮默认分支改动。建议验收：模拟请求返回本模型和其他模型的版本提示，核对匹配所请求模型才触发相应刷新；不等于当前真实服务正下发提示。',
    assertion: '实现路径（`for_originator`）与对照用例（`close_after_requests`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `2a2b041` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `for_originator` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.20',
      ref: 'T-150 (2a2b041)',
      url: 'https://github.com/openai/codex/commit/2a2b04163ea87a6eb750136439166ad538b16403',
      change: '【T-150 首次建立】拆解 Codex「整个目录有缓存时，单个模型的版本变化怎么识别？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'evals-and-verification'],
  relatedArticleIds: ['openai-unrolling-codex', 'openai-codex-platform'],
};

export default teardown;
