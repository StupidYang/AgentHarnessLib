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
  title: 'openai/codex 上下文压缩深拆：三套引擎、投机式异步预压缩与原子前缀替换',
  subtitle: '直读 codex-rs 源码：看 OpenAI 如何在不阻塞主循环、不丢中途新消息的前提下完成生产级 Context Compaction',
  difficulty: '专家',
  readMinutes: 11,
  oneLiner:
    'Codex 的上下文压缩早已不是简单的“调一次模型写摘要”，而是演进为三套并行策略（本地摘要 / 远端 V2 / Token-Budget 零摘要重置）+ 投机式后台预压缩 + 持锁原子前缀替换 + 原子历史分组保护的完整子系统。',
  keyFindings: [
    '三套策略共用同一套生命周期协议：无论走本地 `compact.rs`、远端 V2 `compact_remote_v2.rs`，还是跳过摘要直接开新窗的 `compact_token_budget.rs`，都统一触发 `PreCompact` / `PostCompact` Hooks 与 `ContextCompactionItem` 事件。',
    '核心杀手锏是**投机式异步预压缩（Speculative Async Compaction）**：上下文触及 `async_compaction_threshold_percent` 阈值时，后台通过 `oneshot` 提前发起远端压缩；到检查点时再持锁校验 `history_version / model_slug / comp_hash / auth_owner`，把压缩后的前缀与中途新产生的 `suffix` 原子拼合。',
    '用 `HistoryItemGroup` 与 `i128` 预算计算守住协议不变量：把 `(tool_call, output, ImageResizeNotice)` 捆成不可拆分的原子组，并显式跳过带 `retain_across_windows` 标记的保留输出，防止压缩边界破坏工具配对。',
  ],
  sourceFiles: [
    {
      path: 'codex-rs/core/src/compact.rs',
      symbol: 'run_compact_task_inner / build_compaction_replacement_history',
      role: '本地 Responses 摘要压缩主入口，负责 Pre/PostCompact Hooks、分析打点与前缀/上下文重组',
    },
    {
      path: 'codex-rs/core/src/compact_remote_v2.rs',
      symbol: 'run_remote_compact_task_inner / RETAINED_MESSAGE_TOKEN_BUDGET',
      role: '远端 V2 压缩主协调器（保留消息预算 64,000 tokens、最多 2 次流重试、接入前台/后台双通道）',
    },
    {
      path: 'codex-rs/core/src/session/async_compaction.rs',
      symbol: 'AsyncCompactionState / maybe_start / take_ready / wait_for_pending',
      role: '投机式后台异步压缩状态机，按四元组去重并在 Session 关闭时安全取消未完成请求',
    },
    {
      path: 'codex-rs/core/src/session/compaction_replacement.rs',
      symbol: 'PrefixCompactionInstallation::assemble_replacement',
      role: '在持有 `SessionState` 锁下原子校验前缀版本、保留实时 `suffix` 并刷新易变世界状态段',
    },
    {
      path: 'codex-rs/core/src/compact_remote_v2_installation.rs',
      symbol: 'run_compaction / build_and_install_compaction',
      role: '统一安装后台候选结果或前台压缩结果；若拼上 `suffix` 后仍超限则自动回退执行一次前台压缩，并支持模型降级重试',
    },
    {
      path: 'codex-rs/core/src/compact_remote_history.rs',
      symbol: 'HistoryItemGroup / newest_history_item_groups / trim_function_call_history_to_fit_context_window',
      role: '将相邻工具调用、返回与缩放提示捆成原子组，并在超窗时用 `i128` 估算倒序截断旧工具输出',
    },
    {
      path: 'codex-rs/core/src/compact_retained_tool_outputs.rs',
      symbol: 'is_retained_tool_output',
      role: '识别携带 `retain_across_windows` / `client_authored` 元数据的独立工具输出，防止跨窗口压缩误删',
    },
    {
      path: 'codex-rs/core/src/compact_token_budget.rs',
      symbol: 'run_manual_compact_task / run_inline_auto_compact_task',
      role: 'Token-Budget 模式：跳过模型/服务端摘要，直接 `start_new_context_window` 换新窗同时保留完整 Hook 生命周期',
    },
  ],
  diagramTitle: 'openai/codex · 投机式异步压缩与原子前缀替换状态机（commit ec746e0）',
  diagramCaption:
    'Codex 将耗时的远端压缩移至后台投机执行，主循环照常推进产生 live suffix；安装阶段持锁校验四元组并原子拼合，若拼合后仍超限则回退一次前台压缩。',
  diagramSvg: `<svg viewBox="0 0 820 310" width="820" height="310" role="img" aria-label="Codex 投机式异步压缩与原子前缀替换流程">
  <defs>
    <marker id="td-arrow-openai" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--openai)" />
    </marker>
    <marker id="td-arrow-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
    </marker>
    <marker id="td-arrow-muted" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--text-muted)" />
    </marker>
  </defs>

  <rect x="18" y="16" width="784" height="278" rx="14" fill="var(--bg-elevated)" stroke="var(--openai)" stroke-width="1.8" />
  <text x="36" y="42" fill="var(--openai)" font-size="13.5" font-weight="800">openai/codex · Speculative Async Compaction + Atomic Prefix Replacement</text>

  <!-- Step 1: Trigger -->
  <rect x="36" y="60" width="195" height="96" rx="10" fill="var(--openai-soft)" stroke="var(--openai-border)" />
  <text x="133" y="84" text-anchor="middle" fill="var(--openai)" font-size="12.5" font-weight="700">1. 达到异步阈值触发</text>
  <text x="133" y="104" text-anchor="middle" fill="var(--text-secondary)" font-size="11">active_tokens ≥ threshold%</text>
  <text x="133" y="122" text-anchor="middle" fill="var(--text-secondary)" font-size="11">克隆 history 快照 + 记录</text>
  <text x="133" y="140" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">generation / model / comp_hash</text>

  <line x1="231" y1="108" x2="270" y2="108" stroke="var(--openai)" stroke-width="2" marker-end="url(#td-arrow-openai)" />

  <!-- Step 2: Parallel tracks -->
  <rect x="276" y="56" width="236" height="54" rx="9" fill="var(--accent-soft)" stroke="var(--accent-border)" />
  <text x="394" y="78" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="700">后台 Task：远端 V2 预压缩</text>
  <text x="394" y="96" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">oneshot 回传 BackgroundCompactionCandidate</text>

  <rect x="276" y="120" width="236" height="54" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="394" y="142" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="700">前台主循环：不阻塞继续推进</text>
  <text x="394" y="160" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">新产生消息落入 live suffix [prefix.len..]</text>

  <line x1="512" y1="83" x2="554" y2="104" stroke="var(--accent)" stroke-width="2" marker-end="url(#td-arrow-accent)" />
  <line x1="512" y1="147" x2="554" y2="128" stroke="var(--text-muted)" stroke-width="2" marker-end="url(#td-arrow-muted)" />

  <!-- Step 3: Atomic Install -->
  <rect x="560" y="60" width="224" height="114" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" stroke-width="1.6" />
  <text x="672" y="84" text-anchor="middle" fill="var(--ok-text)" font-size="12.5" font-weight="800">2. 持锁原子前缀替换</text>
  <text x="672" y="104" text-anchor="middle" fill="var(--text-secondary)" font-size="11">校验 generation &amp; auth_owner</text>
  <text x="672" y="122" text-anchor="middle" fill="var(--text-secondary)" font-size="11">拼装 prefix_ctx + 压缩前缀 + suffix</text>
  <text x="672" y="140" text-anchor="middle" fill="var(--text-secondary)" font-size="11">清除易变 world_state 段</text>
  <text x="672" y="158" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">advance_auto_compact_window()</text>

  <!-- Step 4: Post-install budget check -->
  <rect x="36" y="198" width="748" height="78" rx="10" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="54" y="222" fill="var(--warn-text)" font-size="12.5" font-weight="700">3. 安装后二次预算校验与回退防线（compact_remote_v2_installation.rs）</text>
  <text x="54" y="242" fill="var(--text-secondary)" font-size="11.5">• 若拼回 live suffix 后 token_limit_reached == false → 零阻塞采纳成功，直接返回</text>
  <text x="54" y="261" fill="var(--text-secondary)" font-size="11.5">• 若 suffix 过大导致仍超窗 → 自动回退执行 1 次前台 V2 压缩（且支持模型失败时切换 replacement_step_context 重试）</text>
</svg>`,
  sections: [
    {
      heading: '1. 三套压缩实现并存，为什么都要走同一套 Hook 与 Item 生命周期？',
      body: [
        '在 `codex-rs/core/src/` 下，压缩并不是单一函数，而是针对不同 Provider 能力与产品特性拆出了三套并行实现：`compact.rs`（本地向模型发 `SUMMARIZATION_PROMPT` 生成摘要）、`compact_remote_v2.rs`（调用服务端远端 V2 压缩接口，保留最高 `64,000` token 的近期关键消息）以及 `compact_token_budget.rs`（开启 `Feature::TokenBudget` 时完全跳过模型摘要，直接调用 `sess.start_new_context_window` 开启全新窗口）。',
        '值得注意的设计细节是：即便是完全不做摘要的 `compact_token_budget.rs`，依然显式发射 `TurnItem::ContextCompaction` 并完整执行 `run_pre_compact_hooks` 与 `run_post_compact_hooks`。原因很直接——外围的遥测统计、插件钩子与客户端 UI 只需要订阅统一的 Compaction 生命周期事件，不必关心底层到底走的是本地摘要、远端压缩还是硬切新窗。',
      ],
    },
    {
      heading: '2. 投机式异步预压缩：如何在不阻塞主循环的同时保证并发安全？',
      body: [
        '长会话里最伤体验的瞬间，往往是上下文撞线后整个 CLI 卡住十几秒等压缩返回。`session/async_compaction.rs` 给出的解法是**投机式后台预压缩（Speculative Async Compaction）**：只要 `Feature::AsyncCompaction` 开启、Provider 支持 `RemoteCompactionSupport::V2` 且未启用 `TokenBudget`，当活跃上下文达到 `async_compaction_threshold_percent` 时，不等到真正撞线就在后台 `TaskTracker` 中预先发起一次压缩请求。',
        '源码里对并发竞态和成本控制的处理非常克制：',
      ],
      bullets: [
        '**四元组防重复与防错配：** `CompactionAttempt` 记录 `(history_version, model_slug, compaction_hash, auth_owner)`。如果历史版本没变，绝不重复发起后台压缩；如果在等待期间切换了模型或认证身份，`wait_for_pending` 和 `build_and_install_compaction` 会直接丢弃过期候选。',
        '**锁外准备、锁内注册防关闭竞态：** `maybe_start` 先在 `sess.state` 锁内克隆历史快照并调用 `tasks.token()` 注册占位，随即释放锁在主任务上完成异步输入归一化（注释强调“保持归一化在工具归因采集之前，且不让前台步进抢跑”），最后把网络请求交由后台 `tasks.spawn` 执行。',
        '**安装期原子拼回 `suffix`：** 真正采纳后台结果时，`PrefixCompactionInstallation::assemble_replacement` 在持有 `SessionState` 锁的状态下切出后台压缩期间新增的 `suffix = &current[self.prefix.len..]`，先验证 `history_version` 与长度合法，再把 `prefix_context` + 压缩后历史 + `suffix` 拼装成新历史，并专门通过 `reset_world_state_sections` 清除易变世界状态段，迫使新窗口刷新环境信息。',
      ],
      callout: {
        type: 'insight',
        title: '拼上 live suffix 后依然超窗怎么办？',
        content:
          '`compact_remote_v2_installation.rs` 的 `run_compaction` 在安装完后台候选前缀后，会立刻再测一次 `context_window_token_status`。如果后台压缩耗时较长、期间主循环又塞进了超大工具输出导致拼完 `suffix` 仍然触发 `token_limit_reached`，它会自动把 `started_item` 置空并回退执行一次前台 V2 压缩（且前台压缩失败时支持 `should_retry_with_current_model` 切回当前模型重试）。',
      },
    },
    {
      heading: '3. 原子历史分组与 `i128` 截断兜底：如何不把工具配对劈成两半？',
      body: [
        '上下文压缩最常见的线上事故不是“摘要写得不够优美”，而是**破坏了消息协议不变量**（例如删掉了 `FunctionCall` 却留下孤立的 `FunctionCallOutput`，或把图片和紧随其后的 `ImageResizeNotice` 拆散）。',
        '在 `compact_remote_history.rs` 中，Codex 通过 `newest_history_item_groups` 从尾部向前迭代，把一条核心项 `source` 与其紧邻的前置匹配 `tool_call`（当两者均被 pin 住且 `is_matching_tool_output` 为真）以及紧邻的后置 `ImageResizeNotice` 绑定为一个 `HistoryItemGroup`。选择保留或截断时一律以 Group 为最小原子单位。',
        '在真正超窗的兜底函数 `trim_function_call_history_to_fit_context_window` 中，还有两处老道细节：一是累加 Token 时专门使用 `i128`（源码注释指出，普通估算器的 `i64` 饱和加法可能会掩盖真实溢出，导致删掉一项后估算值仍不准确）；二是通过 `compact_retained_tool_outputs.rs` 检查元数据 `retain_across_windows.unwrap_or(client_authored)`，显式跳过需要跨窗口常驻的客户端保留输出。',
      ],
    },
    {
      heading: '4. 2026.12 演进（T-01-E1）：强制压缩断网重试、后台开关门控与历史音频总量裁剪',
      body: [
        '此前版本中，强制压缩路径在遇到瞬时断网或上游拒绝历史音频总量时，重试语义与主模型采样链路并不对齐：前台远端压缩若中途断线容易直接失败，后台异步压缩在线程关闭自动压缩后仍存在启动/等待边界，且历史音频超限时容易与网络重试预算混在一起。',
        '在 2026-12 上游演进（`#66419`、`#65473`、`#66469`，源码核验提交 `9290ff0`）中，Codex 把压缩重试与取消边界拆得极为清晰：',
      ],
      bullets: [
        '**前台远端压缩 vs 回合后压缩 vs 本地压缩：** 前台远端压缩（`compact_remote_v2.rs::run_remote_compaction_request_v2`）改为复用与普通模型采样一致的 `ResponsesStreamRetryState` + `handle_response_stream_error` 状态机，支持短暂断线重试与 WebSocket 失败自动回退 HTTP，同时通过 `.or_cancel(cancellation)` 在等待退避期间响应用户/回合取消，且原始 `prompt.input` 仅临时压入 `ResponseItem::CompactionTrigger {}` 并在失败回退时立刻 `pop()`，确保原始输入不被污染；回合后（Background/post-turn）远端压缩仍受限于更克制的传输重试上限（每种传输最多两次重试），防止后台投机任务无限占用连接；本地压缩则走独立摘要生成调用。',
        '**关闭自动压缩后的后台门控（`#65473`）：** `session/async_compaction.rs::enabled()` 显式校验 `sess.allows_auto_compaction()`（与 `Feature::AsyncCompaction`、`AsyncCompactionRootOnly`、`!Feature::TokenBudget` 共同组成门控）。当线程关闭自动压缩后，既不再发起新的投机后台压缩请求，也不会在检查点等待遗留的后台候选结果。',
        '**历史音频总量被拒的独立裁剪循环（`#66469`）：** `compact_remote_v2_attempt.rs` 在网络重试外层维护独立的 `audio_retries` 计数与 `retried_file` 标记。当上游返回 `compact_audio::combined_limit(error.details())` 时，调用 `compact_audio::retry_compaction` 按音频预算（`MAX_HYDRATED_AUDIO_BYTES = 64 MiB`）裁剪并保留引用转写，同时执行 `client.discard_websocket_continuation("audio_retry")` 丢弃旧 WS 续传态；这与网络流断线重试完全分账，且裁剪结果通过正常压缩检查点（`prompt_input` / `prompt_input_metadata`）持久化以支持跨检查点恢复。',
      ],
      callout: {
        type: 'warning',
        title: '边界与核验范围',
        content:
          '上述行为均基于上游 `main` 源码（`compact_remote_v2.rs`、`compact_remote_v2_attempt.rs`、`compact_audio.rs`、`session/async_compaction.rs`）静态核验，不等同于已全量发布或线网实测结果；若文件在 preflight 后消失（`rejected_file_id`），最多给予一次文件级回退重试（`retried_file = true`），避免在缺失音频文件上死循环。',
      },
    },
  ],
  invariants: [
    '前台未建立 `turn_state` 时禁止在 `PreTurn` 阶段抢跑启动后台压缩（`async_compaction.rs`），确保后端先完成模型固定（model pin）。',
    '所有压缩候选在安装前必须在 `SessionState` 互斥锁内重新校验 `history_version == prefix.generation`、`items.len() >= prefix.len` 与 `auth_owner` 一致；任何不匹配都直接放弃替换，绝不覆盖新历史。',
    '后台任务哪怕最终被丢弃，其已完成的远端调用仍会产生计费，因此 `shutdown()` 关闭会话时会取消 `shutdown_cancellation` 并等待 `tasks` 排空记账（drain completed usage charging）。',
    '倒序截断旧工具输出时，受 `should_retain_client_item` 与 `is_retained_tool_output` 保护的条目不可被改写，且估算总 Token 必须以 `i128` 计算以防 `i64` 饱和失真。',
  ],
  codeExcerpts: [
    {
      title: '原子前缀替换核心逻辑（节选自 codex-rs/core/src/session/compaction_replacement.rs）',
      lang: 'rust',
      filename: 'codex-rs/core/src/session/compaction_replacement.rs',
      caption: '持锁校验快照代数与长度 → 切出中途新增 suffix → 重装前缀并清除易变世界状态段。',
      code: `// Validate immediately before slicing and replacing the captured prefix.
if state.history.history_version() != self.prefix.generation
    || state.history.annotated_items().len() < self.prefix.len
    || auth_owner != self.prefix.auth_owner
{
    return None;
}
let current = state.history.annotated_items();
let suffix = &current[self.prefix.len..];
// ... insert initial_context & splice prefix_context at 0..0 ...
items.extend_from_slice(suffix);
// Volatile sections must refresh in the new window even if their
// previous messages and comparison state survived in the suffix.
for section_id in self.reset_world_state_sections {
    world_state_baseline.remove_section(section_id);
}
let (window_number, window_ids) = state.advance_auto_compact_window();`,
    },
  ],
  crossRepoCompare: [
    {
      repo: 'openai/codex',
      approach: '三套策略（本地摘要 / 远端 V2 / Token-Budget 重置）+ 投机式后台异步预压缩 + 持锁 `prefix + suffix` 原子替换',
      tradeoff: '极大降低长会话压缩时的前台卡顿感，但实现复杂度高，且被丢弃的投机压缩仍会消耗服务端 Token 费用。',
    },
    {
      repo: 'deepseek-ai/deepseek-harness',
      approach: '不可变事件日志（Log）+ `surfaceOp: replace` 替换表层视图（Surface），提交前重验选区跨度，变动则返回 `changed` 放弃覆盖',
      tradeoff: '审计与崩溃重放极其干净，不物理替换内存数组；同步等待摘要生成，无投机预压缩额外费用。',
    },
    {
      repo: 'google/adk-python',
      approach: 'Session 事件流与 Working Context 编译视图解耦，每轮经有序 Processor 管道投影并按需卸载大 Artifact',
      tradeoff: '抽象最清晰、最适合多 Agent 定制不同视图；需要自行权衡动态改写旧事件对 KV-Cache 命中率的影响。',
    },
  ],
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
      change:
        '【T-01-E1 演进】前台远端压缩复用 `ResponsesStreamRetryState` + `handle_response_stream_error`（支持断线重试、WebSocket 转 HTTP 与退避期取消），回合后压缩保持每种传输最多两次重试上限；`async_compaction::enabled()` 增加 `sess.allows_auto_compaction()` 门控；历史音频总量超限走独立 `audio_retries` + `compact_audio::retry_compaction` 裁剪并跨检查点恢复，与断网重试分账。',
    },
  ],
  engineeringChecklist: [
    '把压缩抽象为统一生命周期（`PreCompact` / `PostCompact` Hooks + 显式事件项），让本地摘要、远端压缩与硬开新窗可无感切换。',
    '若做异步后台压缩，提交替换时必须在锁内校验 `history_version`（或选区哈希）与模型/身份签名，并将压缩期间新到达的 `suffix` 原子拼回，再二次核查是否仍超预算。',
    '把 `(tool_call, tool_output, 附属提示)` 绑定为不可拆分的原子分组，禁止压缩或截断边界把工具调用与结果劈开。',
    '为客户端显式注入的持久状态（如审批记录、跨窗保留输出）打上不可折叠元数据标记，防止自动压缩误删关键约束。',
  ],
  relatedLessonIds: ['context-engineering', 'memory-and-long-running'],
  relatedArticleIds: ['openai-responses-compaction', 'deepseek-harness-compaction', 'google-adk-context-architecture'],
};

export default teardown;
