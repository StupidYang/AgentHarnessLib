import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'telegram-dictator-host-vm',
  repo: 'TelegramMessenger/Dictator',
  repoUrl: 'https://github.com/TelegramMessenger/Dictator',
  language: 'Swift',
  subsystem: 'runtime-protocol',
  commitSha: '9a2a5804d6f39a389fe42498000cf7a55581baa7',
  analyzedDate: '2026.12',
  sortOrder: 20261209,
  title: 'Telegram Dictator 发送文件后断流，再试会发两份吗？',
  subtitle: '区分近期发送记录与模型回合的继续提示',
  domain: '工具调用',
  mechanisms: ['幂等与去重', '检查点', '结果校验'],
  scenarios: ['消息投递失败', '运行中断后继续'],
  difficulty: '进阶',
  readMinutes: 3,
  oneLiner: '用户看见了文件选择界面，助手却断开连接。决定下一步之前，要分别查证附件是否已经发送、当前回合是否已经完成其他操作。',
  keyFindings: ['附件确认和回合中断是两条记录链，草稿与拒绝不能当成已经发送。', '附件去重受到会话、目标和时间窗口限制，不能单靠文件名判断。'],
  sourceFiles: [
    {
      path: 'Sources/HarnessCore/ProxyServer.swift',
      symbol: 'TelegramToolHandler',
      role: '宿主代理按 broker 配置注册 Telegram 工具',
      id: 'baseline',
      lines: [238, 246],
    },
    {
      id: 'ref-1',
      commitSha: 'e625d461e05da27cfc9bf5e1bccf80b2c70ebb73',
      path: 'Sources/HarnessCore/SentFiles.swift',
      symbol: 'telegramNote',
      lines: [22, 52],
      role: '在时间窗口内查已发送记录，检查发送响应',
    },
    {
      id: 'ref-2',
      commitSha: 'e625d461e05da27cfc9bf5e1bccf80b2c70ebb73',
      path: 'Tests/HarnessCoreTests/SentFilesTests.swift',
      symbol: 'testPendingAndDeclinedFileSendsCanBeRetried',
      lines: [14, 56],
      role: '同会话重复发送、等待确认与拒绝',
    },
    {
      id: 'ref-3',
      commitSha: 'a39130d1150ed9d1f47126cf5bc56d0239a5439f',
      path: 'Sources/HarnessCore/TurnInterruption.swift',
      symbol: 'TurnCheckpoint',
      lines: [5, 68],
      role: '中断卡片和已完成工作',
    },
    {
      id: 'ref-4',
      commitSha: 'a39130d1150ed9d1f47126cf5bc56d0239a5439f',
      path: 'Tests/HarnessCoreTests/TurnInterruptionTests.swift',
      symbol: 'testCompletedWorkSurvivesOneFailureAndOnlyExplicitSameSessionContinuation',
      lines: [15, 57],
      role: '已完成工具后中断时提示继续',
    },
  ],
  sections: [
    {
      heading: '先找到负责发送的组件',
      body: [
        '基线 `9a2a5804` 里，宿主代理注册 Telegram 工具时通过 broker 构造处理器。工具可用只表示存在请求入口。要回答文件是否发出，接下来需要看 `e625d461` 的发送记录和测试，而回合中断提示来自另一份提交。',
      ],
      evidence: ['baseline'],
    },
    {
      heading: '什么响应可以写进已发送记录？',
      body: [
        '`SentFiles` 用会话和内容摘要查找近期记录，还会检查目标及时间窗口。响应中有发送成功的标记，才有依据生成已送达提示。测试中，相同文件重复发送到同一会话只触发一次处理，换会话或文件则另算。',
        '仍在等待用户确认或已拒绝时，测试要求查不到发送记录，以免下一次真正发送被错误拦截。',
      ],
      evidence: ['ref-1', 'ref-2'],
    },
    {
      heading: '回合已经做过工作时如何提示用户？',
      body: [
        '另一提交 `a3913` 构造工具已完成、模型后续断流的场景。错误卡片带有已完成数量，动作是 continue，测试还检查说明中没有引导用户无条件重试。',
        '回合继续提示提醒用户检查已有结果，不能代替附件服务自身的送达回执。',
      ],
      evidence: ['ref-3', 'ref-4'],
    },
  ],
  verification: {
    input: '同一附件分别处于等待、拒绝和已发送状态；另模拟工具完成后断流。',
    assertion: '等待和拒绝不产生已发送记录，已完成工作的中断卡片提示 continue。',
    result: '已在固定版本 e625d461、a39130d1 核对 telegramNote、testPendingAndDeclinedFileSendsCanBeRetried、TurnCheckpoint、testCompletedWorkSurvivesOneFailureAndOnlyExplicitSameSessionContinuation。 基准 9a2a5804 的 TelegramToolHandler 仅用于对照原路径。',
    limit: '本次未运行上游测试。这是本地夹具和有限窗口的记录，不能证明网络端永远不会重复发送。',
  },
  invariants: ['不能仅凭出现过发送界面或模型回复中断判断文件是否送达。'],
  evolutionLog: [
    {
      date: '2026.12.09',
      ref: '9a2a580',
      url: 'https://github.com/TelegramMessenger/Dictator/tree/9a2a5804d6f39a389fe42498000cf7a55581baa7/Sources/HarnessCore',
      change: '首次建立 Telegram Dictator 宿主-VM 代理边界源码拆解：覆盖 `ProxyServer` 代鉴/限流/脱敏、`SecretVault` 分级审批与宿主/VM/Hermes 三层边界划分。',
    },
    {
      date: '2026.12.15',
      ref: '7ec9d374 / 998c8f1f (#211/#544)',
      url: 'https://github.com/TelegramMessenger/Dictator/commit/7ec9d374cf0b20843220749f5ad7210a19525796',
      change: '【T-23-E1 演进】已配对 Bot 的私聊及话题可解析到所有者用于记忆访问与发起命令审批询问；非配对用户、群聊、inline 与访客入口继续拒绝，且审批通知送达所有者不等同于命令获准（基于 Swift 源码与单测静态核验）。',
    },
    {
      date: '2026.12.15',
      ref: 'e625d461',
      url: 'https://github.com/TelegramMessenger/Dictator/commit/e625d461e05da27cfc9bf5e1bccf80b2c70ebb73',
      change: '【T-23-E2 演进】`SentFiles` 仅在客户端返回真实 `sent` 回执时才写入 600s 防重账本；`awaiting_user` 草稿与 `declined` 拒绝均不落账，允许后续重试（Windows 环境静态核验，未运行 macOS XCTest）。',
    },
    {
      date: '2026.12.17',
      ref: 'a39130d1',
      url: 'https://github.com/TelegramMessenger/Dictator/commit/a39130d1150ed9d1f47126cf5bc56d0239a5439f',
      change: '【T-23-E3 演进】`TurnInterruption`/`TurnCheckpoint`/`CompletedCall` 按“是否已有工具开始执行”区分 `/retry` 与 `/continue`，保留已完成工作并在同会话续跑时按规范化参数阻止重复副作用（静态核验，未运行 macOS XCTest 与线上模型）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 9a2a5804',
      url: 'https://github.com/TelegramMessenger/Dictator/commit/9a2a5804d6f39a389fe42498000cf7a55581baa7',
      change: '附件确认和回合中断是两条记录链，草稿与拒绝不能当成已经发送。',
    },
  ],
  engineeringChecklist: ['对同一附件分别模拟待确认、拒绝和已发送，核对处理次数。', '在工具完成后中断回合，检查卡片动作与已完成数量。'],
  relatedLessonIds: ['tools-and-mcp', 'agent-loop-protocol'],
  relatedArticleIds: ['openai-unrolling-codex', 'anthropic-claude-code-best-practices'],
};

export default teardown;
