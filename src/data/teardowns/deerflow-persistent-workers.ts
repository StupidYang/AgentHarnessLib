import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-persistent-workers',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'subagent',
  commitSha: 'cc33977fe452a26b330a6eed5a938d0eeadac5e6',
  analyzedDate: '2026.12',
  sortOrder: 20261215,
  title: 'Deer-Flow 的后台任务已完成，父会话就一定看到了吗？',
  subtitle: '分别追踪后台任务的完成通知、父会话启动和用户编辑 @ 引用后的身份校验。',
  domain: '多智能体协作',
  mechanisms: ['任务交接', '身份绑定', '事务与回滚'],
  scenarios: ['子任务协作异常', '运行中断后继续'],
  difficulty: '专家',
  readMinutes: 8,
  oneLiner: '你派了两个同名的“研究”任务，关掉页面再回来，看到第一个任务已经完成。主对话却没有下一条回复。此时要先确认通知走到了哪一步。要是你又删掉了一个同名引用，还得确认留下的是哪一个任务。',
  keyFindings: [
    '工具返回的收据可以证明任务已登记。父会话是否关联、是否启动，要继续看唤醒记录。',
    '关联到一次父运行后，启动环节还要检查任务、执行轮次和父线程是否仍匹配。',
    '用户编辑的是可见的文字。任务身份保存在结构化引用里，遇到同名歧义时，系统需要更多信息。',
    '缺少 checkpoint 时，只有明确尚未开始的原生运行才能把冻结输入交给后继。',
  ],
  sourceFiles: [
    {
      id: 'create',
      path: 'backend/packages/harness/deerflow/tools/builtins/background_task_tool.py',
      symbol: 'start_background_task',
      lines: [66, 114],
      role: '工具提交后台任务，返回任务视图。',
    },
    {
      id: 'admit',
      path: 'backend/packages/harness/deerflow/persistence/coordination/workers.py',
      symbol: 'bind_admitted_wakeup',
      lines: [114, 138],
      role: '检查唤醒尝试，将事件绑定到获准的父运行。',
    },
    {
      id: 'consume',
      path: 'backend/packages/harness/deerflow/persistence/coordination/workers.py',
      symbol: 'consume_wakeup_for_start',
      lines: [139, 152],
      role: '启动前确认运行归属，处理对应事件并返回本次校验结论。',
    },
    {
      id: 'retry',
      path: 'backend/packages/harness/deerflow/persistence/coordination/workers.py',
      symbol: '_can_retry_unstarted_wakeup',
      lines: [158, 172],
      role: '检查前次运行的失败、关闭中断与用户取消。',
    },
    {
      id: 'guard',
      path: 'backend/packages/harness/deerflow/persistence/coordination/workers.py',
      symbol: '_wakeup_conflict',
      lines: [97, 112],
      role: '核对事件、执行代次和父线程实例。',
    },
    {
      id: 'edit',
      path: 'backend/app/gateway/worker_reference_edits.py',
      symbol: 'resolve_edit_worker_references',
      lines: [114, 171],
      role: '编辑后显式引用和隐式位置推断走不同分支。',
      commitSha: '34d5992dd9d8b9c91c4224eb0e0b992748d92a04',
    },
    {
      id: 'offset',
      path: 'backend/packages/harness/deerflow/coordination_references.py',
      symbol: 'utf16_offsets',
      lines: [79, 112],
      role: '转换偏移并筛除多人争用同一范围的内联标记。',
      commitSha: '34d5992dd9d8b9c91c4224eb0e0b992748d92a04',
    },
    {
      id: 'assemble',
      path: 'backend/packages/harness/deerflow/coordination_references.py',
      symbol: 'assemble_worker_references_request',
      lines: [199, 265],
      role: '在模型请求装配阶段核对用户消息与引用。',
      commitSha: '34d5992dd9d8b9c91c4224eb0e0b992748d92a04',
    },
    {
      id: 'example',
      path: 'backend/tests/test_worker_references.py',
      symbol: 'test_multipart_worker_mentions_use_authored_utf16_spans_and_verified_ids',
      lines: [323, 359],
      role: '验证多段消息中的引用和无效区间。',
      commitSha: '34d5992dd9d8b9c91c4224eb0e0b992748d92a04',
    },
    {
      id: 'journal-admitted-prompts',
      commitSha: '3be8c84fd57728bd043ece549ba2a38d7ae71f38',
      path: 'backend/packages/harness/deerflow/runtime/journal.py',
      symbol: '_admitted_prompt_ids',
      lines: [155, 175],
      role: '演进（3be8c84f）：只把本轮正式接收的用户输入记为新用户轮，区分后台唤醒/恢复时的历史上下文回填。',
    },
    {
      id: 'test-journal-pre-model-prompt',
      commitSha: '3be8c84fd57728bd043ece549ba2a38d7ae71f38',
      path: 'backend/tests/test_runtime_lifecycle_e2e.py',
      symbol: 'test_pre_model_breakpoint_preserves_new_prompt_in_existing_history',
      lines: [813, 845],
      role: '演进（3be8c84f）：对照纯唤醒、无新输入恢复与真实新提示在首次模型调用前暂停，确认旧用户轮不重复、新提示只写一次。',
    },
    {
      id: 'client-checkpoint-ordering',
      commitSha: '495ea4c290d44acf0438005e82ca67572cd7965f',
      path: 'backend/packages/harness/deerflow/client.py',
      symbol: 'latest_checkpoint_id',
      lines: [858, 880],
      role: '演进（495ea4c2）：列表与详情视图统一按单调 checkpoint 序而非仅按时间戳定位 `latest_checkpoint_id`，消除同时间戳目标更新的乱序分歧。',
    },
    {
      id: 'test-client-same-ts-checkpoints',
      commitSha: '495ea4c290d44acf0438005e82ca67572cd7965f',
      path: 'backend/tests/test_client.py',
      symbol: 'test_list_threads_orders_goal_writes_by_checkpoint_not_ts',
      lines: [2559, 2585],
      role: '演进（495ea4c2）：将两次目标更新的时间戳固定为相同，验证 `list_threads` 与 `get_thread` 取到一致顺序与同一 `latest_checkpoint_id`。',
    },
    {
      id: 'frozen-admission',
      path: 'backend/packages/harness/deerflow/persistence/coordination/workers.py',
      symbol: 'bind_admitted_worker',
      lines: [52, 93],
      role: '标记仅适用于符合条件的未开始原生 run，并在 start 消费',
      commitSha: '80a5108e018a1dc0f61e095c36fd6f4b999d5a14',
    },
    {
      id: 'frozen-recover',
      path: 'backend/packages/harness/deerflow/persistence/coordination/workers.py',
      symbol: 'recover_checkpoint',
      lines: [962, 1005],
      role: '旧回执引用撤销、拼接新输入和创建唯一后继',
      commitSha: '80a5108e018a1dc0f61e095c36fd6f4b999d5a14',
    },
    {
      id: 'frozen-test',
      path: 'backend/tests/test_coordination_task_repository.py',
      symbol: 'test_worker_restart_replays_frozen_inputs_once_before_new_inputs',
      lines: [723, 753],
      role: '并发争抢恢复资格与对照已 start 的后继',
      commitSha: '80a5108e018a1dc0f61e095c36fd6f4b999d5a14',
    },
  ],
  diagramTitle: '从任务回执到父会话启动',
  diagramCaption: '查记录时先看任务 ID，再看事件绑定的 run_id。启动检查的结果也要单独记录。',
  diagramSvg: `<svg viewBox="0 0 820 214" width="820" height="214" role="img" aria-label="从任务回执到父会话启动">
  <rect x="1" y="1" width="818" height="212" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />
  <rect x="16" y="17" width="246" height="132" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="139" y="46" font-size="14" font-weight="700" text-anchor="middle" fill="var(--accent)">任务已登记</text>
  <text x="139" y="78" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">工具返回后台任务视图</text>
  <text x="139" y="104" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">完成产生待处理事件</text>
  <text x="139" y="130" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">记住父线程和执行代次</text>
  <path d="M266 82h15m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2"/>
  <rect x="287" y="17" width="246" height="132" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="410" y="46" font-size="14" font-weight="700" text-anchor="middle" fill="var(--accent)">唤醒已绑定</text>
  <text x="410" y="78" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">检查事件是否仍有效</text>
  <text x="410" y="104" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">关联 run_id 与尝试号</text>
  <text x="410" y="130" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">此时仍在等待启动</text>
  <path d="M537 82h15m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2"/>
  <rect x="558" y="17" width="246" height="132" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="681" y="46" font-size="14" font-weight="700" text-anchor="middle" fill="var(--accent)">父运行尝试启动</text>
  <text x="681" y="78" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">核对绑定及当前状态</text>
  <text x="681" y="104" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">过时事件也会被移除</text>
  <text x="681" y="130" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">检查返回值判断能否继续</text>
  <rect x="16" y="162" width="788" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="185" text-anchor="middle" font-size="13" font-weight="600" fill="var(--text)">事件消失不能单独证明父会话处理了结果，更不能证明用户收到了回复。</text>
</svg>`,
  sections: [
    {
      heading: '有了回执，接下来查哪条记录',
      body: [
        '后台工具提交任务后，前端先拿到任务视图。等任务有了更新，协调仓库使用任务 ID、事件键和尝试号构造唤醒键。第一次没有重试后缀，后续尝试会带上编号。',
        '`bind_admitted_wakeup` 在准入事务内把父运行 ID 写到这次事件上。它会在锁内核对任务的执行代次、父线程实例和事件是否仍然待处理。只看前端的完成状态，无法知道这笔绑定事务有没有成功。',
      ],
      evidence: ['create', 'guard', 'admit'],
    },
    {
      heading: '上一轮没启动就出错，该重试吗',
      body: [
        '假设事件已经绑给 `R1`。如果 R1 失败，或是因为 Worker 关停而中断，同时没有用户取消动作，才可能再次尝试。已有更新的普通父运行时，旧事件也不能借此重新插队。',
        '启动 R1 时，先找它绑定的事件。记录缺失或绑定给了别的运行，直接返回 False。找到自己那条记录后，函数再次检查冲突，然后移除这条事件并返回检查结论。于是“没有待处理事件”既可能表示正常接手，也可能表示它已过时。',
      ],
      evidence: ['retry', 'consume'],
      callout: {
        type: 'practice',
        title: '排查父会话没有回复',
        content: '按任务 ID、事件键、尝试号和 run_id 关联日志。先找准入结果，再找启动返回值，最后核对父运行的实际输出。',
      },
    },
    {
      heading: '编辑消息时，两个 @研究 只剩一个',
      body: [
        '第二项改动发生在另一版代码。用户原先选中的两个任务有不同 ID，但可见名称都是 `@研究`。如果编辑请求只带新文本，两个引用变成一个，后端无法判断删掉的是谁。这个分支会抛出 `AmbiguousWorkerMentions`。如果客户端显式给出了引用，则按提交的引用和位置做校验。',
        '位置也有单位。把一个占两个 UTF-16 单元的字符和一个空格加到标签前面，标签会从 `[0, 3)` 移到 `[3, 6)`。同时还要跳过邮件地址里的同名片段。请求装配另有归属检查，不能用匹配到一段文字来证明任务身份。',
      ],
      evidence: ['edit', 'offset', 'assemble', 'example'],
    },
    {
      heading: '2026.12 演进（3be8c84f）：后台唤醒时模型看见旧提示，为什么日志不能记成新用户输入？',
      body: [
        '在后台 Worker 唤醒或从断点恢复时，模型输入里会回填历史用户提示；如果日志记录器把回填出来的历史 `HumanMessage` 当成新用户输入再记一遍，会话账本就会出现重复用户轮。提交 `3be8c84f` 在 `runtime/journal.py` 中用 `_admitted_prompt_ids()` 与 `record_initial_prompt()` 区分“上下文回填”与“本轮正式接收的新用户输入”：纯唤醒和无新输入恢复绝不重复写旧用户轮，而在首次模型调用前暂停的新提示在恢复后也只写一次（`test_runtime_lifecycle_e2e.py` L813-845 静态核验，未验其它存储后端）。',
      ],
      evidence: ['journal-admitted-prompts', 'test-journal-pre-model-prompt'],
    },
    {
      heading: '2026.12 演进（495ea4c2）：两次目标更新时间戳相同，列表和详情如何取到同一个最新检查点？',
      body: [
        '当同一线程在极短时间内连续写入两次目标更新、两者时间戳完全相同时，若线程列表和线程详情各自按 `ts` 排序就会出现先后分歧。提交 `495ea4c2` 在 `deerflow/client.py` 中统一以检查点序定位 `first_checkpoint_id` 与 `latest_checkpoint_id`，`test_client.py`（`test_list_threads_orders_goal_writes_by_checkpoint_not_ts` 及 `test_get_thread_orders_goal_changes_with_the_same_timestamp`）在固定相同时间戳下验证了列表与详情返回一致顺序与同一个最新检查点（静态核验，未验证不同存储后端的并发写）。',
      ],
      evidence: ['client-checkpoint-ordering', 'test-client-same-ts-checkpoints'],
    },
    {
      heading: 'Worker 启动前退出，如何交接这批输入的消费权',
      body: [
        '在 `80a5108e` 的对照里，Report worker 首先冻结任务目标、前置依赖输出和“Cover Q2”，随后又收到“Use Spanish”。当前 run 尚未真正开始就被关停。创建合格的原生运行记录时标记 `pending_start`，待运行从 pending 转到 running 的同一事务内清除此标记。没有 checkpoint 时，恢复会核对本次执行仍是任务当前代次、标记还在、run 已中断或报错，且没有用户取消，再把冻结输入交给后继。',
        '恢复事务同时撤销前驱对回执的归属，再追加尚未覆盖的新请求，创建唯一后继。回归并发请求两次恢复，只一个成功。原 run 此后无法成为旧输入的可查归属，后继按任务目标、依赖结果、原请求、新请求顺序读入。若后继已 start 后又关停且没有 checkpoint，标记已消费，直接重放被拒绝。旧记录没有明确未启动证据也走这个保守边界。',
      ],
      evidence: ['frozen-admission', 'frozen-recover', 'frozen-test'],
    },
  ],
  verification: {
    input: '给同名的两个任务不同 task_id，编辑时只留一个标签。另测在标签前插入一个非 BMP 字符和空格，以及把标签改成邮箱的一部分。 另造已准入未 start 的 worker，同时发起两次恢复并追加一条晚到输入。',
    assertion: '纯文本无法消歧时拒绝猜测。唯一引用的 UTF-16 区间正确平移，邮箱中的同名片段不会接管原引用。 只有一次恢复成功且后继先读旧输入再读新输入。原输入回执改归后继，不以已开始且缺 checkpoint 推断可重跑。',
    result: '首稿曾从 34d5992 提取编辑与位置计算函数，使用合成引用跑过三个检查。唤醒部分按 cc33977 静态核对。本次按 80a5108e 静态复核恢复事务和回归断言，未重新执行上游测试。',
    limit: '未启动数据库和完整服务，没有验证生产环境下的父会话重启、消息投递或模型回复。 未验证真实跨进程实例及第三方工具副作用。',
  },
  invariants: ['绑定和消费必须针对同一个事件、同一个父运行。', '有持久化用户取消时不自动重试该唤醒。', '编辑后无法确定引用归属时，不把新文本直接当成任务身份。', '能重放没有 checkpoint 的冻结输入，依赖 native start 尚未消费的明确标记。'],
  crossRepoCompare: [
    {
      repo: 'actava-ai/lattice',
      approach: '在新 Hub 上重放本地已有的产物。',
      tradeoff: '恢复的是下游任务要读取的文件。Deer-Flow 还需判断具体哪次父运行能消费这次更新。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.15',
      ref: 'PR #8957 / #8959 (cc33977 / 34d5992)',
      url: 'https://github.com/bytedance/deer-flow/pull/8957',
      change:
        '【T-26 首次建立】拆解 Deer-Flow 常驻后台 Worker 协调账本、父会话冲突感知幂等唤醒与下一轮 `@` 引用精确 UTF-16 span 消歧机制。',
    },
    {
      date: '2026.12.15',
      ref: '#8959 · 34d5992',
      url: 'https://github.com/bytedance/deer-flow/commit/34d5992dd9d8b9c91c4224eb0e0b992748d92a04',
      change: '把编辑消歧和模型请求组装分别链接到 worker_reference_edits.py 与 coordination_references.py。保留 #8957 的父会话唤醒基准。',
    },
    {
      date: '2026.12.16',
      ref: '3be8c84f',
      url: 'https://github.com/bytedance/deer-flow/commit/3be8c84fd57728bd043ece549ba2a38d7ae71f38',
      change: '【T-26-E2 演进】`runtime/journal.py` 区分上下文回填与本轮正式接收的用户输入，纯唤醒与无新输入恢复不重复写旧用户轮，新提示只记一次（静态核验，未运行 pytest）。',
    },
    {
      date: '2026.12.17',
      ref: '495ea4c2',
      url: 'https://github.com/bytedance/deer-flow/commit/495ea4c290d44acf0438005e82ca67572cd7965f',
      change: '【T-26-E3 演进】`client.py` 按检查点序而非仅时间戳排序目标写入，确保同时间戳下列表与详情返回一致顺序和 `latest_checkpoint_id`（静态核验，未运行 pytest）。',
    },
    {
      date: '2026.12.29',
      ref: '80a5108e',
      url: 'https://github.com/bytedance/deer-flow/commit/80a5108e018a1dc0f61e095c36fd6f4b999d5a14',
      change: '补入尚未开始的 worker 执行如何把冻结输入和回执交给后继，按明确标记处理无 checkpoint 场景。',
    },
  ],
  engineeringChecklist: ['把任务登记、唤醒绑定、启动结果和最终回复分开观察。', '按失败原因决定重试资格，并检查用户取消与更新的父会话活动。', '引用测试同时覆盖同名、文本编辑和 UTF-16 偏移。', '让依赖结果、旧冻结请求和新排队输入各带不同标记，核对后继读取顺序与旧回执访问。'],
  relatedLessonIds: ['multi-agent-and-harness2', 'background-tasks'],
  relatedArticleIds: ['anthropic-harness-long-running-apps', 'openai-harness-engineering'],
};

export default teardown;
