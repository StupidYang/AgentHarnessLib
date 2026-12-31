import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'opencode-skill-plugin-order',
  repo: 'anomalyco/opencode',
  repoUrl: 'https://github.com/anomalyco/opencode',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: '6b0543969a35796b8dbdb5f743969f13644ae825',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '插件要调整一个已安装的 Skill，初始化顺序该怎么排？',
  subtitle: '先建立可编辑的目录，再执行扩展，最后应用使用策略',
  domain: '工具调用',
  mechanisms: ['插件扩展', '工具发现', '权限继承'],
  scenarios: ['工具不可用', '限制操作权限'],
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '项目目录有 disk-skill 和一份自定义 browser 描述。外部插件想关闭 disk-skill 的自动调用，再添加一个 Skill。若目录扫描发生在插件之后，第一项修改没有对象可改，第二项还必须等最后的策略判断。',
  keyFindings: [
    '磁盘兼容目录、项目配置 Skill 和 MCP Skill 的内建插件进入前置阶段。',
    '外部插件在 pre 和 post 之间生效，可以看到已经收集的内容。最后的策略插件对变换后目录裁决。',
    '测试同时核查首次激活与 reload 后的自动调用标志，还查自定义 browser 描述及被策略拒绝的条目。',
  ],
  sourceFiles: [
    {
      id: 'pre-skills',
      path: 'packages/core/src/plugin/internal.ts',
      symbol: 'McpSkillPlugin.Plugin',
      lines: [265, 278],
      role: '将兼容、配置和 MCP Skill 纳入前置定义',
    },
    {
      id: 'post-policy',
      path: 'packages/core/src/plugin/internal.ts',
      symbol: 'ConfigPolicyPlugin.Plugin',
      lines: [280, 306],
      role: '令策略最后生效并受配置保护',
    },
    {
      id: 'activation',
      path: 'packages/core/src/plugin/supervisor.ts',
      symbol: 'activate',
      lines: [146, 174],
      role: '从来源装载插件并交付有序生成配置',
    },
    {
      id: 'definition-order',
      path: 'packages/core/src/plugin/supervisor.ts',
      symbol: 'ordered',
      lines: [94, 113],
      role: '装配 pre、外部包、post，检测重复插件 ID',
    },
    {
      id: 'test-input',
      path: 'packages/core/test/plugin/supervisor.test.ts',
      symbol: 'skill-scope',
      lines: [499, 549],
      role: '准备两个磁盘来源、变换、定制描述与 deny 策略',
    },
    {
      id: 'test-output',
      path: 'packages/core/test/plugin/supervisor.test.ts',
      symbol: 'result.reloadedDisk',
      lines: [551, 596],
      role: '先查结果再重载，断言变换后的字段与启动顺序',
    },
  ],
  sections: [
    {
      heading: '让变换读取已经成形的目录',
      body: [
        '兼容目录、配置 Skill 与 MCP Skill 进入前置阶段，外部包夹在前置阶段与后置阶段之间，配置策略最后加入。这样，外部插件运行 `skill.transform` 时能取得已经注册的 Skill。插件新增的能力也仍会接受后置 `skill.use` 规则。',
        '这里需要分清插件 ID 和 Skill ID。监督器在组装执行序列时对重复的插件 ID 保留第一份且报告重复；测试中的 browser 是 Skill 定义的自定义描述。它保留下来证明具体目录覆盖有效，不能由此推断所有同名插件或 Skill 的覆盖语义。',
      ],
      evidence: [
        'pre-skills',
        'post-policy',
        'activation',
        'definition-order',
      ],
    },
    {
      heading: '同时观测目录内容、权限和重载',
      body: [
        '回归创建 .opencode 和 .agents 的两个磁盘 Skill，将 disk-skill 与 compat-skill 的 autoinvoke 都置为 false，另添加 denied-skill。配置里单独禁止使用 denied-skill；激活结束后查询不到该条目。测试同时检查 browser 描述为 Custom browser，重载后两个磁盘 Skill 的 false 设置仍生效。',
        '测试检查内建 Skill、兼容来源、配置来源、MCP、外部插件与后置策略的顺序。MCP 的证据来自插件列表位置，内容变换的断言则使用磁盘文件和本地插件。重载用例只重新查两个磁盘条目的自动调用状态，定制 browser 和拒绝条目是在首次激活后检查的。',
      ],
      evidence: [
        'test-input',
        'test-output',
      ],
    },
  ],
  verification: {
    input: '设置两个磁盘目录、一个定制 browser、关闭自动调用的插件以及一条禁止新建 Skill 使用的规则。',
    assertion: '两个磁盘条目首次和 reload 时均保留 autoinvoke=false；browser 保留自定义描述，denied-skill 查询不到。',
    result: '静态核对固定版注册顺序和回归断言，未执行上游测试。',
    limit: '夹具验证磁盘及插件行为与 MCP 的排序，未连接真实 MCP 或测试远程包安装。',
  },
  invariants: [
    '外部 Skill 变换在已启用的配置和 MCP Skill 插件之后执行。',
    '被保护的 ConfigPolicy 插件出现在后置阶段。',
  ],
  engineeringChecklist: [
    '给同一个外部插件同时安排编辑已有 Skill 与新增 Skill 两步，并给新增项配置 deny。',
    '保存第一次激活和 reload 之后的目录内容，单独断言自动调用与描述。',
  ],
};

export default article;
