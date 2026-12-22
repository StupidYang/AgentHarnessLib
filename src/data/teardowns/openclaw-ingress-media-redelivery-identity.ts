import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-ingress-media-redelivery-identity',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: '9379bab17d662c8c3f42edf8ac34b0d115250d4f',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'OpenClaw 同一附件重新下载换了路径，凭什么能认成同一条？',
  subtitle: '拆解 `session-pending-input-value.ts` 与重投测试：用内容事实（字节、顺序、元数据与说明）绑定待处理输入身份，而非脆弱的临时文件路径。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '重投携带媒体附件的待处理输入时，重新下载落盘的临时路径几乎每次都不同。OpenClaw 在 `session-pending-input-value.ts` 中通过媒体内容事实（而非仅靠临时路径）识别同一条输入，允许同内容换路径安全重投，同时对篡改字节、改顺序、改说明或已终止回合严格拒绝，且对旧路径散列回执保持精确匹配。',
  keyFindings: [
    '`src/config/sessions/session-pending-input-value.ts`（`9379bab1` L20-65）中的 `parseSessionPendingInputMessage` 与 `projectSessionPendingInputCustody` 核验 `__openclaw.media` 与 `redeliveredMedia` 的长度和媒体事实，不把临时文件路径当成唯一身份键。',
    '`session-accessor.pending-input-redelivery.test.ts` 给出四组硬反例：① 改动字节、顺序、元数据、引用或说明立即拒绝且不篡改原回执；② 已停止的媒体源回合绝不重开；③ 旧版基于路径散列的回执只允许精确路径匹配（不降级放宽）；④ 即使路径相同但字节已被替换也拒绝。',
    '新旧回执格式边界分明：旧路径散列回执不可与新版内容事实回执混为一谈。',
  ],
  sourceFiles: [
    {
      id: 'openclaw-pending-media-identity',
      path: 'src/config/sessions/session-pending-input-value.ts',
      symbol: 'parseSessionPendingInputMessage',
      lines: [20, 65],
      role: '解析待处理输入中的媒体事实与重投位置映射，在长度或媒体事实不匹配时拒绝重投。',
    },
    {
      id: 'test-openclaw-media-redelivery',
      path: 'src/config/sessions/session-accessor.pending-input-redelivery.test.ts',
      symbol: 'rejects changed bytes, order, metadata, quote or caption without modifying the receipt',
      lines: [203, 270],
      role: '对照字节/顺序/元数据/说明变更拒绝、已停止回合不重开、旧路径散列精确匹配与同路径换字节拒绝。',
    },
  ],
  sections: [
    {
      heading: '换临时路径可重投，但改字节、顺序、说明或已终止回合一律拒收',
      body: [
        '渠道附件在重投时常被重新下载到新的临时目录。如果待处理输入的幂等回执把临时文件路径写死进哈希，每次重投都会被当成“新消息”或校验失败；反之如果只校验文件名不校验字节，又会让同路径被替换内容的附件蒙混过关。',
        'OpenClaw 在 `session-pending-input-value.ts` 中改以内容事实（字节、顺序、元数据、引用与说明）作为媒体身份投影，允许同一内容换临时路径安全重投；同时在 `session-accessor.pending-input-redelivery.test.ts` 中锁死四条反例：改任何字节/顺序/说明、已停止源回合、同路径换字节均拒收，且旧版路径散列回执保持严格精确匹配（`9379bab1` 静态核验）。',
      ],
      evidence: ['openclaw-pending-media-identity', 'test-openclaw-media-redelivery'],
    },
  ],
  verification: {
    input: '固定提交 `9379bab1` 的 `session-pending-input-value.ts` 与重投测试：同内容换临时路径重投，对照改字节/顺序/元数据/说明、已停止回合、旧路径散列与同路径换字节。',
    assertion: '同内容换路径允许重投；任一反例均拒绝且不修改原回执；旧路径散列回执仅精确匹配。',
    result: '本轮未在本地安装 OpenClaw 依赖运行 Vitest；结论基于固定提交 `9379bab1` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地测试，且旧版路径散列回执无法享受跨临时路径重投。',
    command: '在 openclaw 仓库根目录安装依赖后运行：pnpm vitest run src/config/sessions/session-accessor.pending-input-redelivery.test.ts',
  },
  invariants: [
    '媒体附件重投身份必须绑定内容字节、顺序、元数据与说明，而非易变的临时下载路径。',
    '已停止的源回合不得因重投重新打开；旧路径散列回执必须保持精确匹配语义。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: '9379bab',
      url: 'https://github.com/openclaw/openclaw/commit/9379bab17d662c8c3f42edf8ac34b0d115250d4f',
      change: '【T-164 首次建立】拆解 OpenClaw 媒体附件跨临时路径重投的内容身份校验与旧路径散列边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '对携带本地临时文件附件的幂等回执使用内容摘要与顺序元数据，不要把临时路径直接算进身份键。',
    '为“同路径换字节”和“已终止回合迟到重投”编写负控测试。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'memory-and-long-running'],
  relatedArticleIds: ['anthropic-harness-long-running-apps'],
};

export default teardown;
