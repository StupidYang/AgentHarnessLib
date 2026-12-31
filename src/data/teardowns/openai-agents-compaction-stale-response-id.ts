import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'openai-agents-compaction-stale-response-id',
  repo: "openai/openai-agents-python",
  repoUrl: "https://github.com/openai/openai-agents-python",
  language: "Python",
  subsystem: "compaction",
  commitSha: "153909fce7cdf59db564a0480a775adad0daac61",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "Agents SDK 何时必须放弃旧的压缩响应 ID",
  subtitle: "追加、替换回滚以及快照过期改变可用的输入范围",
  domain: '上下文工程',
  mechanisms: ['摘要压缩', '事务与回滚', '版本校验'],
  scenarios: ['上下文超长', '并发写入冲突'],
  difficulty: "专家",
  readMinutes: 6,
  oneLiner: "存储追加已经生效但返回了错误时，旧响应 ID 无法代表写入后的会话。",
  keyFindings: [
    "在 `_add_items_locked` 的基准实现中，非空批次在等待底层追加前清除 `_response_id`，失败分支要求重读存储。",
    "另一提交给无原子替换的底层实现补 clear/add 失败恢复。",
    "另一版本在本地替换前用 `input_is_current` 查 TTL，仅为成功替换的候选发布新 tail，一个过期的候选不可以覆盖更新者。"
  ],
  sourceFiles: [
    {
      id: "direct-compact-sanitize",
      path: "src/agents/memory/openai_responses_compaction_session.py",
      symbol: "FAKE_RESPONSES_ID",
      lines: [602, 614],
      role: "显式 input 去除联结消息的占位 ID",
      commitSha: "528f409c852ed4eadfae114554d83716ee2a4a35",
    },
    {
      id: "direct-compact-handoff-test",
      path: "tests/memory/test_openai_responses_compaction_session.py",
      symbol: "test_input_compaction_omits_filtered_handoff_placeholder",
      lines: [56, 122],
      role: "对照请求已清理和本地历史仍保留",
      commitSha: "528f409c852ed4eadfae114554d83716ee2a4a35",
    },
    {
      id: "rollback-logical-history",
      path: "src/agents/memory/openai_responses_compaction_session.py",
      symbol: "_check_manual_history",
      lines: [790, 813],
      role: "比较归一化历史，发现不匹配撤销自动重试依据",
      commitSha: "96f508a08a729c361bd6ba9c1a30807e697b34b0",
    },
    {
      id: "rollback-budget-preflight",
      path: "src/agents/memory/openai_responses_compaction_session.py",
      symbol: "_read_rollback_items",
      lines: [815, 832],
      role: "有限读取已能证明模型漏看内容时同步撤销自动重试依据",
      commitSha: "96f508a08a729c361bd6ba9c1a30807e697b34b0",
    },
    {
      id: "rollback-logical-read",
      path: "src/agents/memory/openai_responses_compaction_session.py",
      symbol: "_matches_manual_window",
      lines: [564, 577],
      role: "按完整读结果检查窗口和逻辑历史",
      commitSha: "96f508a08a729c361bd6ba9c1a30807e697b34b0",
    },
    {
      id: "rollback-removal-test",
      path: "tests/memory/test_compaction_model_visibility.py",
      symbol: "test_manual_auto_retry_cannot_restore_removed_history",
      lines: [220, 279],
      role: "清空或移除答复后自动重试零请求，完整还原时可显式指定原 ID",
      commitSha: "96f508a08a729c361bd6ba9c1a30807e697b34b0",
    },
    {
      id: "concurrent-writer-history-test",
      path: "tests/memory/test_compaction_model_visibility.py",
      symbol: "test_manual_auto_compaction_preserves_another_writers_input",
      lines: [127, 186],
      role: "混入另一写者时先无请求，下一轮才用新 ID",
      commitSha: "53043fecbe830a7a389bf82abfcd35de437d4057",
    },
    {
      id: "e-1-1",
      path: "src/agents/memory/openai_responses_compaction_session.py",
      symbol: "_add_items_locked",
      lines: [
        925,
        945
      ],
      role: "非空追加前撤掉旧响应 ID，写入未确认时清除旧压缩候选"
    },
    {
      id: "e-1-2",
      path: "tests/memory/test_openai_responses_compaction_session.py",
      symbol: "test_manual_compaction_after_append_uses_current_input",
      lines: [
        419,
        461
      ],
      role: "断言追加后显式压缩请求带最新历史且省略旧 ID"
    },
    {
      id: "e-1-3",
      path: "src/agents/memory/openai_responses_compaction_session.py",
      commitSha: "528f409c852ed4eadfae114554d83716ee2a4a35",
      symbol: "_add_items_locked",
      lines: [
        1092,
        1112
      ],
      role: "非空追加清除保留响应，失败后放弃会话窗口估计"
    },
    {
      id: "e-1-4",
      path: "tests/memory/test_openai_responses_compaction_session.py",
      commitSha: "528f409c852ed4eadfae114554d83716ee2a4a35",
      symbol: "test_empty_append_preserves_response_id",
      lines: [
        621,
        669
      ],
      role: "对照空追加与真实追加，验证响应 ID 复用条件"
    },
    {
      id: "e-2-1",
      path: "src/agents/memory/openai_responses_compaction_session.py",
      commitSha: "e17cff1b669da4351f7e9a384c5b2a972a3d9a4a",
      symbol: "_recover_from_failed_replacement",
      lines: [
        729,
        767
      ],
      role: "非原子替换失败时按出错阶段回读和恢复原会话"
    },
    {
      id: "e-2-2",
      path: "tests/memory/test_openai_responses_compaction_session.py",
      commitSha: "e17cff1b669da4351f7e9a384c5b2a972a3d9a4a",
      symbol: "test_run_compaction_restores_history_after_in_place_clear",
      lines: [
        1252,
        1305
      ],
      role: "在底层清空已生效后注入失败，确认还能读回原历史"
    },
    {
      id: "e-3-1",
      path: "src/agents/memory/openai_responses_compaction_session.py",
      commitSha: "53043fecbe830a7a389bf82abfcd35de437d4057",
      symbol: "replace_snapshot",
      lines: [
        614,
        641
      ],
      role: "输入到期时放弃替换，仅在成功提交后发布新尾部和用量归属"
    },
    {
      id: "e-3-2",
      path: "tests/memory/test_compaction_model_visibility.py",
      commitSha: "96f508a08a729c361bd6ba9c1a30807e697b34b0",
      symbol: "test_input_expires_during_compaction",
      lines: [
        1224,
        1306
      ],
      role: "压缩期间输入到期时保留原存储，重试仅用存活输入"
    },
    {
      id: "e-3-3",
      path: "tests/memory/test_compaction_model_visibility.py",
      commitSha: "53043fecbe830a7a389bf82abfcd35de437d4057",
      symbol: "test_only_unselected_prefix_expires_during_compaction",
      lines: [
        1241,
        1274
      ],
      role: "仅未入选前缀到期时仍能压缩选中窗口"
    }
  ],
  sections: [
    {
      heading: "追加先令旧 ID 失效",
      body: [
        "在 `_add_items_locked` 的基准实现中，非空批次在等待底层追加前清除 `_response_id`，失败分支要求重读存储。手动测试确认下一次使用显式 `input`。后续版本保留了空追加的 ID，非空追加即使先提交再抛错也要求重新声明新 ID，响应模式回归确认旧 ID 未发送。显式历史的另一项检查针对具体消息 ID：直连 `/responses/compact` 不经过常规模型请求清理，因此要在组装 `input` 时去掉 handoff 产生的 assistant 占位 ID。测试看到请求里仍有那条文本，没有占位 ID，独立的一条 assistant 消息保持真实 ID，本地保存的历史仍留占位标记。"
      ],
      evidence: [
        "e-1-1",
        "e-1-2",
        "e-1-3",
        "direct-compact-sanitize",
        "direct-compact-handoff-test",
        "e-1-4"
      ]
    },
    {
      heading: "本地回滚与旧响应 ID 的授权分别判断",
      body: [
        "无原子替换的实现补了 clear/add 失败恢复。测试模拟清空已生效却失去确认，或者追加报错，之后仍读到替换前的历史。后续提交再检查旧响应能否覆盖这份历史。它按归一化条目匹配模型交换记录。存在逻辑读接口时，先核读到的是完整历史且仍对应已选窗口。有限预读若已足以证明现有条目比模型看过的多，也会撤销自动沿用旧 ID 的依据并报出预算错误。",
        "两个会话共用 SQLite。一方留下“Dinner for two.”和“Booked.”，另一方加“Change the booking.”。有预算时预读超限报错，无预算时由历史比对拦截。两种情况下都保留附加条目且没发 compact 请求。再清空历史或移除原答复，剩下的内容即使形似旧前缀，自动重试仍零请求。仅把附加条目撤回、完整恢复初始历史时，夹具另以显式 previous_response_id 模式发出 resp-old。"
      ],
      evidence: [
        "e-2-1",
        "rollback-logical-history",
        "rollback-budget-preflight",
        "rollback-logical-read",
        "rollback-removal-test",
        "e-2-2"
      ]
    },
    {
      heading: "快照提交要复核输入是否已过期",
      body: [
        "另一版本在本地替换前用 `input_is_current` 查 TTL，仅为成功替换的候选发布新 tail，一个过期的候选不可以覆盖更新者。输入在压缩期间过期的回归保留原库且不计入废弃候选的使用量，重试取存活的输入。另一个反例使未被选中的更旧前缀过期，当前输入仍能完成压缩。并发写入的独立测试把另一写者的用户要求混进原轮历史。第一次手动压缩保持历史且不发 compact 请求，后续模型确实看完新历史才允许用 `resp-next` 压缩。"
      ],
      evidence: [
        "e-3-1",
        "e-3-2",
        "concurrent-writer-history-test",
        "e-3-3"
      ]
    }
  ],
  verification: {
    input: "手动追加、模拟清空失败和回滚超预算，另让输入过期、两写者交错、显式压缩带 handoff 占位消息。",
    assertion: "旧 ID 不能推导新上下文，恢复后旧历史与当前快照各按提交结果读取。",
    result: "仅静态核对固定提交的实现和上游测试断言，未本地执行上游测试。",
    limit: "多个独立提交，未在真实 Responses API 或外部数据库上复现。"
  },
  invariants: [
    "在 `_add_items_locked` 的基准实现中，非空批次在等待底层追加前清除 `_response_id`，失败分支要求重读存储。",
    "另一提交给无原子替换的底层实现补 clear/add 失败恢复。",
    "另一版本在本地替换前用 `input_is_current` 查 TTL，仅为成功替换的候选发布新 tail，一个过期的候选不可以覆盖更新者。"
  ],
  engineeringChecklist: [
    "让 session 提交后再报错，检查新 compact 请求没有旧响应 ID。",
    "只让未入选的历史过期，再让节选输入过期，分别核对写回和用量。"
  ]
};

export default article;
