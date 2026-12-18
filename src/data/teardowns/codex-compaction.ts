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
  title: 'openai/codex 上下文压缩：聊太长快爆窗了，怎么做到“边聊边压缩”不卡顿？',
  subtitle: '看 OpenAI 如何把枯燥的“写摘要”做成后台提前预热、断网能重试、还不拆散工具调用的防爆窗引擎',
  difficulty: '专家',
  readMinutes: 10,
  oneLiner:
    '普通 Agent 聊到快爆窗时，整个界面会卡死十几秒等模型写完摘要。Codex 的绝招是**“提前在后台偷偷压缩前半段”**：前台照常跟你聊天，等后台压完了，再把新聊的几句无缝拼回后面；遇到断网、音频超限或工具配对边界，也有各自独立的兜底机制。',
  keyFindings: [
    '**先打提前量，不卡主界面**：快到上下文上限时，Codex 不等彻底爆窗，先在后台偷偷把前半段历史发去压缩；前台照常跑，压完后持锁把“压缩后的前半段 + 刚才新聊的后半段”原位拼回（`async_compaction.rs`）。',
    '**绝不把一次工具调用劈成两半**：压缩或截断时，把“模型调用工具 + 工具返回结果 + 图片缩放提示”捆成不可拆分的整体，绝不删了调用却留下孤零零的结果把模型搞糊涂（`HistoryItemGroup`）。',
    '**三条兜底路线 + 断网/音频分账重试**：支持本地摘要、远端服务端压缩、直接硬开新窗三种模式；前台远端压缩遇到断网会自动重试或从 WebSocket 切回 HTTP，历史音频超限时则走独立的音频裁剪重试，不浪费网络重试次数。',
  ],
  storyGuide: {
    scenario:
      '**OpenAI Codex** 是官方的命令行与桌面端编码 Agent。当你让它连续改几十个文件、跑几十轮测试时，对话记录和工具输出会迅速膨胀，很快就会逼近大模型的上下文窗口上限。',
    problem:
      '一旦撞到上下文上限，如果不压缩就会直接报错中断；如果停下来临时让模型写一份总结，整个界面会卡死十几秒，而且一不小心把“调用工具”和“工具返回结果”从中间劈开，模型还会直接报错。',
    options: [
      {
        name: '方案 A：直接截掉最早的对话',
        how: '上下文满了就把最老的消息按条扔掉。',
        pros: '零延迟、不花额外 Token。',
        cons: '丢掉前期目标和关键决策，容易劈断工具调用配对导致 API 报错。',
      },
      {
        name: '方案 B：撞线时停下来同步写摘要',
        how: '满窗时冻结界面，发一次大模型请求把历史总结成一段文字再继续。',
        pros: '保留核心记忆，实现简单。',
        cons: '每次压缩主界面都要白等十几秒，打断编码心流。',
      },
      {
        name: '方案 C：提前后台异步预压缩 + 原位无缝拼回',
        how: '快满窗时在后台偷偷把前半段发去压缩，前台继续正常聊，压完后持锁把新聊的后半段拼回来。',
        pros: '前台几乎零卡顿；按原子组切分绝不劈断工具配对；支持本地/远端/新窗三条兜底。',
        cons: '需要处理后台压缩期间的新消息拼接、并发锁和断网/音频超限等边界重试。',
        chosen: true,
      },
    ],
    whyThis:
      '编码 Agent 是高频交互工具，**流畅心流**和**不丢前期架构决策**同样重要。Codex 选择多写一层后台并发调度与原子分组逻辑，换来用户几乎无感的“边聊边压缩”体验。',
    solutionSteps: [
      '**后台提前预热**：在彻底爆窗前，把前半段历史交给 `async_compaction.rs` 在后台压缩，前台照常响应用户输入。',
      '**按 `HistoryItemGroup` 原子切分**：把“工具调用 + 返回结果 + 图片缩放提示”绑成不可拆分的整体，绝不留下孤儿结果。',
      '**持锁无缝拼回**：后台压完后，把“压缩后的前半段 + 刚才新聊的后半段”原位合并成新历史。',
      '**三条路线 + 分账重试**：支持远端压缩、本地摘要和直接新开窗口；断网自动重试/切 HTTP，音频超限走独立裁剪重试不浪费网络次数。',
    ],
  },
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
      heading: '1. 为什么要有三套压缩办法？因为不同场景下“要省钱还是要快”不一样',
      body: [
        '做长对话编程助手，上下文迟早会撞天花板。Codex 没把鸡蛋放一个篮子里，而是准备了三套打法：**本地叫模型写摘要**（通用，什么模型都能跑）、**交给服务端远端压缩**（省本地带宽，还能保留最近 64,000 token 的原话），以及**干脆不写摘要、直接硬开一个新窗口**（`TokenBudget` 模式，只留最初需求、持久状态和最近关键对话，换取极低延迟）。',
        '最聪明的地方在于：不管底层用哪一种，对外发出的事件和前后钩子（`PreCompact` / `PostCompact`）长得一模一样。UI 界面、统计插件完全不用操心底层换了哪种策略。',
      ],
    },
    {
      heading: '2. 后台“偷偷预压缩”：怎么做到不卡顿，还不会把新聊的话覆盖掉？',
      body: [
        '用过早期 CLI 工具的人都体会过那种尴尬：正改代码改到一半，突然撞上限，终端卡死十几秒干等写摘要。Codex 的办法很像“提前备菜”——上下文快到阈值但还没满时，就在后台偷偷把当前的前半段历史拍个快照送去压缩，前台继续正常干活。',
        '但“一边干活一边换底稿”最怕把新聊的内容弄丢或盖花，Codex 用了三道保险：',
      ],
      bullets: [
        '**先对暗号再换底稿**：后台任务会记住拍快照时的“历史版本号、当前模型、摘要哈希、登录身份”。如果等待期间你换了模型或切了账号，这份过期的后台摘要会直接作废，绝不硬塞。',
        '**加锁把新消息无缝拼回尾巴**：真正替换时，系统先加锁，把“后台压缩期间新产生的对话（`suffix`）”原封不动切出来，拼成「系统前缀 + 压缩后的前半段 + 刚才新聊的后半段」，并顺手刷新易变的环境信息（比如当前目录状态）。',
        '**拼完还超长就立刻前台兜底**：万一后台压得太慢，期间你又贴了一大段报错日志，导致拼完还是超窗，系统会自动再补跑一次前台压缩，绝不带病发给模型。',
      ],
    },
    {
      heading: '3. 压缩时最容易翻车的坑：把“工具调用”和“工具结果”劈成两半',
      body: [
        '上下文压缩最常见的线上故障，根本不是摘要写得不好，而是**切坏了对话格式**——比如把模型发出的“我要读文件 A”删掉了，却把“文件 A 的内容”留了下来，模型 API 收到直接报格式错误。',
        'Codex 的做法很干脆：从最新往最旧扫历史时，把“工具调用 + 对应的工具输出 + 紧跟的图片缩放提示”打包成一个不可拆分的原子组（`HistoryItemGroup`）。要留一起留，要删一起删；同时跳过被打上“跨窗口必须保留”标记的审批或客户端输出，防止把重要约束误删。',
      ],
    },
    {
      heading: '4. 2026.12 新补齐的三条硬边界：断网重试、关闭自动压缩、音频超限',
      body: [
        '长会话上线后很快会撞上三类极端情况，Codex 在 2026 年 12 月把它们的边界拆得很清楚（详细 PR 见底部演进日志）：',
      ],
      bullets: [
        '**断网了哪些能等、哪些必须停？** 前台正在等的远端压缩，复用和普通聊天一样的重试机制——短暂断线会自动重连、WebSocket 挂了自动切回 HTTP，你按取消也能立刻停下来，且原始输入不会被临时触发标记污染；但回合结束后跑的后台压缩最多每种传输只试两次，绝不在后台无限死磕。',
        '**用户关了自动压缩，后台就彻底闭嘴**：只要当前会话关闭了自动压缩，后台预压缩既不会偷偷发起，也不会在检查点傻等旧任务。',
        '**历史音频太大被拒，单独裁剪不占网络重试次数**：以前对话里语音太多被服务端拒绝时，容易和断网重试混为一谈；现在拆出独立的音频裁剪循环（按 64 MiB 预算逐步裁掉旧音频、保留文字转写），并且裁剪结果会存进检查点，崩溃恢复后依然生效。',
      ],
    },
    {
      heading: '5. 2026.12 演进（1a9bbd44）：异步摘要期间新到的对话，哪些保留、怎么标给模型？',
      body: [
        '在后台异步压缩完成、持锁把压缩前缀与新到后缀（`suffix`）拼回时，`compaction_replacement.rs` 的 `assemble_replacement()`（L86-104）先过滤掉 `ResponseItem::Reasoning { .. }` 推理项；接着通过 `ResolvedModelMessages::from_model(self.model_info).async_compaction_framing().filter(|_| retained.peek().is_some())` 决定是否包裹前后边界提示——**只有过滤掉推理项后剩余后缀非空，且模型配置了前后边界时**，才在真实新消息前后插入 `before` / `after` 两条 `DeveloperInstructions`，而前面重建好的上下文始终留在边界之外。',
        '如果异步压缩期间只新到了推理项（`retained.peek().is_none()`），就不会插入一对空边界提示污染上下文（本机未安装 Rust 工具链，基于固定提交 `1a9bbd44` 源码与场景测试静态核验，未实测模型理解度）。',
      ],
      evidence: ['codex-async-suffix-framing', 'test-codex-framed-suffix'],
    },
  ],
  verification: {
    input: '固定提交 `1a9bbd44` 的 `compaction_replacement.rs` 与 `scenarios.rs`：对照异步压缩期间仅到推理项与另有真实新消息后缀两种情形。',
    assertion: '过滤后缀中的 `ResponseItem::Reasoning`，仅当剩余后缀非空且模型配置 `async_compaction_framing()` 时才包裹前后边界提示，重建上下文留在边界外。',
    result: '本机未安装 Rust 工具链，未执行 `cargo test`；结论基于固定提交源码与场景测试静态核对，并通过 `npm run check:sources` 在线校验引用路径、行号与符号文本。',
    limit: '未运行本地 `cargo test`，未实测不同模型对边界提示的理解度。',
  },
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
    {
      date: '2026.12.16',
      ref: '1a9bbd44',
      url: 'https://github.com/openai/codex/commit/1a9bbd441d6c2a3b5701cfe4df7717597a49e665',
      change:
        '【T-01-E2 演进】`assemble_replacement()` 过滤异步压缩后缀中的 `ResponseItem::Reasoning`，仅在剩余后缀非空且模型配置 `async_compaction_framing()` 时才包裹前后边界提示，并将已重建上下文留在边界之外（静态核验，未运行 cargo test）。',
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
