import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'jcode-adopted-task-completion',
  repo: '1jehuang/jcode',
  repoUrl: 'https://github.com/1jehuang/jcode',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: 'a8334c702c476afa87a197ad3a1a03ecd2b81f43',
  analyzedDate: '2026.12',
  sortOrder: 20261216,
  title: 'jcode 重启后接管后台任务，什么时候才能标已完成？',
  subtitle: '拆解 `background/progress.rs` 与 `background/tests.rs`：单调高水位进度持久化、原子替换状态快照与接管任务的终态发布顺序。',
  difficulty: '进阶',
  readMinutes: 7,
  oneLiner:
    '进程热重载后重新接管仍在运行的后台任务，如果一边还在刷最后一段输出、一边就把状态文件就地覆写成 `completed`，正在读旧状态句柄的客户端既可能读到半截 JSON，也可能在拿到终态通知时漏掉最后几行输出。jcode 通过原子替换状态快照与高水位进度保护，保证旧句柄仍可读完旧快照、新终态在尾部输出落齐后才对外发布。',
  keyFindings: [
    '`progress.rs`（L47-89）在更新后台任务状态时维持单调高水位：拒绝百分比倒退（`new_percent < existing_percent`），且当新阶段上报更粗粒度的无百分比检查点时保留已有的确定性高水位，同时把新阶段文案同步给 `Self::write_status_file(&status_path, &status)` 与全局 `Bus`。',
    '`background/tests.rs` 中 `adopted_task_output_exists_while_running_and_is_replaced_on_completion` 与 `adopted_task_completion_preserves_open_status_snapshot` 验证：接管任务完成时先落齐输出并通过原子替换更新状态文件，已打开旧状态文件句柄的读取方仍能读到完整旧快照，不会读到半写损坏文件。',
    '在热重载窗口期，`reload_grace_lets_short_tasks_finish_and_redelivers_completion` 验证短任务在宽限期内自然完成不会被误中止，且终态会可靠重投递给接管方。',
  ],
  sourceFiles: [
    {
      id: 'jcode-bg-progress-hwm',
      path: 'crates/jcode-base/src/background/progress.rs',
      symbol: 'existing_is_more_determinate',
      lines: [47, 90],
      role: '维持后台任务进度的单调高水位、持久化写入状态文件，并在落盘后向全局事件总线发布进度事件。',
    },
    {
      id: 'test-jcode-adopted-snapshot',
      path: 'crates/jcode-base/src/background/tests.rs',
      symbol: 'adopted_task_completion_preserves_open_status_snapshot',
      lines: [113, 177],
      role: '验证接管任务运行期输出可见、完成时原子替换状态快照（保留已打开的旧句柄可读性）及完整输出落盘。',
    },
    {
      id: 'test-jcode-reload-grace',
      path: 'crates/jcode-base/src/background/tests.rs',
      symbol: 'reload_grace_lets_short_tasks_finish_and_redelivers_completion',
      lines: [1113, 1154],
      role: '验证重载宽限期内自然完成的后台任务不被中止，并正常重投递完成状态。',
    },
  ],
  diagramTitle: 'jcode 接管后台任务收尾：先刷尾输出 + 原子替换快照，再发布终态事件',
  diagramCaption: '先写完整新状态并原子替换路径，旧文件句柄继续读原 inode，新读取方与 Bus 订阅者看到一致终态。',
  diagramSvg: `<svg viewBox="0 0 820 240" width="820" height="240" role="img" aria-label="jcode 接管后台任务原子快照与终态发布顺序">
  <rect x="1" y="1" width="818" height="238" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="180" height="144" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="108" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">1. 重启接管运行中</text>
  <text x="108" y="84" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">读取方持有旧 status 句柄</text>
  <text x="108" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">进度更新维持高水位</text>
  <text x="108" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">拒绝百分比倒退</text>

  <path d="M202 96h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="234" y="24" width="272" height="144" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="370" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">2. 尾部输出刷齐 + 原子替换状态</text>
  <text x="370" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">write_status_file 原子替换路径</text>
  <text x="370" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">旧句柄继续读原快照，绝不读到半截</text>
  <text x="370" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">新打开路径直接看到完整终态</text>

  <path d="M510 96h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="542" y="24" width="260" height="144" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="672" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">3. 发布全局 Bus 终态事件</text>
  <text x="672" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">Bus::global().publish(...)</text>
  <text x="672" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">订阅者收到完成通知时，</text>
  <text x="672" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">磁盘状态与尾输出均已就绪</text>

  <rect x="18" y="184" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="207" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">原子替换保证进程并发读不撕裂，但不等同于硬件断电后的 fsync 持久性保证。</text>
</svg>`,
  sections: [
    {
      heading: '为什么接管后台任务不能就地改写状态文件、也不能先发完成事件',
      body: [
        '在支持热重启/接管（adopt）后台命令的 Agent 运行时里，状态文件既是持久化记录，也是多客户端并发读取的窗口。如果任务完成时直接 `truncate + write` 覆写同一个状态文件，正在读旧句柄的观测者会读到半截 JSON；如果先发完成事件再刷最后一段 stdout，收到完成通知的上层 Agent 读到的就是缺尾的输出。',
        '`crates/jcode-base/src/background/progress.rs`（L71-88）严格规定了“先落盘 `write_status_file`，再向 `Bus::global().publish(...)` 广播”的顺序，并在写入前守住进度单调性：百分比不能倒退，且更粗粒度的无百分比阶段消息不会抹掉已测得的 `percent`/`current`/`total` 高水位。',
      ],
      evidence: ['jcode-bg-progress-hwm'],
    },
    {
      heading: '单测验证：旧句柄快照完好、尾输出齐备、重载宽限期不误杀',
      body: [
        '`crates/jcode-base/src/background/tests.rs` 用两组测试锁定了接管任务的完成边界：`adopted_task_output_exists_while_running_and_is_replaced_on_completion` 与 `adopted_task_completion_preserves_open_status_snapshot` 在任务完成前预先打开旧状态文件句柄，等待接管作业结束，验证旧句柄读到的仍是完整旧快照、新读路径得到完整终态且最后一段输出已全部落盘。',
        '`reload_grace_lets_short_tasks_finish_and_redelivers_completion` 进一步验证：热重载期间处于宽限窗口内自然结束的后台任务不会被当作孤儿强杀（`aborted == 0`），其完成事件会被可靠重投递。',
      ],
      evidence: ['test-jcode-adopted-snapshot', 'test-jcode-reload-grace'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本机未安装 Rust/Cargo 工具链，未运行 `cargo test`；结论基于固定提交 `a8334c70` 源码与单测静态核对，且原子文件替换不等于断电级 fsync 持久性保证。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `a8334c70` 的 `background/progress.rs` 与 `background/tests.rs`：打开旧状态句柄并等待接管任务完成，以及热重载宽限期完成测试。',
    assertion:
      '进度更新保持单调高水位且先写状态文件再发 Bus 事件；任务完成时原子替换状态文件，旧句柄可读原快照、新路径含终态与尾输出；宽限期内完成的任务不被误中止。',
    result:
      '本机未安装 Rust 工具链，未运行 `cargo test`；结论基于固定提交 `a8334c702c476afa87a197ad3a1a03ecd2b81f43` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 3 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 `cargo test`，未验证操作系统断电/内核崩溃级别的磁盘刷盘（fsync）保证或 Windows 文件占用锁下的替换行为。',
    command:
      '在 jcode 仓库安装 Rust 工具链后运行：cargo test -p jcode-base background::tests::adopted_task',
  },
  invariants: [
    '后台任务状态文件更新必须采用原子替换，且先完成输出与状态落盘再发布全局 Bus 完成/进度事件。',
    '进度更新维持单调高水位：拒绝百分比回退，并保留既有确定性数值进度不被无百分比阶段消息覆盖。',
  ],
  codeExcerpts: [
    {
      title: '先保高水位落盘，再广播 Bus 进度事件',
      lang: 'rust',
      code: `if let (Some(old_p), Some(new_p)) = (existing.percent, progress.percent)
    && new_p < old_p {
    return Ok(Some(status)); // 拒绝进度倒退
}
status.progress = Some(progress.clone());
Self::write_status_file(&status_path, &status).await; // 原子替换状态快照
Bus::global().publish(BusEvent::BackgroundTaskProgress(...));`,
      caption: '摘自 `progress.rs` 核心顺序，展示先持久化状态再通知订阅者的发布契约。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.16',
      ref: 'a8334c7',
      url: 'https://github.com/1jehuang/jcode/commit/a8334c702c476afa87a197ad3a1a03ecd2b81f43',
      change: '确立重启接管后台任务的完成发布顺序、原子状态快照替换与进度单调高水位保护。',
    },
  ],
  engineeringChecklist: [
    '多进程/热重启共享的后台任务状态 JSON 一律走“写临时文件 + rename 原子替换”，绝不就地截断覆写。',
    '严格保证“尾输出刷完 → 状态文件原子替换 → 发送完成事件”三步顺序，避免消费者收到完成通知却读到半截日志。',
    '对异步进度上报加上单调高水位守卫，防止乱序到达的旧进度包把 UI 进度条拉回去。',
  ],
  relatedLessonIds: ['background-tasks', 'agent-loop-protocol'],
  relatedArticleIds: ['openai-unrolling-codex'],
};

export default teardown;
