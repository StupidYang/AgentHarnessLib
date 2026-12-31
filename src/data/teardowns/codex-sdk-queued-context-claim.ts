import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'codex-sdk-queued-context-claim',
  repo: "openai/codex",
  repoUrl: "https://github.com/openai/codex",
  language: "TypeScript / Python",
  subsystem: "runtime-protocol",
  commitSha: "a75f23f4b4f7a6b7e55d50451572af5383b1bdc2",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "给 Codex Thread 加一条上下文，会由哪一轮看到？",
  subtitle: "对照 TS 生成器领取队列与 Python idle thread 追加",
  domain: '上下文工程',
  mechanisms: ['上下文注入', '并发控制', '队列调度'],
  scenarios: ['历史重复或丢失'],
  difficulty: "专家",
  readMinutes: 7,
  oneLiner: "先创建一个尚未读取的流，再排入 A、读取第一项、排入 B。TypeScript 把 A 给先开始读取的流，把 B 给下一次启动。Python 的 add_context 会先把一条工具级记录写进空闲线程历史，后续模型轮次看到的是已追加的记录。",
  keyFindings: [
    "TypeScript 的分界是流第一次被消费，创建流只是返回异步生成器。",
    "已领取的 TS 暂存文字不会因启动验证失败而回队。",
    "Python 测试用实际请求区分工具级历史项、当前用户提问与新的模型请求。"
  ],
  sourceFiles: [
    {
      id: "claim",
      path: "sdk/typescript/src/thread.ts",
      symbol: "runStreamedInternal",
      lines: [
        81,
        109
      ],
      role: "首次推进生成器时交换待领队列"
    },
    {
      id: "staging-cases",
      path: "sdk/typescript/tests/queueContext.test.ts",
      symbol: "claims context at first read",
      lines: [
        42,
        107
      ],
      role: "交错启动、预取消、跨 handle 与失败断言"
    },
    {
      id: "append-rpc",
      path: "sdk/python/src/openai_codex/client.py",
      commitSha: "f4cdf3492036193a59baa0f91a5fd5903ead706b",
      symbol: "thread_add_context",
      lines: [
        802,
        833
      ],
      role: "校验、线程状态与工具记录的 RPC 边界"
    },
    {
      id: "server-history-test",
      path: "sdk/python/tests/test_add_context.py",
      commitSha: "f4cdf3492036193a59baa0f91a5fd5903ead706b",
      symbol: "test_context_is_ordered_tool_output_and_survives_resume",
      lines: [
        14,
        56
      ],
      role: "新客户端恢复后读取相同历史顺序"
    },
    {
      id: "running-guard",
      path: "sdk/python/tests/test_add_context.py",
      commitSha: "f4cdf3492036193a59baa0f91a5fd5903ead706b",
      symbol: "test_async_context_before_first_turn_and_during_active_turn",
      lines: [
        59,
        88
      ],
      role: "空闲追加与活动 turn 的请求对照"
    }
  ],
  sections: [
    {
      heading: "先创建流，后提交 A",
      body: [
        "`runStreamed()` 返回 `events` 时，生成器的函数体尚未推进。首读到来时，生成器同步取走当前数组并立即用空数组替换，再把这些文本放到该轮输入之前。后到的 B 要等另一轮领取，异步设置不会让它抢到已经划走的 A。上游夹具先调用 events.next()，在它返回前排 B、启动并行的普通 run，再排 C。三次转换结果分别含 A、B、C，第一轮仍保留原来的图片。",
        "提前取消的信号让领取条件不成立。一个没有读取就直接关闭的流也没有领取。反过来，重复工具名会在已领取之后触发验证失败，下一轮请求里找不到先前的文本。对同一线程 ID 调用 resume 产生的是独立 SDK 实例，夹具也确认新 handle 拿不到旧 handle 的暂存。"
      ],
      evidence: [
        "claim",
        "staging-cases"
      ]
    },
    {
      heading: "把构建结果提前写进 Python 线程",
      body: [
        "Python 的 `thread_add_context` 先验证非空文本，再在该客户端的线程启动锁内检查本地活跃 turn、活跃目标以及服务器的线程状态。仅在空闲时发送 `thread/inject_items`，包裹成名为 `add_context` 的 `function_call_output`。测试对照追加前后的保存 turn 和模拟模型请求数均不变，也验证追加文字没有被放进下一次的 user 或 developer 消息。",
        "请求回放更能说明载体差异。三次模型请求按顺序见到没有追加记录、两条追加记录、恢复后累计三条。下一条用户提问排在两条工具记录之后。异步对照用闸门挂住正在处理的模型请求，此时再追加会报空闲条件不成立；测试只看到开轮前的那条记录。"
      ],
      evidence: [
        "append-rpc",
        "server-history-test",
        "running-guard"
      ]
    }
  ],
  verification: {
    input: "TS 交错首次读流、普通 run 和预取消；Python 在假 Responses 服务前分别向空闲及活动线程追加文本。",
    assertion: "核对三次 TS 请求中的 A/B/C 归属；核对 Python 的 function_call_output、请求数、空闲失败和恢复后顺序。",
    result: "仅静态核对固定版本源码与对应测试断言，未本地执行上游测试。",
    limit: "TS 测试记录 SDK 转换出的请求，未启动真实 App Server；Python 测试使用固定版 harness，不覆盖不同客户端同时争用同一线程。"
  },
  invariants: [
    "TS 队列的单位是 Thread 实例。领取发生在异步准备之前。",
    "Python 追加使用选定线程的工具结果项，活跃状态拒绝追加。"
  ],
  engineeringChecklist: [
    "需要撤销未发送内容时，分别在首次读流之前和 SDK 设置失败之后检查暂存文本去向。",
    "接入 Python 的追加接口时，捕获模型请求并核对记录角色、添加顺序与请求计数。"
  ]
};

export default article;
