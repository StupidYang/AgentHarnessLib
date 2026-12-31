import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'inspect-anthropic-unreadable-block-warning',
  repo: 'UKGovernmentBEIS/inspect_ai',
  repoUrl: 'https://github.com/UKGovernmentBEIS/inspect_ai',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: 'a7cab190ff70762f4406896ad09a2134d8ce4c7c',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  domain: '模型路由',
  mechanisms: ['协议适配', '流式合并', '事件重放'],
  scenarios: ['流式输出不完整', '历史重复或丢失'],
  difficulty: '进阶',
  readMinutes: 5,
  sourceFiles: [
    {
      id: 'dispatch',
      path: 'src/inspect_ai/model/_providers/anthropic.py',
      symbol: 'content_block.type',
      lines: [4973, 4989],
      role: '按返回的块类型选择读取分支'
    },
    {
      id: 'unexpected',
      path: 'src/inspect_ai/model/_providers/anthropic.py',
      symbol: 'warn_once',
      lines: [5288, 5295],
      role: '未知块进入警告分支'
    },
    {
      id: 'test-dispatch',
      path: 'tests/model/providers/test_anthropic.py',
      symbol: 'test_anthropic_assistant_block_types_are_read_or_warned',
      lines: [6112, 6158],
      role: '识别未知类型，同时明确空壳分派测试的局限'
    },
    {
      id: 'rebuild',
      commitSha: 'b2c428a055353fb7f8bde15a3217c822d913171f',
      path: 'src/inspect_ai/model/_providers/anthropic.py',
      symbol: '_assistant_block_from_param',
      lines: [3793, 3820],
      role: '按类型表和目标客户端选择对象类'
    },
    {
      id: 'classes',
      commitSha: 'b2c428a055353fb7f8bde15a3217c822d913171f',
      path: 'tests/model/providers/test_anthropic.py',
      symbol: 'expected_types',
      lines: [6543, 6598],
      role: '普通与 beta 对象序列以及序列化警告的断言'
    },
    {
      id: 'unhandled',
      commitSha: 'b2c428a055353fb7f8bde15a3217c822d913171f',
      path: 'tests/model/providers/test_anthropic.py',
      symbol: 'test_assistant_message_blocks_warns_on_unexpected_block_type',
      lines: [6644, 6667],
      role: '无法重建的图片块留下警告，文字仍在'
    },
    {
      id: 'capture',
      commitSha: 'b2ed122cd42ea83c464e30f4eb857c215c1693b5',
      path: 'src/inspect_ai/model/_providers/anthropic.py',
      symbol: 'client_tool_call_positions',
      lines: [5203, 5217],
      role: '客户端工具与内部内容分开保存'
    },
    {
      id: 'shift',
      commitSha: 'b2ed122cd42ea83c464e30f4eb857c215c1693b5',
      path: 'src/inspect_ai/model/_providers/anthropic.py',
      symbol: 'positions[tool_call.id]',
      lines: [1616, 1633],
      role: '续写时把后段位置平移到整轮坐标'
    },
    {
      id: 'splice',
      commitSha: 'b2ed122cd42ea83c464e30f4eb857c215c1693b5',
      path: 'src/inspect_ai/model/_providers/anthropic.py',
      symbol: 'tools_by_position',
      lines: [3905, 3931],
      role: '按位置重建工具顺序，处理通用拼接消息'
    },
    {
      id: 'two',
      commitSha: 'b2ed122cd42ea83c464e30f4eb857c215c1693b5',
      path: 'tests/model/providers/test_anthropic.py',
      symbol: 'client_tool_call_positions',
      lines: [1533, 1594],
      role: '两次请求后核对位置与最终五块的次序'
    },
    {
      id: 'three',
      commitSha: 'b2ed122cd42ea83c464e30f4eb857c215c1693b5',
      path: 'tests/model/providers/test_anthropic.py',
      symbol: 'positions',
      lines: [1653, 1674],
      role: '三次请求中交错的两次客户端工具调用'
    }
  ],
  title: 'Inspect 把模型回复读回来，文字一样就算回放成功了吗？',
  subtitle: '分别核对未知内容块、SDK 类型与暂停续写后的工具位置',
  oneLiner: '一段回复的文字仍然是 kept，旁边的一块内容却不见了。另一次所有片段都在，客户端工具调用却跑到了搜索结果前面。只做字符串比较，这两种错误都可能漏掉。',
  keyFindings: [
    '读取回复时按线上块类型分派，未支持的块会触发警告，其余内容仍可保留。',
    '把内部历史重新构造成 SDK 消息，还要核对普通版和 beta 版对应的对象类型。',
    '暂停续写后要移动后段客户端工具的位置。位置记录基于内部内容序列，不能直接当作网络消息中第几个块。'
  ],
  sections: [
    {
      heading: '留下一个已知词，再塞进一个未知块',
      body: [
        '在 `a7cab19` 的回归里，第一块是普通文字 kept，第二块只声明类型。Anthropic 非 beta 客户端可能把不认识的对象读成宽松的 `TextBlock`。Inspect 的转换分支查看块携带的 `type`，遇到没有处理器的类型时，保留前面的文本并发出跳过警告。',
        '这组测试有一个刻意缩小的范围。已知类型只给一个空壳，缺字段时处理器仍可能抛错。测试允许这种情况，只检查它没有误走“未知类型”警告。因此不能据此宣布所有已知块都已正确往返。'
      ],
      evidence: ['dispatch', 'unexpected', 'test-dispatch']
    },
    {
      heading: '反方向重建，要检查对象本身',
      body: [
        '换到 `b2c428a` 的写回路径。给 `assistant_message_blocks` 一份内部消息，转换函数按类型表选择普通或 beta 客户端对应的对象，再交给 SDK 的模型校验。对少数只在 beta 路径定义的工具，选择规则还有例外，不能单靠调用时的开关猜类型。',
        '测试混排思考块、服务端搜索结果、文本和客户端工具。它逐项比较生成对象的实际类型，再让 SDK 序列化并检查警告列表。另一个反例把文字和当前重建入口无法处理的图片放在一起，结果保留文字并记录图片警告。读取时有警告的例子和这里的写回例子分别检验两条路径。'
      ],
      evidence: ['rebuild', 'classes', 'unhandled']
    },
    {
      heading: '类型都对了，为什么工具还是插错位置？',
      body: [
        '再看 `b2ed122` 的暂停续写。第一段有提示文字、服务端搜索和搜索结果。模型暂停后，第二段给出一行说明和一条客户端工具调用。客户端调用单独存放，解析时另记下它之前已有多少内部内容。只保留第二段的局部位置，重建整轮消息时就可能插入第一段。',
        '把两段合起来时，代码对有位置记录的后段工具加上前段内部内容长度。测试先断言两次请求和位置 3，再检查实际发送顺序为文字、服务端工具、搜索结果、文字、客户端工具。位置 3 与最终五块中的最后一块并不矛盾，重建时一个内部片段可以展开成多块。',
        '把例子延长到三次请求，两个客户端工具的位置分别为 4 和 5，最终顺序里两条调用各跟在相应的思考块后。另有一种合并要单独看，通用拼接生成 `combined_from` 时，单条消息内的偏移已失去依据，工具追加到末尾。旧日志和缺少已记录状态的调用也走这一兜底。'
      ],
      evidence: ['capture', 'shift', 'splice', 'two', 'three']
    }
  ],
  verification: {
    input: '一份已知文本加未来类型，一份包含普通与 beta 版结构化块的往返样本，再构造两段、三段暂停续写。',
    assertion: '未知块被明确报告，已知文本保留。重建后的类型序列和序列化警告符合预期。两段合并后位置为 3，三段为 4 和 5，再核最终输出顺序。',
    result: '逐个静态核对三个固定提交的实现与测试，包括空壳用例实际允许的异常、SDK 类型数组和重建后的块序列。未本地运行上游测试。',
    limit: '示例由模拟响应组成，没有连接真实模型。未知内容仍可能丢失，出现警告只让这种损失可见，不能还原丢掉的内容。'
  },
  invariants: [
    '未识别的内容要能被诊断，已识别的相邻内容仍须保留。',
    '检查客户端工具在真实回放序列里的相对次序，不能只核对它的标识是否存在。'
  ],
  engineeringChecklist: [
    '混入一个未支持的类型，分别断言保留下来的内容和警告中点名的类型。',
    '对两种 SDK 模式比较对象类并实际序列化。',
    '连续暂停两次，记录局部位置、合并后位置和展开的块次序，检查客户端工具是否提前。'
  ]
};

export default teardown;
