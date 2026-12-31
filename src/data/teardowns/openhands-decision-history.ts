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
  subtitle: "审批记录不进入模型上下文，远端断线后从当前状态找回待答动作。",
  domain: '权限与审批',
  mechanisms: ['人工审批', '身份绑定', '断线重连'],
  scenarios: ['审批后继续执行', '消息投递失败'],
  difficulty: '进阶',
  readMinutes: 5,
  oneLiner: '用户批准了一组调用，系统需要记住是哪些调用获得许可。审计事件留在历史中，但不会变成一条新的模型指令。',
  keyFindings: [
    '`local_conversation.py`（`d3979063` L3832-3875）在记录确认决定时构造 `ConfirmationDecisionEvent`，精确列出当前处于等待态的调用 ID 与决策结果（`APPROVED`/`REJECTED` 及拒绝理由），只在状态真正落定时通知回调。',
    '`test_confirmation_decisions.py` 用 6 组用例划清边界：批准事件点名等待调用且不进入 LLM 输入；拒绝事件保留理由；重复/迟到决定不写入记录；普通运行与自动拒绝不记为人工决策；会话重开后决策记录仍留在持久化历史里。',
    '上述行为核验范围限于 `LocalConversation` 本地会话实现与单元测试，未验证其他前端 UI 的展示逻辑。',
    "无 WS 的客户端可由当前运行状态和事件对齐找回待批操作，不用把过去的批准当成新一轮输入。",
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
    {
      id: "remote-poll",
      path: "openhands-sdk/openhands/sdk/conversation/impl/remote_conversation.py",
      symbol: "run_active",
      lines: [
        1627,
        1670
      ],
      role: "状态等待且没有活跃执行时，刷新快照与事件后返回",
      commitSha: "d3362dab354eee0f74be348a9fcdd0c12055c900"
    },
    {
      id: "remote-old-server",
      path: "openhands-sdk/openhands/sdk/conversation/impl/remote_conversation.py",
      symbol: "_reconcile_confirmation_wait",
      lines: [
        1690,
        1736
      ],
      role: "旧服务缺 run_active 时协调叶节点和最近状态，避开已决历史",
      commitSha: "d3362dab354eee0f74be348a9fcdd0c12055c900"
    },
    {
      id: "remote-no-socket",
      path: "tests/cross/test_conversation_parity.py",
      symbol: "test_remote_run_returns_pending_actions_without_websocket",
      lines: [
        717,
        763
      ],
      role: "断开 WS 后找到本轮待答 action，第一项执行、第二项等待和拒绝",
      commitSha: "d3362dab354eee0f74be348a9fcdd0c12055c900"
    },
  ],
  sections: [
    {
      heading: '用户点了一次批准，历史里应该多出什么？',
      body: [
        '让两个工具同时等待答复。用户批准后，`ConfirmationDecisionEvent` 保存这次决定和对应的调用 ID。测试将工具结果关联的 ID 与审批事件逐一比较，避免“批准一次”意外覆盖另一批调用。',
        '审计事件要在重开会话后仍能读到，但不能当作新的用户指令交给模型。测试分别检查历史与模型输入；拒绝路径还保存拒绝原因。',
        '最后再送一次相同决定，并在没有待处理调用时尝试拒绝。两次操作都不应增加人工审批记录。自动运行或系统自动拒绝也不能记到用户头上。',
      ],
      evidence: ['openhands-confirmation-decision', 'test-openhands-confirmation-decision'],
    },
    {
      heading: "连线没收到审批通知，按当前快照找待答动作",
      evidence: [
        "remote-poll",
        "remote-old-server",
        "remote-no-socket"
      ],
      body: [
        "远端用例关闭 WebSocket 后要求模型发 `first` 和 `second` 两项操作。首轮结束时客户端在轮询看到 `WAITING_FOR_CONFIRMATION` 且 `run_active=false`，替换快照并重新同步事件再返回。当时只看到 `first` 的 action，无任何 observation。获准继续后只有 `first` 生成结果，`second` 成为下一项待审批；拒绝第二个回到 idle。",
        "旧 server 没有 `run_active` 字段时，还需区分本次新增的等待与上次审批结束前的旧快照。协调逻辑比对叶节点、近端状态与 WebSocket 线索，已答的 `ConfirmationDecisionEvent` 不能证明仍在等待。历史确有审批与当前允许执行是不同的观察面。"
      ]
    },
  ],
  verification: {
    input: "基准 LocalConversation 批准、拒绝、重复及重开；后续 RemoteConversation 关闭 WebSocket，连续安排两个受审批工具。",
    assertion: "本地决策在审计保留而不送给模型。远端由当前 waiting 加非活跃状态返回，先后 ID 对应本轮真待批项。",
    result: "本次仅静态核对固定提交源码与测试，未本地执行上游测试。",
    limit: "新增断线回归仅静态核过本地测试服务和录制模型；未测真实公网重连或外部工具。",
    command: "# 两组命令分别对应不同提交，请在各自的检出目录中单独运行。\n# d3979063 · 在上游仓库根目录运行\npytest -q tests/sdk/conversation/local/test_confirmation_decisions.py\n\n# d3362dab · 在上游仓库根目录运行\npytest -q tests/cross/test_conversation_parity.py -k pending_actions_without_websocket"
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
    {
      date: '2026.12.24',
      ref: '审校 d3979063',
      url: 'https://github.com/OpenHands/software-agent-sdk/commit/d39790634412c295c9d77ed0875ee5c7607ff7b6',
      change: '补上审批调用 ID 与审计记录、模型输入和迟到回调的独立检查。',
    },
    {
      date: "2026.12.31",
      ref: "d3362dab",
      url: "https://github.com/OpenHands/software-agent-sdk/commit/d3362dab354eee0f74be348a9fcdd0c12055c900",
      change: "远端审批恢复增加当前执行状态和事件协调，断线后轮询取得真实待答动作。"
    },
  ],
  engineeringChecklist: [
    '将人工审批事件建模为独立审计事件类型，在投影到 LLM messages 时显式过滤。',
    '对重复点击、迟到回调和自动策略拒绝编写负控测试，防止审计日志出现伪造或重复记录。',
    "关闭 WebSocket，连续安排两项需审批操作。核第一次仅有 action 无结果；只批准第一项后复查第二项的 ID、状态与未产生结果。",
  ],
  relatedLessonIds: ['agent-loop-protocol', 'evals-and-verification'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
