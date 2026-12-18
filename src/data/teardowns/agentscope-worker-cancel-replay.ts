import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentscope-worker-cancel-replay',
  repo: 'agentscope-ai/agentscope',
  repoUrl: 'https://github.com/agentscope-ai/agentscope',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'd14c70fd99adb498bce7e7446a13c7eafce784fd',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'AgentScope 工具还没进 Toolkit 就取消，恢复时要不要补跑？',
  subtitle: '拆解 `agent/_agent.py` 的 `_interrupted_tool_events`：对照进 Toolkit 前取消与结果产生后取消，核对历史闭合与工具调用次数。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '模型已经发出 `tool_use` 块，但还没真正进入 `Toolkit` 执行时用户触发了取消。如果历史里留着一个悬空的 `tool_use` 没闭合，下一次请求会触发 API 格式错；如果恢复时盲目补跑该工具，又违背了用户取消意图。AgentScope 在中断收尾阶段为所有未闭环调用补上 `ToolResultState.INTERRUPTED` 占位事件，恢复时不再重放被取消的调用。',
  keyFindings: [
    '`agent/_agent.py`（L1040-1125）在捕获取消后，通过 `_interrupted_tool_events()` 为所有尚未产出结果的挂起工具调用生成 `state=ToolResultState.INTERRUPTED` 的中断结果事件并附 `<system-reminder>` 说明，以 `ReplyFinishedReason.INTERRUPTED` 闭合当前回复历史。',
    '`tests/agent_interrupt_test.py` 明确对照了两条路径：`test_cancel_before_toolkit_entry` / `test_worker_cancelled_before_toolkit_entry_not_replayed`（L590, L675）验证进入 Toolkit 前取消时，历史记录闭合且恢复后**不会补跑/重放**工具（工具调用次数保持 0）；而 `test_worker_cancelled_after_tool_result`（L681）则对照工具结果已产生后再取消时保留已有结果。',
    '该机制只保证本中断路径下的历史闭合与不盲目补跑，不承诺任意外部副作用恰好执行一次。',
  ],
  sourceFiles: [
    {
      id: 'agentscope-interrupted-tool-events',
      path: 'src/agentscope/agent/_agent.py',
      symbol: '_interrupted_tool_events',
      lines: [1040, 1126],
      role: '在取消收尾时为所有挂起工具调用补写 `ToolResultState.INTERRUPTED` 闭合事件，避免悬空 `tool_use` 破坏后续对话。',
    },
    {
      id: 'test-agentscope-cancel-replay',
      path: 'tests/agent_interrupt_test.py',
      symbol: 'test_worker_cancelled_before_toolkit_entry_not_replayed',
      lines: [675, 720],
      role: '对照进入 Toolkit 前取消（不补跑、不重放）与工具结果已产生后再取消（保留已得结果）。',
    },
  ],
  diagramTitle: 'AgentScope 工具取消边界：进 Toolkit 前取消闭合为 INTERRUPTED，恢复不补跑',
  diagramCaption: '先补齐成对的 INTERRUPTED 工具结果闭合历史，再区分“尚未执行”与“已产出结果”避免错误重放。',
  diagramSvg: `<svg viewBox="0 0 820 236" width="820" height="236" role="img" aria-label="AgentScope 工具进入 Toolkit 前后取消对照">
  <rect x="1" y="1" width="818" height="234" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="194" height="140" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="115" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">模型产出 tool_use</text>
  <text x="115" y="84" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">准备进入 Toolkit</text>
  <text x="115" y="110" font-size="11.5" text-anchor="middle" fill="var(--text)">收到 CancelledError</text>

  <path d="M216 62h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M216 130h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="248" y="24" width="554" height="62" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="264" y="46" font-size="12" font-weight="700" fill="var(--accent)">情况 1：进入 Toolkit 之前取消</text>
  <text x="264" y="68" font-size="11.5" fill="var(--text-secondary)">补写 ToolResultState.INTERRUPTED 闭合历史；恢复后不补跑、不重放（调用次数 = 0）</text>

  <rect x="248" y="102" width="554" height="62" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="264" y="124" font-size="12" font-weight="700" fill="var(--accent)">情况 2：工具结果已产生后再取消</text>
  <text x="264" y="146" font-size="11.5" fill="var(--text-secondary)">保留已经拿到的真实工具结果，不拿中断占位覆盖真实产出</text>

  <rect x="18" y="180" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="203" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">只保证该中断路径不盲目补跑并保持历史合法，不承诺外部副作用恰好执行一次。</text>
</svg>`,
  sections: [
    {
      heading: '既不能留下悬空 `tool_use`，也不能在恢复时替用户补跑已取消的工具',
      body: [
        '在支持中途取消的异步 Agent 循环里，取消可能恰好落在“模型已输出 `tool_use`、尚未真正进入 `Toolkit`”的缝隙里。`src/agentscope/agent/_agent.py` 在取消处理分支中调用 `_interrupted_tool_events()`，为每个尚未闭合的工具调用生成 `state=ToolResultState.INTERRUPTED` 的中断回执，并以 `ReplyFinishedReason.INTERRUPTED` 落盘，确保历史消息里的 `tool_use` 与 `tool_result` 仍然严格成对。',
        '`tests/agent_interrupt_test.py` 用两组紧邻测试验明边界：`test_worker_cancelled_before_toolkit_entry_not_replayed` 验证进入 Toolkit 前被取消的调用在后续恢复时不会被补跑重放；`test_worker_cancelled_after_tool_result` 则验证结果已经产出后再取消时会保留已得结果。',
      ],
      evidence: ['agentscope-interrupted-tool-events', 'test-agentscope-cancel-replay'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装 `agentscope` 依赖运行 pytest；结论基于固定提交 `d14c70fd` 源码与单测静态核对，不承诺外部工具副作用恰好一次。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `d14c70fd` 的 `_agent.py` 与 `agent_interrupt_test.py`：对照进入 Toolkit 前取消与结果已产生后再取消。',
    assertion:
      '进入 Toolkit 前取消写入 `ToolResultState.INTERRUPTED` 闭合历史且恢复时不补跑；结果已产生后取消保留真实结果。',
    result:
      '本轮未在本地安装 `agentscope` 依赖运行 pytest；结论基于固定提交 `d14c70fd99adb498bce7e7446a13c7eafce784fd` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 pytest，未覆盖工具内部已发远端写请求但在返回前被取消的幂等对账。',
    command:
      '在 agentscope 仓库安装测试依赖后运行：pytest -q tests/agent_interrupt_test.py -k "before_toolkit_entry or after_tool_result"',
  },
  invariants: [
    '任何被取消且尚未产出结果的 `tool_use` 必须写入 `ToolResultState.INTERRUPTED` 闭合历史，恢复时不得自动补跑。',
    '已经产出结果的工具调用在后续取消时必须保留真实结果，不被中断占位覆写。',
  ],
  codeExcerpts: [
    {
      title: '中断收尾闭合悬空工具调用',
      lang: 'python',
      code: `except asyncio.CancelledError:
    events = Agent._interrupted_tool_events(pending_tool_uses)  # state=INTERRUPTED
    append_to_history(events)
    return Reply(finished_reason=ReplyFinishedReason.INTERRUPTED)`,
      caption: '本站伪代码，提炼 `_agent.py` 闭合悬空工具调用并避免恢复重放的核心路径。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: 'd14c70f',
      url: 'https://github.com/agentscope-ai/agentscope/commit/d14c70fd99adb498bce7e7446a13c7eafce784fd',
      change: '在 `_agent.py` 中明确进入 Toolkit 前取消的中断闭合与恢复不重放契约。',
    },
  ],
  engineeringChecklist: [
    '取消异步工具调度时，务必为已入历史的未执行 `tool_use` 补齐 `INTERRUPTED` 占位结果，防止下一轮触发 API schema 报错。',
    '区分“用户取消未执行（不补跑）”与“工具已返回结果（保留结果）”，不要把两者混为一谈。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'tools-and-mcp'],
  relatedArticleIds: ['openai-unrolling-codex'],
};

export default teardown;
