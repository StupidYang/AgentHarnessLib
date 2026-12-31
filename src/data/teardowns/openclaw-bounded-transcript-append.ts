import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'openclaw-bounded-transcript-append',
  repo: "openclaw/openclaw",
  repoUrl: "https://github.com/openclaw/openclaw",
  language: "TypeScript",
  subsystem: "runtime-protocol",
  commitSha: "785132e2d8f0e3474381f1e75d853b3b5167f872",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "把迟到的工具报告追加到压缩会话，父节点应该是谁？",
  subtitle: "用 transcript 导航找当前分支，按需读取需要解释的报告正文",
  domain: '会话与持久化',
  mechanisms: ['索引构建', '版本校验', '并发控制'],
  scenarios: ['历史重复或丢失', '并发写入冲突'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "一次状态报告保存在压缩前的历史里。会话在压缩后又写入了一条消息。OpenClaw 可以找到旧报告，但写下一条报告时要接在当前分支尾端。",
  keyFindings: [
    "选择结果分别返回旧报告和追加父节点。",
    "现存导航索引可以直接处理有足够身份数据的会话，身份不完整时回退到导航扫描。",
    "缺失父节点和已离开当前分支的报告均不能证明本分支此前已收到。"
  ],
  sourceFiles: [
    {
      id: "prepare",
      path: "src/config/sessions/session-accessor.sqlite-transcript-reports.kernel.ts",
      symbol: "prepareTranscriptReportSelection",
      lines: [
        46,
        77
      ],
      role: "按会话选择精简索引路径或导航事实"
    },
    {
      id: "index",
      path: "src/config/sessions/session-transcript-report-read.ts",
      symbol: "readIndexedTranscriptReport",
      lines: [
        36,
        126
      ],
      role: "按活跃导航和身份索引确定父节点与报告候选"
    },
    {
      id: "append",
      path: "src/config/sessions/session-accessor.sqlite-transcript-reports.kernel.ts",
      symbol: "prepareCustomTranscriptReport",
      lines: [
        155,
        203
      ],
      role: "以已选父节点准备并追加事件"
    },
    {
      id: "branch",
      path: "src/config/sessions/session-accessor.sqlite-transcript-reports.test.ts",
      symbol: "prepareReport",
      lines: [
        266,
        372
      ],
      role: "核对分支、缺链、压缩、读取行数和追加事件"
    },
    {
      id: "cli-writer",
      commitSha: "c14d5aa93ef93a3b589d188bd6b31f4e4a274fd4",
      path: "src/agents/cli-runner/cli-run-transcript.ts",
      symbol: "withSessionManagerWrite",
      lines: [716, 740],
      role: "原生目标在持有校验的写范围内追加，现成会话管理器在写入准入后再检查归属"
    },
    {
      id: "admit",
      commitSha: "c14d5aa93ef93a3b589d188bd6b31f4e4a274fd4",
      path: "src/agents/cli-runner/cli-run-transcript.admission.test.ts",
      symbol: "expectNoWrite",
      lines: [
        211,
        264
      ],
      role: "另一个版本的 CLI 写入等准入及重新校验目标"
    }
  ],
  sections: [
    {
      heading: "沿压缩前后的节点走一遍",
      body: [
        "二十条消息后是 `report`，压缩节点 `summary` 仍指向它，新的 `row-20` 接在摘要后。寻找 run ID `saved` 可以返回旧报告，追加的位置仍由 `row-20` 决定。如果查找 `new`，旧报告不匹配，而追加位置不变。正文中的状态和树上的位置服务于两个独立判断。"
      ],
      evidence: [
        "prepare",
        "index",
        "branch"
      ]
    },
    {
      heading: "先拿到路径，再决定哪些正文值得读",
      body: [
        "快速路径先核对会话导航索引、首条记录和活跃叶子。只找父节点时不需要迭代自定义报告。指定报告类型后，候选查询限制为自定义事件，再检查匹配项是否在活跃分支且其后父链未中断。已知不匹配的运行标识可以跳过按序号补读，缓存键包含会话 ID、转录代和序号。夹具中仅找父节点读 1 行事件，带类型和运行标识的查询读 3 行。清空旧报告的索引类型后会回退，仍读到正文。"
      ],
      evidence: [
        "prepare",
        "index",
        "branch"
      ]
    },
    {
      heading: "真正追加前仍要确认写入归属",
      body: [
        "准备自定义报告时生成新事件 ID 并记录选出的父 ID。插入夹具最后一次读取看到 `next` 的父节点为 `row-20`。另一个 CLI 版本测试的是政策拒绝文本入历史，场景仍需要确定等待前捕获的目标是否有效。原生目标带着写断言追加，复用现成会话管理器时在拿到写准入后重新检查归属。两个入口等待期间都没有调用 append 或 write；原生目标的会话、生命周期或写入者更换也不会写入。这组测试只对照写入归属，与报告索引没有调用关系。"
      ],
      evidence: [
        "append",
        "branch",
        "admit",
        "cli-writer"
      ]
    }
  ],
  verification: {
    input: "带旧状态报告、压缩节点和新尾端的 transcript，再注入缺失父节点、离枝报告及等待中换目标。",
    assertion: "旧报告匹配时返回报告正文，所有正常追加仍接 row-20，路径断开时报告选择回调收到 undefined。CLI 目标变更时不写。",
    result: "仅静态核对固定版本源码与上游测试断言，未本地执行上游测试。",
    limit: "行数只测夹具的 transcript_events 读取，不代表所有索引查询和正文回退的总成本。CLI 测试是另一提交。"
  },
  invariants: [
    "报告命中只在当前活跃分支范围内成立。",
    "追加父节点即使没有可见正文，也可由可用导航身份给出。"
  ],
  engineeringChecklist: [
    "造出旧分支与当前分支各有同类报告的历史，验证查重只消费当前分支。",
    "让旧报告保留在压缩范围内，检查返回旧报告的同时新报告挂在活跃尾节点。",
    "记录回退前后的事件正文读取量，并单独在写入排队期间让目标生命周期变化。"
  ]
};

export default article;
