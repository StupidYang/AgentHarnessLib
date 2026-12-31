import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'codex-python-close-reentry-barrier',
  repo: "openai/codex",
  repoUrl: "https://github.com/openai/codex",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "19455813f987646687bbbffba920b0b2a2cc4ba6",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "关闭、重启、恢复：Codex Python SDK 如何守住原进程边界？",
  subtitle: "从本地子进程清理屏障到旧请求隔离和延迟加载",
  domain: '沙箱与运行环境',
  mechanisms: ['并发控制', '资源回收', '重试与退避'],
  scenarios: ['环境启动或退出', '运行中断后继续'],
  difficulty: "专家",
  readMinutes: 11,
  oneLiner: "本地 App Server 的关闭工作被卡住，调用者取消了 `close()`，另一个协程立刻重进 `AsyncCodex`。新一轮初始化需要等旧工作释放。旧请求即使还有回包或重试额度，也不能借新进程发送。",
  keyFindings: [
    "本地关闭的清理 worker 受屏障保护，反复取消调用者不会提前解开重入。",
    "旧通知缓冲先由原路由读完，另一代进程在新路由上启动；失败的操作继续或重放均检查边界。",
    "取消归档只在返回未加载时标记延迟加载，首轮前再用原路由确认需要 resume。"
  ],
  sourceFiles: [
    {
      id: "worker-handoff",
      path: "sdk/python/src/openai_codex/async_client.py",
      symbol: "_begin_close",
      lines: [
        249,
        278
      ],
      role: "先预留 worker，再撤销启动及分离旧 session"
    },
    {
      id: "reentry-barrier",
      path: "sdk/python/src/openai_codex/api.py",
      symbol: "_closing",
      lines: [
        613,
        675
      ],
      role: "高层初始化等待、本地清理不可提前释放"
    },
    {
      id: "reentry-tests",
      path: "sdk/python/tests/test_client_shutdown.py",
      symbol: "test_cancelled_close_finishes_before_reentry",
      lines: [
        42,
        130
      ],
      role: "记录旧 child、metadata 和迟到 child 的关闭结果"
    },
    {
      id: "new-router",
      path: "sdk/python/src/openai_codex/client.py",
      commitSha: "d63d8f77cc13d543002a2c31845e459780be6b73",
      symbol: "MessageRouter",
      lines: [
        275,
        305
      ],
      role: "进程重新启动时切换已关闭的路由"
    },
    {
      id: "write-boundary",
      path: "sdk/python/src/openai_codex/client.py",
      commitSha: "d63d8f77cc13d543002a2c31845e459780be6b73",
      symbol: "_write_message",
      lines: [
        997,
        1017
      ],
      role: "确认进程、路由身份与 EOF 的读写失效点"
    },
    {
      id: "drain-restart",
      path: "sdk/python/tests/test_client_transport.py",
      commitSha: "d63d8f77cc13d543002a2c31845e459780be6b73",
      symbol: "test_notification_readers_drain_buffered_messages_then_observe_eof",
      lines: [
        41,
        91
      ],
      role: "旧缓冲排空、EOF 持续可见、新进程通知"
    },
    {
      id: "no-transfer",
      path: "sdk/python/tests/test_client_transport.py",
      commitSha: "d63d8f77cc13d543002a2c31845e459780be6b73",
      symbol: "test_restart_does_not_transfer_an_in_flight_operation_to_the_new_process",
      lines: [
        155,
        205
      ],
      role: "旧操作在进程替换过程失败"
    },
    {
      id: "overload",
      path: "sdk/python/src/openai_codex/errors.py",
      commitSha: "bb31330e6a7b43e2327c5448d156e5a61171f9d1",
      symbol: "map_jsonrpc_error",
      lines: [
        97,
        134
      ],
      role: "识别明确的队满回复并保留已有 overload 分类"
    },
    {
      id: "same-proc",
      path: "sdk/python/src/openai_codex/client.py",
      commitSha: "bb31330e6a7b43e2327c5448d156e5a61171f9d1",
      symbol: "_request_with_retry_on_overload",
      lines: [
        842,
        867
      ],
      role: "重试闭包锁定原路由并检查进程"
    },
    {
      id: "no-retry-after-cancel",
      path: "sdk/python/tests/test_client_retries.py",
      commitSha: "bb31330e6a7b43e2327c5448d156e5a61171f9d1",
      symbol: "test_cancelling_async_backoff_stops_retries",
      lines: [
        21,
        120
      ],
      role: "尝试预算、重启和取消的对照"
    },
    {
      id: "delay-cap",
      path: "sdk/python/src/openai_codex/retry.py",
      commitSha: "59e376032dff9df5c912229456bb4afc95d5fd18",
      symbol: "retry_on_overload",
      lines: [
        12,
        41
      ],
      role: "初始延迟与抖动上界计算"
    },
    {
      id: "delay-test",
      path: "sdk/python/tests/test_public_api_runtime_behavior.py",
      commitSha: "59e376032dff9df5c912229456bb4afc95d5fd18",
      symbol: "test_retry_jitter_respects_max_delay",
      lines: [
        352,
        371
      ],
      role: "记录实际传给休眠函数的指定等待"
    },
    {
      id: "sync-unarchive",
      path: "sdk/python/src/openai_codex/api.py",
      commitSha: "8d7785d4753f983354aa52f0910cf7e10515f876",
      symbol: "_resume_on_turn",
      lines: [
        383,
        388
      ],
      role: "从 unarchive 返回状态得到延迟加载标志"
    },
    {
      id: "async-unarchive",
      path: "sdk/python/src/openai_codex/api.py",
      commitSha: "8d7785d4753f983354aa52f0910cf7e10515f876",
      symbol: "_resume_on_turn",
      lines: [
        767,
        773
      ],
      role: "异步入口同样只设置延迟加载条件"
    },
    {
      id: "still-unloaded",
      path: "sdk/python/src/openai_codex/client.py",
      commitSha: "8d7785d4753f983354aa52f0910cf7e10515f876",
      symbol: "_resume_if_unloaded",
      lines: [
        1165,
        1219
      ],
      role: "发送首个 turn 前复查状态并保持原路由"
    },
    {
      id: "unarchive-fixture",
      path: "sdk/python/tests/test_public_api_runtime_behavior.py",
      commitSha: "8d7785d4753f983354aa52f0910cf7e10515f876",
      symbol: "test_unarchived_thread_loads_only_when_needed",
      lines: [
        162,
        247
      ],
      role: "同步异步的状态分支、首轮失败和再次启动"
    }
  ],
  sections: [
    {
      heading: "调用者取消时保住 close 的屏障",
      body: [
        "在 `1945581`，低层先提交独立关闭 worker，再分离 session、撤销仍在等待的启动工作。worker 等分离确认后才对原会话执行 close。高层把 metadata 清空并递增 generation，本地进程清理期间通过 `_closing` 让新的 `_initialize` 等待。取消当前等待时，高层继续收完遗留 worker，最后释放屏障并返回取消；定制 transport 有独立关闭分支。",
        "固定夹具把 worker 卡在孩子关闭前或关闭之后，重复取消 close 后触发另一次 enter。两个请求都等待，metadata 此时取不到；闸门放行后第一次调用抛取消、旧子进程已退出、另一次 enter 能取得不同的 metadata。反向夹具在启动返回前预先拿到子进程，再做两次 close，两个 close 都等子进程收完并且临时配置移除。"
      ],
      evidence: [
        "worker-handoff",
        "reentry-barrier",
        "reentry-tests"
      ]
    },
    {
      heading: "旧进程的通知留在原路由",
      body: [
        "在 `d63d8f7`，启动发现旧路由关闭后会生成新的 MessageRouter。写入时还检查调用开始时拿到的 router 与当前 router 是否同一对象，并要求路由仍开放。stdout EOF 使原路由进入失败状态。已有缓冲通知可先读，读完持续收到同一关闭原因；旧 turn/goal/login 操作不会被发送至新进程。",
        "测试将 ready 先排入缓冲再标 EOF，确认 global 和 login 都能读到 ready，之后连续读取都报 stdout closed。启停两轮的夹具每轮能读取 ready。跨代隔离另由参数化夹具直接断言。替换发生在旧请求发送前或收到早期回复后，turn、goal 或 login 操作抛传输关闭，新进程的 stdin 一行也没有收到。"
      ],
      evidence: [
        "new-router",
        "write-boundary",
        "drain-restart",
        "no-transfer"
      ]
    },
    {
      heading: "退避结束也要重新确认目标进程",
      body: [
        "在 `bb31330`，队列满的预入队拒绝有特定错误三元组；同一个数字码可能只是订阅数达上限，只有匹配拒绝或已有的 overload 类型/元数据条件才进入重试。客户端重试闭包捕获原进程与 router，重试前对比进程对象。异步调用取消会结束等待；若随机等待期间替换进程，下一次发送被拒。测试验证已尝试次数为一，而同进程真正队满时可以按额度再试。",
        "抖动上限属于另一个独立条件。`59e3760` 的回归把 time.sleep 换成记录器，初始 10 秒与 2 秒 cap 的组合仍只记录 1.6 秒两次；在上界采样的较短初始等待最多走到 2 秒。该数值控制等待参数，不约束 RPC 本身耗时。"
      ],
      evidence: [
        "overload",
        "same-proc",
        "no-retry-after-cancel",
        "delay-cap",
        "delay-test"
      ]
    },
    {
      heading: "未加载的归档线程何时允许恢复",
      body: [
        "在 `8d7785d`，同步和异步的 unarchive 取返回的线程 ID，仅当状态为 `notLoaded` 时标记第一次 turn 需要复查。首个 turn 先检查活跃目标与参数，然后读取当前线程状态；只有仍是 notLoaded 才在捕获的路由发 `thread/resume`。线程已经由别处加载时，跳过额外 resume，避免重新挂接带出已在活动的请求。",
        "固定 sync/async 夹具观察 notLoaded 后仍未加载、已经 active、初始 idle 三种状态；未加载时第一次 resume 返回 busy，请求未进入 turn/start。下一次带指定权限与 cwd 恢复同一 ID，之后才观察到 first、second 两条 turn 请求。这组测试查恢复与开轮的 RPC 顺序。新进程没有收到旧调用的断言属于前文的 d63d8f7 夹具。"
      ],
      evidence: [
        "sync-unarchive",
        "async-unarchive",
        "still-unloaded",
        "unarchive-fixture"
      ]
    }
  ],
  verification: {
    input: "假本地 App Server 卡关闭与启动，给旧 reader 排入通知后产生 EOF；在 retry 间隙换进程；分别模拟三个 unarchive 后状态。",
    assertion: "关闭 worker 结束前无重入，旧 EOF 停在旧路由，同对象检查中止跨进程重试；未加载线程先复查和按需 resume。",
    result: "仅静态核对固定版本源码与对应测试断言，未本地执行上游测试。",
    limit: "多个固定版本各自支持一段结论。未运行上游 pytest，未覆盖自定义 transport 或远端进程的实际回收。"
  },
  invariants: [
    "close 调用者和后台清理 worker 的任务生命周期独立。",
    "同一连接内可以重试的条件不能用于迁移旧请求到新 child。",
    "unarchive 返回 notLoaded 只触发首轮前复查。"
  ],
  engineeringChecklist: [
    "复现重入竞争时，在 worker 释放前验证重新 initialize 没返回，释放后核对旧 PID 和新 metadata。",
    "用各代不同的标记和 RPC ID，分别检查 EOF 前旧缓冲、EOF 后旧等待与新进程首条消息。",
    "用 read 后状态改变或 resume 返回 busy 的夹具，确认首个有效 turn 的 thread ID 和 router 一致。"
  ]
};

export default article;
