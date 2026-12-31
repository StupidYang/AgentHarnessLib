import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'opencode-mcp-early-list-notification',
  repo: 'anomalyco/opencode',
  repoUrl: 'https://github.com/anomalyco/opencode',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: 'c53fb1b40b37d924e35dc1fc4ebb65afa4ecd104',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: 'MCP 启动之间的两道空隙：连接要不要重开，目录变更会不会丢？',
  subtitle: '协议协商失败与目录消费者尚未就绪，需要不同的恢复状态',
  difficulty: '进阶',
  readMinutes: 11,
  oneLiner: 'Agent 启动一个 MCP 服务后，先要协商协议，再列工具并注册变更处理器。此时有两类容易误以为“已经连上”的竞态：第一种是子进程把迟到的探测当成握手，后续 initialize 失败。第二种是工具目录已经在变，但消费者尚未注册。',
  keyFindings: [
    'stdio 的兼容回退可以关掉失败传输，再用新进程和更明确的协议选项启动。已选 legacy 或共享无 roots 的入口有不同的重开责任。',
    '通知只需要留下某类目录待刷新这一事实。早到的多个事件由 Set 合并，首次注册消费一次。',
    '测试分别观测握手日志顺序和回调次数，不以 connected 或空列表代替工具可用性的证据。',
  ],
  sourceFiles: [
    {
      id: 'stdio-close',
      path: 'packages/core/src/mcp/client.ts',
      symbol: 'transport.close',
      lines: [577, 581],
      role: '握手失败先关掉原 transport',
      commitSha: '5dc83574deeb49785a4afafb1b350a268b852b58',
    },
    {
      id: 'stdio-restart',
      path: 'packages/core/src/mcp/client.ts',
      symbol: 'spawn(protocol)',
      lines: [637, 669],
      role: '按目标类型、协议配置与协商错误决定新进程版本',
      commitSha: '5dc83574deeb49785a4afafb1b350a268b852b58',
    },
    {
      id: 'late-fixture',
      path: 'packages/core/test/mcp/fixture/late-discovery.ts',
      symbol: 'discovered',
      lines: [6, 41],
      role: '模拟迟到探测与重复 initialize 的不同服务器应答',
      commitSha: '5dc83574deeb49785a4afafb1b350a268b852b58',
    },
    {
      id: 'fresh-process-test',
      path: 'packages/core/test/mcp/quirks.test.ts',
      symbol: 'a stdio server gets a fresh process',
      lines: [432, 456],
      role: '核对共享、私有、现代与 legacy 的 handshake 轨迹',
      commitSha: '5dc83574deeb49785a4afafb1b350a268b852b58',
    },
    {
      id: 'pending-category',
      path: 'packages/core/src/mcp/client.ts',
      symbol: 'missed',
      lines: [425, 443],
      role: '在 listener 注册前按资源类别合并通知',
    },
    {
      id: 'listener-install',
      path: 'packages/core/src/mcp/client.ts',
      symbol: 'onToolsChanged',
      lines: [1172, 1187],
      role: '工具、提示、资源分别注册各自处理器',
    },
    {
      id: 'early-notification-test',
      path: 'packages/core/test/mcp/list-changed.test.ts',
      symbol: 'replays a tool list change announced before a handler is registered',
      lines: [76, 111],
      role: '服务器先发通知再回空列表，晚注册时只回调一次',
    },
    { id: 'resource-generation', commitSha: '9a92779497f329db426937d3cb5ecadc4bb0977b', path: 'packages/core/src/mcp/client.ts', symbol: 'class ResponseCache', lines: [419, 440], role: '资源与模板列表按启动代写缓存' },
    { id: 'old-resource-test', commitSha: '9a92779497f329db426937d3cb5ecadc4bb0977b', path: 'packages/core/test/mcp/resource-cache.test.ts', symbol: 'keeps an old list out of the cache', lines: [51, 81], role: '新旧查询交错，两者自身结果与共享命中区分' },
    { id: 'refresh-lock', commitSha: 'c96299ae8ba4288dfb131e9e5d7ca09725a943af', path: 'packages/core/src/mcp/connection.ts', symbol: 'relist', lines: [179, 232], role: '每类目录刷新依次执行，提交检查当前连接' },
    { id: 'reconnect-refresh', commitSha: 'c96299ae8ba4288dfb131e9e5d7ca09725a943af', path: 'packages/core/src/mcp/connection.ts', symbol: 'invalidateResources', lines: [390, 402], role: '工具刷新后再失效资源列表与通知 holder' },
    { id: 'resource-retry-test', commitSha: 'c96299ae8ba4288dfb131e9e5d7ca09725a943af', path: 'packages/core/test/mcp/resource-cache.test.ts', symbol: 'retries failed templates after reconnect', lines: [27, 49], role: '旧目录不复用，资源列表与失败模板按各自周期缓存' },
    { id: 'slot-failure', commitSha: '09dfb83c19f82aed263d667acaa94343b61feee4', path: 'packages/core/src/mcp/pool.ts', symbol: 'slot.failure = failure', lines: [261, 278], role: '记录共享失败并通知当前 holder' },
    { id: 'reconnect-auth', commitSha: '09dfb83c19f82aed263d667acaa94343b61feee4', path: 'packages/core/src/mcp/pool.ts', symbol: 'outcome.slot.failure', lines: [381, 429], role: '重新列工具后复查共享连接，并返原认证失败' },
    { id: 'reconnect-auth-test', commitSha: '09dfb83c19f82aed263d667acaa94343b61feee4', path: 'packages/core/test/mcp/pool.test.ts', symbol: 'reports a shared auth refusal', lines: [192, 225], role: '一方拒绝、另一方目录读取挂起，核对两边结算和一次 discovery' },
  ],
  sections: [
    {
      heading: '第一次握手可能改变服务器端进程状态',
      body: [
        '假设 auto 探测超时，随后在同一进程里发 initialize。慢服务可先读到探测并据此选择模式，再将 initialize 当重复请求。这时在原进程重发相同请求只会碰到它已经进入的状态。OpenCode 连接失败时先关闭传输，再按失败类型决定是否运行一份新 stdio 进程。',
        'auto 遇到 UnsupportedProtocolVersionError 按服务端声明选择现代或 legacy；识别到 ProtocolError 时新进程选 legacy；遇到连接关闭或 era negotiation 失败也有特定回退分支。已固定现代版本时，只有对应协商错误会按同一固定版本重开。已明确 legacy 或共享 roots=false 的这一层不擅自重试，共享协商失败交给 Location 的私有连接。',
        '慢启动夹具比较协商请求的日志。私有现代例先是 private、initialize，再是 private。dual 例最后改成 initialize，源码的回退分支为它选择 legacy。池化例先记录 shared、initialize，再进入私有序列。固定现代例只记录两次 private 探测。',
      ],
      evidence: [
        'stdio-close',
        'stdio-restart',
        'late-fixture',
        'fresh-process-test',
      ],
    },
    {
      heading: '握手完成了，目录变动仍可能先于消费者',
      body: [
        '在另一固定版的内存传输夹具里，服务器收到首个 tools/list，先发送 tools/list_changed，再返回空列表。客户端在 SDK 的回调初始化时已能接收变更，但工具列表消费者到 `connection.tools()` 返回以后才注册。旧监听器位置此时还没有业务回调可运行。',
        '库给 tools、prompts、resources 各准备了一个默认函数，将未交付种类记入 Set。注册对应监听时先替换函数，再删除并消费该种类的旧标志。测试注册后计数是一，换第二个监听器计数还是一。通知只表达目录可能变化，仍需消费者重新读取目录，且 Set 无法还原每一次细粒度事件。',
      ],
      evidence: [
        'pending-category',
        'listener-install',
        'early-notification-test',
      ],
    },
    {
      heading: '同一共享连接能重用，旧资源列表不能继续信任',
      body: [
        '9a927794 中，延长到十分钟的 responses 缓存使一份旧列表很容易熬过短暂断开。重新连接时更新资源目录缓存代并清已有 resources/list 与 resources/templates/list。异步读取带上启动时捕获的代；旧请求仍可拿到 list1，但其完成回调不能把它写回供另一工作区读取。测试让 list1 在刷新前后两种时序先后返回，下一次查询仍取 list2，列表查询只发两次。',
        'c96299ae 把重连 refresh 搬到 connection 层。相同目录种类依次刷新，慢网络调用在生命周期锁之外执行，返回后仅在当前 client 未换时持锁写结果。tools 重新读取成功才走后续 resource 失效和通知，并调度 prompts 和 skills 更新。两个 holder 的资源与模板请求各自缓存：模拟模板第 2 次失败时列表 list2 保留，另一 holder 重试只新增模板请求，最终列表 2 次、模板 3 次。',
      ],
      evidence: ['resource-generation', 'old-resource-test', 'refresh-lock', 'reconnect-refresh', 'resource-retry-test'],
    },
    {
      heading: '工具列表等不到回应，认证拒绝仍要结算另一条请求',
      body: [
        '09dfb83c 的 pooling 让多个工作区共用一个连接。B 开始重新列工具，服务端故意挂住 tools/list。此时 A 另做 tools/call 收到 401。池把原失败保存在 slot，断开共享连接、通知已持有者；B 的重连等刷新结束后发现连接已撤销，就使用 slot 保存的 needs_auth，而不是宣布 connected。',
        '回归在释放 tools/list 门闩前先等待 A 进入 needs_auth 且工具调用失败，随后放行并核 B 同状态，服务器 discovery 仍只发生一次。这里的保证是状态传播与请求收敛，没有真实认证登录或凭据交换。',
      ],
      evidence: ['slot-failure', 'reconnect-auth', 'reconnect-auth-test'],
    },
  ],
  verification: {
    input: "模拟 stdio 协商失败，并在首次 tools/list 回复前发变更通知。另把旧资源读、模板读取失败和某一 holder 的认证拒绝分别插入重连。",
    assertion: "比较握手后进程、shared/private 与连接状态，初次通知仅消费一次，重复注册不增加次数。旧读仍返回原调用者但不能回填共享目录，失败模板重试不重读资源。重列被另一 holder 的认证拒绝打断后，两方都进入 needs_auth，discovery 一次。",
    result: "对照各固定版源码及测试断言，未运行上游用例。",
    limit: "未验证生产 MCP 服务、真实 OAuth、协商的外部副作用或工具调用重试。早到通知的计数和缓存刷新是独立回归。",
  },
  invariants: [
    '重开连接是协商阶段有条件的决策，通知回放在相应连接对象内按类别合并。',
    '连接成功与目录可用分别拥有独立的观测断言。',
  ],
  evolutionLog: [
    {
      date: '2026.12.31',
      ref: '9a927794 / c96299ae',
      url: 'https://github.com/anomalyco/opencode/commit/9a92779497f329db426937d3cb5ecadc4bb0977b',
      change: '增加共享缓存重连代和刷新提交顺序，保留初始列表通知的基线。',
    },
    {
      date: '2026.12.31',
      ref: '09dfb83c',
      url: 'https://github.com/anomalyco/opencode/commit/09dfb83c19f82aed263d667acaa94343b61feee4',
      change: '共享连接在重列过程中发生认证拒绝时，保留失败给正在加入的工作区。',
    },
  ],
  engineeringChecklist: [
    '让假服务在 discover 与 initialize 两次消息之间改变状态，查看回退到新进程后第一个实际收到的请求。',
    '先让服务返回 tools/list 前发通知，再分别比较一次及两次回调注册的计数。',
    '用测试输出明确区分共享连接的失败、私有连接重开和业务目录刷新。',
    '让过期读最后完成，分别观察原请求返回与另一 holder 下一次拿到的 cache。',
    '在 B 的 tools/list 停住时让 A 的 tools/call 返回 401，核对最终两份 needs_auth 和 discovery 数。',
  ],
};

export default article;
