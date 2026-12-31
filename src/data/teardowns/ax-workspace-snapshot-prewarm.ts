import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'ax-workspace-snapshot-prewarm',
  repo: 'google/ax',
  repoUrl: 'https://github.com/google/ax',
  language: 'Go',
  subsystem: 'sandbox',
  commitSha: 'f372704ee53298a5f3bc32b3176f226c85f2ea0f',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: '八个任务同时预热同一工作区，Google AX 怎样只跑一次 setup？',
  subtitle: '按模板与工作区身份判定复用，在锁内复查快照',
  difficulty: '进阶',
  readMinutes: 7,
  oneLiner: '同个工作区默认配置已有快照，八个新任务同时指定另一个镜像。旧快照虽然存在，却属于旧模板。接下来八个请求必须用同一个新 Tag 收敛，任何中断留下的未完成 Tag 都不能成为命中。',
  keyFindings: [
    'Tag 的身份用 Workspace UID、模板名和快照修订派生；任务配置优先于工作区配置。',
    '只复用完成的 Tag。冷启动进入共享工作区锁和独占 Tag 锁，锁内再查。',
    '失败试次使用临时 actor，按界限重试并清理；成功在 setup 后等快照持久化发布。',
  ],
  sourceFiles: [
    { id: 'retry-default', path: 'internal/controller/workspace.go', symbol: 'defaultMaxSetupAttempts', lines: [44, 48], role: '默认两次 setup 尝试，中间回退 200 毫秒' },
    { id: 'lazy-workspace-recheck', path: 'internal/controller/workspace.go', symbol: 'verifyLiveWorkspace', lines: [400, 417], role: '锁内拒绝已删除、新 UID 或非 Ready 的工作区' },
    {
      id: 'tag-coalesce',
      path: 'internal/controller/workspace.go',
      symbol: 'ensureSnapshotTag',
      lines: [297, 399],
      role: '先核完成标签，再按双层锁和新鲜工作区身份投入构建',
    },
    {
      id: 'warm-test',
      path: 'internal/controller/workspace_test.go',
      symbol: 'mgr.EnsureSnapshotTag',
      lines: [250, 286],
      role: '热命中不重复执行，缺少快照及停在 PENDING 时分别重建',
    },
    {
      id: 'coalesce-test',
      path: 'internal/controller/workspace_test.go',
      symbol: 'coord.calls.Load()',
      lines: [288, 309],
      role: '八次并发均无错，setup 调用数从三增加到四',
    },
    {
      id: 'delete-test',
      path: 'internal/controller/workspace_test.go',
      symbol: 'mgr.Delete',
      lines: [311, 348],
      role: '删除 payments 工作区后只剩另一 UID 的 Tag',
    },
    {
      id: 'profile-key',
      path: 'internal/controller/profile.go',
      symbol: 'EffectiveProfile',
      lines: [48, 107],
      role: '配置选择及 AX 模板的输入维度',
    },
    {
      id: 'profile-test',
      path: 'internal/controller/profile_test.go',
      symbol: 'TestEffectiveProfile',
      lines: [27, 117],
      role: '任务和工作区配置优先级用例',
    },
    {
      id: 'setup-attempt',
      path: 'internal/controller/workspace.go',
      symbol: 'buildSnapshotWithSetupActor',
      lines: [428, 495],
      role: '临时 actor 到 durable snapshot 和 Tag 的执行顺序',
    },
    {
      id: 'setup-failure-tests',
      path: 'internal/controller/workspace_test.go',
      symbol: 'TestWorkspaceManager_RetriesAndFailures',
      lines: [350, 451],
      role: '暂态换 actor 重试，持续失败不留资源，明确配置错误快退',
    },
    {
      id: 'tag-failure-test',
      path: 'internal/controller/workspace_test.go',
      symbol: 'SnapshotTagFailed',
      lines: [470, 502],
      role: '分开记录 setup 成功与 Tag 失败',
    },
  ],
  sections: [
    {
      heading: '查到同名 Tag 只完成了第一道判断',
      body: [
        '控制器先确保模板存在，用工作区 UID、模板名和修订计算 Tag。AX 管理模板的名字还受运行镜像、Runner 镜像和资源配置影响。任务声明了非空 profile 时优先选择它，否则用工作区 profile。在 AX 管理模板的路径，镜像变化可改变模板名并得到不同 Tag；工作区删了按旧 UID 清走旧 Tag，新同名工作区不沿用。',
        '热路径只接受 COMPLETED。冷路径按需取共享 workspace RLock，重读记录并核实 UID 和 Ready，再取 Tag 独占锁。这里的重读针对按需补建、需要获取共享锁的路径，且控制器须配置 workspace store。锁内第二次查 Tag，发现前一请求已经完成就复用；发现中断遗留的 PENDING 或无 snapshot 则先删再重建。测试在默认配置经历第一次构建和两次故障 Tag 重建后，交错八次 override profile 请求，总 setup 次数从三变四。删除旧工作区 UID 后仅保留另一工作区的标签。',
      ],
      evidence: ['retry-default', 'lazy-workspace-recheck',
        'tag-coalesce',
        'warm-test', 'coalesce-test', 'delete-test',
        'profile-key',
        'profile-test',
      ],
    },
    {
      heading: '保留失败的原因，不留下完整成功的标签',
      body: [
        '每次尝试创建一个临时 setup actor，挂适用网络配置，Resume 后让 Runner 配好目录；随后 suspend 并等待 durable snapshot，再创建 Tag。创建临时 actor 后登记独立有限上下文的清理。默认上限为两次尝试，等待 200 毫秒后换新 actor，确定性拒绝提前停止。Runner 暂态 git 502 的用例在两个不同 actor 名称上由失败转 Ready。明确网关配置错误的示例只有一次清理；持续 setup 错误的示例最终没有 actor 或 Tag。',
        '看到 setup Complete 仍不能单独说明 Tag 已提交。另一个故障夹具让 Tag 创建失败，工作区状态保留 SetupComplete=True，但 SnapshotReady=False，提醒调用方两阶段结果都要观察。',
      ],
      evidence: [
        'setup-attempt',
        'setup-failure-tests',
        'tag-failure-test',
      ],
    },
  ],
  verification: {
    input: '默认命中与残留 Tag 后并发八个相同覆盖配置；注入 git 502、明确网关失败和 Tag 写失败。',
    assertion: '八次冷请求只增加一次 setup，失败没有可复用的完整标签，其他 UID 的标签保留。',
    result: '仅静态核对固定版 Go 与测试，未运行上游。',
    limit: '不证明真实多节点存储锁、Substrate 持久化失效或不遵守 workspace 锁的外部删除行为。',
  },
  invariants: [
    '同一 Tag 的重新检查在持有独占锁时进行。',
    'Tag 建成条件和 setup 完成条件各自存在。',
  ],
  engineeringChecklist: [
    '给相同 UID 设计两种 profile，观察同 profile 并发收敛、不同 profile 相互隔离。',
    '失败后查 LIVE actor 和完成 Tag，单独注入持续失败和初始化成功后 Tag 失败。',
  ],
};

export default article;
