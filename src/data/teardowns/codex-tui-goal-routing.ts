import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'codex-tui-goal-routing',
  repo: 'openai/codex',
  repoUrl: 'https://github.com/openai/codex',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: '77d7d2041b3a1b03131ae6e78a5096ff11dc1691',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'Codex TUI 裸 `/goal` 为什么不等于 `/goal 加目标`？',
  subtitle: '拆解 v0.178.0 TUI 的 `slash_input.rs`、`slash_dispatch.rs` 与 `launch_overrides.rs`：分清 Persistent 可用与不可用两套路径下，裸命令选模式、带参当普通 prompt 与旧 Goals 草稿的边界。',
  domain: '执行循环',
  mechanisms: ['参数校验', '状态机'],
  scenarios: ['排查运行异常', '运行中断后继续'],
  difficulty: '进阶',
  readMinutes: 8,
  oneLiner:
    '在支持 Persistent 模式的 Codex TUI 中，输入裸 `/goal` 会直接切换 Persistent 推理档位（当前模型不支持时只列出可用模型，且不提交 `UserTurn`），而带文字的 `/goal improve benchmark coverage` 则保留为整条普通 prompt 直接提交给 `Op::UserTurn`，并不会创建传统 Goal 对象；只有当 Persistent 不可用且开启传统 `Feature::Goals` 时，裸 `/goal` 才打开旧目标菜单、带参命令才发出 `SetThreadGoalDraft`。启动覆盖层 `disable_goals()` 仍仅作用于新建会话，恢复与分叉保留既有目标。',
  keyFindings: [
    '在 `slash_input.rs`（`77d7d204` L7-8、L103-120）与 `slash_dispatch.rs`（L462-468）中，只要当前 TUI 支持 Persistent 模式，**裸 `/goal`**（非 Queued）就会走 `handle_persistent_command(cmd)`：直接把会话切到 `ReasoningEffortConfig::Persistent`（若当前模型不支持，则弹出仅含合格模型的选择器），既不发送 `Op::UserTurn`，也不会打开 `OpenThreadGoalMenu`。',
    '在同样支持 Persistent 的条件下，用户输入带文字的 `/goal improve benchmark coverage` 不会匹配裸命令，而是作为完整原文进入普通 `Op::UserTurn`（见 `persistent_catalog_preserves_typed_goal_text`，L1149-1193），并不会建立传统 Goal 对象。需要特别注意：上游该带参测试只断言了 `UserTurn` 文本，未显式检查 app-event 通道无 `SetThreadGoalDraft`，工程复核时应补上该负控断言。',
    '只有当 Persistent 不可用且 `Feature::Goals` 开启时，`/goal` 才退回传统 Goals 路径：裸 `/goal` 在有 `thread_id` 时发送 `OpenThreadGoalMenu`（无 `thread_id` 展示 `GOAL_USAGE`），而带文字的 `/goal`（如 `goal_slash_command_with_extra_os_emits_set_goal_event`，L873-897）才发出 `AppEvent::SetThreadGoalDraft` 且不提交 `UserTurn`。',
    '在另一提交 `eddf6d54` 的 `launch_overrides.rs`（L110-125）中，`disable_goals()` 仅对新建线程关闭 `features.goals`，恢复（resume）或分叉（fork）必须保留既有目标；以上全部路由和启动默认均仅限 TUI，不可外推至 GUI 或纯 API。',
  ],
  sourceFiles: [
    {
      id: 'codex-tui-goal-composer',
      path: 'codex-rs/tui/src/bottom_pane/chat_composer/slash_input.rs',
      symbol: 'bare_command',
      lines: [103, 120],
      role: 'Composer 解析入口：当 Persistent 可用时，仅裸 `/goal` 作为命令处理，带后续文本的输入保留为普通消息。',
    },
    {
      id: 'codex-tui-goal-slash',
      path: 'codex-rs/tui/src/chatwidget/slash_dispatch.rs',
      symbol: 'handle_persistent_command',
      lines: [462, 483],
      role: '分派入口：Persistent 可用且非 Queued 时将 `SlashCommand::Goal` 路由到 `handle_persistent_command`；否则在 `Feature::Goals` 开启时退回 `OpenThreadGoalMenu` / `GOAL_USAGE`。',
    },
    {
      id: 'test-codex-tui-goal-bare',
      path: 'codex-rs/tui/src/chatwidget/tests/slash_commands.rs',
      symbol: 'persistent_commands_use_the_current_model_or_offer_only_eligible_models',
      lines: [976, 1038],
      role: '裸 `/goal` 与 `/persistent` 对照测试：验证选择 `ReasoningEffortConfig::Persistent`、不触发 `OpenThreadGoalMenu`、不提交 `UserTurn`，以及当前模型不支持时仅列合格模型。',
    },
    {
      id: 'test-codex-tui-goal-typed',
      path: 'codex-rs/tui/src/chatwidget/tests/slash_commands.rs',
      symbol: 'persistent_catalog_preserves_typed_goal_text',
      lines: [1149, 1193],
      role: 'Persistent 可用时的带参 `/goal` 测试：验证完整原文 `/goal improve benchmark coverage` 作为普通 `Op::UserTurn` 提交（未断言无 `SetThreadGoalDraft`）。',
    },
    {
      id: 'test-codex-tui-goal-legacy',
      path: 'codex-rs/tui/src/chatwidget/tests/slash_commands.rs',
      symbol: 'goal_slash_command_with_extra_os_emits_set_goal_event',
      lines: [873, 897],
      role: '传统 Goals 正控测试：Persistent 不可用且开启传统 Goals 时，带目标文字的 `/goal` 发出 `AppEvent::SetThreadGoalDraft` 且无 `UserTurn`。',
    },
    {
      id: 'codex-tui-launch-disable-goals',
      commitSha: 'eddf6d54f2ba8a7599ceab8b80fbfef077a5dcb6',
      path: 'codex-rs/tui/src/app_server_session/launch_overrides.rs',
      symbol: 'disable_goals',
      lines: [110, 125],
      role: '演进（eddf6d54）：仅对新建会话写入 `features.goals = false`，resume 与 fork 保留既有目标不被覆盖。',
    },
    {
      id: 'test-codex-tui-startup-defaults',
      commitSha: 'eddf6d54f2ba8a7599ceab8b80fbfef077a5dcb6',
      path: 'codex-rs/tui/src/app/tests/startup_defaults_tests.rs',
      symbol: 'ReasoningEffort::Persistent',
      lines: [1135, 1155],
      role: '演进（eddf6d54）：测试 Persistent 推理档位与启动默认覆盖在新会话与恢复/分叉路径上的边界。',
    },
  ],
  diagramTitle: 'Codex TUI `/goal` 路由：Persistent 可用 vs 传统 Goals（v0.178.0）',
  diagramCaption: 'Persistent 可用时：裸 /goal 切模式，带文字当普通 UserTurn；Persistent 不可用且开 Goals 时：裸 /goal 开旧菜单，带文字发 SetThreadGoalDraft。',
  diagramSvg: `<svg viewBox="0 0 820 276" width="820" height="276" role="img" aria-label="Codex TUI /goal 在 Persistent 可用与传统 Goals 下的分流">
  <rect x="1" y="1" width="818" height="274" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="22" width="184" height="184" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="110" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">TUI 输入 /goal</text>
  <text x="110" y="84" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">1. Persistent 是否可用</text>
  <text x="110" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">2. 裸命令 vs 带文字</text>
  <text x="110" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">3. Feature::Goals 开关</text>
  <text x="110" y="160" font-size="11" text-anchor="middle" fill="var(--text-muted)">仅限 TUI，不外推 GUI</text>

  <path d="M206 72h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M206 164h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="238" y="22" width="564" height="86" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="254" y="44" font-size="12" font-weight="700" fill="var(--accent)">路径 A：Persistent 可用（v0.178.0 默认新路径）</text>
  <text x="254" y="65" font-size="11.5" fill="var(--text)">• 裸 /goal → handle_persistent_command：选 Persistent 模式或列合格模型，无 UserTurn</text>
  <text x="254" y="85" font-size="11.5" fill="var(--text-secondary)">• /goal &lt;文字&gt; → 整条原文作普通 Op::UserTurn 提交，不建传统 Goal 对象</text>

  <rect x="238" y="120" width="564" height="86" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="254" y="142" font-size="12" font-weight="700" fill="var(--accent)">路径 B：Persistent 不可用且开启传统 Feature::Goals</text>
  <text x="254" y="163" font-size="11.5" fill="var(--text)">• 裸 /goal → 有 thread_id 发 OpenThreadGoalMenu，无则提示 GOAL_USAGE</text>
  <text x="254" y="183" font-size="11.5" fill="var(--text-secondary)">• /goal &lt;文字&gt; → 发 AppEvent::SetThreadGoalDraft，不提交 UserTurn（disable_goals 仅限新会话）</text>

  <rect x="18" y="220" width="784" height="38" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="244" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">排查时把「模式选择」「普通 UserTurn 原文」「传统 SetThreadGoalDraft」三件事分开断言。</text>
</svg>`,
  sections: [
    {
      heading: 'Persistent 可用时：裸 `/goal` 切模式，带文字的 `/goal` 当普通 prompt',
      body: [
        '在 Codex TUI（v0.178.0，`77d7d204`）里，斜杠输入层 `slash_input.rs` 在文件头直接定下了规则：`When Persistent is available, bare /goal selects it. Typed objectives remain ordinary messages`。当用户输入**裸 `/goal`**（无后续参数，且分派来源不是 `Queued`）且 `self.persistent_mode_available()` 为真时，`slash_dispatch.rs` 会把 `SlashCommand::Goal` 直接路由给 `handle_persistent_command(cmd)`，发出 `AppEvent::SelectSessionModel { effort: Some(ReasoningEffortConfig::Persistent), .. }`。若当前模型不支持 Persistent，则弹出仅包含合格模型的选择器，全程既不提交 `Op::UserTurn`，也不触发 `OpenThreadGoalMenu`。',
        '反过来，当 Persistent 可用时用户输入**带目标文字的 `/goal improve benchmark coverage`**，`bare_command` 不会将其当作裸命令拦截，整条文本（包含 `/goal` 前缀）直接作为普通用户消息提交为 `Op::UserTurn`（无论是直接回车提交，还是在回合进行中按 Tab 排队）。不要把这条路径误判成“创建了 Goal 对象”——同时也要注意，上游单测 `persistent_catalog_preserves_typed_goal_text` 只断言了 `Op::UserTurn` 收到完整原文，并未显式检查 `app_event` 通道没有 `SetThreadGoalDraft`，自己在复核时应补上该负控检查。',
      ],
      evidence: [
        'codex-tui-goal-composer',
        'codex-tui-goal-slash',
        'test-codex-tui-goal-bare',
        'test-codex-tui-goal-typed',
      ],
    },
    {
      heading: 'Persistent 不可用时的传统 Goals 正控，以及新会话 vs resume/fork 边界',
      body: [
        '只有当 Persistent 不可用且开启传统 `Feature::Goals` 时，`/goal` 才走传统 Goals 逻辑：裸 `/goal` 在绑定了 `thread_id` 时发出 `AppEvent::OpenThreadGoalMenu { thread_id }`（无线程则展示 `GOAL_USAGE`），带目标文字的 `/goal`（单测 `goal_slash_command_with_extra_os_emits_set_goal_event` 用 `/goooooooooooal --tokens 98.5K improve benchmark coverage` 作正控）才会发出 `AppEvent::SetThreadGoalDraft` 且不产生 `UserTurn`。',
        '在另一提交 `eddf6d54` 的 `launch_overrides.rs`（L110-125）中，`disable_goals()` 明确只对**新建线程**注入 `features.goals = false`；对于恢复（resume）和分叉（fork）的既有线程，启动覆盖层必须保留原线程的 Goal 配置，避免新会话默认参数把老会话正在运行的目标关掉。以上全部行为都属于 TUI 客户端路由与启动层，不能直接外推到 GUI 或纯 API。',
      ],
      evidence: [
        'test-codex-tui-goal-legacy',
        'codex-tui-launch-disable-goals',
        'test-codex-tui-startup-defaults',
      ],
      callout: {
        type: 'warning',
        title: '纠错说明与静态核对边界',
        content:
          '2026-12-18 初版误把 Persistent 可用时的行为写反（错将裸 `/goal` 写成打开旧目标菜单、将带参 `/goal` 写成必建 Goal 对象）。本次按 `77d7d204` 源码与三组单测完整更正。本机未安装 Rust 工具链，未运行 `cargo test -p codex-tui`，结论基于固定提交静态核对。',
      },
    },
  ],
  verification: {
    input:
      '同一 TUI 固定提交 `77d7d204`（`slash_input.rs`、`slash_dispatch.rs`、`slash_commands.rs`）与 `eddf6d54`（`launch_overrides.rs`、`startup_defaults_tests.rs`）：对照 Persistent 可用 vs 不可用、裸 `/goal` vs 带文字 `/goal`、以及新建 vs resume/fork。',
    assertion:
      'Persistent 可用时：裸 `/goal` 选 `ReasoningEffortConfig::Persistent`（当前模型不支持时仅列合格模型）、无 `UserTurn`、无 `OpenThreadGoalMenu`；带文字 `/goal` 整条原文进入 `Op::UserTurn` 且补充断言 app-event 无 `SetThreadGoalDraft`。Persistent 不可用且开启传统 Goals 时：带文字 `/goal` 发 `SetThreadGoalDraft` 作为正控。`disable_goals()` 仅作用于新线程而保留 resume/fork。',
    result:
      '本机未安装 Rust 工具链，未执行 `cargo test`；结论基于 `77d7d204` 与 `eddf6d54` 源码及三组单测静态核对，并通过 `npm run check:sources` 在线校验全部 7 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 `cargo test`，上游带参测试未显式断言无 `SetThreadGoalDraft`，且未覆盖 GUI/API 或真实服务端 Persistent 会话。',
    command:
      '在 codex/codex-rs 目录安装 Rust 工具链后运行：cargo test -p codex-tui persistent_commands_use_the_current_model_or_offer_only_eligible_models persistent_catalog_preserves_typed_goal_text goal_slash_command_with_extra_os_emits_set_goal_event startup_defaults_tests',
  },
  invariants: [
    'Persistent 可用且非 Queued 时，裸 `/goal` 只做模式切换（或列出支持 Persistent 的模型），不提交 `UserTurn`、不打开旧 `OpenThreadGoalMenu`。',
    'Persistent 可用时，带后续文字的 `/goal <text>` 按普通用户消息进入 `Op::UserTurn`，不自动创建传统 Goal 对象。',
    '仅当 Persistent 不可用且开启 `Feature::Goals` 时，带文字 `/goal` 才触发 `SetThreadGoalDraft`；`disable_goals()` 仅对新建线程生效，resume 与 fork 保留既有目标。',
  ],
  codeExcerpts: [
    {
      title: 'TUI `/goal` 在 Persistent 可用与传统 Goals 之间的分派',
      lang: 'rust',
      code: `SlashCommand::Persistent => self.handle_persistent_command(cmd),
SlashCommand::Goal
    if source != SlashCommandDispatchSource::Queued
        && self.persistent_mode_available() =>
{
    self.handle_persistent_command(cmd);
}
SlashCommand::Goal => {
    if !self.config.features.enabled(Feature::Goals) { return; }
    if let Some(thread_id) = self.thread_id {
        self.app_event_tx.send(AppEvent::OpenThreadGoalMenu { thread_id });
        self.append_message_history_entry("/goal".to_string());
    } else {
        self.add_info_message(GOAL_USAGE.to_string(), Some(GOAL_USAGE_HINT.to_string()));
    }
}`,
      caption: '摘自 `slash_dispatch.rs`（77d7d204 L462-483）：Persistent 可用时优先走 `handle_persistent_command`，仅在其不可用时才落入传统 Goals 菜单分支。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: '77d7d20 / eddf6d5',
      url: 'https://github.com/openai/codex/commit/77d7d2041b3a1b03131ae6e78a5096ff11dc1691',
      change: '梳理 Codex v0.178.0 TUI 的 `/goal` 裸命令与带参命令分流，以及新会话 vs resume/fork 的 `disable_goals` 保护边界。',
    },
    {
      date: '2026.12.19',
      ref: 'T-71-E1 纠错 (77d7d20)',
      url: 'https://github.com/openai/codex/blob/77d7d2041b3a1b03131ae6e78a5096ff11dc1691/codex-rs/tui/src/bottom_pane/chat_composer/slash_input.rs',
      change: '更正初稿将 Persistent 与传统 Goals 写反的结论：补齐 `slash_input.rs` 与三组单测证据，明确 Persistent 可用时裸 `/goal` 切 Persistent 模式、带文字 `/goal` 原样作普通 `UserTurn` 提交，仅在 Persistent 不可用且开启 `Feature::Goals` 时才走传统菜单与 `SetThreadGoalDraft`。',
    },
  ],
  engineeringChecklist: [
    '在客户端复用旧斜杠命令承载新模式（如用 `/goal` 承载 Persistent）时，把「无参切模式」「带参当普通 prompt」与「旧特性开关回退」拆成三组独立用例。',
    '对“不应触发旧副作用”的新路径（如 Persistent 可用时带参 `/goal`），测试里除了断言新输出（`UserTurn` 原文），还应显式断言旧事件（`SetThreadGoalDraft`）未发出。',
    '将启动默认覆盖项限制在“新建会话”路径，对 `resume`/`fork` 显式保留原会话的持久特性开关，且不把 TUI 结论外推到 GUI/API。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'full-nano-codex'],
  relatedArticleIds: ['openai-unrolling-codex', 'openai-codex-platform'],
};

export default teardown;
