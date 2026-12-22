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
  subtitle: '拆解 `subagent-completion-admission.store.ts`：原子提交队列与原生 owner、对账已消费待办，并在暂时数据库失败时保留未送达状态。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '子任务完成提醒已经写入历史或队列、但待办结算标记还没来得及写回时，重试若直接重发就会把同一条完成通知送两遍；OpenClaw 在 `subagent-completion-admission.store.ts` 中通过原子提交队列与 owner、在原作用域内对账已消费待办，防止重放重写同时保留暂时失败时的未送达态。',
  keyFindings: [
    '`subagent-completion-admission.store.ts`（`a1268eb4` L76-220）引入 `SubagentCompletionSourceChangedError`、`SubagentRequesterWakeProgressChangedError` 与 `canSettleChildStatus`，在结算完成提醒前校验原作用域与源状态未漂移。',
    '`subagent-completion-admission.store.test.ts`（L178-245）对照三类关键路径：① 已确认的旧推断保持惰性而不误结算；② 对账已被消费的待办历史结果（`reconciles an already-consumed pending history result`）；③ 原子提交队列与原生 owner，重放时直接确认而不重复写入。',
    '该对账保证的是存储与准入层的不重复写入，不能外推声称所有外部第三方通知渠道本身具备幂等性。',
  ],
  sourceFiles: [
    {
      id: 'openclaw-completion-admission',
      path: 'src/agents/subagents/completion/subagent-completion-admission.store.ts',
      symbol: 'canSettleChildStatus',
      lines: [169, 225],
      role: '校验子任务完成状态目标与可结算条件，配合源变更错误在原作用域内完成对账与防重。',
    },
    {
      id: 'test-openclaw-completion-admission',
      path: 'src/agents/subagents/completion/subagent-completion-admission.store.test.ts',
      symbol: 'reconciles an already-consumed pending history result',
      lines: [178, 245],
      role: '对照已消费待办对账、原子提交队列与原生 owner，以及重放时确认而不重写。',
    },
  ],
  sections: [
    {
      heading: '先对账原作用域再决定是否补发，避免完成提醒双发',
      body: [
        '在“写提醒”和“结清待办”两步之间如果发生进程崩溃或暂时数据库失败，重试路径必须先回答一个问题：上一次写提醒到底有没有成功消费掉？如果没有对账机制，重试就会把同一条完成通知再次写入或推给父会话。',
        'OpenClaw 在 `subagent-completion-admission.store.ts` 中原子提交队列与原生 owner，并在重试入口先在原作用域内对账已消费的待办历史结果：已消费则直接确认结清、不再重写；若遇到暂时数据库失败则保留未送达状态待后续重试（`a1268eb4` 静态核验；不声称所有外部通知渠道天然幂等）。',
      ],
      evidence: ['openclaw-completion-admission', 'test-openclaw-completion-admission'],
    },
  ],
  verification: {
    input: '固定提交 `a1268eb4` 的 `subagent-completion-admission.store.ts` 与测试：对照已消费待办、暂时数据库失败、重放与清理阶段。',
    assertion: '原作用域内对账已消费待办后重放不重写；队列与原生 owner 原子提交；暂时失败保留未送达状态。',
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
  ],
  engineeringChecklist: [
    '将“写入通知队列”与“记录 owner/待办进度”纳入同一原子事务，并对重试入口增加已消费对账。',
    '为暂时数据库失败与重放分别写测试，区分本地存储防重与外部通道幂等。',
  ],
  relatedLessonIds: ['multi-agent-and-harness2', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-harness-long-running-apps'],
};

export default teardown;
