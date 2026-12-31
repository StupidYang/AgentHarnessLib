import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentteams-managed-prompt-edit-preservation',
  repo: 'agentscope-ai/AgentTeams',
  repoUrl: 'https://github.com/agentscope-ai/AgentTeams',
  language: 'Go',
  subsystem: 'runtime-protocol',
  commitSha: '8a98c1bdcd2176de0b306ae7db199a2bd7d19715',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  domain: '上下文工程',
  mechanisms: ['上下文注入', '版本校验', '并发控制'],
  scenarios: ['并发写入冲突'],
  difficulty: '进阶',
  title: "团队更新 Agent 提示词时，谁能改文件里的哪一段？",
  subtitle: "沿 Team 对账追到 AGENTS.md 和 SOUL.md 的写入边界",
  readMinutes: 6,
  oneLiner: "给旧式 Team Leader 更新内置规则时，AgentTeams 从现有提示词中过滤出控制器可以刷新的区块。成员切换到 workspace 后，Team 对账会停止沿旧路径写这些提示词。",
  keyFindings: [
    "Team 对账同步队长内置文件，AGENTS.md 和 SOUL.md 各有自己的正文来源与显式覆盖入口。",
    "只承认 Markdown 围栏外成对的独立标记。缺失管理区块会补上一个，损坏的区块留给操作者检查。",
    "提示词来源注解单独改变即可排入 Team 对账。迁移栅栏也会挡住仍携带旧来源的 Team 写入请求。"
  ],
  sourceFiles: [
    {
      id: "team-reconcile",
      path: "agentteams-controller/internal/controller/team_controller.go",
      symbol: "SyncTeamLeaderAssets",
      lines: [
        397,
        437
      ],
      role: "Team 对账先同步队长专用文件，再补充协作上下文"
    },
    {
      id: "legacy-sync",
      path: "agentteams-controller/internal/service/deployer.go",
      symbol: "SyncTeamLeaderAssets",
      lines: [
        867,
        894
      ],
      role: "旧式提示词文件进入 AGENTS 刷新，workspace 模式跳过"
    },
    {
      id: "legacy-agents-input",
      path: "agentteams-controller/internal/service/deployer.go",
      symbol: "MergeBuiltinSection",
      lines: [
        1857,
        1894
      ],
      role: "先选显式 spec.agents 或对象存储正文，再合并内置模板"
    },
    {
      id: "legacy-agents-output",
      path: "agentteams-controller/internal/service/deployer.go",
      symbol: "PutObject",
      lines: [
        1921,
        1931
      ],
      role: "把合并及补充协作上下文后的 AGENTS.md 写回存储"
    },
    {
      id: "legacy-soul",
      path: "agentteams-controller/internal/service/deployer.go",
      symbol: "renderAndPushSoulTemplate",
      lines: [
        746,
        789
      ],
      role: "渲染队长模板并与已有 SOUL 合并，显式 SOUL 走直接写入"
    },
    {
      id: "refresh-template",
      path: "agentteams-controller/internal/agentconfig/agents_merge.go",
      symbol: "refreshPromptBlock",
      lines: [
        7,
        25
      ],
      role: "替换受管区块，标记异常时返回原文"
    },
    {
      id: "prompt-ownership",
      path: "agentteams-controller/internal/agentconfig/user_prompt_migration.go",
      symbol: "rewritePromptSections",
      lines: [
        61,
        127
      ],
      role: "逐行识别受管区间并跳过 Markdown 围栏"
    },
    {
      id: "prompt-refresh-test",
      path: "agentteams-controller/internal/agentconfig/agents_merge_test.go",
      symbol: "TestRefreshManagedPromptPreservesEdits",
      lines: [
        8,
        34
      ],
      role: "测试 AGENTS、SOUL 的前后文保留、幂等和坏标记"
    },
    {
      id: "workspace-team-watch",
      path: "agentteams-controller/internal/controller/team_controller.go",
      symbol: "SetupWithManager",
      lines: [
        1420,
        1460
      ],
      role: "Worker 变更按引用关系将受影响 Team 加入对账队列"
    },
    {
      id: "workspace-team-predicate",
      path: "agentteams-controller/internal/controller/team_controller.go",
      symbol: "workerStatusChangePredicate",
      lines: [
        1513,
        1533
      ],
      role: "来源注解单独改变也会触发对账"
    },
    {
      id: "workspace-team-test",
      path: "agentteams-controller/internal/controller/team_controller_test.go",
      symbol: "TestWorkerStatusChangePredicateTracksWorkspacePromptMigration",
      lines: [
        2291,
        2305
      ],
      role: "验证 generation 不变的迁移与无关注解反例"
    },
    {
      id: "workspace-team-fence",
      path: "agentteams-controller/internal/service/deployer.go",
      symbol: "FenceLegacyPromptWriters",
      lines: [
        887,
        919
      ],
      role: "通过写入栅栏保护切换前已发出的同步请求"
    },
    {
      id: "workspace-coordination-skip",
      path: "agentteams-controller/internal/service/deployer.go",
      symbol: "InjectCoordinationContext",
      lines: [
        708,
        718
      ],
      role: "workspace 或存在迁移栅栏时退出旧式协作上下文写入"
    }
  ],
  sections: [
    {
      heading: "一次 Team 对账从哪里取提示词",
      body: [
        "拿一个已配置的旧式 Team Leader。管理员手改了对象存储的 AGENTS.md，随后团队成员变化触发对账。`TeamReconciler` 对不走成员运行配置的队长先同步角色内置文件，再注入协作上下文。同步 AGENTS.md 时，如果传入了显式 `spec.agents` 就采用它，否则读对象存储，合并内置模板后写回。队长的这次角色文件同步传入空的 inline 值，因此从对象存储读原文。",
        "`SOUL.md` 在队长协作上下文写入时跟着处理。没有显式 `spec.soul` 时，先把队长名、团队名和成员名单填入模板，再用现有文件刷新角色区块。有显式 `spec.soul` 时，使用该值直接写文件。这是操作者主动提供完整正文的入口。"
      ],
      evidence: [
        "team-reconcile",
        "legacy-sync",
        "legacy-agents-input",
        "legacy-agents-output",
        "legacy-soul"
      ]
    },
    {
      heading: "旧规则换新，尾部示例和人工规则仍在",
      body: [
        "按上游用例给 AGENTS.md 或 SOUL.md 四段文本，开头的 `My instructions before`，成对标记包住的 `old policy`，再加上 `After` 与一个 `~~~md` 围栏示例。围栏示例包含另一对看起来一样的标记。把模板改成 `new policy`，刷新后的管理区块只出现一次新规则，开头和尾部逐字保留，围栏内的标记仍是样例。再用同一模板刷新，结果与第一次相同。",
        "删掉真实区块的结束标记，后续的 `keep me` 就可能是人工说明。刷新函数在区块扫描失败时交回原文，孤立的结束标记也按同样方式处理。如果文档完全没有标记，扫描没有歧义，允许把新管理区块放在原文前面。这里的原样返回是模板合并函数的合同，协作上下文有自己的写入入口。"
      ],
      evidence: [
        "refresh-template",
        "prompt-ownership",
        "prompt-refresh-test",
        "legacy-soul"
      ]
    },
    {
      heading: "迁到 workspace 后，旧的写入入口何时退场",
      body: [
        "Worker 的提示词来源注解从旧路径切到 workspace 时，即使 `generation` 和阶段都没变，Team 的 Worker watch 也会把引用该成员的 Team 排入对账。对照测试只修改一个无关注解，结果不入队。进入同步后，workspace 模式跳过旧的 AGENTS.md 刷新和队长协作块注入。",
        "还要考虑切换前已经准备好的 Team 请求。迁移写入对象存储中的栅栏，旧式提示词写入者拿锁后先检查它，再决定是否写入。这样原有 Team 仍可对账，又不会让晚到的旧来源请求重新更新已交接的提示词。"
      ],
      evidence: [
        "workspace-team-watch",
        "workspace-team-predicate",
        "workspace-team-test",
        "legacy-sync",
        "workspace-coordination-skip",
        "workspace-team-fence"
      ]
    }
  ],
  verification: {
    input: "阅读固定提交中 Team 对账、提示词部署和切源路径，比较成对标记、围栏内样例、缺结尾、无标记与仅注解更新。",
    assertion: "同一模板二次合并保持原结果，围栏和人工前后文逐字保留，坏标记原样返回；切源注解让 Team 收到对账，无关注解不触发。",
    result: "已静态核对 Go 实现与上游断言，逐段复查模板写入入口和迁移栅栏。",
    limit: "环境没有 Go 可执行文件，未运行上游测试，也未在 Kubernetes 和对象存储中复现真实对账。"
  },
  invariants: [
    "模板刷新只对成对且可归属的管理区块行使替换权。",
    "只剩旧来源的 Team 请求，也必须通过迁移栅栏的检查。"
  ],
  engineeringChecklist: [
    "在 AGENTS.md 或 SOUL.md 中保留实际人工前后文与围栏中的标记示例，比较两次刷新后的完整文本。",
    "分别删除结束标记和移除全部标记，对照原样返回与在前方插入新管理区块的输出。",
    "让 Worker 仅更新提示词来源注解，跟踪 Team 入队路径及旧式写入者检查的栅栏。"
  ]
};

export default teardown;
