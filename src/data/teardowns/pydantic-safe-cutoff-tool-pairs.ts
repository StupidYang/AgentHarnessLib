import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'pydantic-safe-cutoff-tool-pairs',
  repo: "pydantic/pydantic-ai",
  repoUrl: "https://github.com/pydantic/pydantic-ai",
  language: "Python",
  subsystem: "compaction",
  commitSha: "7df40c049700475d705000589fa38e30d80063e6",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "Pydantic AI 压缩后如何保住可恢复的工具历史",
  subtitle: "配对切点、单请求提示和具名参数各自需要验证",
  domain: '上下文工程',
  mechanisms: ['历史裁剪', '调用配对', '参数校验'],
  scenarios: ['上下文超长', '历史重复或丢失'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "长度计算过关只是历史可压缩的条件之一。这里的三个独立提交分别修复工具配对、请求作用域消耗和类型化参数恢复。",
  keyFindings: [
    "复用调用 ID 时，每个回复只跟它前面最近的同 ID 调用配对。",
    "原生压缩用完整历史算单请求提示的消耗，再切出发给压缩模型的前缀。",
    "裁剪后的类型化参数优先保留符合类型的结构，无法保留时可降为普通历史调用。"
  ],
  sourceFiles: [
    {
      id: "pairs",
      path: "src/pydantic_ai_harness/pydantic_ai_harness/compaction/_shared.py",
      symbol: "_safe_cutoff_before",
      lines: [
        255,
        274
      ],
      role: "选择目标之前最近的安全切点，保住工具回复与对应调用"
    },
    {
      id: "sameid",
      path: "tests/harness/compaction/test_compaction.py",
      symbol: "test_cuts_right_after_a_provider_compaction_when_a_server_reuses_tool_call_ids",
      lines: [
        851,
        872
      ],
      role: "重复调用 ID 跨摘要时，断言保留历史从第二轮开始"
    },
    {
      id: "render",
      path: "pydantic_ai_slim/pydantic_ai/capabilities/_native_compaction.py",
      commitSha: "f3845cd319064b4f0767b78b91f57b9a83ecb4da",
      symbol: "_rendered_before",
      lines: [
        78,
        99
      ],
      role: "先渲染完整历史再按响应数切前缀，保留请求提示的消耗状态"
    },
    {
      id: "scope",
      path: "tests/test_capability_native_compaction.py",
      commitSha: "f3845cd319064b4f0767b78b91f57b9a83ecb4da",
      symbol: "test_native_compaction_leaves_out_a_request_scoped_prompt_the_tool_call_answered",
      lines: [
        312,
        348
      ],
      role: "工具调用已回答单请求提示时，确认压缩输入不再带该提示"
    },
    {
      id: "clamp",
      path: "src/pydantic_ai_harness/pydantic_ai_harness/compaction/_clamp_oversized_messages.py",
      commitSha: "ada07c597240e44caa934b00fb1670529f163edb",
      symbol: "_clamp_typed_call",
      lines: [
        155,
        208
      ],
      role: "优先裁剪成仍符合类型的参数，必要时降为普通调用"
    },
    {
      id: "roundtrip",
      path: "tests/harness/compaction/test_compaction.py",
      commitSha: "ada07c597240e44caa934b00fb1670529f163edb",
      symbol: "test_typed_tool_call_subclasses_keep_their_args_shape",
      lines: [
        4189,
        4242
      ],
      role: "检查裁剪后的 typed_args 可读且整段历史能序列化往返"
    }
  ],
  sections: [
    {
      heading: "先找合法切点",
      body: [
        "同一个服务可以先后用 `call_0`。以 ID 做全局闭包会错误地把两轮绑在一起。压缩策略从 `tool_pair_boundaries` 选目标位置之前最近的安全边界，返回与旧式工具拒绝都纳入回复关系。回归将两次 `call_0` 放在已有 provider 压缩记录两边，断言保留恰好从第二轮开始。"
      ],
      evidence: [
        "pairs",
        "sameid"
      ]
    },
    {
      heading: "按完整序列判断局部提示的生命周期",
      body: [
        "原生压缩把整个历史交给目标模型的准备逻辑，再按待压缩前缀中的响应数确定截取位置。单请求提示能被切点另一侧的工具调用消耗。先裁掉后缀再准备请求，会把这个已经回答的提示误作仍然有效。夹具用模拟模型确认压缩部分只有用户提示，调用与工具回复还在后缀。"
      ],
      evidence: [
        "render",
        "scope"
      ]
    },
    {
      heading: "裁参数要能从存储读回来",
      body: [
        "另一提交在参数过大时先尝试裁每个字符串，再尝试裁某个整体参数。只有缩短且 `typed_args` 可读，才能保留类型化工具调用。确实无法保留时改成普通工具调用包住缩短文本，留下调用 ID。已编辑的 part 清掉提供商 item ID，避免回放时由服务端存储版本覆盖裁过的内容。测试对压缩结果做 `ModelMessagesTypeAdapter` 的序列化往返。"
      ],
      evidence: [
        "clamp",
        "roundtrip"
      ]
    }
  ],
  verification: {
    input: "同 ID 两轮工具、一次已回答的单请求提示和超长参数。",
    assertion: "切点落在独立工具轮之间。压缩输入不含已消耗提示。类型化结果可以序列化并恢复。",
    result: "仅静态核对固定提交的实现和上游测试断言，未本地执行上游测试。",
    limit: "三组观察来自不同固定提交，未复现真实 provider 的请求接受情况。"
  },
  invariants: [
    "工具回复与对应调用同侧。",
    "有效的类型声明和序列化数据形状一致。"
  ],
  engineeringChecklist: [
    "添加重复 ID 与跨多个消息的回复夹具。",
    "让目标 provider 的消息准备逻辑先看到完整历史。",
    "裁剪结果走一次生产使用的存储读写。"
  ]
};

export default article;
