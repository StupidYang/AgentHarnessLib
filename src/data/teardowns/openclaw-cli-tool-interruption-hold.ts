import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-cli-tool-interruption-hold',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: '965bdc123603dbc0f7fe3ee479143b33caec89b2',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: 'OpenClaw 把纠正写进忙碌 CLI 后，哪条回执能证明它进了这一轮？',
  subtitle: '按管道写入、接纳、落盘和最终结果区分入站证据',
  domain: '会话与持久化',
  mechanisms: ['身份绑定', '取消传播', '结果校验'],
  scenarios: ['用户中途打断', '消息投递失败'],
  difficulty: '进阶',
  readMinutes: 3,
  oneLiner: '用户在工具执行期间发来“改用南仓”。宿主把它塞进 CLI 的标准输入，子进程仍然可以拒收。此时显示已写入合理，显示纠正已生效则太早。',
  keyFindings: [
    '原生 CLI 写入回调先于对该注入请求的接纳。',
    '等待工具持有一个短保护区时，用户中断可以延迟到最后一个保护释放。',
    '另一固定版的跨会话发送直接检查接收者历史，证明消息写到了忙碌 worker 的目标会话。',
  ],
  sourceFiles: [
    {
      id: 'wire',
      path: 'extensions/anthropic/cli.runtime.ts',
      symbol: 'async function injectInput',
      lines: [298, 339],
      role: '在宿主授权中登记 UUID，等管道写入后回调，再等原生开始或终态。',
    },
    {
      id: 'receipt',
      path: 'extensions/anthropic/cli.runtime.ts',
      symbol: 'command_lifecycle',
      lines: [445, 482],
      role: '按注入 UUID 处理接受与拒绝，结清后释放暂挂结果。',
    },
    {
      id: 'test',
      path: 'extensions/anthropic/cli-runtime.test.ts',
      symbol: 'reports written input before Claude settles it',
      lines: [905, 945],
      role: '覆盖四个终态、写入后拒绝及写入本身失败。',
    },
    {
      id: 'holds',
      path: 'packages/agent-core/src/tool-interruption.ts',
      symbol: 'let holds',
      lines: [68, 105],
      role: '可中断工具在嵌套保护结束后恢复中断资格。',
    },
    {
      id: 'interrupt',
      path: 'packages/agent-core/src/tool-interruption.ts',
      symbol: 'interrupt(timing',
      lines: [131, 145],
      role: '保护期间记下待触发中断；当前可中断项则立即触发。',
    },
    {
      id: 'worker',
      commitSha: '6b5222f83532446f8e838213ea1603f002dea0a0',
      path: 'src/agents/tools/sessions-send-tool.delivery.ts',
      symbol: 'onQueueAccepted',
      lines: [254, 307],
      role: '跨会话 steering 入队时重新检查来源及目标写入身份。',
    },
    {
      id: 'worker-test',
      commitSha: '6b5222f83532446f8e838213ea1603f002dea0a0',
      path: 'src/agents/openclaw-tools.sessions-steering.test.ts',
      symbol: 'saves a correction sent as the owner',
      lines: [182, 222],
      role: '发送会话与 worker 分开，检查 steered 回执及 worker 内的用户记录。',
    },
  ],
  sections: [
    {
      heading: '管道完成时，进程还有权拒绝',
      body: [
        'CLI 宿主为纠正分配 UUID。宿主放行并成功把对应请求写入管道后，立即调用 onInputWritten。之后仍等待同一 UUID 的原生生命周期事件。started 能解除等待；若直接来 completed 也解除；cancelled、discarded 或 refused 则拒绝仍在等的调用。此后如果还没清空其它注入及后台任务，已经产生的结果仍可暂挂。',
        '两组回归只改一个条件：进程接受写入但返回 refused，回调发生一次；提前毁掉 stdin，则没有写入回调，等待因 stdin is not writable 结束。另用四种终态检查成功与失败后最终结果都能继续释放。',
      ],
      evidence: [
        'wire',
        'receipt',
        'test',
      ],
    },
    {
      heading: '保护工具退出和交付纠正是两件事',
      body: [
        '同版通用工具控制允许在临界期暂时摘掉用于用户中断的 controller。符合当前中断时机的请求会记下待中断标志，最外层释放再触发。这个标志只控制工具何时停，无法证明纠正已经入历史。',
        '看另一个固定版的 sessions_send。主会话以 owner 身份向忙碌 worker 发送纠正，测试换了 sender 和 worker 两个会话标识，收到 steered 后还查 worker 目标历史，看到唯一一条正文 use the South warehouse。这里既验证了接收者确实写入，又与 CLI 的管道/事件测试各自独立。',
      ],
      evidence: [
        'holds',
        'interrupt',
        'worker',
        'worker-test',
      ],
    },
  ],
  verification: {
    input: '注入被拒和 stdin 失败的两个协议样本，四种注入终态；另让 owner 主会话向忙碌 worker 纠正一句。',
    assertion: 'refused 之前已记录写入；真正写失败不报告；worker 样本明确在接收会话历史读到纠正。',
    result: '仅静态核对两个固定版源码和回归断言，未本地执行。',
    limit: '未使用真实 Claude CLI、模型或 worker fleet。通用工具保护、原生 CLI 注入和跨会话 steering 分别核对。',
  },
  invariants: [
    '同一 UUID 的进程确认与管道回调分别表示不同阶段。',
    'held 期间的用户中断必须到保护完全退出才发给工具。',
  ],
  engineeringChecklist: [
    '同时采集写成功回调、CLI 原生 UUID 终态与最终结果释放时刻。',
    '从发送和接收两个会话里读用户历史，确认纠正落在接收目标。',
  ],
};

export default teardown;
