import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-subagent-completion-delivery-reconciliation',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'subagent',
  commitSha: 'a1268eb4cc2a70d76830620a63e3269f291351f5',
  analyzedDate: '2026.12',
  sortOrder: 20261220,
  title: 'OpenClaw 完成提醒已写入但待办未结清，重试会不会再发？',
  subtitle: '一次提醒经过入队、消费与结清三个阶段',
  difficulty: '进阶',
  readMinutes: 2,
  oneLiner: '父会话已经收到子任务结果，结清标记却没写完。恢复时先查原作用域里的消费记录，才能判断是否需要再次投递。',
  keyFindings: ['提交请求一起携带队列项、预期状态与子任务信息。', '已消费结果可用于结清原来的交付记录。', '相同提交重放时，测试检查了队列和所有者是否保持不变。'],
  sourceFiles: [
    {
      id: 'openclaw-completion-admission',
      path: 'src/agents/subagents/completion/subagent-completion-admission.store.ts',
      symbol: 'canSettleChildStatus',
      lines: [207, 228],
      role: '核对运行归属与已消费状态',
    },
    {
      id: 'test-openclaw-completion-admission',
      path: 'src/agents/subagents/completion/subagent-completion-admission.store.test.ts',
      symbol: 'reconciles an already-consumed pending history result',
      lines: [202, 260],
      role: '已消费对账和重复提交',
    },
    {
      id: 'admit',
      path: 'src/agents/subagents/completion/subagent-completion-admission.store.ts',
      symbol: 'admitSubagentCompletion',
      lines: [448, 469],
      role: '队列与子任务记录共同提交',
    },
  ],
  sections: [
    {
      heading: '提醒已经入队，为什么重试还要先查原记录？',
      body: [
        '设父会话已经消费了子任务结果，但负责结清待办的进程随后退出。恢复时看到未结清标记就再发一次，会在父会话里制造重复提醒。',
        '提交路径把预期状态、子任务信息和队列项放入同一份写请求，回执按写入标识和运行标识解析。决定能否结算时还要检查当前记录是否仍属于预期的运行。',
        '测试分别覆盖历史结果已经消费和相同请求再次到达。前者应能把交付状态对账为已送达，后者确认已有结果且不重写队列或所有者记录。',
      ],
      evidence: ['openclaw-completion-admission', 'test-openclaw-completion-admission', 'admit'],
    },
  ],
  verification: {
    input: '固定提交 `a1268eb4` 的 `subagent-completion-admission.store.ts` 与测试：对照已消费待办、暂时数据库失败、重放与清理阶段。',
    assertion: '已消费的结果可结算，重复提交得到确认但不会重写已有队列与所有者。',
    result: '本轮未在本地安装 OpenClaw 依赖运行 Vitest；结论基于固定提交 `a1268eb4` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地测试，且不声称任意外部通知通道具备端到端幂等性。',
    command: '在 openclaw 仓库根目录安装依赖后运行：pnpm vitest run src/agents/subagents/completion/subagent-completion-admission.store.test.ts',
  },
  invariants: [
    '完成提醒队列与原生 owner 必须原子提交，重放时先在原作用域对账已消费待办再确认，不得重复写入。',
    '暂时数据库失败时必须保留未送达状态，不得提前标记完成或静默丢弃。',
  ],
  evolutionLog: [
    {
      date: '2026.12.20',
      ref: 'a1268eb',
      url: 'https://github.com/openclaw/openclaw/commit/a1268eb4cc2a70d76830620a63e3269f291351f5',
      change: '【T-156 首次建立】拆解 OpenClaw 子任务完成提醒准入存储的原作用域对账与重放防重机制（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 a1268eb4',
      url: 'https://github.com/openclaw/openclaw/commit/a1268eb4cc2a70d76830620a63e3269f291351f5',
      change: '重放确认不重写队列，补充提交入口的实际写入参数。',
    },
  ],
  engineeringChecklist: [
    '将“写入通知队列”与“记录 owner/待办进度”纳入同一原子事务，并对重试入口增加已消费对账。',
    '为暂时数据库失败与重放分别写测试，区分本地存储防重与外部通道幂等。',
  ],
  relatedLessonIds: ['multi-agent-and-harness2', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-harness-long-running-apps'],
};

export default teardown;
