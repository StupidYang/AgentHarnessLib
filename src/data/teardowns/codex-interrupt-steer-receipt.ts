import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'codex-interrupt-steer-receipt',
  repo: 'openai/codex',
  repoUrl: 'https://github.com/openai/codex',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: '137fc98886838bc1d9dfb9567a3c883e6fbc024a',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'Codex TUI 按 Esc 后才收到最后一条 steer 回执，还该怎么显示中断？',
  subtitle: '把尚未确认的输入和其他回合的插话暂时移开',
  domain: '执行循环',
  mechanisms: ['取消传播', '身份绑定', '队列调度'],
  scenarios: ['用户中途打断', '消息投递失败'],
  difficulty: '进阶',
  readMinutes: 2,
  oneLiner: '用户连续提交相同文字后按下 Esc。迟到的回执要认准那次提交，当前回合的中断处理也要保留其他回合的待办。',
  keyFindings: [
    '`input_restore.rs`（L424-468）的 `on_interrupted_server_turn()` 处理用户按 Esc 导致的服务端回合中断：先将 `queue.pending_steers` 拆分为保留给其他已受理回合的 `held` 与属于当前被中断回合的 `interrupted`，再交给 `on_interrupted_turn_with_id()` 展示中断通知并恢复输入草稿。',
    '`tests/review_mode.rs`（L403-490）的 `restore_thread_input_state_restores_pending_steers_without_downgrading_them` 与 `identical_steer_receipts_only_acknowledge_the_matching_submission` 验证：迟到的 steer 回执只确认对应的那次提交、不会把同一轮误判为成功完成，也不降级其他尚未受理的 pending steer。',
    '核心认知边界：“收到 steer 受理回执”只代表服务端收到了那条插话，绝不代表当前被 Esc 中断的回合成功完成。',
  ],
  sourceFiles: [
    {
      id: 'codex-tui-interrupted-steer',
      path: 'codex-rs/tui/src/chatwidget/input_restore.rs',
      symbol: 'on_interrupted_server_turn',
      lines: [424, 469],
      role: '在服务端回合因 Esc 中断时按归属拆分 `pending_steers`，保留其余已受理输入并触发准确的中断通知与草稿恢复。',
    },
    {
      id: 'test-codex-tui-steer-receipt',
      path: 'codex-rs/tui/src/chatwidget/tests/review_mode.rs',
      symbol: 'identical_steer_receipts_only_acknowledge_the_matching_submission',
      lines: [403, 490],
      role: '验证 steer 回执精确匹配提交、恢复 pending steer 不降级以及 Esc 中断展示契约。',
    },
  ],
  diagramTitle: 'Codex TUI：Esc 与中断事件之间夹入迟到 steer 回执的处理边界',
  diagramCaption: '回执只确认对应的 steer 提交，不覆盖中断终态；恢复草稿时按归属保留其他 pending_steers。',
  diagramSvg: `<svg viewBox="0 0 820 230" width="820" height="230" role="img" aria-label="Codex TUI Esc 中断与迟到 steer 回执处理">
  <rect x="1" y="1" width="818" height="228" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="218" height="134" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="127" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">事件时序</text>
  <text x="127" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">1. 用户按 Esc 中断</text>
  <text x="127" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">2. 迟到 steer 回执到达</text>
  <text x="127" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">3. TurnAborted 事件到达</text>

  <path d="M240 91h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="272" y="24" width="256" height="134" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="400" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">on_interrupted_server_turn</text>
  <text x="400" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">拆分 held 与 interrupted steers</text>
  <text x="400" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">回执仅确认对应提交</text>
  <text x="400" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">保留其余已受理待发输入</text>

  <path d="M532 91h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="564" y="24" width="238" height="134" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="683" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">UI 呈现与恢复</text>
  <text x="683" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">正常展示中断通知</text>
  <text x="683" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">恢复对应草稿提示</text>
  <text x="683" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">不误报回合成功完成</text>

  <rect x="18" y="174" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="197" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">收到 steer 回执 ≠ 回合成功完成；中断通知与输入草稿恢复仍以服务端中断事件为准。</text>
</svg>`,
  sections: [
    {
      heading: '中断时先把哪些输入拿开？',
      body: [
        '假设用户连续提交两次相同的补充说明，第二次还没确认，第一轮却收到了中断事件。按文本删除会把两次提交混在一起。',
        '`on_interrupted_server_turn` 暂时拿走仍需确认的输入，以及已经归属其他回合的输入。剩下的才交给当前回合的中断恢复逻辑，处理完成后再把暂存项放回。',
        '对照测试时要检查每次提交的确认状态及队列顺序。即使最后显示的文字完全相同，回执也可能认错了提交。',
      ],
      evidence: ['codex-tui-interrupted-steer', 'test-codex-tui-steer-receipt'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content: '本机未安装 Rust 工具链，未运行 `cargo test -p codex-tui`；结论基于固定提交 `137fc988` 源码与单测静态核对。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `137fc988` 的 `input_restore.rs` 与 `review_mode.rs`：在 Esc 与中断事件之间插入 steer 回执并检查通知与草稿恢复。',
    assertion:
      'steer 回执只确认匹配提交，不把被中断回合错判为成功；`on_interrupted_server_turn` 保留其他待处理 steer 并正确展示中断与恢复提示。',
    result:
      '本机未安装 Rust 工具链，未执行 `cargo test`；结论基于固定提交 `137fc98886838bc1d9dfb9567a3c883e6fbc024a` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 `cargo test`，未在真实终端键盘交互下验证高延迟网络抖动。',
    command:
      '在 codex/codex-rs 目录安装 Rust 工具链后运行：cargo test -p codex-tui review_mode',
  },
  invariants: [
    '收到 steer 受理回执只能确认该条提交，不得覆盖或抑制随后的回合中断展示。',
    '中断恢复输入队列时必须区分当前被中断回合的 steer 与其他仍有效的待处理 steer。',
  ],
  codeExcerpts: [
    {
      title: '按归属拆分 pending_steers 再展示中断',
      lang: 'rust',
      code: `let (held, interrupted): (VecDeque<_>, _) = std::mem::take(&mut queue.pending_steers)
    .into_iter()
    .partition(|entry| entry.belongs_to_other_turn(turn_id));
queue.pending_steers = interrupted;
self.on_interrupted_turn_with_id(reason, Some(turn_id), has_outstanding_input);`,
      caption: '本站精简示例，提炼 `input_restore.rs` 在中断路径上保护其他已受理输入的拆分方式。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: '137fc98',
      url: 'https://github.com/openai/codex/commit/137fc98886838bc1d9dfb9567a3c883e6fbc024a',
      change: '在 `chatwidget/input_restore.rs` 中规范 Esc 中断与迟到 steer 回执交错时的通知展示与输入恢复边界。',
    },
    {
      date: '2026.12.24',
      ref: '审校 137fc988',
      url: 'https://github.com/openai/codex/commit/137fc98886838bc1d9dfb9567a3c883e6fbc024a',
      change: '补清 needs_confirmation 与其他回合输入都会被暂存，不能仅按 turn_id 推断。',
    },
  ],
  engineeringChecklist: [
    '把“输入已被服务端受理（receipt）”与“当前回合已成功完成”做成两个独立状态，避免迟到回执抹掉中断反馈。',
    '恢复中断草稿时按 `turn_id` 过滤，不要把已经排给下一轮或其它回合的待发输入一并清空。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'full-nano-codex'],
  relatedArticleIds: ['openai-unrolling-codex'],
};

export default teardown;
