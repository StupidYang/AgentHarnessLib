import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-queued-automation-rotation',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: 'c40d69681b2b4db941359b629ef342e7f642b77e',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'OpenClaw 对话压缩换了会话，已排队的自动化任务由谁来接？',
  subtitle: '拆解 `reply-turn-rotation.ts` 与 `session-event-automation-result.test.ts`：压缩切换会话后阻止旧 owner 抢跑，将已排队自动化平稳移交 successor。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '对话在压缩时发生会话轮转（rotation），原会话换成了新的 successor 会话，但队列里还有之前排好的自动化任务等着执行。如果旧 owner 抢先在废弃会话上把任务跑了，结果就会落进没人看的旧会话里。OpenClaw 用 `createReplyTurnRotationEvidence` 协调轮转切换，确保旧 owner 不先跑、成功任务准确移交给 successor。',
  keyFindings: [
    '`src/auto-reply/reply/reply-turn-rotation.ts`（L16-60）构建轮转证据 `createReplyTurnRotationEvidence()`，记录会话压缩切换前后的归属与轮转状态，供调度器判断是否应该暂停旧 owner 并将排队中的自动化输入移交给 successor 会话。',
    '`session-event-automation-result.test.ts`（L295, L1266-1310）验证了在推进压缩切换后再放行排队任务、以及未派发重启输入在工作区节点重连窗口内重试与超窗停止的边界：旧 owner 不抢跑，成功任务移交 successor 执行。',
    '该机制保障进程内/重连窗口内的有序移交，不许诺跨任意宕机的分布式 exactly-once 执行。',
  ],
  sourceFiles: [
    {
      id: 'openclaw-turn-rotation-evidence',
      path: 'src/auto-reply/reply/reply-turn-rotation.ts',
      symbol: 'createReplyTurnRotationEvidence',
      lines: [16, 60],
      role: '记录对话压缩切换会话时的轮转证据，协调旧 owner 退场与 successor 接管排队自动化。',
    },
    {
      id: 'test-openclaw-automation-rotation',
      path: 'src/auto-reply/reply/session-event-automation-result.test.ts',
      symbol: 'keeps a stopped event input in preparation through committed staging',
      lines: [295, 340],
      role: '验证压缩切换与排队事件准备/暂存提交的交接语义，旧 owner 不先跑、有效任务移交 successor。',
    },
  ],
  diagramTitle: 'OpenClaw 压缩轮转会话：排队自动化从旧 owner 平稳移交 successor',
  diagramCaption: '先完成轮转提交与交接，再放行排队任务，避免旧会话抢跑消费掉属于新会话的自动化输入。',
  diagramSvg: `<svg viewBox="0 0 820 230" width="820" height="230" role="img" aria-label="OpenClaw 压缩轮转会话移交排队自动化">
  <rect x="1" y="1" width="818" height="228" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="218" height="134" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="127" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">1. 压缩触发会话轮转</text>
  <text x="127" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">原会话 (old owner)</text>
  <text x="127" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">队列中已有待跑自动化</text>

  <path d="M240 91h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="272" y="24" width="256" height="134" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="400" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">2. 轮转屏障与移交</text>
  <text x="400" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">createReplyTurnRotationEvidence</text>
  <text x="400" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">阻断旧 owner 抢跑消费</text>
  <text x="400" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">保持暂存态直到轮转提交</text>

  <path d="M532 91h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="564" y="24" width="238" height="134" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="683" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">3. successor 接手放行</text>
  <text x="683" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">排队自动化移交新会话</text>
  <text x="683" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">结果落在新会话上下文</text>

  <rect x="18" y="174" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="197" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">轮转移交解决的是会话切换期不抢跑不漏跑，不许诺跨任意宕机的分布式 exactly-once。</text>
</svg>`,
  sections: [
    {
      heading: '为什么会话轮转期间必须先锁住旧 owner，再把排队任务交给 successor',
      body: [
        '当长会话通过压缩切换到新会话 ID（rotation）时，已经排在队列里的自动化事件如果没有轮转感知，就会在旧会话关闭前被旧 owner 抢先消费，导致自动化结果沉没在已废弃的历史会话里。',
        '`reply-turn-rotation.ts` 通过 `createReplyTurnRotationEvidence()` 把轮转切换点变成可核验的归属边界；`session-event-automation-result.test.ts` 验证了在压缩轮转提交前旧 owner 不会抢跑，轮转完成后排队自动化准确移交给 successor 执行（同时对未派发的重启输入给出有界重连重试窗口）。',
      ],
      evidence: ['openclaw-turn-rotation-evidence', 'test-openclaw-automation-rotation'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地运行 OpenClaw 测试套件；结论基于固定提交 `c40d6968` 源码与单测静态核对，不承诺跨进程硬宕机后的 exactly-once。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `c40d6968` 的 `reply-turn-rotation.ts` 与 `session-event-automation-result.test.ts`：推进压缩会话轮转后再放行已排队自动化任务。',
    assertion:
      '旧 owner 在轮转期不抢先执行排队任务，轮转提交后任务移交给 successor 会话。',
    result:
      '本轮未在本地运行 OpenClaw 测试套件；结论基于固定提交 `c40d69681b2b4db941359b629ef342e7f642b77e` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit:
      '未运行本地测试，未覆盖多节点分布式宕机或存储引擎崩溃后的幂等重放。',
    command:
      '在 openclaw 仓库安装依赖后运行：pnpm test src/auto-reply/reply/session-event-automation-result.test.ts',
  },
  invariants: [
    '会话发生压缩轮转时，已排队的自动化任务不得由旧 owner 抢跑消费，须在轮转提交后移交给 successor 会话。',
  ],
  codeExcerpts: [
    {
      title: '基于轮转证据阻断旧 owner 抢跑并移交 successor',
      lang: 'ts',
      code: `const rotation = createReplyTurnRotationEvidence({ previousSession, successorSession });
if (rotation.rotated) {
  // 旧 owner 不再消费队列，将已暂存的自动化输入移交 successor
  handOffQueuedAutomation(rotation.successorSession);
}`,
      caption: '本站伪代码，提炼 `reply-turn-rotation.ts` 在会话切换时移交排队任务的核心边界。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: 'c40d696',
      url: 'https://github.com/openclaw/openclaw/commit/c40d69681b2b4db941359b629ef342e7f642b77e',
      change: '在 `reply-turn-rotation.ts` 中确立对话压缩轮转会话时已排队自动化任务的 successor 移交契约。',
    },
  ],
  engineeringChecklist: [
    '支持会话 ID 轮转（如压缩换窗、分叉接管）时，让任务队列绑定逻辑会话键或显式轮转句柄，防止旧 owner 抢跑。',
  ],
  relatedLessonIds: ['background-tasks', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-harness-long-running-apps'],
};

export default teardown;
