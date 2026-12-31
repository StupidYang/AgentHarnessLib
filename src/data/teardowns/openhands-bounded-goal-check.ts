import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openhands-bounded-goal-check',
  repo: "OpenHands/software-agent-sdk",
  repoUrl: "https://github.com/OpenHands/software-agent-sdk",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "8a957473f6262b1ff4cc79211c02b668bf7e7cba",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "助手说完成了，谁能让 OpenHands 的持续目标停止？",
  subtitle: "将完成动作、评估判断与续跑预算分开。",
  domain: '执行循环',
  mechanisms: ['终止条件', '结果校验', '预算分配'],
  scenarios: ['判断任务是否完成', '控制调用成本'],
  difficulty: "进阶",
  readMinutes: 5,
  oneLiner: "`build x` 的第一轮已经发出 finish。若评估依然说产物没到要求，目标循环会尝试一轮修正。若输入被钩子拦下，或者循环没有预算，则不能把模型的完成宣称当作一次成功执行。",
  keyFindings: [
    "评估只在一次实际 attempt 结束并仍对准同一分支时执行。",
    "`finish` 是尝试结束边界；评估仍可返回 Continue。最后一步 finish 也会被评估。",
    "再次尝试前预算会重查，Continue 不保证下一轮可启动。"
  ],
  sourceFiles: [
    {
      id: "run",
      path: "openhands-sdk/openhands/sdk/conversation/goal/runner.py",
      symbol: "_run_local_goal",
      lines: [
        88,
        169
      ],
      role: "检查状态与预算，冻结尝试边界，评估后决定是否下一轮"
    },
    {
      id: "judge",
      path: "openhands-sdk/openhands/sdk/conversation/goal/runner.py",
      symbol: "evaluate_judge",
      lines: [
        334,
        354
      ],
      role: "裁判读取实际分支，结果区分 complete 与 capped"
    },
    {
      id: "block",
      path: "tests/sdk/conversation/goal/test_runner.py",
      symbol: "test_blocked_goal_prompt_cannot_complete_without_work",
      lines: [
        55,
        76
      ],
      role: "输入被钩子拦下时不发该轮模型请求和评估"
    },
    {
      id: "finish",
      path: "tests/sdk/conversation/goal/test_runner.py",
      symbol: "test_goal_checks_a_finish_on_the_last_step",
      lines: [
        155,
        216
      ],
      role: "最后一步 finish 仍评估，核迭代上限的 capped"
    },
    {
      id: "context",
      path: "tests/sdk/conversation/goal/test_runner.py",
      symbol: "attempt_events",
      lines: [
        235,
        262
      ],
      role: "传的是本次新增事件，不把上轮响应当变化"
    },
    {
      id: "budget",
      path: "tests/sdk/conversation/goal/test_runner.py",
      symbol: "test_budget_prevents_continuation",
      lines: [
        396,
        413
      ],
      role: "评估建议继续而预算阻止下一次执行"
    }
  ],
  sections: [
    {
      heading: "finish 只证明这次尝试到达边界",
      body: [
        "目标循环先送入目标，并记下当前分支的起点。尝试结束后核起点仍在可见路径，期间没换用户输入、导航或暂停，才把该次新增的事件交给本地评估。Judge 模式从活跃分支审查结果。测试让第一轮答完后仍评为未完成，循环再发修正，下一轮满足才 `complete`。即使 finish 恰在最后允许的 Agent 步发生，测试也要求裁判仍收到一次评估机会。"
      ],
      evidence: [
        "run",
        "judge",
        "finish",
        "context"
      ]
    },
    {
      heading: "没发生的尝试，不能拿上轮话补成成功",
      body: [
        "如果输入钩子拦下目标，测试要求执行模型和 Judge 都零次。如果拦的是评估后的修正，次数仍停在 1。另一组评估返回 Continue 的同时将预算置零，循环进下一轮前返回 `capped, budget, 1`。未达标与用完预算是可区分结果。",
        "这里的评估接口允许应用提供能检查真实产物的本地判据，测试用固定 Judge 回复和状态切换建立时序。它可以约束何时作评估，不保证某条 Judge 回复就是业务验收事实。"
      ],
      evidence: [
        "run",
        "block",
        "budget"
      ]
    }
  ],
  verification: {
    input: "假模型 finish、Judge 通过或拒绝、输入钩子拒绝本轮，及 Continue 前预算置零的对照。",
    assertion: "只有已结算的尝试进入评估，末步 finish 仍评估。预算不足后结束 capped，迭代仍为一次。",
    limit: "未验证生产 Judge 判断、真实项目产物及供应商费用。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "继续评估的分支与执行尝试必须一致。",
    "每轮启动前重查预算，历史模型文本不替代新的完成判断。"
  ],
  engineeringChecklist: [
    "把 Finish、失败的验收和预算不足分别当作三个检查点，同时记录工具、执行模型及裁判次数。",
    "用钩子阻断首次目标与后续修正两次实验，检查被阻断的尝试是否完全没有请求。"
  ]
};

export default teardown;
