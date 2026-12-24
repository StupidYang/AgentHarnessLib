import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'opencode-compaction',
  repo: 'anomalyco/opencode',
  repoUrl: 'https://github.com/anomalyco/opencode',
  language: 'TypeScript',
  subsystem: 'compaction',
  commitSha: 'd916b9a71b96bc1228586c0efe189ced59dc0bfe',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'OpenCode 空闲时已经生成摘要，为什么回来后仍用原历史？',
  subtitle: '从空闲候选的生成条件到下一次恢复时的复查',
  difficulty: '专家',
  readMinutes: 3,
  oneLiner: '一份摘要已经生成，但原会话还有可复用的上下文。现在就替换，可能反而失去原来的缓存前缀。',
  keyFindings: ['空闲摘要已生成不代表恢复时就会采用，还要检查到期时间与当前消息锚点。', '空闲恢复只使用已经完成的预计算，不会为了采用旧摘要额外等待。'],
  sourceFiles: [
    {
      path: 'packages/core/src/session/compaction.ts',
      symbol: 'usePrecomputed',
      role: '基准版本的预计算结果弃用条件与等待路径',
      id: 'baseline',
      lines: [433, 458],
    },
    {
      id: 'ref-1',
      commitSha: 'fed8fefe1394ee2724a5c50df4a4aa962b38e2cb',
      path: 'packages/core/src/session/compaction.ts',
      symbol: 'idleAnchor',
      lines: [338, 349],
      role: '后台开关、计量、模型和在途工作检查',
    },
    {
      id: 'ref-2',
      commitSha: 'fed8fefe1394ee2724a5c50df4a4aa962b38e2cb',
      path: 'packages/core/src/session/compaction.ts',
      symbol: 'usePrecomputed',
      lines: [351, 371],
      role: '检查到期、结果就绪和锚点身份',
    },
    {
      id: 'ref-3',
      commitSha: 'fed8fefe1394ee2724a5c50df4a4aa962b38e2cb',
      path: 'packages/core/test/session-compaction.test.ts',
      symbol: 'idle compaction requires the experimental flag',
      lines: [1493, 1524],
      role: '用模拟时钟验证未开启、热恢复与冷恢复',
    },
  ],
  sections: [
    {
      heading: '先区分一般预计算与空闲恢复',
      body: [
        '在 `d916b9a7` 的通用采用路径中，使用原生压缩、找不到原锚点或新增尾部过长，都会丢弃后台结果。通过检查后该函数可以等待任务完成。下面的 `fed8fefe` 空闲恢复入口还有一个更早的筛选步骤，不能把这两条路径理解成所有恢复都要等待。',
      ],
      evidence: ['baseline'],
    },
    {
      heading: '哪些对话有资格提前准备？',
      body: [
        '在此提交中，自动压缩和后台压缩都要打开，还要启用 `idle_compaction`。子会话和使用原生压缩的模型不走这条路径。最近助手消息需要有相符模型的计量结果，输入至少达到 200000 token。',
        '如果还有未完成的后台工作，代码也不会选定空闲锚点。',
      ],
      evidence: ['ref-1'],
    },
    {
      heading: '结果可用时再决定是否采用',
      body: [
        '恢复时先看空闲窗口是否已到期，再以非阻塞方式读取预计算结果。任务尚未结束、失败或已经换了锚点，都会放弃这次采用。',
        '模拟时钟测试里，热恢复返回 false，稍后返回 true。两次恢复前后的摘要请求数始终为一。',
      ],
      evidence: ['ref-2', 'ref-3'],
    },
  ],
  verification: {
    input: '让预计算完成，模拟时钟先进入热恢复，再进入冷恢复。',
    assertion: '恢复调用先返回 false，之后返回 true，已有摘要请求总数仍为一。',
    result: '已在固定版本 fed8fefe 核对 idleAnchor、usePrecomputed、idle compaction requires the experimental flag。 基准 d916b9a7 的 usePrecomputed 仅用于对照原路径。',
    limit: '本次未运行上游测试。数值与开关是该版本的选择，不能直接当作其他模型的最佳阈值。',
  },
  invariants: ['即使摘要准备完成也必须确认它还对应当前对话。'],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: 'd916b9a',
      url: 'https://github.com/anomalyco/opencode/commit/d916b9a71b96bc1228586c0efe189ced59dc0bfe',
      change: '首次建立 OpenCode 上下文压缩与 ToolOutput 落盘源码拆解：覆盖护缓存预计算、五级渐进降解、Native 双机制、子代理/后台快照与字素安全截断。',
    },
    {
      date: '2026.12.09',
      ref: '38432af / a099236 / #68429',
      url: 'https://github.com/anomalyco/opencode/commit/a0992364c5d033fb7130d35cc92cadebbbd6864c',
      change: '【T-06B-E1 演进】新增内联音视频估算常量（`VIDEO_BASE64_PER_TOKEN = 500` / `AUDIO_BASE64_PER_TOKEN = 650`）；`deliver()` 分开处理 `media-limit`、`payload-too-large` 与 `context-overflow`，先对出站请求剥离媒体（`asText = true`，不改已存历史）再按有限 `SHRINK_STEPS` 降级；新增实验性上下文只读用量估算与请求内容索引接口（非完整录包，非服务商账单）。',
    },
    {
      date: '2026.12.16',
      ref: 'fed8fefe',
      url: 'https://github.com/anomalyco/opencode/commit/fed8fefe1394ee2724a5c50df4a4aa962b38e2cb',
      change: '【T-06B-E2 演进】明确 `idle_compaction` 需显式实验开关开启，区分缓存仍热保留原前缀、缓存转冷采用预计算摘要与预计算失败回退前台路径（静态核验，未接真实缓存）。',
    },
    {
      date: '2026.12.18',
      ref: 'c3b515ee',
      url: 'https://github.com/anomalyco/opencode/commit/c3b515ee8d5552aac1ceac1e017546eb01797493',
      change: '【T-06B-E3 演进】`plugin/goal.ts` 在压缩重建与 Goal 暂停/恢复期间保持提示前缀与持久 Goal 状态分离并丢弃过时评审结论，不把前缀一致外推为缓存必命中（静态核验，未运行测试）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 d916b9a7',
      url: 'https://github.com/anomalyco/opencode/commit/d916b9a71b96bc1228586c0efe189ced59dc0bfe',
      change: '空闲摘要已生成不代表恢复时就会采用，还要检查到期时间与当前消息锚点。',
    },
  ],
  engineeringChecklist: ['让预计算完成，分别在窗口到期前后恢复并记录请求数。', '在等待期间增加一个后台任务，检查旧摘要是否仍能采用。'],
  relatedLessonIds: ['context-engineering', 'memory-and-long-running'],
  relatedArticleIds: ['openai-responses-compaction', 'anthropic-context-engineering', 'deepseek-harness-compaction'],
};

export default teardown;
