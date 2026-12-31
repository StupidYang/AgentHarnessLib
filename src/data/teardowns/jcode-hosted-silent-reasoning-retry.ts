import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'jcode-hosted-silent-reasoning-retry',
  repo: '1jehuang/jcode',
  repoUrl: 'https://github.com/1jehuang/jcode',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: '69abf85968aa9bc2d136424d342fd1fccfe3f25c',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'jcode 已经执行过工具，下一次推理过载时能否安全重试？',
  subtitle: '跟踪一次时钟调用之后的流式响应，找出网关把事件交给 Agent 的那一刻。',
  domain: '模型路由',
  mechanisms: ['重试与退避', '流式合并', '结果校验'],
  scenarios: ['模型请求失败', '流式输出不完整'],
  difficulty: '进阶',
  readMinutes: 5,
  oneLiner: '时钟已经返回，模型刚打开一个空推理项就报过载。jcode 暂存这段开场事件，让失败的尝试可以丢弃，同时保留上一轮工具结果。',
  keyFindings: [
    '重试范围是当前推理请求。重跑整个网关回合可能再次执行工具。',
    '收到首个非准备事件时，预读函数把暂存事件和余下的流一起交出，之后的错误不再由这次预读处理。',
    '只有准备事件也会消耗尝试次数。即使一直没有可见输出，重试仍有上限。',
    '另一组网关测试中，工具完成后丢失 worker 绑定会返回 409，并提醒用户先检查工作区。',
  ],
  sourceFiles: [
    { id: 'binding', commitSha: '64e822375701f01829f56771a573b5b556a8e78b', path: 'crates/jcode-serverless/src/gateway/turns/guidance.rs', symbol: 'login_conflict', lines: [47, 88], role: '识别绑定丢失，根据已执行工作标记选择恢复提示' },
    { id: 'binding-test', commitSha: '64e822375701f01829f56771a573b5b556a8e78b', path: 'crates/jcode-serverless/src/gateway/turns/worker_rejection_tests.rs', symbol: 'lost_worker_binding_is_a_conflict_even_after_a_tool_completed', lines: [141, 223], role: '模拟写工具完成前后两种失败，对照响应、日志与错误摘要' },
    { id: 'attempt', path: 'crates/jcode-app-core/src/serverless_runtime/native_transport.rs', symbol: 'complete', lines: [18, 82], role: '区分可恢复错误、配额重置与次数耗尽，控制退避' },
    { id: 'accept', path: 'crates/jcode-app-core/src/serverless_runtime/native_transport.rs', symbol: 'preflight', lines: [84, 152], role: '本次尝试私有的暂存区，以及返回 Accepted 的位置' },
    { id: 'classify', path: 'crates/jcode-app-core/src/serverless_runtime/native_transport.rs', symbol: 'is_setup', lines: [154, 183], role: '按事件类型、摘要内容和提供方分类' },
    { id: 'budget', path: 'crates/jcode-app-core/src/serverless_runtime/native_transport.rs', symbol: 'empty_reasoning_does_not_bypass_the_inference_retry_budget', lines: [246, 301], role: '模拟连续过载，核对错误类型和提供方调用总数' },
    { id: 'cases', path: 'crates/jcode-app-core/src/serverless_runtime/native_transport.rs', symbol: 'setup_stops_at_reasoning_content_or_a_native_action', lines: [303, 320], role: '对照非空推理和原生动作' },
    { id: 'clock', path: 'crates/jcode-app-core/src/serverless_runtime/live_routes_tests.rs', symbol: 'byok_gateway_retries_overload_after_clock_without_replaying_tool', lines: [650, 796], role: '网关测试构造三次响应，检查事件顺序、失败数据隔离和保存结果' },
  ],
  sections: [
    {
      heading: '一个网关回合，三次模型响应',
      body: [
        '先看网关测试。第一次模型响应要求调用 `clock`，工具已经执行完毕。第二次模型响应打开又关闭了一个没有摘要的推理项，接着报过载。第三次响应才给出答案 `recovered`。',
        '如果从用户输入开始重跑，时钟可能读出另一个时间。如果收到任意事件就放弃重试，第二次响应里的空标记又会让用户白等。要选对重试范围，需要知道当前这次推理有没有把内容或动作交给下游。',
      ],
      evidence: ['clock', 'attempt'],
    },
    {
      heading: '分界线是第一条必须交给下游的事件',
      body: [
        '`preflight` 先读流，错误事件直接转成失败。其余事件交给 `is_setup` 分类。推理开始、结束、空字符串增量都能暂存。OpenAI 推理项即便带着加密状态，只要摘要各项都为空，也能留在暂存区。',
        '把空增量换成一个非空的 `summary`，判定就变了。即使界面不展示推理，代码也会接收这条流。原生的 `clock_call` 和未知动作同样结束预读，所以只检查“有没有显示文字”会漏掉工具。',
        '函数先把这条分界事件也放进数组，再用 `iter(setup).chain(stream)` 把数组接到剩余流之前。下游能按顺序读到完整前缀。若在交出之前报错，本次调用的局部数组随失败丢弃，下一次尝试从空数组开始。',
      ],
      evidence: ['accept', 'classify', 'cases'],
    },
    {
      heading: '还没交出去，也要检查错误和次数',
      body: [
        '`complete` 收到预读失败后先检查配额重置时间，带有这一信息的错误直接返回。其余错误需要通过瞬时故障判定或可恢复限流判定，才有机会等待后重试。达到 `MAX_ATTEMPTS` 就结束，等待期间取消回合也会取消后续重试。',
        '上游用一个始终发送空推理再过载的模拟提供方，检查请求总次数恰好等于上限。这个断言能抓住一种隐蔽的错误：把每次推理开始都当成成功，从而反复重置重试计数。',
      ],
      evidence: ['attempt', 'budget'],
    },
    {
      heading: '只检查最终答案，会漏掉两种故障',
      body: [
        '网关测试把事件归纳为 `start → exec → done → retry`。只有一组工具执行记录，重试发生在工具完成之后。测试还检查返回流里找不到被丢弃的推理 ID 和加密状态，并确认保存的回合答案与返回值一致。',
        '把这个测试移植到写入类工具时，还应在工具服务端统计真实写入次数。网关只发出一组进度事件，无法单独证明外部服务只写入一次。',
      ],
      evidence: ['clock'],
    },
    {
      heading: '对照案例：写入完成后丢失 worker 绑定',
      body: [
        '换到另一份固定提交 `64e8223` 的网关测试。这里模拟的是设备不再绑定当前会话，不能把它当成前面那次过载的下一步。测试让执行器报同一个绑定错误，唯一区别是报错前有没有发出一次成功的 `ToolDone`，其中工具 ID 为 `write`，输出为 `applied`。',
        '两组都返回 `409 Conflict`，都建议重新连接。只看状态码就会错过重要区别。提示函数 `login_conflict` 在去掉 `HOSTED_NO_REPLAY` 前缀前先记住它是否存在。若有这个标记，提示会要求继续之前先检查对话和工作区，避免把已经生效的写操作再做一遍。',
        '测试同时检查响应、回合日志和用量摘要。已完成工具的分支要求三处各保留一个禁止重放标记，停止原因是 `CommittedWork`，错误分类器也不能建议自动切换。这里的工具完成事件是模拟的，测试没有写入真实文件。',
        '设计重试策略时，把“这次推理是否交出过事件”和“这个回合是否已经产生副作用”分开记录。前者决定能否丢弃本次响应前缀，后者限制从哪里恢复。即使前者允许重试，也不能据此重跑整个回合。',
      ],
      evidence: ['binding', 'binding-test', 'accept', 'clock'],
    },
  ],
  verification: {
    input: '先调用时钟，再返回空推理和过载，最后返回 recovered。另用持续过载的模拟提供方耗尽预算。',
    assertion: '时钟只出现一次执行序列，拒绝的推理状态没有外泄，保存结果与响应相同。持续过载时请求次数等于 MAX_ATTEMPTS。',
    result: '静态核对 69abf85 的预读、重试循环及次数断言。另在 64e8223 对照有无工具完成事件的绑定失败，两者均为 409，只有前者要求保留禁止重放标记。',
    limit: '未运行 Rust 测试或真实网关。这里只说明当前预读循环的处理范围，交出响应流后的恢复策略需另查调用方。',
  },
  invariants: [
    '已接受的流必须连同首个非准备事件一起交出，被拒绝的尝试不能向后续响应混入推理状态。',
    '每次预读失败都受当前推理的尝试上限约束，不能因空推理事件重新计数。',
  ],
  evolutionLog: [
    {
      date: '2026.12.24',
      ref: '合并 T-275 (64e8223)',
      url: 'https://github.com/1jehuang/jcode/commit/64e822375701f01829f56771a573b5b556a8e78b',
      change: '原独立文章改为绑定丢失的对照案例，保留原提交及旧链接。',
    },
    {
      date: '2026.12.22',
      ref: 'T-277 (69abf85)',
      url: 'https://github.com/1jehuang/jcode/commit/69abf85968aa9bc2d136424d342fd1fccfe3f25c',
      change: '【T-277 首次建立】拆解 jcode「流只有不可见的推理进度时，过载重试还能留在本轮吗？」的固定提交实现与对照测试边界（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: 'T-277-E1 (69abf85)',
      url: 'https://github.com/1jehuang/jcode/commit/69abf85968aa9bc2d136424d342fd1fccfe3f25c',
      change: '纠正原文将错误格式化函数当作重试判定的误引，补齐预读、事件分类、次数限制和网关测试断言。',
    },
  ],
  engineeringChecklist: [
    '模拟写入完成后断开绑定，核对用户提示、日志和错误摘要是否一致保留禁止重放标记。',
    '分别注入空摘要、非空摘要和原生工具动作，记录预读何时结束。',
    '对照工具执行次数、重试顺序和最终响应，搜索失败尝试独有的标记。',
    '持续返回过载，验证达到次数上限后没有新请求。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'evals-and-verification'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
