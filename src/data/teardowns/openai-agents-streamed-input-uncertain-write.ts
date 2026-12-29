import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openai-agents-streamed-input-uncertain-write',
  repo: 'openai/openai-agents-python',
  repoUrl: 'https://github.com/openai/openai-agents-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'b939078e317553e9a316ce3c1151a53efb17eadb',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'OpenAI Agents SDK 流式输入写入没有确定回执，还能直接恢复吗？',
  subtitle: '区分流式初始写入未确认与服务端已接纳的工具批次缺少输出',
  difficulty: '专家',
  readMinutes: 6,
  oneLiner:
    '流式运行两处看起来都只是报错：启动时保存初始消息未返回回执，或者服务端管理的会话链已接纳一批工具调用，客户端在提交全部结果前取消。这两处需要分别判断已知进度和继续所需的记录。',
  keyFindings: [
    '本地会话的流式初始输入未收到追加回执时，RunState 禁止恢复。',
    '在提交前和提交后注入同类错误，存储可能分别为空或已有 hello，但恢复均被拒。',
    '立即取消服务端管理的工具批次时，即便一个工具已返回，也可能没有足够完整的检查点来继续，强行重放会重复已发生的效果。',
  ],
  sourceFiles: [
    {
      id: 'oa-streamed-input-uncertain',
      path: 'src/agents/run_internal/run_loop.py',
      symbol: '_terminal_unrecoverable',
      lines: [975, 1013],
      role: '正常回执到达前阻断恢复',
    },
    {
      id: 'test-oa-streamed-input-uncertain',
      path: 'tests/test_run_impl_resume_paths.py',
      symbol: 'test_cancel_during_initial_streamed_session_append_blocks_resume',
      lines: [955, 1000],
      role: '对照提交前后失败和追加中途取消的恢复阻断。',
    },
    {
      id: 'uncommitted-tool-batch',
      commitSha: '28adceafc3f9c15b35b9bc66da69467b89221c22',
      path: 'src/agents/run_internal/run_loop.py',
      symbol: '_terminal_unrecoverable',
      lines: [3755, 3838],
      role: '服务端历史跟踪与立即取消条件决定当前步是否失效',
    },
    {
      id: 'incomplete-batch-test',
      commitSha: '28adceafc3f9c15b35b9bc66da69467b89221c22',
      path: 'tests/test_cancel_streaming.py',
      symbol: 'test_cancel_during_server_tool_batch',
      lines: [33, 119],
      role: '比较两种历史链、是否有先前轮次及立即取消和当前轮次后取消',
    },
  ],
  sections: [
    {
      heading: '同一个异常，数据库里可能有几条消息？',
      body: [
        '上游让会话保存 `hello` 时在两个位置抛错。写之前失败，存储为空；写之后失败，存储里已经有一条用户消息。两次调用都抛出相同类型的异常。',
        '恢复流程会跳过初始输入，因此直接继续可能漏掉消息，重新追加又可能写两遍。`_persist_stream_input_if_needed` 在等待保存前把状态标为不可恢复，只有保存正常返回后才清除标记并记录已写入。这条路径用于本地 Session，启用服务端会话追踪时会直接跳过。',
        '写入异常的测试把原状态交给非流式恢复、把序列化后重读的状态交给流式恢复。两次均拒绝继续，模型调用为零，存储状态保持原样。追加期间取消的用例单独核对非流式恢复阻断和空存储。',
      ],
      evidence: ['oa-streamed-input-uncertain', 'test-oa-streamed-input-uncertain'],
    },
    {
      heading: 'record 已返回，lookup 还没完成',
      body: [
        '在后续固定版 28adcea，测试把两支工具安排到同一批次。record 已把操作写入测试列表并返回 saved，lookup 挂在闸门上。这时立即取消流。SDK 的服务端追踪器已登记输入和模型响应，当前步还缺工具批继续所需的本地记录。发生立即取消时，只有服务端追踪器存在、检测到函数调用、响应未被该回调标记为已接纳且 RunState 存在，才清掉当前步骤并置为不可恢复终态。',
        '测试分别给显式 conversation ID 或自动上一响应 ID，立即取消还对照首轮和已有先前响应。序列化重读后追加输入被拒。以原状态做非流式恢复、以重读状态做流式恢复也均被拒。首轮取消和后续轮取消的模型调用数分别为 1 和 2。若选择 after_turn，让 lookup 在当前轮收尾，恢复后可追加问题，第一次继续请求带有 a、b 两个输出。',
        '两种取消都能在测试记录中找到一次 record 和一次 lookup 启动。排查时把函数已经开始、外部动作已提交、检查点可以交付工具结果分开核对。',
      ],
      evidence: ['uncommitted-tool-batch', 'incomplete-batch-test'],
    },
  ],
  verification: {
    input: 'b939078e 对初始流式输入在提交前后注入失败或取消；28adcea 在一个工具返回而另一工具等待时比较立即取消和 after_turn。',
    assertion: '不确定初始写入拒绝恢复；服务端历史已经含工具调用而本地缺继续材料时也拒绝；after_turn 可继续并发送 a、b 两个工具输出。',
    result: '静态核对固定版本源码与回归测试，未本地执行上游测试。',
    limit: '假存储与假模型不能确认实际远端写入结果或工具的外部提交状态。',
  },
  invariants: [
    '因为恢复路径会跳过初始输入，流式初始输入持久化未拿到确定回执时必须 Fail-Closed 阻断恢复。',
    '不确定写必须作为独立状态处理，既不能假定已成功也不能假定未落盘。',
    '受服务端管理的模型响应已被追踪，与本地检查点拥有足够工具结果是两个完成条件。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'b939078',
      url: 'https://github.com/openai/openai-agents-python/commit/b939078e317553e9a316ce3c1151a53efb17eadb',
      change: '【T-218 首次建立】拆解 OpenAI Agents SDK 流式初始输入不确定写入时的恢复阻断机制（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 b939078e',
      url: 'https://github.com/openai/openai-agents-python/commit/b939078e317553e9a316ce3c1151a53efb17eadb',
      change: '补入写入前失败和提交后失败两组数据库内容不同的用例。',
    },
    {
      date: '2026.12.29',
      ref: '28adcea',
      url: 'https://github.com/openai/openai-agents-python/commit/28adceafc3f9c15b35b9bc66da69467b89221c22',
      change: '【T-526】补入运行中工具批次的取消和恢复分支，对照立即取消与 after_turn。',
    },
  ],
  engineeringChecklist: [
    '对“恢复时会跳过的前置写入”，用三态（已确认 / 明确未写 / 结果未明）建模，遇到结果未明直接拒绝自动恢复。',
    '为写入中途发生 `CancelledError` 编写专门的恢复阻断测试。',
    '给并行工具分别加已开始、已产生副作用与输出已提交的观测点，比较取消后的模型请求与业务记录。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'memory-and-long-running'],
  relatedArticleIds: ['openai-codex-platform'],
  diagramTitle: '同一个保存异常，存储里可能有两种结果',
  diagramCaption: '两种状态恢复时都不应向模型发出新请求。',
  diagramSvg: `<svg viewBox="0 0 820 160" width="820" height="160" role="img" aria-label="同一个保存异常，存储里可能有两种结果">
<rect x="1" y="1" width="818" height="158" rx="12" fill="var(--bg-elevated)" stroke="var(--border)" />
<text x="26" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">故障位置</text>
<text x="299" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">会话存储</text>
<text x="551" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">恢复尝试</text>
<path d="M16 48H804" stroke="var(--border)" />
<text x="26" y="79" font-size="15" font-weight="500" fill="var(--text)">写入之前</text>
<text x="299" y="79" font-size="15" font-weight="500" fill="var(--text)">空列表</text>
<text x="551" y="79" font-size="15" font-weight="650" fill="var(--accent)">拒绝，模型调用 0 次</text>
<path d="M16 96H804" stroke="var(--border)" />
<text x="26" y="127" font-size="15" font-weight="500" fill="var(--text)">写入之后、返回之前</text>
<text x="299" y="127" font-size="15" font-weight="500" fill="var(--text)">已有 hello</text>
<text x="551" y="127" font-size="15" font-weight="650" fill="var(--accent)">拒绝，模型调用 0 次</text>
</svg>`,
};

export default teardown;
