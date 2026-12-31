import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agno-agentos-mcp-durable-tasks',
  repo: 'agno-agi/agno',
  repoUrl: 'https://github.com/agno-agi/agno',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '304a47bb3f4a148b99fe9d0a2a84c63424451db4',
  analyzedDate: '2026.12',
  sortOrder: 20261217,
  title: 'Agno AgentOS 的 MCP 任务由第一个 worker 启动，第二个 worker 能接着读状态和取消吗？',
  subtitle: '拆解自描述 `TaskHandle` 与共享运行存储：跨 worker 跟随状态、认领排队任务和“任意崩溃恰好一次”的边界。',
  domain: 'MCP与外部协议',
  mechanisms: ['队列调度', '身份绑定', '并发控制'],
  scenarios: ['运行中断后继续', '判断任务是否完成'],
  difficulty: '专家',
  readMinutes: 8,
  oneLiner:
    '负载均衡把创建 MCP 任务的请求打到了 `worker_a`，几秒后客户端的轮询和取消请求落到了 `worker_b`。如果任务状态只存在 `worker_a` 的进程内存里，`worker_b` 就会报任务不存在。',
  keyFindings: [
    '`TaskHandle` 把 `component_type`、`component_id`、`session_id` 和 `run_id` 编码进 URL-safe Base64 的 `task_id`；`worker_b` 无需共享内存，只需解码句柄并从共享数据库读取同一条运行记录。',
    '所有任务方法（`get` / `update` / `cancel`）都先过 `reach()` 做鉴权与发布范围校验；`cancel()` 仅在运行处于 `pending` / `running` / `paused` 时触发取消，已完成任务保留最终结果。',
    '跨 worker 跟随状态不等于“任意崩溃后恰好一次”：未启用持久化队列时，任务只在共享库可读，进程重启即丢失；即使启用持久化队列，也只保证票据可被另一 worker 认领执行，不自动回滚崩溃前已发出的外部副作用。',
    '队列票据只在首次领取前允许替换原始输入，停靠后的答案走续跑腿。',
    'Workflow 的输入表单被拒绝后仍可保持 input_required，已接纳入队则报告 working。',
  ],
  sourceFiles: [
    {
      id: 'task-handle',
      path: 'libs/agno/agno/os/mcp_tasks.py',
      symbol: 'TaskHandle',
      lines: [97, 128],
      role: '将 `agents` 组件 ID、会话 ID 与运行 ID 编解码为无状态 `task_id`，让任意 worker 都能定位同一条共享存储记录。',
    },
    {
      id: 'task-get',
      path: 'libs/agno/agno/os/mcp_tasks.py',
      symbol: 'GetTaskResult',
      lines: [470, 506],
      role: '`get()` 从共享运行存储读取状态并映射为 MCP 任务状态（`working` / `failed` / `completed` 等）。',
    },
    {
      id: 'task-cancel',
      path: 'libs/agno/agno/os/mcp_tasks.py',
      symbol: 'CancelTaskResult',
      lines: [591, 598],
      role: '`cancel()` 先经 `reach()` 核对权限，仅对未终态运行发起取消，已完成的任务保持终态不变。',
    },
    {
      id: 'test-follow',
      path: 'libs/agno/tests/unit/os/test_mcp_tasks.py',
      symbol: 'test_a_task_started_on_one_worker_is_followed_on_another',
      lines: [115, 127],
      role: '验证 `worker_a` 启动的任务可由 `worker_b` 经同一 `task_id` 持续轮询 `working → completed` 并读取最终结果。',
    },
    {
      id: 'test-queued',
      path: 'libs/agno/tests/unit/os/test_mcp_tasks.py',
      symbol: 'test_a_queued_task_runs_on_whichever_worker_claims_it',
      lines: [129, 159],
      role: '验证开启 `QueueConfig(durable=True)` 时，`worker_a` 受理票据后可由 `worker_b` 认领执行并完成状态收敛。',
    },
    {
      id: 'test-cancel',
      path: 'libs/agno/tests/unit/os/test_mcp_tasks.py',
      symbol: 'test_cancel_on_another_worker_stops_the_run',
      lines: [161, 185],
      role: '验证 `worker_b` 发起 `cancel()` 能把 `worker_a` 启动的运行置为 `cancelled`，且已完成任务取消后保持 `completed`。',
    },
    {
      id: 'queue-edit',
      path: 'libs/agno/agno/db/postgres/async_postgres.py',
      commitSha: '3e1e5fe2207844a94dfb235afcf1c468cf3123b4',
      symbol: 'edit_job',
      lines: [7117, 7147],
      role: 'PostgreSQL 行锁下只替换可编辑票据的输入',
    },
    {
      id: 'queue-edit-parity',
      path: 'libs/agno/tests/integration/db/test_queue_store_parity.py',
      commitSha: '3e1e5fe2207844a94dfb235afcf1c468cf3123b4',
      symbol: 'TestEditParity',
      lines: [1023, 1078],
      role: '检查未领票据、续跑腿、重试票据与会话顺序',
    },
    {
      id: 'workflow-questions',
      path: 'libs/agno/agno/os/mcp_tasks.py',
      commitSha: '4028a119b2e581e63675b65bf3155d2cf259ec27',
      symbol: 'input_required',
      lines: [534, 603],
      role: '核对原暂停的全部问题及答案可用性',
    },
    {
      id: 'workflow-ticket',
      path: 'libs/agno/agno/os/mcp_tasks.py',
      commitSha: '4028a119b2e581e63675b65bf3155d2cf259ec27',
      symbol: 'step_requirements',
      lines: [675, 705],
      role: '通过 Workflow 专用字段生成续跑票据',
    },
    {
      id: 'workflow-ticket-test',
      path: 'libs/agno/tests/unit/os/test_mcp_tasks.py',
      commitSha: '4028a119b2e581e63675b65bf3155d2cf259ec27',
      symbol: 'test_a_queued_paused_workflow_continues_through_its_ticket',
      lines: [1297, 1351],
      role: '跨实例答案提交及重复答案',
    },
    {
      id: 'workflow-decline-test',
      path: 'libs/agno/tests/unit/os/test_mcp_tasks.py',
      commitSha: '4028a119b2e581e63675b65bf3155d2cf259ec27',
      symbol: 'test_a_declined_workflow_form_is_asked_again_by_every_worker',
      lines: [1389, 1411],
      role: '拒绝表单后跨实例保持待答',
    },
  ],
  diagramTitle: '多 Worker 共享存储下的 MCP 任务句柄与状态跟随',
  diagramCaption: '跨 worker 跟随依赖自描述 task_id + 共享运行存储；是否能跨重启继续执行则取决于是否配置了持久化队列。',
  diagramSvg: `<svg viewBox="0 0 820 250" width="820" height="250" role="img" aria-label="多 Worker 共享存储下的 MCP 任务句柄与状态跟随">
  <rect x="1" y="1" width="818" height="248" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="16" y="18" width="218" height="168" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="125" y="46" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">Worker A（启动）</text>
  <text x="125" y="78" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">call_tool_task("run_agent")</text>
  <text x="125" y="104" font-size="11.5" text-anchor="middle" fill="var(--text)">编码 TaskHandle → task_id</text>
  <text x="125" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">写入共享 Run 存储</text>
  <text x="125" y="156" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">可选：入队持久化票据</text>

  <path d="M238 102h24m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="266" y="18" width="234" height="168" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="383" y="46" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">共享运行存储 + 队列</text>
  <text x="383" y="78" font-size="11.5" text-anchor="middle" fill="var(--text)">(agent, session, run)</text>
  <text x="383" y="104" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">单一事实源保存状态与输出</text>
  <text x="383" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">durable 队列存待认领票据</text>
  <text x="383" y="156" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">不依赖 Worker A 本地内存</text>

  <path d="M504 102h24m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="532" y="18" width="272" height="168" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="668" y="46" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">Worker B（跟随 / 取消 / 认领）</text>
  <text x="668" y="78" font-size="11.5" text-anchor="middle" fill="var(--text)">decode(task_id) + reach() 鉴权</text>
  <text x="668" y="104" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">get() 读 working → completed</text>
  <text x="668" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">cancel() 仅停未终态运行</text>
  <text x="668" y="156" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">队列模式下可认领并执行票据</text>

  <rect x="16" y="200" width="788" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="223" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">跨 worker 可跟随 ≠ 任意崩溃恰好一次：无持久化队列时进程重启即丢失，有队列也须上层处理工具幂等。</text>
</svg>`,
  sections: [
    {
      heading: '第二个 worker 靠什么认出第一个 worker 启动的任务',
      body: [
        '在多副本部署 AgentOS MCP 服务时，长耗时 `run_agent` 调用会先返回一个 `task_id`，客户端随后再轮询进度或请求取消。Agno 没有在单个 worker 进程内维护私有的 `task_id → future` 映射表，而是把寻址信息直接编码进 `TaskHandle`（版本、固定的 `component_type="agents"`、`component_id`、`session_id` 和 `run_id`），做成 URL-safe Base64 字符串。',
        '当客户端带着这个 `task_id` 连到 `worker_b` 时，`reach()` 会解码句柄、检查该 agent 是否对外发布以及当前调用方是否有权访问该运行，然后直接从共享存储读取运行状态。上游测试 `test_a_task_started_on_one_worker_is_followed_on_another` 构造两个共享同一 `db` 的 worker 实例：`worker_a` 启动任务后暂停在 `release` 事件上，`worker_b` 立刻查到 `status == "working"`，放行后顺着同一句柄读到 `completed` 与最终答案文本。',
      ],
      evidence: ['task-handle', 'task-get', 'test-follow'],
    },
    {
      heading: '跨 worker 取消与队列认领：两层能力分开看',
      body: [
        '除了只读轮询，`worker_b` 也能直接取消 `worker_a` 启动的任务。`cancel()` 同样先过 `reach()` 校验权限，且只在 `run.status` 属于 `pending`、`running` 或 `paused` 时才调用 `run_service.cancel_component_run()`；如果任务已经到达 `completed`，取消请求不会覆盖已有结果（`test_a_finished_task_keeps_its_result_after_cancel` 验证其仍返回 `completed`）。',
        '如果系统进一步配置了 `QueueConfig(durable=True)`，任务启动时只落一张排队票据，`worker_a` 不必亲自执行它。`test_a_queued_task_runs_on_whichever_worker_claims_it` 展示了 `worker_a` 受理票据后，由 `worker_b` 的队列消费者认领（`_claim_burst()`）并执行完毕，同时两端通过同一个 `task_id` 观察到一致的 `working → completed` 状态迁移。',
      ],
      evidence: ['task-cancel', 'test-cancel', 'test-queued'],
    },
    {
      heading: '不要把“跨 worker 跟随状态”写成“崩溃后恰好一次”',
      body: [
        '阅读源码时必须把两个概念拆开：第一，**共享存储只提供跨 worker 可见性，不自动提供故障续跑**。如果不配置持久化队列（上游单测 `test_tasks_without_a_durable_queue_warn_that_they_do_not_survive_a_restart` 专门检查了这项告警），任务仍在 `worker_a` 进程内运行，进程崩溃后 `worker_b` 最多看到过期或未终态记录，无法替它接着跑完。',
        '第二，即使开启了持久化队列，测试里使用的是 `InMemoryQueueStore` 与单机内存/测试 DB，只验证了“A 接单、B 认领并跑完”的正常交接，没有验证“B 跑到一半调用了外部扣款/写库 API 后硬杀进程，C 再次认领会不会执行两次”。因此不能把它等同于分布式恰好一次执行语义。',
      ],
      evidence: ['task-handle', 'test-queued'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装 `agno` 依赖运行 pytest；全部结论基于固定提交 `304a47bb` 的 `mcp_tasks.py` 与 `test_mcp_tasks.py` 静态核对，且上游测试本身使用 `InMemoryQueueStore` 而非真实生产消息队列。',
      },
    },
    {
      heading: '首次领取前可编辑，已经尝试过就用续跑语义',
      body: [
        'PostgreSQL 的 `edit_job` 在同一事务用行锁读取、检查并回写。输入 `hello` 改成 `edited` 时，参数 `kwargs` 和会话序号保持，首次领取拿到新输入。已被领取、已取消、等待续跑或重试的票据都没有相同的输入编辑权，哪怕它的队列状态再次是 `queued`。',
      ],
      evidence: ['queue-edit', 'queue-edit-parity'],
    },
    {
      heading: 'Workflow 表单和同一张任务票据',
      body: [
        '工作流的 `input_required` 来自当前保存的暂停和对应问题 ID。另一个实例可以拿同一 handle 读取问题并提交答案。已接纳的答案按组件使用各自的续跑字段，Workflow 使用 `step_requirements`；票据已入队时就会显示 `working`，无需等续跑已开始。',
        '拒绝工作流仍在等待的必填表单时，`tasks/update` 返回但没有续跑。两个实例都继续看到 `input_required`。随后提交完整答案才继续，重复提交同一已入队的答案不重复执行。',
      ],
      evidence: ['workflow-questions', 'workflow-ticket', 'workflow-ticket-test', 'workflow-decline-test'],
    },
  ],
  verification: {
    input: "基准让两个 worker 共享 db，A 创建票据，B 轮询、认领和取消，另对 completed 再发取消。续版分别编辑等待领取的 PostgreSQL 作业，并跨实例读 Workflow 的必填问题、拒绝或重复回答。",
    assertion: "B 凭 task_id 读到 working→completed 及结果，可领取 A 已受理的任务，跨 worker 取消只改变未结束任务。编辑仅首次领取前成功且保留会话顺序。拒绝必填表单后仍是 input_required，填写才入队变 working，重复已接纳答复不再执行。",
    result: "基准 304a47bb 已静态核对，六条原引用曾通过 npm run check:sources；编辑与续跑分版本静态核对，Workflow 夹具使用 InMemoryQueueStore。",
    limit: "未运行 pytest。未验证生产 PostgreSQL 并发、队列网络分区、worker 硬崩溃重投或并发取消。",
    command: "# 304a47bb · 在 libs/agno 目录运行\npytest -q tests/unit/os/test_mcp_tasks.py -k \"followed_on_another or claims_it or cancel_on_another_worker or keeps_its_result_after_cancel\"",
  },
  invariants: [
    '`TaskHandle` 仅接受 `component_type == "agents"`，伪造指向 team/workflow 或未发布 agent 的 `task_id` 会被 `reach()` 拒绝。',
    '所有跨 worker 的 `get` / `update` / `cancel` 都先按调用方身份做访问控制校验，不能仅凭 `task_id` 越权读取他人运行。',
    '已完成任务收到 `cancel()` 时不覆盖最终状态与结果，仅对 `pending` / `running` / `paused` 发起取消。',
  ],
  codeExcerpts: [
    {
      title: '无状态句柄 + 共享运行存储的跨 Worker 访问骨架',
      lang: 'python',
      code: `# Worker A 启动时返回自描述句柄
task_id = TaskHandle("agents", agent_id, session_id, run_id).encode()

# Worker B 收到轮询或取消时解码并鉴权
handle, component, run = await reach(task_id, "POST", "/cancel")
if run.status in (RunStatus.pending, RunStatus.running, RunStatus.paused):
    await run_service.cancel_component_run(component, handle.run_id)`,
      caption: '本站伪代码，展示 `mcp_tasks.py` 如何让任意无状态 worker 定位并操作同一条运行记录。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.17',
      ref: '304a47b',
      url: 'https://github.com/agno-agi/agno/commit/304a47bb3f4a148b99fe9d0a2a84c63424451db4',
      change: '在 AgentOS MCP 任务扩展中通过自描述 `TaskHandle` 与共享存储实现跨 worker 状态跟随、队列认领与取消。',
    },
    {
      date: '2026.12.31',
      ref: '3e1e5fe2',
      url: 'https://github.com/agno-agi/agno/commit/3e1e5fe2207844a94dfb235afcf1c468cf3123b4',
      change: '补充 PostgreSQL 在首次领取前的原地输入编辑和不可编辑的续跑腿。',
    },
    {
      date: '2026.12.31',
      ref: '4028a119',
      url: 'https://github.com/agno-agi/agno/commit/4028a119b2e581e63675b65bf3155d2cf259ec27',
      change: '补充 Workflow 输入表单、跨实例答复和已接纳队列票据的状态映射。',
    },
  ],
  engineeringChecklist: [
    '多副本部署长任务 Agent 接口时，把任务定位键（如 `agent_id`、`session_id`、`run_id`）放进句柄并落共享库，避免把状态锁死在发起请求的单个进程内存中。',
    '任何可由客户端回传的编码句柄都不能充当权限凭证：每次轮询或取消都必须重新核对调用方对该运行的所有权。',
    '在架构文档里明确区分“跨节点可见（共享 DB）”、“跨重启可重跑（持久化队列）”和“副作用恰好一次（业务幂等键）”，不要混为一谈。',
    '对首次未领、正在运行、已暂停待续、回到 queued 的重试分别检查编辑权限。',
    '用两个服务实例轮询必填表单，先拒绝再回答，并复投一次同一答案。',
  ],
  relatedLessonIds: ['mcp-client', 'background-tasks'],
  relatedArticleIds: ['anthropic-managed-workflow-runs', 'anthropic-code-exec-mcp'],
};

export default teardown;
