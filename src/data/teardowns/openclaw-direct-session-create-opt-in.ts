import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-direct-session-create-opt-in',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'sandbox',
  commitSha: '1d192703af089e713df2414981e343d5f0578b05',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: 'OpenClaw 打开直接创建会话后，旧子会话的工具权限怎么变',
  subtitle: '网关入口的默认关闭与子会话已持久化的权限各有依据',
  domain: '权限与审批',
  mechanisms: ['权限继承', '参数校验'],
  scenarios: ['限制操作权限', '工具不可用'],
  difficulty: '进阶',
  readMinutes: 3,
  oneLiner: 'Gateway 管理员把 sessions_create 明确加入允许名单后，新入口可以看到工具。早先按原政策创建的子会话还要读取当时保存的能力限制。',
  keyFindings: [
    '通过 Gateway 直接调用创建工具需要配置 opt-in，再进入参数校验和其余授权。',
    '会话级拒绝规则在创建时保存。全局配置放开后仍需应用子会话持久化的工具政策。',
  ],
  sourceFiles: [
    {
      id: 'deny',
      path: 'src/security/dangerous-tools.ts',
      symbol: 'DEFAULT_GATEWAY_HTTP_TOOL_DENY',
      lines: [5, 21],
      role: '网关默认关闭的直接工具列表',
    },
    {
      id: 'ws',
      path: 'src/gateway/tools-invoke-session-policy.test.ts',
      symbol: 'blank independent session brief',
      lines: [10, 39],
      role: '相同管理员身份与参数对照两种配置',
    },
    {
      id: 'inherited',
      path: 'src/gateway/tool-resolution.test.ts',
      symbol: 'preserves visible session restrictions',
      lines: [295, 346],
      role: '旧会话与新建受限会话的继承差异',
    },
  ],
  sections: [
    {
      heading: '管理员的空任务输入能检验请求停在哪一层',
      body: [
        '测试给 Gateway 工具调用相同的管理员身份，并传入空白任务。默认配置时 sessions_create 返回 tool unavailable；显式允许后，同一请求进入工具校验，报 message must not be blank。这个例子把两类失败放在相同入口对照，观察边界无需实际创建新会话。',
      ],
      evidence: [
        'deny',
        'ws',
      ],
    },
    {
      heading: '后续放开 Gateway 不重写已存子会话的限制',
      body: [
        '另一回归在 Gateway 只开启 sessions_spawn 时创建测试政策，并确认继承拒绝包含 sessions_create。测试同时准备一份历史会话条目，其既有拒绝只含 sessions_send。管理员后来全局加入 sessions_create，新入口可见工具，受限子会话仍看不到它。历史条目有可用的创建工具，两种会话都受相应已存的消息发送限制。',
      ],
      evidence: [
        'inherited',
      ],
    },
  ],
  verification: {
    input: '同一 Gateway 管理员发送空白创建任务，随后切换允许名单并打开两种历史子会话。',
    assertion: '默认停在工具可用性，开启后进入参数检查。子会话继续应用各自继承限制。',
    result: '静态追踪默认拒绝项、WebSocket 入口断言和会话工具解析测试。',
    limit: '未运行测试，空任务测试只验证抵达参数校验，没有创建有效的真实会话。',
  },
  invariants: [
    '入口放开后仍按当前会话的已存策略解析可用工具。',
  ],
  engineeringChecklist: [
    '使用相同身份和请求区分入口未开放与参数校验失败。',
    '准备创建时间不同的会话条目，逐一比对已落盘的 deny 策略和当前显示的工具。',
  ],
};

export default teardown;
