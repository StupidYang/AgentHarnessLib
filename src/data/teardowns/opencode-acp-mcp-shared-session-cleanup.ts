import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'opencode-acp-mcp-shared-session-cleanup',
  repo: 'anomalyco/opencode',
  repoUrl: 'https://github.com/anomalyco/opencode',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: '696f56c3df0c5dff0647545213cf7522bbe17113',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '关闭一个 ACP 会话，在哪些情况下可以注销共享 MCP？',
  subtitle: '最后一位持有者、目录归一化和增删串行化',
  domain: 'MCP与外部协议',
  mechanisms: ['锁与租约', '资源回收', '补偿清理'],
  scenarios: ['并发写入冲突', '环境启动或退出'],
  difficulty: '专家',
  readMinutes: 7,
  oneLiner: '会话 A 在 /workspace 注册 tools 与 docs，会话 B 在 /workspace/ 也注册 tools，另一个目录也有 docs。关 A 时要删当前目录的 docs，tools 应留到 B 也关闭。若注销请求还没返回时新的会话进来，添加和删除还得共用同一把锁。',
  keyFindings: [
    '登记表按 ACP 会话记录配置和注册情况，实际 MCP 删除以归一化目录和服务器名判断还有没有其他持有者。',
    '添加与注销共用目录级许可。旧 DELETE 发出后未结束时，新会话可以开始创建，但实际 PUT 需要等。',
    'Location shutdown 会清空客户端登记痕迹，需求配置仍可用于下次重新建立，后续 close 不再删已被关停位置的服务器。',
  ],
  sourceFiles: [
    {
      id: 'add-registration',
      path: 'packages/cli/src/acp/sessions.ts',
      symbol: 'registerMcp',
      lines: [184, 211],
      role: '在目录锁内按会话记住注册成绩，并在失败时回滚',
    },
    {
      id: 'last-owner',
      path: 'packages/cli/src/acp/sessions.ts',
      symbol: 'unregisterMcp',
      lines: [213, 246],
      role: '移除会话后按目录和名字检查其他已注册者',
    },
    {
      id: 'shutdown-state',
      path: 'packages/cli/src/acp/sessions.ts',
      symbol: 'const shutdown',
      lines: [137, 144],
      role: 'Location 停止时清空 registered，配置仍保留',
    },
    {
      id: 'restore-registration',
      path: 'packages/cli/src/acp/sessions.ts',
      symbol: 'restoreMcp',
      lines: [337, 342],
      role: '存在未登记配置时重新调用注册入口',
    },
    {
      id: 'shared-owners-test',
      path: 'packages/cli/test/acp/session.test.ts',
      symbol: 'removes a closed session\'s MCP servers once no session',
      lines: [206, 224],
      role: '斜杠两种目录共用 tools，另一个目录的 docs 独立',
    },
    {
      id: 'close-errors-test',
      path: 'packages/cli/test/acp/session.test.ts',
      symbol: 'does not remove MCP servers for a location that has shut down',
      lines: [236, 278],
      role: '失败加载、删除错误、位置关闭分别观察 close 和 DELETE',
    },
    {
      id: 'directory-lock',
      path: 'packages/cli/src/acp/sessions.ts',
      symbol: 'mcpLock',
      lines: [70, 79],
      role: '为归一化目录建立单许可锁',
    },
    {
      id: 'serialized-add-remove',
      path: 'packages/cli/test/acp/session.test.ts',
      symbol: 'waits for an in-flight MCP removal',
      lines: [280, 321],
      role: '旧 DELETE 挂起时等待新会话创建，解锁后核对方法序列',
    },
  ],
  sections: [
    {
      heading: '会话各自维护需求，目录才是删除判定范围',
      body: [
        '关闭 A 时先在本地表里移除 A 的条目和 MCP 记录，关闭该 scope，再检查候选注销列表。对 tools，B 的目录经过 resolve 后与 A 相同，且已经注册这个名字，所以保持。另一目录只持有 docs，不会阻止删除 /workspace 中的 docs。随后关闭 B，/workspace 的 tools 没有持有者，发对应 DELETE。测试对照两次关闭后精确的名称和目录列表。',
        '登记阶段逐项跟踪配置。单项 add 失败时回滚那一项标记，加载会话整体失败时会清理已成功登记的项目。若目标 Location 已经关停，只清掉本地的已注册列表，保留原配置供恢复时重加；此后 close 不会再对这批条目发 DELETE。另一测试令 DELETE 返回 500，close 仍返回成功，单凭这个返回值无法确认底层清理。',
      ],
      evidence: [
        'add-registration',
        'last-owner',
        'shutdown-state',
        'restore-registration',
        'shared-owners-test',
        'close-errors-test',
      ],
    },
    {
      heading: '把等待中的 DELETE 和新的 add 放进同一交错',
      body: [
        '若两个 HTTP 方法可并行，旧会话判断自己是最后一位后发出 DELETE，新会话注册成功，再由旧 DELETE 把它移走。共享目录锁将检查持有者与发出注销放入同一排队范围，新注册也以相同的 normalize 后目录请求许可。',
        '回归故意暂停旧 DELETE，直到新会话的创建请求已经到达。此时记录日志仍只有初次 PUT。释放门闩后两条会话请求结束，日志正好为 PUT、DELETE、PUT。这个结果描述客户端发送注册的顺序，fake wire 本身没有拉起真实 MCP 进程。',
      ],
      evidence: [
        'directory-lock',
        'serialized-add-remove',
      ],
    },
  ],
  verification: {
    input: '构造三个会话及 slash 变体目录，另让 DELETE 停在可控门闩上，开始创建同目录新会话。',
    assertion: '第一次关闭只删除 /workspace 的 docs，第二次才删 tools。并发用例中 PUT、DELETE、PUT 顺序不被新会话打乱。',
    result: '仅静态核对固定版 TypeScript 实现和 fake wire 回归断言，未运行上游测试。',
    limit: '未运行真实 MCP 服务，未验证节点外进程是否关闭或 DELETE 失败后由服务端如何兜底。',
  },
  invariants: [
    '共享判断范围由归一化目录加服务器名确定。',
    '只有仍登记该服务器的同目录会话才阻止注销。',
    '同目录的 add 和 remove 共用一个许可。',
  ],
  engineeringChecklist: [
    '创建 /workspace 与 /workspace/ 两份登记，对比第一次和最后一次 close 的删除列表。',
    '等待 fake DELETE 开始后，再确认新的 session/create 请求进入，独立检查 PUT 尚未到达服务。',
    '收到 Location shutdown 再发 close，断言先前清空的注册不会重复 DELETE。',
  ],
};

export default article;
