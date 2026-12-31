import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'ms-agent-framework-cumulative-usage',
  repo: 'microsoft/agent-framework',
  repoUrl: 'https://github.com/microsoft/agent-framework',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: 'a87b7417a8ddede583482ff7bf1c02ed6e7e6b3c',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: '多轮 Agent 流的用量快照怎么累加',
  subtitle: 'Microsoft Agent Framework 为内层累计用量重设基准',
  domain: '成本与预算',
  mechanisms: ['用量统计', '流式合并'],
  scenarios: ['控制调用成本', '流式输出不完整'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '每次模型流的快照都会从头计数，外层把多个内流串起来时，需要先吸收已完成计数再发布可替换快照。',
  keyFindings: ['一次内流可以混发增量和快照，后来的快照会吸收同一内流之前的结果。', '外层用已完成内流做累加基线，并从计量信息保存显式未报告的字段。'],
  sourceFiles: [
    {
      id: 'unknown',
      path: 'python/packages/core/agent_framework/_types.py',
      symbol: '_add_usage_with_provenance',
      lines: [2288, 2316],
      role: '恢复显式未报告字段',
    },
    {
      id: 'fixture',
      path: 'python/packages/core/tests/core/test_types.py',
      symbol: 'test_cumulative_usage_projector_replace_and_append_mixed_stream',
      lines: [5375, 5416],
      role: '连续三个内流对外投影为 10、30、33、40',
    },
    {
      id: 'append-snapshot',
      path: 'python/packages/core/tests/core/test_types.py',
      symbol: 'test_cumulative_usage_projector_append_then_replace_preserves_replace_snapshot',
      lines: [5419, 5448],
      role: '先追加 5 再报告快照 20，外层先得到 15，后得到 30',
    },
    {
      id: 'unknown-test',
      path: 'python/packages/core/tests/core/test_types.py',
      symbol: 'test_cumulative_usage_projector_preserves_unreported_totals',
      lines: [5475, 5519],
      role: '四组混合用量都保留未知总量，消费者可按输入和输出推算',
    },
    {
      id: 'unknown-append',
      path: 'python/packages/core/tests/core/test_types.py',
      symbol: 'test_cumulative_usage_projector_preserves_unknown_total_after_replace_append',
      lines: [5522, 5564],
      role: '新追加的总量缺失时，上一次的总量 33 也不再有效',
    },
    {
      id: 'project',
      path: 'python/packages/core/agent_framework/_types.py',
      symbol: '_CumulativeUsageProjector',
      lines: [4291, 4353],
      role: '在内外层之间投影快照',
    },
    {
      id: 'complete',
      path: 'python/packages/core/agent_framework/_types.py',
      symbol: 'complete_inner_stream',
      lines: [4349, 4422],
      role: '折叠流内增量及完成边界',
    },
  ],
  sections: [
    {
      heading: '一个外层消费者会看到 10、30、33、40',
      body: [
        '第一流给出 `replace 10`，结束后把 10 吸收进已完成用量。第二流先给 `replace 20`，外层对应 `replace 30`，再收到 `append 3`，外层改发 `replace 33`。第二流结束后第三流给 `replace 7`，外层收到 `replace 40`。客户端能一直按同一套快照语义展示。',
        '反例让第二流先送 `append 5`，再给 `replace 20`。前者暂时展示 15，后者回到已完成的 10 加当前快照 20，所以是 30。把所有事件机械相加会多算之前的 5，直接透传 `replace 20` 又会丢弃第一流。',
      ],
      evidence: ['project', 'complete', 'fixture', 'append-snapshot'],
    },
    {
      heading: '未测出的用量要沿用未知语义',
      body: [
        '`_add_usage_with_provenance` 在普通相加以外保留未测量集合，`_with_unreported_counts` 再把对应字段恢复为 `None`。一个内流明确未报告 total，另一个报了 total，聚合器不能只拿后者的部分数字当完整值。测试里，输入 30、输出 3、总量 `None` 可以同时成立。消费者 `_tokens` 根据前两项仍能算出 33。再看先有完整快照、后追加不全的场景，输入和输出已变成 31 和 4，总量会从 33 退回 `None`，沿用旧值会让三项互相矛盾。',
        '状态只在 `complete_inner_stream` 折叠到已完成区。每个更新属于当前内流的 `replace` 或 `append` 状态，回调方必须成对维护更新与内流结束边界。',
      ],
      evidence: ['unknown', 'project', 'complete', 'unknown-test', 'unknown-append'],
    },
  ],
  verification: {
    input: '内流一 `replace 10`，内流二 `replace 20`,`append 3`，内流三 `replace 7`；交换内流二两类事件并插入 `total=None`。',
    assertion: '外层快照依次为 10、30、33、40；新 replace 覆盖同一内流旧增量；显式未知总量保留。',
    result: '仅静态核对固定提交的源码与测试断言，未本地执行。对照混合流、较晚 replace 和完成折叠的断言。',
    limit: '静态核对投影器与测试，未执行实际模型、外层应用或计费核对。',
  },
  invariants: ['replace 只覆盖当前内流之前已含的用量。', '完整总量只能由完整测量或下游明确的推算规则提供。'],
  engineeringChecklist: ['给外层消费端造三条连续内流并记录每帧快照。', '让 append 先于 replace，验证总量不会重复计算。', '加入明确的 `None` 总量，检查 UI 或计费推算的行为。'],
};

export default teardown;
