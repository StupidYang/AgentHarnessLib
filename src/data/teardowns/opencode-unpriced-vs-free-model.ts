import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'opencode-unpriced-vs-free-model',
  repo: 'anomalyco/opencode',
  repoUrl: 'https://github.com/anomalyco/opencode',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: '4577098d6f294446bc716fe0ccf2a6dca464c932',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: '禁用免费模型后，原供应商没有候选时怎么选？',
  subtitle: 'OpenCode 用过滤后的目录解析默认模型与显式模型 ID',
  domain: '模型路由',
  mechanisms: ['模型回退', '结果校验'],
  scenarios: ['模型选择与切换', '控制调用成本'],
  difficulty: '入门',
  readMinutes: 3,
  oneLiner: '已保存的默认模型免费，禁用免费模型后先回落到付费项。再移除原供应商的其他候选，并在目录配置里把免费项改回 enabled，默认仍会转向另一个供应商。',
  keyFindings: [
    '缺少价格档的模型仍保留在目录中，免费过滤只剔除已有价格档且无正输入价的模型。',
    '过滤在目录快照构建时生效。后续编辑无法恢复已禁用的免费项，默认可回落到其他供应商。',
  ],
  sourceFiles: [
    {
      id: 'explicit-price',
      path: 'packages/core/src/model.ts',
      symbol: 'function isFree',
      lines: [443, 446],
      role: '按是否声明输入价格划分免费和未知',
    },
    {
      id: 'filter-free',
      path: 'packages/core/src/model.ts',
      symbol: 'if (isFree(model))',
      lines: [305, 314],
      role: '在提供商目录删除匹配项',
    },
    {
      id: 'default-selection',
      path: 'packages/core/src/model.ts',
      symbol: 'Model.default',
      lines: [369, 407],
      role: '按过滤后目录查找模型及回落全局候选',
    },
    {
      id: 'free-regression',
      path: 'packages/core/test/model-free.test.ts',
      symbol: 'OPENCODE_DISABLE_FREE_MODELS',
      lines: [31, 98],
      role: '核对显式选择被拒、重新启用无效及跨供应商回落',
    },
  ],
  sections: [
    {
      heading: '禁用项从可运行目录移除',
      body: [
        '测试目录有明确零输入价的免费模型、付费模型和价格档为空的模型。启用过滤时，OpenCode 与 OpenCode Go 都会将免费项从目录快照删除，缺价项仍可见。',
        '原默认的免费模型消失后，测试中的默认先转到同一供应商的付费项。若会话继续显式指定原免费模型，resolver 查不到，runner 也报告模型不可用。',
      ],
      evidence: [
        'explicit-price',
        'filter-free',
        'free-regression',
      ],
    },
    {
      heading: '原供应商清空后，默认跨供应商回落',
      body: [
        '第二次修改把原免费项设为 enabled，同时移除该供应商里的付费项和缺价项。重新构建快照时，免费过滤仍生效。默认入口依次尝试有效的显式默认和最近会话模型；都不可用时，从各供应商合并后的可用集合中找支持文本的第一个模型。',
        '测试要求 `Model.default()` 返回另一供应商，原免费 ID 仍无法通过 `Model.get()` 找到。这个反例同时验证放宽配置无法恢复禁项，以及原供应商无候选时仍能给出有效默认。',
      ],
      evidence: [
        'default-selection',
        'free-regression',
      ],
    },
  ],
  verification: {
    input: '禁用已设为默认的免费模型，再尝试在目录编辑中启用它，并移除该供应商的其他候选。',
    assertion: '初次默认回落到付费项，显式免费 ID 无法解析或运行。再次编辑后默认切到其他供应商，原免费 ID 仍查不到。',
    result: '静态核对目录构建、真实默认入口、模型解析和运行断言。未运行上游测试。',
    limit: '固定测试验证已登录目录的选择结果。费用为夹具数据。',
  },
  invariants: [
    '费用元数据为空时不命中免费识别。',
    '重新编辑目录后，模型查找与默认选择继续使用过滤后的快照。',
  ],
  engineeringChecklist: [
    '将免费模型设为默认后开启过滤，分别检查默认、显式解析和会话运行。',
    '清空原供应商的其他候选并尝试重新启用免费项，检查默认最终落在哪个供应商。',
  ],
};

export default article;
