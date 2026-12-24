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
  subtitle: '比较同一文件换位置和同一位置换文件',
  difficulty: '进阶',
  readMinutes: 2,
  oneLiner: '重新下载附件会改变临时路径。识别重投时还要检查字节、顺序与说明，确认身份后才更新文件位置。',
  keyFindings: ['附件内容相同而路径变化可以重投，原路径下替换内容仍会失败。', '位置更新与输入身份判断是两件事。', '旧格式回执按原规则精确匹配，已停止的回合不能被重新打开。'],
  sourceFiles: [
    {
      id: 'openclaw-pending-media-identity',
      path: 'src/config/sessions/session-pending-input-value.ts',
      symbol: 'parseSessionPendingInputMessage',
      lines: [20, 51],
      role: '检查保存的消息结构并回填媒体位置',
    },
    {
      id: 'test-openclaw-media-redelivery',
      path: 'src/config/sessions/session-accessor.pending-input-redelivery.test.ts',
      symbol: 'rejects changed bytes',
      lines: [162, 271],
      role: '重启后换路径成功与内容变化、旧回执对照',
    },
  ],
  sections: [
    {
      heading: '本地路径变了，哪些内容必须保持不变？',
      body: [
        '同一张图片重新下载会得到新路径。上游先保存输入并重开 SQLite，再使用新的可访问位置重投。另一组用例保持路径不变却替换文件字节，结果应被拒绝。',
        '`parseSessionPendingInputMessage` 检查保存的是用户消息、附件数量匹配、原条目具有路径，然后按下标替换位置，并更新或移除 URL。这个函数处理的是位置回填，不能据此声称它亲自计算了内容摘要。',
        '内容与顺序约束应回到重投测试核对。改变字节、顺序、引用或说明都不应改写既有回执；已停止的回合也不能靠重投重新打开。',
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
    {
      date: '2026.12.24',
      ref: '审校 9379bab1',
      url: 'https://github.com/openclaw/openclaw/commit/9379bab17d662c8c3f42edf8ac34b0d115250d4f',
      change: '更正实现归因，解析函数更新已核对的位置，内容一致性由重投用例验证。',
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
