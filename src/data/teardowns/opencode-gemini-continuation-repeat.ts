import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'opencode-gemini-continuation-repeat',
  repo: 'anomalyco/opencode',
  repoUrl: 'https://github.com/anomalyco/opencode',
  language: 'TypeScript · Rust',
  subsystem: 'runtime-protocol',
  commitSha: 'bd874c374bd9c3a0af775dec668574c2a8ec5397',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: 'Gemini 的续写 token 没变，何时还能重连？',
  subtitle: '显式 CONTINUATION 和没有终态的 EOF 需要不同的推进条件',
  domain: '模型路由',
  mechanisms: ['断线重连', '终止条件', '流式合并'],
  scenarios: ['流式输出不完整', '模型请求失败'],
  difficulty: '进阶',
  readMinutes: 8,
  oneLiner: '一次 Gemini 响应发出文本 A，再用 token=repeat 请求继续。下一次响应若主动用 CONTINUATION 再给 repeat，请求会结束为 incomplete-stream；若下一次只是意外断开并留下 repeat，客户端可以有限重连。相同 token 的处置取决于它出现在哪一种请求结尾。',
  keyFindings: [
    '只有未完成的 hop 或 CONTINUATION 可以触发续接，成功和长度终止等有自己的结尾。',
    '重复 token 的显式 CONTINUATION 立即停止。普通断流拿同一 token 只允许最多三次不前进重连。',
    '新 checkpoint 清掉上一段的原地重连计数和旧断流诊断，脚本测试最终输出 AB 并正常结束。',
  ],
  sourceFiles: [
    {
      id: 'ts-cap',
      path: 'packages/ai/src/protocols/gemini.ts',
      symbol: 'MAX_STREAM_RECONNECTS_WITHOUT_PROGRESS',
      lines: [28, 36],
      role: '针对同一 checkpoint 的重连上限',
    },
    {
      id: 'ts-continue',
      path: 'packages/ai/src/protocols/gemini.ts',
      symbol: 'needsContinuation',
      lines: [800, 886],
      role: '提取每段状态，按 token、finish 与错误决定重连',
    },
    {
      id: 'ts-repeat-test',
      path: 'packages/ai/test/provider/gemini.test.ts',
      symbol: 'stops when a continuation hop repeats its own start token',
      lines: [2274, 2291],
      role: '显式重复只发两次请求，分类 incomplete-stream',
    },
    {
      id: 'ts-eof-test',
      path: 'packages/ai/test/provider/gemini.test.ts',
      symbol: 'stops after three EOF reconnects',
      lines: [2322, 2348],
      role: '无终态的静默结束允许有限同 token 重连',
    },
    {
      id: 'ts-progress-test',
      path: 'packages/ai/test/provider/gemini.test.ts',
      symbol: 'resets the reconnect budget after a new checkpoint',
      lines: [2351, 2381],
      role: '跨 checkpoint 重置预算，并断言 AB 与 STOP',
    },
    {
      id: 'rust-hop',
      path: 'packages/ai-rs/crates/opencode-ai/src/protocols/gemini.rs',
      symbol: 'handle_hop_end',
      lines: [510, 625],
      role: 'Rust 在终止、断流和 token 推进之间独立决策',
    },
    {
      id: 'rust-repeat-test',
      path: 'packages/ai-rs/crates/opencode-ai-replay/tests/gemini_protocol.rs',
      symbol: 'stops_when_continuation_hop_repeats_start_token',
      lines: [1178, 1217],
      role: 'Rust 复查两请求序列和 incomplete stream',
    },
    {
      id: 'rust-eof-test',
      path: 'packages/ai-rs/crates/opencode-ai-replay/tests/gemini_protocol.rs',
      symbol: 'stops_after_three_eof_reconnects_without_advancing_token',
      lines: [1274, 1304],
      role: '静默未推进时断言共五个请求并返回 IncompleteStream',
    },
    {
      id: 'rust-progress-test',
      path: 'packages/ai-rs/crates/opencode-ai-replay/tests/gemini_protocol.rs',
      symbol: 'let stall',
      lines: [1308, 1362],
      role: 'Rust scripted replay 核对改变 checkpoint 后重新给预算',
    },
  ],
  sections: [
    {
      heading: '同一个 repeat 代表两种不同的事实',
      body: [
        '把每次 HTTP 响应称为一段。客户端在段内记录有效的 continuationToken、终止原因和可续接的断流错误。正常读取的 CONTINUATION 要求回来的 token 不同于发起该段的 token。显式重复会报 Provider/incomplete-stream，缺少 token 会报无效输出。若没有进入续写分支且这一段本身有网络错误，代码先抛出原错误。',
        '没有终态而遇到 EOF 或网络断流时，只要当前段确实得到 token，客户端可用它再次请求。TypeScript 测试合计五次请求。第一次不带 token，获得 repeat 后以它发起第一段续写，再做三次无进展重连。最后一段仍未推进，结果是 incomplete-stream，脚本里的正常响应从未被请求。连续回退期间的网络诊断保留最近一次断流信息。',
      ],
      evidence: [
        'ts-cap',
        'ts-continue',
        'ts-repeat-test',
        'ts-eof-test',
      ],
    },
    {
      heading: '换到 t2 后，t1 用掉的次数不该拖累它',
      body: [
        '跟踪真实的网络请求体比观察最终 summary 更准确。测试先消耗 t1 的无推进次数，下一次在同一个响应读到 A 与 t2，于是再次拥有 t2 的重连预算。随后一切收敛到文本 B 和 STOP，拼接结果是 AB。输出有新字符和 checkpoint 变更是独立的观测，计数以 token 判断，测试不要求每次 checkpoint 变化都输出字符。',
        'Rust 版也在 hop 尾比较新的 token 与发起请求的 token，维护 Resume 记录并保存最近断流诊断。Rust 的 scripted replay 对显式重复独立断言 token 序列和错误，再用连续 EOF 与新 checkpoint 用例检查预算。外层错误可标记 retryable，只是对其他调用层的分类，当前续写驱动已明确停止。',
      ],
      evidence: [
        'ts-progress-test',
        'rust-hop',
        'rust-repeat-test',
        'rust-eof-test',
        'rust-progress-test',
      ],
    },
  ],
  verification: {
    input: '脚本化 SSE：显式 CONTINUATION 重复 token、无终态 EOF 重复，以及从 t1 前进到 t2 后最终 STOP。',
    assertion: '显式重复共两请求并归 incomplete-stream；静默 EOF 共五请求后停止；推进夹具拼接 AB。',
    result: '静态核对同一 SHA 的 TypeScript 与 Rust 实现和各自 scripted 回归，未运行上游测试。',
    limit: '假传输无法证明真实 Gemini 的 token 生命周期、断线计费或外层自动重试有几次。',
  },
  invariants: [
    '无进展计数以当前 checkpoint 为单位。',
    '显式续写请求不能再使用该 hop 的起始 token。',
  ],
  engineeringChecklist: [
    '只改当前段 finishReason，比较同一个 token 在显式续写与静默 EOF 下的实际请求数。',
    '先消耗 t1 重连次数，然后在一个响应中推进至 t2，再观察 t2 能否完整使用预算。',
    '将请求序列断言与输出拼接断言并列，排除恰好文本正确、实际却多发请求的情况。',
  ],
};

export default article;
