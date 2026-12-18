import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'jcode-compaction-trigger-receipts',
  repo: '1jehuang/jcode',
  repoUrl: 'https://github.com/1jehuang/jcode',
  language: 'Rust',
  subsystem: 'compaction',
  commitSha: '01dc55870e26524660e12536fa079512287811c9',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'jcode 摘要为何不能把正常检查点写成供应商拒绝？',
  subtitle: '拆解 `agent/compaction.rs` 的 `LocalCompactionReason` 分流：阈值/手动检查点与真实上下文溢出拒收严格分开标注。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '在 Serverless 中继模式下，jcode 既会在达到上下文阈值或用户手动触发时做本地同步检查点，也会在供应商明确返回上下文超限错误时做紧急检查点。如果两种情况产出同一句含糊的“供应商拒绝上下文”提示，后续排查就会把正常预防性压缩误当成线上故障。jcode 用 `LocalCompactionReason`（`Threshold` / `Critical` / `ContextOverflow`）严格区分触发原因，且绝不在中继层重放失败回合。',
  keyFindings: [
    '`preflight_relay_context()`（`agent/compaction.rs` L64-81）按历史用量判定 `LocalCompactionReason::Critical` 或 `LocalCompactionReason::Threshold`，本地同步生成检查点并记为 `"Serverless checkpoint (threshold)"`，不会伪造成供应商拒收。',
    '`checkpoint_relay_error()`（L85-95）仅在 `provider.name() == "serverless"`、未命中托管停止条件且 `Self::is_context_limit_error(message)` 为真时，才传入 `LocalCompactionReason::ContextOverflow` 生成带溢出解释的检查点，同时明确注释“准备下一次续跑，绝不在此重放已失败的回合”（因为网关可能已执行过工具）。',
    '`native_agent_route.rs`（L242-340）分别测试了中继用量/拒绝检查点不重放，以及手动压缩绝不再多执行一轮托管代理回合。',
  ],
  sourceFiles: [
    {
      id: 'jcode-compaction-reasons',
      path: 'crates/jcode-app-core/src/agent/compaction.rs',
      symbol: 'checkpoint_relay_error',
      lines: [62, 100],
      role: '分离预防性阈值检查点（`Threshold`/`Critical`）与真实上下文超限拒收检查点（`ContextOverflow`），均走本地检查点而不触发额外托管回合。',
    },
    {
      id: 'test-jcode-relay-compaction',
      path: 'crates/jcode-app-core/src/agent_tests/native_agent_route.rs',
      symbol: 'serverless_relay_manual_compaction_does_not_execute_another_turn',
      lines: [242, 330],
      role: '对照中继检查点在用量与拒收时不重放失败回合，以及手动压缩不执行额外代理回合。',
    },
  ],
  diagramTitle: 'jcode Serverless 中继本地检查点：按 LocalCompactionReason 分流',
  diagramCaption: '正常阈值/手动检查点不带溢出拒收措辞；只有真实 is_context_limit_error 才标为 ContextOverflow，且摘要文本不是提供方回执。',
  diagramSvg: `<svg viewBox="0 0 820 238" width="820" height="238" role="img" aria-label="jcode 压缩触发原因分流">
  <rect x="1" y="1" width="818" height="236" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="186" height="142" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="111" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">Serverless 中继</text>
  <text x="111" y="84" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">不能发远端摘要请求</text>
  <text x="111" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">（会多跑一轮托管代理）</text>
  <text x="111" y="132" font-size="11.5" text-anchor="middle" fill="var(--text)">改为本地同步 checkpoint</text>

  <path d="M208 62h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M208 132h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="240" y="24" width="562" height="64" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="256" y="46" font-size="12" font-weight="700" fill="var(--accent)">路径 A：preflight_relay_context / 手动检查点</text>
  <text x="256" y="68" font-size="11.5" fill="var(--text-secondary)">传 Threshold 或 Critical → 常规检查点提示，绝不写成供应商上下文拒绝</text>

  <rect x="240" y="102" width="562" height="64" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="256" y="124" font-size="12" font-weight="700" fill="var(--accent)">路径 B：checkpoint_relay_error（真实上下文超限错误）</text>
  <text x="256" y="146" font-size="11.5" fill="var(--text-secondary)">传 ContextOverflow → 附带溢出解释，为下一次续跑准备上下文且不重放失败回合</text>

  <rect x="18" y="182" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="205" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">本地摘要/检查点文案只记录客户端决策，绝不等同于供应商返回的结构化回执。</text>
</svg>`,
  sections: [
    {
      heading: '为什么 Serverless 中继的压缩必须区分“预防性检查点”与“真实溢出拒收”',
      body: [
        '在 jcode 的 Serverless 中继模式下，向远端发一次摘要请求本身就会启动一轮新的托管 Agent 回合，因此必须改为本地同步构建检查点（`checkpoint_relay(reason)`）。',
        '同样是构建本地检查点，触发原因却截然不同：`preflight_relay_context()` 在发送前按用量水位触发 `LocalCompactionReason::Threshold` 或 `Critical`，属于正常的预防性检查点；而 `checkpoint_relay_error()` 仅在供应商明确返回上下文超限错误（`is_context_limit_error(message)`）且非托管停止时，才以 `LocalCompactionReason::ContextOverflow` 触发并附带溢出解释，同时明确拒绝重放已失败回合（因为网关可能已执行过有副作用的工具）。',
      ],
      evidence: ['jcode-compaction-reasons', 'test-jcode-relay-compaction'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本机未安装 Rust 工具链，未运行 `cargo test`；结论基于固定提交 `01dc5587` 的 `compaction.rs` 与 `native_agent_route.rs` 静态核对。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `01dc5587` 的 `compaction.rs` 与 `native_agent_route.rs`：对照手动/阈值检查点与真实上下文超限拒绝路径。',
    assertion:
      '仅真实上下文超限路径传 `LocalCompactionReason::ContextOverflow` 并附溢出解释；手动与阈值压缩不伪造拒收原因，且不额外执行或重放托管回合。',
    result:
      '本机未安装 Rust 工具链，未执行 `cargo test`；结论基于固定提交 `01dc55870e26524660e12536fa079512287811c9` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 `cargo test`，未连接真实 Serverless 网关验证网络抖动或非标准供应商超限错误文本。',
    command:
      '在 jcode 仓库安装 Rust 工具链后运行：cargo test -p jcode-app-core serverless_relay',
  },
  invariants: [
    '只有命中真实上下文超限错误时才允许打上 `ContextOverflow` 溢出解释，手动或阈值检查点不得混用供应商拒收措辞。',
    '中继层检测到上下文拒收后只为下次续跑准备检查点，不得自动重放可能已产生工具副作用的失败回合。',
  ],
  codeExcerpts: [
    {
      title: '按真实触发原因分流本地检查点',
      lang: 'rust',
      code: `// 预防性阈值检查点：不带供应商拒绝措辞
let reason = if hard_usage >= CRITICAL_THRESHOLD {
    LocalCompactionReason::Critical
} else {
    LocalCompactionReason::Threshold
};
self.checkpoint_relay(reason);

// 仅真实上下文超限错误才传 ContextOverflow，且不重放失败回合
if Self::is_context_limit_error(message) {
    self.checkpoint_relay(LocalCompactionReason::ContextOverflow);
}`,
      caption: '摘自 `agent/compaction.rs` 核心分流逻辑。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: '01dc558',
      url: 'https://github.com/1jehuang/jcode/commit/01dc55870e26524660e12536fa079512287811c9',
      change: '在 `agent/compaction.rs` 中以 `LocalCompactionReason` 严格区分手动/阈值检查点与真实上下文溢出拒收，不把本地摘要文案当提供方回执。',
    },
  ],
  engineeringChecklist: [
    '给上下文压缩引入强类型枚举原因（手动 / 阈值 / 真实溢出），不要让所有路径共用一句含糊的报错文案。',
    '不要把客户端生成的压缩摘要提示文本当成供应商返回的结构化错误回执。',
    '在可能已执行工具的中继架构下，遇到上下文超限只做检查点准备下一次续跑，绝不盲目重放失败回合。',
  ],
  relatedLessonIds: ['context-engineering', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-context-engineering'],
};

export default teardown;
