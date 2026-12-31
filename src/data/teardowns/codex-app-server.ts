import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'codex-app-server',
  repo: 'openai/codex',
  repoUrl: 'https://github.com/openai/codex',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: 'ec746e0366ab26dae37f3a24d46fc081238e4c05',
  analyzedDate: '2026.12',
  sortOrder: 20261200,
  title: 'Codex App Server 收到两个请求，哪些需要排队？',
  subtitle: '从协议声明追踪到队列键与访问模式',
  domain: '任务调度',
  mechanisms: ['队列调度', '并行派发'],
  scenarios: ['任务排队与阻塞'],
  difficulty: '入门',
  readMinutes: 2,
  oneLiner: '同一个客户端可以操作两个线程，也可以连续写同一个进程。排查等待时间，要先看请求声明的资源范围。',
  keyFindings: ['全局范围还区分普通操作和共享读取。', '无作用域时直接通过 `tokio::spawn` 启动处理任务。', '入队代码无法保证不同键的请求一定同时执行。'],
  sourceFiles: [
    {
      path: 'codex-rs/app-server-protocol/src/protocol/common.rs',
      symbol: 'ClientRequestSerializationScope',
      role: '资源范围与共享读取类型',
      id: 'ref-1',
      lines: [132, 146],
    },
    {
      path: 'codex-rs/app-server/src/message_processor.rs',
      symbol: 'serialization_scope',
      role: '队列键与直接启动请求的分支',
      id: 'ref-2',
      lines: [1129, 1178],
    },
  ],
  sections: [
    {
      heading: '谁与谁共享资源？',
      body: [
        '如果只用一把全局锁，线程 A 的慢操作会拖住无关的线程 B。仅按客户端 ID 排队也无法表达两个不同进程的区别。',
        '协议枚举把线程、进程、文件监听分别映射到相应标识。全局范围还区分普通操作和共享读取。',
      ],
      evidence: ['ref-1'],
    },
    {
      heading: '无作用域的请求去哪里？',
      body: [
        '处理器调用 `serialization_scope()`。若有值，就把连接 ID 与作用域交给 `from_scope`，再将生成的键和访问方式传给 `enqueue`。',
        '无作用域时直接通过 `tokio::spawn` 启动处理任务。',
      ],
      evidence: ['ref-2'],
    },
  ],
  verification: {
    input: '一个请求声明线程范围，另一个请求未声明串行范围。',
    assertion: '前者进入 enqueue，后者通过独立任务直接执行。',
    result: 'ec746e03 中对照作用域枚举与处理器两个分支，未测量队列延迟。',
    limit: '本次未运行上游测试。入队代码无法保证不同键的请求一定同时执行。',
  },
  invariants: ['收到请求的连接与请求操作的资源是不同维度。'],
  evolutionLog: [
    {
      date: '2026.12.03',
      ref: 'ec746e0',
      url: 'https://github.com/openai/codex/commit/ec746e0366ab26dae37f3a24d46fc081238e4c05',
      change: '基准拆解：记录多传输接入、细粒度 `ClientRequestSerializationScope`、双通道防阻塞与字段级实验 API 门控。',
    },
    {
      date: '2026.12.09',
      ref: 'PR #65730 / #66206',
      url: 'https://github.com/openai/codex/pull/65730',
      change: '【T-04-E1 演进】确保仅在 `initialize` 成功固化通知过滤策略后才注册连接参与广播（避免初始化并发窗口漏发被屏蔽事件，且不影响未过滤客户端）；并行审批按独立 `RequestId` 句柄绑定回调，反序答复不串投，撤回/解决后重连不重放。',
    },
    {
      date: '2026.12.15',
      ref: 'PR #67933 / #68030 / #68012',
      url: 'https://github.com/openai/codex/pull/67933',
      change: '【T-04-E2/E3/E4 演进】沙箱外重试分配独立 `sandbox-retry:*` 审批 ID 防迟答旧审批串单，被拒/启动失败保留原退出码与 `Command denied by sandbox`（#67933）；新增 `realtime_history_recovery_required()` 区分未知关闭（须先重载、暂停新输入，已接受回合可能仍在跑）与握手失败（无需重载）（#68030）；重复 `Ready` 仅失效策略缓存、同环境/同 `cwd`/同连接下保留 MCP 缓存，切换环境或 `cwd` 时失效（#68012）。',
    },
    {
      date: '2026.12.17',
      ref: '16dc7ef',
      url: 'https://github.com/openai/codex/commit/16dc7ef1e1e334790a685683969d64c4190d66e7',
      change: '【T-04-E5 演进】区分工具输出、委派与自动化输入种类：核心队列按 `TurnInputMode` 校验允许载荷，自动化记录标为 `FunctionCallOutputKind::Automation`，`turn/start` 仅允许外部 `toolOutput.kind = "toolResult"` 并拒绝 `"delegation"` / `"automation"`。',
    },
    {
      date: '2026.12.24',
      ref: '审校 ec746e03',
      url: 'https://github.com/openai/codex/commit/ec746e0366ab26dae37f3a24d46fc081238e4c05',
      change: '队列接收键和访问模式，不能假定同一个客户端的所有操作都串行。',
    },
  ],
  engineeringChecklist: ['对照两个线程的请求，记录各自的资源范围与队列键。', '检查无作用域的请求是否走直接启动路径，把队列等待与处理耗时分开。'],
  relatedLessonIds: ['agent-loop-protocol', 'background-tasks', 'full-nano-codex'],
  relatedArticleIds: ['openai-unlocking-codex', 'openai-codex-platform'],
};

export default teardown;
