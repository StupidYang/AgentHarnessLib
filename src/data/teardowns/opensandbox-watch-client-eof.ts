import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'opensandbox-watch-client-eof',
  repo: 'opensandbox-group/OpenSandbox',
  repoUrl: 'https://github.com/opensandbox-group/OpenSandbox',
  language: 'Go',
  subsystem: 'runtime-protocol',
  commitSha: '65ad82d99bc7d6d546a7e0e67d1e8fc13428b86a',
  analyzedDate: '2026.12',
  sortOrder: 20261217,
  title: 'OpenSandbox Go SDK 的 WatchFiles 返回 nil，能证明监听完整结束吗？',
  subtitle: '拆解 Go 客户端流式文件监听的 EOF 语义：为什么已合并代码没有中断哨兵，以及调用方该如何对照四类结束条件。',
  domain: 'MCP与外部协议',
  mechanisms: ['协议适配', '终止条件', '结果校验'],
  scenarios: ['流式输出不完整'],
  difficulty: '进阶',
  readMinutes: 7,
  oneLiner:
    '沙箱客户端调用 `WatchFiles(ctx, "/workspace", opts, handler)`，收到一条 `init` 事件后，代理或服务端把 HTTP 连接正常关闭（EOF）。此时 `WatchFiles` 返回 `nil`——如果你据此认为“监听完整结束、没有漏事件”，就会错过后续全部文件改动。',
  keyFindings: [
    '已合并的 `WatchFiles` 实现中没有任何“流被提前中断”的哨兵错误：它直接透传 `doStreamRequest` / `streamSSE` 的返回值。',
    '`streamSSE` 在读到干净 EOF 时，只要解析过至少 1 帧（`eventCount > 0`）就返回 `nil`；只有 0 帧时返回 `errEmptySSEStream`，底层读失败时返回包装后的 `sse read` 错误。',
    '只有收到 `type: "error"` 事件、handler 主动返回错误、HTTP 拒绝或 `ctx` 取消时，`WatchFiles` 才会返回非空错误；其他正常关闭的 EOF（包括只收到 `init` 就断开）一律返回 `nil`。',
  ],
  sourceFiles: [
    {
      id: 'watch-files',
      path: 'sdks/sandbox/go/filesystem_watch.go',
      symbol: 'WatchFiles',
      lines: [71, 106],
      role: '封装 `/files/watch` 请求与事件回调：过滤 `ping`，调用用户 `handler`，仅在收到 `error` 事件时返回错误。',
    },
    {
      id: 'stream-sse',
      path: 'sdks/sandbox/go/streaming.go',
      symbol: 'errEmptySSEStream',
      lines: [64, 89],
      role: '共享 SSE/NDJSON 读取循环的退出逻辑：先检查 `scanner.Err()`，再在干净 EOF 下按 `eventCount == 0` 区分 `errEmptySSEStream` 与 `nil`。',
    },
    {
      id: 'ndjson-dispatch',
      path: 'sdks/sandbox/go/streaming.go',
      symbol: 'eventCount++',
      lines: [124, 139],
      role: '解析以 `{` 开头的 NDJSON 帧并立即派发给回调，每帧递增 `eventCount`（包括被上层忽略的 `ping`）。',
    },
    {
      id: 'test-delivers',
      path: 'sdks/sandbox/go/filesystem_watch_test.go',
      symbol: 'TestWatchFiles_DeliversEvents',
      lines: [59, 86],
      role: '模拟服务端发送 `init` 及多条变更后直接结束 HTTP 响应（EOF），断言 `WatchFiles` 返回 `nil`。',
    },
    {
      id: 'test-error',
      path: 'sdks/sandbox/go/filesystem_watch_test.go',
      symbol: 'TestWatchFiles_ReturnsTheErrorThatEndedTheStream',
      lines: [111, 124],
      role: '对照服务端发送 `type: "error"` 终止事件：先交付事件给 `handler`，再返回包含服务端错误文案的 error。',
    },
    {
      id: 'test-cancel',
      path: 'sdks/sandbox/go/filesystem_watch_test.go',
      symbol: 'TestWatchFiles_EndsWithTheContext',
      lines: [151, 175],
      role: '验证客户端取消 `ctx` 后返回 `context.Canceled` 并释放服务端连接。',
    },
    {
      id: 'kotlin-watch-start-io',
      commitSha: 'c1b74ac77f3ac89dcd94d4e82151832bb7ac3e1d',
      path: 'sdks/sandbox/kotlin/sandbox/src/main/kotlin/com/alibaba/opensandbox/sandbox/infrastructure/adapters/service/FilesystemWatchStream.kt',
      symbol: 'watchInterrupted',
      lines: [51, 87],
      role: '演进（c1b74ac7）：Kotlin 客户端在 `start()` 阶段通过 `events.hasNext()` 探测首帧；若在零事件时抛出 `IOException` 或立即结束，直接关闭响应并抛 `watchInterrupted`，不启动后台投递线程也不回调用户。',
    },
    {
      id: 'test-kotlin-watch-interrupted',
      commitSha: 'c1b74ac77f3ac89dcd94d4e82151832bb7ac3e1d',
      path: 'sdks/sandbox/kotlin/sandbox/src/test/kotlin/com/alibaba/opensandbox/sandbox/infrastructure/adapters/service/FilesystemWatchTest.kt',
      symbol: 'reports a truncated event as interrupted',
      lines: [158, 225],
      role: '演进（c1b74ac7）：对照“目录仍在但流结束”“目录已删后断连”以及“首帧/截断事件遇到 IOException 视为流中断”。',
    },
  ],
  diagramTitle: 'Go WatchFiles 在四类流结束场景下的实际返回值',
  diagramCaption: '已合并代码没有“非预期 EOF”哨兵错误。调用方收到 nil 后仍需按文档契约重扫目录再重新订阅。',
  diagramSvg: `<svg viewBox="0 0 820 256" width="820" height="256" role="img" aria-label="Go WatchFiles 在四类流结束场景下的实际返回值">
  <rect x="1" y="1" width="818" height="254" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="16" y="18" width="184" height="172" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="108" y="48" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">WatchFiles()</text>
  <text x="108" y="80" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">GET /files/watch</text>
  <text x="108" y="106" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">交由 streamSSE 读取</text>
  <text x="108" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">每帧 JSON 调 handler</text>
  <text x="108" y="158" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">无额外中断哨兵状态</text>

  <path d="M204 42h24m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M204 86h24m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M204 130h24m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M204 174h24m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="232" y="18" width="572" height="38" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="246" y="42" font-size="12" font-weight="700" fill="var(--accent)">init → 干净 EOF</text>
  <text x="410" y="42" font-size="12" fill="var(--text)">eventCount &gt; 0，返回 nil（不代表无事件缺口）</text>

  <rect x="232" y="64" width="572" height="38" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="246" y="88" font-size="12" font-weight="700" fill="var(--accent)">error 事件 → EOF</text>
  <text x="410" y="88" font-size="12" fill="var(--text)">先调 handler，再返回 "filesystem watch ended: ..."</text>

  <rect x="232" y="110" width="572" height="38" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="246" y="134" font-size="12" font-weight="700" fill="var(--accent)">0 事件 → 干净 EOF</text>
  <text x="410" y="134" font-size="12" fill="var(--text)">eventCount 为 0，streamSSE 返回 errEmptySSEStream</text>

  <rect x="232" y="156" width="572" height="38" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="246" y="180" font-size="12" font-weight="700" fill="var(--accent)">读取失败 / ctx 取消</text>
  <text x="410" y="180" font-size="12" fill="var(--text)">返回 "sse read: ..." 或 ctx.Err()，不吞底层传输错</text>

  <rect x="16" y="206" width="788" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="229" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">注意：ping 帧虽被 WatchFiles 过滤，但在 streamSSE 中仍计入 eventCount，只收 ping 后 EOF 同样返回 nil。</text>
</svg>`,
  sections: [
    {
      heading: '先核对合并版代码：客户端到底有没有“中断哨兵”',
      body: [
        '在 OpenSandbox 的 Go SDK 中，`ExecdClient.WatchFiles()` 负责向沙箱内的 `execd` 发起 `GET /files/watch`，把服务端推送的 NDJSON/SSE 文件事件解码成 `FilesystemEvent` 交给调用方 `handler`。如果只看某些讨论或直觉，很容易以为“监听流异常提早断开时，SDK 会返回一个专门的中断哨兵错误，只有正常结束才返回 `nil`”。',
        '但直接核对固定提交 `65ad82d9` 的 `filesystem_watch.go` 会发现：已合并代码里**没有任何中断哨兵**。`WatchFiles` 内部只做了三件事——反序列化 JSON、遇到 `event.Type == "ping"` 直接返回 `nil` 忽略、调用 `handler(event)` 并在 `event.Type == FilesystemEventError` 时返回 `fmt.Errorf("opensandbox: filesystem watch ended: %s", event.Error)`。只要没撞上这几个分支，最终结果完全取决于底层 `streamSSE()` 如何收尾。',
      ],
      evidence: ['watch-files', 'test-error'],
    },
    {
      heading: '四组对照：streamSSE 什么时候返回 nil，什么时候报错',
      body: [
        '把共享解析器 `streamSSE()` 和 `WatchFiles()` 串起来看，流结束时实际有四条完全不同的路径：第一，**`init` 后遇到干净 EOF**（例如被监控目录被删除后服务端关闭响应，或上游代理在写完 `init` 后正常关闭连接）：此时 `scanner.Err()` 为 `nil` 且 `eventCount > 0`，`streamSSE` 直接返回 `nil`。上游测试 `TestWatchFiles_DeliversEvents` 甚至就是靠发送几条事件后直接结束 HTTP 处理器来验证 `require.NoError(t, err)` 的。',
        '第二，**收到 `error` 终止事件**：`WatchFiles` 会先把它交给 `handler`，再主动返回包装了 `event.Error` 的错误，不会等 EOF。第三，**一帧都没收到就遇到干净 EOF**：`eventCount == 0` 命中 `errEmptySSEStream`。第四，**底层读失败或 `ctx` 取消**：`scanner.Err() != nil` 优先于任何待刷新的半截数据返回 `opensandbox: sse read: ...`，`ctx` 取消则返回 `ctx.Err()`。',
      ],
      evidence: ['stream-sse', 'test-delivers', 'test-cancel'],
    },
    {
      heading: '容易踩坑的边界：ping 计数与“nil 不等于无缺口”',
      body: [
        '源码里还有一个容易被忽略的细节：`streamSSE()` 解析以 `{` 开头的 NDJSON 行时，只要 `handler(event)` 返回 `nil`，就会立刻执行 `eventCount++`。而 `WatchFiles` 对 `type: "ping"` 的处理正好是 `return nil`。这意味着哪怕服务端连 `init` 都没发、只发了一个心跳 `ping` 就把连接正常关掉，`eventCount` 也已经变成 1，最终返回的仍是 `nil` 而不是 `errEmptySSEStream`。',
        '这也是为什么 `WatchFiles` 的函数注释明确提醒调用方：“监听永远不会断点续传，空窗期内的事件会不可见地丢失；一旦结束，必须先全量重扫目录再重新监听。”对于正在写 Agent 文件同步或代码索引循环的工程师，绝对不能把 `err == nil` 当成“目录再也不会变”或“可以接着上次位置无损续订”的保证。',
      ],
      evidence: ['ndjson-dispatch', 'watch-files'],
      callout: {
        type: 'warning',
        title: '不要混淆客户端 EOF 与服务端生命周期',
        content:
          '本文只拆解 Go 客户端 `WatchFiles` 与 `streamSSE` 对不同结束信号的返回值语义；服务端 `execd` 在目录消失后如何排空流并释放监听名额属于另一层职责，两者不能互推。',
      },
    },
    {
      heading: '演进（c1b74ac7）：跨客户端对照——Kotlin watch 在第一条事件前断开算启动成功吗？',
      body: [
        '把视角切到同一仓库的 Kotlin SDK（`FilesystemWatchStream.kt` L51-87），就能看出不同语言客户端对“零事件断开”的语义差异：Go 的 `WatchFiles` 在收到 `init` 后遇干净 EOF 返回 `nil`；而 Kotlin 的 `start()` 在返回给调用方之前，会先在当前线程同步执行一次 `events.hasNext()` 探活。',
        '如果服务端在发出第一条事件前就断开或抛出 `IOException`，`start()` 会直接 `catch (e: IOException)` 并抛出 `watchInterrupted(e)`（若 `hasNext()` 返回 `false` 同样抛 `watchInterrupted()`），随即在 `catch` 中关闭 `response` 且根本不会启动后台守护线程或触发任何事件回调。`FilesystemWatchTest.kt` 进一步对照了目录仍在时断流（判 interrupted）与目录已删后断连（判正常结束），清楚区分了 Go 清洁 EOF 与 Kotlin IO 异常的契约边界（静态核验，未运行 Gradle 测试）。',
      ],
      evidence: ['kotlin-watch-start-io', 'test-kotlin-watch-interrupted'],
    },
  ],
  verification: {
    input:
      '固定提交 `65ad82d9` 的 `filesystem_watch.go`、`streaming.go` 与 `filesystem_watch_test.go`：对照 `init → EOF`、`init + error → EOF`、`0 事件 → EOF`、`ctx` 取消与 `scanner.Err()` 读取失败路径。',
    assertion:
      '`init → EOF` 返回 `nil`；`error` 事件先交付 `handler` 再返回错误；0 事件 EOF 返回 `errEmptySSEStream`；读取失败返回 `sse read` 错误；`ctx` 取消返回 `context.Canceled`。',
    result:
      '本轮未在本地安装 Go 工具链执行 `go test`；全部结论基于对固定提交 `65ad82d99bc7d6d546a7e0e67d1e8fc13428b86a` 三个源文件的静态核对，并通过 `npm run check:sources` 在线校验全部 6 条引用路径、行号与符号文本。',
    limit:
      '未在本地运行 `go test`，也未实测真实代理/负载均衡器在长连接空闲超时后的 TCP FIN vs RST 行为；`只发 ping 后 EOF 返回 nil` 是基于 `streaming.go` L136 与 `filesystem_watch.go` L95-97 的源码推断，上游测试未单独覆盖该组合。',
    command:
      '在 OpenSandbox 仓库的 sdks/sandbox/go 目录运行：go test -v -run TestWatchFiles .',
  },
  invariants: [
    '`WatchFiles` 不内置“非预期 EOF”哨兵错误，干净 EOF 且 `eventCount > 0` 时返回 `nil`。',
    '`streamSSE` 在 `!scanner.Scan()` 时优先检查 `scanner.Err()`，传输层读取失败不会把半截缓冲数据当成完整事件派发。',
    '收到 `type: "error"` 事件时，先调用用户 `handler(event)`，再返回包含 `event.Error` 的错误。',
    '客户端收到 `nil` 返回后无法续传历史游标，必须先重扫目录再建立新的监听流。',
  ],
  codeExcerpts: [
    {
      title: '调用方正确处理 WatchFiles 返回值的循环骨架',
      lang: 'go',
      code: `for {
    if err := rescanWorkspace(ctx, dir); err != nil {
        return err
    }
    err := execd.WatchFiles(ctx, dir, opts, onEvent)
    if ctx.Err() != nil {
        return ctx.Err() // 调用方主动取消
    }
    // 无论 err == nil（干净 EOF）还是服务端 error，都不假设期间无漏事件：
    // 记录原因、退避后回到循环顶部先 rescan 再重新 watch。
    logWatchEnded(err)
    if !backoffWait(ctx) {
        return ctx.Err()
    }
}`,
      caption: '本站示例：把 `err == nil` 视为“流已结束需要重扫重建”，而不是“监听已永久完成且无缺口”。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.17',
      ref: '65ad82d',
      url: 'https://github.com/opensandbox-group/OpenSandbox/commit/65ad82d99bc7d6d546a7e0e67d1e8fc13428b86a',
      change: '新增 Go SDK `ExecdClient.WatchFiles`，复用 `streamSSE` 处理 NDJSON 文件事件；已合并实现不包含中断哨兵，在注释中要求结束后重扫再监听。',
    },
    {
      date: '2026.12.18',
      ref: 'c1b74ac',
      url: 'https://github.com/opensandbox-group/OpenSandbox/commit/c1b74ac77f3ac89dcd94d4e82151832bb7ac3e1d',
      change: '【T-54-E1 跨客户端补充】Kotlin `FilesystemWatchStream.start()` 在首帧前遇到 `IOException` 或空流直接抛 `watchInterrupted` 并关闭响应，不触发回调；区分 Go 清洁 EOF 与 Kotlin IO 异常契约（静态核验，未运行 Gradle 测试）。',
    },
  ],
  engineeringChecklist: [
    '消费流式监听 SDK 时，检查“收到首帧后连接正常 EOF”究竟返回 `nil` 还是特定哨兵，不要凭直觉假设 `nil` 代表业务终态。',
    '若协议里存在心跳帧（如 `ping`），核对心跳是否计入“已收到有效事件”的计数器，避免空流检测被心跳绕过。',
    '任何不支持游标续传的监听循环，在退出重连前都必须插入一次目录/状态重扫，补齐断流窗口内的变更。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'background-tasks'],
  relatedArticleIds: ['openai-unrolling-codex', 'anthropic-long-running-harnesses'],
};

export default teardown;
