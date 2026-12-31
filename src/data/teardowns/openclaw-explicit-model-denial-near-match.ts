import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-explicit-model-denial-near-match',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'sandbox',
  commitSha: 'ad7c6b4d3eb14e735b53313f6a1ea72932fd5952',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: 'OpenClaw 的 /model 遇到禁用的模型会停在哪一步',
  subtitle: '区分已声明目标、允许的带命名空间模型和近似搜索',
  domain: '模型路由',
  mechanisms: ['参数校验', '身份绑定', '检索排序'],
  scenarios: ['模型选择与切换', '限制操作权限'],
  difficulty: '进阶',
  readMinutes: 3,
  oneLiner: '同一段输入可能既像服务商与模型的组合，也像其他服务商下的带命名空间模型。已声明的选择一旦被拒绝，解析器会停止替换。',
  keyFindings: [
    '允许的模型是模糊搜索的候选资格，分数只决定这些候选的先后。',
    '已声明的完整目标拥有独立的拒绝结果，即使另一个 provider 的模型拼出了相同输入。',
  ],
  sourceFiles: [
    {
      id: 'exact',
      path: 'src/auto-reply/reply/model-selection-directive.ts',
      symbol: 'deniedDeclared',
      lines: [214, 279],
      role: '精确解析、运营角色规则和替代条件',
    },
    {
      id: 'fuzzy',
      path: 'src/auto-reply/reply/model-selection-directive.ts',
      symbol: 'resolveFuzzy',
      lines: [66, 129],
      role: '模糊匹配候选来自允许项',
    },
    {
      id: 'cases',
      path: 'src/auto-reply/reply/model-selection-directive.test.ts',
      symbol: 'keeps a fully matching namespaced model available',
      lines: [162, 195],
      role: '同一输入的目标身份对照',
    },
  ],
  sections: [
    {
      heading: '同一个斜杠可能有两种解释',
      body: [
        '配置允许 router 下的 vendor/model。直接输入 vendor/model，即使没有可用的 vendor 服务商，解析器仍可选中 router 下完整命中的带名空间模型。再声明 vendor 服务商确有 model，而策略拒绝它，输入相同却得到拒绝。',
        '代码先保留解析后的 provider 与 model。已声明目标同时查配置和目录，明确拒绝后不再进入模糊替换。运营角色的精确拒绝还在这一层之前直接返回角色权限提示。',
      ],
      evidence: [
        'exact',
        'cases',
      ],
    },
    {
      heading: '推荐相似模型先过同一套策略',
      body: [
        '不完整的名称还有模糊检索入口。候选进入评分前就经过模型策略与 operator 策略，同一套检查也用于别名候选。用例还构造 custom 下 Foo 与 custom/Foo，同一扁平键附近的字面目标仍然各自做权限判断。',
      ],
      evidence: [
        'fuzzy',
        'exact',
        'cases',
      ],
    },
  ],
  verification: {
    input: '同一 vendor/model 输入分别配有与没有声明的 vendor 目标，再构造两个字面相近的配置条目。',
    assertion: '允许的 router 目标正常选中，声明且拒绝的 vendor 目标返回 is not allowed。',
    result: '静态核对指令解析、候选筛选和固定提交的回归断言。',
    limit: '未执行上游测试，结论针对 /model 的选择路径。',
  },
  invariants: [
    '已声明的拒绝对最终选择有终止效力。',
  ],
  engineeringChecklist: [
    '为同一输入安排两种目录配置，直接检查选择和错误，而非只看分值。',
    '同时检查别名、字面模型和运营角色权限。',
  ],
};

export default teardown;
