import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'hermes-prepared-compaction-deferred-fit',
  repo: "NousResearch/hermes-agent",
  repoUrl: "https://github.com/NousResearch/hermes-agent",
  language: "Python",
  subsystem: "compaction",
  commitSha: "60e42a94480c6635f5ccd10f857e9a186c9d08f0",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "后台摘要还没生成，当前模型请求要等吗？",
  subtitle: "给前台请求做最后一次实参核算，先尝试可恢复的历史减重",
  domain: '上下文工程',
  mechanisms: ['摘要压缩', '预算分配', '并发控制'],
  scenarios: ['上下文超长', '并发写入冲突'],
  difficulty: "专家",
  readMinutes: 9,
  oneLiner: "会话已经越过开始准备摘要的阈值，但还放得下这一轮请求。Hermes 可以先发给模型，并保留发出前的检查。另一个场景里，若历史只是某几条工具正文过大，可以先归档并用引用减重。",
  keyFindings: [
    "延后压缩的前提是同一会话的相同摘要候选正在运行，且整次请求仍能放下。",
    "同一次重试应保持最终组包检查，即使后台摘要已经结束。",
    "投影只在保守核算后的请求确实恢复到阈值以内时提交。",
    "碰到同一会话的另一压缩提交者时，恢复当前回合仍要保留它可用的最后一次调用。"
  ],
  sourceFiles: [
    {
      id: "defer",
      path: "agent/prepared_compaction.py",
      symbol: "defer_for_running_prepared",
      lines: [
        202,
        267
      ],
      role: "匹配正在运行的同一压缩窗口并登记发送前检查"
    },
    {
      id: "next",
      commitSha: "b08c865f8e3e7bc4785d07cf871f1320bf6bed51",
      path: "tests/agent/test_prepared_compaction_defer.py",
      symbol: "test_inflight_fitting_turn_defers_without_lock_and_next_turn_adopts",
      lines: [
        115,
        148
      ],
      role: "较早版本前台不等、下一轮接纳已完成摘要"
    },
    {
      id: "old-marker",
      commitSha: "b08c865f8e3e7bc4785d07cf871f1320bf6bed51",
      path: "agent/prepared_compaction.py",
      symbol: "is_deferred_prepared_active",
      lines: [
        244,
        261
      ],
      role: "旧版活动标记随后台作业结束而清除"
    },
    {
      id: "old-unfit",
      commitSha: "b08c865f8e3e7bc4785d07cf871f1320bf6bed51",
      path: "tests/agent/test_prepared_compaction_defer.py",
      symbol: "test_preflight_nofit_unknown_window_and_overflow_fail_closed",
      lines: [
        151,
        170
      ],
      role: "容量 10000、预留 2000、输入 8500 时拒绝延后压缩，窗口不明和已报超窗也拒绝"
    },
    {
      id: "finish-mid-cycle",
      path: "tests/agent/test_prepared_compaction_defer.py",
      symbol: "test_expired_deferred_pass_keeps_retry_guard_until_next_preflight",
      lines: [
        445,
        466
      ],
      role: "后台完成后，同次尝试仍要求检查完整发送载荷"
    },
    {
      id: "retry",
      path: "tests/agent/test_prepared_compaction_defer.py",
      symbol: "test_real_agent_wire_unfit_on_retry_refused_before_second_send",
      lines: [
        455,
        514
      ],
      role: "测试后台完成后的 guard 及重试中间件放大请求后的发出次数"
    },
    {
      id: "streak",
      commitSha: "52d9205af38cae44488d03aca522391f98ba118d",
      path: "agent/context_compressor_durable.py",
      symbol: "_persisted_timeout_streak",
      lines: [
        107,
        119
      ],
      role: "从持久失败诊断恢复 timeout streak"
    },
    {
      id: "fallback",
      commitSha: "52d9205af38cae44488d03aca522391f98ba118d",
      path: "tests/e2e/core/compaction/test_compaction_ceiling_streak.py",
      symbol: "test_ceiling_cancelled_summary_arms_deterministic_fallback",
      lines: [
        87,
        108
      ],
      role: "对照 ceiling cancel 与随后触发确定性后备摘要"
    },
    {
      id: "projection",
      commitSha: "9582af713bd45da013577425796bf13200a23ff0",
      path: "agent/turn_preflight.py",
      symbol: "_project_instead_of_summary",
      lines: [
        484,
        540
      ],
      role: "投影前后重估压力并计入供应商差值和请求外部注入"
    },
    {
      id: "archive",
      commitSha: "9582af713bd45da013577425796bf13200a23ff0",
      path: "tests/agent/test_preflight_projection_before_summary.py",
      symbol: "test_projection_that_fits_replaces_the_summary_and_is_recoverable",
      lines: [
        150,
        224
      ],
      role: "核对归档文件内容、替代摘要和无法放下时的回退"
    },
    {
      id: "delta",
      commitSha: "9582af713bd45da013577425796bf13200a23ff0",
      path: "tests/agent/test_preflight_projection_before_summary.py",
      symbol: "test_projection_counts_the_provider_gap_of_an_anchored_request",
      lines: [
        251,
        279
      ],
      role: "相同供应商估算差值下对照不同增长量是否能以投影代替摘要"
    },
    {
      id: "native-checkpoint",
      commitSha: "56560c3fe57c1cf5025601199e9548e07dd14db9",
      path: "agent/turn_preflight.py",
      symbol: "has_replayable_native_compaction_checkpoint",
      lines: [
        508,
        528
      ],
      role: "原生 checkpoint 时跳过占位并按已计量 anchor 核算"
    },
    {
      id: "stamp",
      commitSha: "56560c3fe57c1cf5025601199e9548e07dd14db9",
      path: "agent/turn_preflight.py",
      symbol: "_unstamped_request_context",
      lines: [
        595,
        615
      ],
      role: "发现请求专用上下文已在侧车或多模态内容时避免重复计入"
    },
    {
      id: "wire-controls",
      commitSha: "56560c3fe57c1cf5025601199e9548e07dd14db9",
      path: "tests/agent/test_projection_recorded_sizes.py",
      symbol: "test_native_responses_replayable_checkpoint_declines_projection",
      lines: [
        267,
        307
      ],
      role: "可重放 checkpoint 和随回合已注入上下文的两个反例"
    },
    {
      id: "metric",
      commitSha: "e95958aba92a4b9d41e18fb0b9da7f575324e95f",
      path: "agent/context_compressor_prune.py",
      symbol: "note_projection_committed",
      lines: [
        436,
        448
      ],
      role: "投影提交后清除试算并有证据时扣减已计量值"
    },
    {
      id: "usage",
      commitSha: "e95958aba92a4b9d41e18fb0b9da7f575324e95f",
      path: "tests/agent/test_projection_recorded_sizes.py",
      symbol: "test_real_reading_and_same_turn_base_are_repriced_with_the_gap_kept",
      lines: [
        159,
        189
      ],
      role: "校验差额、显示及停止回滚后的当前用量"
    },
    {
      id: "prologue",
      commitSha: "4b850b0901bf499eaee1cc29b28685714628a073",
      path: "tests/agent/test_turn_start_projection.py",
      symbol: "test_turn_start_projection_counts_plugin_context_on_top_of_the_anchored_gap",
      lines: [
        143,
        182
      ],
      role: "分开比较回合开始尚未盖章的上下文与供应商差额"
    },
    {
      id: "wait-budget",
      commitSha: "024220577a0e142d1a331ab034206bd0079b5736",
      path: "agent/compaction/turn/deferral.py",
      symbol: "_take_back_iteration",
      lines: [
        35,
        87
      ],
      role: "等待会撤回占用并响应 Stop"
    },
    {
      id: "wait-tail-test",
      commitSha: "024220577a0e142d1a331ab034206bd0079b5736",
      path: "tests/agent/test_deferred_request_fit.py",
      symbol: "test_a_wait_on_the_last_allowed_call_still_gets_the_answer",
      lines: [
        189,
        230
      ],
      role: "最后一次额度或宽限仍收到答复"
    },
    {
      id: "wait-stop-test",
      commitSha: "024220577a0e142d1a331ab034206bd0079b5736",
      path: "tests/agent/test_deferred_request_fit.py",
      symbol: "test_stop_ends_the_wait_for_the_holder",
      lines: [
        168,
        184
      ],
      role: "等待中 Stop 结束"
    },
    {
      id: "hygiene-wait",
      commitSha: "335f85613b4c3a6d087979e9e0e78ff45e4436fa",
      path: "agent/compaction/turn/deferral.py",
      symbol: "resume_after_compaction",
      lines: [
        35,
        81
      ],
      role: "等待结束恢复当前预检"
    },
    {
      id: "hygiene-same-turn",
      commitSha: "335f85613b4c3a6d087979e9e0e78ff45e4436fa",
      path: "tests/gateway/test_turn_overtaken_by_hygiene_commit.py",
      symbol: "test_a_turn_released_by_hygiene_goes_on_with_the_chat_it_shortened",
      lines: [
        88,
        168
      ],
      role: "当前对话继续及压缩无解的反例"
    },
    {
      id: "persistent-project",
      commitSha: "ea870dc8aabe6b33ad7a6839ef0a222a51ed4ba2",
      path: "agent/codex_persistent_turn.py",
      symbol: "project_codex_persistent_turn",
      lines: [
        538,
        586
      ],
      role: "潜在重送请求与只读投影"
    },
    {
      id: "persistent-project-test",
      commitSha: "ea870dc8aabe6b33ad7a6839ef0a222a51ed4ba2",
      path: "tests/agent/test_codex_persistent_turn.py",
      symbol: "test_projection_is_what_the_next_request_sends_and_changes_nothing",
      lines: [
        142,
        170
      ],
      role: "对比状态、存储和实际请求"
    }
  ],
  sections: [
    {
      heading: "越过摘要触发线，仍可能放得下模型窗",
      body: [
        "后台已有摘要任务时，当前回合先匹配会话与压缩范围，确认尾部裁切位置一致。再把当前估算和回复占用一起比较模型窗，只有明确放得下、且还没有收到提供方超窗报错，才允许不等后台任务。旧版夹具把窗口设为 10000、给回复预留 2000，历史和本轮共需 8500 时不延后，因为总量超过模型窗。窗口未知或提供方已经报超窗，也不走延后分支。",
        "另一个旧版样本第一轮不等后台，前台压缩次数为零。等后台完成，活动标记随之清除，下一轮预检调用压缩入口，接纳已准备好的摘要，并留下新用户消息 turn2-user。"
      ],
      evidence: [
        "defer",
        "next",
        "old-marker",
        "old-unfit"
      ]
    },
    {
      heading: "发请求时别把预检结论用到另一份载荷",
      body: [
        "修订版把同一次尝试的发送前检查与后台 worker 是否仍在执行分开。先释放后台任务的样本连续两次检查 `has_deferred_prepared_guard`，都为真。另一个样本让后台仍挂起，第一次模型请求进入假 provider 后收到暂时网络故障。第二次中间件将 `extra_body.max_tokens` 扩至整个窗口，发送前被拦，provider 只收到一次调用。这两个样本分别钉住检查义务和实际发送次数。下一轮预检才重新决定是否接纳摘要。"
      ],
      evidence: [
        "defer",
        "retry",
        "finish-mid-cycle"
      ]
    },
    {
      heading: "能用归档引用腾出空间，就先把账重算一遍",
      body: [
        "另一个固定提交先尝试把可回取的旧工具正文存到归档，替换成引用。投影改写已估算前缀，所以先以投影后的历史做粗估，再加上原供应商估算高出粗估的差值或请求专用上下文估算中较大的一个，并接受最近实测量的下限约束。差值为 8000、阈值 30000 的测试中，新正文较多时仍需摘要且没有落归档，较少时保存七条可回取引用、摘要次数为零。归档失败时会把原正文完整交给摘要。"
      ],
      evidence: [
        "projection",
        "archive",
        "delta"
      ]
    },
    {
      heading: "后来版本用实际会发送的视图计算减重",
      body: [
        "开始新回合时，插件上下文可能还没写到用户行。另一版夹具让供应商估算差 8000 和新插件注入各自单独放得下，合起来不能放下，于是恢复摘要并读原文。工具执行后，上下文若已写入用户行的 `api_content` 或多模态文本，后续版本剔除这份重复估算。四万字符的注入夹具据此仍能替换六条旧结果，摘要次数为零。",
        "原生 Responses 能继续重放 checkpoint 时，checkpoint 以前的行已经不进请求，替换旧工具正文节省零线上字节。这个分支跳过投影，夹具继续摘要并生成零占位符。其它可确认旧用量覆盖所改前缀的情形，投影实际提交后可按减少的正文重计锚点，保留供应商量与粗估差额，并同步中断快照。跟进夹具验证显示读数等于旧值减去正文差额，Stop 后也不恢复旧读数。"
      ],
      evidence: [
        "native-checkpoint",
        "stamp",
        "wire-controls",
        "metric",
        "usage",
        "prologue"
      ]
    },
    {
      heading: "一次背压取消不提交摘要，第二次可以继续推进",
      body: [
        "另一版测试注入摘要耗尽 ceiling 的情况，第一次结束后消息数没有减少，记录 `commit_fence_cancelled`。让冷却期过后保留诊断，再用同实例或重建 compressor，第二次仍能读到 timeout 失败线索，记录 `stall_deterministic_fallback` 并实际缩短消息。这解决的是摘要一直无法提交后的进展，前面的请求实际放入模型窗仍靠独立核算。"
      ],
      evidence: [
        "streak",
        "fallback"
      ]
    },
    {
      heading: "等待另一写入者时，下一次模型调用留给当前回合",
      body: [
        "`02422057` 遇到可续接的压缩延期时轮询另一个提交者，并发心跳。等持有者结束，或 Stop 到来由下一迭代收尾时，恢复这次未得到回答的迭代占用，包括最后一次宽限。到达等待上限或读取压缩锁失败时，沿用延迟结果。",
        "测试只留一次额度，在发出前、预检或收到超窗错误后触发竞争，解除后仍能收到最终回答。断言的 `api_calls == 1` 是恢复后的计数。预检和溢出夹具仍可能先调用假提供方并收到拒绝。Stop 的独立用例则断言没有发出模型请求。"
      ],
      evidence: [
        "wait-budget",
        "wait-tail-test",
        "wait-stop-test"
      ]
    },
    {
      heading: "继续使用压缩后提交的同一会话",
      body: [
        "`335f8561` 的 Gateway 夹具让整理进程在在线回合超窗时提交摘要。最终请求带摘要，工具调用和回包仍成对，用户消息及整轮工具历史仅保存一次。永远无解的输入继续触发会话重置。"
      ],
      evidence: [
        "hygiene-wait",
        "hygiene-same-turn"
      ]
    },
    {
      heading: "完整重送也要进入请求预算",
      body: [
        "`ea870dc8` 的 persistent-turn 投影列出潜在请求，覆盖历史账本重校验失败和缓存过期可能重送的完整指令。尚未拿到目录时，新增部分未知。测试对比投影前后内存与存储状态，也对比已知目录下的实际组包。"
      ],
      evidence: [
        "persistent-project",
        "persistent-project-test"
      ]
    }
  ],
  evolutionLog: [
    {
      date: "2026.12",
      ref: "02422057",
      url: "https://github.com/NousResearch/hermes-agent/commit/024220577a0e142d1a331ab034206bd0079b5736",
      change: "压缩等待撤回本轮没有响应的调用占用。"
    },
    {
      date: "2026.12",
      ref: "335f8561",
      url: "https://github.com/NousResearch/hermes-agent/commit/335f85613b4c3a6d087979e9e0e78ff45e4436fa",
      change: "在线回合沿后台整理提交后的同一会话继续。"
    },
    {
      date: "2026.12",
      ref: "ea870dc8",
      url: "https://github.com/NousResearch/hermes-agent/commit/ea870dc8aabe6b33ad7a6839ef0a222a51ed4ba2",
      change: "从持久运行账本投影可能重送的整份请求。"
    }
  ],
  verification: {
    input: "运行中的准备摘要、能放下和重试后放不下的模型窗口、可归档正文、供应商估算差及两次 ceiling cancel。 追加最后一次模型调用、在线回合被整理提交抢先和持久运行的候选重送请求。",
    assertion: "超窗的第二次组包不调用 provider；投影能放下时零摘要且可找回正文；两次 ceiling 情形仅后一次提交确定性回退。 保有可用额度和工具配对，投影不改内存或持久账本。",
    result: "仅静态核对固定版本源码与上游测试断言，未本地执行上游测试。",
    limit: "对照跨提交而非单一调用顺序。未运行上游测试，也未调用真实 provider 或验证摘要语义质量。可重放 checkpoint 以替身模拟，回合开始与工具后夹具来自不同提交。"
  },
  invariants: [
    "压缩触发阈值与模型硬窗是两个条件。",
    "后台状态变化不能跳过当前尝试的完整载荷校验。",
    "工具正文改写要按实际可恢复的投影重估请求压力。"
  ],
  engineeringChecklist: [
    "在第二次请求中放大输出预算，直接核对 provider 的进入次数。",
    "压缩前缀后用上一实测量和请求临时字段复算预算，避免丢掉正文之外的压力。",
    "让归档写失败，逐条比较摘要入口接收的工具原文和本地残留文件。",
    "在只剩一次正常额度或宽限时触发等待，核对恢复后模型是否收到请求。"
  ]
};

export default article;
