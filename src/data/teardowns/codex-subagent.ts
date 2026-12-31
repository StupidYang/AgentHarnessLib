import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'codex-subagent',
  repo: 'openai/codex',
  repoUrl: 'https://github.com/openai/codex',
  language: 'Rust',
  subsystem: 'subagent',
  commitSha: 'ec746e0366ab26dae37f3a24d46fc081238e4c05',
  analyzedDate: '2026.12',
  sortOrder: 20261201,
  title: 'Codex 创建子代理时被取消，谁来收拾已经启动的线程？',
  subtitle: '沿 PendingSpawn 的所有权转移与异步清理查找顺序依赖',
  domain: '多智能体协作',
  mechanisms: ['补偿清理', '取消传播', '权限继承'],
  scenarios: ['用户中途打断', '子任务协作异常'],
  difficulty: '专家',
  readMinutes: 3,
  oneLiner: '子线程已经启动，父子关系还没写完，用户按下取消。此时线程和关系记录的生命周期并不同步。',
  keyFindings: ['派生关系的 Open 写入可能尚未完成，清理需要等待写入结果再决定是否关闭。', '正常交接会取走守卫里的待处理项，析构时就不会再安排清理。'],
  sourceFiles: [
    {
      path: 'codex-rs/core/src/agent/control/spawn_guard.rs',
      symbol: 'PendingSpawn',
      role: '保留子线程和关系写入句柄，成功时转交成员资格',
      id: 'ref-1',
      lines: [22, 69],
    },
    {
      path: 'codex-rs/core/src/agent/control/spawn_guard.rs',
      symbol: 'close_spawn_edge',
      role: '退出守卫后的异步清理与写入顺序',
      id: 'ref-2',
      lines: [71, 125],
    },
    {
      id: "prepare-worker",
      path: "codex-rs/core/src/environment_selection/state/snapshot.rs",
      commitSha: "68623d95371f970c5502f18d520bf773b386bcfe",
      symbol: "prepare_native_worker",
      lines: [390, 419],
      role: "遇到离线继承或指向远端的失败快照时重建环境请求，并在指定恢复分支用当前配置刷新离线选择。",
    },
    {
      id: "offline-resume",
      path: "codex-rs/core/tests/suite/remote_env_failure_tests.rs",
      commitSha: "68623d95371f970c5502f18d520bf773b386bcfe",
      symbol: "worker_keeps_offline_workspace_across_spawn_and_resume",
      lines: [435, 441],
      role: "该用例为离线工作区冷恢复收取撤权参数，目标集同时包含默认、本地和远端。",
    },
    {
      id: "evict-worker",
      path: "codex-rs/core/tests/suite/remote_env_failure_tests.rs",
      commitSha: "68623d95371f970c5502f18d520bf773b386bcfe",
      symbol: "try_evict_v2_thread",
      lines: [554, 615],
      role: "先证明远端恢复可写，再驱逐并恢复子代理，比较原授权与撤权两支在同名替代执行器出现时的写入结果。",
    },
  ],
  diagramTitle: '派生取消时的两条时间线',
  diagramCaption: '关系写入与线程清理可以重叠。只有在原写入结束并满足所有权条件后，清理任务才会尝试记为关闭。',
  diagramSvg: `<svg viewBox="0 0 820 226" width="820" height="226" role="img" aria-label="派生取消时的两条时间线">
  <rect x="1" y="1" width="818" height="224" rx="12" fill="var(--bg-elevated)" stroke="var(--border)" />
  <text x="95" y="75" fill="var(--text)" font-size="15" text-anchor="middle" font-weight="600">关系写入</text>
  <text x="95" y="160" fill="var(--text)" font-size="15" text-anchor="middle" font-weight="600">取消清理</text>
  <path d="M170 70L760 70" stroke="var(--border-strong)" stroke-width="2" fill="none" />
  <path d="M345 155L746 155" stroke="var(--border-strong)" stroke-width="2" fill="none" />
  <rect x="173.5" y="50" width="145" height="40" rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="2" /><text x="246" y="75" fill="var(--text)" font-size="15" text-anchor="middle" font-weight="600">开始写 Open</text>
  <rect x="461" y="50" width="152" height="40" rx="8" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="2" /><text x="537" y="75" fill="var(--accent)" font-size="15" text-anchor="middle" font-weight="600">写入返回</text>
  <rect x="274" y="135" width="170" height="40" rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="2" /><text x="359" y="160" fill="var(--text)" font-size="15" text-anchor="middle" font-weight="600">请求关闭子线程</text>
  <rect x="473" y="135" width="128" height="40" rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="2" /><text x="537" y="160" fill="var(--text)" font-size="15" text-anchor="middle" font-weight="600">等待写入</text>
  <rect x="637" y="135" width="150" height="40" rx="8" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="2" /><text x="712" y="160" fill="var(--accent)" font-size="15" text-anchor="middle" font-weight="600">按条件关闭</text>
  <text x="537" y="118" fill="var(--accent)" font-size="25" text-anchor="middle" font-weight="600">↓</text>
</svg>`,
  sections: [
    {
      heading: '成功时交出所有权',
      body: [
        '`PendingSpawn` 暂时持有子线程标识和成员资格。等待关系写入时仍保留句柄，正常完成后才通过 `disarm` 取走待处理项。',
        '若创建流程中途退出，守卫仍能取到待清理对象。若所有权已正常交接，析构时则直接返回。',
      ],
      evidence: ['ref-1'],
    },
    {
      heading: '为什么关闭记录不能抢先写？',
      body: [
        '清理任务先尝试移走子线程，等待其关闭并处理临时数据。此时如果原先的 Open 写入还没结束，直接写 Closed 就可能被迟到的 Open 覆盖。',
        '代码等待原写入句柄，再结合本地所有权与写入结果决定是否提交 Closed。清理失败也有单独记录，所以触发析构与确认清理完成应分开观察。',
      ],
      evidence: ['ref-2'],
    },
    {
      heading: "子代理冷恢复继续使用已声明工作区",
      body: [
        "`prepare_native_worker` 保留离线远程环境的完整目标列表，冷恢复通过新的配置确定授权。回归先在 executor 离线时派生 worker，驱逐后恢复。父代理恢复连接后真实验证远端可写，再给子代理做保留授权和撤权的对照。撤权时即使注册同名目标也不会把写命令送到替代执行器。",
      ],
      evidence: ["prepare-worker", "offline-resume", "evict-worker"],
    },
  ],
  verification: {

    input: '父子关系写入尚未返回时丢弃创建守卫，对照已正常 disarm 的情况。',
    assertion: "未交接的守卫会安排清理，关闭关系前等待原写入；已交接则不触发这条清理。 远程 executor 离线时子代理保留指定配置，恢复时再按授权独立验证。",
    result: '已在固定版本 ec746e03 核对 PendingSpawn、close_spawn_edge。',
    limit: '本次未运行上游测试。仅分析创建守卫，进程被强制终止时未必有机会运行异步清理。',
  },
  invariants: ['创建和清理必须共享同一次关系写入的完成信息。'],
  evolutionLog: [
    {
      date: '2026.12.03',
      ref: 'ec746e0',
      url: 'https://github.com/openai/codex/commit/ec746e0366ab26dae37f3a24d46fc081238e4c05',
      change: '基准拆解：同步记录当日最新提交在跨 Worker 与 Fork 间保留模型侧 ID 别名的背景与控制面完整机制。',
    },
    {
      date: '2026.12.09',
      ref: 'PR #66257 / #65897',
      url: 'https://github.com/openai/codex/pull/66257',
      change: '【T-03-E1 演进】拆分环境授权（`spawn_environment_ids` 支持默认继承 / 单环境 / 显式空授权，冷恢复时从 `EvictedEnvironments` 还原而非借用唤醒方授权）与并发额度（`V2ResidencyState::check_limit` 强制下调上限不得低于 `residents.len() + pending.len()`，同时覆盖已加载空闲 Worker 与预留槽位）。',
    },
    {
      date: '2026.12.15',
      ref: 'PR #67995 (29c1cba)',
      url: 'https://github.com/openai/codex/pull/67995',
      change: '【T-03-E2 演进】`TurnItemsView::Summary` 与 `TurnCache` 跳过开头压缩项后优先以 `is_delivered_prompt()` 识别委派/定时开场（否则回退首条 `UserMessage`），并在发布回合元数据前向存储历史确认该 `prompt_id` 存在，保证实时与存储摘要一致、后续用户插话准确记为 steer。',
    },
    {
      date: '2026.12.16',
      ref: '809ed3d5',
      url: 'https://github.com/openai/codex/commit/809ed3d5e4d4a83158cde1f4383e173df01fb9bd',
      change: '【T-03-E3 演进】`ExecLaunchFlags` 限定 `--subagents`/`--no-subagents` 仅适用于新建本地 `codex exec` 会话，在 `resume`/`fork`/`review`/`--remote`/`--cloud` 入口显式报错拒绝（静态核验，未运行 cargo test）。',
    },
    {
      date: '2026.12.17',
      ref: '97e38a42',
      url: 'https://github.com/openai/codex/commit/97e38a422d6c5eb733f07b22487090cb354bcf98',
      change: '【T-03-E4 演进】`record_reasoning_effort_override()` 对照继承历史与 `reasoning_effort_pin`，派生线程继承相同推理档位时不重复写入 `ConfigurationUpdate`，仅在实际档位变化时追加（静态核验，未运行 cargo test）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 ec746e03',
      url: 'https://github.com/openai/codex/commit/ec746e0366ab26dae37f3a24d46fc081238e4c05',
      change: '派生关系的 Open 写入可能尚未完成，清理需要等待写入结果再决定是否关闭。',
    },
    {
      date: "2026.12",
      ref: "68623d95371f",
      url: "https://github.com/openai/codex/commit/68623d95371f970c5502f18d520bf773b386bcfe",
      change: "子代理冷恢复继续使用已声明工作区",
    },
  ],
  engineeringChecklist: ['阻塞父子关系写入，在等待期间取消创建。', '解除阻塞后核对关系写入顺序，另测成功交接时没有多余清理。'],
  relatedLessonIds: ['multi-agent-and-harness2', 'background-tasks'],
  relatedArticleIds: ['anthropic-harness-long-running-apps', 'google-adk-context-architecture'],
};

export default teardown;
