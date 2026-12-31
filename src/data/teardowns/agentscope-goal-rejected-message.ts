import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentscope-goal-rejected-message',
  repo: 'agentscope-ai/agentscope',
  repoUrl: 'https://github.com/agentscope-ai/agentscope',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '98c8fcf7103ebb42ece6989675f14ff7e8f86430',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'AgentScope 拒绝不兼容新消息时，原来暂停的 Goal 会被一起丢掉吗？',
  subtitle: '新目标与正在等待的工具回复',
  domain: '执行循环',
  mechanisms: ['参数校验', '状态机', '断点恢复'],
  scenarios: ['运行中断后继续'],
  difficulty: '进阶',
  readMinutes: 2,
  oneLiner: '执行器或验证器还有待答调用时，新目标会在改写状态前被拒绝。检查执行器调用次数可以发现意外重跑。',
  keyFindings: [
    '`_check_new_goal()`（`_goal_pipeline.py` L155-164）明确注释 `"Reject new work before changing a pending goal or its budgets."`：只要当前管道已有挂起的 Goal，任何不合法的新 Goal 提交都会在改动任何预算或参与者状态前直接抛出 `ValueError`。',
    '在 `reply_stream()`（L235-255）恢复暂停态时，管道按当前究竟是 executor 还是 verifier 处于 `parked` 状态精准路由回复，不会在 verifier 等待时误重新唤醒 executor。',
    '`tests/pipeline_goal_test.py`（L889-1010）用 `test_rejected_goal_preserves_parked_executor` 与 `test_rejected_goal_skips_executor_while_verifier_waits` 分别覆盖两个暂停阶段：拒绝不兼容消息后，原暂停的 Goal 状态与预算完整保留，后续合法恢复照常接续（不触发真实模型）。',
  ],
  sourceFiles: [
    {
      id: 'agentscope-goal-check-new',
      path: 'src/agentscope/pipeline/_goal_pipeline.py',
      symbol: '_check_new_goal',
      lines: [155, 170],
      role: '在修改任何挂起 Goal 或预算前先拒绝冲突的新 Goal 提交，保护既有暂停状态不被破坏。',
    },
    {
      id: 'agentscope-goal-parked-route',
      path: 'src/agentscope/pipeline/_goal_pipeline.py',
      symbol: 'reply_stream',
      lines: [235, 256],
      role: '根据当前处于 `parked` 的参与者（executor 或 verifier）路由恢复输入，拒绝无效输入时不误触另一参与者。',
    },
    {
      id: 'test-agentscope-goal-reject',
      path: 'tests/pipeline_goal_test.py',
      symbol: 'test_rejected_goal_preserves_parked_executor',
      lines: [889, 995],
      role: '分别在 executor 暂停与 verifier 等待时提交不兼容消息，验证拒绝新输入并完整保留原 Goal 状态。',
    },
  ],
  diagramTitle: 'AgentScope GoalPipeline：先校验再改状态，拒绝不兼容输入不损原暂停 Goal',
  diagramCaption: '校验发生在任何预算重置或状态清空之前；被拒消息不会覆盖 parked executor 或 parked verifier。',
  diagramSvg: `<svg viewBox="0 0 820 236" width="820" height="236" role="img" aria-label="AgentScope GoalPipeline 拒绝不兼容消息保留暂停态">
  <rect x="1" y="1" width="818" height="234" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="194" height="140" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="115" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">Goal 处于暂停态</text>
  <text x="115" y="84" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">A: executor parked</text>
  <text x="115" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">B: verifier waiting</text>
  <text x="115" y="132" font-size="11.5" text-anchor="middle" fill="var(--text)">收到不兼容新消息</text>

  <path d="M216 94h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="248" y="24" width="254" height="140" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="375" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">_check_new_goal() 入口拦截</text>
  <text x="375" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">在改动任何状态/预算前抛 ValueError</text>
  <text x="375" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">不重置 retry 预算</text>
  <text x="375" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">不误唤醒另一参与者</text>

  <path d="M506 94h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="538" y="24" width="264" height="140" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="670" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">原 Goal 完好无损</text>
  <text x="670" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">parked 句柄原样保留</text>
  <text x="670" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">verifier 等待时跳过 executor</text>
  <text x="670" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">后续合法回复正常续跑</text>

  <rect x="18" y="180" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="203" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">状态机强异常安全原则：校验永远先于任何原地状态变更（no partial mutation on reject）。</text>
</svg>`,
  sections: [
    {
      heading: '谁在等工具回复？',
      body: [
        '执行器已经交出结果，验证器却还在等一个工具回复。此时提交新目标，如果先清空上一轮状态，再通知调用者输入不合法，用户将无法继续原来的验证。',
        '`_check_new_goal` 依次查询执行器和验证器的待答调用。任一方仍在等待就抛出 `ValueError`。测试先让验证器暂停，再尝试新目标，并检查执行器收到的请求仍只有一次。这个计数比只检查异常更能发现错误的重新派发。',
      ],
      evidence: [
        'agentscope-goal-check-new',
        'agentscope-goal-parked-route',
        'test-agentscope-goal-reject',
      ],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content: '本轮未在本地安装 `agentscope` 依赖运行 pytest；结论基于固定提交 `98c8fcf7` 源码与单测静态核对，不涉及真实模型推理。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `98c8fcf7` 的 `_goal_pipeline.py` 与 `pipeline_goal_test.py`：在 executor 暂停与 verifier 等待两种状态下提交不兼容消息。',
    assertion:
      '不兼容消息被 `ValueError` 拒绝，原 Goal 状态与预算保持不变，verifier 等待时不重新执行 executor。',
    result:
      '本轮未在本地安装 `agentscope` 依赖运行 pytest；结论基于固定提交 `98c8fcf7103ebb42ece6989675f14ff7e8f86430` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 3 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 pytest，未覆盖跨进程持久化序列化后的异常恢复。',
    command:
      '在 agentscope 仓库安装测试依赖后运行：pytest -q tests/pipeline_goal_test.py -k "rejected_goal"',
  },
  invariants: [
    '拒绝不兼容新输入或未知回复 ID 时，不得修改既有挂起 Goal 的状态、预算或参与者暂停句柄。',
    '当 `verifier` 处于等待态时，恢复输入只能路由给 `verifier`，不得重新执行 `executor`。',
  ],
  codeExcerpts: [
    {
      title: '先校验再变更的强异常安全入口',
      lang: 'python',
      code: `def _check_new_goal(self) -> None:
    if self._has_pending_goal():
        raise ValueError("A goal is already parked; resume or abort it first.")
# 只有通过校验后才允许重置预算与绑定新 Goal`,
      caption: '本站伪代码，提炼 `_goal_pipeline.py` 在拒绝新输入时保护原暂停态的核心不变量。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: '98c8fcf',
      url: 'https://github.com/agentscope-ai/agentscope/commit/98c8fcf7103ebb42ece6989675f14ff7e8f86430',
      change: '在 `_goal_pipeline.py` 中强化 `_check_new_goal()` 写前校验，确保拒绝不兼容消息时不丢弃暂停中的 executor/verifier Goal 状态。',
    },
    {
      date: '2026.12.24',
      ref: '审校 98c8fcf7',
      url: 'https://github.com/agentscope-ai/agentscope/commit/98c8fcf7103ebb42ece6989675f14ff7e8f86430',
      change: '前置条件是任一参与者仍有待答工具调用，原稿将其扩大到所有无效消息。',
    },
  ],
  engineeringChecklist: [
    '写带暂停/恢复的多阶段 Agent 状态机时，把所有输入兼容性校验放在任何状态重置或计数清零之前。',
    '单测不仅要断言非法输入抛了异常，还要紧接着做一次合法恢复，证明原暂停状态完好无损。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'multi-agent-and-harness2'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
