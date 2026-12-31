import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'jcode-mcp-shared-discovery',
  repo: '1jehuang/jcode',
  repoUrl: 'https://github.com/1jehuang/jcode',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: '5103e0fed30f60d2395d3674b8a0e69cfcc47e31',
  analyzedDate: '2026.12',
  sortOrder: 20261217,
  title: 'jcode 多个进程共享同一个 MCP 子进程，拥有者断开后会把在途调用执行两次吗？',
  subtitle: '拆解 Unix Socket 主从选举、配置指纹隔离与断开即报错不重放的边界设计。',
  domain: 'MCP与外部协议',
  mechanisms: ['锁与租约', '断线重连', '调用配对'],
  scenarios: ['工具不可用', '工具回执丢失'],
  difficulty: '专家',
  readMinutes: 7,
  oneLiner:
    '三个并发会话共用同一个本地 stdio MCP 工具进程。当 peer 刚发出一次 `call_tool("hang")`、服务端已经开始执行时，拥有该子进程的 owner 突然退出。如果客户端悄悄自动重连并重发这次调用，有副作用的工具就会被执行两次。',
  keyFindings: [
    '共享入口用 `(name, home, cwd, command, args, transport, fingerprint_config, timeout_secs, env)` 计算 SHA-256 生成 Unix Socket 路径，并校验 `0o700` 目录与同 UID 凭证；配置、环境变量或目录稍有不同就不复用。',
    '`elect()` 只在探测/绑定 Socket 的瞬间持目录锁（2 秒超时），不锁 MCP 初始化和工具调用；owner 通过 `Listener::serve` 把多路 peer 请求复用到单一 `McpHandle`。',
    'owner 退出或子进程 EOF 时，丢弃 `JoinSet` 立即断开所有 peer 连接：在途调用直接报错返回而不自动重放，后续由调用方显式发起的新调用才会重新选举并恢复。',
  ],
  sourceFiles: [
    {
      id: 'socket-path',
      path: 'crates/jcode-base/src/mcp/client/shared_stdio.rs',
      symbol: 'socket_path',
      lines: [86, 126],
      role: '把服务名、工作目录、启动参数与完整环境变量哈希为 Socket 路径，并校验运行时目录权限与属主。',
    },
    {
      id: 'elect',
      path: 'crates/jcode-base/src/mcp/client/shared_stdio.rs',
      symbol: 'elect',
      lines: [134, 178],
      role: '短时持目录锁完成连接或绑定：连上同 UID 监听者成为 `Peer`，清理失效 Socket 后绑定成为 `Owner`。',
    },
    {
      id: 'relay-serve',
      path: 'crates/jcode-base/src/mcp/client/shared_stdio.rs',
      symbol: 'Listener',
      lines: [180, 208],
      role: '`Relay` 释放时中止任务，`Listener::serve` 在子进程 reader 结束或中止时丢弃 `JoinSet`，立刻断开全部 peer。',
    },
    {
      id: 'test-multiplex',
      path: 'crates/jcode-app-core/src/tool/tests/mcp_startup.rs',
      symbol: 'concurrent_pools_multiplex_matching_stdio_only',
      lines: [160, 204],
      role: '对照 3 个相同配置连接池复用 1 个子进程、修改环境变量起第 2 个进程、`shared = false` 各自独立启动。',
    },
    {
      id: 'test-owner-loss',
      path: 'crates/jcode-app-core/src/tool/tests/mcp_startup.rs',
      symbol: 'losing_stdio_owner_fails_pending_call_without_replay_and_recovers',
      lines: [207, 245],
      role: '在 `"hang"` 调用已进入服务端后断开 owner，验证在途调用立即报错不重放，随后显式 `"after"` 调用重建并成功。',
    },
  ],
  diagramTitle: '多进程共享 stdio MCP：指纹隔离、主从复用与断开不重放',
  diagramCaption: 'owner 断开后立刻关闭 peer Socket，把“是否重试”的决定权交还给上层，避免隐式重放制造重复副作用。',
  diagramSvg: `<svg viewBox="0 0 820 250" width="820" height="250" role="img" aria-label="多进程共享 stdio MCP 指纹隔离与断开不重放">
  <rect x="1" y="1" width="818" height="248" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="16" y="18" width="224" height="168" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="128" y="46" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">1. 配置指纹与选举</text>
  <text x="128" y="76" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">SHA-256(name, home, cwd,</text>
  <text x="128" y="98" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">cmd, args, env, timeout)</text>
  <text x="128" y="126" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">短锁探测 Unix Socket</text>
  <text x="128" y="152" font-size="11.5" font-weight="600" text-anchor="middle" fill="var(--text)">同配置复用 · 异配置隔离</text>

  <path d="M244 102h22m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="270" y="18" width="248" height="168" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="394" y="46" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">2. Owner 中继复用</text>
  <text x="394" y="78" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">Owner 独占 stdio 子进程</text>
  <text x="394" y="104" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">校验 peer UID 后接入 JoinSet</text>
  <text x="394" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">McpHandle 分配唯一 wire ID</text>
  <text x="394" y="156" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">并发请求不串响应</text>

  <path d="M522 102h22m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="548" y="18" width="256" height="168" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="676" y="46" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">3. Owner 断开时</text>
  <text x="676" y="78" font-size="11.5" text-anchor="middle" fill="var(--text)">Relay 中止 → 丢弃 JoinSet</text>
  <text x="676" y="104" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">在途 "hang" 立即返回 Err</text>
  <text x="676" y="130" font-size="11.5" font-weight="600" text-anchor="middle" fill="var(--text)">绝不自动重放未确认调用</text>
  <text x="676" y="156" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">后续显式 "after" 重建恢复</text>

  <rect x="16" y="200" width="788" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="223" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">最终记录 starts.calls 为 "hang\nafter\n"：旧调用只执行一次，新调用在新子进程上恢复。</text>
</svg>`,
  sections: [
    {
      heading: '什么时候允许共享，什么时候必须拆开',
      body: [
        '本地 Agent 经常在多个终端或后台会话里同时挂载同一批 stdio MCP 服务（每个会话都拉起一份重型语言服务器或检索服务会拖慢冷启动）。jcode 的 `shared_stdio.rs` 把共享明确定义成一项可关闭的优化：如果无法严格证明两个会话的启动上下文完全一致，就绝不复用。',
        '`socket_path()` 把服务名、规范化后的 `jcode_dir`、当前工作目录 `cwd`、启动命令、参数、传输方式、配置指纹、超时时间以及排序后的环境变量表一起做 SHA-256 哈希，映射到用户私有的 `0o700` 运行时目录下的 `.sock` 文件。上游测试 `concurrent_pools_multiplex_matching_stdio_only` 验证了三条对照：3 个相同配置的连接池并发接入后子进程只启动 1 次（`starts() == 1`）并无串包完成 18 个并发调用；给环境变量多加一项 `TEST_CONTEXT=other` 后立刻拉起第 2 个进程；把 `shared` 设为 `false` 则每次连接都独立起进程。',
      ],
      evidence: ['socket-path', 'elect', 'test-multiplex'],
    },
    {
      heading: 'Owner 断开时：为什么在途调用必须直接报错而不是自动重连',
      body: [
        '在 `elect()` 选出 owner 后，`Listener::serve()` 会在后台循环接收同 UID 的 peer 连接，把请求转发到 owner 持有的单个 `McpHandle`（由 handle 分配独立 wire ID 避免不同 peer 的 JSON-RPC ID 撞车）。一旦 owner 进程退出、调用 `disconnect_all()` 触发 `Relay::drop` 中止中继任务，或者子进程 stdout 结束导致 `reader` 退出，`peers` `JoinSet` 被丢弃，所有已连接的 peer Unix Socket 立即关闭。',
        '关键测试 `losing_stdio_owner_fails_pending_call_without_replay_and_recovers` 复现了最危险的窗口：peer 发出 `call_tool("local", "echo", {"tag": "hang"})`，等服务端已经把 `"hang"` 写入 `starts.calls` 文件后，立刻关闭 `owner`。此时 peer 上正在等待的 `pending` 必须迅速返回 `Err`，不能偷偷重连再把 `"hang"` 发一遍。随后测试显式发起第二次调用 `"after"`，连接池重新选举拉起新子进程（`starts` 变成两行 `"started\nstarted\n"`）并成功返回；最终 `starts.calls` 内容严格是 `"hang\nafter\n"`，证明前一次在途调用只执行了一次。',
      ],
      evidence: ['relay-serve', 'test-owner-loss'],
    },
    {
      heading: '实现边界与不能照搬的条件',
      body: [
        '这套机制明显绑定在 Unix 域套接字语义上：`socket_path()` 依赖 POSIX 权限位 `0o700` 与 `geteuid()`，`elect()` 依赖目录锁与 `UnixStream::peer_cred()` 核对同用户 UID。在 Windows 或跨容器/跨主机环境里，这套本地主从选举不能直接照搬。',
        '另外，不自动重放只是保证了“客户端自己不会制造第二次执行”，并不解决“`"hang"` 到底成功没成功”的业务对账问题。上层 Agent 收到断连错误后，如果把该错误原样交给模型并由模型自行重试，非幂等工具依然可能被执行两次。',
      ],
      evidence: ['socket-path', 'elect'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本机未安装 Rust/Cargo 工具链且当前为 Windows 环境（该实现依赖 Unix Domain Socket 与 `peer_cred`），因此未在本地运行 `cargo test`。结论基于固定提交 `5103e0fe` 的源码与测试文件静态核对，未验证真实第三方 MCP 服务或跨平台行为。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `5103e0fe` 的 `shared_stdio.rs` 与 `mcp_startup.rs`：3 个同配置连接池、1 个改环境变量的连接池、2 个 `shared=false` 客户端，以及在 `"hang"` 已写入文件后断开 owner 的故障场景。',
    assertion:
      '同配置 3 池仅启动 1 次子进程；不同环境变量与 `shared=false` 各自独立启动；owner 断开时在途 `"hang"` 立即返回 `Err` 且不重放，后续显式 `"after"` 恢复成功，调用记录为 `"hang\\nafter\\n"`。',
    result:
      '本轮未在本地安装 Rust 工具链执行 `cargo test`（且当前主机为 Windows，该实现依赖 Unix Socket）。结论基于固定提交 `5103e0fed30f60d2395d3674b8a0e69cfcc47e31` 源码与单元测试静态核对，并通过 `npm run check:sources` 在线校验全部 5 条引用路径、行号与符号文本。',
    limit:
      '未在 Linux/macOS 实跑 `cargo test`，未验证真实外部 MCP 服务、复杂权限配置、多用户隔离边界以及 Windows 命名管道替代方案。',
    command:
      '在 Linux/macOS 的 jcode 仓库根目录运行：cargo test -p jcode-app-core mcp_startup',
  },
  invariants: [
    '共享 Socket 路径由完整启动上下文的 SHA-256 决定，且强制检查目录 `0o700` 权限与同 UID 凭证。',
    '目录锁只包住 Socket 探测与绑定阶段，不在锁内等待 MCP 初始化或工具调用。',
    'Owner 断开或子进程退出时立即关闭所有 peer 连接，在途调用报错返回而不隐式重放。',
    '多个 peer 复用同一子进程时由 owner 的 `McpHandle` 统一分配 wire ID，防止不同客户端请求 ID 冲突。',
  ],
  codeExcerpts: [
    {
      title: '共享 MCP 客户端的失败边界示意',
      lang: 'rust',
      code: `// 1. 仅按完整启动指纹决定是否复用同一个本地 Socket
let sock = socket_path(name, &config, &env)?;
// 2. Owner 退出时直接关闭 peer 连接，让在途调用失败
let res = manager.call_tool("local", "echo", args).await;
// 3. 不在传输层静默重试；由调用方结合幂等性决定是否发起新请求`,
      caption: '本站伪代码，概括 `shared_stdio.rs` 把“配置隔离”与“断连不重放”解耦的设计。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.17',
      ref: '5103e0f',
      url: 'https://github.com/1jehuang/jcode/commit/5103e0fed30f60d2395d3674b8a0e69cfcc47e31',
      change: '实现同用户多进程共享 stdio MCP 的 Unix Socket 中继与选举机制，明确 owner 断开时在途调用报错不重放、后续调用可恢复。',
    },
  ],
  engineeringChecklist: [
    '做本地 MCP 或工具进程池复用时，把 `cwd`、全部 `env`、命令参数和超时都纳入复用键，避免不同项目的上下文串在一起。',
    '传输层遇到连接中断时不要对已经发出的工具调用做盲目自动重试；把不确定结果交回上层做幂等检查或由用户确认。',
    '在 Unix Socket 复用方案里同时校验目录权限（`0o700`）与对端进程 UID（`peer_cred`），防止同机其他用户接入工具进程。',
  ],
  relatedLessonIds: ['tools-and-mcp', 'mcp-client'],
  relatedArticleIds: ['anthropic-code-exec-mcp', 'anthropic-writing-tools'],
};

export default teardown;
