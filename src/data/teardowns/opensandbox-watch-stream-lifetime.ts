import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'opensandbox-watch-stream-lifetime',
  repo: 'opensandbox-group/OpenSandbox',
  repoUrl: 'https://github.com/opensandbox-group/OpenSandbox',
  language: 'Go',
  subsystem: 'runtime-protocol',
  commitSha: 'a2208160a3696958fbe87b5baedecc0f42ff10ee',
  analyzedDate: '2026.12',
  sortOrder: 20261216,
  title: 'OpenSandbox 文件监听流自己结束时，谁保证最后一个回调不再碰请求对象？',
  subtitle: '拆解 execd `streamWatch()` 的生命周期收束：`context.AfterFunc` 同步等待 + `pingWg.Wait()` 防止 Gin 复用上下文引发数据竞争。',
  domain: '沙箱与运行环境',
  mechanisms: ['资源回收', '并发控制', '超时控制'],
  scenarios: ['环境启动或退出', '流式输出不完整'],
  difficulty: '专家',
  readMinutes: 7,
  oneLiner:
    'Gin 在 HTTP handler 返回后会立刻把 `*gin.Context` 放回对象池复用。如果文件监听流结束时，后台心跳 goroutine 或 `context.AfterFunc` 设置写超时的回调还在异步访问 `c.ctx.Writer`，就会把下一次无关请求写坏。OpenSandbox 用 `stopWrites()` + `<-deadlineSet` 与 `pingWg.Wait()` 在 handler 返回前彻底收束所有并发回调。',
  keyFindings: [
    '`streamWatch()`（`filesystem_watch.go` L197-236）注册了 `stopWrites := context.AfterFunc(ctx, ...)` 用于在取消时给慢客户端设置 `SetWriteDeadline`；其 `defer` 检查 `if !stopWrites() { <-deadlineSet }`，确保只要回调已经启动就必须等它访问完 `ResponseController` 并关闭 `deadlineSet` 后，handler 才能返回。',
    '后台心跳协程通过 `pingWg.Add(1)` 启动，在 `defer` 中先 `cancel(nil)` 再 `pingWg.Wait()`，保证心跳写入绝对不会晚于 handler 退出。',
    '慢客户端不读导致 TCP 发送缓冲区写满时，`SetWriteDeadline` 会打破阻塞写并释放 `watchStreams` 与 `watchDirs` 名额；服务关闭时 `StopFileWatches()` 触发 `watchShutdown` 取消流并发送终止错误事件（`TestWatchFilesEndsOnShutdown`）。',
  ],
  sourceFiles: [
    {
      id: 'execd-stream-watch-lifetime',
      path: 'components/execd/pkg/web/controller/filesystem_watch.go',
      symbol: 'streamWatch',
      lines: [197, 255],
      role: '注册 `stopOnShutdown`、`stopWrites`（配 `deadlineSet` 屏障）与 `pingWg` 收束，确保 handler 返回前所有回调与心跳全部退出。',
    },
    {
      id: 'test-execd-watch-shutdown',
      path: 'components/execd/pkg/web/controller/filesystem_watch_linux_test.go',
      symbol: 'TestWatchFilesEndsOnShutdown',
      lines: [370, 424],
      role: '覆盖写阻塞慢客户端释放流名额以及 `StopFileWatches()` 触发关停错误事件并结束流的生命周期测试。',
    },
  ],
  diagramTitle: 'OpenSandbox execd streamWatch 退出屏障：为什么 handler 必须等所有回调归位',
  diagramCaption: 'Gin 返回即复用 Context；通过 stopWrites()+deadlineSet 与 cancel+pingWg.Wait 双重屏障杜绝迟到写。',
  diagramSvg: `<svg viewBox="0 0 820 242" width="820" height="242" role="img" aria-label="OpenSandbox execd streamWatch 退出屏障">
  <rect x="1" y="1" width="818" height="240" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="184" height="146" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="110" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">流结束 / 触发取消</text>
  <text x="110" y="84" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">目录消失 / 客户端断连</text>
  <text x="110" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">或 StopFileWatches()</text>
  <text x="110" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">主循环退出进入 defer</text>

  <path d="M206 66h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M206 134h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="238" y="24" width="320" height="66" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="254" y="46" font-size="12" font-weight="700" fill="var(--accent)">屏障 1：cancel(nil) + pingWg.Wait()</text>
  <text x="254" y="66" font-size="11.5" fill="var(--text-secondary)">先通知心跳协程退出并阻塞等待其彻底结束</text>
  <text x="254" y="82" font-size="11.5" fill="var(--text-secondary)">确保无心跳再向 c.ctx.Writer 写 SSE</text>

  <rect x="238" y="104" width="320" height="66" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="254" y="126" font-size="12" font-weight="700" fill="var(--accent)">屏障 2：if !stopWrites() { &lt;-deadlineSet }</text>
  <text x="254" y="146" font-size="11.5" fill="var(--text-secondary)">若 AfterFunc 已启动，必须等 SetWriteDeadline 完成</text>
  <text x="254" y="162" font-size="11.5" fill="var(--text-secondary)">防止 Gin 回收复用 Writer 后仍被回调触碰</text>

  <path d="M562 66h22v32h18m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M562 134h22v-36h18" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="606" y="42" width="196" height="110" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="704" y="72" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">安全退出 Handler</text>
  <text x="704" y="98" font-size="11.5" text-anchor="middle" fill="var(--text)">释放 watchStreams 名额</text>
  <text x="704" y="122" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">交还 Gin Context</text>

  <rect x="18" y="186" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="209" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">本篇仅拆资源释放与回调收束；未运行 Go race detector（-race），不涉及授权绕过讨论。</text>
</svg>`,
  sections: [
    {
      heading: '为什么 Gin SSE 流退出时，慢半拍的回调是致命隐患',
      body: [
        '在 Go 的 Gin 框架里，`*gin.Context` 及其底层 `Writer` 会在 HTTP handler 返回后被立即放回对象池供下一次请求复用。文件监听 SSE 接口（`streamWatch`）除了主事件循环，还附带了两个并发参与者：定期发送 SSE 心跳的 `c.ping(ctx)` 协程，以及通过 `context.AfterFunc(ctx, ...)` 挂上去的写超时回调（当流被取消而客户端停止读取、TCP 写缓冲区堵死时，调用 `rc.SetWriteDeadline` 把卡住的写操作踢醒）。',
        '如果主循环一返回就直接结束 handler，而 `AfterFunc` 回调或心跳协程刚好晚了 1 毫秒执行，它们就会去触碰已经被 Gin 回收复用的 `ResponseWriter`，造成极难复现的跨请求串写或 panic。',
      ],
      evidence: ['execd-stream-watch-lifetime'],
    },
    {
      heading: '双重退出屏障：先收心跳、再等 `AfterFunc` 完成，最后交还名额',
      body: [
        '`streamWatch()`（`filesystem_watch.go` L197-236）利用 Go `defer` 的后进先出顺序，精确排布了收尾时序：后注册的 `defer` 先执行 `cancel(nil); pingWg.Wait()`，让心跳协程彻底停下来；紧接着前注册的 `defer` 执行 `if !stopWrites() { <-deadlineSet }`——`context.AfterFunc` 返回的 stop 函数若返回 `false`，说明回调已经开始跑了，此时必须阻塞等待 `<-deadlineSet` 关闭（即 `SetWriteDeadline` 执行完毕）才允许 handler 返回。',
        '`filesystem_watch_linux_test.go` 的测试通过小发送缓冲区阻塞慢客户端与 `StopFileWatches()` 关停两条路径，验证了阻塞写能被及时打断、`watchStreams` 槽位最终归零释放，且关停时向客户端发送明确的错误事件后干净结束流。',
      ],
      evidence: ['execd-stream-watch-lifetime', 'test-execd-watch-shutdown'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本机为 Windows 且未安装 Go 工具链，未在 Linux 上运行 `go test -race`；结论基于固定提交 `a2208160` 源码与 Linux 测试文件静态核对。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `a2208160` 的 `filesystem_watch.go` 与 `filesystem_watch_linux_test.go`：包含慢客户端写阻塞释放槽位及 `TestWatchFilesEndsOnShutdown` 用例。',
    assertion:
      'handler 返回前先 `cancel` 并 `pingWg.Wait()`，若 `stopWrites()` 返回 `false` 则等待 `<-deadlineSet`，保证无并发回调在返回后继续触碰请求对象；流结束后监听名额归还。',
    result:
      '本机未安装 Go 工具链且非 Linux 环境，未运行 `go test` 与竞态检测器；结论基于固定提交 `a2208160a3696958fbe87b5baedecc0f42ff10ee` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit:
      '未运行 `go test -race`，未覆盖极端内核 inotify 队列溢出或高并发多流压测。',
    command:
      '在 Linux 环境下进入 OpenSandbox/components/execd 运行：go test -race -v ./pkg/web/controller -run TestWatchFiles',
  },
  invariants: [
    '凡是访问 HTTP `ResponseWriter` 的 `context.AfterFunc` 回调，在 handler 退出前必须通过 `if !stop() { <-done }` 屏障收束。',
    '后台 SSE 心跳协程必须在 handler 返回前经 `cancel` + `WaitGroup.Wait()` 完整退出，防止与 Gin 上下文复用发生竞态。',
  ],
  codeExcerpts: [
    {
      title: 'context.AfterFunc 的标准退出收束模式',
      lang: 'go',
      code: `deadlineSet := make(chan struct{})
stopWrites := context.AfterFunc(ctx, func() {
    defer close(deadlineSet)
    _ = rc.SetWriteDeadline(time.Now().Add(watchFinalWriteTimeout))
})
defer func() {
    if !stopWrites() {
        <-deadlineSet // 回调已启动：必须等它执行完才能返回给 Gin 复用 Context
    }
}()`,
      caption: '本站精简示例，展示 `streamWatch()` 避免 `AfterFunc` 晚于 HTTP handler 返回的标准 Go 收束写法。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.16',
      ref: 'a220816',
      url: 'https://github.com/opensandbox-group/OpenSandbox/commit/a2208160a3696958fbe87b5baedecc0f42ff10ee',
      change: '在 execd `streamWatch()` 中以 `stopWrites()+deadlineSet` 与 `pingWg.Wait()` 收束流结束时的并发回调并释放监听名额。',
    },
  ],
  engineeringChecklist: [
    '在 Gin/Echo 等复用 Context 的 Web 框架中，绝不能让任何 goroutine 或 `context.AfterFunc` 在 handler 返回后继续读写 `ResponseWriter`。',
    '对 SSE/流式长连接，务必给慢客户端加上取消后的 `SetWriteDeadline`，否则一条不读的客户端连接会永久占死服务端并发配额。',
    '使用 `context.AfterFunc` 时，记住“stop 返回 false 就必须等回调完成 channel”这一铁律。',
  ],
  relatedLessonIds: ['background-tasks', 'agent-loop-protocol'],
  relatedArticleIds: ['openai-unrolling-codex'],
};

export default teardown;
