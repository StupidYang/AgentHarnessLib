import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openhands-trajectory-journal',
  repo: 'OpenHands/software-agent-sdk',
  repoUrl: 'https://github.com/OpenHands/software-agent-sdk',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '861f3475886c2690c0e05b2d45f91276f0473b21',
  analyzedDate: '2026.12',
  sortOrder: 20261215,
  title: 'OpenHands 写完轨迹却没收到回执，重试会多记一条吗？',
  subtitle: "从 SQLite 顺序号到 Server 的重送，分别看落盘与是否再次启动。",
  domain: '可观测性',
  mechanisms: ['轨迹记录', '幂等与去重', '重试与退避'],
  scenarios: ['工具回执丢失', '历史重复或丢失'],
  difficulty: '专家',
  readMinutes: 7,
  oneLiner: '假设第一条工具结果已经写进 SQLite。就在写入函数返回前，调用方收到一次 I/O 错误。再写一次，可能多记一条。跳过它，又可能漏掉一条。要解决这个问题，先得让同一条事件在重试时仍能被认出来。',
  keyFindings: [
    '同一次事件重试要复用 ID。两次独立操作即使内容相同，也应该各有一个 ID。',
    '写入端先检查 ID，再分配下一个顺序号。这样第一次实际已提交时，第二次不会多占一个位置。',
    '日志写入、远端确认和轨迹完整是三个问题。采集失败时，能写出缺口标记比悄悄补一个结束标记更有用。',
    "消息事件去重不能判断是否欠一次运行。Agent Server 只在 idle 且该消息仍是最新模型可见事件时允许补启动。",
  ],
  sourceFiles: [
    {
      id: 'enable',
      path: 'openhands-sdk/openhands/sdk/trajectory/capture.py',
      symbol: 'capture_enabled',
      lines: [78, 80],
      role: '有输出目录配置且不在 Windows 时才启用这条采集路径。',
    },
    {
      id: 'identity',
      path: 'openhands-sdk/openhands/sdk/trajectory/journal.py',
      symbol: 'class Row',
      lines: [164, 182],
      role: '构造行时生成 ID，缺口本身也是一种行。',
    },
    {
      id: 'insert',
      path: 'openhands-sdk/openhands/sdk/trajectory/journal.py',
      symbol: 'def write',
      lines: [264, 287],
      role: '在同一个 SQLite 事务内检查 ID、增加序号并写入。',
    },
    {
      id: 'retry',
      path: 'openhands-sdk/openhands/sdk/trajectory/journal.py',
      symbol: 'def _commit',
      lines: [633, 655],
      role: '按有限次数重试符合条件的数据库异常。',
    },
    {
      id: 'stop',
      path: 'openhands-sdk/openhands/sdk/trajectory/journal.py',
      symbol: 'def _stop',
      lines: [693, 727],
      role: '异常停止时优先交代缺口，必要时不写结束标记。',
    },
    {
      id: 'upload',
      path: 'openhands-agent-server/openhands/agent_server/trajectory_upload.py',
      symbol: 'capture.acked',
      lines: [310, 382],
      role: '校验接收端返回的连续进度，不用发送次数推断已收到的范围。',
    },
    {
      id: 'dup',
      path: 'tests/sdk/trajectory/test_capture.py',
      symbol: 'test_ambiguous_commit_does_not_duplicate_or_skip_the_next_event',
      lines: [569, 603],
      role: '先真实写入再抛错，验证连续顺序号和唯一的事件 ID。',
    },
    {
      id: 'gap',
      path: 'tests/sdk/trajectory/test_capture.py',
      symbol: 'test_exhausted_write_retries_record_the_gap_before_the_end',
      lines: [605, 641],
      role: '对照暂时失败与持续不可写时的缺口和结束行为。',
    },
    {
      id: "server-resend",
      path: "openhands-agent-server/openhands/agent_server/event_service.py",
      symbol: "async def send_message",
      lines: [
        1026,
        1073
      ],
      role: "遇到既有事件 ID 时，先查是否还欠一次运行",
      commitSha: "e463c498dae8d12e183b221efa39d0b2d140d67a"
    },
    {
      id: "server-unread",
      path: "openhands-agent-server/openhands/agent_server/event_service.py",
      symbol: "_is_unread_sync",
      lines: [
        1156,
        1166
      ],
      role: "只让 idle 且仍为最新模型可见事件的消息补启动",
      commitSha: "e463c498dae8d12e183b221efa39d0b2d140d67a"
    },
    {
      id: "server-dedup",
      path: "tests/agent_server/test_message_id.py",
      symbol: "test_resend_after_the_run_saves_and_runs_nothing",
      lines: [
        70,
        109
      ],
      role: "同 ID 已完成与被容量拒绝的对照",
      commitSha: "e463c498dae8d12e183b221efa39d0b2d140d67a"
    },
    {
      id: "server-other-input",
      path: "tests/agent_server/test_message_id.py",
      symbol: "test_resend_of_a_handled_message_leaves_a_later_one_alone",
      lines: [
        135,
        150
      ],
      role: "旧消息重送不启动更新的另一条消息",
      commitSha: "e463c498dae8d12e183b221efa39d0b2d140d67a"
    },
  ],
  diagramTitle: '同一个 ID 发起两次写入，只占一个序号',
  diagramCaption: '图中起始记录已经占用序号 1。A 的第一次写入实际成功，返回途中抛出异常。',
  diagramSvg: `<svg viewBox="0 0 820 214" width="820" height="214" role="img" aria-label="同一个 ID 重试两次，只占一个序号">
  <rect x="1" y="1" width="818" height="212" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />
  <rect x="16" y="17" width="246" height="132" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="139" y="46" font-size="14" font-weight="700" text-anchor="middle" fill="var(--accent)">首次尝试</text>
  <text x="139" y="78" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">事件 A · ID 不变</text>
  <text x="139" y="104" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">数据库分配 seq = 2</text>
  <text x="139" y="130" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">提交后报告 I/O 错误</text>
  <path d="M266 82h15m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2"/>
  <rect x="287" y="17" width="246" height="132" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="410" y="46" font-size="14" font-weight="700" text-anchor="middle" fill="var(--accent)">用原始事件重试</text>
  <text x="410" y="78" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">事务中查到已有 ID</text>
  <text x="410" y="104" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">跳过 A，不递增 seq</text>
  <text x="410" y="130" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">尾号仍是 2</text>
  <path d="M537 82h15m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2"/>
  <rect x="558" y="17" width="246" height="132" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="681" y="46" font-size="14" font-weight="700" text-anchor="middle" fill="var(--accent)">下一次独立调用</text>
  <text x="681" y="78" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">事件 B · 新 ID</text>
  <text x="681" y="104" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">即使内容恰好与 A 一样</text>
  <text x="681" y="130" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">分配 seq = 3</text>
  <rect x="16" y="162" width="788" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="185" text-anchor="middle" font-size="13" font-weight="600" fill="var(--text)">若每次重试都重新创建一行并生成新 ID，数据库无法仅凭相同的内容识别重试。</text>
</svg>`,
  sections: [
    {
      heading: '先判断是不是同一条，再决定排第几',
      body: [
        '本地轨迹是一串有顺序的事件，后面的工具结果要能接上前面的调用。这里有两种身份。事件创建时就有 `id`，表示这是哪一条。`seq` 则在持久化时产生，表示它在这份日志里排第几。',
        '`Journal.write` 开启写事务，读取当前尾部。遍历待写行时，它先按 ID 查询，发现已有行就跳过。只有新 ID 才递增序号、编码正文并插入。于是同一批事件重新送来时，已写入的部分不占新序号。',
      ],
      evidence: ['identity', 'insert'],
    },
    {
      heading: '故障要放在提交之后',
      body: [
        '如果测试只在数据库动笔之前抛错，第二次写成功，最多能说明重试确实发生了。要检查重复写，应该先让原来的写入方法执行完，再故意向上抛一个错误。上游的歧义提交测试正是这样做的。',
        '`_commit` 把同一组行交回给写入方法。对可重试的故障，最多尝试三次，前两次等待分别为 20 和 100 毫秒。文件已经移动、时间条件不满足或者遇到不可重试的错误时会提前退出。这个时间判断用于决定是否再试，不能当成单次数据库调用的硬超时。',
      ],
      evidence: ['retry', 'dup'],
    },
    {
      heading: '轨迹能打开，也可能少了一段',
      body: [
        '重试耗尽，写入器会尝试保留 `capture_gap`，标出为什么少了一段。上游有两组很有用的对照。盘恢复得够快，可以写下缺口，再写结束。持续不可写时，缺口也存不下，就连结束标记也要暂缓。',
        '上传又是另一条链。接收端返回的确认位置必须能和本批的范围相互解释。确认位置突然超出本批末尾时，上传器会重新确认进度。分析轨迹时，至少要把“写到哪条”“远端确认到哪条”“中间是否缺行”分开记录。',
      ],
      evidence: ['stop', 'gap', 'upload'],
    },
    {
      heading: '在 Windows 上复现时遇到的第一道限制',
      body: [
        '固定版本的 `capture_enabled()` 显式排除了 win32。即使指定轨迹目录，四条需要启动采集器的测试在这台 Windows 机器上都未能进入写入阶段。这个结果不能证明重试逻辑失败。',
        '因此我单独调用日志写入和提交重试方法。用临时 SQLite 文件，在单线程里注入一次提交后报错和两次写前报错，最后再写一条内容相同但 ID 不同的事件。读回的五条记录依次是开始、三个事件、结束，序号从 1 到 5 连续。',
      ],
      evidence: ['enable'],
    },
    {
      heading: "同一条消息只保存一次，补运行仍要再判断",
      evidence: [
        "server-resend",
        "server-unread",
        "server-dedup",
        "server-other-input"
      ],
      body: [
        "从轨迹表切换到后续版本的 Agent Server。先送 ID=A 的消息且 `run=true`，得到回答后再送 A。事件仍只有一条用户输入和一条回复，运行任务为空，假模型请求数保持 1。另一个夹具占满唯一运行名额，两次发送 A 都收到容量异常，却已落盘；名额恢复后，重送 A 可以启动一次，而不会追加另一份输入。",
        "Server 先问事件是否存在。若已存在且本次没有要求运行、当前已经运行中，或会话并非 idle / 最新的模型可转换事件不是 A，直接返回。若落盘的 A 仍是 idle 会话里最后待消费的事件，才进入启动路径。测试额外在 A 已完成后送只保存的 B，再重送 A，断言 B 还停在最新待输入且模型请求数仍是 1。这组回归只统计消息与模型请求。要验证带工具任务的重复执行，还需要另数实际工具派发。"
      ]
    },
  ],
  verification: {
    input: "基准临时 SQLite，提交后丢回执、重复 ID 与序号缺口。后续 Agent Server 对照已回答、容量耗尽及较新未运行消息。",
    assertion: "轨迹重送保留原 ID 和序号。Server 的已处理 A 不会再请求模型，保存后未能运行的 A 可在恢复容量后补启动，无多余输入。",
    result: "原文 Windows 的 Journal.write 与 JournalWriter._commit 隔离实验通过，四项采集测试因平台采集器未启用而失败。新增 Server 证据仅静态核对。",
    limit: "基准隔离实验未覆盖云端和真实跨进程锁。新增假模型用例未运行，也未验证外部工具副作用幂等。",
    command: "# 两组命令分别对应不同提交，请在各自的检出目录中单独运行。\n# 861f3475 · 在上游仓库根目录运行\npython -m pytest -q tests/sdk/trajectory/test_capture.py\n\n# e463c498 · 在上游仓库根目录运行\npython -m pytest -q tests/agent_server/test_message_id.py"
  },
  invariants: ['单次重试传回同一批行和原始 ID。', '已存在的 ID 在分配新顺序号以前跳过。', '读到结束标记仍要查找已记录的缺口。'],
  codeExcerpts: [
    {
      title: '用三个 ID 判断哪些行应当出现',
      lang: 'python',
      code: '# 本站可运行的小模型，只演示身份和顺序的关系\nrows = {}\nfor event_id, text in [("A", "ok"), ("A", "ok"), ("B", "ok")]:\n    if event_id not in rows:\n        rows[event_id] = (len(rows) + 1, text)\nassert rows == {"A": (1, "ok"), "B": (2, "ok")}',
      caption: '这段示例只有内存状态。真实 SQLite 事务、重试和缺口处理请对照正文中的源码链接。',
    },
  ],
  crossRepoCompare: [
    {
      repo: 'langchain-ai/langgraph',
      approach: '检查点保存失败后，在下一次调度前抛出已知异常。',
      tradeoff: '检查点决定工作能否恢复，轨迹日志决定复盘者能看见什么。两者应分别约定故障时的处理方式。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.15',
      ref: '861f347',
      url: 'https://github.com/OpenHands/software-agent-sdk/commit/861f3475886c2690c0e05b2d45f91276f0473b21',
      change: '核对日志写入、重试时的行身份、缺口顺序和上传确认，单列当前 Windows 的采集限制。',
    },
    {
      date: "2026.12.31",
      ref: "e463c498",
      url: "https://github.com/OpenHands/software-agent-sdk/commit/e463c498dae8d12e183b221efa39d0b2d140d67a",
      change: "补充 Agent Server 的事件去重与运行启动分离，覆盖已回答、已落盘未运行、以及旧消息重送遇到较新消息。"
    },
  ],
  engineeringChecklist: [
    "把故障点分别放在提交前和提交后。",
    "额外投递一条内容相同、ID 不同的合法事件。",
    "轨迹进入评测集前核对起止标记、缺口、序号和上传确认。",
    "占满一次运行名额后用同 ID 重送，分别读取持久事件数、运行任务和模型调用次数。再用已处理的旧 ID 对照，确认不会启动只保存的新消息。"
  ],
  relatedLessonIds: ['evals-and-verification', 'memory-and-long-running'],
  relatedArticleIds: ['openai-improvement-loop', 'langchain-docs-agent-trace-eval'],
};

export default teardown;
