import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'jcode-api-cost-revisions',
  repo: '1jehuang/jcode',
  repoUrl: 'https://github.com/1jehuang/jcode',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: '3c14b543e8824816d103e68b55126c77f7622b41',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'jcode 缓存明细晚到时，累计用量为何要重计而非再叠加？',
  subtitle: '拆解 `response_output.rs` 与 `live_api_cost.rs`：分离流式草稿估算与服务端正式快照，同一调用补报 cache 字段时替换旧成本而非双计。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '流式响应进行中只能做行内输出估算（`pending_cost`），绝不提前并入提供方计数器或花费账本；同一调用先报总用量、稍后补到缓存明细（`cache_read`/`cache_write`）时，账本按该调用边界重算并替换旧成本，而不是把补报金额再累加一遍。',
  keyFindings: [
    '`response_output.rs`（`3c14b543` L9-38）明确将流式行内估算 `pending_cost` 与远端快照 `CostState` 隔离：草稿估算不进入提供方计数器、缓存诊断或总花费账本，避免半途取消或模型流式刷新造成虚高。',
    '`live_api_cost.rs` 中的 `live_api_cost_reprices_late_cache_and_settles_only_at_request_boundaries` 与 `local_live_api_cost_settles_split_reports_once_per_call` 验证：同一请求先报基础 token、再迟到补报 cache 字段时，重计该次调用成本并替换旧账，只在请求边界结算一次；不同调用正常累加，重复报告去重不双计。',
    'TUI 实时费用估算用于终端反馈和缓存诊断，不等同于云厂商最终对账发票。',
  ],
  sourceFiles: [
    {
      id: 'jcode-response-output-cost',
      path: 'crates/jcode-tui/src/tui/app/response_output.rs',
      symbol: 'estimated_output_cost',
      lines: [9, 45],
      role: '区分流式行内估算（`pending_cost` / `estimated_output_cost`）与正式 `CostState` 账本，草稿不污染提供方计数器。',
    },
    {
      id: 'test-jcode-live-api-cost',
      path: 'crates/jcode-tui/src/tui/app/tests/live_api_cost.rs',
      symbol: 'live_api_cost_reprices_late_cache_and_settles_only_at_request_boundaries',
      lines: [165, 255],
      role: '对照同一调用先报总量再补 cache 明细（替换重算而非叠加）、拆分报告每调用仅结算一次，以及不同调用与重复报告。',
    },
  ],
  sections: [
    {
      heading: '为什么迟到的缓存明细必须“替换重计”而不是“增量叠加”？',
      body: [
        '许多模型供应商会在流式结束前先发一条基础 token 用量，随后在最终 chunk 或追踪事件里补发 `cache_read` / `cache_write` 细分字段。如果客户端把每条 usage 事件直接往总费用上做 `+=`，同一次调用就会被重复算两遍；如果把流式期间的字符估算 `pending_cost` 也混进总账，取消或切模型后账本更会失真。',
        'jcode 在 `response_output.rs` 中把流式行内预览 `pending_cost` 严格限制在 UI 预览层，正式记账全部归口到按请求边界结算的 `CostState`：同一调用收到迟到的 cache 明细时，用新明细重算该次调用费用并替换旧值，同时保留不同调用的正常累加与重复报告去重（`live_api_cost.rs` L165-255 静态核验；终端实时费用估算不等同供应商发票）。',
      ],
      evidence: ['jcode-response-output-cost', 'test-jcode-live-api-cost'],
    },
  ],
  verification: {
    input: '固定提交 `3c14b543` 的 `response_output.rs` 与 `live_api_cost.rs`：同一调用先报总量再补 cache 字段、拆分报告、不同调用与重复报告对照。',
    assertion: '同一调用迟到 cache 明细触发重计并替换旧成本，每调用仅在请求边界结算一次；草稿估算不并入正式账本。',
    result: '本机未安装 Rust 工具链，未执行 `cargo test`；结论基于固定提交 `3c14b543` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地 `cargo test`，且本地费率估算不等同于供应商最终账单。',
    command: '在 jcode 仓库根目录安装 Rust 工具链后运行：cargo test -p jcode-tui live_api_cost',
  },
  invariants: [
    '流式行内估算 `pending_cost` 仅用于预览，不进入提供方计数器、缓存诊断或累计花费账本。',
    '同一调用收到迟到缓存明细时按请求边界替换重算，不得二次叠加。',
  ],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: '3c14b54',
      url: 'https://github.com/1jehuang/jcode/commit/3c14b543e8824816d103e68b55126c77f7622b41',
      change: '【T-120 首次建立】拆解 jcode 实时费用账本对流式草稿隔离与迟到缓存明细替换重计机制（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '按唯一请求/调用 ID 维护账本条目，收到同一调用的修正或迟到缓存字段时执行覆盖重算而非累加。',
    '把流式字符估算与服务端上报用量分栏展示，不在取消或重试时把草稿估算混入总账。',
  ],
  relatedLessonIds: ['context-engineering', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-context-engineering'],
};

export default teardown;
