import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'hermes-occurrence-result-reconciliation',
  repo: "NousResearch/hermes-agent",
  repoUrl: "https://github.com/NousResearch/hermes-agent",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "43ce7e17b51764e6f730f76c78d2094d95a56b1c",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "两个工具调用共用一个 ID，哪个已经有回执？",
  subtitle: "先按调用顺序与持久身份对账，再决定是否可以重试",
  domain: '工具调用',
  mechanisms: ['调用配对', '幂等与去重', '结果校验'],
  scenarios: ['工具回执丢失', '运行中断后继续'],
  difficulty: "专家",
  readMinutes: 8,
  oneLiner: "同一轮有两个写入调用，供应商都叫它们 `call_x`，其中一条返回了结果。Hermes 需要找出结果对应的是哪一次，还要为另一条可能已执行的调用保留不确定性。",
  keyFindings: [
    "持久调用 UID 优先，旧历史在同一用户回合内按最近助手批次与批内顺序回填。",
    "已落盘且可能有副作用的无回执调用，可为模型回放合成 unknown，原始记录不添加假回执。",
    "MCP 区分明确拒答、等待审批与已发送但没有回执。",
    "后续版本统一补齐调用 ID，并以回执自身的身份保住跨代压缩的未知结果。"
  ],
  sourceFiles: [
    {
      id: "occurrence",
      path: "agent/subagents/effect_occurrences.py",
      symbol: "_collect",
      lines: [
        46,
        137
      ],
      role: "按 UID、旧 ID 与出现顺序建立待对账发生项"
    },
    {
      id: "examples",
      path: "tests/agent/subagents/test_effect_occurrences.py",
      symbol: "pending_calls",
      lines: [
        32,
        64
      ],
      role: "重复 ID、未知回执、跨用户边界与空 ID"
    },
    {
      id: "mint",
      commitSha: "3d639b19f43097fa14efbf7b270e1dcad32f5ab4",
      path: "agent/turn_tool_validation.py",
      symbol: "repair_turn_tool_ids",
      lines: [
        101,
        148
      ],
      role: "校验之前补齐调用 ID 和去重"
    },
    {
      id: "validation",
      commitSha: "3d639b19f43097fa14efbf7b270e1dcad32f5ab4",
      path: "tests/agent/test_provider_id_mint_normalization.py",
      symbol: "test_blank_id_unknown_tool_error_result_pairs_with_assistant_call_and_dedupes_retries",
      lines: [
        317,
        377
      ],
      role: "校验短路时 assistant 和错误回执仍配对"
    },
    {
      id: "replay",
      commitSha: "d5256477fa26baafea695497a8ba484545e0ad4f",
      path: "tests/agent/test_replay_cleanup.py",
      symbol: "test_resume_projects_unknown_for_zero_result_durable_side_effect_batch",
      lines: [
        274,
        324
      ],
      role: "持久写调用在模型投影内保留未知，保存口和只读调用作对照"
    },
    {
      id: "effect",
      commitSha: "47e50808d8b87108902e9b237348c4ea188537dd",
      path: "agent/error_surface.py",
      symbol: "_apply_effect_evidence",
      lines: [
        186,
        191
      ],
      role: "发现已可能执行的证据则移除盲重试能力"
    },
    {
      id: "surface",
      commitSha: "47e50808d8b87108902e9b237348c4ea188537dd",
      path: "tests/agent/test_error_surface.py",
      symbol: "test_tools_may_have_run_clears_retryable_on_every_error_surface_branch",
      lines: [
        454,
        482
      ],
      role: "断言同一失败在有无副作用证据时报不同重试状态"
    },
    {
      id: "transport",
      commitSha: "03d80a941db29bb2271356216e07662626450540",
      path: "tools/mcp/handlers.py",
      symbol: "_write_reply_lost",
      lines: [
        821,
        861
      ],
      role: "只有可能有副作用且已发出的工具才进入丢回执判定"
    },
    {
      id: "classify",
      commitSha: "03d80a941db29bb2271356216e07662626450540",
      path: "tools/mcp/lost_reply.py",
      symbol: "reply_lost",
      lines: [
        22,
        40
      ],
      role: "区分 4xx 拒答、代理错误和连接丢失"
    },
    {
      id: "calls",
      commitSha: "03d80a941db29bb2271356216e07662626450540",
      path: "tests/tools/mcp/test_mcp_lost_reply.py",
      symbol: "test_only_a_write_whose_reply_was_lost_may_have_run",
      lines: [
        121,
        193
      ],
      role: "对照只读、发送、重连失败和用户中断的执行次数"
    },
    {
      id: "approval",
      commitSha: "03d80a941db29bb2271356216e07662626450540",
      path: "tests/tools/mcp/test_mcp_input_required.py",
      symbol: "test_running_out_of_time_on_the_approval_is_not_a_lost_reply",
      lines: [
        97,
        114
      ],
      role: "未完成审批与丢失工具回执分开"
    },
    {
      id: "canonical-call-id",
      commitSha: "d036c77e5bfe9c49c7aba3e5260452504add5af4",
      path: "agent/turn_tool_validation.py",
      symbol: "fallback_call_id",
      lines: [
        123,
        148
      ],
      role: "集中规范化和补 ID"
    },
    {
      id: "canonical-call-test",
      commitSha: "d036c77e5bfe9c49c7aba3e5260452504add5af4",
      path: "tests/agent/test_call_id_single_owner.py",
      symbol: "test_repaired_then_serialized_agree",
      lines: [
        56,
        101
      ],
      role: "修复后序列化一致"
    },
    {
      id: "ambiguous-replies",
      commitSha: "3200b2d345ad7970a41b2567922f15a734183972",
      path: "agent/subagents/effect_occurrences.py",
      symbol: "_settle_shared",
      lines: [
        87,
        104
      ],
      role: "歧义回包暂时保守对账"
    },
    {
      id: "sibling-reply-test",
      commitSha: "3200b2d345ad7970a41b2567922f15a734183972",
      path: "tests/agent/subagents/test_effect_occurrences.py",
      symbol: "test_a_full_composite_id_names_one_sibling",
      lines: [
        114,
        133
      ],
      role: "按组合 ID 单独定址"
    },
    {
      id: "reconstruct-lost-reply",
      commitSha: "92c0fcc6f6a1b0868a739fbe058ed0954d50e8d3",
      path: "agent/subagents/effect_fence.py",
      symbol: "_keep_lost_replies",
      lines: [
        144,
        203
      ],
      role: "恢复短回包与原证据"
    },
    {
      id: "archived-sibling-test",
      commitSha: "92c0fcc6f6a1b0868a739fbe058ed0954d50e8d3",
      path: "tests/agent/subagents/test_resume_fence_archived_evidence.py",
      symbol: "test_the_item_id_on_a_reply_outranks_the_uid_two_writes_share",
      lines: [
        401,
        439
      ],
      role: "每个写调用自己的回包归属"
    }
  ],
  sections: [
    {
      heading: "逐次调用对账，不能用 provider ID 做集合减法",
      body: [
        "基准版本里，两个助手行分别保存 u1、u2，供应商 ID 都是 `call_x`。若回执含 u1，它只配给第一次，u2 继续待对账。UID 找不到时也不改用裸 ID 去匹配。旧历史只有 `call_x` 时，取上一个用户消息以来最近的候选助手行，先配从未收到回执的一项，再考虑只有未知回执的一项。合并助手行含三次 `dup` 而只有一条回执时，先完成第一条，第二第三条仍在待对账列表，分别标 `dup`、`dup#2`。没有 ID 的调用用助手消息的锚点和调用位置区分。一次未知或中断仍待对账，后续明确回执可以结清。"
      ],
      evidence: [
        "occurrence",
        "examples"
      ]
    },
    {
      heading: "先确认是哪一个，再记录为什么失败",
      body: [
        "空白调用 ID 在验证前按工具名、规范化参数和本批位置补齐。未知工具立即产生错误结果，第二次遇到同形输入会得到 `_d2` 后缀。坏 JSON 的夹具把预算设为已失败两次，第三次才插入恢复结果。两条路径都核对 assistant 调用和 tool 错误回执的 ID 相同。恢复测试把只有写调用、没有结果的历史读进模型视图。无论后面有没有另一条用户输入，都生成一条 `effect_disposition: unknown`，显示视图和持久行保持原样。换成只读工具时，零回执批次可裁掉。"
      ],
      evidence: [
        "mint",
        "validation",
        "replay"
      ]
    },
    {
      heading: "MCP 真正少的是哪条消息",
      body: [
        "本地 HTTP 夹具先让 `send` 执行一次，随后断流、挂起或返回代理 502。请求已发且允许副作用，响应带 `outcome_uncertain`。换成只读 `look`、4xx 拒绝或服务器明确给回 RPC 错误则不带该标志。首次 401 后登录再发送，判断依据变成第二次结果。认证重连很慢而第二次实际收到 502 时仍是未知。新用户消息中断正在跑的写调用也要保留未知，且不增加服务器错误计数。等待人答复 `input_required` 已收到服务器回答，甚至让该测试按可能写入分类，审批超时仍无未知副作用标志。"
      ],
      evidence: [
        "transport",
        "classify",
        "calls",
        "approval"
      ]
    },
    {
      heading: "知道可能有副作用后，重试入口要一起变",
      body: [
        "独立的 turn 错误回执测试把同一失败分别带着和不带 `tools_may_have_run` 返回。前者明确写入 `retryable: false`，后者保留原分类。MCP 的工具级未知与 turn 级是否继续建议重试是两个输出层，调试时应在各自入口核对实际字段。"
      ],
      evidence: [
        "effect",
        "surface"
      ]
    },
    {
      heading: "统一补 ID，再按证据给对应调用结清",
      body: [
        "`d036c77e` 用同一个确定函数补 ID。None、空串、null 和 `{}` 在计算时都以 `{}` 处理，调用位置也参与计算。持久化时原参数照存。",
        "`3200b2d3` 对复用旧 ID 的批次细分证据。读文件和写入共用 ID 时，标出工具名的回执可以结清其中一个。没有工具名或组合 ID，且有多个不同调用能接收回执时，单条明确答复也不能任选其一结清。只有整组收到足量且全部明确的答复，才能一起结清。"
      ],
      evidence: [
        "canonical-call-id",
        "canonical-call-test",
        "ambiguous-replies",
        "sibling-reply-test"
      ]
    },
    {
      heading: "压缩后的短回包可以仍是丢回执",
      body: [
        "`92c0fcc6` 先按回包自身的键将缩短副本与原回包对上，再补回原来仍未结清的状态。测试让两个写调用同名并共享普通 ID 和 UID，仅用 `call_1|fc_i` 区分。调换压缩副本顺序后，写入 `T-0` 仍待核查。已完成的 `T-1` 若保留自身回执可结清，若回执被裁掉则也要读回核对。"
      ],
      evidence: [
        "reconstruct-lost-reply",
        "archived-sibling-test"
      ]
    }
  ],
  evolutionLog: [
    {
      date: "2026.12",
      ref: "d036c77e",
      url: "https://github.com/NousResearch/hermes-agent/commit/d036c77e5bfe9c49c7aba3e5260452504add5af4",
      change: "统一缺失工具调用 ID 的生成。"
    },
    {
      date: "2026.12",
      ref: "3200b2d3",
      url: "https://github.com/NousResearch/hermes-agent/commit/3200b2d345ad7970a41b2567922f15a734183972",
      change: "重复 ID 的兄弟调用根据回执证据分别结清。"
    },
    {
      date: "2026.12",
      ref: "92c0fcc6",
      url: "https://github.com/NousResearch/hermes-agent/commit/92c0fcc6f6a1b0868a739fbe058ed0954d50e8d3",
      change: "恢复跨代搬运的短回包时保留未知结果。"
    }
  ],
  verification: {
    input: "重复或缺 ID 的调用批次，无回执写调用的持久化恢复，及写工具已执行但丢回执、明确拒绝、等待审批的 MCP 对照。 追加空参数变体、共享普通 ID 的同批工具及缩短后跨代搬运的回包。",
    assertion: "只结清回执真正对应的发生项。模型恢复能看到 unknown，数据库无假结果，MCP 写丢回执不建议盲重试。 前后补 ID 一致，短回包重建后只结清证据所指的调用。",
    result: "仅静态核对固定版本源码与上游测试断言，未本地执行上游测试。",
    limit: "各机制引自不同提交。未实跑测试，未验证远端业务是否持久化副作用或服务端提供幂等。"
  },
  invariants: [
    "回执未知仍然是未结清状态，不能凭重复 ID 或下一轮用户消息覆盖。",
    "明确拒答、等待审批和发出后没收到回执须传不同证据。"
  ],
  engineeringChecklist: [
    "造两次同 ID 调用，交换真实 UID 的回执顺序后检查剩余待对账项。",
    "将响应中断放在服务端确认调用前后，分别记录服务端执行数与客户端标志。",
    "检查模型恢复投影和存储行，确保占位 unknown 没变成实际落盘回执。",
    "让同名同 ID 的两个写调用使用不同的组合 ID，交换、截断回包后核对待查明的写入。"
  ]
};

export default article;
