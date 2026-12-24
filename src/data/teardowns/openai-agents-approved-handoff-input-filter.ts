import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openai-agents-approved-handoff-input-filter',
  repo: 'openai/openai-agents-python',
  repoUrl: 'https://github.com/openai/openai-agents-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'e9334da0585f1d51eedf10ef8ff85818240ff335',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'OpenAI Agents SDK 人工批准工具后再交接，接手方怎么只看到过滤过的输入？',
  subtitle: '分别核对接手模型得到的输入和会话保存的记录',
  difficulty: '进阶',
  readMinutes: 2,
  oneLiner: '一轮请求同时包含工具审批和交接。恢复后要保留原有过滤规则，还要避免把早已写入的内容再存一次。',
  keyFindings: [
    '`src/agents/run_internal/turn_resolution.py`（`e9334da0` L543-730）在 `execute_handoffs` 中解析并应用 `handoff.input_filter`（或 `RunConfig.handoff_input_filter`），同时经 `_check_server_handoff_settings` 拦截不兼容的服务端会话配置。',
    '`tests/test_handoff_history_duplication.py`（L2475-2610，含 `test_handoff_current_turn_filter`）模拟交接工具触发审批暂停、批准后再恢复，对比下游 Agent 实际收到的模型输入与持久化会话历史：下游只看到经过过滤的输入，而会话历史不出现重复项。',
    '上述行为依赖 OpenAI Agents SDK 的 `RunState` 恢复与 `execute_handoffs` 管线，不能直接推广到其他多 Agent 框架。',
  ],
  sourceFiles: [
    {
      id: 'oa-approved-handoff-filter',
      path: 'src/agents/run_internal/turn_resolution.py',
      symbol: 'execute_handoffs',
      lines: [575, 730],
      role: '在交接执行路径中统一解析并应用 `handoff.input_filter` / `RunConfig.handoff_input_filter`，保障审批恢复后过滤仍生效。',
    },
    {
      id: 'test-oa-approved-handoff-filter',
      path: 'tests/test_handoff_history_duplication.py',
      symbol: 'test_handoff_current_turn_filter',
      lines: [2535, 2678],
      role: '对照传入调用顺序与持久化文本的次数',
    },
  ],
  sections: [
    {
      heading: '工具批准后，交接的历史会多出一份吗？',
      body: [
        '准备一轮同时含工具审批和转交的请求。用户处理审批时，前半段记录可能已经进入会话。如果恢复入口把全部内容重新附加，接手模型会看见重复的工具结果。',
        '`execute_handoffs` 优先选当前 handoff 指定的 `input_filter`，未指定时才取运行配置。测试用 `forward me` 标记应保留的输入，分别检查接手模型收到的调用 ID 序列和持久历史。',
        '最关键的负例是过滤后文本看起来正确，但持久记录重复。用例对保存的 `forward me` 单独计数，要求只有一份。',
      ],
      evidence: ['oa-approved-handoff-filter', 'test-oa-approved-handoff-filter'],
    },
  ],
  verification: {
    input: '固定提交 `e9334da0` 的 `turn_resolution.py` 与 `test_handoff_history_duplication.py`：交接工具触发审批暂停再恢复，比较下游输入与持久历史。',
    assertion: '下游接手方只看到 `input_filter` 过滤后的输入，同时持久会话历史不发生重复写入。',
    result: '本轮未在本地安装 `openai-agents` 依赖运行 pytest；结论基于固定提交 `e9334da0` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地 pytest，且结论仅适用于 OpenAI Agents SDK 的交接与审批恢复管线。',
    command: '在 openai-agents-python 仓库根目录安装依赖后运行：uv run pytest -q tests/test_handoff_history_duplication.py -k handoff_current_turn_filter',
  },
  invariants: [
    '人工审批恢复后触发的 Handoff 必须照常执行 `Handoff.input_filter` / `RunConfig.handoff_input_filter`。',
    '下游视图过滤与持久会话存储必须分离，恢复交接不得导致持久历史重复写入。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'e9334da',
      url: 'https://github.com/openai/openai-agents-python/commit/e9334da0585f1d51eedf10ef8ff85818240ff335',
      change: '【T-210 首次建立】拆解 OpenAI Agents SDK 审批恢复后交接的 `input_filter` 生效与历史防重边界（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 e9334da0',
      url: 'https://github.com/openai/openai-agents-python/commit/e9334da0585f1d51eedf10ef8ff85818240ff335',
      change: '测试需要读到过滤后实际传入与持久化的两组断言。',
    },
  ],
  engineeringChecklist: [
    '将“模型可见上下文过滤”与“会话历史持久化”彻底分开，避免为过滤而篡改历史或因恢复而重存历史。',
    '在审批暂停-恢复测试中同时断言下游实际收到的 `input` 与持久层条数。',
  ],
  relatedLessonIds: ['multi-agent-and-harness2', 'agent-loop-protocol'],
  relatedArticleIds: ['openai-codex-platform'],
};

export default teardown;
