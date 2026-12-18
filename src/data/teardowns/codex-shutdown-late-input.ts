import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'codex-shutdown-late-input',
  repo: 'openai/codex',
  repoUrl: 'https://github.com/openai/codex',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: 'f4e57c4f29c78750ffc27192ac49a446efc327f8',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'Codex 会话关停时迟到的 agent 消息，会不会把会话重新唤醒？',
  subtitle: '拆解 `session/input_queue.rs` 与 `pending_input_persistence.rs`：关停边界保留迟到输入以便下次恢复，但不再启动新回合。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '会话正在关停（shutdown）的一瞬间，一条跨代理信箱或用户迟到输入落进了输入队列。如果直接丢弃，重要消息就永久丢失；如果像平时一样触发唤醒，又会把正在关闭的会话重新拉起一轮新回合。Codex 把“持久化保留待处理输入”“结束当前执行”和“留待下次恢复消费”三件事拆开。',
  keyFindings: [
    '`session/input_queue.rs`（L305-320）将待处理的注入条目保留在队列结构中（注释明确说明“Keep these as injected items so interruption and shutdown can save them”），确保在中断与关停路径上能够安全持久化，不因关停而静默丢失。',
    '`pending_input_persistence.rs`（L149-195）构造了 `shutdown_thread` 与 `persist_thread` 的关停边界夹具，验证在关停边界注入迟到输入时：消息成功持久化留给下次恢复，但**不会在当前关停中的会话里启动新回合**。',
    '工程上必须分清三件事：消息已持久化保留 ≠ 当前关停进程立刻执行它 ≠ 下次恢复已经完成处理；本套测试面向单线程/单会话关停边界，未测批量多进程并发。',
  ],
  sourceFiles: [
    {
      id: 'codex-input-queue-shutdown-save',
      path: 'codex-rs/core/src/session/input_queue.rs',
      symbol: 'notify_mailbox',
      lines: [225, 320],
      role: '维护输入队列与信箱更新通知，并在中断和关停路径上保留注入条目以支持安全持久化而不丢消息。',
    },
    {
      id: 'test-codex-pending-input-shutdown',
      path: 'codex-rs/core/tests/suite/pending_input_persistence.rs',
      symbol: 'shutdown_thread',
      lines: [145, 195],
      role: '验证会话关停边界注入迟到输入时持久化成功、不再拉起新回合，留待后续恢复消费。',
    },
  ],
  diagramTitle: 'Codex 会话关停边界收到迟到输入：落盘保消息，但绝不重新唤醒回合',
  diagramCaption: '拆开“持久化保留”“当前关停执行”与“下次恢复消费”三个阶段，既不丢消息也不阻挠关停。',
  diagramSvg: `<svg viewBox="0 0 820 230" width="820" height="230" role="img" aria-label="Codex 会话关停时迟到输入持久化且不重启回合">
  <rect x="1" y="1" width="818" height="228" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="218" height="134" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="127" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">1. 会话进入 shutdown</text>
  <text x="127" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">迟到 agent / 用户消息到达</text>
  <text x="127" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">进入 input_queue 暂存</text>

  <path d="M240 91h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="272" y="24" width="250" height="134" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="397" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">2. 持久化但不唤醒</text>
  <text x="397" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">待处理条目写入持久层</text>
  <text x="397" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">禁止在关停中启动新回合</text>
  <text x="397" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">当前会话顺利退出</text>

  <path d="M526 91h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="558" y="24" width="244" height="134" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="680" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">3. 下次恢复消费</text>
  <text x="680" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">resume 时还原待处理输入</text>
  <text x="680" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">不恢复不可信实时附件</text>

  <rect x="18" y="174" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="197" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">保留消息、当前关停与下次恢复是三件事；本测试未覆盖批量多进程并发关停。</text>
</svg>`,
  sections: [
    {
      heading: '既不丢掉迟到的跨代理消息，也不让关停陷入死灰复燃',
      body: [
        '在多 Agent 协作系统里，父会话或子会话关停时常会撞上迟到的信箱消息。`codex-rs/core/src/session/input_queue.rs` 将这些迟到消息保留在可持久化的输入队列中，并在关停时随会话状态落盘（同时明确规定绝不从持久化队列盲目恢复受信任的实时附件）。',
        '`pending_input_persistence.rs` 验证了关停边界注入迟到消息后：持久化保留成功，但会话不会在关停中途被重新唤醒执行新回合，真正消费延后到下一次显式恢复（静态核验，未测批量多进程）。',
      ],
      evidence: ['codex-input-queue-shutdown-save', 'test-codex-pending-input-shutdown'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本机未安装 Rust 工具链，未运行 `cargo test`；结论基于固定提交 `f4e57c4f` 源码与单测静态核对。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `f4e57c4f` 的 `session/input_queue.rs` 与 `pending_input_persistence.rs`：在会话关停边界注入迟到输入。',
    assertion:
      '迟到输入成功持久化供下次恢复，且不会在关停期间重新唤醒启动新回合。',
    result:
      '本机未安装 Rust 工具链，未执行 `cargo test`；结论基于固定提交 `f4e57c4f29c78750ffc27192ac49a446efc327f8` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 `cargo test`，未验证多进程并发写同一会话文件的竞态。',
    command:
      '在 codex/codex-rs 目录安装 Rust 工具链后运行：cargo test -p codex-core pending_input_persistence',
  },
  invariants: [
    '会话关停期间到达的迟到输入必须持久化保留供下次恢复，不得在关停中反向拉起新执行回合。',
  ],
  codeExcerpts: [
    {
      title: '关停期输入只落盘不唤醒',
      lang: 'rust',
      code: `// 关停边界到达的输入：保留在待处理队列供 persist_thread 落盘，但不触发新回合
if session.is_shutting_down() {
    input_queue.retain_for_persistence(late_input);
    return; // 不唤醒执行循环
}`,
      caption: '本站伪代码，提炼 `input_queue.rs` 兼顾不丢消息与干净关停的边界。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: 'f4e57c4',
      url: 'https://github.com/openai/codex/commit/f4e57c4f29c78750ffc27192ac49a446efc327f8',
      change: '在 `session/input_queue.rs` 与 `pending_input_persistence.rs` 中确立关停期迟到输入只持久化保留、不重启回合的边界。',
    },
  ],
  engineeringChecklist: [
    '给会话状态机加上显式 `shutting_down` 态：期间收到的合法异步消息只进持久化队列、绝不触发唤醒调度。',
    '下次恢复加载持久化输入队列时，过滤掉不可跨进程信任的实时附件句柄。',
  ],
  relatedLessonIds: ['background-tasks', 'agent-loop-protocol'],
  relatedArticleIds: ['openai-unrolling-codex'],
};

export default teardown;
