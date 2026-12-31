import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deepagents-talon-outcome-owner',
  repo: 'langchain-ai/deepagents',
  repoUrl: 'https://github.com/langchain-ai/deepagents',
  language: 'Python',
  subsystem: 'subagent',
  commitSha: '88312bb631aa40884a8be4870c14bb0750942b92',
  analyzedDate: '2026.12',
  sortOrder: 20261217,
  title: 'DeepAgents Talon 把“结果归属”写进主代理与 Planner 的系统提示，这算运行时权限拦截吗？',
  subtitle: '拆解 `OUTCOME_OWNERSHIP_INSTRUCTIONS` 的提示词装配边界：主代理交付承诺结果、Planner 编排唤醒，以及提示词约束与硬权限的区别。',
  domain: '多智能体协作',
  mechanisms: ['上下文注入', '任务交接'],
  scenarios: ['判断任务是否完成', '子任务协作异常'],
  difficulty: '入门',
  readMinutes: 6,
  oneLiner:
    '主代理（Main）、计划者（Planner）和 Worker 协作完成一项委派任务。很多人看到 `test_outcome_ownership.py` 会以为代码里做了硬性的结果发布权限拦截——读完固定提交源码会发现，这里真正落地的其实是系统提示词的角色隔离装配，而不是运行时权限闸门。',
  keyFindings: [
    '`OUTCOME_OWNERSHIP_INSTRUCTIONS` 是一段共享的系统提示词常量，强调“委派转移执行权，不转移结果责任”，且同时注入到 Main 与 Planner 的系统提示中（各恰好出现一次）。',
    '角色分工通过提示词装配隔离：无论用户是否覆盖自定义 `system_prompt` 或 `AGENTS.md`，Main 的 `_resolve_system_prompt()` 都会拼入“交付承诺结果（`Deliver promised results`）”，而 `planner_system_prompt()` 只拼入编排与唤醒纪律（`A wake is not a substitute`），两者互不越界。',
    '固定提交的 `test_outcome_ownership.py` 仅断言两段系统提示字符串是否包含/排除了对应指令，**并未**测试运行时拦截 Planner/Worker 发布结果，也没有测试真实多轮模型交接——提示词归属声明不能等同于硬访问控制或端到端可靠交付。',
  ],
  sourceFiles: [
    {
      id: 'ownership-const',
      path: 'libs/talon/deepagents_talon/planner.py',
      symbol: 'OUTCOME_OWNERSHIP_INSTRUCTIONS',
      lines: [732, 741],
      role: '定义共享的结果归属指令：要求跟进下一步授权动作、核验委派结果并尊重审批闸门（“准备权限不等于发布权限”）。',
    },
    {
      id: 'planner-prompt',
      path: 'libs/talon/deepagents_talon/planner.py',
      symbol: 'planner_system_prompt',
      lines: [782, 832],
      role: '拼装 Planner 专用编排提示词：包含共享归属指令与 `A wake is not a substitute`，不含 Main 的最终结果交付条款。',
    },
    {
      id: 'main-prompt',
      path: 'libs/talon/deepagents_talon/runtime.py',
      symbol: '_resolve_system_prompt',
      lines: [1997, 2031],
      role: '拼装主代理系统提示词：在自定义 prompt 或 `AGENTS.md` 之后固定追加 `OUTCOME_OWNERSHIP_INSTRUCTIONS` 与 `Deliver promised results`。',
    },
    {
      id: 'test-ownership',
      path: 'libs/talon/tests/unit_tests/test_outcome_ownership.py',
      symbol: 'test_ownership_survives_custom_prompts_without_crossing_roles',
      lines: [16, 36],
      role: '对照默认 `AGENTS.md` 与自定义 `system_prompt` 两种情况，断言共享归属段各出现一次且 Main/Planner 角色专属语句互不串台。',
    },
  ],
  diagramTitle: 'Talon 结果归属的真实落点：系统提示词角色装配（非运行时权限闸门）',
  diagramCaption: 'Main 与 Planner 共享结果责任基线，但交付话术与唤醒纪律严格分离；硬发布控制仍需依赖工具级审批闸门。',
  diagramSvg: `<svg viewBox="0 0 820 250" width="820" height="250" role="img" aria-label="Talon 结果归属的系统提示词角色装配">
  <rect x="1" y="1" width="818" height="248" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="16" y="18" width="224" height="168" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="128" y="46" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">共享归属基线</text>
  <text x="128" y="76" font-size="11.5" text-anchor="middle" fill="var(--text)">OUTCOME_OWNERSHIP</text>
  <text x="128" y="102" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">委派转移执行，不转移责任</text>
  <text x="128" y="128" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">准备权限 ≠ 发布/部署权限</text>
  <text x="128" y="156" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">两端各恰好出现 1 次</text>

  <path d="M244 62h24m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M244 142h24m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="272" y="18" width="532" height="76" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="288" y="42" font-size="12.5" font-weight="700" fill="var(--accent)">Main（DeepAgentRuntime._resolve_system_prompt）</text>
  <text x="288" y="64" font-size="11.5" fill="var(--text)">包含：自定义 prompt / AGENTS.md + 共享归属 + "Deliver promised results"</text>
  <text x="288" y="84" font-size="11.5" fill="var(--text-secondary)">排除：不含 Planner 的 "A wake is not a substitute" 编排唤醒指令</text>

  <rect x="272" y="108" width="532" height="78" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="288" y="132" font-size="12.5" font-weight="700" fill="var(--accent)">Planner（planner_system_prompt）</text>
  <text x="288" y="154" font-size="11.5" fill="var(--text)">包含：共享归属 + "A wake is not a substitute" + 经 task 委派给 Worker</text>
  <text x="288" y="174" font-size="11.5" fill="var(--text-secondary)">排除：不含 Main 的 "Deliver promised results" 交付条款</text>

  <rect x="16" y="200" width="788" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="223" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">边界提醒：test_outcome_ownership.py 只测提示词字符串拼装，不代表代码层拦截了 Planner/Worker 的写操作。</text>
</svg>`,
  sections: [
    {
      heading: '先纠正一个直觉：这里测的是提示词角色隔离，不是代码级发布权限',
      body: [
        '在多 Agent 系统里，一个典型故障是“责任真空”：主代理把任务扔给 Planner，Planner 再拆给 Worker，结果 Worker 只报了个中间进度，或者 Planner 排了个定时唤醒（wake）就停下来，谁也没有把最终结果核验并交给用户。另一种相反的故障则是自定义 `system_prompt` 把框架自带的协作规则整个覆盖掉，或者把主代理与 Planner 的职责写混。',
        '核对固定提交 `88312bb6` 的 `planner.py`、`runtime.py` 与 `test_outcome_ownership.py` 可以确认：Talon 这一层并不是给“谁能发布最终结果”加了运行时鉴权拦截器，而是把结果归属规则收敛成系统提示词常量 `OUTCOME_OWNERSHIP_INSTRUCTIONS`，并在主代理与 Planner 两套提示词装配函数里强约束角色边界。',
      ],
      evidence: ['ownership-const', 'test-ownership'],
    },
    {
      heading: 'Main 与 Planner 各自拼了什么，如何防止自定义 prompt 冲掉基线',
      body: [
        '`DeepAgentRuntime._resolve_system_prompt()` 会先取显式传入的 `system_prompt` 或工作区里的 `AGENTS.md`，随后把 `OUTCOME_OWNERSHIP_INSTRUCTIONS`、面向主代理的交付要求（`"Deliver promised results, including verified links, without waiting for unrelated checks. Distinguish what is delivered from what remains pending."`）、进度汇报等级和外部编码交接说明依次拼在后面。这样即使调用方传入了自定义提示词，主代理的结果交付纪律也不会丢失。',
        '另一边，`planner_system_prompt()` 只面向持久化编排图：同样插入一次 `OUTCOME_OWNERSHIP_INSTRUCTIONS`，但角色条款换成 `"A wake is not a substitute for progress. Initiate available work before scheduling a follow-up."`，明确要求 Planner 维护 `GOALS.md` 并通过 `task` 把具体执行委派给 Worker。上游单测 `test_ownership_survives_custom_prompts_without_crossing_roles` 用 `custom=None`（走 `AGENTS.md`）和 `custom="Custom assistant instructions"` 两组输入断言：共享归属段在两边各出现恰好 1 次，`"Deliver promised results"` 只出现在 Main，`"A wake is not a substitute"` 只出现在 Planner。',
      ],
      evidence: ['main-prompt', 'planner-prompt', 'test-ownership'],
    },
    {
      heading: '提示词归属的边界：什么情况下绝对不能只靠它',
      body: [
        '把归属纪律写进系统提示词有两个明确收益：一是防止用户自定义 prompt 误删协作契约，二是避免 Main 和 Planner 互相抢活或互相推诿。但必须清醒区分“提示词软约束”和“运行时硬控制”。',
        '即使提示词里写了 `"permission to prepare is not permission to publish or deploy"`，如果某个 Worker 或 Planner 实际挂载了对外发布/部署工具且没有工具级审批拦截，模型在长上下文压力下依然可能越权调用。换句话说，`test_outcome_ownership.py` 证明的是“提示词拼装不串台、不被自定义覆盖”，并不证明端到端执行一定按归属交付，也不能替代工具白名单和审批闸门。',
      ],
      evidence: ['ownership-const', 'test-ownership'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装 `deepagents_talon` 依赖运行 pytest；结论基于固定提交 `88312bb6` 的 `planner.py`、`runtime.py` 与 `test_outcome_ownership.py` 静态核对。工具级审批闸门位于运行时其他路径，不在该单测覆盖范围内。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `88312bb6` 的 `test_outcome_ownership.py`：在含 `AGENTS.md` 的临时目录分别以 `system_prompt=None` 与 `system_prompt="Custom assistant instructions"` 构造 `DeepAgentRuntime`，对照 `_resolve_system_prompt()` 与 `planner_system_prompt()` 的输出。',
    assertion:
      'Main 提示词以自定义内容或 `AGENTS.md` 开头；`OUTCOME_OWNERSHIP_INSTRUCTIONS` 在 Main 与 Planner 中各出现 1 次；`"Deliver promised results"` 仅在 Main 出现，`"A wake is not a substitute"` 仅在 Planner 出现。',
    result:
      '本轮未在本地安装 `deepagents_talon` 依赖运行 pytest；结论基于固定提交 `88312bb631aa40884a8be4870c14bb0750942b92` 源码与测试文件的静态核对，并通过 `npm run check:sources` 在线校验全部 4 条引用路径、行号与符号文本。',
    limit:
      '该测试仅验证系统提示字符串拼接，未启动真实模型、未运行 Worker 实际交接，也未验证运行时工具权限或发布审批拦截。',
    command:
      '在 deepagents 仓库的 libs/talon 目录安装测试依赖后运行：pytest -q tests/unit_tests/test_outcome_ownership.py',
  },
  invariants: [
    '无论是否提供自定义 `system_prompt`，Main 的系统提示始终追加一次 `OUTCOME_OWNERSHIP_INSTRUCTIONS` 与结果交付条款。',
    'Planner 的系统提示始终包含一次 `OUTCOME_OWNERSHIP_INSTRUCTIONS` 与唤醒纪律，但不混入 Main 的最终交付条款。',
    '提示词中的结果归属声明属于软约束，不能替代工具级权限隔离与发布审批闸门。',
  ],
  codeExcerpts: [
    {
      title: '按角色拼装系统提示并防止自定义覆盖',
      lang: 'python',
      code: `main_prompt = "\\n\\n".join([
    custom_or_agents_md,
    OUTCOME_OWNERSHIP_INSTRUCTIONS,
    "Deliver promised results, including verified links...",
])

planner_prompt = PLANNER_TEMPLATE.format(
    ownership=OUTCOME_OWNERSHIP_INSTRUCTIONS,  # 含 "A wake is not a substitute"，不含 Main 交付句
)`,
      caption: '本站简化代码，展示 Talon 如何在 Main 与 Planner 之间共享归属基线同时隔离角色专属指令。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.17',
      ref: '88312bb',
      url: 'https://github.com/langchain-ai/deepagents/commit/88312bb631aa40884a8be4870c14bb0750942b92',
      change: '将 `OUTCOME_OWNERSHIP_INSTRUCTIONS` 固化到 Main 与 Planner 的系统提示装配流程中，并用单测约束角色专属指令互不越界。',
    },
  ],
  engineeringChecklist: [
    '多 Agent 框架允许用户自定义 `system_prompt` 或 `AGENTS.md` 时，把不可丢弃的协作/安全基线拼在固定装配层，避免被业务提示词整体覆写。',
    '给主代理、Planner、Worker 写系统提示回归测试，检查角色专属语句不会互相串台或重复拼接。',
    '涉及外部发布、部署或写操作权限时，务必在工具注册与调用层做硬拦截，不要仅靠系统提示词里的“归属声明”兜底。',
  ],
  relatedLessonIds: ['multi-agent-and-harness2', 'project-context-skills'],
  relatedArticleIds: ['anthropic-multi-agent-research', 'openai-harness-engineering'],
};

export default teardown;
