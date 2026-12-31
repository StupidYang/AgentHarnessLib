import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'vercel-pi-stream-reconciliation',
  repo: "vercel-labs/durable-harness",
  repoUrl: "https://github.com/vercel-labs/durable-harness",
  language: "TypeScript",
  subsystem: "runtime-protocol",
  commitSha: "24a8871c99dc98ab318c770cf0ef6ea83af1e7f1",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "模型恢复时，界面该撤掉哪段流式文字？",
  subtitle: "Durable Harness Pi 聊天流按生成尝试回卷，保留已完成文字和工具事件",
  domain: '可观测性',
  mechanisms: ['流式合并', '事件重放', '幂等与去重'],
  scenarios: ['流式输出不完整', '运行中断后继续'],
  difficulty: "专家",
  readMinutes: 7,
  oneLiner: "一轮聊天先显示 `Looking.`，中间执行 `lookup`，随后出现半句 `Same prefix`。进程重启从同一个生成任务重来。存储保留了中断和新回答两条记录，界面却只该撤掉工具返回后的半句。",
  keyFindings: [
    "恢复写下的 aborted 条目有替代生成才被视作废弃，同一次取消若无替代依旧展示已见片段。",
    "同一 SSE 连接用自己的 `live` 缓冲判断 attempt 和已发前缀，`rewind` 只撤当前模型调用。",
    "重连会产生新的连接序号和投影状态，目前上游的主要回归在同一个 GET 的事件收集器内断言。"
  ],
  sourceFiles: [
    {
      id: "get",
      path: "packages/durable-harness/src/pi-durable.ts",
      symbol: "async GET",
      lines: [
        593,
        605
      ],
      role: "GET 读取当前快照，闲置时返回 204"
    },
    {
      id: "stream-state",
      path: "packages/durable-harness/src/pi-durable.ts",
      symbol: "seenEntries",
      lines: [
        658,
        678
      ],
      role: "每条连接独立计数，基线快照中已存在的持久项作为去重起点"
    },
    {
      id: "replacement",
      path: "packages/durable-harness/src/pi-durable.ts",
      symbol: "superseded",
      lines: [
        684,
        725
      ],
      role: "标记同任务的替代尝试，按缓冲增量或回卷重放文字"
    },
    {
      id: "tools",
      path: "packages/durable-harness/src/pi-durable.ts",
      symbol: "tool_start",
      lines: [
        727,
        745
      ],
      role: "工具事件单独按任务 ID 产生并在本轮结束时通知空闲"
    },
    {
      id: "recover-test",
      path: "packages/durable-harness/test/pi-durable-stream.test.ts",
      symbol: "initial.abandon",
      lines: [
        103,
        151
      ],
      role: "对照两次轮询之间完成、恢复仍在流和迟迟没有新 token"
    },
    {
      id: "cancel-test",
      path: "packages/durable-harness/test/pi-durable-stream.test.ts",
      symbol: "root.abort",
      lines: [
        154,
        179
      ],
      role: "取消无替代时保留 partial"
    },
    {
      id: "boundary-test",
      path: "packages/durable-harness/test/pi-durable-stream.test.ts",
      symbol: "boundary",
      lines: [
        185,
        228
      ],
      role: "已完成的工具前文本和工具事件只显示一次"
    }
  ],
  sections: [
    {
      heading: "一个模型调用的回卷，不能撤掉整个回合",
      body: [
        "流读到的文本按当前尝试维护 `live.text`。同一尝试增加了尾巴，只发送尚未投递的部分。恢复时若 `aborted` 持久条目所属任务已有 live generation 或之后已有相同任务的新回答，旧输出被视为已替代。该连接曾经送过旧前缀便发 `rewind`，随后清掉自己的 `live`。若替代已入库，直接送其正文；若还在生成，就从新前缀开始。",
        "工具开始和结束另有按任务 ID 的映射。上游把 `Looking.` 放在工具之前，把废弃前缀放在下一次模型调用，然后让替代结束。它检查一次回卷、一次工具开始/结束，按当前调用的边界聚合后仍保留 `Looking.` 和完整的新回答。"
      ],
      evidence: [
        "stream-state",
        "replacement",
        "tools",
        "boundary-test"
      ]
    },
    {
      heading: "同样写着 aborted，也可能需要保留",
      body: [
        "显式停止后如果没有替代任务，客户端应看到已经生成的那部分。测试对这条路径要求没有 `rewind`，文字和存储的 aborted 内容相同。恢复用例则让观察连接在第一次收到文字后继续等待，在替代没有首 token、替代正在流或已经提交三种时机读到日志。最终存储中有两条 assistant 项，显示字符串只等于替代回答。"
      ],
      evidence: [
        "replacement",
        "recover-test",
        "cancel-test"
      ]
    },
    {
      heading: "断开 GET 再接上，序号会重新开始",
      body: [
        "GET 从当前快照启动 `turnStream`，已在基线中的历史记录加入 `seenEntries`，仍活跃的 partial 可以从开头送出。SSE 的 `id` 是这个响应内自增的数字，不能拿上个连接的 id 当持久日志游标。客户端要选择按新连接重建当前构建中的文字再接增量，并按模型调用处理 `rewind`。轮次已经闲置时 GET 直接回 204。",
        "补验证时另外开第二条 GET，让第一条在收到 partial 后断开，第二条先重收当前 partial，再让同一生成任务恢复。现有三种恢复夹具主要覆盖原连接内的投影，独立重连仍需另做断言。"
      ],
      evidence: [
        "get",
        "stream-state",
        "replacement"
      ]
    }
  ],
  verification: {
    input: "同一条 GET 收取旧假模型的前缀后弃置旧 writer，新 writer 分三种时序替代。另走明确取消及带工具往返路径。",
    assertion: "存储涵盖新旧 assistant 项，界面重建为单份替代文字；无替代取消保留旧片段；工具前已完成文字与工具事件不受回卷影响。",
    limit: "原用例使用假模型且主要保留同一 GET；尚未执行两次实际连接与客户端恢复的端到端验证。",
    command: "在已准备上游工作区的测试环境运行 `packages/durable-harness/test/pi-durable-stream.test.ts`。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "回卷清除当前模型调用的投影状态，工具任务的开始/结束记录独立。",
    "流序号按连接重新初始化，持久条目 ID 和生成任务归属用于判定恢复后的替代。"
  ],
  engineeringChecklist: [
    "分别断言持久日志条目数和界面完整文字，不从一类结果推断另一类。",
    "给同值前缀的替代和显式停止分别加断言，只有存在替代时撤销旧片段。",
    "主动断开第一条 GET 后使用第二条 GET，验证当前 partial 不会复制两份，空闲 GET 返回 204。"
  ]
};

export default teardown;
