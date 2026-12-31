import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'hermes-refused-turn-boundary',
  repo: 'NousResearch/hermes-agent',
  repoUrl: 'https://github.com/NousResearch/hermes-agent',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '673fd322b87f23c84d3aa8dd7a1d189980cc4695',
  analyzedDate: '2026.12',
  sortOrder: 20261220,
  title: 'Hermes 本回合拒绝时为什么不能把上一轮回答存成自己的？',
  subtitle: '从当前用户行判断哪些内容可用于导出',
  domain: '会话与持久化',
  mechanisms: ['身份绑定', '终止条件', '结果校验'],
  scenarios: ['历史重复或丢失', '流式输出不完整'],
  difficulty: '进阶',
  readMinutes: 2,
  oneLiner: '本轮请求被拒绝，历史里却有一条完整的助手回答。若直接拿最后一条回答配对，就会把上一轮结果记到本轮。',
  keyFindings: [
    '`agent/turn_identity_projection.py`（`673fd322` L21-85）在压缩与候选投影（`compress_keeping_turn`、`record_selection`、`publish_selected_candidate`）中保持当前回合的用户身份边界，不让压缩或投影把上一轮回复混入当前未完成回合。',
    '`tests/agent/test_export_current_turn_boundary.py` 通过四组用例守住边界：`test_boundary_is_exported_only_for_the_verbatim_current_row`、`test_refusal_does_not_store_the_previous_assistant_as_this_turn`、`test_preflight_timeout_envelope_exports_nothing` 与 `test_run_conversation_exports_the_pair_on_a_success_envelope`。',
    '上述测试核验的是导出边界、持久记录与恢复锚点语义，不测试具体外部模型触发安全拒绝的策略条件。',
  ],
  sourceFiles: [
    {
      id: 'hermes-turn-identity',
      path: 'agent/turn_identity_projection.py',
      symbol: 'compress_keeping_turn',
      lines: [21, 85],
      role: '在压缩与候选回合发布时保留当前回合的用户边界，防止跨回合错配历史回复。',
    },
    {
      id: 'test-hermes-turn-boundary',
      path: 'tests/agent/test_export_current_turn_boundary.py',
      symbol: 'test_refusal_does_not_store_the_previous_assistant_as_this_turn',
      lines: [42, 125],
      role: '对照拒绝回合不借用前轮回复、预检超时不导出、以及成功信封才导出完整问答对。',
    },
    {
      id: "typed-reply",
      commitSha: "915d119c3cd43d5bb17fd5234070ec6ec055402c",
      path: "agent/turn_response_intake.py",
      symbol: "coerce_content_text",
      lines: [
        80,
        111
      ],
      role: "按内容块类型选可见文本"
    },
    {
      id: "typed-reply-test",
      commitSha: "915d119c3cd43d5bb17fd5234070ec6ec055402c",
      path: "tests/agent/test_stream_unmask_5xx.py",
      symbol: "test_probe_typed_thinking_block_is_never_visible_text",
      lines: [
        245,
        262
      ],
      role: "显示、最终文本及存储一致"
    },
    {
      id: "late-monitor",
      commitSha: "cc994602c7dc0363d6bf62b87e00f507bd74ce9b",
      path: "agent/chat_completion_helpers.py",
      symbol: "_monitor_error",
      lines: [
        3941,
        3968
      ],
      role: "迟到监控异常检查最终结果"
    },
    {
      id: "late-monitor-test",
      commitSha: "cc994602c7dc0363d6bf62b87e00f507bd74ce9b",
      path: "tests/agent/test_run_agent_providers_streaming.py",
      symbol: "test_late_monitor_fault_keeps_completed_response",
      lines: [
        582,
        600
      ],
      role: "晚异常不引入重发"
    },
    {
      id: "explicit-answer",
      commitSha: "1b51da093264b1a61d356ea8e70d2752c1d3aeba",
      path: "agent/codex_runtime.py",
      symbol: "saw_answer_item_added",
      lines: [
        1337,
        1361
      ],
      role: "已声明答案的合成门槛"
    },
    {
      id: "bare-delta-test",
      commitSha: "1b51da093264b1a61d356ea8e70d2752c1d3aeba",
      path: "tests/agent/test_codex_pending_tool_text.py",
      symbol: "test_unfinished_answer_without_a_tool_call_needs_a_terminal_frame",
      lines: [
        78,
        96
      ],
      role: "终帧对照裸 delta"
    },
    {
      id: "reasoning-only",
      commitSha: "a509a110e167cc0922c997eddd35547e5e5a2a19",
      path: "agent/codex_runtime.py",
      symbol: "reasoning_only",
      lines: [
        1337,
        1364
      ],
      role: "已完成推理但答案中断的拒绝"
    },
    {
      id: "reasoning-only-test",
      commitSha: "a509a110e167cc0922c997eddd35547e5e5a2a19",
      path: "tests/agent/test_codex_pending_tool_text.py",
      symbol: "test_done_reasoning_does_not_finish_a_partial_answer",
      lines: [
        99,
        117
      ],
      role: "增加完整答案 item 的对照"
    },
    {
      id: "stream-notice",
      commitSha: "d9bf55805746beefcf705f9f3bab27b15828ca47",
      path: "agent/turn_failure_copy.py",
      symbol: "without_stream_notices",
      lines: [
        277,
        285
      ],
      role: "公开净化运行时通知"
    },
    {
      id: "reset-turn-copy",
      commitSha: "d9bf55805746beefcf705f9f3bab27b15828ca47",
      path: "agent/turn_context.py",
      symbol: "_reset_per_turn_agent_state",
      lines: [
        780,
        809
      ],
      role: "新回合重置内部答复缓存"
    },
    {
      id: "cancelled-copy-test",
      commitSha: "d9bf55805746beefcf705f9f3bab27b15828ca47",
      path: "tests/agent/test_codex_stream_supersession.py",
      symbol: "test_words_of_an_interrupted_turn_are_not_kept_for_the_next_one",
      lines: [
        94,
        129
      ],
      role: "当轮可保留与跨轮不可继承"
    },
    {
      id: "public-present",
      commitSha: "fb9a6a2bb2e03c511ad67039a485690091d3a45d",
      path: "gateway/bot_peer_notices.py",
      symbol: "present_reply",
      lines: [
        89,
        118
      ],
      role: "同一出站选择最终可见文本"
    },
    {
      id: "public-present-test",
      commitSha: "fb9a6a2bb2e03c511ad67039a485690091d3a45d",
      path: "tests/gateway/test_bot_peer_runtime_notices.py",
      symbol: "test_a_github_comment_turn_publishes_only_the_answer_or_one_neutral_line",
      lines: [
        153,
        189
      ],
      role: "公开源和私有源差异"
    }
  ],
  sections: [
    {
      heading: '上一轮有答案，本轮只有拒绝说明',
      body: [
        '历史里已有一组成功问答，随后用户又发来新问题。这次请求被拒绝。倒序寻找最近一条助手消息，拿到的恰好是上一轮的答案。把它导出到本轮，会制造一组从未发生的问答。',
        '测试检查两个视图。保存结果里 `messages` 为空而 `final_response` 为 blocked，对外历史仍是原有对话。只有能定位当前用户行时才导出这轮的边界信息。',
        '验证时把两个相邻问题改成相同文本，分别检查行身份和导出的回合字段。仅靠字符串匹配无法判定哪次提交得到了回答。',
      ],
      evidence: ['hermes-turn-identity', 'test-hermes-turn-boundary'],
    },
    {
      heading: "回放与迟到异常各看不同的证据",
      body: [
        "`915d119c` 对结构化内容列表跳过带推理、摘要或遮蔽标记的块，测试要求非流式探测回放、最终回复、保存的消息三处只出现答复。`cc994602` 处理监控异常迟到的窗口：结果已有响应且没有子错误时保留响应，用户中断仍能终止。测试同时检查两组只有一次请求。"
      ],
      evidence: [
        "typed-reply",
        "typed-reply-test",
        "late-monitor",
        "late-monitor-test"
      ]
    },
    {
      heading: "已结束的推理项无法代表答案完整",
      body: [
        "`1b51da09` 对显式开始但未结束的答案，要求终帧才可用收到的 delta 补出答案。兼容未声明 item 的裸 delta。`a509a110` 的另一对照先写入已完成推理项，再将显式答案截断，要求报出缺失终止；补齐答案 item 的 done 后即可使用完整答案。"
      ],
      evidence: [
        "explicit-answer",
        "bare-delta-test",
        "reasoning-only",
        "reasoning-only-test"
      ]
    },
    {
      heading: "为公开答复保留同轮真正送出的文字",
      body: [
        "`d9bf5580` 的断流对照先保留当轮交付文本，另从公开发送文本去掉重连提示。复用同一 Agent 时，新 turn 会重置这类暂存。`fb9a6a2b` 再由 Gateway 出站选择可公开的回答，把运行时失败说明转换成中性通知，测试分别断言 GitHub 与私有源的结果。"
      ],
      evidence: [
        "stream-notice",
        "reset-turn-copy",
        "cancelled-copy-test",
        "public-present",
        "public-present-test"
      ]
    }
  ],
  verification: {
    input: "固定提交 `673fd322` 的 `turn_identity_projection.py` 与 `test_export_current_turn_boundary.py`：前轮有回复、当前回合遭遇拒绝或预检超时，对照成功信封。 追加结构化推理块、迟到监控故障、缺结束事件的回答、跨轮重用和公开出口。",
    assertion: "拒绝与预检超时均不把前轮 assistant 存为本轮输出，恢复后当前锚点仍为未回答用户；仅成功信封导出成对记录。 只有具备交付证明的文字进入当前答复，公开评论按目的地过滤运行时详情。",
    result: '本轮未在本地安装 Hermes 测试依赖运行 pytest；结论基于固定提交 `673fd322` 源码与 4 组单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地 pytest，且不测试真实外部模型的安全拒绝触发规则。',
    command: "# 673fd322 · 在上游仓库根目录运行\npytest -q tests/agent/test_export_current_turn_boundary.py",
  },
  invariants: [
    '当前回合未产出新回复（拒绝或预检超时）时，导出与持久化严禁回退引用上一轮 assistant 消息。',
    '恢复会话时当前回合锚点必须准确停留在未回答的用户行上。',
  ],
  evolutionLog: [
    {
      date: '2026.12.20',
      ref: '673fd32',
      url: 'https://github.com/NousResearch/hermes-agent/commit/673fd322b87f23c84d3aa8dd7a1d189980cc4695',
      change: '【T-137 首次建立】拆解 Hermes 拒绝与预检超时回合的导出边界及恢复锚点保护（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 673fd322',
      url: 'https://github.com/NousResearch/hermes-agent/commit/673fd322b87f23c84d3aa8dd7a1d189980cc4695',
      change: '拒绝时保留历史和导出本轮答案是不同动作，改用具体字段解释。',
    },
    {
      date: "2026.12",
      ref: "915d119c",
      url: "https://github.com/NousResearch/hermes-agent/commit/915d119c3cd43d5bb17fd5234070ec6ec055402c",
      change: "探测回放用同一结构化正文解码。"
    },
    {
      date: "2026.12",
      ref: "cc994602",
      url: "https://github.com/NousResearch/hermes-agent/commit/cc994602c7dc0363d6bf62b87e00f507bd74ce9b",
      change: "迟到的监控故障保留已完成答复。"
    },
    {
      date: "2026.12",
      ref: "1b51da09",
      url: "https://github.com/NousResearch/hermes-agent/commit/1b51da093264b1a61d356ea8e70d2752c1d3aeba",
      change: "显式答案需要完成证据，裸 delta 保持兼容。"
    },
    {
      date: "2026.12",
      ref: "a509a110",
      url: "https://github.com/NousResearch/hermes-agent/commit/a509a110e167cc0922c997eddd35547e5e5a2a19",
      change: "已完成推理不能让截断的显式答案成功。"
    },
    {
      date: "2026.12",
      ref: "d9bf5580",
      url: "https://github.com/NousResearch/hermes-agent/commit/d9bf55805746beefcf705f9f3bab27b15828ca47",
      change: "跨回合清理未发送文本，公开回复去掉重连提示。"
    },
    {
      date: "2026.12",
      ref: "fb9a6a2b",
      url: "https://github.com/NousResearch/hermes-agent/commit/fb9a6a2bb2e03c511ad67039a485690091d3a45d",
      change: "公开出口统一过滤运行时说明并发送中性失败提示。"
    }
  ],
  engineeringChecklist: [
    '导出或持久化本轮回复时，只扫描当前回合 `turn_id` / 当前用户行索引之后的事件，禁止全局取最后一条 assistant 消息。',
    '为“前轮成功 + 本轮拒绝/超时”补齐回归测试，核对导出结果与恢复锚点。',
    "将监控故障放到有效答复后，再将用户 Stop 放到同一时点，分别核对请求数和结果。"
  ],
  relatedLessonIds: ['agent-loop-protocol', 'context-engineering'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
