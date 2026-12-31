import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-memory-notes-each-compaction-cycle',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'memory',
  commitSha: '2ee1b6784e3c60cbeaaad827118546ab627af2ca',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: 'OpenClaw 在上下文换代后为什么还要再写一次记忆',
  subtitle: '依次核对记忆覆盖范围、落盘请求和后台等待时间',
  domain: '记忆系统',
  mechanisms: ['记忆更新', '缓存复用', '超时控制'],
  scenarios: ['记忆过期或串用', '控制调用成本'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '保存长期记忆时恰好又产生一份摘要，上一轮的成功只覆盖它开始时承诺的上下文。三个固定版本分别给出了周期、请求与时间边界。',
  keyFindings: [
    '落盘周期优先由会话上下文边界与既有计数决定，无摘要边界时沿用存储计数。',
    '兼容的记忆请求复用主对话前缀，执行工具许可仍按记忆计划收窄。',
    '后台记忆任务有进度时可以继续等，但仍受绝对上限约束。',
  ],
  sourceFiles: [
    {
      id: 'cycle',
      path: 'src/auto-reply/reply/agent-runner-memory.ts',
      symbol: 'resolveCycle',
      lines: [106, 153],
      role: '从 transcript 边界与历史计数确定本次落盘范围',
    },
    {
      id: 'cycle-tests',
      path: 'src/auto-reply/reply/agent-runner-memory.test.ts',
      symbol: 'does not cover a summary that lands while notes are being saved',
      lines: [606, 660],
      role: '并发摘要、规划耗尽和无摘要引擎',
    },
    {
      id: 'flush-caller',
      commitSha: '9ba37f9491c45bbdac79f60f7a011e67ed0d1ad4',
      path: 'src/agents/command/run-embedded-attempt.ts',
      symbol: 'reuseChatPrompt: recovery.reuseChatPrompt',
      lines: [281, 327],
      role: '重新确认会话轨迹后传递恢复预算、复用开关和本次请求的模型。'
    },
    {
      id: 'pin',
      commitSha: '9ba37f9491c45bbdac79f60f7a011e67ed0d1ad4',
      path: 'src/agents/embedded-agent-runner/run/memory-flush-prefix.ts',
      symbol: 'prepareMemoryFlushPrefix',
      lines: [12, 97],
      role: '固定同路线工具和提示前缀并收窄执行范围',
    },
    {
      id: 'pin-wire',
      commitSha: '9ba37f9491c45bbdac79f60f7a011e67ed0d1ad4',
      path: 'src/agents/embedded-agent-runner.memory-flush-prefix.test.ts',
      symbol: 'prompt_cache_key',
      lines: [277, 334],
      role: '比较普通、复用及冷启动请求和工具结果',
    },
    {
      id: 'stall',
      commitSha: '74901c0fc2f5e82ee333f0c94bd13fa69a3db345',
      path: 'src/auto-reply/reply/preflight-stall.ts',
      symbol: 'startMemoryFlushStallGuard',
      lines: [7, 75],
      role: '模型进度更新空闲上限，后台另设总时长',
    },
    {
      id: 'stall-tests',
      commitSha: '74901c0fc2f5e82ee333f0c94bd13fa69a3db345',
      path: 'src/auto-reply/reply/preflight-stall.test.ts',
      symbol: 'caps the background wait',
      lines: [178, 237],
      role: '模拟持续输出和队列的清理等待',
    },
  ],
  sections: [
    {
      heading: '先确认这次落盘覆盖到哪一代上下文',
      body: [
        '在 2ee1b678，预检读取当前 transcript 的上下文边界。如果存在边界，它和已经保存的计数共同标识本次落盘周期。上次已成功覆盖当前周期便跳过；没有摘要边界的引擎仍采用既有计数。',
        '回归在第一份记忆保存过程中落下一份摘要，下一次预检仍跑一次，记为另一个周期，此后才跳过。规划连续失败用例在同周期耗尽，再写入摘要后可以重新预检，且耗尽前没有实际调用记忆模型。',
      ],
      evidence: [
        'cycle',
        'cycle-tests',
      ],
    },
    {
      heading: '决定要写以后，再决定能不能复用上次发送内容',
      body: [
        '9ba37f94 处理一份独立的请求开销问题。嵌入式请求入口先重读当前会话并校验轨迹是否已变，再把恢复预算、目标模型和复用开关交给记忆流程。只有分离持久化的记忆请求拿到了匹配的历史边界、模型、harness、个人配置及工具策略，才可以沿用会话原有的 prompt 和工具声明，在其后附记忆写入指令。执行允许名单另按记忆计划求出。',
        '回归对照正常与复用请求的前缀、工具声明及缓存键，复用分支仍拒绝计划外工具，只写指定笔记。换模型或走溢出恢复时，固定测试里的冷请求工具只有 `read` 和 `write`，首条消息也变了。兼容分支同时断言缓存键、工具列表和消息前缀逐项相同。这是请求组装的证据，测试没有读取供应商缓存账单。',
      ],
      evidence: [
        'flush-caller',
        'pin',
        'pin-wire',
      ],
    },
    {
      heading: '后台笔记不能因为一直有输出就一直占住排队窗口',
      body: [
        '74901c0f 为后台记忆任务设置空闲超时与三个压缩窗口的单调时钟总上限。模型产生进度会留下语义进度并续空闲计时。排队回复得到覆盖剩余执行时间和清理宽限的等待期限，总上限到达后任务取消。',
        '把压缩超时设为 5 秒，每 4 秒送一次进展信号，仍在第 15 秒终止，外层等待只多留清理宽限。另一个测试在 60 秒总预算内向前或向后拨墙上时钟，退出仍按实际经过的 60 秒计算。这些断言针对后台维护，普通前台写入继续遵循空闲超时。',
      ],
      evidence: [
        'stall',
        'stall-tests',
      ],
    },
  ],
  verification: {
    input: '分别输入边写记忆边压缩、兼容或不兼容的记忆路线，以及持续输出的后台任务。',
    assertion: '第一组检查 completed/completed/skipped，第二组比对模型请求和可执行工具，第三组观察绝对上限及清理宽限。',
    result: '静态核对三个固定提交的实现和相关回归断言。',
    limit: '未运行上游测试，未验证真实供应商缓存命中率或后台排队延迟。',
  },
  invariants: [
    '成功覆盖只归于该记忆任务读取的上下文边界。',
  ],
  engineeringChecklist: [
    '并发回归要让摘要恰好落在记忆执行时。',
    '对比实际发出的前缀、工具声明、执行许可和写入目标。',
    '单独验证沉默与持续输出时的后台排队预算。',
  ],
  evolutionLog: [
    {
      date: '2026.12.31',
      ref: '9ba37f94',
      url: 'https://github.com/openclaw/openclaw/commit/9ba37f9491c45bbdac79f60f7a011e67ed0d1ad4',
      change: '同路由记忆任务在工具执行约束下复用可缓存前缀。',
    },
    {
      date: '2026.12.31',
      ref: '74901c0f',
      url: 'https://github.com/openclaw/openclaw/commit/74901c0fc2f5e82ee333f0c94bd13fa69a3db345',
      change: '给后台记忆写入增加绝对时间上限和清理期限。',
    },
  ],
};

export default teardown;
