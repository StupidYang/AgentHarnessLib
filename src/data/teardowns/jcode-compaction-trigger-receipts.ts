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
  title: 'jcode 什么时候主动压缩，什么时候该记录服务端拒绝？',
  subtitle: '从检查点触发原因追到历史回放中的提示',
  difficulty: '进阶',
  readMinutes: 3,
  oneLiner: '历史过长时可以主动生成本地检查点。只有服务端确实拒绝输入时才应写入溢出原因；回放时如果数量损坏，也不能编造删除条数。',
  keyFindings: ['预防性压缩不会伪造服务端拒绝原因。', '托管回合可能已经做过工具工作，拒收时只准备后续上下文。', '回放遇到坏计数时，界面保留通用通知。'],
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
      symbol: 'serverless_relay_checkpoints_usage_and_rejections_without_replay',
      lines: [242, 330],
      role: '普通阈值、临界值、真实溢出和手工压缩',
    },
    {
      id: 'case-84-0',
      path: 'crates/jcode-serverless-tui/src/transcript/history.rs',
      symbol: 'checkpoint',
      lines: [16, 46],
      role: '严格识别无时间戳压缩信封，解析紧急压缩条数失败时降级为通用 `"Context compacted"` 提示。',
      commitSha: '1eb3c1aba8560b03271ea8117e386274e6430641',
    },
    {
      id: 'case-84-1',
      path: 'crates/jcode-serverless-tui/src/transcript/attempts/tests.rs',
      symbol: 'malformed_compaction_count_uses_a_generic_notice',
      lines: [83, 121],
      role: '验证已保存会话中的坏压缩计数回放时降级为通用压缩提示，不显示猜测数字。',
      commitSha: '1eb3c1aba8560b03271ea8117e386274e6430641',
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
      heading: '是主动整理，还是服务端拒绝了输入？',
      body: [
        '先让中继的历史接近阈值。`preflight_relay_context` 尝试读取压缩管理器，先判断临界值，再看普通阈值。任一条件满足时，直接在本地做检查点，避免为了生成摘要而额外执行托管回合。',
        '再用低于预算的输入，让服务端明确拒绝。错误路径要求提供方是 serverless、没有已有的托管停止原因，并且错误被识别为上下文超限，才记录 `ContextOverflow`。',
        '上游对照三条路径，均检查只有一次请求。前两种预先缩短请求，后一种只为后续继续准备检查点。网关可能已经执行过工具，不能自动重放失败回合。',
      ],
      evidence: ['jcode-compaction-reasons', 'test-jcode-relay-compaction'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content: '本机未安装 Rust 工具链，未运行 `cargo test`；结论基于固定提交 `01dc5587` 的 `compaction.rs` 与 `native_agent_route.rs` 静态核对。',
      },
    },
    {
      heading: '回放压缩通知时，数字坏了怎么办？',
      body: [
        '另看 `1eb3c1ab` 的显示逻辑。读取历史时，`checkpoint` 只处理约定的首部封装。遇到紧急压缩记录会尝试解析移除条数，解析不到就返回 `Context compacted`。',
        '测试特意把数量写成无法解析的内容，验证回放里没有把 unknown 当成数字展示。这样仍然传达发生过压缩，同时避免给排查者一个虚构的规模。',
      ],
      evidence: ['case-84-0', 'case-84-1'],
    },
  ],
  verification: {
    input: '主动阈值、真实溢出与手动检查点，另让回放记录中的数量不可解析。',
    assertion: '只为真实溢出写入拒绝说明，不额外执行回合；损坏数量显示通用压缩提示。',
    result: '本机未安装 Rust 工具链，未执行 `cargo test`；结论基于固定提交 `01dc55870e26524660e12536fa079512287811c9` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。 另核对 1eb3c1ab。坏计数只保留压缩提示，不猜测删除条数。',
    limit: '未运行本地 `cargo test`，未连接真实 Serverless 网关验证网络抖动或非标准供应商超限错误文本。',
    command: '在 jcode 仓库安装 Rust 工具链后运行：cargo test -p jcode-app-core serverless_relay',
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
    {
      date: '2026.12.24',
      ref: '并稿 jcode-malformed-compaction-count',
      url: 'https://github.com/1jehuang/jcode/commit/1eb3c1aba8560b03271ea8117e386274e6430641',
      change: '坏计数只保留压缩提示，不猜测删除条数。',
    },
    {
      date: '2026.12.24',
      ref: '审校 01dc5587',
      url: 'https://github.com/1jehuang/jcode/commit/01dc55870e26524660e12536fa079512287811c9',
      change: '主动压缩与服务拒绝分别记录，回放层不能从坏计数推测删了多少条。',
    },
  ],
  engineeringChecklist: [
    '给上下文压缩引入强类型枚举原因（手动 / 阈值 / 真实溢出），不要让所有路径共用一句含糊的报错文案。',
    '不要把客户端生成的压缩摘要提示文本当成供应商返回的结构化错误回执。',
    '在可能已执行工具的中继架构下，遇到上下文超限只做检查点准备下一次续跑，绝不盲目重放失败回合。',
    '损坏压缩记录里的数量字段，检查回放仍有提示且没有编造条数。',
  ],
  relatedLessonIds: ['context-engineering', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-context-engineering'],
};

export default teardown;
