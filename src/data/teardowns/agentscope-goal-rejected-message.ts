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
  subtitle: '拆解 `_goal_pipeline.py` 的 `_check_new_goal()`：先校验再改状态，无论执行器暂停还是 verifier 等待，拒绝新输入均完整保留原 Goal。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '当 `GoalPipeline` 正停在执行器（executor）等待用户输入或评审器（verifier）等待确认的暂停态时，如果调用方误提交了一条不兼容的新 Goal 消息，最怕的是代码先清空了旧 Goal 预算和暂停句柄再校验报错。AgentScope 在修改任何状态前先跑 `_check_new_goal()`，拒绝新输入并原封不动保留原暂停态。',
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
      heading: '为什么状态机入口必须遵守“先全量校验、再动原状态”',
      body: [
        '在由执行器（`executor`）和验证器（`verifier`）交替驱动的 `GoalPipeline` 里，任意一方都可能进入暂停态（`parked`）等待人类回复。如果外部在此时误传了一条开启新 Goal 的消息，或者携带了无法匹配的回复 ID，最危险的实现是“先把当前 goal 指针和重试预算清零，再检查输入合法性”——那样一次误调用就会把整个正在进行的长程目标直接弄丢。',
        '`_goal_pipeline.py` 通过 `_check_new_goal()`（L155-164）把所有前置校验挡在任何状态写入之前；`test_rejected_goal_preserves_parked_executor` 与 `test_rejected_goal_skips_executor_while_verifier_waits` 在无真实模型调用的确定性测试中证明：无论停在 executor 还是停在 verifier，拒绝不兼容输入后原 Goal 状态丝毫无损，且 verifier 等待阶段绝不会误重新运行 executor。',
      ],
      evidence: ['agentscope-goal-check-new', 'agentscope-goal-parked-route', 'test-agentscope-goal-reject'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装 `agentscope` 依赖运行 pytest；结论基于固定提交 `98c8fcf7` 源码与单测静态核对，不涉及真实模型推理。',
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
  ],
  engineeringChecklist: [
    '写带暂停/恢复的多阶段 Agent 状态机时，把所有输入兼容性校验放在任何状态重置或计数清零之前。',
    '单测不仅要断言非法输入抛了异常，还要紧接着做一次合法恢复，证明原暂停状态完好无损。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'multi-agent-and-harness2'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
