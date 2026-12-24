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
  subtitle: '从进度更新、旧文件句柄和重载期完成通知三个观察点检查接管',
  difficulty: '进阶',
  readMinutes: 3,
  oneLiner: '让读者先打开状态文件，再等任务执行结束才读取。这个时序能区分替换快照和原地覆盖，也能检查最终输出是否完整。',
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
  ],
  verification: {
    input: '固定提交 `a8334c70` 的 `background/progress.rs` 与 `background/tests.rs`：打开旧状态句柄并等待接管任务完成，以及热重载宽限期完成测试。',
    assertion: '进度广播发生在等待状态写入之后，旧文件句柄保留原快照，任务完成后输出文件含尾行。',
    result: '本机未安装 Rust 工具链，未运行 `cargo test`；结论基于固定提交 `a8334c702c476afa87a197ad3a1a03ecd2b81f43` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 3 条引用路径、行号与符号文本。',
    limit: '未运行本地 `cargo test`，未验证操作系统断电/内核崩溃级别的磁盘刷盘（fsync）保证或 Windows 文件占用锁下的替换行为。',
    command: '在 jcode 仓库安装 Rust 工具链后运行：cargo test -p jcode-base background::tests::adopted_task',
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
    {
      date: '2026.12.24',
      ref: '审校 a8334c70',
      url: 'https://github.com/1jehuang/jcode/commit/a8334c702c476afa87a197ad3a1a03ecd2b81f43',
      change: '把进度发布顺序与任务完成时的输出断言分开，避免从完成后读取推断完整时序。',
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
