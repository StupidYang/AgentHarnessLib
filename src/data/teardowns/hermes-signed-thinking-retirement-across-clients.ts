import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'hermes-signed-thinking-retirement-across-clients',
  repo: "NousResearch/hermes-agent",
  repoUrl: "https://github.com/NousResearch/hermes-agent",
  language: "Python",
  subsystem: "compaction",
  commitSha: "517ed26088906016885142a1f5de25e526ca57fc",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "压缩改写请求前缀后，如何停止重放旧推理块",
  subtitle: "可见历史继续保留，后续请求按会话同步退役记录",
  domain: '上下文工程',
  mechanisms: ['摘要压缩', '事件重放', '缓存复用'],
  scenarios: ['上下文超长', '历史重复或丢失'],
  difficulty: "专家",
  readMinutes: 6,
  oneLiner: "客户端 A 发过一轮请求，客户端 B 用同一会话完成压缩。若 A 只从自己的缓存组装下一轮，它可能继续发送旧前缀所对应的签名推理块。",
  keyFindings: [
    "提交时收集保留行中随旧前缀生成的块。",
    "每次组装时合入其他客户端保存的退役记录，保留后续新生成的块。",
    "拒绝记录按已识别的块归并，请求修复避免改写原始历史。"
  ],
  sourceFiles: [
    {
      id: "hook",
      path: "agent/compaction/conversation_compression.py",
      symbol: "retire_thinking_at_compaction",
      lines: [
        1757,
        1772
      ],
      role: "仅在保留新历史时登记"
    },
    {
      id: "retire",
      path: "agent/anthropic_thinking_replay.py",
      symbol: "retire_thinking_at_compaction",
      lines: [
        233,
        258
      ],
      role: "从保留行提取并持久化退役集合"
    },
    {
      id: "merge",
      path: "agent/anthropic_thinking_replay.py",
      symbol: "session_rejected_thinking",
      lines: [
        66,
        113
      ],
      role: "对会话本地及持久化记录取并集"
    },
    {
      id: "suppress",
      path: "agent/anthropic_thinking_replay.py",
      symbol: "apply_rejected_thinking_suppression",
      lines: [
        184,
        200
      ],
      role: "构建请求时按记录过滤"
    },
    {
      id: "concurrency",
      path: "tests/agent/compaction/test_compaction_retires_signed_thinking_clients.py",
      symbol: "test_a_waiting_client_stops_replaying_what_another_client_retired",
      lines: [
        24,
        55
      ],
      role: "共享会话下保留新块与旧拒绝记录"
    },
    {
      id: "retry",
      path: "agent/anthropic_thinking_replay.py",
      symbol: "remember_rejected_thinking",
      lines: [
        212,
        230
      ],
      role: "只修复请求副本的退路"
    }
  ],
  sections: [
    {
      heading: "退役挂在保住新历史的分支",
      body: [
        "提交路径只有在确认保留压缩后的历史时才登记旧块。压缩替换了前缀，保留下来的尾部消息仍可能带着在旧前缀形成的签名块，因此把这些块纳入退役记录。`/compress here N` 尚未拼回的原样尾部也纳入输入。"
      ],
      evidence: [
        "hook",
        "retire"
      ]
    },
    {
      heading: "组包时读取其他客户端的事实",
      body: [
        "客户端 A 首次组包时已经缓存了会话的屏蔽集合，并确实发出了旧块。B 这时完成压缩，其保留尾部仍有若干旧封装。A 再次将这些尾部和刚生成的新块带到组包，只有新块被发送，因为它会再读持久化集合。另一测试交换操作次序，B 走 Chat Completions 先登记被供应商拒绝的条目，A 随后压缩。同一会话的存储中两份记录都要保留。"
      ],
      evidence: [
        "merge",
        "suppress",
        "concurrency"
      ]
    },
    {
      heading: "无法绑定到某个块时，修复当次请求",
      body: [
        "收到与推理封装相关的拒绝时，运行器清除此前的用量锚点，再尝试定位这次请求中的封装。如果无法定位，只处理此次重试的副本。否则会把随后在新边界上产生的合法块一并删掉。与此不同，成功提交压缩时，从实际保留的消息和尚未拼回的原样尾段登记旧块。"
      ],
      evidence: [
        "retry"
      ]
    }
  ],
  verification: {
    input: "两个客户端共享会话，先缓存发送记录，再由另一客户端压缩或保存被拒绝块。",
    assertion: "组包只带压缩后新块。另一客户端已经登记的拒绝记录继续存在。",
    result: "仅静态核对固定版本源码与上游测试断言，未本地执行上游测试。",
    limit: "保持原有不透明块处理与重放语义。固定测试使用构造的块和会话存储，未连接外部模型。"
  },
  invariants: [
    "把旧前缀对应块的退役挂在压缩提交之后。",
    "共享会话的本地缓存合并已有持久事实。",
    "无法识别具体块时把修复限制到当次请求。"
  ],
  engineeringChecklist: [
    "另一客户端已压缩而当前客户端仍缓存时，下一份请求会带哪些块？",
    "清理记录是否会碰掉其他客户端已有的记录？"
  ]
};

export default article;
