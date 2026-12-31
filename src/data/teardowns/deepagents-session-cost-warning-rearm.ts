import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deepagents-session-cost-warning-rearm',
  repo: 'langchain-ai/deepagents',
  repoUrl: 'https://github.com/langchain-ai/deepagents',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: 'd7b2328e1459bfb8ccafe9f427fcf9e39d6279a0',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'DeepAgents 如何让同一会话在预算提高后再次告警？',
  subtitle: '从 5 美元调到 20 美元，再降到 10 美元，跟踪每次费用更新后的弹窗和记忆值。',
  domain: '成本与预算',
  mechanisms: ['预算分配', '用量统计', '幂等与去重'],
  scenarios: ['控制调用成本'],
  difficulty: '入门',
  readMinutes: 3,
  oneLiner: '一个布尔值只能回答“弹过吗”。DeepAgents 记住已提醒过的最高额度，既允许用户提高预算，又能避免调低预算时重复打扰。',
  keyFindings: [
    '费用必须严格超过正阈值，恰好等于上限时不会弹窗。',
    '调高设置本身不会把历史告警值清零。新的上限必须高于历史告警值才有资格触发。',
    '恢复线程时，如果旧账已经超限，客户端直接把当前阈值记作已提醒。',
  ],
  sourceFiles: [
    { id: 'memory', path: 'libs/code/deepagents_code/app.py', symbol: '_session_cost_warned_threshold_usd', lines: [5102, 5107], role: '初始值和记忆范围' },
    { id: 'update', path: 'libs/code/deepagents_code/app.py', symbol: '_set_session_cost', lines: [10081, 10146], role: '过滤其他线程的更新，比较累计费用和历史阈值，弹出提示' },
    { id: 'restore', path: 'libs/code/deepagents_code/app.py', symbol: '_thread_restored_cost_usd', lines: [10277, 10283], role: '恢复历史费用前先初始化告警记录' },
    { id: 'sequence', path: 'libs/code/tests/unit_tests/test_app.py', symbol: 'test_raised_limit_warns_again', lines: [34592, 34621], role: '对照调高再调低后的四次屏幕断言' },
  ],
  sections: [
    {
      heading: '把弹窗关掉，为什么还要记住 5 美元？',
      body: [
        '上游测试先设 5 美元预算，累计花费到 6 美元时看到告警，按回车关闭。接着把预算调到 20 美元，花到 19 美元时界面安静，到 21 美元又弹了一次。最后把预算降到 10 美元，花到 22 美元却没有弹窗。',
        '试着用一个布尔值实现这组行为。第一次把它设为真后，20 美元的提醒会被吞掉。每次改配置都清零也有问题，降到 10 美元时，已经花掉的钱会立刻触发一次重复提醒。',
      ],
      evidence: ['sequence'],
    },
    {
      heading: '把“花了多少”和“提醒到哪一档”分开',
      body: [
        '客户端用 `_session_cost_warned_threshold_usd` 记住提醒过的额度，初值为 0。收到累计费用时，`_set_session_cost` 先丢弃明确属于其他线程的更新，再检查两个条件。当前阈值要高于记忆值，同时满足 `0 < threshold < cost`。',
        '首次弹窗前写入的是 5，尽管账单已经到了 6。下一次成功提醒把记忆值推进到 20。调低到 10 后，费用条件依然成立，但 10 没有超过 20，弹窗就被拦住了。',
        '可以据此推导一个额外用例。把预算从 5 调到 20 后，如果账单正好是 20，严格小于号会挡住这次提醒。这个等值点来自实现推导，上面的单测只用了 19 和 21。',
      ],
      evidence: ['memory', 'update', 'sequence'],
    },
    {
      heading: '重开旧线程时，先恢复提醒记录',
      body: [
        '假设用户重新打开已花费 21 美元的线程，当前上限是 20。若先用初值 0 处理这张账单，就会在打开历史记录时弹窗。恢复逻辑先把 20 写入提醒记录，再把 21 交给同一个费用更新函数。这样既能刷新账单，也不会追发旧提醒。',
        '这里实现的是界面提醒。若产品要求到达预算立即停止新请求，还需要在发起请求的路径上另行检查额度。',
      ],
      evidence: ['restore', 'update'],
    },
  ],
  verification: {
    input: '按顺序输入（预算，累计费用）为 (5, 6)、(20, 19)、(20, 21)、(10, 22)，每次弹窗后按回车。',
    assertion: '屏幕依次有、无、有、无告警。由赋值语句推导记忆值依次为 5、5、20、20。',
    result: '静态核对 d7b2328 的费用更新、恢复顺序和四个屏幕断言。单测没有直接断言内部记忆值。',
    limit: '未运行上游 TUI 测试。等值点与恢复示例由代码推导，未验证计价准确性或后台限额。',
  },
  invariants: [
    '连续处理当前线程的费用更新时，告警记录只在触发更高额度提醒时前进。',
    '恢复线程会重新计算告警记录，不能沿用上一个线程的最高额度。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-278 (d7b2328)',
      url: 'https://github.com/langchain-ai/deepagents/commit/d7b2328e1459bfb8ccafe9f427fcf9e39d6279a0',
      change: '【T-278 首次建立】拆解 DeepAgents「已经弹过预算告警，提高上限后为何还要在新上限再弹？」的固定提交实现与对照测试边界（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: 'T-278 纠错 (d7b2328)',
      url: 'https://github.com/langchain-ai/deepagents/commit/d7b2328e1459bfb8ccafe9f427fcf9e39d6279a0',
      change: '移除误引的注释词，补齐费用比较、恢复逻辑及调低上限的断言。',
    },
  ],
  engineeringChecklist: [
    '把恰好等于阈值和刚超过阈值分为两个用例。',
    '覆盖调高、调低和恢复已超限线程，分别断言弹窗次数。',
    '切换线程后补发上一线程带标识的账单，检查当前提示未受影响。',
  ],
  relatedLessonIds: ['evals-and-verification', 'context-engineering'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
