import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'hermes-local-processing-error-retry',
  repo: "NousResearch/hermes-agent",
  repoUrl: "https://github.com/NousResearch/hermes-agent",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "f71506ff5df31b7394aaa323d9ed4db52301e1cd",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "同一轮报错，哪里可以重试，哪里应该立即收尾？",
  subtitle: "区分本地处理失误、传输临时故障和请求本身超过模型容量",
  domain: '执行循环',
  mechanisms: ['终止条件', '重试与退避', '参数校验'],
  scenarios: ['模型请求失败', '排查运行异常'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "模型回复已经到手，本地历史处理却抛异常。另一轮是在发送时连接失败。两件事都可能在同一个循环里出现，Hermes 用异常发生阶段和可改变的输入条件控制重试。",
  keyFindings: [
    "本地处理回溯必须命中明确的模块，而且没有经过 API 处理。",
    "发送层暂时故障可在内层重试，永久错误的外层也有独立上限。",
    "单条消息独自超窗时重开空会话也无效，提供方错误中的数字需要确认单位和来源。"
  ],
  sourceFiles: [
    {
      id: "trace",
      path: "agent/turn_loop_errors.py",
      symbol: "_traceback_module_names",
      lines: [
        24,
        52
      ],
      role: "用限定模块名判断异常传播位置"
    },
    {
      id: "verdict",
      path: "agent/turn_loop_errors.py",
      symbol: "_is_local_processing_error",
      lines: [
        122,
        197
      ],
      role: "本地错误直接退出与外层错误上限"
    },
    {
      id: "cases",
      path: "tests/agent/test_outer_error_retry_bound.py",
      symbol: "test_session_rules_turns_local_bug_exits_immediately",
      lines: [
        207,
        285
      ],
      role: "本地模块、同名模块、真实发送函数的三个夹具"
    },
    {
      id: "bot",
      commitSha: "89c52017127ff595ac685f9b314f1cc0a97b338d",
      path: "gateway/session_bot.py",
      symbol: "_retry_eligible",
      lines: [
        568,
        589
      ],
      role: "已保存的消息独自超窗则不创建重试准入"
    },
    {
      id: "bot-check",
      commitSha: "89c52017127ff595ac685f9b314f1cc0a97b338d",
      path: "tests/gateway/test_session_bot_retry.py",
      symbol: "test_a_message_larger_than_the_window_is_never_retried",
      lines: [
        167,
        175
      ],
      role: "恢复 Bot 后仍只存在一次准入"
    },
    {
      id: "number",
      commitSha: "8df44980d43281834a1c330b4345cc951dc9f21d",
      path: "agent/compaction/policy.py",
      symbol: "stated_window",
      lines: [
        185,
        225
      ],
      role: "从提供方错误解析可信 token 窗口"
    },
    {
      id: "adoption",
      commitSha: "8df44980d43281834a1c330b4345cc951dc9f21d",
      path: "agent/turn_overflow.py",
      symbol: "_adopt_provider_context_limit",
      lines: [496, 541],
      role: "先判断过小窗能否用于当前会话，再决定是否允许写模型容量缓存"
    },
    {
      id: "limit",
      commitSha: "8df44980d43281834a1c330b4345cc951dc9f21d",
      path: "tests/agent/compaction/test_overflow_small_window.py",
      symbol: "test_only_usable_windows_are_adopted_and_saved",
      lines: [
        20,
        58
      ],
      role: "核对过小值、现有配置较低及无关数字的处理"
    }
  ],
  sections: [
    {
      heading: "一次发送成功之后，本地出错该怎么办",
      body: [
        "外层 `try` 既保护模型调用也保护本地历史处理。Hermes 从异常栈取限定模块名，同时要求存在本地 helper 且没有模型发送 helper，才认定为本地处理错误。`session_rules.turns` 抛异常时，测试的 api_calls 为 1，退出原因 `local_processing_error`，保留 `failed=False` 的未完成语义。换成第三方同名 `turns.py`，局部错误分支不命中，外层到 8 次给 `repeated_outer_errors`。"
      ],
      evidence: [
        "trace",
        "verdict",
        "cases"
      ]
    },
    {
      heading: "连接错误和固定容量有不同重试入口",
      body: [
        "发送函数夹具前两次抛 `ConnectError`、第三次返回正文 `recovered`，外层错误处理器若被调用测试就失败，最终断言已完成。Bot 交付的恢复路径则先确认原准入已终止失败，有已提交结果且此前没有派发对应 retry。对 `context_length` 有值且单条输入粗估已达到这一上限的情况，不再为清空历史后的同一消息创建重试。八千字符的 Bot 夹具在恢复后仍只有一条准入。"
      ],
      evidence: [
        "cases",
        "bot",
        "bot-check"
      ]
    },
    {
      heading: "恢复需要一个可信的容量数字",
      body: [
        "恢复收到 `n_keep: 999999 >= n_ctx: 8192` 时，8192 是模型窗候选，999999 是这次请求的保留量。字符或字节上限和消息数组条数也不能作模型窗。解析之后还有第二道判断。原窗口 262144 时，8192 低于通用门槛，只给提示；原来已固定在低容量 32768 的会话可缩到 16384，但这个值只在当前会话生效。第三组把提供方值设为正好达到通用门槛，测试同时看到 compressor 更新和 endpoint 的缓存读回。这样，下次从同一端点启动时不会因为旧会话的特殊配置被误判为完全不可用。"
      ],
      evidence: [
        "number",
        "adoption",
        "limit"
      ]
    }
  ],
  verification: {
    input: "本地 session_rules 异常、同名第三方模块异常和发送瞬态失败。另造超窗 Bot 单条输入及混合 units 的提供方错误。",
    assertion: "本地处理只走一次 API，真正瞬态连接错误进入内层并第三次恢复，超窗消息恢复后仍只有一次准入，错误额度不会进入缓存。",
    result: "仅静态核对固定版本源码与上游测试断言，未本地执行上游测试。",
    limit: "模型调用、超窗与 Bot 都来自不同固定夹具，未验证真实 endpoint 的可发送窗口和网络错误分类。"
  },
  invariants: [
    "外层异常的归因看异常传播阶段，不能只看文件名。",
    "可以缩减的历史窗口与输入单条超窗需要不同重试结论。",
    "解析到窗口不代表适用于当前容量策略和持久缓存。"
  ],
  engineeringChecklist: [
    "分别在 API 请求前、传输中和收到响应后注入错误，记录实际调用计数和终止原因。",
    "给 Bot 无历史的新会话传入单条超窗输入，恢复后核对准入记录数。",
    "用同一错误模板修改 token、byte 和 quota 数字，验证解析、采用、持久化分别由什么证据触发。"
  ]
};

export default article;
