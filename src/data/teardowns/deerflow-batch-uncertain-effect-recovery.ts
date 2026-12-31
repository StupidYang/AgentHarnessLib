import type { SourceTeardown } from '../../types';

export default {
  id: 'deerflow-batch-uncertain-effect-recovery',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'subagent',
  commitSha: 'd475e493c20517c16d94de1c8bca1dcd6c6121a9',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '子任务发出后进程崩溃，恢复时凭什么再执行一次？',
  subtitle: '把租约失效、外部效果和当前审批分开记录',
  domain: '任务调度',
  mechanisms: ['断点恢复', '锁与租约', '人工审批'],
  scenarios: ['运行中断后继续', '工具回执丢失'],
  difficulty: '专家',
  readMinutes: 5,
  oneLiner: '批任务中的写操作已经落在外部，worker 还没保存结果便退出。新进程能看到租约到期和派发意图，却不知道外部做到了哪一步。DeerFlow 的保守模式把它停在 `outcome_unknown`，审批重放也会保留类似的不确定性。',
  keyFindings: [
    "保守策略要显式选择，并按批次持久化；旧版及默认 retry 仍可自动重派。",
    "派发意图写入后，未确认的结果阻塞依赖与批后续，不受当前 retry 配置或 pause/resume 影响。",
    "重放时的新拒绝禁止本次工具执行并保留此前的授权证据，首次拒绝可以给出更确定的措辞。"
  ],
  sourceFiles: [
    {
      id: 'intent',
      path: 'backend/packages/harness/deerflow/persistence/subagent_batches/sql.py',
      symbol: 'mark_item_dispatch_started',
      lines: [
        1005,
        1028
      ],
      role: '已领取和派发意图持久化的分界'
    },
    {
      id: 'recover',
      path: 'backend/packages/harness/deerflow/persistence/subagent_batches/sql.py',
      symbol: 'dispatch_started_at',
      lines: [
        766,
        817
      ],
      role: '恢复来源与旧快照条件更新'
    },
    {
      id: 'repo',
      path: 'backend/tests/test_batch_conservative_recovery.py',
      symbol: 'test_dispatched_expiry_stays_unknown_and_blocks_dependencies_and_followup',
      lines: [
        134,
        209
      ],
      role: '比较未知、未派发、默认 retry 与已保存成功'
    },
    {
      id: 'crash',
      path: 'backend/tests/test_batch_gateway_crash_recovery.py',
      symbol: 'test_crash_after_external_write_preserves_unknown_outcome_and_blocks_dependents',
      lines: [
        133,
        184
      ],
      role: '跨进程夹具保留原尝试和外部写计数'
    },
    {
      id: 'commit',
      path: 'backend/tests/test_batch_conservative_recovery.py',
      symbol: 'test_committed_success_survives_recovery_and_unblocks_dependency',
      lines: [
        191,
        209
      ],
      role: '已有成功提交即使丢确认也不进入未知'
    },
    {
      id: 'approval',
      path: 'backend/packages/harness/deerflow/approvals/runtime.py',
      symbol: 'record_decision',
      lines: [
        85,
        111
      ],
      role: '新拒绝保留此前授权证据',
      commitSha: 'c43665ebae0244ed377aa4d2e4f5493d72356f20'
    },
    {
      id: 'repeat',
      path: 'backend/tests/test_tool_approval.py',
      symbol: 'test_reject_replayed_approval_reports_uncertain_execution',
      lines: [
        575,
        608
      ],
      role: '回放 approve、edit、thread grant 与第一次 reject',
      commitSha: 'c43665ebae0244ed377aa4d2e4f5493d72356f20'
    },
    {
      id: 'sibling',
      path: 'backend/tests/test_tool_approval.py',
      symbol: 'test_replayed_mixed_approval_keeps_uncertainty_local_to_one_call',
      lines: [
        855,
        880
      ],
      role: '并行审批仅历史有授权的分支报告不确定',
      commitSha: 'c43665ebae0244ed377aa4d2e4f5493d72356f20'
    },
    {
      id: "edited-view",
      path: "backend/packages/harness/deerflow/agents/middlewares/tool_result_meta.py",
      symbol: "tool_result_for_model",
      lines: [
        56,
        101
      ],
      role: "结果投影拼接审批提示",
      commitSha: "6c59fabc4ee481c6734c52af32bd549550efbe24"
    },
    {
      id: "original-proposal",
      path: "backend/tests/test_tool_approval.py",
      symbol: "test_edit_is_visible_without_rewriting_the_proposal",
      lines: [
        1071,
        1087
      ],
      role: "执行 edited，留下原始提案",
      commitSha: "6c59fabc4ee481c6734c52af32bd549550efbe24"
    },
    {
      id: "parallel-edit",
      path: "backend/tests/test_tool_approval.py",
      symbol: "test_parallel_edit_marks_only_the_matching_result",
      lines: [
        1090,
        1129
      ],
      role: "局部省略和并行关联",
      commitSha: "6c59fabc4ee481c6734c52af32bd549550efbe24"
    }
  ],
  sections: [
    {
      heading: '什么时候能证明执行尚未开始？',
      body: [
        "领取和派发之间还有一个保存点。`mark_item_dispatch_started` 只给当前持有、未过期、未取消的已领取记录写时间，提交后才让调用方启动子执行器。失效恢复比较原 owner、到期时间和派发标记，避免在旧快照上重新排队。若原来没有标记，仍可在预算内生成新的 attempt ID。",
        "已有派发标记的保守批次会保留原 attempt ID 并进入未知状态，未满足依赖的下游在 pending 等待。回归特意测试了执行器还没写 `running` 的情况，保守结果与已经写 `running` 相同。默认 retry 的对照则是进入第二次派发，即使前一次有标记。"
      ],
      evidence: [
        "intent",
        "recover",
        "repo"
      ]
    },
    {
      heading: '给恢复过程一个可观察的崩溃窗口',
      body: [
        "上游夹具先让假写操作产生一次副作用，再在结果落库之前杀掉 Gateway。以默认 retry 配置重启也保留批次创建时的 conservative。断言写入次数仍为一次，attempt ID 和派发时间不动，依赖没领取，普通 retry HTTP 请求得到 409。第二次重启复查同样状态。若现有记录已成功保存，恢复时不会覆盖为未知。",
        "这条策略可能留下事实上从未执行的条目，因为停机也可能发生在写派发意图与实际入场之间。暂缓是有意识地把查证成本留给操作者，避免用再次写入猜测旧尝试。"
      ],
      evidence: [
        "crash",
        "commit"
      ]
    },
    {
      heading: '新拒绝只决定现在是否有权执行',
      body: [
        "在独立提交 c43665eb 中，另一夹具从旧检查点恢复一组人工审批。假工具 B 先获批并写入，然后只回退图检查点，保留审批账本和外部写入。用户恢复时把 A、B 都拒绝，工具计数仍只有 B 一条。A 此前已拒绝，回执说明它没执行。B 有此前授权记录，当前拒绝返回此前执行情况未知并要求新授权才能重试。",
        "审批运行时用 `prior_authorization` 保留原授权痕迹，连续选择拒绝也保留该信息。它属于请求级证据，不能把同一批审核的 A 也算作未知。"
      ],
      evidence: [
        "approval",
        "repeat",
        "sibling"
      ]
    },
    {
      heading: "审核修改保留原提议和执行结果",
      body: [
        "工具请求原值是 original，审核者把实参换成 edited。运行按编辑后的实参执行，同时保存模型提出时的原参数；对应工具结果附变更信息。投影给模型读时才把审批说明附到结果内容，形成“提出什么、执行了什么”的可读记录。",
        "同步和异步测试都验证执行记录只有 edited，模型原工具消息仍写 original，结果仍带工具返回值。并行两个调用时只给改过的一条加 edit 标记。大字段可省略值而保留路径，读者仍分得清字段移除和省略。"
      ],
      evidence: [
        "edited-view",
        "original-proposal",
        "parallel-edit"
      ]
    }
  ],
  evolutionLog: [
    {
      date: "2026.12.31",
      ref: "6c59fabc",
      url: "https://github.com/bytedance/deer-flow/commit/6c59fabc4ee481c6734c52af32bd549550efbe24",
      change: "审核修改保留原提议，实际执行参数的变化跟随对应结果。"
    }
  ],
  verification: {
    input: "在假外部写与批次结果保存之间中断 Gateway；另保存等待审批的图快照，只回退图并拒绝先批准过的 B。 此次还核对按住有两个批准项的调用，只编辑其一并核对模型投影。",
    assertion: "保守批次维持未知、一次写入、依赖待处理。审批 A、B 分别报告未执行或先前执行情况未知，两者均无新执行。 此次还核对原提议未被重写，实际执行取编辑值，仅对应结果加标记。",
    result: "静态核对固定版本实现与回归断言，未运行上游测试。",
    limit: "仅核对审批编辑的持久消息和投影，未实际向外部工具发调用。",
  },
  invariants: [
    "正常 retry 不会把保守批次的未知条目重派。",
    "审批决策可以禁止后续执行，历史授权痕迹在连续拒绝时仍参与判断。"
  ],
  engineeringChecklist: [
    "给执行器注入位于外部写和结果保存之间的暂停点，重启两次并核对 attempt ID 与外部写计数。",
    "恢复前切换默认策略，核对既有批次仍按原策略处理。",
    "复制图快照而保留审批存储，验混合 A、B 的措辞与实际写入次数。",
    "同时检查原工具调用、实际参数及对应结果的受控审查说明。"
  ]
} satisfies SourceTeardown;
