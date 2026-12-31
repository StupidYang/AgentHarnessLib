import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deepagents-pinned-skill-read-permission',
  repo: "langchain-ai/deepagents",
  repoUrl: "https://github.com/langchain-ai/deepagents",
  language: "Python",
  subsystem: "sandbox",
  commitSha: "81b3b4d2ac8cb6d28e57b6f44c67b9066f0814bd",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "固定 Skill 会提前读文件，审批还能拦住这次读取吗？",
  subtitle: "模型调用前的读取沿用文件规则，要求审批的文件在本轮被跳过。",
  domain: '权限与审批',
  mechanisms: ['人工审批', '上下文注入', '结果校验'],
  scenarios: ['限制操作权限'],
  difficulty: "进阶",
  readMinutes: 5,
  oneLiner: "用户为这次运行固定了两个 Skill，允许读取 `house-style`，而 `crm` 需要人工批准。固定入口发生在模型挑工具之前，没有可挂起该读取的交互，DeepAgents 会只注入当前允许读取的文件。",
  keyFindings: [
    "`pinned_skills` 是一个名字选择，仍要按文件路径规则决定实际下载。",
    "拒绝与需要审批都在下载前排除，在固定入口只有允许读取的文件进入模型。",
    "测试对照受保护和普通 Skill、调用方提供的元数据及自定义 middleware 继承。"
  ],
  sourceFiles: [
    {
      id: "path",
      path: "libs/deepagents/deepagents/middleware/skills.py",
      symbol: "_pin_read_error",
      lines: [
        828,
        841
      ],
      role: "按路径读取权限处理拒绝与审批"
    },
    {
      id: "pre-read",
      path: "libs/deepagents/deepagents/middleware/skills.py",
      symbol: "_readable_skills",
      lines: [
        1329,
        1351
      ],
      role: "先把候选技能索引转为获准的下载路径"
    },
    {
      id: "download",
      path: "libs/deepagents/deepagents/middleware/skills.py",
      symbol: "abefore_model",
      lines: [
        1368,
        1395
      ],
      role: "同步和异步先筛选路径后读取"
    },
    {
      id: "rule-test",
      path: "libs/deepagents/tests/unit_tests/middleware/test_pinned_skills.py",
      symbol: "test_pin_respects_deny_read_rule_on_a_loaded_skill",
      lines: [
        279,
        314
      ],
      role: "已加载 Skill、输入元数据和需要审批都不会注入被拦内容"
    },
    {
      id: "inherit",
      path: "libs/deepagents/tests/unit_tests/middleware/test_pinned_skills.py",
      symbol: "test_renamed_skills_middleware_inherits_agent_permissions",
      lines: [
        317,
        386
      ],
      role: "自定义和子代理 middleware 按运行权限，不配置规则时维持原读取行为"
    }
  ],
  sections: [
    {
      heading: "把名字选择转成一次有权限的文件读取",
      body: [
        "名字 `crm` 在技能索引中存在，只确定候选。进入下载前，middleware 对候选路径做文件读取规则检查。命中拒绝，不放进 paths；命中 `interrupt` 时，固定接口会得到“需要审批”的原因并跳过，它没有普通文件工具的人工审批等待。同步和异步都只把经过筛选的路径传给 backend。",
        "测试对照 `house-style` 与 `crm`，分别给 `crm` deny 或审批要求，结果都只把 `house-style` 放进模型输入。请求提供的技能元数据也经过同一路径核验。源码显示被过滤项不进入下载列表，固定用例主要检查模型收到的文本，未单独按路径计实际下载次数。"
      ],
      evidence: [
        "path",
        "pre-read",
        "download",
        "rule-test"
      ]
    },
    {
      heading: "自定义 middleware 和 worker 也要实测规则入口",
      body: [
        "同一个文件交给重命名的 middleware 跑主代理和子代理时，测试要求没有被拦的内容混入任一模型请求；另测冲突规则显性报错。无需配置权限规则的兼容样本仍能固定文件，说明机制依赖当前运行实际配置。"
      ],
      evidence: [
        "inherit",
        "pre-read"
      ]
    }
  ],
  verification: {
    input: "给两个无害 Skill 设置允许、拒绝或审批，另比较普通配置、自定义 middleware 和 worker。",
    assertion: "只注入已允许读取的 Skill。被拦文件不进入固定入口的下载列表，回归直接断言模型输入不含被拦文本。",
    limit: "只静态核 SDK 固定入口与测试；未测各文件 backend、普通工具审批完成后的读取或实际底层下载计数。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "候选 Skill 的名称存在不能决定读取权限；固定入口先检查路径。",
    "固定入口无法挂起等待人工批准，要求审批的 Skill 该轮不进入模型。"
  ],
  engineeringChecklist: [
    "给同一无害文件分别设置 allow、deny、interrupt，同时记录下载参数和模型输入。",
    "在主代理和 worker 各装一个自定义 Skill middleware，确认继承的文件规则仍随运行生效。"
  ]
};

export default teardown;
