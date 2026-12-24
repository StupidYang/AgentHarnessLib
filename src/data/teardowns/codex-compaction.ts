import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'codex-compaction',
  repo: 'openai/codex',
  repoUrl: 'https://github.com/openai/codex',
  language: 'Rust',
  subsystem: 'compaction',
  commitSha: 'ec746e0366ab26dae37f3a24d46fc081238e4c05',
  analyzedDate: '2026.12',
  sortOrder: 20261203,
  title: 'Codex 后台压缩期间，新来的输入放在哪里？',
  subtitle: '对照候选摘要安装与新后缀的拼接顺序',
  difficulty: '专家',
  readMinutes: 3,
  oneLiner: '假设模型正在给前半段对话做摘要，你又贴进了一份很长的日志。旧摘要生成成功，只能说明前缀有了替代品。',
  keyFindings: ['预压缩只处理历史前缀，安装后需要按当前窗口再判断。', '后缀只含推理项时，不需要额外插入一对边界提示。'],
  sourceFiles: [
    {
      path: 'codex-rs/core/src/compact_remote_v2_installation.rs',
      symbol: 'build_and_install_compaction',
      role: '安装候选后再检查窗口，必要时走前台路径',
      id: 'ref-1',
      lines: [18, 74],
    },
    {
      path: 'codex-rs/core/src/compact_remote_history.rs',
      symbol: 'newest_history_item_groups',
      role: '识别相邻且同时固定保留的调用与输出',
      id: 'ref-2',
      lines: [54, 84],
    },
    {
      id: 'codex-async-suffix-framing',
      commitSha: '1a9bbd441d6c2a3b5701cfe4df7717597a49e665',
      path: 'codex-rs/core/src/session/compaction_replacement.rs',
      symbol: 'async_compaction_framing',
      lines: [80, 112],
      role: '演进（1a9bbd44）：先过滤异步压缩期间新到后缀中的 `ResponseItem::Reasoning`，仅当剩余后缀非空且模型配置了 `async_compaction_framing()` 时才包裹前后边界提示，同时将重建上下文保留在边界之外。',
    },
    {
      id: 'test-codex-framed-suffix',
      commitSha: '1a9bbd441d6c2a3b5701cfe4df7717597a49e665',
      path: 'codex-rs/core/tests/suite/scenarios.rs',
      symbol: 'astra_async_compaction_with_framed_suffix',
      lines: [5275, 5320],
      role: '演进（1a9bbd44）：覆盖带前后边界包裹与实时后缀的场景回归。',
    },
  ],
  diagramTitle: '从新后缀推导最终消息顺序',
  diagramCaption: '仅看 1a9bbd44 的拼接步骤。C 表示重建上下文，M 表示保留的新消息。',
  diagramSvg: `<svg viewBox="0 0 820 208" width="820" height="208" role="img" aria-label="从新后缀推导最终消息顺序">
<rect x="1" y="1" width="818" height="206" rx="12" fill="var(--bg-elevated)" stroke="var(--border)" />
<text x="26" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">新到内容</text>
<text x="299" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">模型边界配置</text>
<text x="551" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">结果顺序</text>
<path d="M16 48H804" stroke="var(--border)" />
<text x="26" y="79" font-size="15" font-weight="500" fill="var(--text)">仅推理项</text>
<text x="299" y="79" font-size="15" font-weight="500" fill="var(--text)">已开启</text>
<text x="551" y="79" font-size="15" font-weight="650" fill="var(--accent)">C</text>
<path d="M16 96H804" stroke="var(--border)" />
<text x="26" y="127" font-size="15" font-weight="500" fill="var(--text)">推理项与 M</text>
<text x="299" y="127" font-size="15" font-weight="500" fill="var(--text)">未开启</text>
<text x="551" y="127" font-size="15" font-weight="650" fill="var(--accent)">C → M</text>
<path d="M16 144H804" stroke="var(--border)" />
<text x="26" y="175" font-size="15" font-weight="500" fill="var(--text)">推理项与 M</text>
<text x="299" y="175" font-size="15" font-weight="500" fill="var(--text)">已开启</text>
<text x="551" y="175" font-size="15" font-weight="650" fill="var(--accent)">C → 前提示 → M → 后提示</text>
</svg>`,
  sections: [
    {
      heading: '摘要装上了，为什么还会压缩一次？',
      body: [
        '在 `ec746e0` 里，候选前缀安装成功后，代码重新读取当前窗口的 token 状态。只有尚未到达限制才立即返回。新日志足够长时，已经安装摘要的窗口仍可能超限，于是再尝试一次前台压缩。',
        '检查工具记录时还要留意分组条件。这里从后向前遍历，只有输出与前一项匹配、调用和输出又都被标为保留时，才将那条调用带入同组。不能据此断言所有历史工具记录都不可分割。',
      ],
      evidence: ['ref-1', 'ref-2'],
    },
    {
      heading: '新消息和重建上下文如何区分？',
      body: [
        '另看 `1a9bbd44`。重建的上下文先放到前面，再从新到的后缀中过滤推理项。模型配置了边界提示且过滤后仍有内容时，才在新内容两端加提示。若后缀只有推理项，插入两条空边界反而会误导模型。',
        '场景测试用没有开启该选项的新客户端重放，检查推理项已经移除，并将边界之间的内容与安装结果比较。',
      ],
      evidence: ['codex-async-suffix-framing', 'test-codex-framed-suffix'],
    },
  ],
  verification: {
    input: '候选安装后窗口仍超限；另一版本的后缀分别含纯推理项和用户消息。',
    assertion: '前者再尝试前台路径，后者只有在过滤后还有消息且有配置时才添加边界。',
    result: '已在固定版本 ec746e03、1a9bbd44 核对 build_and_install_compaction、newest_history_item_groups、async_compaction_framing、astra_async_compaction_with_framed_suffix。',
    limit: '本次未运行上游测试。两段代码属于不同提交，不能据此估算压缩后的实际费用或延迟。',
  },
  invariants: ['重建的上下文不应被包进新到消息的提示范围。'],
  evolutionLog: [
    {
      date: '2026.12.03',
      ref: 'ec746e0',
      url: 'https://github.com/openai/codex/commit/ec746e0366ab26dae37f3a24d46fc081238e4c05',
      change: '首次建立基准源码拆解：覆盖本地压缩、远端 V2 压缩、投机式异步预压缩、原子前缀替换与 Token-Budget 零摘要换窗。',
    },
    {
      date: '2026.12.09',
      ref: 'PR #66419 / #65473 / #66469',
      url: 'https://github.com/openai/codex/pull/66419',
      change: '【T-01-E1 演进】前台远端压缩复用 `ResponsesStreamRetryState` + `handle_response_stream_error`（支持断线重试、WebSocket 转 HTTP 与退避期取消），回合后压缩保持每种传输最多两次重试上限；`async_compaction::enabled()` 增加 `sess.allows_auto_compaction()` 门控；历史音频总量超限走独立 `audio_retries` + `compact_audio::retry_compaction` 裁剪并跨检查点恢复，与断网重试分账。',
    },
    {
      date: '2026.12.16',
      ref: '1a9bbd44',
      url: 'https://github.com/openai/codex/commit/1a9bbd441d6c2a3b5701cfe4df7717597a49e665',
      change: '【T-01-E2 演进】`assemble_replacement()` 过滤异步压缩后缀中的 `ResponseItem::Reasoning`，仅在剩余后缀非空且模型配置 `async_compaction_framing()` 时才包裹前后边界提示，并将已重建上下文留在边界之外（静态核验，未运行 cargo test）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 ec746e03',
      url: 'https://github.com/openai/codex/commit/ec746e0366ab26dae37f3a24d46fc081238e4c05',
      change: '后台候选安装成功后仍要检查窗口，配对保留也有条件。',
    },
  ],
  engineeringChecklist: ['让摘要生成期间到达一条超长用户消息，检查安装后的窗口状态。', '再只加入推理项，检查后缀为空时不会出现成对的空提示。'],
  relatedLessonIds: ['context-engineering', 'memory-and-long-running'],
  relatedArticleIds: ['openai-responses-compaction', 'deepseek-harness-compaction', 'google-adk-context-architecture'],
};

export default teardown;
