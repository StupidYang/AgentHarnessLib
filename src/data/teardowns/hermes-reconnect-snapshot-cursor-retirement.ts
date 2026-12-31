import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'hermes-reconnect-snapshot-cursor-retirement',
  repo: "NousResearch/hermes-agent",
  repoUrl: "https://github.com/NousResearch/hermes-agent",
  language: "TypeScript",
  subsystem: "runtime-protocol",
  commitSha: "b9d3d45efc86c45c65ea65072a2d530c16076d4d",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "重连重放的第二页出错，下一次从哪条事件接着读？",
  subtitle: "暂停实时分发期间，用同一游标去重，再决定是否保留它",
  domain: '会话与持久化',
  mechanisms: ['断线重连', '事件重放', '幂等与去重'],
  scenarios: ['流式输出不完整', '历史重复或丢失'],
  difficulty: "专家",
  readMinutes: 6,
  oneLiner: "客户端断线前读到事件 1。重连时，回放交付 2、3、4，同时实时通道又来了 3、4、7。Hermes 要保留序号来过滤重叠，还要处理服务器给出快照恢复要求后留下的游标。",
  keyFindings: [
    "实时事件在重放窗口结束前暂存，避免先到的实时序号覆盖缺失的历史页。",
    "快照要求需要重取历史，但同 epoch 的旧游标在暂存帧派发时仍可用于过滤。",
    "补页失败之后，已推进过的序号和 epoch 可以留给下一次重连。"
  ],
  sourceFiles: [
    {
      id: "park",
      path: "apps/shared/src/json-rpc-gateway.ts",
      symbol: "this.replayHold.get",
      lines: [
        732,
        746
      ],
      role: "重放中先暂存实时帧，不更新已分发游标"
    },
    {
      id: "snapshot",
      path: "apps/shared/src/json-rpc-gateway.ts",
      symbol: "applyReplayEpochs",
      lines: [
        1228,
        1266
      ],
      role: "同 epoch 的快照要求推迟游标清理，并通知订阅方历史有缺口"
    },
    {
      id: "overlap",
      path: "apps/shared/src/json-rpc-gateway-replay.test.ts",
      symbol: "getSeqWatermarks",
      lines: [
        844,
        895
      ],
      role: "重叠实时帧只出现一次且 seq 7 仍保留"
    },
    {
      id: "retire",
      commitSha: "16f203a32e8bb0872e934d14c820db4565cae9e2",
      path: "apps/shared/src/json-rpc-gateway.ts",
      symbol: "finishSessionReplay",
      lines: [
        1184,
        1203
      ],
      role: "最终清空暂存区后比较游标是否向前移动"
    },
    {
      id: "partial",
      commitSha: "16f203a32e8bb0872e934d14c820db4565cae9e2",
      path: "apps/shared/src/json-rpc-gateway.ts",
      symbol: "replay page did not advance",
      lines: [
        1128,
        1180
      ],
      role: "补页未推进或 RPC 失败时发缺口通知，最后统一释放暂存帧"
    },
    {
      id: "failure",
      commitSha: "16f203a32e8bb0872e934d14c820db4565cae9e2",
      path: "apps/shared/src/json-rpc-gateway-reconnect.test.ts",
      symbol: "sessionReplayBarrier",
      lines: [
        361,
        434
      ],
      role: "对照补页失败、无推进、快照要求三类重连"
    }
  ],
  sections: [
    {
      heading: "为什么把实时帧暂存起来",
      body: [
        "重连前游标是 1。实时帧 3 如果先被当作当前序号，回放再交出 2 时，常见的递增序号去重就会直接过滤它。夹具先收到实时 3、4、7，订阅方此时仍只见过 1。第一页回放依次派发 2、3、4，请求第二页时继续暂存这些实时帧。"
      ],
      evidence: [
        "park",
        "overlap"
      ]
    },
    {
      heading: "删游标的时机可以改变订阅方所见",
      body: [
        "第二页要求拿快照，且 epoch 仍是 e1。游标保留到暂存区释放，期间 3 和 4 仍被过滤，7 则向前推进。断言的序列是 `1,2,3,4,7`，游标等于 7。请求快照表示原事件窗有缺口，即使收到了 7，客户端仍需依靠权威 transcript 补齐缺掉的前缀。"
      ],
      evidence: [
        "snapshot",
        "overlap"
      ]
    },
    {
      heading: "跟进提交把失败清理也纳入同一规则",
      body: [
        "原实现只在快照的 epoch 与旧游标相同、且仍有暂存区时把清理延后。另一个固定提交把清理合到同一出口，释放暂存帧前记录 seq 和 epoch，释放后只有两者都没变且仍是同一次重放才删除游标。补页报错用例里，暂存的 3 推进了游标，第二次握手仍报 3，回放来的 4 分发一次。对照 `not_found` 或无法推进的页，暂存帧只是重复的 2，下一次握手就不再携带该游标。独立的换 epoch 样本仍保留新 epoch 的暂存事件 6，下一次握手用的是新编号空间。"
      ],
      evidence: [
        "retire",
        "partial",
        "failure"
      ]
    }
  ],
  verification: {
    input: "两次 fake WebSocket 重连，同 epoch 重叠帧及补页 storage_unavailable。再用停滞页与重复暂存帧对照。",
    assertion: "同 epoch 快照用例订阅序列为 1,2,3,4,7 且游标为 7。补页失败后的下一次握手报 3 和原 epoch，4 只分发一次。",
    result: "仅静态核对固定版本源码与上游测试断言，未本地执行上游测试。",
    limit: "模拟握手与订阅回调，未验证网络切换、服务端事件存储或快照来源可用性。"
  },
  invariants: [
    "当前重放代才能清理它负责的暂存帧和游标。",
    "有效的暂存帧已推进 seq 或 epoch，就有更新的已分发位置可留给下一次重连。"
  ],
  engineeringChecklist: [
    "测试把同一序号同时送往实时与回放通道，记录订阅顺序而非只看最后序号。",
    "让补页失败与暂存去重发生在同一时序，检查下一次握手的 watermark 和 epoch。",
    "再送一条早已经过的暂存帧，验证它不会保住本应退休的游标。"
  ]
};

export default article;
