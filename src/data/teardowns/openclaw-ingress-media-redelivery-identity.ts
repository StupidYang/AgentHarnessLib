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
  domain: '会话与持久化',
  mechanisms: ['幂等与去重', '身份绑定', '断点恢复'],
  scenarios: ['消息投递失败', '历史重复或丢失'],
  difficulty: '专家',
  readMinutes: 2,
  oneLiner: '重新下载附件会改变临时路径。识别重投时还要检查字节、顺序与说明，确认身份后才更新文件位置。',
  keyFindings: [
    '附件内容相同而路径变化可以重投，原路径下替换内容仍会失败。', '位置更新与输入身份判断是两件事。', '旧格式回执按原规则精确匹配，已停止的回合不能被重新打开。',
    "重启后的已接收输入允许更新附件落点，模型执行和会话记录保留原先获接收的字句。",
  ],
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
    {
      "id": "restart-approval",
      "commitSha": "d1dc84e01a290b0738d9fb308406b1325a0f6b7d",
      "path": "src/config/sessions/session-accessor.pending-inputs.ts",
      "symbol": "redeliveredMedia",
      "lines": [
        543,
        599
      ],
      "role": "待交付输入重投时核对已登记的来源"
    },
    {
      "id": "restart-fresh-media",
      "commitSha": "d1dc84e01a290b0738d9fb308406b1325a0f6b7d",
      "path": "src/config/sessions/session-accessor.pending-inputs.ts",
      "symbol": "readRedeliveredPendingInputMedia",
      "lines": [
        134,
        149
      ],
      "role": "重启后读取新地址的验证入口"
    },
    {
      "id": "restart-media-view",
      "commitSha": "d1dc84e01a290b0738d9fb308406b1325a0f6b7d",
      "path": "src/config/sessions/session-accessor.pending-input-redelivery.test.ts",
      "symbol": "readChatPendingInputs",
      "lines": [
        448,
        468
      ],
      "role": "待交付视图地址更新和本地路径隔离"
    },
    {
      "id": "restart-voice-test",
      "commitSha": "d1dc84e01a290b0738d9fb308406b1325a0f6b7d",
      "path": "src/config/sessions/session-accessor.pending-input-redelivery.test.ts",
      "symbol": "sends and saves the accepted voice wording",
      "lines": [
        579,
        642
      ],
      "role": "同一音频两次转写仍只送出已获接收版本"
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
    {
      "heading": "重启交接时重新接收媒体位置，保留已接收的语音字句",
      "body": [
        "一次语音请求已获接收，但第一次准备交付时遇到重启。客户端带同一输入标识重发，音频附件落在新路径，重复转写也可能改变字句。重投入口核对来源与内容身份后，用重发的媒体引用补齐可读取位置。决定交给模型的字句仍取原已接收输入。",
        "完整用例先获接收 Check the booking，再用同一音频重投转写 Cancel the booking。两次准备均有获接收记录，最终只执行一次模型调用且使用 Check the booking。用户可见会话里也只有一条原字句，媒体附件使用新路径。待交付工具视图另外验证新可访问 URL 和不暴露本地路径。"
      ],
      "evidence": [
        "restart-approval",
        "restart-fresh-media",
        "restart-media-view",
        "restart-voice-test"
      ]
    },
  ],
  verification: {
    input: "基准用同内容换临时路径重投，再改变字节、顺序、元数据或说明，对照已停止回合、旧路径散列和同路径换字节。续版在已接收的语音请求重启后改用新落点和转写。",
    assertion: "同内容换路径可重投，字节或附带数据不符时保留原回执，旧路径散列只接受精确匹配。续版即使两次准备附件也只调用一次模型入口，使用首次接收的文字和重投后可访问的新文件位置。",
    result: "基准 9379bab1 已静态核对，并曾用 npm run check:sources 验证当时引用。续版静态核对入站审批、待交付媒体和重启断言。",
    limit: "未执行上游 Vitest 或联调真实转写服务。旧路径散列不能跨临时路径重投。",
    command: "# 9379bab1 · 在上游仓库根目录运行\npnpm vitest run src/config/sessions/session-accessor.pending-input-redelivery.test.ts",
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
    {
      "date": "2026.12.31",
      "ref": "d1dc84e0",
      "url": "https://github.com/openclaw/openclaw/commit/d1dc84e01a290b0738d9fb308406b1325a0f6b7d",
      "change": "增加重启交接后重投媒体新位置和已接收语音字句的边界。"
    },
  ],
  engineeringChecklist: [
    '对携带本地临时文件附件的幂等回执使用内容摘要与顺序元数据，不要把临时路径直接算进身份键。',
    '为“同路径换字节”和“已终止回合迟到重投”编写负控测试。',
    "重启重投用例应让模型可见转写真的变化，并检查最终执行次数和会话字句。",
  ],
  relatedLessonIds: ['agent-loop-protocol', 'memory-and-long-running'],
  relatedArticleIds: ['anthropic-harness-long-running-apps'],
};

export default teardown;
