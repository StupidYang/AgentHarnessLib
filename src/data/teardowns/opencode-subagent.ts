import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'opencode-subagent',
  repo: 'anomalyco/opencode',
  repoUrl: 'https://github.com/anomalyco/opencode',
  language: 'TypeScript',
  subsystem: 'subagent',
  commitSha: 'd916b9a71b96bc1228586c0efe189ced59dc0bfe',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'OpenCode 子代理已经回答，为什么还没有通知父会话？',
  subtitle: '子任务等待条件与重启后通知的身份核对',
  domain: '多智能体协作',
  mechanisms: ['任务交接', '版本校验', '断点恢复'],
  scenarios: ['子任务协作异常', '消息投递失败'],
  difficulty: '专家',
  readMinutes: 3,
  oneLiner: '子代理给出了答案，但它派出的工作还没有结束。如果立刻上报，父会话就可能把半成品当成最后结果。',
  keyFindings: ['暂存成功结果需要 join、成功状态和报告资格同时成立，恢复时复用通知标识。', '重启用例除了检查父会话内容，还校验了认领记录是否清空。'],
  sourceFiles: [
    {
      path: 'packages/core/src/session/subagent-completion.ts',
      symbol: 'deliver',
      role: '基准版本中子任务自身结束和仍有在途工作的区别',
      id: 'baseline',
      lines: [66, 95],
    },
    {
      id: 'ref-1',
      commitSha: 'f7b038c1c06d8c9727b8b386f2dd3e0613cb20c3',
      path: 'packages/core/src/session/execution/subagent-report.ts',
      symbol: 'shouldHoldOutcome',
      lines: [79, 80],
      role: '只有成功结果符合暂存类型',
    },
    {
      id: 'ref-2',
      commitSha: 'f7b038c1c06d8c9727b8b386f2dd3e0613cb20c3',
      path: 'packages/core/src/session/execution/subagent-report.ts',
      symbol: 'holdEligible',
      lines: [430, 476],
      role: '确认等待资格、阻塞项与版本变化',
    },
    {
      id: 'ref-3',
      commitSha: '4e97712e1cc135002f861dbcff9dfd75ebedb836',
      path: 'packages/core/test/subagent-join-restart.test.ts',
      symbol: 'rehydrates an unclaimed held subagent',
      lines: [132, 175],
      role: '重启后按原通知 ID 交付一次',
    },
    { id: 'closed-child-guard', commitSha: 'e84361a1f0139c984e5914661f491aaef3bb3464', path: 'packages/core/src/tool/plugin/subagent.ts', symbol: 'CodeModeAgents.isClosedWorker', lines: [130, 150], role: '关闭判定早于模型解析及代理状态变更' },
    { id: 'closed-child-test', commitSha: 'e84361a1f0139c984e5914661f491aaef3bb3464', path: 'packages/core/test/tool-subagent.test.ts', symbol: 'is a closed Code Mode', lines: [802, 818], role: '拒绝继续时核对子会话代理与模型' },
    { id: 'report-pending-inbox', commitSha: '656bd9ea8a6999afca840f9c10939559e63316c2', path: 'packages/core/src/session/background.ts', symbol: 'skipIdleNotices', lines: [156, 185], role: '查询子树时保留用户记录和仍需处理的通知' },
    { id: 'leftover-notice-test', commitSha: '656bd9ea8a6999afca840f9c10939559e63316c2', path: 'packages/core/test/subagent-report.test.ts', symbol: 'does not hold a report', lines: [955, 987], role: '可交付报告与未消费遗留通知同时存在' },
    { id: 'report-without-cursor', commitSha: 'b12e47f12dbdc79f2f879445a3fc6617f7fd1011', path: 'packages/core/src/session/execution/subagent-report.ts', symbol: 'assistants.success.slice(-1)', lines: [115, 133], role: '旧记录缺游标时保守选最新终答' },
    { id: 'report-cursorless-test', commitSha: 'b12e47f12dbdc79f2f879445a3fc6617f7fd1011', path: 'packages/core/test/subagent-join-restart.test.ts', symbol: 'reports only the latest assistant', lines: [341, 383], role: '三次委派历史只报告最新结果' },
    { id: 'client-child-transcript-eviction', commitSha: '764dd5bd9777733636f92bdc30573b3d196bc4b6', path: 'packages/client/src/solid/retention.ts', symbol: 'session.message.evict', lines: [14, 34], role: '仅清理空闲子线程的本地正文缓存' },
    { id: 'client-parent-topology', commitSha: '764dd5bd9777733636f92bdc30573b3d196bc4b6', path: 'packages/tui/test/context/session-retention.test.ts', symbol: 'scope.data.session.family', lines: [239, 272], role: '正文移出缓存后家族索引仍在且可重新打开' },
  ],
  sections: [
    {
      heading: '先区分任务行状态与报告状态',
      body: [
        '在 `d916b9a7` 中，仍在运行的任务不会进入报告投递。任务自身标记为 completed 后，若恢复快照仍列出未完成的后台工作，报告仍会显示 running。这里改变的是给父会话看的状态。下面两个提交分别查看暂存与恢复条件。',
      ],
      evidence: ['baseline'],
    },
    {
      heading: '有了答案还要看哪些条件？',
      body: [
        '在 `f7b038c1` 中，只有启用了 join、结果成功且允许报告时，才进入等待检查。发现阻塞项后，代码先对比读取前后的版本；状态变了就重查。',
        '仍需等待时，暂存信息包含起始序号、绑定代次和结果，后续可据此判断需要继续追踪的工作。',
      ],
      evidence: ['ref-1', 'ref-2'],
    },
    {
      heading: '重启后如何识别已经准备好的报告？',
      body: [
        '另一提交 `4e97712e` 的夹具先写入子会话回答与通知 ID，再模拟重启。父会话最终出现一条带原 ID 的合成消息，内容包含原答案，状态为 completed。',
        '测试还检查子任务记录和认领信息已经清空。只看父会话文字，无法发现遗留记录可能触发下一次投递。',
      ],
      evidence: ['ref-3'],
    },
    {
      heading: '继续子会话之前校验存续资格',
      body: [
        '调用方带着子会话 ID 要继续，还可能换代理和模型。工具先确认目标确实属于当前父会话，随后拒绝已结束或正在停止的 Code Mode worker，再解析模型和切换代理。已结束子会话的测试要求返回可行动的错误，旧代理和旧模型保持不变。',
      ],
      evidence: ['closed-child-guard', 'closed-child-test'],
    },
    {
      heading: '父任务等待有待处理的工作，恢复报告用这次委派的游标',
      body: [
        '等待父任务报告时，会查子树中可交付的 inbox 记录。启用 `skipIdleNotices` 后，用户输入、仍有待交付工作的条目和当前会话的通知都保留。闲置后代遗留的合成通知可从等待判断排除，仍留在 inbox。回归对照后代会阻塞的通知和闲置后代的遗留通知。',
        '进程重启后，有些持有任务带着 `afterSeq`，报告从该游标之后收集助手最终答复。缺游标的成功旧记录只选最近一条，避免把此前委派结果串进父报告。回归断言父会话收到一封合成消息、正文只含最新委派结果，随后子任务记录为空。',
      ],
      evidence: ['report-pending-inbox', 'leftover-notice-test', 'report-without-cursor', 'report-cursorless-test'],
    },
    {
      heading: '客户端可把历史正文从视图缓存移出',
      body: [
        '一个会话家族仍被留在最近打开列表时，久未活动的子线程正文也能从客户端缓存移出。前端 sweep 保留正在看的分支及其祖先、保留项和仍运行或等待交互的线程，过了空闲窗口才逐出消息正文。',
        '测试对照同一家族的多个子会话，断言被逐出正文的节点仍有父 ID、仍在家族索引，打开之后会再载入。这个缓存动作和前两节的服务端关闭、恢复报告各有自己的入口和数据。',
      ],
      evidence: ['client-child-transcript-eviction', 'client-parent-topology'],
    },
  ],
  verification: {
    input: "让成功结果遇到阻塞项，并用已有 notificationID 的记录模拟重启。另试关闭的 Code Mode 子会话、无游标旧报告、闲置后代通知及前端历史淘汰。",
    assertion: "符合等待条件时保留结果，重启只交付一条使用原 ID 的完成通知。关闭的子会话不能继续，原代理与模型保留。无游标报告只含最新终答，闲置后代遗留通知不阻塞报告，前端逐出正文后仍保有父子索引。",
    result: "按各固定提交静态核对 server 和 TUI 分支及回归，未运行测试。",
    limit: "等待和重启来自独立版本。前端计时器仅覆盖本地消息缓存，未验证任意外部队列去重。",
  },
  invariants: ['子代理生成答案与父会话收到报告之间还隔着交付条件。'],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: 'd916b9a',
      url: 'https://github.com/anomalyco/opencode/commit/d916b9a71b96bc1228586c0efe189ced59dc0bfe',
      change: '首次建立 OpenCode 模块化重构后（`packages/core`）的 Subagent 源码基准拆解：覆盖全后台 Job、事务 Outbox 回报、子树活跃度感知与动态权限注入。',
    },
    {
      date: '2026.12.09',
      ref: 'PR #68503',
      url: 'https://github.com/anomalyco/opencode/pull/68503',
      change: '【T-06-E1 演进】Automation 定时任务目标支持为子 Agent 单独指定 `model`（含带 variant 引用），在创建与每次运行期都在目标 `Location` 下通过 `Model.resolveRef` 校验；未指定模型时仍按 Agent 配置或创建者会话回退，不改变普通 `subagent` 工具默认行为。',
    },
    {
      date: '2026.12.14',
      ref: 'a1fe8545 (#70264)',
      url: 'https://github.com/anomalyco/opencode/commit/a1fe8545aa49ba558a20d8201f21e9b6140c1389',
      change: '【T-06-E2 演进】默认 `experimental.subagent_depth` 由 v2.5.1 的 `1` 升至 `2` 并解除 `general` 的 `subagent` deny（允许 `root → general → grandchild`、拦截第三层，`explore` 仍不可委派）；`context.ts` 在触达深度上限（如配置为 1）时同步隐藏 `subagent` 工具与嵌套 `agent()` 指引但保留 `llm()` 指引。深度仅控层级，不等同并行数/用量/外部 CLI 调度。',
    },
    {
      date: '2026.12.16',
      ref: '4e97712e',
      url: 'https://github.com/anomalyco/opencode/commit/4e97712e1cc135002f861dbcff9dfd75ebedb836',
      change: '【T-06-E3 演进】在 `run-coordinator.ts` 与重启恢复测试中补齐 opt-in subagent join 语义：父回合按归属等待自己派出的子任务，重启后保留 `notificationID` 与 `afterSeq` 游标不重复汇报（静态核验，未运行测试）。',
    },
    {
      date: '2026.12.18',
      ref: 'f7b038c1',
      url: 'https://github.com/anomalyco/opencode/commit/f7b038c1c06d8c9727b8b386f2dd3e0613cb20c3',
      change: '【T-06-E4 演进】`subagent-report.ts` 在取消收件箱 blocker 后重新检查子树就绪条件，只交付一次待发报告而不额外触发模型调用（静态核验，未运行测试）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 d916b9a7',
      url: 'https://github.com/anomalyco/opencode/commit/d916b9a71b96bc1228586c0efe189ced59dc0bfe',
      change: '暂存成功结果需要 join、成功状态和报告资格同时成立，恢复时复用通知标识。',
    },
    {
      date: '2026.12.31',
      ref: 'Code Mode 子会话资格',
      url: 'https://github.com/anomalyco/opencode/commit/e84361a1f0139c984e5914661f491aaef3bb3464',
      change: '在切换代理模型前拒绝继续已关闭的工作者。',
    },
    {
      date: '2026.12.31',
      ref: '重启后的旧任务游标',
      url: 'https://github.com/anomalyco/opencode/commit/b12e47f12dbdc79f2f879445a3fc6617f7fd1011',
      change: '在无游标旧记录下只报告最近一条助手终答。',
    },
    {
      date: '2026.12.31',
      ref: '父任务报告等待条件',
      url: 'https://github.com/anomalyco/opencode/commit/656bd9ea8a6999afca840f9c10939559e63316c2',
      change: '排除闲置后代的遗留合成通知。',
    },
    {
      date: '2026.12.31',
      ref: '客户端正文保留',
      url: 'https://github.com/anomalyco/opencode/commit/764dd5bd9777733636f92bdc30573b3d196bc4b6',
      change: '按空闲与交互状态裁剪缓存，同时保留会话族谱。',
    },
  ],
  engineeringChecklist: ['让成功结果仍有关联任务，观察是否暂缓报告。', '模拟重启并核对通知 ID、父会话消息数以及子任务残留记录。', '尝试继续已关闭子会话并同时指定新代理或模型，检查原配置。', '重启测试分别覆盖持有游标、缺游标与仅有闲置后代通知。'],
  relatedLessonIds: ['multi-agent-and-harness2', 'background-tasks'],
  relatedArticleIds: ['anthropic-building-effective-agents', 'anthropic-harness-long-running-apps'],
};

export default teardown;
