import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'langgraph-async-save-failure',
  repo: 'langchain-ai/langgraph',
  repoUrl: 'https://github.com/langchain-ai/langgraph',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '067c03a126a924fb376f5577e10f8e01462c292b',
  analyzedDate: '2026.12',
  sortOrder: 20261215,
  title: 'LangGraph 的第一步保存失败了，为什么第二步可能已经在运行？',
  subtitle: '用三个节点拆开异步保存、异常通知与下一次调度。',
  domain: '执行循环',
  mechanisms: ['检查点', '并发控制', '终止条件'],
  scenarios: ['运行中断后继续', '排查运行异常'],
  difficulty: '专家',
  readMinutes: 7,
  oneLiner: '工作流先准备名单，再调用工具，最后写一份汇总。第一步完成后的检查点没存下来。此时你能承诺第二步的工具没有被调用吗？把异常返回给调用者之外，执行器还得决定什么时候停止发新任务。',
  keyFindings: [
    '异步持久化允许下一步计算和上一步保存重叠。一次保存失败并不自动撤回已经开始的工作。',
    '后一次检查点写入要等待前一次。前一次失败后，继续派发工作可能消耗模型额度，却留不下可恢复的状态。',
    '循环记录保存异常，在下一次 `tick` 开始时抛出。上游测试特意判断第三步没有执行，没有要求第二步一定执行或一定不执行。',
  ],
  sourceFiles: [
    {
      id: 'order',
      path: 'libs/langgraph/langgraph/pregel/_loop.py',
      symbol: '_put_checkpoint_after_previous',
      lines: [1799, 1819],
      role: '同步循环里的后台保存顺序。',
    },
    {
      id: 'async-order',
      path: 'libs/langgraph/langgraph/pregel/_loop.py',
      symbol: '_put_checkpoint_after_previous',
      lines: [2056, 2076],
      role: '异步循环等待前一次保存完成。',
    },
    {
      id: 'callback',
      path: 'libs/langgraph/langgraph/pregel/_loop.py',
      symbol: '_record_put_checkpoint_error',
      lines: [1443, 1470],
      role: '为保存任务挂完成回调，保留首次观察到的异常。',
    },
    {
      id: 'tick',
      path: 'libs/langgraph/langgraph/pregel/_loop.py',
      symbol: '_put_checkpoint_error',
      lines: [677, 695],
      role: '每一轮循环开始时检查已知的持久化错误。',
    },
    {
      id: 'sync-test',
      path: 'libs/langgraph/tests/test_pregel.py',
      symbol: 'test_a_run_stops_once_an_async_save_has_failed',
      lines: [253, 293],
      role: '同步调用通过线程事件让保存错误暴露在下一步调度之前。',
    },
    {
      id: 'async-test',
      path: 'libs/langgraph/tests/test_pregel_async.py',
      symbol: 'test_a_run_stops_once_an_async_save_has_failed',
      lines: [232, 272],
      role: '异步调用复现同一个失败窗口。',
    },
  ],
  diagramTitle: '异步保存失败时，时间顺序比节点编号重要',
  diagramCaption: '示意一种可能的交错顺序。若执行循环更早观察到失败，第二步也可能没有启动。',
  diagramSvg: `<svg viewBox="0 0 820 214" width="820" height="214" role="img" aria-label="异步保存失败时，时间顺序比节点编号重要">
  <rect x="1" y="1" width="818" height="212" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />
  <rect x="16" y="17" width="246" height="132" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="139" y="46" font-size="14" font-weight="700" text-anchor="middle" fill="var(--accent)">节点 one 完成</text>
  <text x="139" y="78" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">提交检查点保存任务</text>
  <text x="139" y="104" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">计算可向前推进</text>
  <text x="139" y="130" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">此时还没有保存回执</text>
  <path d="M266 82h15m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2"/>
  <rect x="287" y="17" width="246" height="132" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="410" y="46" font-size="14" font-weight="700" text-anchor="middle" fill="var(--accent)">节点 two 可能已开始</text>
  <text x="410" y="78" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">后台保存抛出异常</text>
  <text x="410" y="104" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">回调记录第一个失败</text>
  <text x="410" y="130" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">已有外部操作不会被撤回</text>
  <path d="M537 82h15m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2"/>
  <rect x="558" y="17" width="246" height="132" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="681" y="46" font-size="14" font-weight="700" text-anchor="middle" fill="var(--accent)">下一次 tick</text>
  <text x="681" y="78" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">读到已记录的异常</text>
  <text x="681" y="104" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">向调用方抛出原错误</text>
  <text x="681" y="130" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">节点 three 未获调度</text>
  <rect x="16" y="162" width="788" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="185" text-anchor="middle" font-size="13" font-weight="600" fill="var(--text)">测试控制了保存失败与后续调度的相对时序。不要把它读成任何场景下最多多跑一步。</text>
</svg>`,
  sections: [
    {
      heading: '计算可以抢先，保存仍然排队',
      body: [
        '设 A 为第一步的检查点，B 为第二步的检查点。`durability="async"` 让执行器提交 A 的保存任务之后继续推进计算，不需要总在这里等存储。这样能把一部分等待时间藏进下一步工作。',
        '但 B 在执行自己的写入前，要先取得 A 的结果。同步实现会读前一个 Future 的结果，异步实现会等待前一个任务。A 抛出的异常因此会传到后面排队的保存任务。此时多做几轮计算，不能让这条保存链自己恢复。',
      ],
      evidence: ['order', 'async-order'],
    },
    {
      heading: '为什么出错的地方和停下来的地方不同',
      body: [
        '问题的旧表现是执行到末尾才把保存异常暴露出来。修复把职责拆成两段。每次提交保存任务时注册完成回调。只要还没有记录错误，并且任务未被取消，回调就读取任务的异常。成功会读到空值，后来的成功也不能清除已经记录的错误。',
        '下一轮 `tick` 在检查步数和安排工作之前先读这个字段。只要已经知道保存失败，立即抛出。健康的保存仍然在后台运行，这里没有给每一步都增加一个等待。',
      ],
      evidence: ['callback', 'tick'],
    },
    {
      heading: '用信号控制顺序，别靠睡几秒碰运气',
      body: [
        '上游构造一条 `one → two → three` 的最小图，故意让保存 one 的操作设置失败信号，然后抛出连接错误。如果 two 已经进来了，它要等到这个信号出现才能继续。这样就把最值得检查的时刻留在了 three 之前。',
        '最后检查两件事，调用方确实收到指定的连接异常，调用记录里找不到 three。测试如果强制要求调用记录只能是 `[one]`，就把异步执行允许的另一种时序也判错了。',
      ],
      evidence: ['sync-test', 'async-test'],
      callout: {
        type: 'warning',
        title: '第二步调用了外部工具怎么办',
        content: '在结果未确认时，保留业务操作 ID 和外部回执，恢复前先查状态。执行循环停止派发只能减少后续工作，不能证明对方从未收到请求。',
      },
    },
  ],
  verification: {
    input: '从仓库的 libs/langgraph 目录运行三节点测试。第一步写检查点时抛出 ConnectionError，第二步等待失败信号。',
    assertion: '调用方收到原始保存异常，节点 three 没有出现在执行记录中。',
    result: '固定提交的同步入口和异步入口各运行 1 条上游用例，共 2 条通过。均使用内存检查点，未启动数据库。',
    limit: '测试覆盖的是有受控信号的保存失败。保存取消、外部副作用和真正的进程崩溃需要另外验证。',
    command: 'python -m pytest -q tests/test_pregel.py::test_a_run_stops_once_an_async_save_has_failed tests/test_pregel_async.py::test_a_run_stops_once_an_async_save_has_failed',
  },
  invariants: ['先前保存失败后，后续保存必须先面对该失败。', '已知错误在下一次调度前抛出。', '正常保存无需为了检查错误而改成逐步阻塞。'],
  codeExcerpts: [
    {
      title: '保存回调与调度入口',
      lang: 'python',
      code: 'def on_saved(task):\n    if state.first_error is None and not task.cancelled():\n        state.first_error = task.exception()\n\ndef schedule_next_step():\n    if state.first_error is not None:\n        raise state.first_error\n    return choose_ready_tasks()',
      caption: '本站伪代码，展示两个时间点。真实实现还管理保存任务顺序和退出清理。',
    },
  ],
  crossRepoCompare: [
    {
      repo: 'National-Compute/allen',
      approach: '恢复前先处理上次执行留下的未知外部操作。',
      tradeoff: '这里的失败在运行过程中被发现。Allen 的恢复检查适合补上重启后是否能再执行工具的判断。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.15',
      ref: '067c03a',
      url: 'https://github.com/langchain-ai/langgraph/commit/067c03a126a924fb376f5577e10f8e01462c292b',
      change: '异步保存的首个失败由完成回调记录，执行循环在下轮开始时抛出，限制未持久化工作的扩散。',
    },
  ],
  engineeringChecklist: ['故意让检查点保存失败，同时记录调度、工具发出和持久化完成的时间。', '对正常保存测试并行性，避免修复故障时把所有调用变成同步等待。', '恢复前核对已发出的外部操作，再决定哪些能重试。'],
  relatedLessonIds: ['background-tasks', 'memory-and-long-running'],
  relatedArticleIds: ['anthropic-long-running-harnesses', 'didi-helixharness-knowledge-archive'],
};

export default teardown;
