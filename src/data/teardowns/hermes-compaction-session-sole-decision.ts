import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'hermes-compaction-session-sole-decision',
  repo: "NousResearch/hermes-agent",
  repoUrl: "https://github.com/NousResearch/hermes-agent",
  language: "Python",
  subsystem: "compaction",
  commitSha: "c0d5167c3b5f13d0e92c3a79e8405cd2f8114c50",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "同一个压缩器，何时可以暂缓，何时必须重新判断",
  subtitle: "把软阈值、临时暂停与模型窗口分开",
  domain: '上下文工程',
  mechanisms: ['摘要压缩', '预算分配'],
  scenarios: ['上下文超长'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "三次压缩后都迅速回到软阈值，系统可能暂停自动压缩，避免每轮都在整理历史。第三次跨过模型窗口时，再沿用这条暂停规则，重试就可能持续撞到供应商拒绝。",
  keyFindings: [
    "例行预检与实际溢出恢复可以使用同一决策接口，并保留不同的门槛。",
    "预检的暂缓理由与真正阻止压缩的冷却状态分开。",
    "快速反弹的暂停必须在达到硬窗口时解除。"
  ],
  sourceFiles: [
    {
      id: "decision",
      path: "agent/compaction/session.py",
      symbol: "before_request",
      lines: [
        164,
        295
      ],
      role: "预检与溢出决策"
    },
    {
      id: "latch-test",
      path: "tests/agent/compaction/test_phase2_c_sole_decision_owner.py",
      symbol: "test_before_request_decides_threshold_then_holds_then_one_latch_read",
      lines: [
        88,
        134
      ],
      role: "短路与单次读取"
    },
    {
      id: "overflow-test",
      path: "tests/agent/compaction/test_phase2_c_sole_decision_owner.py",
      symbol: "test_an_overflow_recheck_ignores_every_elective_hold",
      lines: [
        136,
        153
      ],
      role: "给定溢出绕过预检等待"
    },
    {
      id: "refill",
      commitSha: "4a3640ef0b22d0588f2d5ddf1ba8531f9c6a11e5",
      path: "agent/compaction/attempt.py",
      symbol: "note_over_threshold",
      lines: [
        713,
        745
      ],
      role: "硬窗口打断暂停"
    },
    {
      id: "refill-test",
      commitSha: "4a3640ef0b22d0588f2d5ddf1ba8531f9c6a11e5",
      path: "tests/agent/compaction/test_refill_watch_and_resume_guard_properties.py",
      symbol: "test_compressor_admits_a_trip_making_crossing_past_the_window",
      lines: [
        383,
        424
      ],
      role: "回升序列与窗口边界"
    }
  ],
  sections: [
    {
      heading: "按触发类型判断是否等待",
      body: [
        "把同一请求送进两个入口。配置关闭压缩，或请求尚在预检阈值内时，常规入口直接返回，准入状态读取为零。超过阈值才检查评审分叉、等待真实用量等条件，余下需要判断的请求仅查询一次准入。已经有上层取得的准入结果时，也会直接采用。供应商明确拒绝并报告较小窗口时，重新测量压力，绕过软阈值场景的暂缓条件。完全关闭压缩仍不开放恢复。测试逐个注入临时限制，对比溢出复核有无这些限制的结果。"
      ],
      evidence: [
        "decision",
        "latch-test",
        "overflow-test"
      ]
    },
    {
      heading: "软阈值附近可暂停，硬窗口外要放行",
      body: [
        "另一提交的压缩器测试给出临界反例。窗口为 128,000、软阈值为 120,000。两次压缩后都迅速涨回 121,000，第三次仍在 121,000 时可暂停整理，因为原请求放得下。第三次换成 128,500，即使本次刚触发暂停也立刻撤掉，让压缩准入继续。这样在发出请求之前已经处理满窗，供应商静默截断时也不必等待溢出错误。"
      ],
      evidence: [
        "refill",
        "refill-test"
      ]
    }
  ],
  verification: {
    input: "模拟例行预检与拒绝后的重测，注入等待状态，并构造第三次反弹在硬窗口内外的两组序列。",
    assertion: "准入读口最多调用一次。第三次在软阈值与窗口之间可以暂停，越过完整窗口的场景通过准入。",
    result: "仅静态核对固定版本源码与上游测试断言，未本地执行上游测试。",
    limit: "源码和断言覆盖策略分支，实际供应商的报错、压缩后能否装入请求取决于后续恢复。"
  },
  invariants: [
    "把触发类型放进压缩决策的输入。",
    "让暂停理由能被日志或 UI 正确解释。",
    "硬窗口与压缩触发水位分别传给监视器。"
  ],
  engineeringChecklist: [
    "预检的等待态是否阻挡了供应商已经拒绝后的恢复？",
    "到达窗口的第一次尝试会被快速返涨暂停挡住吗？"
  ]
};

export default article;
