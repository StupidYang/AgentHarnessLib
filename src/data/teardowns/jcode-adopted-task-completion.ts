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
  title: 'jcode 接管后台任务后，旧文件句柄还能读到原来的进度吗？',
  subtitle: "后台任务先交付输出和状态，再在完成与取消之间维护唯一的终态归属。",
  domain: '任务调度',
  mechanisms: ['原子写入', '并发控制', '取消传播'],
  scenarios: ['用户中途打断', '并发写入冲突'],
  difficulty: '专家',
  readMinutes: 5,
  oneLiner: '让读者先打开状态文件，再等任务执行结束才读取。这个时序能区分替换快照和原地覆盖，也能检查最终输出是否完整。',
  keyFindings: [
    '`progress.rs`（L47-89）在更新后台任务状态时维持单调高水位：拒绝百分比倒退（`new_percent < existing_percent`），且当新阶段上报更粗粒度的无百分比检查点时保留已有的确定性高水位，同时把新阶段文案同步给 `Self::write_status_file(&status_path, &status)` 与全局 `Bus`。',
    '`background/tests.rs` 中 `adopted_task_output_exists_while_running_and_is_replaced_on_completion` 与 `adopted_task_completion_preserves_open_status_snapshot` 验证：接管任务完成时先落齐输出并通过原子替换更新状态文件，已打开旧状态文件句柄的读取方仍能读到完整旧快照，不会读到半写损坏文件。',
    '在热重载窗口期，`reload_grace_lets_short_tasks_finish_and_redelivers_completion` 验证短任务在宽限期内自然完成不会被误中止，且终态会可靠重投递给接管方。',
    "完成和取消共用一次终态领取。同一任务仍在活跃表里，不能推出取消还可覆盖已经写出的结果。",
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
    {
      id: "completion-claim",
      path: "crates/jcode-base/src/background.rs",
      symbol: "completion.take",
      lines: [
        744,
        791
      ],
      role: "完成包装器在保存前争取同一任务的终态写入权",
      commitSha: "c35ddf37dcb1c0f7202ac4cf0bfb1acee7b0c854"
    },
    {
      id: "cancel-claim",
      path: "crates/jcode-base/src/background.rs",
      symbol: "task.terminal.take",
      lines: [
        1248,
        1279
      ],
      role: "取消无权覆盖已完成结果，有权才拿走并停止原任务",
      commitSha: "c35ddf37dcb1c0f7202ac4cf0bfb1acee7b0c854"
    },
    {
      id: "lost-receipt-race",
      path: "crates/jcode-base/src/background/tests.rs",
      symbol: "cancellation_cannot_replace_a_persisted_lost_receipt_before_prune",
      lines: [
        75,
        130
      ],
      role: "等待状态先保存，再释放活跃表，证明取消不能覆盖原终态",
      commitSha: "c35ddf37dcb1c0f7202ac4cf0bfb1acee7b0c854"
    },
    {
      id: "cancel-owner",
      path: "crates/jcode-base/src/background/tests.rs",
      symbol: "adopted_task_cancellation_drops_actual_owner",
      lines: [
        42,
        73
      ],
      role: "取消先胜时，等待被接管任务真正释放持有者",
      commitSha: "c35ddf37dcb1c0f7202ac4cf0bfb1acee7b0c854"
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
      heading: '进度退回去和暂时没有新数字是两种情况',
      body: [
        '假设任务已经完成 70%，随后收到一条 60% 的进度。实现会忽略倒退的百分比。若收到“准备收尾”但没有新的百分比和有效总量，它会保留之前的可量化进度，同时允许阶段文字更新。',
        '这段进度更新路径先等待 `write_status_file` 再通知进度总线。它描述的是进度广播顺序，不能单独用来证明结束通知和最后一次输出写入的次序。',
      ],
      evidence: ['jcode-bg-progress-hwm'],
    },
    {
      heading: '在打开文件和读取内容之间暂停读者',
      body: [
        '测试故意让任务停在 Running。读者先打开状态文件并保存当时的内容，放行任务完成后才从旧句柄读取。若写者直接截断并覆盖旧文件，这个读者就可能看到别的版本。',
        '用例对照旧句柄读到的原快照与完成后读取的输出文件。另一条测试让短任务在热重载宽限期内完成，检查它没有被中止且能再次交付完成消息。',
      ],
      evidence: ['test-jcode-adopted-snapshot', 'test-jcode-reload-grace'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content: '本机未安装 Rust/Cargo 工具链，未运行 `cargo test`；结论基于固定提交 `a8334c70` 源码与单测静态核对，且原子文件替换不等于断电级 fsync 持久性保证。',
      },
    },
    {
      heading: "取消已经排队，谁还能保存终态？",
      evidence: [
        "completion-claim",
        "cancel-claim",
        "lost-receipt-race",
        "cancel-owner"
      ],
      body: [
        "上游把完成和取消放到同一任务的 `TerminalClaim` 上竞争。任务已经收到带 `UnknownToolOutcome` 的失回执结果时，完成包装器先拿领取权，再写这份输出和状态。就算活跃表里条目还没清理，后来看到它的取消只返回 `false`，不能以“用户取消”覆盖真实的结果未知。",
        "测试故意用活跃表的读锁挡住清理与取消，再让任务完成到 `outcome_unknown` 已落盘。放掉锁后，取消返回 false，完成通知保留 `lost reply`，不唤醒模型，任务最终移出活跃表。反过来，取消先拿权时会移除条目、终止包装任务，测试用 drop 通道核对实际持有者也已释放。这个终态权利随任务，而非随会话里后来启动的另一项工作。"
      ]
    },
  ],
  verification: {
    input: "旧状态快照、热重载期尾输出，及活跃表锁人为交错取消与已落盘的未知终态。",
    assertion: "前一基准对照旧读句柄和发布顺序；后续版本取消输掉竞态时返回 false、原未知终态保留且通知不唤醒。",
    result: "本次仅静态核对固定提交源码与测试，未本地执行上游测试。",
    limit: "未核断电刷盘、Windows 文件占用及真实远程工具的执行结果。",
    command: "# 两组命令分别对应不同提交，请在各自的检出目录中单独运行。\n# a8334c70 · 在上游仓库根目录运行\ncargo test -p jcode-base adopted_task\n\n# c35ddf37 · 在上游仓库根目录运行\ncargo test -p jcode-base cancellation_cannot_replace"
  },
  invariants: [
    '后台任务状态文件更新必须采用原子替换，且先完成输出与状态落盘再发布全局 Bus 完成/进度事件。',
    '进度更新维持单调高水位：拒绝百分比回退，并保留既有确定性数值进度不被无百分比阶段消息覆盖。',
    "终态发布需先取得当前后台任务的领取权，失败一方不能覆盖已取得权利的路径。",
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
    {
      date: '2026.12.24',
      ref: '审校 a8334c70',
      url: 'https://github.com/1jehuang/jcode/commit/a8334c702c476afa87a197ad3a1a03ecd2b81f43',
      change: '把进度发布顺序与任务完成时的输出断言分开，避免从完成后读取推断完整时序。',
    },
    {
      date: "2026.12.31",
      ref: "c35ddf37",
      url: "https://github.com/1jehuang/jcode/commit/c35ddf37dcb1c0f7202ac4cf0bfb1acee7b0c854",
      change: "补入竞争终态的取消和完成逻辑，区分活跃映射仍有条目和已无权改写结果。"
    },
  ],
  engineeringChecklist: [
    '多进程/热重启共享的后台任务状态 JSON 一律走“写临时文件 + rename 原子替换”，绝不就地截断覆写。',
    '严格保证“尾输出刷完 → 状态文件原子替换 → 发送完成事件”三步顺序，避免消费者收到完成通知却读到半截日志。',
    '对异步进度上报加上单调高水位守卫，防止乱序到达的旧进度包把 UI 进度条拉回去。',
    "将 cancel 排在清理活跃表之前，等磁盘先留下 unknown 再释放锁，检查取消返回值、磁盘结果和 Bus 通知。",
  ],
  relatedLessonIds: ['background-tasks', 'agent-loop-protocol'],
  relatedArticleIds: ['openai-unrolling-codex'],
};

export default teardown;
