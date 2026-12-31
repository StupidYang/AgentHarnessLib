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
  domain: '上下文工程',
  mechanisms: ['摘要压缩', '并发控制', '预算分配'],
  scenarios: ['上下文超长', '历史重复或丢失'],
  difficulty: '专家',
  readMinutes: 3,
  oneLiner: '假设模型正在给前半段对话做摘要，你又贴进了一份很长的日志。旧摘要生成成功，只能说明前缀有了替代品。',
  keyFindings: ['预压缩只处理历史前缀，安装后需要按当前窗口再判断。', '后缀只含推理项时，不需要额外插入一对边界提示。'],
  sourceFiles: [
    {
      id: "window-identity-gate",
      path: "codex-rs/core/src/session/step_context.rs",
      symbol: "needs_window_identity",
      lines: [95, 98],
      role: "History 与 Notes 在摘要模式仍需要窗口身份",
      commitSha: "d8fb53f847380c12900c8b0af0ed68ea6d48337a",
    },
    {
      id: "summaries-notes-matrix",
      path: "codex-rs/ext/history-notes/tests/image_model_input.rs",
      symbol: "tool_selection_with_summaries",
      lines: [362, 434],
      role: "各工具与预加载组合验证提示数量",
      commitSha: "d8fb53f847380c12900c8b0af0ed68ea6d48337a",
    },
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
    {
      id: "render-step",
      path: "codex-rs/core/src/context/token_budget_context.rs",
      commitSha: "d8fb53f847380c12900c8b0af0ed68ea6d48337a",
      symbol: "render_for_step",
      lines: [84, 97],
      role: "按传入的窗口标识渲染提示，并在提示尚无回合标识时归到打开窗口的回合。",
    },
    {
      id: "install-intent",
      path: "codex-rs/core/src/compact_remote_v2_installation_tests.rs",
      commitSha: "d8fb53f847380c12900c8b0af0ed68ea6d48337a",
      symbol: "prepared_prefix_installation_respects_caller_intent",
      lines: [59, 63],
      role: "候选前缀安装用例同时接收历史变动类型和是否允许前台兜底的参数。",
    },
    {
      id: "install-window-id",
      path: "codex-rs/core/src/compact_remote_v2_installation_tests.rs",
      commitSha: "d8fb53f847380c12900c8b0af0ed68ea6d48337a",
      symbol: "Current context window id",
      lines: [219, 261],
      role: "断言并发追加仍能安装候选并保留尾项，唯一提示写入新窗口 ID；跳过失效候选时原窗口和历史保持。",
    },
    {
      id: "usage-estimator",
      path: "codex-rs/core/src/context_manager/history.rs",
      commitSha: "70f58da0dec950f09fa63f4c53d0e5282eb38f3e",
      symbol: "total_token_usage_for_compaction",
      lines: [1398, 1437],
      role: "从服务端最近一次用量之后估算新增条目，只有开启选项才读取准备阶段记录的图片尺寸。",
    },
    {
      id: "original-image-estimate",
      path: "codex-rs/core/src/context_manager/history_tests.rs",
      commitSha: "70f58da0dec950f09fa63f4c53d0e5282eb38f3e",
      symbol: "file_image_estimate_only_counts_unreported_original_references_with_dimensions",
      lines: [3779, 3835],
      role: "同一原图引用在未报告时按选项得到不同估算，服务端报告 1,234 后两种估算都等于报告值。",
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
    {
      heading: "安装后的窗口提示跟随新 ID",
      body: [
        "窗口提示在 `render_for_step` 绑定打开窗口的 turn。启用 History 的追加用例让候选与并发后缀一起安装，无需重新请求。窗口 ID 改变，最后一个后缀保留，唯一的 `thread_hint` 展示新 ID。历史被改写的可选路径则保留旧窗。窗口身份也服务于 History 和 Notes。关闭 Token Budget 时，只要这两个工具之一需要定位窗口，`needs_window_identity` 仍会打开窗口标识。工具配置矩阵用摘要路径单独启用 Notes、单独启用 History 再组合，观察工具声明和 `thread_hint` 数量。这个矩阵检查摘要模式的提示是否存在，前述并发替换用例才检查提示内容跟到新的窗口 ID。",
      ],
      evidence: [
        "window-identity-gate",
        "summaries-notes-matrix",
        "render-step",
        "install-intent",
        "install-window-id",
      ],
    },
    {
      heading: "文件图像只改变未报告的估计",
      body: [
        "压缩用量可按准备阶段的原图尺寸估算未报告项。夹具同一历史的普通估算是 51,845，开启尺寸是 31,853，报告为 1,234 后两者均取这个值。",
      ],
      evidence: ["usage-estimator", "original-image-estimate"],
    },
  ],
  verification: {

    input: '候选安装后窗口仍超限；另一版本的后缀分别含纯推理项和用户消息。',
    assertion: "前者再尝试前台路径，后者只有在过滤后还有消息且有配置时才添加边界。 并发追加保留尾部并更新窗口提示，图片尺寸计量只影响未报告项。",
    result: '静态核对基准版本的候选安装、后缀组装，以及各自固定提交的窗口提示和原图计量实现及回归。',
    limit: '未运行上游测试。各章对应固定版本，图片计量回归未覆盖真实计费和延迟。',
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
    {
      date: "2026.12",
      ref: "d8fb53f84738",
      url: "https://github.com/openai/codex/commit/d8fb53f847380c12900c8b0af0ed68ea6d48337a",
      change: "安装后的窗口提示跟随新 ID",
    },
    {
      date: "2026.12",
      ref: "70f58da0dec9",
      url: "https://github.com/openai/codex/commit/70f58da0dec950f09fa63f4c53d0e5282eb38f3e",
      change: "文件图像只改变未报告的估计",
    },
  ],
  engineeringChecklist: ['让摘要生成期间到达一条超长用户消息，检查安装后的窗口状态。', '再只加入推理项，检查后缀为空时不会出现成对的空提示。'],
  relatedLessonIds: ['context-engineering', 'memory-and-long-running'],
  relatedArticleIds: ['openai-responses-compaction', 'deepseek-harness-compaction', 'google-adk-context-architecture'],
};

export default teardown;
