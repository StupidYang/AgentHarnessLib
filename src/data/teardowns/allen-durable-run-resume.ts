import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'allen-durable-run-resume',
  repo: 'National-Compute/allen',
  repoUrl: 'https://github.com/National-Compute/allen',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: '31d4671ebf9996b51d8d3a9dee386767b7b6d068',
  analyzedDate: '2026.12',
  sortOrder: 20261209,
  title: '工具调用后进程崩了，Allen 什么时候补跑，什么时候停下来对账？',
  subtitle: '对照同批 A、B 只收到 A 回执的两种情况，再看运行归属和预算如何限制续跑。',
  domain: '会话与持久化',
  mechanisms: ['锁与租约', '断点恢复', '调用配对'],
  scenarios: ['工具回执丢失', '运行中断后继续'],
  difficulty: '专家',
  readMinutes: 10,
  oneLiner:
    '一个任务同时发起 A、B 两次调用。机器重启时，日志里只有 A 的结果。B 可能还没执行，也可能已经在外部成功，只是回执没写回来。新的执行器要先分清这两种情况。',
  keyFindings: [
    '接手时先读取已提交的历史和开销。只要这个运行还有 Unknown 或 Claimed 状态的外部操作，恢复入口就返回错误，等待对账。',
    '通过外部操作检查后，用调用 ID 核对整批工具结果。A 已返回、B 仍在等待时，待处理列表只剩 B。',
    '存储层的写入归属和外部操作是否成功要分别判断。换到新执行器并不会自动拿到第三方回执。',
  ],
  sourceFiles: [
    {
      id: 'effects',
      lines: [165, 190],
      path: 'crates/allen-runtime/src/loop_engine/resume.rs',
      symbol: 'list_unknown_effects',
      role: '崩溃接管主入口：加载已提交分支与花费、`Unknown`/`Claimed` 效应 Fail-Closed 门禁、状态水合与四路径尾部恢复调度',
    },
    {
      id: 'pending',
      lines: [97, 136],
      path: 'crates/allen-runtime/src/loop_engine/helpers.rs',
      symbol: 'trailing_unresolved_tool_calls_with_args',
      role: '按批次追踪最新 `AssistantTurn` 中尚未收到对应 `ToolResult` 的缺失 `ToolCall` 集合，防止部分结果落盘时误跳下一轮模型',
    },
    {
      path: 'crates/allen-runtime/src/turn_fsm.rs',
      symbol: 'decide_next_step',
      role: '取消与预算限制的先后顺序',
      id: 's19-202',
      lines: [202, 221],
    },
    {
      path: 'crates/allen-runtime/src/loop_engine/commit.rs',
      symbol: 'commit_rejection',
      role: '复用已存在回执或带租约提交拒绝记录',
      id: 's19-30',
      lines: [30, 55],
    },
  ],
  sections: [
    {
      heading: '先看外部操作，再找缺少的工具结果',
      evidence: ['effects', 'pending'],
      body: [
        '拿到过期租约只说明可以尝试接手。如果 B 的请求已经被第三方处理，再发一遍可能导致重复操作。恢复之前，执行器必须查看外部操作保留下来的状态。',
        '以本次运行、最后一批允许继续的工具调用为范围，按以下顺序判断。',
      ],
      bullets: [
        '读取外部操作记录。Unknown 或 Claimed 列表只要有一个非空，恢复返回错误。查不到回执不能当作操作没有发生。',
        '还原模型配置、工具范围、已用预算和输入来源标记，让新执行器继承原运行的限制。',
        '遇到新的助手回合就重新建立待办集合，按 ToolResult.call_id 删除已完成的项。终止或长度截断的助手回合会跳过，用户消息和压缩摘要也会清空集合。',
      ],
      callout: {
        type: 'practice',
        title: '两个必测验收用例：同批调用 A、B，崩溃前只存了 A 的结果',
        content: '同批 A、B 只有 A 有结果。若 B 已登记为结果不明，则阻止自动续跑。若没有待对账操作，这一批仍有效，待办列表里只剩 B。依赖外部系统的步骤还要查其业务 ID 或回执，才能判断现实中发生了几次。',
      },
    },
    {
      heading: '恢复后又收到取消，先处理哪一件事？',
      body: [
        '接手时预算已耗尽，用户又要求停止。`decide_next_step` 优先处理取消，随后才检查硬上限与失败关闭。这个顺序决定用户看到的结束原因。',
        '拒绝命令时，执行器先按租户、会话和命令 ID 查回执。命中就发出既有结果，未命中才带租约提交。这里能看到租约传入，具体如何拒绝过期写入还要检查存储实现。',
      ],
      evidence: ['s19-202', 's19-30'],
    },
  ],
  verification: {
    input: '同批 A、B 只有 A 的回执。保持消息不变，只改变外部操作 B 的记录状态。',
    assertion: 'B 已认领且未对账时拒绝自动恢复。没有待对账操作且同批仍有效时，待办集合只含 B。',
    result: '按固定版本静态核对恢复入口与工具调用集合计算。未运行完整的 Rust 引擎。',
    limit: '没有验证第三方的幂等能力，也不能从本地日志推断真实扣款次数。',
  },
  invariants: ['未对账的外部操作应先阻断自动恢复。', '是否需要补跑应按同批调用标识核对，不能只看有没有最后一条工具结果。'],
  evolutionLog: [
    {
      date: '2026.12.09',
      ref: '31d4671',
      url: 'https://github.com/National-Compute/allen/blob/31d4671ebf9996b51d8d3a9dee386767b7b6d068/crates/allen-runtime/src/loop_engine/resume.rs',
      change: '首次建立 Allen 持久续跑与租约接管源码拆解：覆盖 `Unknown`/`Claimed` 效应 Fail-Closed 门禁、四路径尾部恢复、`OwnerFence` 与 8 级确定性 `turn_fsm`。',
    },
    {
      date: '2026.12.09',
      ref: '31d4671 (复核修正)',
      url: 'https://github.com/National-Compute/allen/blob/31d4671ebf9996b51d8d3a9dee386767b7b6d068/crates/allen-runtime/src/loop_engine/helpers.rs#L97-L132',
      change: '修正正文与架构图对 `ToolResult` 尾部的表述：续跑按 `trailing_unresolved_tool_calls_with_args()` 计算整批未闭集合而非单看末条类型；补充“同批 A、B 仅落盘 A 的结果”双场景验收用例（B 无未知效应则仅补跑 B；B 外部操作结果不明/回执丢失则 Fail-Closed 停机不重发 B）。',
    },
    {
      date: '2026.12.15',
      ref: '31d4671 · 核对恢复边界',
      url: 'https://github.com/National-Compute/allen/blob/31d4671ebf9996b51d8d3a9dee386767b7b6d068/crates/allen-runtime/src/loop_engine/resume.rs#L168-L190',
      change: '收紧标题和示例中的保证。遇到未对账记录时拒绝自动重放，无法由此证明第三方操作只发生一次。',
    },
    {
      date: '2026.12.24',
      ref: '审校 31d4671e',
      url: 'https://github.com/National-Compute/allen/commit/31d4671ebf9996b51d8d3a9dee386767b7b6d068',
      change: '补入取消优先级与命令回执的行段，分清传入租约和存储端校验。',
    },
  ],
  engineeringChecklist: ['给同一批调用分别注入已返回、尚未认领、已认领但结果不明三种情况。', '用同一命令 ID 再提交一次，检查回执是否复用。', '同时触发取消和预算上限，检查返回的停止原因。'],
  relatedLessonIds: ['agent-loop-protocol', 'memory-and-long-running'],
  relatedArticleIds: ['anthropic-harness-long-running-apps', 'openai-harness-engineering'],
};

export default teardown;
