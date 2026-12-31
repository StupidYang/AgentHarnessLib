import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openviking-superagent-sender-context',
  repo: 'volcengine/OpenViking',
  repoUrl: 'https://github.com/volcengine/OpenViking',
  language: 'JavaScript',
  subsystem: 'memory',
  commitSha: '5b363f47d7f5ca59fd0cd1bcd98d75a9514d3bf0',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: 'OpenViking 群聊省去重复上下文后，哪些信息需要重发？',
  subtitle: '用身份约束偏好引用，用压缩通知重置历史补齐窗口',
  domain: '上下文工程',
  mechanisms: ['身份绑定', '上下文注入', '版本校验'],
  scenarios: ['历史重复或丢失', '记忆过期或串用'],
  difficulty: '进阶',
  readMinutes: 3,
  oneLiner: '甲连续发三条消息，乙跟着发来一条，碰巧与甲同名、偏好也相同。模型可以省下甲的第二份说明，乙仍需要自己的绑定。',
  keyFindings: [
    '相同发送者的连续消息才能引用之前完整投递的偏好块。',
    '没有发送者绑定的插入消息会打断复用链，避免偏好跨输入延续。',
    '压缩通知来自当前后端时重置历史补齐；未承诺可靠通知的 driver 继续补少量历史。',
  ],
  sourceFiles: [
    {
      id: 'binding',
      path: 'superagent/packages/daemon/src/runtime-input.mjs',
      symbol: 'composeTurnInput',
      lines: [122, 161],
      role: '按当前发送者、revision 和原始行控制偏好引用及清空标记。',
    },
    {
      id: 'speaker-test',
      path: 'superagent/packages/daemon/test/ov-recall.test.mjs',
      symbol: 'sender references require a contiguous',
      lines: [578, 604],
      role: '相同名字和文本，分别变更发送者、连接器、租户或插入通知。',
    },
    {
      id: 'handoff-test',
      path: 'superagent/packages/daemon/test/agent-runtime.test.mjs',
      symbol: 'restores preferences on the first handoff batch',
      lines: [2029, 2052],
      role: '运行时切换成功或失败后的首次交接重新携带偏好。',
    },
    {
      id: 'padding',
      commitSha: '485e8543dc903be8f0d49bc707685ec99d39bf50',
      path: 'superagent/packages/daemon/src/runtime-input.mjs',
      symbol: 'ContextPadding',
      lines: [365, 421],
      role: '按冷启动、返回和可依赖压缩通知的同 scope 连续输入决定历史下限。',
    },
    {
      id: 'reset',
      commitSha: '485e8543dc903be8f0d49bc707685ec99d39bf50',
      path: 'superagent/packages/daemon/src/daemon.mjs',
      symbol: 'onContextCompacted',
      lines: [417, 421],
      role: 'daemon 收到有效通知时重置补齐状态。',
    },
    {
      id: 'backend',
      commitSha: '485e8543dc903be8f0d49bc707685ec99d39bf50',
      path: 'superagent/packages/daemon/src/agent-runtime.mjs',
      symbol: 'source.backend',
      lines: [169, 178],
      role: '替换 runtime 后过滤旧后端延迟上报。',
    },
    {
      id: 'compaction-test',
      commitSha: '485e8543dc903be8f0d49bc707685ec99d39bf50',
      path: 'superagent/packages/daemon/test/agent-runtime.test.mjs',
      symbol: 'ignores background compaction from a replaced backend',
      lines: [1485, 1495],
      role: '被替换和当前后端分别发通知，只有当前后端令 reset 计数增加。',
    },
    {
      id: 'history-test',
      commitSha: '485e8543dc903be8f0d49bc707685ec99d39bf50',
      path: 'superagent/packages/daemon/test/runtime-input.test.mjs',
      symbol: 'keeps all new lines',
      lines: [220, 237],
      role: '补齐下限之外仍保留实际新收到的多行消息。',
    },
  ],
  sections: [
    {
      heading: '先问这条文本是谁发的',
      body: [
        '甲的首条输入写入完整 sender 偏好块。紧接着的第二条改了显示名，若发送者键和偏好文本仍一致、revision 没变，就引用第一条的 message_id。第三条同样引用那个带完整文本的行，避免跟着一连串间接引用回溯。对照中把同名同文字消息换成其他发送者、连接器或租户，完整偏好块会重新出现。插入没有偏好绑定的通知会丢掉之前的引用键，下一位发送者需要重新建立绑定。',
        '切换运行时的测试也在首个交接批次重新带上完整偏好，再由后两条引用它。看到某句偏好出现在旧输入里，无法据此把它当作随后每条群消息都共享的设置。',
      ],
      evidence: [
        'binding',
        'speaker-test',
        'handoff-test',
      ],
    },
    {
      heading: '同一个群，模型还能不能看见之前投过的行',
      body: [
        '另一固定版本处理历史补齐。冷 scope 的下限为 5，回到近期 scope 下限为 2。只有近期、连续且 driver 承诺可靠上报压缩时，下限才降到 0。下限为 0 时仍可补本次新增的记录；catchUp 同时接收 20 行上限。测试用两个暂存行和随后八个暂存行，确认下限为 2 时不会把实际新增的八行裁成两行。',
        '当前后端真正报告压缩时，daemon 清空补齐状态，下一条按冷 scope 取历史。若刚替换了后端，旧进程之后发出的回调不能重置新进程的补齐状态。两条断言分别覆盖回调过滤和块行数，未合成一个真人聊天、真实模型压缩的端到端实验。',
      ],
      evidence: [
        'padding',
        'reset',
        'backend',
        'compaction-test',
        'history-test',
      ],
    },
  ],
  verification: {
    input: '相同偏好文本配同/异发送者与中断通知；独立对照当前和被替换后端的压缩通知，以及下限 2 时的 8 条新历史。',
    assertion: '同一有身份发送者引用原块；身份变化重新投递；只有当前后端触发 reset，新历史行数继续按实际新增。',
    result: '仅静态核对两个固定版本的输入组装、回调与回归断言，未本地执行。',
    limit: '未验证模型按引用正确理解上下文、各厂 driver 都能发出压缩通知或召回质量改善。',
  },
  invariants: [
    '偏好引用的安全范围是相同身份、相同内容、可引用原行。',
    '历史补齐下限控制旧历史回填，实际新行另按批次与上限约束。',
  ],
  engineeringChecklist: [
    '放两条同名同文本但不同 tenant 的消息，逐条核对完整 sender 块与引用数量。',
    '替换后端后分别触发旧、新回调，再用同一 scope 的新行数核对补齐重置。',
  ],
};

export default teardown;
