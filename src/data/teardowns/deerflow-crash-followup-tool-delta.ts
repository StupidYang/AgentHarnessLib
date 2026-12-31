import type { SourceTeardown } from '../../types';

export default {
  id: 'deerflow-crash-followup-tool-delta',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '60b78525b50067bb487eea7f1b8be258e4980c8a',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '工具中途断了，用户后来按的是追加、重投，还是重生成？',
  subtitle: '三种输入意图对应三条不同的历史保护边界',
  domain: '会话与持久化',
  mechanisms: ['检查点', '事务与回滚', '幂等与去重'],
  scenarios: ['工具回执丢失', '运行中断后继续'],
  difficulty: '专家',
  readMinutes: 6,
  oneLiner: '工具 A 的收据和图片已经写入，工具 B 在 checkpoint 完整提交前中断。此时用户可能追加一句“现在进度怎样”，客户端也可能重发旧请求，或者回到旧回复按重生成。三种动作对历史有不同含义，DeerFlow 分别决定携带、复用或阻止回退。',
  keyFindings: [
    "新输入加的是已有的工具输出，未完成的工具批次不从头跑。",
    "重送旧幂等键可直接取旧运行结果，后来的 active run 不会因该只读复用而被取消。",
    "重生成会回到旧快照，必须挡住跨越已进入线程历史的其他后台运行。"
  ],
  sourceFiles: [
    {
      id: 'pending',
      path: 'backend/packages/harness/deerflow/runtime/runs/worker.py',
      symbol: '_pending_tool_updates',
      lines: [
        3642,
        3693
      ],
      role: '只认末尾批次和完成工具输出，附带通道用已归并值'
    },
    {
      id: 'pending-at-gate',
      path: 'backend/packages/harness/deerflow/runtime/runs/worker.py',
      symbol: '_pending_tool_updates',
      lines: [3643, 3694],
      role: '同一后续提交里补查入口调用的追加实现',
      commitSha: '9f0a04b60ff388613404ebc1e4f1d8a2c0b96fbc',
    },
    {
      id: 'gate',
      path: 'backend/packages/harness/deerflow/runtime/runs/worker.py',
      symbol: '_pending_tool_updates',
      lines: [
        1722,
        1757
      ],
      role: '限定正常用户消息的继承条件',
      commitSha: '9f0a04b60ff388613404ebc1e4f1d8a2c0b96fbc'
    },
    {
      id: 'rollback',
      path: 'backend/packages/harness/deerflow/runtime/runs/worker.py',
      symbol: '_rollback_to_pre_run_checkpoint',
      lines: [
        3962,
        4070
      ],
      role: 'full/delta 的两种恢复与原始 pending writes',
      commitSha: '9f0a04b60ff388613404ebc1e4f1d8a2c0b96fbc'
    },
    {
      id: 'test',
      path: 'backend/tests/test_run_worker_delta_resume.py',
      symbol: 'test_fresh_input_preserves_completed_tool_writes_without_restarting_tools',
      lines: [
        569,
        663
      ],
      role: '部分或全部输出、回滚与历史字段断言',
      commitSha: '9f0a04b60ff388613404ebc1e4f1d8a2c0b96fbc'
    },
    {
      id: 'readmit',
      path: 'backend/packages/harness/deerflow/runtime/runs/manager.py',
      symbol: 'reuse_idempotent_run',
      lines: [
        2646,
        2705
      ],
      role: '命中重送记录先于冲突拒绝或替换',
      commitSha: 'ae9cbf8fa5b17d569894c04d88cda2d643de8b2d'
    },
    {
      id: 'dedup-test',
      path: 'backend/tests/test_run_repository.py',
      symbol: 'test_peer_idempotent_reuse_releases_thread_after_owner_completes',
      lines: [
        1104,
        1167
      ],
      role: '新 run 单独存在、跨线程及空 owner 对照',
      commitSha: 'ae9cbf8fa5b17d569894c04d88cda2d643de8b2d'
    },
    {
      id: 'guard',
      path: 'backend/app/gateway/routers/thread_runs.py',
      symbol: '_check_replay_turn',
      lines: [
        647,
        672
      ],
      role: '从源用户输入检查整个可见或隐藏的历史后缀',
      commitSha: '326409a7bbeba0035028f7bae45981203e136dfd'
    },
    {
      id: 'journal',
      path: 'backend/app/gateway/routers/thread_runs.py',
      symbol: '_resolve_target_run',
      lines: [
        985,
        1041
      ],
      role: '按 journal 关联真实输出运行及原用户输入',
      commitSha: '326409a7bbeba0035028f7bae45981203e136dfd'
    },
    {
      id: 'replay-test',
      path: 'backend/tests/test_thread_regenerate_prepare.py',
      symbol: 'test_replay_cannot_cross_a_hidden_run',
      lines: [
        749,
        807
      ],
      role: '不同运行拒绝，同 run 控制消息可保留',
      commitSha: '326409a7bbeba0035028f7bae45981203e136dfd'
    }
  ],
  sections: [
    {
      heading: '追加新问题时只携带完成的批次结果',
      body: [
        "当图入口采用新的 HumanMessage 时，先前工具的 pending writes 可能被丢弃；从原节点续跑又可能启动未完成的工具。运行器先记录旧快照，通过最后一组工具调用的 ID，把状态视图已有的结果与 pending writes 里的工具结果相交。出现重复调用 ID 时停止合并，旧回合使用相同 ID 也不能占据新批次输出。",
        "若工具结果还更新图片或使用加法 reducer 的历史字段，只写属于已匹配任务、且图允许写入的字段。已合并的累计值走 Overwrite，避免再做一次加法。该匹配逻辑在基线和后续提交 9f0a04b6 中均可见。后续版本的入口仅在正常追加到当前 head 时调用，显式选择旧 checkpoint、编辑重放和 interrupt 恢复不走这个入口。"
      ],
      evidence: [
        "pending",
        "pending-at-gate",
        "gate"
      ]
    },
    {
      heading: '撤销这次新问题应回到刚才的现场',
      body: [
        "测试会分别制造 A 写完而 B 失败，以及 A、B 都有收据但完整 checkpoint 保存报错。后来追加 status?，答案模型看到已有结果和新问题，工具总调用序列仍只有第一次的 A、B。新轮若撤销回滚，追加的输入和回答从最后状态消失，之前的图片、history 以及工具写入的 marker 得以恢复。",
        "Full 模式使用旧 checkpoint 作父级并恢复附带通道，delta 模式直接在当前 head 线性写回之前拍下的状态，避免把被撤回分支的 pending writes 挂回共同父级。状态恢复用没有 Agent 下一跳的 mutation graph，恢复后再把捕获的原始 pending writes 逐任务交还给 checkpointer。"
      ],
      evidence: [
        "rollback",
        "test"
      ]
    },
    {
      heading: '同一重送请求优先归还原运行',
      body: [
        "在独立提交 ae9cbf8f 中，客户端重送旧幂等键时，线程可能已有一个新 run 在做事。准入层先按 owner 查已有记录。命中同一线程时直接返回旧 run 的只读存储句柄，无须在本地注册一个不会走正常完成清理的运行项。新的 run 保持活跃。",
        "回归让两个 RunManager 共用持久 store，旧键命中时 `reject`、`interrupt`、`rollback` 都不触发新的执行；新键仍会遭遇忙碌检查。原键属于另一线程时报告不匹配，owner 为 None 也按精确条件查找。带 execution fence 的请求不使用此只读路径。"
      ],
      evidence: [
        "readmit",
        "dedup-test"
      ]
    },
    {
      heading: '重生成可能越过一条界面隐藏的后台运行',
      body: [
        "在独立提交 326409a7 中，重生成要从早于当前 head 的检查点构建输入。准备阶段会检查原用户消息之后的记录。界面隐藏的后台唤醒若带不同 run ID，或没有服务标记但注明是外部输入，也会阻止回拨。同一 run 的内部继续消息与摘要仍允许存在。",
        "还有一类 reply 只存在于 journal。准备阶段会按消息定位到实际输出的 run，再核对可匹配的用户输入属于哪个 run。若输出来自后来后台运行但用户输入属于原运行，返回 409。夹具给出四种隐藏输入，包括只剩 journal 的组合，对编辑重生成与普通重生成都要求拒绝。"
      ],
      evidence: [
        "guard",
        "journal",
        "replay-test"
      ]
    }
  ],
  verification: {
    input: '固定一个部分或全部落下工具收据的挂起批次；分别追加新输入并撤销、使用旧键重投、尝试越过后台报告重生成。',
    assertion: '额外工具调用为零，撤销后旧消息、marker 和图片仍在。旧键只读复用原 run 且不动当前 run。跨后台运行的重生成准备需要 409。',
    result: '静态核对固定提交的实现与测试断言，未运行上游测试。',
    limit: '三种路径来自不同固定提交，内存 checkpointer 与仓库夹具未证明任意工具幂等、外部副作用回滚或跨环境稳定性。'
  },
  invariants: [
    "普通追加只继承当前 head 上有材料化收据的末尾工具批次。",
    "幂等重投与新 run 的抢占策略分开判断。",
    "重生成权限与界面是否展示后台输入分开判断。"
  ],
  engineeringChecklist: [
    "让第一项工具写伴随通道，分别在 B 写入前和全部写入后中断，核对消息 ID 与累计字段。",
    "旧运行结束后立即新开一轮，再按三种并发策略送旧键，核实际 in-flight 运行保持不变。",
    "让后台回复仅保存在 journal，检查对较早回复的重生成准备仍可认出执行归属。"
  ]
} satisfies SourceTeardown;
