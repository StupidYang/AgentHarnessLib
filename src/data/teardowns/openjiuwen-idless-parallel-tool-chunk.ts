import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openjiuwen-idless-parallel-tool-chunk',
  repo: 'openJiuwen-ai/agent-core',
  repoUrl: 'https://github.com/openJiuwen-ai/agent-core',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '0c90a4abd06a9bb038a0eab4262325d108e2d120',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: 'openJiuwen 怎样把交错的参数片段还给正确的工具？',
  subtitle: '分开提供方索引、聚合器位置和迟到的调用 ID',
  domain: '工具调用',
  mechanisms: ['流式合并', '调用配对'],
  scenarios: ['工具参数或结果异常', '流式输出不完整'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: 'openJiuwen 在流片段聚合时保留提供方索引和本地索引的差异，使 A、B、A 顺序到达的参数可以各归其位。',
  keyFindings: [
    '匹配优先使用可区分的提供方索引，ID 可排除同索引下的冲突。',
    '追加时若索引冲突则改记本地位置，原始索引另存。',
    '没有确定身份时，兼容路径仍可能续接最后一条调用。',
  ],
  sourceFiles: [
    {
      id: 'join',
      path: 'openjiuwen/core/foundation/llm/schema/message_chunk.py',
      symbol: 'provider_index',
      lines: [192, 231],
      role: '匹配后合并实参，并区分两种索引',
    },
    {
      id: 'select',
      path: 'openjiuwen/core/foundation/llm/schema/message_chunk.py',
      symbol: '_find_tool_call_position',
      lines: [272, 341],
      role: '查找唯一索引、同 ID 或兼容续接目标',
    },
    {
      id: 'collision',
      path: 'tests/unit_tests/core/foundation/llm/test_message_chunk.py',
      symbol: 'test_assistant_add_disables_index_match_after_provider_reuses_index',
      lines: [226, 279],
      role: '复用索引和迟到索引的测试',
    },
    {
      id: 'interleave',
      path: 'tests/unit_tests/core/foundation/llm/test_message_chunk.py',
      symbol: 'test_assistant_add_merges_interleaved_parallel_tool_calls',
      lines: [350, 385],
      role: '并行片段交错的输入与断言',
    },
  ],
  sections: [
    {
      heading: '参数继续到达，但调用 ID 还没到',
      body: [
        '第一块里有两次调用。索引 0 是 `call_1` 的 `read_file`，索引 1 是 `call_2` 的 `write_file`，参数暂时都是空串。第二块只给索引 0 和路径 `a.txt`，没有 ID，也没有名字。此时若直接追加到列表末尾，读文件的路径就进了写文件的调用。',
        '合并器在已有列表里搜相同 `provider_index`，检查已知 ID 是否冲突，唯一匹配才直接拼接。测试最后再给索引 1 送入 `b.txt` 和内容 `x`。它逐项核对两个调用的 ID、名字、完整 JSON 和索引，确认读的是 `a.txt`，写的是 `b.txt`。',
      ],
      evidence: ['join', 'select', 'interleave'],
    },
    {
      heading: '提供方反复给索引 0',
      body: [
        '测试里 `call_1`、`call_2` 都报告索引 0。聚合器保留这两个 ID，把本地输出位置分开。后续同索引且无 ID 的参数不能唯一匹配，兼容规则把它给最近的第二条；测试还断言第一条参数保持空。若调用建档时没有提供方索引，迟到索引也只会在尚未绑定提供方索引的记录里尝试唯一位置匹配。这个策略仍依赖提供方为交错片段给出可区分的线索。',
      ],
      evidence: ['select', 'collision'],
    },
  ],
  verification: {
    input: '给 `AssistantMessageChunk` 依序送入交错片段与冲突索引。',
    assertion: '逐条检查最终调用 ID 与各自的参数 JSON。',
    result: '静态核对测试覆盖交错、索引重复和迟到索引场景。',
    limit: '未运行测试，未接入实际模型流或派发工具。',
  },
  invariants: [
    '本地重排索引不能作为已知的提供方索引参与匹配。',
    '已明确区分的两个 ID 不会在索引候选中互相覆盖。',
  ],
  engineeringChecklist: [
    '用 A、B、A 三帧验证参数不会被拼到最新那一条。',
    '分别测试索引冲突有 ID、无 ID 及迟到索引。',
  ],
};

export default teardown;
