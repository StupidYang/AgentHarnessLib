import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-compaction-receipts',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'compaction',
  commitSha: 'ccb3f73b6a1b66f6cbccbd9b8c24188bfdf09a34',
  analyzedDate: '2026.12',
  sortOrder: 20261215,
  title: 'OpenClaw 压缩完会话，哪些文件路径还在？摘要的费用记几次？',
  subtitle: '用两组独立测试检查文件清单和用量收据，并单独说明空闲预热的限制。',
  domain: '上下文工程',
  mechanisms: ['摘要压缩', '预算分配', '用量统计'],
  scenarios: ['上下文超长', '控制调用成本'],
  difficulty: '进阶',
  readMinutes: 7,
  oneLiner: '连续两次压缩，模型都没写出改过的文件名。你还能找回第一轮的修改吗？再把这段会话分叉，原先生成摘要花掉的 Token 要不要重算？两个问题都要沿记录往回查，但依据不同。',
  keyFindings: [
    '摘要里没出现路径时，先查结构化的 `details`。清单进入文本还要满足单独的预算限制。',
    '前台压缩按收到的模型用量写记录。重写与分叉测试检查已有收据能否只计一次。',
    '空闲预热有单独的执行路径。没有这类收据，不能据此断定没有发生模型调用。',
    '恢复压缩把公开请求边界与内部账目归属分开，旧 session entry ID 不能成为新 transcript 的锚点。',
    "首保留段可以完整存在于有界读取结果，fork 插件状态与冷摘要请求另有各自保留规则。",
  ],
  sourceFiles: [
    {
      id: 'budget',
      path: 'src/agents/sessions/compaction/checkpoint.ts',
      symbol: 'includeFiles',
      lines: [590, 631],
      role: '文件段最多占可用内容预算的四分之一，结构化文件列表仍会写入结果。',
      commitSha: '0c619f5b98d666460b4fba3b65d74b580f883eef',
    },
    {
      id: 'fixture',
      path: 'src/agents/sessions/compaction/checkpoint.test.ts',
      symbol: 'mergeSummaryFileOperations',
      lines: [71, 111],
      role: '两次模型回复都省略路径，验证跨轮文件操作的合并与重建。',
      commitSha: '0c619f5b98d666460b4fba3b65d74b580f883eef',
    },
    {
      id: 'long',
      path: 'src/agents/sessions/compaction/checkpoint.test.ts',
      symbol: 'modifiedFiles',
      lines: [114, 129],
      role: '清单占用过多时，正文省略文件段，结构化信息还在。',
      commitSha: '0c619f5b98d666460b4fba3b65d74b580f883eef',
    },
    {
      id: 'billed',
      path: 'src/agents/sessions/agent-session-compaction.ts',
      symbol: 'recordUsage',
      lines: [529, 542],
      role: '收集前台摘要回合返回的用量。',
    },
    {
      id: 'receipt',
      path: 'src/agents/sessions/agent-session-compaction.ts',
      symbol: 'runCompactionWork',
      lines: [351, 364],
      role: '在结束处理时尝试写入各次用量，写入失败有单独的告警。',
    },
    {
      id: 'fork',
      path: 'src/gateway/server-methods/usage.compaction-summary.integration.test.ts',
      symbol: 'forkSessionFromParentTranscript',
      lines: [117, 174],
      role: '用两次重写、一次分叉和子会话的新用量核验汇总。',
    },
    {
      id: 'recount',
      path: 'src/gateway/server-methods/usage.compaction-summary.integration.test.ts',
      symbol: 'prepareSessionCostUsageRefreshLock',
      lines: [76, 100],
      role: '在刷新锁内强制重新计数并断言总量。',
    },
    {
      id: 'warm',
      path: 'src/agents/prompt-cache-keep-warm.ts',
      symbol: 'runSessionFork',
      lines: [777, 816],
      role: '空闲预热从分叉结果读取用量，当前路径不向源会话补写同类收据。',
      commitSha: '849741c1f69d006706136f07ce8b1ffe1ca3f6dd',
    },
    {
      id: 'openclaw-context-handoff',
      commitSha: '8fc2c3c7eddc779e14f15180eb877682af9f994f',
      path: 'src/agents/harness/context-handoff.ts',
      symbol: 'withContextHandoff',
      lines: [19, 50],
      role: '演进（8fc2c3c7）：定义上下文交接配额与 `__openclaw.contextHandoff` 标记，仅在真正冷缓存大上下文交接时改写历史视图。',
    },
    {
      id: 'test-openclaw-warm-skip-classify',
      commitSha: '8fc2c3c7eddc779e14f15180eb877682af9f994f',
      path: 'src/agents/harness/context-handoff.test.ts',
      symbol: 'keeps the full history on a warm return',
      lines: [525, 595],
      role: '演进（8fc2c3c7）：对照缓存仍热及小提示词场景（保留完整历史、不重新分类旧答复）与真正的冷缓存大上下文交接。',
    },
    {
      id: 'openclaw-midnight-prompt-build',
      commitSha: '9fb18ef5264ca3398043695670d3d530ea92712e',
      path: 'src/agents/embedded-agent-runner/run/attempt-prompt-build.ts',
      symbol: 'prepareEmbeddedAttemptPromptAssembly',
      lines: [70, 95],
      role: '演进（9fb18ef5）：跨过本地午夜继续既有压缩检查点时，装配阶段保留检查点原提示前缀日期，换载后新回合再切到新日期。',
    },
    {
      id: 'test-openclaw-midnight-prefix',
      commitSha: '9fb18ef5264ca3398043695670d3d530ea92712e',
      path: 'src/agents/embedded-agent-runner.idle-compaction-prefix.integration.test.ts',
      symbol: 'beforeMidnight',
      lines: [45, 98],
      role: '演进（9fb18ef5）：冻结跨午夜两天时钟，对照继续既有压缩检查点与换载后新回合的请求前缀稳定性与日期字段。',
    },
    {
      id: 'request-address',
      commitSha: 'a96e08c8caa1dc5e7e65a8ddf6003111881a33c5',
      path: 'src/agents/embedded-agent-runner/run/compaction-runtime.ts',
      symbol: 'publicRequestFromEntryId',
      lines: [161, 233],
      role: '公开 entry ID 只在原收据完全匹配当前 transcript 地址时存在',
    },
    {
      id: 'accounting-owner',
      commitSha: 'a96e08c8caa1dc5e7e65a8ddf6003111881a33c5',
      path: 'src/agents/embedded-agent-runner/run/compaction-runtime.ts',
      symbol: 'attachCompactionAccountingRecorder',
      lines: [275, 303],
      role: '保留原 entry ID 供内部 accounting recorder 归集',
    },
    {
      id: 'request-cases',
      commitSha: 'a96e08c8caa1dc5e7e65a8ddf6003111881a33c5',
      path: 'src/agents/embedded-agent-runner/run.overflow-compaction.test.ts',
      symbol: 'readCompactionAccountingRecorder',
      lines: [202, 261],
      role: '相同 transcript 内外的 runtimeContext 暴露边界独立断言',
    },
    {
      id: 'recovery-usage',
      commitSha: 'a96e08c8caa1dc5e7e65a8ddf6003111881a33c5',
      path: 'src/agents/embedded-agent-runner/run.overflow-compaction.test.ts',
      symbol: 'usageAccumulator',
      lines: [374, 446],
      role: '内部 recorder 累加报告的用量，失败或取消仍可核到已提交的压缩记录',
    },
    {
      "id": "restore-window",
      "commitSha": "9f8251169f501d566cf7852b359cc464f28515fb",
      "path": "src/config/sessions/session-accessor.sqlite-active-context-read.ts",
      "symbol": "selected.active_position",
      "lines": [
        623,
        675
      ],
      "role": "按活跃位置找锚点并解析逻辑父链。"
    },
    {
      "id": "restore-range",
      "commitSha": "9f8251169f501d566cf7852b359cc464f28515fb",
      "path": "src/config/sessions/session-actor-bounded-history.ts",
      "symbol": "firstKeptRanges.set",
      "lines": [
        134,
        198
      ],
      "role": "判定被省去的行是否确实落入首保留范围。"
    },
    {
      "id": "restore-test",
      "commitSha": "9f8251169f501d566cf7852b359cc464f28515fb",
      "path": "src/agents/embedded-agent-runner/run/request-boundary-compaction.test.ts",
      "symbol": "does not summarize again when the kept history starts",
      "lines": [
        727,
        775
      ],
      "role": "旧系统提示居首时请求数为零，紧窗报告丢历史。"
    },
    {
      "id": "order-test",
      "commitSha": "9f8251169f501d566cf7852b359cc464f28515fb",
      "path": "src/config/sessions/session-accessor.sqlite-bounded-context.test.ts",
      "symbol": "reports lost kept history by chat order",
      "lines": [
        708,
        790
      ],
      "role": "紧窗、乱序写入和摘要自身检查点。"
    },
    {
      "id": "fork-custom-source",
      "commitSha": "97d7fb34d2094996bf0f79c61dfc5af6b311537d",
      "path": "src/config/sessions/session-accessor.sqlite-active-context-read.ts",
      "symbol": "MAX_OLDER_CUSTOM_ENTRIES",
      "lines": [
        615,
        665
      ],
      "role": "完整 thread fork、短 helper 和旧条目预算。"
    },
    {
      "id": "fork-test",
      "commitSha": "97d7fb34d2094996bf0f79c61dfc5af6b311537d",
      "path": "src/config/sessions/session-accessor.parent-fork-context.test.ts",
      "symbol": "carries every custom entry a plugin saved",
      "lines": [
        568,
        627
      ],
      "role": "三个 fork 读回槽与旧项超限对照。"
    },
    {
      "id": "cold",
      "commitSha": "b24d69aa1b08cbd102454fc9250a7b63b569d3ba",
      "path": "src/agents/sessions/compaction/checkpoint.ts",
      "symbol": "fitColdHistory",
      "lines": [
        909,
        957
      ],
      "role": "给冷摘要组装能放下的历史。"
    },
    {
      "id": "cold-test",
      "commitSha": "b24d69aa1b08cbd102454fc9250a7b63b569d3ba",
      "path": "src/agents/sessions/compaction/checkpoint.test.ts",
      "symbol": "drops the oldest messages",
      "lines": [
        781,
        827
      ],
      "role": "4K 窗口留 1K 回复后仍带最近问句。"
    },
    {
      "id": "decision",
      "commitSha": "b24d69aa1b08cbd102454fc9250a7b63b569d3ba",
      "path": "src/agents/sessions/compaction/checkpoint.test.ts",
      "symbol": "keeps the normal request history",
      "lines": [
        1175,
        1205
      ],
      "role": "扩大回复会改变旧用户决定时退回正常回复上限。"
    },
  ],
  diagramTitle: '两轮摘要都省略了路径',
  diagramCaption: '文件清单示例取自 0c619f5b 的检查点测试。用量示例另见 ccb3f73b 的集成测试。',
  diagramSvg: `<svg viewBox="0 0 820 214" width="820" height="214" role="img" aria-label="两轮摘要都省略了路径">
  <rect x="1" y="1" width="818" height="212" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />
  <rect x="16" y="17" width="246" height="132" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="139" y="46" font-size="14" font-weight="700" text-anchor="middle" fill="var(--accent)">第一轮</text>
  <text x="139" y="78" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">读 docs/reference.md</text>
  <text x="139" y="104" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">改 src/first.ts</text>
  <text x="139" y="130" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">模型只回复处理结果</text>
  <path d="M266 82h15m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2"/>
  <rect x="287" y="17" width="246" height="132" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="410" y="46" font-size="14" font-weight="700" text-anchor="middle" fill="var(--accent)">第二轮</text>
  <text x="410" y="78" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">带入上轮的文件记录</text>
  <text x="410" y="104" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">又写了 src/second.ts</text>
  <text x="410" y="130" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">重新计算文件段的长度</text>
  <path d="M537 82h15m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2"/>
  <rect x="558" y="17" width="246" height="132" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="681" y="46" font-size="14" font-weight="700" text-anchor="middle" fill="var(--accent)">检查输出</text>
  <text x="681" y="78" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">details 保存读写清单</text>
  <text x="681" y="104" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">预算允许才渲染清单</text>
  <text x="681" y="130" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">过长时省略文本段</text>
  <rect x="16" y="162" width="788" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="185" text-anchor="middle" font-size="13" font-weight="600" fill="var(--text)">设置预算时，文件段不能超过扣除固定开销后可用空间的四分之一。</text>
</svg>`,
  sections: [
    {
      heading: '先找文件，再看摘要有没有写下它',
      body: [
        '上游的一组测试让模型连续两次只回答已经完成修改。第一轮读了一份文档、编辑了 `src/first.ts`，第二轮又写了 `src/second.ts`。测试先把第一轮 details 中的文件操作并入下一轮输入。渲染器直接从准备好的文件操作生成清单，无需模型背出文件名。',
        '第二轮摘要应只出现一次文件段。下一轮给模型的指令也不应把旧段落原封不动地再送一遍，否则每压一次都可能多一份副本。',
      ],
      evidence: ['fixture'],
    },
    {
      heading: '路径明明能放进去，为什么正文还是省略了',
      body: [
        '有预算时，先扣掉渲染固定开销。只有文件段的估算大小不超过剩余空间的四分之一，`includeFiles` 才为真。假设剩余 400 个 Token，文件段估计为 100 就能放，101 就省略。未设该预算时，这个比例限制不生效。',
        '另一个用例构造了很长的路径。它同时检查路径仍在 `details.modifiedFiles`、摘要里没有文件标题、整体用量未超过该用例的预算。只查摘要文本会把主动省略误报成数据丢失。',
      ],
      evidence: ['budget', 'long'],
    },
    {
      heading: '用 1,100 和 1,107 区分新消耗与旧记录',
      body: [
        '在另一版实现中，前台压缩把回调报告的用量收集起来，结束时在 finally 内逐条尝试写入。即使最终没采用某次摘要，已经报告的消耗也有机会入账。写入可能失败，代码会记录告警。',
        '集成测试先写 100 个普通消息 Token，再加一笔 1,000 个 Token 的压缩记录。两次重写以及强制重算后，预期总量仍是 1,100。随后分出的子会话新增 7 个 Token，合计应到 1,107。原来的消耗留在原计费日。',
      ],
      evidence: ['billed', 'receipt', 'recount', 'fork'],
    },
    {
      heading: '空闲预热为什么另算',
      body: [
        '上游在 `849741c1` 撤回了从预热分支向源记录补写收据的做法。理由是这次写入自己会触发会话变更，恢复旧预热状态时又可能覆盖更新的前台唤醒。读取模型用量用于判断缓存是否仍有效，和把这笔消耗并入会话总账是两件事。',
      ],
      evidence: ['warm'],
    },
    {
      heading: '2026.12 演进（8fc2c3c7）：小提示词或缓存还热，为什么不必重新分类历史答复？',
      body: [
        '在 `src/agents/harness/context-handoff.ts` 中，OpenClaw 限制了历史答复分类的触发边界：当同模型普通续问的缓存仍然温热，或上一轮提示词体积本身较小时，直接保留完整历史视图，避免无谓地遍历重分类过往回答（`context-handoff.test.ts` L525-595 用读取计数断言在热返回和小提示词下保持完整历史）；只有真正发生冷缓存大上下文交接时才按配额构建交接视图（静态核验，未测实际 token、延迟或成本）。',
      ],
      evidence: ['openclaw-context-handoff', 'test-openclaw-warm-skip-classify'],
    },
    {
      heading: '2026.12 演进（9fb18ef5）：跨过本地午夜，昨天的压缩检查点还能保持原提示前缀吗？',
      body: [
        '如果系统提示词里直接拼了“今天的本地日期”，跨过午夜 00:00 后哪怕会话刚做过空闲压缩，整个前缀也会因日期变化而失效。提交 `9fb18ef5` 在 `attempt-prompt-build.ts` 中区分“继续既有压缩检查点”与“换载后开启新回合”：`embedded-agent-runner.idle-compaction-prefix.integration.test.ts` 冻结跨午夜两天时钟（`beforeMidnight = 2026-12-16T23:50:00Z`），验证继续既有检查点时保持原前缀日期稳定、换载新回合后才更新为次日日期（静态核验，不用前缀稳定外推上游实际计费）。',
      ],
      evidence: ['openclaw-midnight-prompt-build', 'test-openclaw-midnight-prefix'],
    },
    {
      heading: '会话轮换后，内部归集和插件可见边界各看什么',
      body: [
        '恢复压缩拿到原用户请求的 admission receipt。它先检查 agent、session key 和 store 路径来得到可能的内部 entry ID，再额外要求与当前 transcript 地址的 session ID 一致，才把这个 entry ID 暴露给插件的普通 runtime context。一个入口节点只有在对应的 transcript 内才能作前缀或保留边界。',
        '夹具中原请求与压缩目标完全相同，插件 runtime context 和内部账目 recorder 都看到 `original-user-entry`，而公开对象没有完整准入回执或 store 路径。换成旧 session ID，公开的 entry ID 消失。源码里的内部 recorder 仍使用仅通过第一层匹配的值，因此会话轮换可保留归属线索；旧 entry ID 不能作这次压缩的截断锚点。更换 store 地址时，第一层匹配也失效。',
        '同一提交的独立用例让 recorder 报告输入 100、输出 50，再在已记录压缩后抛错、取消或返回失败。运行计数仍可读到总量 150。这组测试查的是已报告用量归集。它没有用旧 session ID 对照，也没有断言把这 150 个 Token 写到了另一份持久账本。',
      ],
      evidence: ['request-address', 'accounting-owner', 'request-cases', 'recovery-usage'],
    },
    {
      "heading": "旧系统提示排在保留段开头，仍可继续用已有摘要",
      "body": [
        "保存一个旧摘要，让首保留项指向之前的系统提示，再写新对话。重开时依据活跃分支确认省去的行是否踩到真实保留段。夹具限 10 条时保留范围完好，prepareRequest 返回 undefined，模型请求数零；减到 4 条则应报告 historyDropped=true、shouldCompact=true。",
        "乱序物理行的用例先把回复写在问题前，再读 1 到 8 条的不同窗口。判据随应保留的问答是否在视图里变化。另一条摘要自身检查点用摘要 ID 作 firstKeptEntryId，整体窗口 truncated 仍可为真，但摘要的保留段没有 truncated。两种标记各说明一个边界。"
      ],
      "evidence": [
        "restore-window",
        "restore-range",
        "restore-test",
        "order-test"
      ]
    },
    {
      "heading": "分叉插件状态不能根据模型历史去留一起裁",
      "body": [
        "例子把同一插件的两个进度 step 及一个配置值写在压缩前。在完整 fork、近期 fork 和短 helper 三次读取都找回三份值。短 helper 另查索引完整性，再尝试携带整个旧段。10,000 条全留，10,001 条、旧前缀未索引或预算样本超过 16 MiB，则旧段一起省掉，当前区间的状态与后续条目仍保留。测试还检查 helper 与完整 fork 构出的模型消息相等。"
      ],
      "evidence": [
        "fork-custom-source",
        "fork-test"
      ]
    },
    {
      "heading": "冷路径先让摘要看到窗内仍可使用的决定",
      "body": [
        "另一个版本没有可复用前缀，仍遍历原消息，为摘要指令和输出预留容量，留下符合预算的历史。把模型窗设为 4,000、预留回复 1,000，发送内容不会超过估计输入预算，仍含最后一个 Ask 11。另一夹具尝试把回复上限调到 24,000；若该请求会让历史中一条 KEY 决定丢失或变短，就恢复 16,000 的普通上限，实际发送历史与通常冷请求一致。"
      ],
      "evidence": [
        "cold",
        "cold-test",
        "decision"
      ]
    },
  ],
  verification: {
    input: "基准连续两次生成不提文件名的摘要，再加极长路径、重算与分叉用量，并模拟旧 session ID 和 recorder 报告后的失败。续版分别构造旧提示首保留、乱序写入、summary-only、超限 fork 与 4K 冷摘要。",
    assertion: "文件清单可从 details 重建，过长时仅省略摘要里的文件段。重写前后用量 1,100 不变，fork 后合计 1,107。插件只在 transcript 地址相同时看到原 entry ID；另一失败回归的本地计数仍是 150。续版完整保留段不重发摘要，短 helper 超限整体省去旧 custom entries，冷路径留 1K 回复时仍保留最后一问，扩大回复会丢关键决定时保持 16K 上限。",
    result: "静态比对各固定版本的实现与断言。1,100、1,107 和 150 来自各自合成回归，400 和 100 是说明比例的算例。",
    limit: "未执行 OpenClaw 集成套件，未验证供应商缓存或账单。旧 session 的内部 recorder 归属来自源码分支，地址失配测试只断言公开 entry ID 消失，150 不代表跨会话账单写入。",
  },
  invariants: ['结构化文件列表独立于摘要中是否展示文件段。', '重写和重算已有摘要收据时，应保持原用量与计费日。', '空闲预热和前台压缩须分别核查记录路径。'],
  crossRepoCompare: [
    {
      repo: 'deepseek-ai/deepseek-harness',
      approach: '保留原事件，在模型可见视图替换指定区段。',
      tradeoff: '这里单独考察文件元数据和摘要的用量归集，保存旧事件无法自动回答这两个问题。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.15',
      ref: 'PR #222714 / #214648 (0c619f5 / ccb3f73)',
      url: 'https://github.com/openclaw/openclaw/pull/222714',
      change:
        '【T-29 首次建立】拆解 OpenClaw 检查点合并文件操作线索与摘要预算保护（#222714），以及前台压缩用量收据在重试/重写/fork 下的防重计与空闲预热暂留外边界（#214648）。',
    },
    {
      date: '2026.12.15',
      ref: '文件段 · 0c619f5',
      url: 'https://github.com/openclaw/openclaw/commit/0c619f5b98d666460b4fba3b65d74b580f883eef',
      change: '文件清单及其测试固定到这个提交，补充四分之一预算限制。',
    },
    {
      date: '2026.12.15',
      ref: '前台收据 · ccb3f73',
      url: 'https://github.com/openclaw/openclaw/commit/ccb3f73b6a1b66f6cbccbd9b8c24188bfdf09a34',
      change: '按重写、重算和分叉的集成测试核对本地合计。',
    },
    {
      date: '2026.12.15',
      ref: '空闲预热 · 849741c',
      url: 'https://github.com/openclaw/openclaw/commit/849741c1f69d006706136f07ce8b1ffe1ca3f6dd',
      change: '保留上游撤回空闲收据的理由，区分预热路径与前台收费记录。',
    },
    {
      date: '2026.12.16',
      ref: '8fc2c3c7',
      url: 'https://github.com/openclaw/openclaw/commit/8fc2c3c7eddc779e14f15180eb877682af9f994f',
      change: '【T-29-E2 演进】`context-handoff.ts` 在热缓存返回或小提示词续问时保留完整历史且不重新分类历史答复，仅在冷缓存大上下文交接时介入（静态核验，未运行测试）。',
    },
    {
      date: '2026.12.18',
      ref: '9fb18ef5',
      url: 'https://github.com/openclaw/openclaw/commit/9fb18ef5264ca3398043695670d3d530ea92712e',
      change: '【T-29-E3 演进】`attempt-prompt-build.ts` 在跨本地午夜继续既有压缩检查点时保留原提示前缀日期，换载新回合后切新日期（静态核验，不推断上游计费）。',
    },
    { date: '2026.12.29', ref: 'a96e08c · T-703', url: 'https://github.com/openclaw/openclaw/commit/a96e08c8caa1dc5e7e65a8ddf6003111881a33c5', change: '补充恢复压缩对请求 transcript 入口与摘要账目归属的不同匹配条件。' },
    {
      "date": "2026.12.31",
      "ref": "9f825116",
      "url": "https://github.com/openclaw/openclaw/commit/9f8251169f501d566cf7852b359cc464f28515fb",
      "change": "补有界重新打开检查点的保留段判断。"
    },
    {
      "date": "2026.12.31",
      "ref": "97d7fb34",
      "url": "https://github.com/openclaw/openclaw/commit/97d7fb34d2094996bf0f79c61dfc5af6b311537d",
      "change": "补完整 thread fork 与短 helper 携带插件状态的差异。"
    },
    {
      "date": "2026.12.31",
      "ref": "b24d69aa",
      "url": "https://github.com/openclaw/openclaw/commit/b24d69aa1b08cbd102454fc9250a7b63b569d3ba",
      "change": "补冷摘要输入预算及不能牺牲关键决定的对照。"
    },
  ],
  engineeringChecklist: [
    '让压缩恢复轮换 session ID，分别采样插件的公开边界与账目 recorder。', '同时检查摘要正文和结构化记录，分别判断字段遗失与预算省略。', '强制重算时同时比较总量和归属日期。', '对无回执、收据写入失败和未覆盖的预热调用分别记录。',
    "造首保留为旧提示、摘要自身和乱序写入的问答三例，比较 guard 与模型请求数。",
    "以短 helper 对照 10,000/10,001 条旧插件记录，并单独检查会发给模型的历史。",
  ],
  relatedLessonIds: ['context-engineering', 'memory-and-long-running'],
  relatedArticleIds: ['anthropic-context-engineering', 'openai-harness-engineering'],
};

export default teardown;
