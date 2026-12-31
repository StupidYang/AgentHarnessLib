import type { SourceTeardown } from '../../types';

export default {
  id: 'deerflow-sandbox-lease-wait-executor-starvation',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'sandbox',
  commitSha: 'dac2506e496d7b3ed38f30a032ae444490778391',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '等待沙箱锁时，谁还跑得动释放工作？',
  subtitle: '用事件循环上的等待信号替换占用线程的锁等待',
  domain: '沙箱与运行环境',
  mechanisms: ['锁与租约', '补偿清理', '并发控制'],
  scenarios: ['任务排队与阻塞', '并发写入冲突'],
  difficulty: '专家',
  readMinutes: 4,
  oneLiner: '一个同步线程持有沙箱键，异步请求要接手同一个键。如果把每个阻塞的 acquire 交给线程池，释放资源或推进另一个请求的工作也可能抢不到线程。DeerFlow 给不需要线程执行的等待路径单独注册唤醒信号。',
  keyFindings: [
    "异步等待者在表锁内试拿资源锁，失败则立即登记 Future，此后只挂起协程。",
    "同步 holder 释放后由 checkin 从对应事件循环唤醒等待者，醒来仍要重新竞争。",
    "取消清掉登记，关闭唤醒等待者并拒绝新 holder，当前临界区可以正常退出。"
  ],
  sourceFiles: [
    {
      id: 'acquire',
      path: 'backend/packages/harness/deerflow/sandbox/acquire_serialization.py',
      symbol: 'hold_async_without_worker',
      lines: [
        223,
        249
      ],
      role: '非阻塞检查和 Future 登记在同一表锁'
    },
    {
      id: 'signal',
      path: 'backend/packages/harness/deerflow/sandbox/acquire_serialization.py',
      symbol: '_wake_async_waiters',
      lines: [
        251,
        302
      ],
      role: '跨循环唤醒、关闭和引用回收'
    },
    {
      id: 'holder',
      path: 'backend/packages/harness/deerflow/sandbox/acquire_serialization.py',
      symbol: 'hold',
      lines: [
        149,
        157
      ],
      role: '同步持有者释放后进入统一清理'
    },
    {
      id: 'test-progress',
      path: 'backend/tests/test_acquire_serialization.py',
      symbol: 'test_waiter_leaves_a_held_lock_on_cancel_or_close',
      lines: [
        220,
        280
      ],
      role: '检验同步 holder 推进以及等待者取消和关闭分支'
    },
    {
      id: "separate-cleanup",
      path: "backend/packages/harness/deerflow/sandbox/lease.py",
      symbol: "_release_unbound_acquire_async",
      lines: [
        418,
        436
      ],
      role: "持 scope 锁时用独立清理池赔偿",
      commitSha: "9a5c4d554b48a1fa800bbd31d8bc8f34b6464edb"
    },
    {
      id: "acquire-cancel",
      path: "backend/packages/harness/deerflow/sandbox/lease.py",
      symbol: "rollback_task",
      lines: [
        730,
        755
      ],
      role: "等待 provider 和回滚后才退出",
      commitSha: "9a5c4d554b48a1fa800bbd31d8bc8f34b6464edb"
    },
    {
      id: "rollback-race",
      path: "backend/tests/test_sandbox_leases.py",
      symbol: "test_acquire_rollback_completes_while_a_writer_waits_for_the_same_scope",
      lines: [
        1097,
        1147
      ],
      role: "堵住默认池并观察回滚和 writer",
      commitSha: "9a5c4d554b48a1fa800bbd31d8bc8f34b6464edb"
    },
    {
      id: "cleanup-race",
      path: "backend/tests/test_sandbox_leases.py",
      symbol: "test_lease_cleanup_completes_with_write_checks_queued_ahead",
      lines: [
        1552,
        1603
      ],
      role: "release 与 cancel 也穿过积压",
      commitSha: "9a5c4d554b48a1fa800bbd31d8bc8f34b6464edb"
    }
  ],
  sections: [
    {
      heading: '把试锁和订阅放到一次表锁操作里',
      body: [
        "设同步进程内线程占着键 k。异步侧以非阻塞方式探测 k，失败就登记事件循环 Future。若两步之间放掉表锁，holder 恰好释放后可能找不到登记，新 waiter 从此等不到消息。现在 holder 释放以后仍要进 checkin 的表锁，才能收集等待者，两个动作不会漏掉彼此。",
        "被唤醒表示 k 值得再抢一次，多个等待者可能一起醒，仍以资源锁为裁决。跨线程通知通过等待者所属循环的 `call_soon_threadsafe` 送达，循环已关闭时忽略对应通知失败。"
      ],
      evidence: [
        "acquire",
        "signal",
        "holder"
      ]
    },
    {
      heading: '取消与关停要让等待表收敛',
      body: [
        "回归让同步 holder 占着键，异步 waiter 到达后仍处于等待，holder 退出便可以继续。另一组测试在 holder 未退出时取消 waiter 或关闭 serializer。前者上抛 `CancelledError`，后者上抛 `AcquireSerializerClosed`，两组都在 holder 退出后检查键没有挂起记录。",
        "这给尚未开始真正沙箱工作的等待留下了释放线程的机会。进入执行器的同步操作仍受线程池容量约束。"
      ],
      evidence: [
        "test-progress"
      ]
    },
    {
      heading: "申请回滚也必须绕过等待写的默认池",
      body: [
        "异步申请仍持有同线程的串行锁时，可能被取消或拿到无法绑定的实例。默认池里的同步写前检查恰在等该锁，回滚若排在同一个池里，持锁者等回滚，默认池的执行线程却在等同一把锁。未绑定结果由单独清理池返回给 provider，release 和 cancel 同样保留可用调度资源。",
        "回归用两个默认池线程，一条停在测试用的救援信号上，另一条执行被锁阻塞的写前检查。分别让申请取消后返回一个真实实例，或让 provider 返回不可用 ID。测试要求回滚和 writer 一起完成，子 owner 无生效绑定，provider 收到正确 ID；申请仍报告自身取消或不可用。"
      ],
      evidence: [
        "separate-cleanup",
        "acquire-cancel",
        "rollback-race",
        "cleanup-race"
      ]
    }
  ],
  evolutionLog: [
    {
      date: "2026.12.31",
      ref: "9a5c4d55",
      url: "https://github.com/bytedance/deer-flow/commit/9a5c4d554b48a1fa800bbd31d8bc8f34b6464edb",
      change: "申请取消或失败的回滚走独立执行器，保留同 scope 串行保证。"
    }
  ],
  verification: {
    input: "用同步 holder 持有 k，在异步侧加入同键 waiter，分别放行 holder、取消 waiter 或关闭 serializer。 此次还核对默认执行器堵塞，同时让持作用域锁的申请取消或收到不可绑定沙箱。",
    assertion: "正常放行唤醒 waiter，取消与关闭分别得到各自的异常，最后 k 没有待处理引用。 此次还核对回滚释放正确 ID，writer 继续，失败或取消新 owner 无绑定。",
    result: "静态核对固定版本实现与回归断言，未运行上游测试。",
    limit: "用线程池和 provider 测试替身，未验证远程集群。",
    command: "# dac2506e · 在 backend 目录运行\nuv run pytest tests/test_acquire_serialization.py -k 'waiter or critical_section'"
  },
  invariants: [
    "等待分支不占用任一执行器的工作线程。",
    "关停不会抢走已取得的资源锁，持有者退出时仍执行释放。"
  ],
  engineeringChecklist: [
    "用同一个沙箱键记录 holder、waiter、release 三者的事件顺序。",
    "在登记后触发关闭，确认异常类型和引用计数都正确。",
    "默认池的前置写检查全部被阻塞时，验证申请、取消和释放的收尾。"
  ]
} satisfies SourceTeardown;
