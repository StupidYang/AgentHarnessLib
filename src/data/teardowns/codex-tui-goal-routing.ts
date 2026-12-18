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
  subtitle: '拆解 v0.178.0 TUI 的 `slash_dispatch.rs` 与 `launch_overrides.rs`：区分 Persistent 菜单路由、带参目标创建以及新会话与 resume/fork 的关闭边界。',
  difficulty: '进阶',
  readMinutes: 7,
  oneLiner:
    '在支持 Persistent 模式的 Codex TUI 中，输入裸 `/goal` 与输入 `/goal improve benchmark coverage` 走的不是同一条路径：前者在有 `thread_id` 时打开交互式目标菜单（`OpenThreadGoalMenu`）或给出用法提示，后者才真正提交目标文本并建立 Goal 对象。此外，启动覆盖层 `disable_goals()` 只作用于新会话，恢复（resume）或分叉（fork）必须保留既有目标。',
  keyFindings: [
    '`slash_dispatch.rs`（`77d7d204` L463-483）在 Persistent 可用与常规路径之间分流 `/goal`：当 `Feature::Goals` 开启且用户提交裸 `/goal` 时，已有 `thread_id` 会发送 `AppEvent::OpenThreadGoalMenu { thread_id }` 并记入命令历史，无 `thread_id` 则只展示 `GOAL_USAGE` 与示例提示，不会发送空目标给模型。',
    '只有带目标文字的 `/goal <text>` 才会解析目标内容并进入目标设置/持久化流程，因此在排查 TUI 行为时必须把“UI 模式切换”“发往服务端的文本”与“实际 Goal 对象”三件事分开记录。',
    '在另一提交 `eddf6d54` 的 `launch_overrides.rs`（L111-120）中，`disable_goals()` 明确注释“Only fresh threads opt out. Resuming or forking must preserve existing goals”，确保启动期关闭目标开关只影响新会话，绝不破坏恢复或分叉旧线程里已存在的目标。',
  ],
  sourceFiles: [
    {
      id: 'codex-tui-goal-slash',
      path: 'codex-rs/tui/src/chatwidget/slash_dispatch.rs',
      symbol: 'OpenThreadGoalMenu',
      lines: [463, 484],
      role: '区分 Persistent 可用时的命令路由与裸 `SlashCommand::Goal`（打开目标菜单或打印用法提示，不提交空目标）。',
    },
    {
      id: 'codex-tui-goal-helpers',
      path: 'codex-rs/tui/src/chatwidget/tests/helpers.rs',
      symbol: 'enable_traditional_goals',
      lines: [330, 350],
      role: 'TUI `ChatWidget` 目标特性测试夹具入口，用于开启传统 Goals 特性并驱动斜杠命令分发。',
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
  diagramTitle: 'Codex TUI `/goal` 路由与新会话/恢复边界（v0.178.0）',
  diagramCaption: '裸 /goal 触发交互菜单或用法提示；带参 /goal 创建目标对象；disable_goals 仅限新线程，不动 resume/fork。',
  diagramSvg: `<svg viewBox="0 0 820 246" width="820" height="246" role="img" aria-label="Codex TUI /goal 命令路由与会话边界">
  <rect x="1" y="1" width="818" height="244" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="184" height="150" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="110" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">TUI 输入 /goal</text>
  <text x="110" y="84" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">检查 Feature::Goals</text>
  <text x="110" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">检查 persistent_mode</text>
  <text x="110" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">区分裸命令 vs 带文字</text>

  <path d="M206 66h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M206 136h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="238" y="24" width="564" height="68" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="254" y="46" font-size="12" font-weight="700" fill="var(--accent)">裸 /goal（无目标文本）→ 打开菜单或提示用法</text>
  <text x="254" y="66" font-size="11.5" fill="var(--text)">有 thread_id → AppEvent::OpenThreadGoalMenu；无 thread_id → 显示 GOAL_USAGE</text>
  <text x="254" y="83" font-size="11.5" fill="var(--text-secondary)">不直接构造 Goal 对象，也不把裸 "/goal" 当正文发给模型</text>

  <rect x="238" y="104" width="564" height="70" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="254" y="126" font-size="12" font-weight="700" fill="var(--accent)">新会话 vs resume / fork（launch_overrides.rs）</text>
  <text x="254" y="146" font-size="11.5" fill="var(--text)">disable_goals() 仅对新建线程写 features.goals = false</text>
  <text x="254" y="164" font-size="11.5" fill="var(--text-secondary)">resume / fork 必须保留既有目标状态；结论仅限 TUI，不外推 GUI / API</text>

  <rect x="18" y="190" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="213" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">排查时务必把 TUI 模式、实际发送文本与后端 Goal 对象三者分开核对。</text>
</svg>`,
  sections: [
    {
      heading: '裸 `/goal` 与 `/goal <目标>` 在 TUI 中走两条不同分支',
      body: [
        '在 Codex TUI（v0.178.0）的 `slash_dispatch.rs` 中，斜杠命令 `/goal` 并不是简单的字符串前缀替换：当用户提交裸 `/goal` 时，分发器先检查 `Feature::Goals` 是否开启；如果当前已经绑定了 `thread_id`，就发送 `AppEvent::OpenThreadGoalMenu { thread_id }` 打开目标管理菜单并把 `"/goal"` 写入本地命令历史；如果尚未建立线程，则只输出 `GOAL_USAGE` 和示例提示 `Example: /goal improve benchmark coverage`。',
        '只有当用户输入带实际目标文本的 `/goal <目标>` 时，才会走目标创建/设置逻辑。因此不能把“敲了裸 `/goal` 弹出菜单”当成“已经提交了一个 Goal 对象”。',
      ],
      evidence: ['codex-tui-goal-slash', 'codex-tui-goal-helpers'],
    },
    {
      heading: '新会话与 resume/fork 的启动覆盖边界（`eddf6d54`）',
      body: [
        '在 `codex-rs/tui/src/app_server_session/launch_overrides.rs`（`eddf6d54` L111-125）中，`disable_goals()` 明确只对**新建线程**注入 `features.goals = false`；对于恢复（resume）和分叉（fork）的既有线程，启动覆盖层必须保留原线程的 Goal 配置，不会因为新会话的默认参数把老会话正在跑的目标悄悄关掉。需要注意，以上路由与启动默认逻辑属于 TUI 客户端行为，不能直接外推到 GUI 或纯 API 客户端。',
      ],
      evidence: ['codex-tui-launch-disable-goals', 'test-codex-tui-startup-defaults'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本机未安装 Rust 工具链，未运行 `cargo test -p codex-tui`；结论基于固定提交 `77d7d204` 与 `eddf6d54` 源码与单测静态核对，范围仅限 TUI，不外推 GUI/API。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `77d7d204`（`slash_dispatch.rs`、`helpers.rs`）与 `eddf6d54`（`launch_overrides.rs`、`startup_defaults_tests.rs`）：对照裸 `/goal`、带参 `/goal` 与新会话 vs resume/fork。',
    assertion:
      '裸 `/goal` 在已有线程时发 `OpenThreadGoalMenu`、无线程时提示 `GOAL_USAGE`；`disable_goals()` 仅作用于新线程而保留 resume/fork 既有目标。',
    result:
      '本机未安装 Rust 工具链，未执行 `cargo test`；结论基于两笔固定提交源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 4 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 `cargo test`，未覆盖 GUI/API 入口或真实服务端 Persistent 会话交互。',
    command:
      '在 codex/codex-rs 目录安装 Rust 工具链后运行：cargo test -p codex-tui startup_defaults_tests',
  },
  invariants: [
    'TUI 裸 `/goal` 仅打开目标菜单或显示用法提示，不构造空目标对象也不向模型发送裸命令正文。',
    '`launch_overrides.rs` 中的 `disable_goals()` 仅对新建线程生效，resume 与 fork 必须保留既有目标。',
  ],
  codeExcerpts: [
    {
      title: 'TUI 裸 /goal 命令分发与菜单触发',
      lang: 'rust',
      code: `SlashCommand::Goal => {
    if !self.config.features.enabled(Feature::Goals) { return; }
    if let Some(thread_id) = self.thread_id {
        self.app_event_tx.send(AppEvent::OpenThreadGoalMenu { thread_id });
        self.append_message_history_entry("/goal".to_string());
    } else {
        self.add_info_message(GOAL_USAGE.to_string(), Some(GOAL_USAGE_HINT.to_string()));
    }
}`,
      caption: '摘自 `slash_dispatch.rs`，展示裸 `/goal` 在有无 `thread_id` 时的不同 UI 路由。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: '77d7d20 / eddf6d5',
      url: 'https://github.com/openai/codex/commit/77d7d2041b3a1b03131ae6e78a5096ff11dc1691',
      change: '梳理 Codex v0.178.0 TUI 的 `/goal` 裸命令与带参命令分流，以及新会话 vs resume/fork 的 `disable_goals` 保护边界。',
    },
  ],
  engineeringChecklist: [
    '在 CLI/TUI 中设计带参斜杠命令时，明确区分“无参打开交互菜单/帮助”与“带参写入业务状态”，避免把空命令发进模型回合。',
    '将启动默认覆盖项限制在“新建会话”路径，对 `resume`/`fork` 显式保留原会话的持久特性开关。',
    '排查客户端命令问题时，分开记录 UI 模式、实际发出的请求文本和后端状态对象。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'full-nano-codex'],
  relatedArticleIds: ['openai-unrolling-codex', 'openai-codex-platform'],
};

export default teardown;
