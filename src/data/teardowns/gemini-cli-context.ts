import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'gemini-cli-context',
  repo: 'google-gemini/gemini-cli',
  repoUrl: 'https://github.com/google-gemini/gemini-cli',
  language: 'TypeScript',
  subsystem: 'compaction',
  commitSha: 'd2d10b90a3213704c77c31b58cbb5669cfdadecd',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'Gemini CLI 再次压缩旧工具输出时，怎样避免反复截断？',
  subtitle: '预览、尾部标记与批量回收门槛如何共同决定是否替换',
  domain: '上下文工程',
  mechanisms: ['历史裁剪', '预算分配'],
  scenarios: ['上下文超长'],
  difficulty: '入门',
  readMinutes: 3,
  oneLiner: '一段长日志已经变成预览和省略字节数。下一轮仍然超出预算时，如果把提示本身再截一遍，原先省略了多少内容就无从判断。',
  keyFindings: ['旧实现把整份字节预算都给预览，省略提示会额外占空间。', '新实现为标记预留空间，并拒绝没有净收益的替换。'],
  sourceFiles: [
    {
      path: 'packages/core/src/context/chatCompressionService.ts',
      symbol: 'collapseString',
      role: '旧版预览按给定字节数截取，再追加省略说明',
      id: 'baseline',
      lines: [232, 253],
    },
    {
      id: 'collapse-idempotent',
      commitSha: '35d7eb307023e641a2b744feb4f4f1d6f6ec91ea',
      path: 'packages/core/src/context/chatCompressionService.ts',
      symbol: 'COLLAPSED_OUTPUT_MARKER_REGEX',
      lines: [266, 308],
      role: '演进（#30537）：识别已折叠的旧预览标记直接原样返回，并在折叠后字节数不减反增时放弃替换。',
    },
    {
      id: 'test-collapse-stable',
      commitSha: '35d7eb307023e641a2b744feb4f4f1d6f6ec91ea',
      path: 'packages/core/src/context/chatCompressionService.test.ts',
      symbol: 'minReclaimableBytes',
      lines: [1009, 1053],
      role: '对照预算为 0/32 的短输出不膨胀、重复折叠返回原引用，以及多条合并达到 `minReclaimableBytes` 净字节收益才批量重写。',
    },
  ],
  sections: [
    {
      heading: '旧版本为什么可能越折叠越长？',
      body: [
        '先看 `d2d10b90`。原实现把整个单条预算都给预览，然后在后面拼上省略提示。假设预算是 100 字节，原文有 105 个单字节字符，预览节约的 5 字节还不够容纳说明。再对照 `35d7eb30` 改动后的长度检查。',
      ],
      evidence: ['baseline'],
    },
    {
      heading: '先给省略标记预留空间',
      body: [
        '实现识别已有尾部标记，检查省略字节数和预览长度。符合条件的短预览直接返回。确实需要压缩时，先从预算中扣除标记可能占用的字节，再按字素逐段拼接预览。',
        '最后比较 UTF-8 字节长度，候选没有比原文短就放弃替换。',
      ],
      evidence: ['collapse-idempotent'],
    },
    {
      heading: '每次只省一点，值得改动历史吗？',
      body: [
        '测试把批量回收门槛设置为 128 KiB。未达到门槛时直接返回原历史。加入足够大的输出后，小项和大项一起处理，仍需等待的项保持原样。',
        '另一个断言对已折叠的历史再执行一次，检查它直接返回同一对象。',
      ],
      evidence: ['test-collapse-stable'],
    },
  ],
  verification: {
    input: '对已带折叠标记的短预览再次执行折叠，另用 128 KiB 的测试门槛。',
    assertion: '短预览原样返回。合计足以回收时才批量替换符合条件的旧输出。',
    result: '已在固定版本 35d7eb30 核对 COLLAPSED_OUTPUT_MARKER_REGEX、minReclaimableBytes。 基准 d2d10b90 的 collapseString 仅用于对照原路径。',
    limit: '本次未运行上游测试。128 KiB 来自测试配置，不代表所有版本的默认值。',
  },
  invariants: ['截断标记也占空间，判断收益要比较替换前后的总字节数。'],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: 'd2d10b9',
      url: 'https://github.com/google-gemini/gemini-cli/commit/d2d10b90a3213704c77c31b58cbb5669cfdadecd',
      change: '首次建立 Gemini CLI 上下文治理与检查点源码拆解：覆盖检索豁免折叠、2026 文件级四态批量路由、保结构 20/80 截断与 Git 双锚点 Checkpointing。',
    },
    {
      date: '2026.12.17',
      ref: '35d7eb3',
      url: 'https://github.com/google-gemini/gemini-cli/commit/35d7eb307023e641a2b744feb4f4f1d6f6ec91ea',
      change: '补充旧工具折叠幂等与净字节收益演进（#30537）：识别旧预览标记不重复折叠、短输出不膨胀，以及 `minReclaimableBytes` 批量门槛控制。',
    },
    {
      date: '2026.12.24',
      ref: '审校 d2d10b90',
      url: 'https://github.com/google-gemini/gemini-cli/commit/d2d10b90a3213704c77c31b58cbb5669cfdadecd',
      change: '已折叠输出要识别原标记，替换后没有实际节省字节就保留原文。',
    },
  ],
  engineeringChecklist: ['对同一份含多字节字符的输出连续折叠两次。', '比较实际字节数、标记数量与未过门槛时的对象身份。'],
  relatedLessonIds: ['context-engineering', 'memory-and-long-running'],
  relatedArticleIds: ['google-adk-context-architecture', 'anthropic-context-engineering'],
};

export default teardown;
