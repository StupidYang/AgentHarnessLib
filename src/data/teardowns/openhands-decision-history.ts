import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openhands-decision-history',
  repo: 'OpenHands/software-agent-sdk',
  repoUrl: 'https://github.com/OpenHands/software-agent-sdk',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'd39790634412c295c9d77ed0875ee5c7607ff7b6',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'OpenHands 人工审批记录、历史事件和模型输入为什么要分开？',
  subtitle: '拆解 `local_conversation.py` 与 `test_confirmation_decisions.py`：审计事件 `ConfirmationDecisionEvent` 持久化保留但绝不喂给模型，且迟到/重复审批不写垃圾记录。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '人工批准或拒绝高危工具调用时，OpenHands 会把精确点名待审批调用的 `ConfirmationDecisionEvent` 落盘到会话历史以便重开审计，但将它严格排除在模型输入（LLM input）之外；同时对迟到或重复审批不重复落盘，也不把普通自动运行或自动拒绝伪装成人工审批决定。',
  keyFindings: [
    '`local_conversation.py`（`d3979063` L3832-3875）在记录确认决定时构造 `ConfirmationDecisionEvent`，精确列出当前处于等待态的调用 ID 与决策结果（`APPROVED`/`REJECTED` 及拒绝理由），只在状态真正落定时通知回调。',
    '`test_confirmation_decisions.py` 用 6 组用例划清边界：批准事件点名等待调用且不进入 LLM 输入；拒绝事件保留理由；重复/迟到决定不写入记录；普通运行与自动拒绝不记为人工决策；会话重开后决策记录仍留在持久化历史里。',
    '上述行为核验范围限于 `LocalConversation` 本地会话实现与单元测试，未验证其他前端 UI 的展示逻辑。',
  ],
  sourceFiles: [
    {
      id: 'openhands-confirmation-decision',
      path: 'openhands-sdk/openhands/sdk/conversation/impl/local_conversation.py',
      symbol: 'ConfirmationDecisionEvent',
      lines: [3832, 3875],
      role: '生成并持久化 `ConfirmationDecisionEvent`，精确绑定当前等待审批的调用集合，与模型输入视图隔离。',
    },
    {
      id: 'test-openhands-confirmation-decision',
      path: 'tests/sdk/conversation/local/test_confirmation_decisions.py',
      symbol: 'test_approval_names_the_waiting_calls_and_stays_out_of_llm_input',
      lines: [50, 170],
      role: '覆盖批准不进 LLM 输入、拒绝保留理由、重复/迟到不记录、自动拒绝不混充人工决定以及重开会话历史保留。',
    },
  ],
  sections: [
    {
      heading: '三层分离：审计落盘、模型上下文与并发回调',
      body: [
        '在带人工确认（HITL）的 Agent 运行时里，如果直接把“用户点了批准”拼成一条普通用户消息塞进对话历史，模型上下文很快就会被噪音污染，甚至让模型误以为用户下达了新指令；但如果不落盘，会话重开后又查不到是谁批准了哪次工具调用。',
        'OpenHands 在 `local_conversation.py`（L3832-3875）中把人工审批沉淀为独立的 `ConfirmationDecisionEvent`：落盘到会话历史（重开仍在），精确点名当前等待审批的调用并在拒绝时保留理由，但在构造 LLM 输入时完全过滤；重复或迟到的审批不额外落盘，回调也仅在拒绝状态真正落定后才触发（`test_confirmation_decisions.py` L50-170 静态核验；未验证其他 UI）。',
      ],
      evidence: ['openhands-confirmation-decision', 'test-openhands-confirmation-decision'],
    },
  ],
  verification: {
    input: '固定提交 `d3979063` 的 `local_conversation.py` 与 `test_confirmation_decisions.py`：对照批准、拒绝、迟到重复审批、自动拒绝与重开会话后的落盘和模型输入。',
    assertion: '`ConfirmationDecisionEvent` 持久保留且不进入 LLM 输入；迟到/重复审批不新增记录；普通运行与自动拒绝不产生人工决策事件。',
    result: '本轮未在本地安装 OpenHands SDK 依赖运行 pytest；结论基于固定提交 `d3979063` 源码与 6 组单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地 pytest，且未验证除 `LocalConversation` 之外的其他前端 UI 或远端服务实现。',
    command: '在 software-agent-sdk 仓库根目录安装依赖后运行：pytest -q tests/sdk/conversation/local/test_confirmation_decisions.py',
  },
  invariants: [
    '人工审批审计事件必须持久化并在重开会话后可查，但不得混入发送给模型的对话输入。',
    '迟到或重复审批不得写入冗余决策记录；自动拒绝不得伪装成人工审批决策。',
  ],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: 'd397906',
      url: 'https://github.com/OpenHands/software-agent-sdk/commit/d39790634412c295c9d77ed0875ee5c7607ff7b6',
      change: '【T-117 首次建立】拆解 OpenHands 人工审批记录、持久化历史事件与模型输入三层分离机制（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '将人工审批事件建模为独立审计事件类型，在投影到 LLM messages 时显式过滤。',
    '对重复点击、迟到回调和自动策略拒绝编写负控测试，防止审计日志出现伪造或重复记录。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'evals-and-verification'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
