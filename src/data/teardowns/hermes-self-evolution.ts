import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'hermes-self-evolution',
  repo: 'NousResearch/hermes-agent',
  repoUrl: 'https://github.com/NousResearch/hermes-agent',
  language: 'Python',
  subsystem: 'memory',
  commitSha: '1bcc04596f64c18071b0238b5c3d63114ed8beba',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'Hermes 自动整理记忆和技能时，改错了如何恢复？',
  subtitle: '比较待审批提案、写入后的扫描与账本回滚',
  domain: '记忆系统',
  mechanisms: ['记忆更新', '人工审批', '补偿清理'],
  scenarios: ['记忆过期或串用', '审批后继续执行'],
  difficulty: '进阶',
  readMinutes: 2,
  oneLiner: '一次后台整理既想删掉过时偏好，又想改写一份技能说明。界面上都叫更新，实际可观察的完成信号并不相同。',
  keyFindings: ['无人值守的记忆修改暂存审批，技能文件扫描失败则恢复原文件。两条路径不同。', '待审批状态需要保留提案 ID，技能回滚需要能够找到写入前的材料。'],
  sourceFiles: [
    {
      path: 'tools/memory_tool.py',
      symbol: '_background_delete_gate',
      role: '无人值守审查中的破坏性修改提案',
      id: 'ref-1',
      lines: [179, 218],
    },
    {
      path: 'tools/skill_manager_tool.py',
      symbol: '_guarded_write',
      role: '写前保存旧值，扫描失败时恢复',
      id: 'ref-2',
      lines: [406, 431],
    },
    {
      path: 'tools/skill_ledger.py',
      symbol: 'rollback_entry',
      role: '历史回滚先查记录和路径',
      id: 'ref-3',
      lines: [569, 591],
    },
    {
      id: "unreadable-approval",
      commitSha: "6736195d3690bcf3dc278815fc430ebe47874dcc",
      path: "approval/write_approval.py",
      symbol: "write_approval_enabled",
      lines: [
        50,
        87
      ],
      role: "解析失败及托管值优先级"
    },
    {
      id: "broken-approval-tests",
      commitSha: "6736195d3690bcf3dc278815fc430ebe47874dcc",
      path: "tests/tools/test_write_approval.py",
      symbol: "test_config_loader_error_holds_the_memory_write",
      lines: [
        81,
        118
      ],
      role: "损坏配置、加载失败与旧进程"
    },
    {
      id: "managed-approval-test",
      commitSha: "6736195d3690bcf3dc278815fc430ebe47874dcc",
      path: "tests/tools/test_write_approval.py",
      symbol: "test_managed_value_decides_when_the_user_config_is_broken",
      lines: [
        121,
        148
      ],
      role: "管理员策略决定各自子系统"
    }
  ],
  sections: [
    {
      heading: '为什么 success 可能只表示提案已保存？',
      body: [
        '无人值守审查中，新增与涉及修改、删除的操作分开处理。需要审批的操作先定位原记录，再写入待审队列。返回值里可以同时出现 `success`、`staged` 和 `pending_id`。',
        '若暂存失败，代码会拒绝修改。调用者不能只看 success 就告诉用户旧偏好已经被删除。',
      ],
      evidence: ['ref-1'],
    },
    {
      heading: '技能文件写入后被拦截怎么办？',
      body: [
        '`_guarded_write` 对现有文件先读旧值、检查描述长度和扫描基线，再原子写入目标文件并扫描。扫描阻止变更时，已有文件恢复原文，新创建的目标则被移除。',
        '事后从账本回滚是另一条入口。它先检查指定记录和路径，旧版包快照有缺口时会尝试补齐并重新校验。',
      ],
      evidence: ['ref-2', 'ref-3'],
    },
    {
      heading: "审批策略读取失败时先保管拟写内容",
      body: [
        "`6736195d` 在配置可读时按配置判断。若用户文件损坏导致退回默认值，先问管理员是否固定了该子系统的值。没有管理员值时，残存配置可能要求审批就先暂存。加载器直接抛异常也先查管理员设置，否则暂存。测试分别检查待审批记录与实际写入。"
      ],
      evidence: [
        "unreadable-approval",
        "broken-approval-tests",
        "managed-approval-test"
      ]
    }
  ],
  verification: {
    input: '无人值守尝试删除记忆、技能更新未通过扫描，以及损坏的用户配置配上不同的管理员策略。',
    assertion: "删除先产生待审记录；文件更新被拒时恢复旧内容或清除新目标。 测试分别检查用户配置不可读时的实际写入和等待审批。",
    result: '已静态核对原版后台操作和写入回滚，以及 6736195d 的配置读取和审批单测。未运行 pytest。',
    limit: '本次未运行上游测试。未验证所有插件的权限策略，也不保证外部系统的修改可逆。',
  },
  invariants: ['提案已保存、文件已写入、变更已被接受是不同的状态。'],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: '1bcc045',
      url: 'https://github.com/NousResearch/hermes-agent/commit/1bcc04596f64c18071b0238b5c3d63114ed8beba',
      change: '首次建立 Hermes Agent 自进化记忆与 Skill 闭环源码拆解：覆盖冻结快照、审批锚定、基线安全扫描、SHA-256 审计账本与线程熔断器。',
    },
    {
      date: '2026.12.09',
      ref: '6249278 / v1.0.0 / #159622',
      url: 'https://github.com/NousResearch/hermes-agent/commit/624927802491ea34470da4127f9f0de9e3b27e0b',
      change: '【T-15-E1 演进】`CronRunRetention` 对 `agent_context="cron"` 的静默/空回复/仅含兜底解释巡检在 `sync_turn`、`queue_prefetch`、`on_session_end` 三个交接点全量跳过（不影响有实质回复的 cron 与普通会话，判定依据为回复内容而非送达回执）；v1.0.0 将 ByteRover/RetainDB 移入 Labs 插件目录（已有用户自动迁移保配置与存量记忆，新用户按需安装，核心内置记忆未移除）。',
    },
    {
      date: '2026.12.15',
      ref: 'c492a88c / 4eed4852 / 5bbe4386 / c54229f6 / 406fd0ba',
      url: 'https://github.com/NousResearch/hermes-agent/commit/c492a88c4dacad7cf9cb45fca593c68a866e4cae',
      change: '【T-15-E2/E3/E4 演进】恢复读库异常抛错保 spool 文件不误判 miss 改投，旧子路由回溯停在已接管父会话（c492a88c/4eed4852）；将 attach/pick/reserve_child 等存储写入迁入专用 `store.aio` 池隔离执行器排队（不消除 SQLite 写锁争用）（5bbe4386）；共享槽位确保回合路由结果只交一个 Worker 消费，弱引用 `bind_turn_trace` 防止委派子 Agent 抢写父回合 trace（c54229f6/406fd0ba）。',
    },
    {
      date: '2026.12.16',
      ref: '3eaf73de',
      url: 'https://github.com/NousResearch/hermes-agent/commit/3eaf73debd3723bf2c5d946c81f82f7bdfb77d00',
      change: '【T-15-E5 演进】`background.py` 通过“调度先登记开始、父停止先 `supersede_for_session` 再扫描活跃子任务”封闭父会话停止与子任务自动续跑竞态（静态核验，未验跨进程竞态）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 1bcc0459',
      url: 'https://github.com/NousResearch/hermes-agent/commit/1bcc04596f64c18071b0238b5c3d63114ed8beba',
      change: '无人值守的记忆修改暂存审批，技能文件扫描失败则恢复原文件。两条路径不同。',
    },
    {
      date: "2026.12",
      ref: "6736195d",
      url: "https://github.com/NousResearch/hermes-agent/commit/6736195d3690bcf3dc278815fc430ebe47874dcc",
      change: "损坏配置可能隐含审批时暂存拟写内容，沿用可确证的管理员策略。"
    }
  ],
  engineeringChecklist: [
    '对照后台新增与删除，分别检查 pending_id 和真实记忆内容。',
    '让技能扫描拒绝一次更新，再比对旧文件内容和新建目标。',
    '把用户配置损坏与管理员策略显式开关组合，分别查看暂存审批项和已写入状态。',
  ],
  relatedLessonIds: ['memory-and-long-running', 'project-context-skills'],
  relatedArticleIds: ['anthropic-agent-memory', 'anthropic-claude-code-best-practices'],
};

export default teardown;
