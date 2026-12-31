import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'google-adk-context-cache',
  repo: 'google/adk-python',
  repoUrl: 'https://github.com/google/adk-python',
  language: 'Python',
  subsystem: 'compaction',
  commitSha: '85662c9994eef254864d1897f81d2f132c8726c1',
  analyzedDate: '2026.12',
  sortOrder: 20261209,
  title: 'Google ADK 整轮输入很长，为什么仍不创建上下文缓存？',
  subtitle: '用前缀占比演算显式缓存请求的最低门槛',
  domain: '成本与预算',
  mechanisms: ['缓存复用', '预算分配'],
  scenarios: ['控制调用成本', '上下文超长'],
  difficulty: '入门',
  readMinutes: 3,
  oneLiner: '假设上一轮报告了 8000 个 token，只有四分之一内容适合复用。若建缓存的最低要求为 3000，这次请求能过吗？',
  keyFindings: ['模型门槛针对实际可缓存的前缀，裁剪后的估算并非供应商的精确计数。', '已知整轮计数但没有有效估算分母时，函数不会直接将前缀估值当成零。'],
  sourceFiles: [
    {
      path: 'src/google/adk/models/gemini_context_cache_manager.py',
      symbol: '_estimate_cacheable_prefix_tokens',
      role: '用前缀与整窗估值之比校准 token 数',
      id: 'ref-1',
      lines: [592, 626],
    },
    {
      path: 'src/google/adk/models/gemini_context_cache_manager.py',
      symbol: '_minimum_cache_tokens',
      role: '创建前的最小值判断和不支持缓存的处理',
      id: 'ref-2',
      lines: [490, 526],
    },
  ],
  diagramTitle: '同一份整轮计量，不同缓存决策',
  diagramCaption: '教学演算。假设整轮实测 8000 token，门槛 3000，且其他条件都满足。',
  diagramSvg: `<svg viewBox="0 0 820 208" width="820" height="208" role="img" aria-label="同一份整轮计量，不同缓存决策">
<rect x="1" y="1" width="818" height="206" rx="12" fill="var(--bg-elevated)" stroke="var(--border)" />
<text x="26" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">前缀估算占比</text>
<text x="299" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">换算后 token</text>
<text x="551" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">最小值检查</text>
<path d="M16 48H804" stroke="var(--border)" />
<text x="26" y="79" font-size="15" font-weight="500" fill="var(--text)">25%</text>
<text x="299" y="79" font-size="15" font-weight="500" fill="var(--text)">2000</text>
<text x="551" y="79" font-size="15" font-weight="650" fill="var(--accent)">跳过</text>
<path d="M16 96H804" stroke="var(--border)" />
<text x="26" y="127" font-size="15" font-weight="500" fill="var(--text)">37.5%</text>
<text x="299" y="127" font-size="15" font-weight="500" fill="var(--text)">3000</text>
<text x="551" y="127" font-size="15" font-weight="650" fill="var(--accent)">通过</text>
<path d="M16 144H804" stroke="var(--border)" />
<text x="26" y="175" font-size="15" font-weight="500" fill="var(--text)">50%</text>
<text x="299" y="175" font-size="15" font-weight="500" fill="var(--text)">4000</text>
<text x="551" y="175" font-size="15" font-weight="650" fill="var(--accent)">通过</text>
</svg>`,
  sections: [
    {
      heading: '先把上一轮的实测值换算成前缀估值',
      body: [
        '估算器分别计算整窗和候选前缀，用两者的比值乘以整轮实测数，比值上限为 1。若估计占比为四分之一，得到 2000，低于例子中的 3000。数字仅用于演算。',
        '没有整轮计数时返回 0；有计数但估算分母不大于零时，回退到整轮计数。',
      ],
      evidence: ['ref-1'],
    },
    {
      heading: '未达门槛和模型不支持如何区分？',
      body: [
        '已知模型最低要求且估算值更小时，函数跳过本次创建。后续前缀变长仍有机会达到要求。',
        '如果调用已经发出，服务明确表示不支持显式缓存，代码还会记下对应的拒绝键。单纯输入不足不应被当成永久能力缺失。',
      ],
      evidence: ['ref-2'],
    },
  ],
  invariants: ['门槛应比较本次准备存入的内容，不能用完整请求大小代替。'],
  evolutionLog: [
    {
      date: '2026.12.09',
      ref: '85662c9',
      url: 'https://github.com/google/adk-python/commit/4f9780792182156887ad2b3e6dbd4cac73d17073',
      change: '首次建立 Google ADK 显式上下文缓存源码拆解：覆盖首跳 `initial_prompt_token_count` 准入修正（commit `4f97807`）、前缀占比缩放与模型下限门禁。',
    },
    {
      date: '2026.12.15',
      ref: 'PR #8234 (b25c0aa / 1bc699f)',
      url: 'https://github.com/google/adk-python/pull/8234',
      change: '【T-22-E1 演进】`_part_character_count()` 将 `function_call`/`function_response`（名称+JSON）、代码执行与媒体（按 258 tokens/项）纳入前缀占比估算：大工具结果在前缀内可过门槛建缓存，仅在尾部时拦住小前缀防 400；明确区分缓存准入估算、命中统计与供应商计费。',
    },
    {
      date: '2026.12.24',
      ref: '审校 85662c99',
      url: 'https://github.com/google/adk-python/commit/85662c9994eef254864d1897f81d2f132c8726c1',
      change: '模型门槛针对实际可缓存的前缀，裁剪后的估算并非供应商的精确计数。',
    },
  ],
  engineeringChecklist: ['保持整轮计数为 8000，仅改变前缀所占比例。', '分别观察前缀不足、模型拒绝和估算分母为零的分支。'],
  relatedLessonIds: ['context-engineering', 'memory-and-long-running'],
  relatedArticleIds: ['google-adk-context-architecture', 'anthropic-context-engineering'],
  verification: {
    input: '假设整轮计量 8000，候选前缀估计占 25%，最低要求为 3000。',
    assertion: '换算值为 2000，未达门槛，不发送创建请求。',
    result: '已在固定版本 85662c99 核对 _estimate_cacheable_prefix_tokens、_minimum_cache_tokens。',
    limit: '本次未运行上游测试。示例门槛为假设值，未调用远程缓存服务。',
  },
};

export default teardown;
