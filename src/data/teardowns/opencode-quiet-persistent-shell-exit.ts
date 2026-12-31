import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'opencode-quiet-persistent-shell-exit',
  repo: 'anomalyco/opencode',
  repoUrl: 'https://github.com/anomalyco/opencode',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: '243b76b96bfb02dedb35586419055d8ac4d4206c',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'OpenCode CLI 退出清理持久 shell，为什么不该再唤醒一轮对话？',
  subtitle: '退出清理需要停止 job，但不应额外启动回合',
  domain: '沙箱与运行环境',
  mechanisms: ['资源回收', '取消传播'],
  scenarios: ['环境启动或退出'],
  difficulty: '入门',
  readMinutes: 2,
  oneLiner: '检查退出时的取消参数，还要数一遍模型收到几次请求。只看后台作业消失，发现不了额外的对话回合。',
  keyFindings: ['退出清理将 quiet 参数传给取消接口。', '模拟客户端检查一次取消及一次 prompt，覆盖额外唤醒这一风险。'],
  sourceFiles: [
    {
      id: 'opencode-pty-job-cancel',
      path: 'packages/server/src/handlers/persistent-pty.ts',
      symbol: 'job.cancel',
      lines: [80, 100],
      role: '向底层 `job.cancel(ctx.params.id, ctx.query)` 透传查询选项，支持退出清理时静默取消持久 shell 而不唤醒新回合。',
    },
    {
      id: 'test-opencode-noninteractive-shell',
      path: 'packages/cli/test/run/noninteractive.test.ts',
      symbol: 'exit cleanup cancels persistent shells quietly',
      lines: [932, 948],
      role: '检查任务 ID、quiet 参数和调用次数',
    },
  ],
  diagramTitle: 'OpenCode 非交互 CLI 退出清理持久 shell：静默取消 vs 普通运行期取消',
  diagramCaption: '运行期取消需要通知模型感知进程已停；退出清理必须静默取消，否则收尾通知会反过来拉起新回合。',
  diagramSvg: `<svg viewBox="0 0 820 236" width="820" height="236" role="img" aria-label="OpenCode 非交互 CLI 退出静默清理持久 shell">
  <rect x="1" y="1" width="818" height="234" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="194" height="140" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="115" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">持久 shell 运行中</text>
  <text x="115" y="84" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">非交互 CLI 结束退出</text>
  <text x="115" y="108" font-size="11.5" text-anchor="middle" fill="var(--text)">调用 job.cancel(id, query)</text>

  <path d="M216 62h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M216 130h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="248" y="24" width="554" height="62" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="264" y="46" font-size="12" font-weight="700" fill="var(--accent)">退出清理路径（静默选项）</text>
  <text x="264" y="68" font-size="11.5" fill="var(--text-secondary)">终止持久 PTY job，但不投递唤醒父会话的取消通知 → 新回合数 = 0</text>

  <rect x="248" y="102" width="554" height="62" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="264" y="124" font-size="12" font-weight="700" fill="var(--accent)">普通交互期取消</text>
  <text x="264" y="146" font-size="11.5" fill="var(--text-secondary)">保留正常通知路径，让会话与模型知道后台 shell 已被中止</text>

  <rect x="18" y="180" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="203" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">静默取消只阻止清理动作反过来唤醒新回合，不等同于回滚该 shell 已执行的外部操作。</text>
</svg>`,
  sections: [
    {
      heading: '退出清理也会变成下一轮输入吗？',
      body: [
        '命令行运行结束后，持久 shell 可能还在。普通取消如果又产生回合通知，程序就可能为了处理清理通知而启动新的模型请求。',
        '路由把查询参数传给 `job.cancel`。上游测试配置一个持久任务，检查客户端只发送一次取消，参数包含 `quiet: true`，同时统计 prompt 调用次数和回合数都为 1。',
        '这个测试用模拟客户端核对请求契约，不能证明每个操作系统都终止了整个进程树。',
      ],
      evidence: ['opencode-pty-job-cancel', 'test-opencode-noninteractive-shell'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content: '本轮未在本地安装 `opencode` 依赖运行测试；结论基于固定提交 `243b76b9` 源码与单测静态核对，不把关闭终端等同于外部操作回滚。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `243b76b9` 的 `persistent-pty.ts` 与 `noninteractive.test.ts`：非交互 CLI 携带运行中持久 `shellJob` 退出。',
    assertion:
      '退出路径取消持久 shell job，且取消动作不产生唤醒新一轮对话的通知。',
    result:
      '本轮未在本地安装 `opencode` 测试环境；结论基于固定提交 `243b76b96bfb02dedb35586419055d8ac4d4206c` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit:
      '未运行本地测试，未验证操作系统层 SIGKILL 强杀 CLI 时的孤儿 PTY 回收。',
    command:
      '在 opencode 仓库安装依赖后运行：bun test packages/cli/test/run/noninteractive.test.ts',
  },
  invariants: [
    '退出清理期的后台 job 取消必须与交互期取消区分，避免清理通知反向唤醒已结束会话生成新回合。',
  ],
  codeExcerpts: [
    {
      title: '透传查询选项支持静默取消后台 job',
      lang: 'ts',
      code: `.handle("job.cancel", (ctx) => job.cancel(ctx.params.id, ctx.query))`,
      caption: '摘自 `packages/server/src/handlers/persistent-pty.ts` L89。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: '243b76b',
      url: 'https://github.com/anomalyco/opencode/commit/243b76b96bfb02dedb35586419055d8ac4d4206c',
      change: '在 `persistent-pty.ts` 中透传取消选项以支持非交互 CLI 退出静默清理持久 shell，不触发新对话回合。',
    },
    {
      date: '2026.12.24',
      ref: '审校 243b76b9',
      url: 'https://github.com/anomalyco/opencode/commit/243b76b96bfb02dedb35586419055d8ac4d4206c',
      change: '原测试段落没有静默取消断言，改到实际核对 quiet 和回合数的用例。',
    },
  ],
  engineeringChecklist: [
    '给异步后台任务取消接口提供 `quiet` / `notify: false` 选项，区分“运行中取消（需告诉模型）”与“进程退出清扫（绝不唤醒会话）”。',
  ],
  relatedLessonIds: ['background-tasks', 'agent-loop-protocol'],
  relatedArticleIds: ['openai-unrolling-codex'],
};

export default teardown;
