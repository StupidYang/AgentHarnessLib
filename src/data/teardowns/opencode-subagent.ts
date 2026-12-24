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
  difficulty: '进阶',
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
  ],
  verification: {
    input: '成功结果仍有阻塞项；另用已有 notificationID 的记录模拟重启。',
    assertion: '符合等待条件时保留结果，重启用例最终产出一条使用原 ID 的完成通知。',
    result: '已在固定版本 f7b038c1、4e97712e 核对 shouldHoldOutcome、holdEligible、rehydrates an unclaimed held subagent。 基准 d916b9a7 的 deliver 仅用于对照原路径。',
    limit: '本次未运行上游测试。两个版本分别核对等待和恢复，未验证任意外部队列的去重能力。',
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
  ],
  engineeringChecklist: ['让成功结果仍有关联任务，观察是否暂缓报告。', '模拟重启并核对通知 ID、父会话消息数以及子任务残留记录。'],
  relatedLessonIds: ['multi-agent-and-harness2', 'background-tasks'],
  relatedArticleIds: ['anthropic-building-effective-agents', 'anthropic-harness-long-running-apps'],
};

export default teardown;
