import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'codex-python-turn-cursor-cancellation',
  repo: "openai/codex",
  repoUrl: "https://github.com/openai/codex",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "47bf479976a66598333fe52a21a407f1c6ce94de",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "Python SDK 取消一次读取，会吞掉哪一条通知？",
  subtitle: "全局 FIFO、独立 turn 游标与晚订阅答复补偿",
  domain: '会话与持久化',
  mechanisms: ['取消传播', '并发控制', '流式合并'],
  scenarios: ['用户中途打断', '流式输出不完整'],
  difficulty: "专家",
  readMinutes: 8,
  oneLiner: "一个等待通知的协程被叫醒，还没真正读到 `first` 就被取消。对全局队列，需要把事件留给下一读者；对已注册的 turn 游标，要保留同一个订阅的读取位置。",
  keyFindings: [
    "全局 readiness 只通知读取机会，实际队列出队发生在恢复后的任务里。",
    "turn 订阅推进独立游标，临时注册和调用方已注册的订阅归属不同。",
    "晚订阅者只补最终答复，完成摘要不会被补进它实际读到的 items。"
  ],
  sourceFiles: [
    {
      id: "global-ready",
      path: "sdk/python/src/openai_codex/_message_router.py",
      commitSha: "75ea1fe0c2acdf400576109b76716d3d19226ed5",
      symbol: "next_global_notification_async",
      lines: [
        212,
        264
      ],
      role: "只在读者被调度后出队并收拾等待队列"
    },
    {
      id: "global-fixtures",
      path: "sdk/python/tests/test_async_client_behavior.py",
      commitSha: "75ea1fe0c2acdf400576109b76716d3d19226ed5",
      symbol: "test_cancelled_global_read_preserves_notifications",
      lines: [
        31,
        104
      ],
      role: "三个取消时间与并发 FIFO、旧 session 的对照"
    },
    {
      id: "cursor",
      path: "sdk/python/src/openai_codex/_message_router.py",
      symbol: "next_async",
      lines: [
        54,
        125
      ],
      role: "推进独立读取位置，取消时保护预存订阅"
    },
    {
      id: "worker-test",
      path: "sdk/python/tests/test_turn_subscriptions.py",
      symbol: "test_cancelled_async_consumer_leaves_other_handle_intact",
      lines: [
        425,
        448
      ],
      role: "单 worker 不被等待占用，另一个订阅正常完成"
    },
    {
      id: "registration-test",
      path: "sdk/python/tests/test_async_client_behavior.py",
      commitSha: "75ea1fe0c2acdf400576109b76716d3d19226ed5",
      symbol: "test_cancelled_read_preserves_the_registered_turn",
      lines: [
        139,
        199
      ],
      role: "已注册与临时注册的清理差异"
    },
    {
      id: "answer-fallback",
      path: "sdk/python/src/openai_codex/_run.py",
      commitSha: "42a3343b359ec440e9d1bbb1e907d208ace331c0",
      symbol: "_final_assistant_response",
      lines: [
        36,
        71
      ],
      role: "用完成快照中未读取的条目补缺"
    },
    {
      id: "result-assembly",
      path: "sdk/python/src/openai_codex/_run.py",
      commitSha: "42a3343b359ec440e9d1bbb1e907d208ace331c0",
      symbol: "_collect_turn_result",
      lines: [
        82,
        113
      ],
      role: "保持实际 items 与 final_response 汇总分离"
    },
    {
      id: "late-join-test",
      path: "sdk/python/tests/test_turn_subscriptions.py",
      commitSha: "42a3343b359ec440e9d1bbb1e907d208ace331c0",
      symbol: "test_late_join_recovers_only_a_missed_answer",
      lines: [
        79,
        128
      ],
      role: "先后订阅、状态、phase、实际读取项和用量断言"
    }
  ],
  sections: [
    {
      heading: "全局事件由恢复到执行的读者拿走",
      body: [
        "在 `75ea1fe` 中，全局异步读者先按事件循环排 readiness future，保护 future 等待，只有任务恢复后才在锁内尝试取一项。等待者取消走 finally，删的是等待者自己，同时通知下一位。其他循环或同步读者抢先拿到，则重设 readiness 并再次等待。",
        "回归分别在事件已缓冲、已经唤醒读者、尚无事件时取消，在另一个事件循环里依序收到 first、second、EOF。并发回归里的同事件循环仍按排队顺序分到不同事件。关闭异步客户端并解绑原 session 时，即便旧路由已经有一项，原等待将报告 transport 关闭。"
      ],
      evidence: [
        "global-ready",
        "global-fixtures"
      ]
    },
    {
      heading: "同一 turn 的每个订阅自己前进",
      body: [
        "在 `47bf479` 中，`_read_ready` 按订阅自己的 cursor 取事件并推进位置，记录每个订阅的已读进度再回收可以丢弃的旧项。异步等待唤醒信号时取消，只退出这次等待。上层 `consume_async` 决定清理归属，取消场景关掉本次隐式创建的游标，调用者预先注册的游标可以接着读。",
        "一个回归把默认线程池限制为一个 worker，取消第一个 handle 后仍可立刻派发无关工作；第二个 handle 最终得到 done，路由的 turn 状态已清空。另一个固定提交 `75ea1fe` 用显式注册检查取消前后插入完成通知的两种时序，取消原读取后仍能取到通知。等待完成时临时添加的隐式注册则随取消释放。"
      ],
      evidence: [
        "cursor",
        "worker-test",
        "registration-test"
      ]
    },
    {
      heading: "晚加入者还能看到最终答复",
      body: [
        "如果先来的订阅收到最终消息，后来订阅只看到了完成事件，`42a3343` 会在状态 completed 且当前汇总答复为空或纯空白时查看 `turn.items`。先按 item ID 排除已见项，再按答复 phase 找未见候选；有非空候选才取它。测试用异常 phase、已知 ID 和 interrupted 等反例卡住这个补偿条件。晚订阅者的实际读取列表仍只包含收到的 items，用量则来自两者都消费到的相同通知。"
      ],
      evidence: [
        "answer-fallback",
        "result-assembly",
        "late-join-test"
      ]
    }
  ],
  verification: {
    input: "创建两个全局读者与两个 turn 订阅，分别在等待中和已唤醒时取消；单独用晚订阅读完成快照。",
    assertion: "first/second 保持 FIFO；既存 turn 游标可继续，临时注册清掉；晚订阅只有非空漏答按条件补偿，items 不添加历史项。",
    result: "仅静态核对固定版本源码与对应测试断言，未本地执行上游测试。",
    limit: "不覆盖持久事件回放、关闭后跨代续读或远端模型进程是否取消。"
  },
  invariants: [
    "readiness 与出队/推进是独立操作。",
    "late handle 的答复补偿不修改它实际读到的事件列表。"
  ],
  engineeringChecklist: [
    "在 wakeup 发出到读者下一次调度之间取消，检查替代读者是否仍能取原事件。",
    "调低默认线程池 worker 数，比较等待通知期间 interrupt、close 与其他请求能否运行。",
    "同时记录 final_response 和 items，分别验证已有非空最终答复、已见的旧 item、interrupt 后快照。"
  ]
};

export default article;
