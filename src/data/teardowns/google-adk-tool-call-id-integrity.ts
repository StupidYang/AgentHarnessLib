import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'google-adk-tool-call-id-integrity',
  repo: 'google/adk-python',
  repoUrl: 'https://github.com/google/adk-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'b1f08e605159853dd7604370c3da81b95237bee3',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'Google ADK 同一模型响应给两次工具调用同一个 ID，结果怎么归位？',
  subtitle: '区分响应入口补号与恢复时的身份冲突',
  domain: '工具调用',
  mechanisms: ['调用配对', '参数校验', '协议适配'],
  scenarios: ['工具参数或结果异常', '工具回执丢失'],
  difficulty: '进阶',
  readMinutes: 2,
  oneLiner: '同一响应出现两个相同的工具调用 ID 时还有机会重新分配。已有两个等待节点共用回复标识时，随意补号却可能把回复送错。',
  keyFindings: [
    '`populate_client_function_call_id()`（`flows/llm_flows/tools/_functions.py` L67-80）在同一响应事件内维护 `seen_ids: set[str]`：凡是缺少 `id` 或 `function_call.id in seen_ids` 的重复调用都会被重新生成唯一客户端调用 ID，防止同响应内两次调用撞键。',
    '完整性插件单测 `test_duplicate_call_id_in_one_event_is_rejected` 与 `test_e2e_duplicated_trailing_call_does_not_run`（`test_tool_call_integrity_plugin.py` L449, L1430）验证了重复 ID 在同一事件里被拦截拒绝，且重复尾调用不会误执行。',
    '在工作流恢复侧，`_rehydration_utils.py` 复用 `collect_function_call_ids`，而 `test_scan_interrupt_id_shared_by_two_waiting_nodes_raises`（`test_rehydration_utils.py` L583）验证若两个等待节点共享同一中断 ID 则直接抛错拒绝（本篇聚焦工具调用 ID 完整性，区别于 T-63 的持久会话事件 ID 索引）。',
    '`709e67c6` 的 Claude 请求适配器以同一个本地映射统一补号，并从待配对列表撤回已应答的调用。',
  ],
  sourceFiles: [
    {
      id: 'adk-populate-unique-call-id',
      path: 'src/google/adk/flows/llm_flows/tools/_functions.py',
      symbol: 'populate_client_function_call_id',
      lines: [67, 82],
      role: '遍历同一模型响应中的所有 `function_call`，借助 `seen_ids` 为空 ID 或重复 ID 重新分配唯一客户端调用 ID。',
    },
    {
      id: 'test-adk-tool-call-integrity',
      path: 'tests/unittests/plugins/test_tool_call_integrity_plugin.py',
      symbol: 'test_duplicate_call_id_in_one_event_is_rejected',
      lines: [449, 475],
      role: '验证同一事件注入重复工具调用 ID 被插件拒绝，并与正常唯一 ID 路径对照。',
    },
    {
      id: 'adk-rehydration-call-ids',
      path: 'src/google/adk/workflow/utils/_rehydration_utils.py',
      symbol: 'collect_function_call_ids',
      lines: [30, 50],
      role: '在工作流恢复扫描中引入工具调用与中断 ID 收集，保障中断与回复映射的一致性。',
    },
    {
      id: 'test-adk-rehydration-shared-id',
      path: 'tests/unittests/workflow/utils/test_rehydration_utils.py',
      symbol: 'test_scan_interrupt_id_shared_by_two_waiting_nodes_raises',
      lines: [583, 605],
      role: '验证当两个等待节点共享同一中断 ID 时恢复扫描直接报错，不把回复错投给错误节点。',
    },
    {
      id: 'anthropic-id',
      path: 'src/google/adk/models/anthropic_llm.py',
      symbol: 'sanitize',
      lines: [650, 734],
      role: '请求适配器中的补号和待配对顺序',
      commitSha: '709e67c66860e98aa13ed5aa5eca68f153ee9bae',
    },
    {
      id: 'anthropic-pairs',
      path: 'tests/unittests/models/test_anthropic_llm.py',
      symbol: 'test_tool_use_id_sanitizer_does_not_reclaim_an_answered_call',
      lines: [4745, 4821],
      role: '同名多调用、游离结果和重复占位对照',
      commitSha: '709e67c66860e98aa13ed5aa5eca68f153ee9bae',
    },
  ],
  diagramTitle: 'Google ADK 工具调用 ID 完整性：入口去重 + 插件校验 + 恢复冲突拒绝',
  diagramCaption: '把工具调用 ID 唯一性守在入口与恢复两端，避免同响应撞键导致结果覆盖或中断恢复串节点。',
  diagramSvg: `<svg viewBox="0 0 820 236" width="820" height="236" role="img" aria-label="Google ADK 重复工具调用 ID 处理与恢复校验">
  <rect x="1" y="1" width="818" height="234" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="224" height="140" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="130" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">1. 同响应含重复 call_id</text>
  <text x="130" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">[call(id="c1"), call(id="c1")]</text>
  <text x="130" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">直接按 id 建表会互相覆盖</text>

  <path d="M246 94h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="278" y="24" width="252" height="140" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="404" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">2. 入口去重 &amp; 插件守门</text>
  <text x="404" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">seen_ids 检测重复/空 ID</text>
  <text x="404" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">重签唯一 client call_id</text>
  <text x="404" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">完整性插件拒绝重复尾调用</text>

  <path d="M534 94h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="566" y="24" width="236" height="140" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="684" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">3. 工作流恢复扫描</text>
  <text x="684" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">_rehydration_utils 核对</text>
  <text x="684" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">两等待节点共享同 ID → 报错</text>
  <text x="684" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">唯一 ID 精准归位回复</text>

  <rect x="18" y="180" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="203" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">注意区分：本文解决的是模型工具调用 ID 冲突，与会话持久事件 ID 索引（T-63）分属两层。</text>
</svg>`,
  sections: [
    {
      heading: '两个工具调用都叫 x，哪个结果该恢复？',
      body: [
        '假设同一条模型输出包含两个调用，ID 都为 x。按 ID 建表时，第二次写入会覆盖第一次。`populate_client_function_call_id` 每次处理一个事件时新建集合，第一次遇到 x 就保留，重复或缺失的 ID 则重新分配。',
        '这个集合在函数返回后不会继续跟踪其他事件。到了插件和恢复路径，如果两个等待节点已经持有同一个中断标识，重新编造标识也无法知道用户原本回答的是谁。这里需要拒绝歧义，保留调用与回复的对应关系。',
      ],
      evidence: [
        'adk-populate-unique-call-id',
        'test-adk-tool-call-integrity',
        'adk-rehydration-call-ids',
        'test-adk-rehydration-shared-id',
      ],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content: '本轮未在本地安装 `google-adk` 依赖运行 pytest；结论基于固定提交 `b1f08e60` 源码与单测静态核对。',
      },
    },
    {
      heading: '转给 Claude 时给旧历史补合法 ID',
      body: [
        '`709e67c6` 处理的是把已有历史转换为 Claude 消息的应用边界。模型协议要求限定字符集合，适配器给缺失或格式非法的调用发 `toolu_fallback_*`，在同一个转换上下文里保持调用与结果相配。原本带非法 ID 的结果可以沿映射命中并撤下旧等待项。',
        '若回复丢失 ID，适配器优先已知同名的队列，并在有候选时优先原本无 ID 的等待项，为尚可用原非法 ID 对上的回复留位置。游离的未知 ID 结果有自己独立生成的标识，测试要求它不能成为后续回复的候选。该后备策略只属于消息适配层，原文工作流所有权歧义仍按其恢复路径判错。',
      ],
      evidence: ['anthropic-id', 'anthropic-pairs'],
    },
  ],
  verification: {
    input:
      '固定提交 `b1f08e60` 的 `_functions.py`、`_rehydration_utils.py` 及对应单测：同响应注入重复 `call_id`、正常唯一 ID 以及双等待节点共享中断 ID。 另核对 `709e67c6` 的同名非法 ID 调用、缺 ID 回复及游离回复。',
    assertion:
      '同事件内重复或空 ID 经 `seen_ids` 重签唯一 ID 或被完整性插件拒绝；恢复扫描遇两节点共享中断 ID 直接抛错。 按后备规则配对，每条候选只消费一次，游离回复不能占一个调用。',
    result:
      '本轮未在本地安装 `google-adk` 依赖运行 pytest；结论基于固定提交 `b1f08e605159853dd7604370c3da81b95237bee3` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 4 条引用路径、行号与符号文本。 静态核对 Claude 适配器和补号配对夹具，未运行 pytest。',
    limit:
      '未运行本地 pytest，未覆盖跨多轮历史由外部系统手动篡改注入的重复 ID 组合。 未连接 Claude API 或实际重放跨厂商会话。',
    command: "# b1f08e60 · 在上游仓库根目录运行\npytest -q tests/unittests/plugins/test_tool_call_integrity_plugin.py tests/unittests/workflow/utils/test_rehydration_utils.py",
  },
  invariants: [
    '同一模型响应中的所有 `function_call` 在进入执行和恢复映射前必须具备互不相同的 `id`。',
    '工作流恢复扫描若检测到两个等待节点共享同一中断 ID，必须显式报错拒绝，不得随机挑选一个节点投递。',
  ],
  codeExcerpts: [
    {
      title: '同响应内基于 seen_ids 消除重复 function_call.id',
      lang: 'python',
      code: `seen_ids: set[str] = set()
for fc in model_response_event.get_function_calls():
    if not fc.id or fc.id in seen_ids:
        fc.id = _new_client_function_call_id()
    seen_ids.add(fc.id)`,
      caption: '摘自 `src/google/adk/flows/llm_flows/tools/_functions.py` L67-76 核心逻辑。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: 'b1f08e6',
      url: 'https://github.com/google/adk-python/commit/b1f08e605159853dd7604370c3da81b95237bee3',
      change: '在 `_functions.py`、工具调用完整性插件与 `_rehydration_utils.py` 中统一守住工具调用与中断 ID 的唯一性边界。',
    },
    {
      date: '2026.12.24',
      ref: '审校 b1f08e60',
      url: 'https://github.com/google/adk-python/commit/b1f08e605159853dd7604370c3da81b95237bee3',
      change: '入口补 ID 的集合只覆盖单个响应事件，补充同事件与恢复时的不同处理。',
    },
    {
      date: '2026.12.31',
      ref: '709e67c6',
      url: 'https://github.com/google/adk-python/commit/709e67c66860e98aa13ed5aa5eca68f153ee9bae',
      change: '`709e67c6` 的 Claude 请求适配器以同一个本地映射统一补号，并从待配对列表撤回已应答的调用。',
    },
  ],
  engineeringChecklist: [
    '解析模型返回的并发 `tool_calls` 时，永远不要假设上游保证 `id` 全局甚至同响应唯一——入口即检查 `seen_ids`。',
    '工作流中断恢复扫描遇到冲突的中断 ID 时直接 fail-fast 报错，不要静默覆盖或盲投。',
    '用两个同名等待调用和一个滞后 tool result 检查补号，最后对照每个消息块的调用及结果 ID。',
  ],
  relatedLessonIds: ['tools-and-mcp', 'agent-loop-protocol'],
  relatedArticleIds: ['google-adk-context-architecture'],
};

export default teardown;
