import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'openclaw-compacted-retry-tool-body-projection',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'compaction',
  commitSha: '3b805e574efdebc6779f895ae452be3e1cd4b71c',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: 'OpenClaw 把工具长日志缩短后，原文还在哪里？',
  subtitle: '分开检查历史切点、重试请求、工具回执和磁盘副本',
  domain: '上下文工程',
  mechanisms: ['历史裁剪', '调用配对', '预算分配'],
  scenarios: ['上下文超长', '历史重复或丢失'],
  difficulty: '专家',
  readMinutes: 6,
  oneLiner: '先发一条报告，再读两次日志。下一次模型请求装不下全部历史。此时最怕两件事，一是把“已经发过报告”一起删掉，二是以为界面上看不见的日志就没有留下副本。',
  keyFindings: [
    '保留哪段历史要看整组工具调用是否闭合。即使交换完整，也得看预算能否容纳。',
    '缩短重试请求时，只有能唯一对应、允许重放的旧结果才有机会省去正文。原始消息和目标请求可以同时保留不同内容。',
    '隐私会话限制结果处理器新建全文副本。工具自己写过文件时，已有路径仍可能显示。',
    "未读图片来源于工具和用户两侧。存储压力可让步给原图，真实模型预算仍须单独判断。",
  ],
  sourceFiles: [
    {
      id: 'project',
      path: 'src/agents/embedded-agent-runner/run/attempt-history-prepare.ts',
      symbol: 'shrinkCompactedTurn',
      lines: [76, 164],
      role: '按实际预算判断并替换唯一可重放旧结果正文'
    },
    {
      id: 'read',
      path: 'src/agents/embedded-agent-runner/run/attempt-history-prepare.test.ts',
      symbol: 'prepareEmbeddedAttemptHistory',
      lines: [1225, 1307],
      role: '检查 send、可重读正文、最新结果与源历史'
    },
    {
      id: 'pair',
      commitSha: 'ec19ddd1052f68ce139d7237fdd4e5b2622632a5',
      path: 'packages/agent-core/src/harness/compaction/compaction-cut-point.ts',
      symbol: 'createToolPairCutResolver',
      lines: [186, 244],
      role: '按调用发生顺序归并重叠组并识别完整工具交换'
    },
    {
      id: 'cut',
      commitSha: 'ec19ddd1052f68ce139d7237fdd4e5b2622632a5',
      path: 'packages/agent-core/src/harness/compaction/compaction-cut-point.ts',
      symbol: 'findCutPointFromFacts',
      lines: [290, 401],
      role: '根据预算、背景结果位置与请求边界选择切点'
    },
    {
      id: 'fit',
      commitSha: 'ec19ddd1052f68ce139d7237fdd4e5b2622632a5',
      path: 'packages/agent-core/src/harness/compaction/compaction-cut-point.test.ts',
      symbol: 'findCutPoint',
      lines: [151, 192],
      role: '用 500 与 100 预算、缺结果和不相干回执验证'
    },
    {
      id: 'overlap',
      commitSha: 'ec19ddd1052f68ce139d7237fdd4e5b2622632a5',
      path: 'packages/agent-core/src/harness/compaction/compaction-cut-point.test.ts',
      symbol: 'findCutPoint',
      lines: [231, 259],
      role: '重叠组完整与缺少结果取不同切点'
    },
    {
      id: 'continuation',
      commitSha: '83bd2cea036201da23c629c01ba58769aeda02ba',
      path: 'src/agents/embedded-agent-runner/run/run-attempt-dispatch.ts',
      symbol: 'preserveActiveTurn',
      lines: [98, 118],
      role: '回合级保留状态留在活动 prompt 上供后续尝试读取'
    },
    {
      id: 'forward',
      commitSha: '83bd2cea036201da23c629c01ba58769aeda02ba',
      path: 'src/agents/embedded-agent-runner/run/run-attempt-dispatch.ts',
      symbol: 'preserveActiveTurn',
      lines: [449, 458],
      role: '分发请求携带保留活动回合的指示'
    },
    {
      id: 'retry-twice',
      commitSha: '83bd2cea036201da23c629c01ba58769aeda02ba',
      path: 'src/agents/embedded-agent-runner/run.retry-lifecycle.test-support.ts',
      symbol: 'preserveActiveTurn',
      lines: [53, 78],
      role: '限流和 deferred conflict 两次重试都保留同轮状态'
    },
    {
      id: 'policy',
      path: 'src/agents/session-tool-result-guard-wrapper.ts',
      symbol: 'isIncognitoSessionKey',
      lines: [386, 415],
      role: '按会话和已有 spill 元数据决定能否新建全文副本',
      commitSha: 'db3d6ac09b3d751bf651bab142b4a1fff58ace75'
    },
    {
      id: 'bound-spill',
      path: 'src/agents/embedded-agent-runner/tool-result-bound.ts',
      symbol: 'producerSpill',
      lines: [205, 241],
      role: '先裁剪，再复用已有路径或视保存开关调用写入，页脚装不下时只给短结果',
      commitSha: 'db3d6ac09b3d751bf651bab142b4a1fff58ace75'
    },
    {
      id: 'cases',
      path: 'src/agents/tool-error-text.test.ts',
      symbol: 'deliver',
      lines: [266, 284],
      role: '同一长结果在普通与隐私模式的截断、全文路径和保存次数对照',
      commitSha: 'db3d6ac09b3d751bf651bab142b4a1fff58ace75'
    },
    {
      id: 'existing-spill-test',
      path: 'src/agents/tool-error-text.test.ts',
      symbol: 'keeps the link to a file the tool already saved in Incognito',
      lines: [286, 295],
      role: '预填成功结果路径，检查隐私会话仍能显示该路径，保存回调零调用',
      commitSha: 'db3d6ac09b3d751bf651bab142b4a1fff58ace75'
    },
    {
      "id": "unseen-image-suffix",
      "commitSha": "8707654d4723c91f68ff9e5550e825d3393c36cf",
      "path": "packages/agent-core/src/harness/compaction/compaction-cut-point.ts",
      "symbol": "findUnseenImageStart",
      "lines": [
        271,
        289
      ],
      "role": "以最近模型可见边界识别未读图片并找齐同一批工具调用"
    },
    {
      "id": "unseen-image-cut",
      "commitSha": "8707654d4723c91f68ff9e5550e825d3393c36cf",
      "path": "packages/agent-core/src/harness/compaction/compaction-cut-point.ts",
      "symbol": "unseenStart",
      "lines": [
        397,
        464
      ],
      "role": "保存未读后缀仍需受真实 token 预算约束"
    },
    {
      "id": "unseen-image-budget",
      "commitSha": "8707654d4723c91f68ff9e5550e825d3393c36cf",
      "path": "packages/agent-core/src/harness/compaction/compaction-cut-point.test.ts",
      "symbol": "keeps an older call whose result arrived beside unseen images",
      "lines": [
        321,
        362
      ],
      "role": "存储上限、模型预算和迟到结果对照"
    },
    {
      "id": "unseen-image-run",
      "commitSha": "8707654d4723c91f68ff9e5550e825d3393c36cf",
      "path": "src/agents/embedded-agent-runner/run/request-boundary-compaction.test.ts",
      "symbol": "sends unseen images with a later message that has images of its own",
      "lines": [
        887,
        929
      ],
      "role": "下一次请求含工具和用户图片"
    },
  ],
  sections: [
    {
      heading: '先在原始记录上圈出一整组调用',
      body: [
        '假设查预订号时工具已经返回，模型在汇报前出错，用户要求继续。只从最后一句“继续”往前数消息，很容易错过刚查到的记录。提交 `ec19ddd` 的切点计算会把调用和结果配成组，区间交错时合并。少了某个结果、出现无关回执或只有合成占位，都不能据此认定整组完整。',
        '如果原切点拆开了交换，需要回到组头。若想把更早一整组也保留下来，还要检查后台结果位置和剩余预算。预订号测试把预算从 500 调到 100，保留起点从第 1 项变成第 3 项（从 0 编号），那次读取随之落到待摘要的一侧。另一个交错用例中，两份结果都在时起点为 1，少一份时起点为 4。'
      ],
      evidence: ['pair', 'cut', 'fit', 'overlap']
    },
    {
      heading: '再问模型这次究竟要收到什么',
      body: [
        '换到 `3b805e5` 的重试请求。工具先发出报告，接着读取一份很长的旧日志，最后再查最新记录。先按预留的回复空间估算，放不下时再结合实际窗口、回复上限和其他输入开销复算。若回复上限只有 256，测试里的另一份输入能放得下，较早的日志也会原样保留。',
        '确实超出预算时，程序从准备发送的消息查回原记录，要求调用标识不冲突、工具名相符、明确允许重放且没有报错、异步启动或挂起。最新结果直接跳过。把候选换成一条可以再读的提示后，还要确认这样真能节约空间。',
        '在发报告的例子里，`message_send` 的回执仍在，最近一次读取的结果仍在，旧读取只换掉正文。测试最后检查原消息，即使旧日志重复了五千次，原文仍完整。只看模型请求里的占位文字，无法回答原始记录是否还在。'
      ],
      evidence: ['project', 'read']
    },
    {
      heading: '连续重试只证明“还是这一轮”吗？',
      body: [
        '提交 `83bd2ce` 模拟了限流、延后解决的条目冲突、成功三次尝试。它们收到的 `preserveActiveTurn` 依次是 `undefined`、`true`、`true`。这条断言只能说明后两次分发继续要求保留当前回合。要证明报告回执真的留在消息列表里，仍需像上一节那样直接核对组装结果。'
      ],
      evidence: ['continuation', 'forward', 'retry-twice']
    },
    {
      heading: '最后数一数结果处理器实际写了几次文件',
      body: [
        '再看 `db3d6ac` 的工具结果交付。处理器先照常计算短结果，再决定是否需要另存长文本。测试分别给出带 `status=ok` 的长文本和模拟抛错的长文本。普通会话的假保存回调各调用一次，并给出 `/saved/full.log`。切到隐私会话且结果没有已有保存路径时，guard 将 spill 设为 false。两种结果依然缩短，保存回调均未调用，正文也没有全文文件页脚。',
        '另一组测试预填成功结果的 `details.spill.path=/exec/output.log`。该路径已经随工具结果交付，隐私模式的裁剪可以复用它来生成全文页脚，保存回调仍然零次。夹具只提供路径元数据并检查显示，没有在测试中创建或读取这个文件。隐私设置在这里限制的是结果处理器新增副本，工具自己的写文件行为与出站正文仍需分别观察。'
      ],
      evidence: ['policy', 'bound-spill', 'cases', 'existing-spill-test']
    },
    {
      "heading": "下一轮请求还没看过的工具图片要跟着返回批次",
      "body": [
        "工具读取的原始页图回来后，用户又补了照片，模型还未读取这段后缀。压缩规划在最近一次模型可见边界之后追踪未读图片，将切点回推到工具调用与结果成组的位置。存储大小触发的回收允许为这段后缀留空间；明确的上下文 token 上限依旧参加切点判断。",
        "回归对照同样的存储上限下纯文本切点为 3，未读页图仍保留从位置 1 开始的批次；小 token 预算切点仍可落在 3。请求边界另构造工具原始页图与用户新照片，检查两组图都进入准备好的模型消息，也没有声称已完成一次压缩。"
      ],
      "evidence": [
        "unseen-image-suffix",
        "unseen-image-cut",
        "unseen-image-budget",
        "unseen-image-run"
      ]
    },
  ],
  verification: {
    input: "基准构造完整或少一份回执的交错调用、一次发送后两次读取、连续两次重试，以及普通和隐私会话的超长工具结果。续版在工具结果旁放未见页图，再加一条带图用户消息，收紧存储和模型预算。",
    assertion: "紧靠切点的调用组按完整回执判断，旧读取正文只在模型请求投影替换，连续两次重试都保留本轮。缺少预存路径的长结果在普通和隐私会话中保存次数分别是 1 和 0，已有外存路径可继续显示且不新增保存。续版保留存储中的未见图调用组，较紧 token 预算改变切点，后续带图请求仍包含两组图。",
    result: "静态比对各固定版的切点、请求投影、重试参数、工具结果保存次数和图片请求断言。",
    limit: "各用例分别验证对应入口。未执行上游套件，未验证真实模型的图片限制、磁盘擦除、日志保留或外部发送次数。",
  },
  invariants: [
    '相同 ID 的多个候选不能依据一份元数据随意替换工具正文。',
    '保留工具组要同时检查完整性、当前位置和请求预算。'
  ],
  engineeringChecklist: [
    '在同一回合放入发送回执、可读日志和最新结果，比较原 transcript 与重试请求。',
    '缩小回复上限使旧结果可完整放下，检查省略条件随请求有效容量变化。',
    '将两个工具调用交错并撤掉一个结果，复算保留切点是否仍能向前移动。',
    '给同一份超长输出切换会话模式，分别数新增写入和显示的旧路径。'
  ],
  evolutionLog: [
    {
      "date": "2026.12.31",
      "ref": "8707654d",
      "url": "https://github.com/openclaw/openclaw/commit/8707654d4723c91f68ff9e5550e825d3393c36cf",
      "change": "避免存储压力裁掉模型尚未读取的工具图和用户图片，保留独立的模型预算约束。"
    }
  ],
};

export default article;
