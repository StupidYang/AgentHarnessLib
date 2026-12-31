import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agno-mcp-url-elicitation',
  repo: 'agno-agi/agno',
  repoUrl: 'https://github.com/agno-agi/agno',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '2158392b93261f4cd8e2b7e037ea0733c067bd52',
  analyzedDate: '2026.12',
  sortOrder: 20261215,
  title: 'Agno MCP 链接询问：用户点了继续，服务端为何还能再次要求打开链接？',
  subtitle: '拆解 `pause.py` 的 URL Elicitation 状态机：区分“未作答重问”“明确接受/拒绝”与“服务端开启新一轮要求”。',
  domain: 'MCP与外部协议',
  mechanisms: ['人工审批', '状态机', '任务交接'],
  scenarios: ['审批后继续执行'],
  difficulty: '进阶',
  readMinutes: 7,
  oneLiner:
    'MCP 工具执行中途要求用户打开 OAuth 链接，运行进入 `paused`。用户提交 `acontinue_run` 后，为什么可能仍停在同一个链接，或者又弹出一个新链接？Agno 把“暂停状态”“用户应答”和“工具是否结束”拆成三层，`pause_id` 与 `request_state` 严格隔离每一轮确认。',
  keyFindings: [
    '`_url_pause()` 只接受 `http`/`https` 链接（阻止本地文件或自定义协议 scheme），为每次链接询问生成独立 `pause_id` 与序列化 `resume_state`（含原始参数、`request_state` 和待确认的 `urls` 列表）。',
    '`_resume_url_call()` 要求显式 `action in ("accept", "decline")`：若调用方直接 `acontinue_run` 却未填确认/拒绝，本地直接重抛同一个 `pause_id` 的 `ToolInputRequired`，不会把空应答发往 MCP 服务端。',
    '上一轮的确认不会自动继承到下一轮：即使本次提交了 `accept`，如果 MCP 服务端（如 `sign_in_twice`）返回新的 `InputRequiredResult`，框架会生成新的未确认 `RunRequirement`（`confirmed is None`）等待下一次人工应答。',
  ],
  sourceFiles: [
    {
      id: 'can-pause-guard',
      path: 'libs/agno/agno/tools/mcp/pause.py',
      symbol: 'can_pause',
      lines: [30, 35],
      role: '基线版本的中途暂停准入守卫：仅允许独立 Agent 运行暂停，排除 Team、成员 Agent 与 Workflow。',
    },
    {
      id: 'url-pause-builder',
      path: 'libs/agno/agno/tools/mcp/pause.py',
      symbol: '_url_pause',
      lines: [100, 121],
      role: '校验 URL scheme 必须为 http/https，打包 `pause_id`、`request_state` 与 `url_requests` 生成 `ToolInputRequired`。',
    },
    {
      id: 'resume-url-call',
      path: 'libs/agno/agno/tools/mcp/pause.py',
      symbol: '_resume_url_call',
      lines: [303, 317],
      role: '无明确 `accept`/`decline` 时原样重抛同 `pause_id` 暂停；有明确应答时构造 `ElicitResult` 并交回原始参数与 `request_state`。',
    },
    {
      id: 'test-url-continue-empty',
      path: 'libs/agno/tests/unit/tools/test_mcp_pause.py',
      symbol: 'test_a_continue_without_a_reply_keeps_the_link_open',
      lines: [1283, 1300],
      role: '对照“继续但没回答”：提交原 `RunRequirement` 不作 confirm/reject 时，运行保持 `paused` 且 `requirement.id` 不变。',
    },
    {
      id: 'test-url-asked-again',
      path: 'libs/agno/tests/unit/tools/test_mcp_pause.py',
      symbol: 'test_a_link_asked_again_after_continue_is_open',
      lines: [1303, 1323],
      role: '对照“服务端再次要求打开链接”：第一次 confirm 后服务端返回新提示，`confirmed` 重置为 `None`，需第二次 confirm 才完成。',
    },
    {
      id: 'team-resume-paused-tool',
      commitSha: '50e323f548f98db0ce4f1ffbc5cc7f40df619baa',
      path: 'libs/agno/agno/agent/_tools.py',
      symbol: 'aresume_paused_tool',
      lines: [1129, 1207],
      role: '演进（50e323f5）：统一承载 Agent 与 `team_mode=True` 的中途暂停恢复，区分同题重问保留原 ID 与新题追加记录。',
    },
    {
      id: 'refuse-sync-mid-call',
      commitSha: '50e323f548f98db0ce4f1ffbc5cc7f40df619baa',
      path: 'libs/agno/agno/agent/_tools.py',
      symbol: '_refuse_mid_call_pause',
      lines: [1209, 1214],
      role: '演进（50e323f5）：同步 `continue_run` 在执行任何工具前即拦截带 `resume_state` 的中途暂停调用，强制要求走 `acontinue_run`。',
    },
    {
      id: 'test-team-url-resume',
      commitSha: '50e323f548f98db0ce4f1ffbc5cc7f40df619baa',
      path: 'libs/agno/tests/unit/tools/test_mcp_pause.py',
      symbol: 'test_a_team_pauses_on_a_link_and_the_reply_reaches_the_server',
      lines: [1512, 1559],
      role: '演进（50e323f5）：参数化验证 Team 自身工具与成员工具的 URL 暂停、同步 `team.continue_run` 拒绝，以及 Workflow 步骤内不暂停边界。',
    },
    {
      id: 'test-team-handler-run-id',
      commitSha: '50e323f548f98db0ce4f1ffbc5cc7f40df619baa',
      path: 'libs/agno/tests/unit/tools/test_mcp_pause.py',
      symbol: 'test_a_handler_answers_a_teams_link_with_the_run_that_asked',
      lines: [1746, 1790],
      role: '演进（50e323f5）：验证当 `where="team"` vs `where="member"` 时，elicitation 回调收到的 `run_context.run_id` 严格指向真正发起调用的那个运行。',
    },
  ],
  diagramTitle: 'Agno MCP URL Elicitation 的三路分支：未答重问 vs 明确拒绝/接受 vs 服务端再问',
  diagramCaption: '暂停、用户应答与服务端确认是三件独立的事：客户端一次 confirm 只消费当前轮次的 pause_id。',
  diagramSvg: `<svg viewBox="0 0 820 258" width="820" height="258" role="img" aria-label="Agno MCP URL 询问恢复状态机">
  <rect x="1" y="1" width="818" height="256" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="186" height="162" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="111" y="52" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">工具中途暂停</text>
  <text x="111" y="80" font-size="11.5" text-anchor="middle" fill="var(--text)">_url_pause()</text>
  <text x="111" y="106" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">仅放行 http / https</text>
  <text x="111" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">保存 pause_id 与</text>
  <text x="111" y="152" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">request_state</text>

  <path d="M208 58h30m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M208 106h30m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M208 154h30m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="242" y="24" width="560" height="48" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="258" y="45" font-size="12" font-weight="700" fill="var(--accent)">分支 1：继续但未作答（action 非 accept / decline）</text>
  <text x="258" y="63" font-size="11.5" fill="var(--text-secondary)">_resume_url_call 本地重抛原 pause_id，不调用 MCP 服务端，原 requirement 保持打开</text>

  <rect x="242" y="82" width="560" height="48" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="258" y="103" font-size="12" font-weight="700" fill="var(--accent)">分支 2：明确 accept 或 decline → 服务端结束</text>
  <text x="258" y="121" font-size="11.5" fill="var(--text-secondary)">发送 ElicitResult(action) 与 request_state；服务端返回最终工具结果，运行 completed</text>

  <rect x="242" y="140" width="560" height="48" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="258" y="161" font-size="12" font-weight="700" fill="var(--accent)">分支 3：明确 accept → 服务端返回新一轮链接</text>
  <text x="258" y="179" font-size="11.5" fill="var(--text-secondary)">旧确认不透传；生成新 pause_id 且未确认（None），继续 paused 等待下一次人工确认</text>

  <rect x="18" y="204" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="227" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">基线 2158392b 仅允许独立 Agent 中途暂停；Team / Workflow 入口在 can_pause() 中直接返回 False。</text>
</svg>`,
  sections: [
    {
      heading: '为什么“用户点了继续”不等于“工具已确认执行”',
      body: [
        '在 MCP 的 URL Elicitation（外链询问）流程里，工具执行到一半需要用户去浏览器完成登录或授权，此时 Agent 运行必须挂起并把链接返回给前端。Agno 在 `libs/agno/agno/tools/mcp/pause.py` 中通过 `_url_pause()` 把这次暂停封装成可持久化的 `resume_state`：除了原始工具名、参数和服务端返回的 `request_state`，还附带一个唯一 `pause_id`，并在入库前硬性校验所有链接的 scheme 必须是 `http` 或 `https`，防止恶意服务端诱导打开本地文件或桌面协议。',
        '当客户端调用 `acontinue_run()` 恢复运行时，很多人会直觉以为“只要调用了 continue 就应该把工具跑完”。但 `_resume_url_call()` 明确把“恢复调度”和“用户表态”拆开：只有 `action` 明确为 `"accept"` 或 `"decline"` 时才会构造 `ElicitResult` 发给 MCP 服务端；如果客户端把未确认的原 `RunRequirement` 直接原样传回，`_resume_url_call()` 会原地重抛一个带**相同 `pause_id`** 的 `ToolInputRequired`。`test_a_continue_without_a_reply_keeps_the_link_open` 验证了此时运行仍处于 `RunStatus.paused`，且 `active_requirements` 里仍是同一条 `id` 的需求，不会向服务端发无效请求。',
      ],
      evidence: ['url-pause-builder', 'resume-url-call', 'test-url-continue-empty'],
    },
    {
      heading: '服务端再次要求打开链接：每轮确认严格绑定单个 pause_id',
      body: [
        '更隐蔽的场景发生在用户点了“继续/确认”，但外部登录其实还没完成——或者服务端需要连续打开两个授权页。`test_a_link_asked_again_after_continue_is_open` 用 `sign_in_twice` 模拟了这一过程：第一次 `acontinue_run` 传入 `continue`（映射为 `accept`）后，MCP 服务端并未放行，而是返回了第二条链接提示 `"Not finished yet"`。',
        '此时 Agno 不会把第一次的 `confirmed=True` 沿用到新一轮，而是再次暂停并产出一条全新的 `active_requirements`，其中 `again.needs_url_action` 为真且 `again.tool_execution.confirmed is None`。只有用户再次显式确认，第二次 `acontinue_run` 才会把新的 `accept` 交给服务端并拿到 `"login accept"` 完成运行。',
      ],
      evidence: ['resume-url-call', 'test-url-asked-again'],
    },
    {
      heading: '基线版本的适用边界：为什么 Team 与同步调用不能照搬',
      body: [
        '在基线提交 `2158392b` 中，`can_pause()` 明确限定中途暂停只对独立 Agent 生效：只要 `team is not None`、Agent 带有 `team_id`，或者 `run_context.workflow_id` 非空，就返回 `False`，不会挂起等待外链交互。同时，MCP 客户端本身依赖异步传输，同步 `continue_run` 也无法安全恢复中途暂停的工具。',
        '此外，`input_required()` 不支持同一步骤混用链接询问和表单询问，遇到混合请求会直接返回拒绝原因字符串而不是半截暂停。',
      ],
      evidence: ['can-pause-guard'],
    },
    {
      heading: '演进（50e323f5）：同一套 MCP 询问进入 Team 时，谁恢复哪个被暂停的运行？',
      body: [
        '在后续提交 `50e323f5` 中，Agno 将中途暂停能力从独立 Agent 扩展到了 `Team` 与成员 Agent（含嵌套子 Team），由 `libs/agno/agno/agent/_tools.py` 中的 `aresume_paused_tool(..., team_mode=...)` 统一恢复：当 Team 恢复自己的工具时传入 `team_mode=True`，当成员工具暂停时则由外层 `team.acontinue_run()` 路由到真正暂停的那条成员运行。如果服务端因未答或无效输入重问同一题（`tool.resume_state == asked`），框架保留原 `RunRequirement.id` 不新增历史；若服务端提出新问题，则把已答旧记录标为 `answered=True` 并追加新需求。',
        '`test_a_team_pauses_on_a_link_and_the_reply_reaches_the_server` 与 `test_a_handler_answers_a_teams_link_with_the_run_that_asked` 分别用 `where="team"` 和 `where="member"` 两组输入验证了归属边界：无论是 Team 还是成员发起 `connect_accounts`，回答都会准确送回发起调用的那个 `run_id`（Team 自身的 `run.run_id` 或 `run.member_responses[0].run_id`）。但边界依然明确：同步 `team.continue_run()` 在任何工具执行前就会被 `_refuse_mid_call_pause()` 拒绝，且 `Workflow` 步骤里的 Team 依然不允许中途暂停（与 AgentOS 的持久任务机制分属两套协议，不混为一谈）。',
      ],
      evidence: ['team-resume-paused-tool', 'refuse-sync-mid-call', 'test-team-url-resume', 'test-team-handler-run-id'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装 `agno` 与测试用 MCP Server 依赖运行 pytest，基线 `2158392b` 与演进 `50e323f5` 均基于固定提交源码与单测静态核对，不代表对真实第三方 OAuth 页面或 AgentOS 跨进程持久任务的端到端实测。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `2158392b` 的 `pause.py` 与 `test_mcp_pause.py`：包含未作答继续（`test_a_continue_without_a_reply_keeps_the_link_open`）与二次链接询问（`test_a_link_asked_again_after_continue_is_open`）。',
    assertion:
      '非 `http`/`https` 链接被拒绝；无明确 `accept`/`decline` 时本地重抛同 `pause_id` 暂停不触发服务端重试；服务端再次要求打开链接时 `confirmed` 重置为 `None`，需再次确认方能完成。',
    result:
      '本轮未在本地安装 `agno` 测试环境运行 pytest；结论基于基线 `2158392b` 与演进 `50e323f5` 的源码及单元测试静态核对，并通过 `npm run check:sources` 在线核验全部 9 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 pytest，未覆盖真实远程 MCP OAuth 服务超时或跨进程持久化重放。',
    command:
      '在 agno 仓库安装测试依赖后运行：pytest -q libs/agno/tests/unit/tools/test_mcp_pause.py -k "link"',
  },
  invariants: [
    'URL Elicitation 仅允许 `http` 与 `https` scheme，拒绝其他可能触发本机应用的协议。',
    '缺少明确 `accept`/`decline` 的恢复请求不得发往 MCP 服务端，必须在本地以原 `pause_id` 保持暂停。',
    '单次用户确认只绑定当前轮次，服务端发起新一轮链接询问时 `confirmed` 必须回到未确认状态。',
  ],
  codeExcerpts: [
    {
      title: 'URL 暂停恢复的显式表态门槛',
      lang: 'python',
      code: `def resume_url_call(state, action):
    if action not in ("accept", "decline"):
        # 未作答：不发往服务端，原 pause_id 继续等待
        raise ToolInputRequired(resume_state=dict(state), pause_id=state["pause_id"])
    responses = {req_id: ElicitResult(action=action) for req_id in state["urls"]}
    return state["arguments"], responses, state.get("request_state")`,
      caption: '本站伪代码，提炼 `_resume_url_call()` 如何隔离“继续运行”与“用户明确接受/拒绝”。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.15',
      ref: '2158392',
      url: 'https://github.com/agno-agi/agno/commit/2158392b93261f4cd8e2b7e037ea0733c067bd52',
      change: '在 `pause.py` 中落地 MCP URL Elicitation 暂停与恢复协议，区分未答重问、明确确认/拒绝与服务端二次询问。',
    },
    {
      date: '2026.12.17',
      ref: '50e323f',
      url: 'https://github.com/agno-agi/agno/commit/50e323f548f98db0ce4f1ffbc5cc7f40df619baa',
      change: '扩展中途暂停与恢复到 Team 及其成员（`aresume_paused_tool`），确保回复严格路由到发起询问的 run，并保留同步 `continue_run` 与 Workflow 步骤的拒绝边界。',
    },
  ],
  engineeringChecklist: [
    '把“前端点击继续”和“用户明确接受/拒绝外链授权”设计成两个独立字段，未表态时直接在本地拦截重问。',
    '为每一轮外链/表单询问分配独立 `pause_id`，避免把上一轮的 `confirmed=True` 误带入下一轮服务端追问。',
    '在向用户渲染外部工具返回的 URL 前，强制白名单校验 `http`/`https` scheme。',
  ],
  relatedLessonIds: ['tools-and-mcp', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
