import type { SourceTeardown } from '../../types';

export default {
  id: 'sandbase-compaction-group-boundary',
  repo: "sandbaseai/sandbase-harness",
  repoUrl: "https://github.com/sandbaseai/sandbase-harness",
  language: "TypeScript",
  subsystem: "runtime-protocol",
  commitSha: "58d48004631a432ef98278f6ec688afc3b58ca36",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "Sandbase 压缩完了，哪段历史才可以被替换？",
  subtitle: "完整保留轮次，并用可回放边界解释摘要",
  domain: '上下文工程',
  mechanisms: ['摘要压缩', '历史裁剪', '调用配对'],
  scenarios: ['上下文超长', '历史重复或丢失'],
  difficulty: "进阶",
  readMinutes: 5,
  oneLiner: "一轮工具调用的结果隔着其他事件才到。压缩时若从数组长度或 compacted 通知直接切断历史，下一次请求可能只剩工具调用的一半。",
  keyFindings: [
    "以完整轮次确定压缩尾部。",
    "消费者依赖明确摘要边界。",
    "断点恢复独立检查调用结果。"
  ],
  sourceFiles: [
    {
      id: "groups",
      path: "src/core/session/context-compactor.ts",
      symbol: "splitAtomicGroups",
      lines: [
        132,
        221
      ],
      role: "按轮次分组与尾部边界",
      commitSha: "58d48004631a432ef98278f6ec688afc3b58ca36"
    },
    {
      id: "nonadjacent",
      path: "tests/unit/context-compactor.test.ts",
      symbol: "non-adjacent result",
      lines: [
        89,
        122
      ],
      role: "工具回执非相邻仍同组",
      commitSha: "58d48004631a432ef98278f6ec688afc3b58ca36"
    },
    {
      id: "tail",
      path: "tests/unit/context-compactor.test.ts",
      symbol: "preservedGroupCount",
      lines: [
        153,
        220
      ],
      role: "保留预算、整窗上限和上次摘要",
      commitSha: "58d48004631a432ef98278f6ec688afc3b58ca36"
    },
    {
      id: "projection",
      path: "src/core/session/events-to-messages.ts",
      symbol: "eventsToMessages",
      lines: [
        83,
        145
      ],
      role: "按持久边界或载摘要的历史通知投影",
      commitSha: "58d48004631a432ef98278f6ec688afc3b58ca36"
    },
    {
      id: "projection-test",
      path: "tests/unit/events-to-messages.test.ts",
      symbol: "notification-only compacted event",
      lines: [
        129,
        173
      ],
      role: "相同通知搭配两种边界条件",
      commitSha: "58d48004631a432ef98278f6ec688afc3b58ca36"
    },
    {
      id: "orphan",
      path: "src/core/session/session-recovery.ts",
      symbol: "findOrphanedToolUses",
      lines: [
        31,
        64
      ],
      role: "区分 MCP、内置和仍挂起调用",
      commitSha: "58d48004631a432ef98278f6ec688afc3b58ca36"
    },
    {
      id: "orphan-test",
      path: "tests/unit/session-recovery.test.ts",
      symbol: "finds unresolved MCP tool uses",
      lines: [
        17,
        41
      ],
      role: "断点日志中结果是否已出现",
      commitSha: "58d48004631a432ef98278f6ec688afc3b58ca36"
    }
  ],
  sections: [
    {
      heading: "先选完整轮次，再得出替换位置",
      body: [
        "压缩器以用户轮次起点划组，同一轮中间有思考或其他事件，工具调用和迟来的结果仍放在一起。从最后一组往前按保留预算选尾部；最后一组至少完整保留，它若单独超过整个模型窗口，就返回无压缩结果。上一轮摘要会进入新摘要提示，已覆盖原事件不再重读。",
        "测试用晚于调用的结果验证同组，另构造最后一组超整窗断言返回 null。最后一组仅仅超出保留预算时仍可留下并压缩更早部分。"
      ],
      evidence: [
        "groups",
        "nonadjacent",
        "tail"
      ]
    },
    {
      heading: "读到通知还要确认替换到了哪条事件",
      body: [
        "消费者拿到带 seq 的持久边界，就投影边界后的事件并带入摘要。历史兼容通知若自身携带摘要，可用它作为切点；无内容通知缺少替换依据，保留前面的消息。测试把同一通知分别放在有边界和无边界历史中，前者只保留规定尾部，后者早先和最新消息都在。",
        "断点恢复看的是另一种证据缺失：工具调用行已经存在，只有调用却找不到匹配 `tool_use_id` 的结果，就列出孤儿。识别结果使用 ID，供后续补写的结果事件类型则由原调用区分内置工具和 MCP 工具。来自 worker 的延迟结果也会凭 `user.tool_result` 元数据中的 ID 配对。这个扫描报告待补项，不会把并不完整的调用当作已执行，也不会让通知补足缺失的结果。"
      ],
      evidence: [
        "projection",
        "projection-test",
        "orphan",
        "orphan-test"
      ]
    }
  ],
  verification: {
    input: "同轮结果非相邻、最后一组超预算或超整窗、只有通知的历史和无回执的调用。",
    assertion: "保留整轮，超整窗时中止；通知无边界时不丢旧历史；已有匹配 ID 的工具结果时不列为孤儿。",
    result: "静态核对固定提交的实现与测试断言，未运行上游测试。",
    limit: "这是压缩分组、事件投影和恢复扫描三处单测的组合。它不证明跨轮返回的调用仍在同一组。"
  },
  invariants: [
    "无边界的通知不能清除上下文。",
    "保留预算无法拆掉最新轮的一半。"
  ],
  engineeringChecklist: [
    "用晚到但同轮的结果验证分组，再造一个超出整窗的末轮。",
    "向相同投影传通知加持久边界和纯通知两份数据，检查旧消息是否应该保留。"
  ]
} satisfies SourceTeardown;
