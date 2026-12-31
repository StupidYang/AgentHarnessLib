import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-codex-refusal-projection',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '11f4e606c46133446b0f13e13fc53f0e214509c2',
  analyzedDate: '2026.12',
  sortOrder: 20261220,
  title: 'DeerFlow 收到模型拒绝时，正文和结束原因各保存什么？',
  subtitle: '对照拒绝正文、结束原因和中间件请求次数',
  domain: '模型路由',
  mechanisms: ['终止条件', '协议适配'],
  scenarios: ['模型请求失败', '判断任务是否完成'],
  difficulty: '入门',
  readMinutes: 2,
  oneLiner: '用户需要看见拒绝说明，调度器则要知道这次响应已经结束。只留下其中一个信号，另一端就可能误判。',
  keyFindings: ['拒绝片段会进入正文和元数据，但解析器并未统一清空混合响应里的工具调用。', '是否需要投递拒绝正文和是否可以重试是两件事。'],
  sourceFiles: [
    {
      id: 'ref-1',
      path: 'backend/packages/harness/deerflow/models/openai_codex_provider.py',
      symbol: '_parse_response',
      lines: [478, 540],
      role: '拒绝文本的拼接、元数据与独立的工具解析路径',
    },
    {
      id: 'ref-2',
      path: 'backend/tests/test_codex_stream_terminal_events.py',
      symbol: 'test_completed_refusal_preserves_visible_explanation',
      lines: [322, 389],
      role: '同步和异步拒绝响应及中间件调用次数',
    },
  ],
  sections: [
    {
      heading: '把可见说明与终态同时保留',
      body: [
        '解析器遍历响应内容，遇到 `refusal` 时检查它是不是非空白字符串。符合条件的部分进入 `content`，同时加入拒绝片段列表。最后把拼接结果放进附加字段，并将 `finish_reason` 设为 `refusal`。',
      ],
      evidence: ['ref-1'],
    },
    {
      heading: '哪些结论只能用于这份样本？',
      body: [
        '同步和异步测试都检查正文、拒绝字段、用量和请求次数。错误中间件收到这一正常结束的拒绝响应后也只请求一次，没有生成失败兜底消息。',
        '这份夹具的工具列表为空。解析器另有收集工具调用的分支，混合响应需要单独测试。',
      ],
      evidence: ['ref-2'],
    },
  ],
  verification: {
    input: '一份已完成的响应只含带说明的拒绝片段。',
    assertion: '正文和附加拒绝字段都保留说明，结束原因为 refusal，只产生一次请求。',
    result: '已在固定版本 11f4e606 核对 _parse_response、test_completed_refusal_preserves_visible_explanation。',
    limit: '本次未运行上游测试。没有测试真实模型生成的混合拒绝与工具事件。',
  },
  invariants: ['不能用纯拒绝响应中的空工具列表推断所有混合响应的调度规则。'],
  evolutionLog: [
    {
      date: '2026.12.20',
      ref: '11f4e60',
      url: 'https://github.com/bytedance/deer-flow/commit/11f4e606c46133446b0f13e13fc53f0e214509c2',
      change: '【T-143 首次建立】拆解 DeerFlow Codex 适配器对 `refusal` 可见正文与拒绝终态的一致投影（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 11f4e606',
      url: 'https://github.com/bytedance/deer-flow/commit/11f4e606c46133446b0f13e13fc53f0e214509c2',
      change: '拒绝片段会进入正文和元数据，但解析器并未统一清空混合响应里的工具调用。',
    },
  ],
  engineeringChecklist: ['分别检查同步和异步响应的正文、拒绝字段及结束原因。', '统计拒绝后的请求次数，再单测混合输出是否允许派发工具。'],
  relatedLessonIds: ['agent-loop-protocol', 'context-engineering'],
  relatedArticleIds: ['openai-unrolling-codex'],
};

export default teardown;
