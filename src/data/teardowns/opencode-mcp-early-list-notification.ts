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
  readMinutes: 8,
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
  ],
  verification: {
    input: '慢启动 stdio 服务返回不支持版本或重复 initialize；另在首次 tools/list 回复前发工具变更通知。',
    assertion: '比较新进程握手日志、hub shared/private 选择及连接状态。首个工具回调计数为一，重复注册仍为一。',
    result: '仅静态核对两个固定提交中的实现与测试，未执行上游用例。',
    limit: '这些测试不验证生产 MCP 服务、工具目录已更新、工具调用重试或协商期间的外部副作用。',
  },
  invariants: [
    '重开连接是协商阶段有条件的决策，通知回放在相应连接对象内按类别合并。',
    '连接成功与目录可用分别拥有独立的观测断言。',
  ],
  engineeringChecklist: [
    '让假服务在 discover 与 initialize 两次消息之间改变状态，查看回退到新进程后第一个实际收到的请求。',
    '先让服务返回 tools/list 前发通知，再分别比较一次及两次回调注册的计数。',
    '用测试输出明确区分共享连接的失败、私有连接重开和业务目录刷新。',
  ],
};

export default article;
