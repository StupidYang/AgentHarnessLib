import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openai-agents-a2a-unknown-outcome',
  repo: 'openai/openai-agents-python',
  repoUrl: 'https://github.com/openai/openai-agents-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '80deee41e4bd6c40b640707853f8197756b584bb',
  analyzedDate: '2026.12',
  sortOrder: 20261216,
  title: 'OpenAI Agents A2A 远端任务提交结果不明，客户端该重发还是先对账？',
  subtitle: '拆解 `extensions/a2a/client.py`：`outcome_unknown` 错误契约、只读 `get_task` 对账与带上下文校验的 `cancel_task`。',
  domain: 'MCP与外部协议',
  mechanisms: ['协议适配', '结果校验', '敏感信息处理'],
  scenarios: ['子任务协作异常', '工具回执丢失'],
  difficulty: '进阶',
  readMinutes: 7,
  oneLiner:
    '向远端 A2A 代理发起 `SendMessage` 时，读响应超时、连接断开或返回畸形 JSON-RPC 并不代表远端没收到请求——写操作可能已经生效。OpenAI Agents Python 的 `A2AClient` 把这类故障显式标为 `A2AError(outcome_unknown=True)`，并将“继续任务”“只读对账”“远端取消”拆成独立操作，禁止客户端把未知结果当成“未提交”盲目重发。',
  keyFindings: [
    '`A2AError`（`client.py` L48-55）携带结构化 `reason`（`transport`/`timeout`/`remote`/`protocol`/`request`）与 `outcome_unknown: bool`；网络读断开、读超时、RPC 错误、响应 ID 不匹配或超限响应都会置 `outcome_unknown=True` 并清除 `__context__`/`__cause__`，防止内部敏感载荷泄露进异常链。',
    '客户端将写操作与对账解耦：`send_message()` / `continue_task()` 负责推进任务，`get_task()` / `refresh_task()` 只读查询远端任务状态（`mutating=False`），`continue_task()` 发送前还会先 `read()` 校验任务确实处于 `TASK_STATE_INPUT_REQUIRED`。',
    '`cancel_task()` 在传入 `context_id` 时会先对账确认该 `task_id` 属于同一对话上下文再发 `CancelTask`，防止取消误伤无关会话；本地协程取消也不会自动等同于已取消远端工作。',
  ],
  sourceFiles: [
    {
      id: 'a2a-error-model',
      path: 'src/agents/extensions/a2a/client.py',
      symbol: 'A2AError',
      lines: [48, 70],
      role: '定义带 `reason` 与 `outcome_unknown` 语义的异常类及严格 HTTPS/回环 origin 校验。',
    },
    {
      id: 'a2a-client-ops',
      path: 'src/agents/extensions/a2a/client.py',
      symbol: 'continue_task',
      lines: [355, 406],
      role: '将 `send_message`、`continue_task`、`get_task`/`refresh_task` 与 `cancel_task` 分离为职责清晰的操作入口。',
    },
    {
      id: 'test-a2a-unknown-outcome',
      path: 'tests/extensions/a2a/test_client.py',
      symbol: 'test_unknown_outcome',
      lines: [130, 171],
      role: '参数化覆盖读断开、超时、RPC 错误、错 ID、错上下文与超大响应，断言 `outcome_unknown=True`、脱敏且不自动重发。',
    },
    {
      id: 'a2a-inplace-json-container',
      commitSha: '546bd5bdd838a10834889ca917113590640efc72',
      path: 'src/agents/extensions/a2a/client.py',
      symbol: '_parse_json_container',
      lines: [285, 315],
      role: '演进（546bd5bd）：原地填充 Protobuf `Struct`/`Value` 容器，避免解析深层嵌套 A2A 回复时每一层重复复制子树，同时防止对端 key 进入后代诊断路径。',
    },
    {
      id: 'test-a2a-nested-no-copy',
      commitSha: '546bd5bdd838a10834889ca917113590640efc72',
      path: 'tests/extensions/a2a/test_client.py',
      symbol: 'test_nested_peer_data_preserves_long_keys_without_copying_each_level',
      lines: [60, 136],
      role: '演进（546bd5bd）：验证深层嵌套结构保留长 key 且不逐层复制，同时验证冲突的 `Part` 内容被拒绝并标为 `protocol` + `outcome_unknown=True`。',
    },
  ],
  diagramTitle: 'OpenAI Agents A2A 客户端：写失败标 outcome_unknown，对账与取消分流',
  diagramCaption: '网络/协议故障发生于写请求发出后，远端状态处于未知区；必须拿 task_id 先只读对账，而不是盲目重试。',
  diagramSvg: `<svg viewBox="0 0 820 246" width="820" height="246" role="img" aria-label="OpenAI Agents A2A 未知结果与只读对账流程">
  <rect x="1" y="1" width="818" height="244" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="184" height="148" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="110" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">SendMessage 写请求</text>
  <text x="110" y="84" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">ReadError / ReadTimeout</text>
  <text x="110" y="106" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">RPC error / wrong id</text>
  <text x="110" y="128" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">oversized / wrong context</text>

  <path d="M206 98h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="238" y="24" width="268" height="148" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="372" y="52" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">抛 A2AError(outcome_unknown=True)</text>
  <text x="372" y="82" font-size="11.5" text-anchor="middle" fill="var(--text)">绝不自动重发 SendMessage</text>
  <text x="372" y="106" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">清空 __cause__ / __context__ 脱敏</text>
  <text x="372" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">reason 区分 transport/timeout/protocol</text>
  <text x="372" y="152" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">保持 http_client 打开供后续对账</text>

  <path d="M510 66h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M510 138h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="542" y="24" width="260" height="68" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="558" y="46" font-size="12" font-weight="700" fill="var(--accent)">只读对账：get_task / refresh_task</text>
  <text x="558" y="66" font-size="11.5" fill="var(--text-secondary)">mutating=False，按 task_id 核对远端现状</text>
  <text x="558" y="83" font-size="11.5" fill="var(--text-secondary)">continue_task 前先校验 INPUT_REQUIRED</text>

  <rect x="542" y="106" width="260" height="68" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="558" y="128" font-size="12" font-weight="700" fill="var(--accent)">受控取消：cancel_task(task_id, context_id)</text>
  <text x="558" y="148" font-size="11.5" fill="var(--text-secondary)">传 context_id 时先只读校验归属</text>
  <text x="558" y="165" font-size="11.5" fill="var(--text-secondary)">需检查返回状态确认远端确实已取消</text>

  <rect x="18" y="188" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="211" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">未知结果不等于“没提交”，本地取消也不等于远端任务已停；未验证真实第三方 A2A 服务端互通。</text>
</svg>`,
  sections: [
    {
      heading: '为什么把 `outcome_unknown` 做成一等错误字段',
      body: [
        '在跨 Agent 的 A2A（Agent-to-Agent）RPC 协议中，`SendMessage` 是有副作用的写请求。一旦请求发出后遇到 `ReadError`、`ReadTimeout`、JSON-RPC 错误、响应 ID 错位或超过体积限制的响应，客户端根本无法证明远端有没有已经创建或推进了任务。',
        'OpenAI Agents Python 在 `A2AError` 中直接暴露了 `outcome_unknown: bool` 与 `reason` 两个字段。`test_unknown_outcome` 验证了上述六种故障路径：客户端只发出过一次 `SendMessage`（`calls == ["SendMessage"]`），绝不偷偷自动重试，同时剥离 `__cause__`/`__context__` 避免底层异常把 `"private payload"` 泄露给模型或日志，并保持底层 HTTP 客户端可用以便调用方发起对账。',
      ],
      evidence: ['a2a-error-model', 'test-a2a-unknown-outcome'],
    },
    {
      heading: '把继续任务、只读对账与远端取消拆成三条明确路径',
      body: [
        '`A2AClient` 把远端任务生命周期拆成了四组职责单一的方法：`send_message()` 发起新交互；`get_task()` / `refresh_task()` 走只读 `GetTask` 核对当前状态与上下文；`continue_task()` 用于回复等待输入的任务，并在发写请求前先核对远端状态；`cancel_task()` 在调用方提供 `context_id` 时先只读核对上下文归属，防止误取消其他对话的任务，且在文档中明确要求调用方检查返回状态以确认取消是否真正生效。',
      ],
      evidence: ['a2a-client-ops'],
    },
    {
      heading: '演进（546bd5bd）：解析嵌套 A2A 回复，为什么每一层不应该复制同一批内容？',
      body: [
        '在后续提交 `546bd5bd` 中，OpenAI Agents 修复了嵌套 JSON 结构转为 Protobuf `Struct`/`Value` 时的重复拷贝问题：如果解析器先递归构造子对象再把整棵子树复制进父容器，深层嵌套的 A2A 回复会产生二次方级别的内存与拷贝放大，甚至把对端的任意 key 暴露到后代报错路径里。',
        '`_parse_json_container()`（`client.py` L285-315）改为直接向目标 `Struct`/`Value` 容器原地填充字段；`test_nested_peer_data_preserves_long_keys_without_copying_each_level` 与 `test_structured_reply_rejects_conflicting_part_content` 分别验证了：深层嵌套对端数据完整保留长 key 且不逐层复制，同时当一条 `Part` 同时携带冲突内容字段时，解析器直接拒收并抛出脱敏的 `A2AError(reason="protocol", outcome_unknown=True)`（未在生产流量下实测内存峰值）。',
      ],
      evidence: ['a2a-inplace-json-container', 'test-a2a-nested-no-copy'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装 `openai-agents-python` 依赖运行 pytest，也未与第三方真实 A2A 服务端联调或实测生产内存峰值；基线 `80deee41` 与演进 `546bd5bd` 均基于各自固定提交源码与单测静态核对。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `80deee41` 的 `client.py` 与 `test_client.py`：用 `httpx.MockTransport` 模拟 `lost`、`timeout`、`rpc`、`wrong_id`、`large`、`wrong_context` 六类故障。',
    assertion:
      '六类写故障均抛 `A2AError(outcome_unknown=True)`，不自动重发 `SendMessage`，清除异常链防泄密，且不关闭外部 `http_client`。',
    result:
      '本轮未在本地安装 `openai-agents-python` 依赖运行 pytest；结论基于基线 `80deee41` 与演进 `546bd5bd` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 5 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 pytest，未验证真实跨网第三方 A2A 服务端实现及幂等键约定。',
    command:
      '在 openai-agents-python 仓库安装测试依赖后运行：pytest -q tests/extensions/a2a/test_client.py -k "unknown_outcome"',
  },
  invariants: [
    '写操作在发出后遇到传输、超时、RPC 或协议校验失败时，必须标明 `outcome_unknown=True` 且禁止客户端自动盲目重发。',
    '异常向外抛出前清除底层 `__cause__`/`__context__`，避免将未脱敏响应体带入日志或模型上下文。',
  ],
  codeExcerpts: [
    {
      title: '显式区分未知结果与可安全重试错误',
      lang: 'python',
      code: `try:
    result = await client.send_message("stock", context_id="c")
except A2AError as err:
    if err.outcome_unknown:
        # 不要直接重发 send_message；若有已知 task_id 先调用 get_task 对账
        state = await client.get_task(known_task_id, context_id="c")`,
      caption: '本站伪代码，展示调用方基于 `A2AError.outcome_unknown` 选择先对账而非盲重发的处理模式。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.16',
      ref: '80deee4',
      url: 'https://github.com/openai/openai-agents-python/commit/80deee41e4bd6c40b640707853f8197756b584bb',
      change: '在可选 A2A 客户端中分离 `send_message`、`continue_task`、`get_task` 与 `cancel_task`，并以 `A2AError.outcome_unknown` 显式标注写操作未知结果。',
    },
    {
      date: '2026.12.17',
      ref: '546bd5b',
      url: 'https://github.com/openai/openai-agents-python/commit/546bd5bdd838a10834889ca917113590640efc72',
      change: '新增 `_parse_json_container()` 原地填充嵌套 Protobuf 容器，消除深层 A2A 回复逐层复制并保持冲突 `Part` 的严格拒绝边界。',
    },
  ],
  engineeringChecklist: [
    '跨 Agent RPC 客户端务必给异常增加 `outcome_unknown` 标志，把“请求根本没发出去”和“发出去后响应丢了”分开处理。',
    '严禁在底层传输层对 `SendMessage` 等非幂等写 RPC 自动重试；应把对账（`GetTask`）交给上层编排。',
    '发起远端取消前校验 `context_id` 归属，并依据返回的任务终态判断取消是否生效，不要把本地 `CancelledError` 当成远端已停。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'multi-agent-and-harness2'],
  relatedArticleIds: ['openai-unrolling-codex'],
};

export default teardown;
