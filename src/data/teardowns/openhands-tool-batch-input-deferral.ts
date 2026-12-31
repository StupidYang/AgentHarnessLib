import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openhands-tool-batch-input-deferral',
  repo: "OpenHands/software-agent-sdk",
  repoUrl: "https://github.com/OpenHands/software-agent-sdk",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "f766ac46acb61112ef01fdea4e9d05ccc3b16b07",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "两个工具结果之间收到插话，OpenHands 下一次请求怎么排？",
  subtitle: "事件按遇到的顺序保留，模型输入按完整工具批次投影。",
  domain: '上下文工程',
  mechanisms: ['调用配对', '上下文注入', '断点恢复'],
  scenarios: ['用户中途打断', '工具回执丢失'],
  difficulty: "进阶",
  readMinutes: 5,
  oneLiner: "模型同一回复请求 A、B。用户先在两项动作之间发一句话，又在 A、B 的结果之间补一句。日志能按发生顺序反映这两次插话，模型请求仍需让每个工具结果与该批调用相连。",
  keyFindings: [
    "按模型回复 ID 和工具 call ID 确认一批操作是否已经全部返回，再移动出站用户消息。",
    "半批结果不能按完整批次重排，原始事件列表也不被改写。",
    "回退恢复时另有一条缺动作记录的路径，必须把原调用与后来生成的结果一并恢复到模型视图。"
  ],
  sourceFiles: [
    {
      id: "entry",
      path: "openhands-sdk/openhands/sdk/event/base.py",
      symbol: "_defer_batch_input",
      lines: [
        109,
        128
      ],
      role: "事件转换在合并同组调用前调整投影顺序"
    },
    {
      id: "batch",
      path: "openhands-sdk/openhands/sdk/event/base.py",
      symbol: "pending.remove",
      lines: [
        182,
        226
      ],
      role: "只重排由同一回复闭合的批次"
    },
    {
      id: "cases",
      path: "tests/sdk/event/test_events_to_messages.py",
      symbol: "test_user_input_during_tool_batch_follows_all_results",
      lines: [
        843,
        897
      ],
      role: "乱序输入保持原日志、完整批次重排和未完成负例"
    },
    {
      id: "restore",
      path: "openhands-sdk/openhands/sdk/agent/agent.py",
      symbol: "_restore_resumed_batch",
      lines: [
        807,
        821
      ],
      role: "原动作不在视图时重建分支",
      commitSha: "ef9322239aae6f63da46ae32828b5abbb958cbdf"
    },
    {
      id: "paired",
      path: "tests/sdk/conversation/local/test_conversation_tree.py",
      symbol: "test_resumed_tool_call_reaches_the_model_with_its_result",
      lines: [
        667,
        722
      ],
      role: "同步异步恢复的请求都带同 ID 的动作与结果",
      commitSha: "ef9322239aae6f63da46ae32828b5abbb958cbdf"
    }
  ],
  sections: [
    {
      heading: "先等同批的最后一个结果",
      body: [
        "工具批次按 `llm_response_id` 聚合，`pending` 记对应调用 ID。遇到用户语句只记其位置。最后一项结果令集合变空时，才从首条插话到该结果这一段改写投影，将消息放在工具结果之后。夹具给动作间和结果间各插一句，要求原事件次序保持，出站为 `assistant → tool A → tool B → user`，两句回复按原已有先后合并。",
        "若 B 还没返回，就不能把半成品当作完整批次。对应试验仍看到用户在唯一已有工具结果之后，未凭空创造 B 的完成回执。"
      ],
      evidence: [
        "entry",
        "batch",
        "cases"
      ]
    },
    {
      heading: "回退后缺的是调用本身，单改顺序也补不了",
      body: [
        "导航回早期 action 后，当前视图可能不带尚无结果的动作。恢复实践若只往视图末尾追加刚执行的结果，模型就会收到找不到调用者的 tool result。后续版本从第一个待执行 action 向后检查分支视图，有动作缺失即重建。",
        "回归先创建另一分支，再回到原 `c1` 调用后发恢复输入。同步和异步路径收集最后一个模型请求，都只有一个调用 ID `c1` 和一个同 ID 结果。这一结果与实时回调到达的排序是两种独立检查。"
      ],
      evidence: [
        "restore",
        "paired"
      ]
    }
  ],
  verification: {
    input: "同一回复的 A、B 调用及结果之间各插一条用户输入，另留 B 无结果；第二版本回到仍无结果的 c1 节点后恢复。",
    assertion: "原事件列表保持顺序，完整批次出站调用和结果成组；同步和异步的恢复请求均含 c1 对应的原动作和结果。",
    limit: "只静态核对上游本地会话和录制请求，未验证提供方对任何不完整批次的实际兼容。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "仅重排已有完整工具批次的模型投影视图。",
    "给模型的工具结果应能在同一可见分支找到对应原调用。"
  ],
  engineeringChecklist: [
    "同一批放两次用户输入，分别保存落盘日志与真实出站顺序和 call ID。",
    "在导航目标保留一项未执行调用，同步和异步都捕获恢复后的首个模型请求。"
  ]
};

export default teardown;
