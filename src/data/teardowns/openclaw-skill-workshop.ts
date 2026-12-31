import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-skill-workshop',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: '3e13d0fb41f0aff87d98c6ca0752fea7ef736499',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'OpenClaw 按账户加速路由时，如何保留规则顺序？',
  subtitle: '将账户专用规则和通用规则归并成同一份候选序列',
  domain: '执行循环',
  mechanisms: ['索引构建', '缓存复用'],
  scenarios: ['排查运行异常'],
  difficulty: '入门',
  readMinutes: 2,
  oneLiner: '假设规则 1 和 3 适用所有账户，规则 2 只适用当前账户。分别建索引后，把专用项放在最前面会得到 2、1、3。',
  keyFindings: ['按账户建立索引后，候选规则仍按原始顺序合并。', '缓存同时按渠道和账户区分，单用账户标识可能混入其他渠道的规则。'],
  sourceFiles: [
    {
      path: 'src/routing/resolve-route.ts',
      symbol: 'mergeEvaluatedBindingsInSourceOrder',
      role: '按 order 归并两个候选序列',
      id: 'ref-1',
      lines: [111, 137],
    },
    {
      path: 'src/routing/resolve-route.ts',
      symbol: 'getEvaluatedBindingsForChannelAccount',
      role: '按渠道和账户缓存候选与索引',
      id: 'ref-2',
      lines: [209, 246],
    },
  ],
  sections: [
    {
      heading: '索引改变了读取方式，不能顺手改掉优先次序',
      body: [
        '合并函数分别维护专用列表和通用列表的游标。比较当前两项的 order，取较早的一项，再只推进被选中的游标。一边耗尽后把另一边剩余部分追加到末尾。',
        '在这组输入里得到 1、2、3。若某一边为空，直接返回另一边。',
      ],
      evidence: ['ref-1'],
    },
    {
      heading: '下一次同一账户再来呢？',
      body: [
        '先用渠道和账户组成缓存键，命中时返回已有候选与索引。缺失时才从渠道目录取两份列表、合并并建立索引。',
        '达到容量限制后，代码会在超过上限时清空缓存并重新放回当前结果，并没有逐个淘汰最久未使用的条目。',
      ],
      evidence: ['ref-2'],
    },
  ],
  invariants: ['建索引不应改变同一匹配层级中候选项的声明次序。'],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: '3e13d0f',
      url: 'https://github.com/openclaw/openclaw/commit/3e13d0fb41f0aff87d98c6ca0752fea7ef736499',
      change: '首次建立 OpenClaw 多通道路由、会话键隔离与零导入插件激活规划面源码拆解。',
    },
    {
      date: '2026.12.15',
      ref: 'PR #219539 / #222437 / #222655',
      url: 'https://github.com/openclaw/openclaw/pull/219539',
      change: '【T-16-E1/E2 演进】Stop 强制清理可退役尚未启动且无执行托管权的排队 owner 并释放 mailbox/writer admission，独立后台服务稍后退出不再误唤醒已停子代理且支持显式再等待存活服务（#219539/#222437）；切回复用线程时 `selectCodexStaleBindingDelta` 按调用次序补齐漏看工具结果（含晚到结果），仅在渲染工具正文的投影中选入且不重复覆盖已包含调用（#222655）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 3e13d0fb',
      url: 'https://github.com/openclaw/openclaw/commit/3e13d0fb41f0aff87d98c6ca0752fea7ef736499',
      change: '按账户建立索引后，候选规则仍按原始顺序合并。',
    },
  ],
  engineeringChecklist: ['把通用与账户专用规则交错排列，比较合并前后的 order。', '切换渠道或账户验证缓存隔离，再覆盖超过键数上限的分支。'],
  relatedLessonIds: ['agent-loop-protocol', 'tools-and-mcp'],
  relatedArticleIds: ['openai-unlocking-codex', 'anthropic-building-effective-agents'],
  verification: {
    input: '通用规则顺序为 1、3，专用规则顺序为 2。',
    assertion: '合并后为 1、2、3，而非 2、1、3。',
    result: '已在固定版本 3e13d0fb 核对 mergeEvaluatedBindingsInSourceOrder、getEvaluatedBindingsForChannelAccount。',
    limit: '本次未运行上游测试。这里只说明候选的相对顺序，最终匹配还要看路由层级和条件。',
  },
};

export default teardown;
