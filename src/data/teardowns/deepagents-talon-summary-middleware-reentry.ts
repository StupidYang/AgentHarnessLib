import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deepagents-talon-summary-middleware-reentry',
  repo: "langchain-ai/deepagents",
  repoUrl: "https://github.com/langchain-ai/deepagents",
  language: "Python",
  subsystem: "compaction",
  commitSha: "e15a81605bb053668e22cb2640e3d590b900b10c",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "一次摘要请求返回工具调用，旧 Talon 为什么可能再发一遍长提示？",
  subtitle: "缓存前缀复用先经过一层摘要尝试，回退到 SDK 时 SDK 也有一次相同职责的尝试",
  domain: '上下文工程',
  mechanisms: ['摘要压缩', '缓存复用', '预算分配'],
  scenarios: ['上下文超长', '控制调用成本'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "一段长对话触发自动压缩。模型收到续接原提示的摘要请求，却返回了 `send_message` 工具调用。旧 Talon 把这个结果交给父类去处理，而 SDK 父类自身也能够重新尝试用共享提示生成摘要。固定版本将这个决策归到一层。",
  keyFindings: [
    "旧 Talon 的 `_acreate_summary` 尝试共享提示，验不到可用摘要后调用 `super()`；旧 SDK 同一轮已经持有可构造另一份共享请求的上下文。",
    "新 Talon 让 SDK 负责共享提示、结果校验和独立摘要回退，仍按所选模型设置压缩阈值，并从预算视图排除延迟工具定义。",
    "上游记录模型用同一条压缩用例同时断言成功路径只含共享摘要和正文，工具调用路径只多一次独立摘要。"
  ],
  sourceFiles: [
    {
      id: "old-talon",
      path: "libs/talon/deepagents_talon/model_selection.py",
      symbol: "_acreate_summary",
      lines: [
        411,
        436
      ],
      role: "旧包装器先发送共享摘要，返回无效时委派父类",
      commitSha: "a5a98a241c0c3a6ead146bdc4897fbda795cbfcc"
    },
    {
      id: "old-sdk-seam",
      path: "libs/deepagents/deepagents/middleware/summarization.py",
      symbol: "_sharing_agent_call",
      lines: [
        2040,
        2055
      ],
      role: "SDK 在调用动态摘要方法前保存主请求与 handler",
      commitSha: "a5a98a241c0c3a6ead146bdc4897fbda795cbfcc"
    },
    {
      id: "old-sdk-fallback",
      path: "libs/deepagents/deepagents/middleware/summarization.py",
      symbol: "_acreate_summary",
      lines: [
        888,
        920
      ],
      role: "父类有自己的共享摘要尝试与独立摘要回退",
      commitSha: "a5a98a241c0c3a6ead146bdc4897fbda795cbfcc"
    },
    {
      id: "new-install",
      path: "libs/talon/deepagents_talon/model_selection.py",
      symbol: "_summarization_middleware",
      lines: [
        307,
        325
      ],
      role: "构建 SDK 摘要器并沿用模型对应的预算"
    },
    {
      id: "new-wrap",
      path: "libs/talon/deepagents_talon/model_selection.py",
      symbol: "bind_request",
      lines: [
        385,
        403
      ],
      role: "按延迟 MCP 视图进行预算计算，下游恢复原工具输入"
    },
    {
      id: "new-sdk",
      path: "libs/deepagents/deepagents/middleware/summarization.py",
      symbol: "_agent_prompt_summary_call",
      lines: [
        888,
        902
      ],
      role: "SDK 单层尝试共享摘要，必要时转独立摘要"
    },
    {
      id: "model-test",
      path: "libs/talon/tests/unit_tests/test_model_selection.py",
      symbol: "test_automatic_compaction_on_selected_model",
      lines: [
        661,
        698
      ],
      role: "对照有无工具回退，检查请求顺序、可见工具、后续保留历史"
    },
    {
      id: "planner-test",
      path: "libs/talon/tests/unit_tests/test_model_selection.py",
      symbol: "test_summary_instructions_stay_last_with_planner_goals",
      lines: [
        721,
        758
      ],
      role: "检查摘要角色标记、正文与 Planner goals 重新装配"
    }
  ],
  sections: [
    {
      heading: "沿着 super() 看一次真正的重复机会",
      body: [
        "旧版 SDK 在真正压缩时把原请求和 handler 放进上下文，再调用实例的 `_acreate_summary`。实例是 Talon 的子类，它先构造自己的共享前缀摘要请求。若模型返回工具调用、提取不出摘要，它沿 `super()._acreate_summary` 进入 SDK。父类也试图复用上下文中的代理请求，若满足模型和预算条件，就再次发共享摘要。两次尝试都失败后才到独立摘要。",
        "旧版的额外共享请求是源码调用链推导。若首次请求得到可接受的文本，子类直接返回。如果两层的预算或重用条件不同，其中一次也可能被跳过。对照时可记录共享摘要、独立摘要和本轮正文三类请求，分别数次数。"
      ],
      evidence: [
        "old-talon",
        "old-sdk-seam",
        "old-sdk-fallback"
      ]
    },
    {
      heading: "由 SDK 管一次摘要决策，Talon 仍提供所选模型",
      body: [
        "固定版本直接构建 SDK `SummarizationMiddleware`。Talon 选定本轮模型后交给该摘要器，并给预算计算提供排除延迟定义的请求视图。调用链接续时再把原工具集合恢复给下游，使实时发现与权限能继续在其原本位置生效。",
        "记录模型的回归连续送十轮长输入，最后一轮出现共享摘要任务。成功样本只有共享摘要与正文；另一个样本令共享摘要返回 `send_message`，随后观察一次独立摘要和正文。断言检查正文使用摘要、保留尾部历史，`lookup` 不出现在工具定义，内部工具尝试也没有跑进用户进度回调。"
      ],
      evidence: [
        "new-install",
        "new-wrap",
        "new-sdk",
        "model-test"
      ]
    },
    {
      heading: "摘要指令需要保持在消息尾部",
      body: [
        "摘要走同一个下游 handler。如果 Planner 此时也在请求尾部追加目标，最后一条消息就会挤掉摘要指令的位置。上游夹具断言了两份记录请求：摘要请求带 `lc_source=summarization` 和 `TAG_NOSTREAM`，跳过 goals；正文请求不带这两个标记，其尾部保留最近消息后再追加 goals。"
      ],
      evidence: [
        "planner-test"
      ]
    }
  ],
  verification: {
    input: "以选中 100000 输入 token 的假模型跑十轮长对话，令第十轮自动压缩；对照共享摘要返回文本或工具调用，另构造 Planner 目标快照。",
    assertion: "新版本压缩轮两类请求序列分别为共享摘要→正文、共享摘要→独立摘要→正文，保留历史尾部，内部摘要带正确标记。",
    limit: "旧版可能多一层共享尝试是静态调用链推断，未在本地运行旧版数据；未实测供应商耗时、缓存和费用。",
    command: "在上游 Talon 测试环境运行 `pytest -q libs/talon/tests/unit_tests/test_model_selection.py -k 'automatic_compaction or summary_instructions'`。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "摘要请求的接受结果与回退由同一个 SDK 摘要器决定。",
    "Talon 向摘要器提供该轮选定模型和预算工具视图，后续正常请求按原工具集合进入下游装配。"
  ],
  engineeringChecklist: [
    "让共享摘要先回普通文本、再回工具调用，分别记录真实模型调用次数及角色。",
    "检查摘要正文没有混入内部工具执行结果，恢复的主请求保留足够且不重复的尾部消息。",
    "为携带 Planner 目标的请求断言摘要提示的位置，确认下一条正文请求重新带目标。"
  ]
};

export default teardown;
