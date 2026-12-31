import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'opensandbox-telemetry-startup',
  repo: 'opensandbox-group/OpenSandbox',
  repoUrl: 'https://github.com/opensandbox-group/OpenSandbox',
  language: 'Go',
  subsystem: 'evals-observability',
  commitSha: '1107927a7c0b5784872c344646d919468a03bf40',
  analyzedDate: '2026.12',
  sortOrder: 20261217,
  title: 'OpenSandbox 把可选遥测发现挪到后台，启动阶段的第一批指标去哪了？',
  subtitle: '拆解 `execd/pkg/telemetry/init.go`：非阻塞后台探测、注册前直接丢弃不补发，以及关停时的取消与汇合。',
  domain: '可观测性',
  mechanisms: ['轨迹记录', '取消传播', '资源回收'],
  scenarios: ['环境启动或退出', '排查运行异常'],
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '沙箱内进程 `execd` 未显式配置 OTLP 地址，启动时如果同步去探测 `sandbox.host.local`，DNS 或 TCP 超时会直接拖慢沙箱就绪。把它挪到后台协程之后，启动立刻放行了——但在探测完成前就已经发生的 HTTP 请求和命令耗时指标，会补发吗？',
  keyFindings: [
    '`initMetrics()` 仅在未显式禁用、未设 OTLP 环境变量且无节点回退配置时才把探测挪到后台 `safego.Go`；显式配置或禁用路径仍保持同步执行。',
    '在后台探测完成并注册指标之前，全局 `active` 指针为 `nil`，早期请求调用 `RecordHTTPRequest` / `RecordExecutionDuration` 会被直接跳过而**不会缓冲补发**。',
    '返回的 `stop(stopCtx)` 会先 `cancel()` 探测上下文并阻塞等待 `<-done` 汇合后台协程，再在 `shutdown != nil` 时关闭 provider，防止短生命周期沙箱退出时泄漏探测协程。',
  ],
  sourceFiles: [
    {
      id: 'init-metrics',
      path: 'components/execd/pkg/telemetry/init.go',
      symbol: 'initMetrics',
      lines: [70, 100],
      role: '区分同步配置路径与后台可选发现路径，提供 `cancel() → <-done → shutdown()` 的收束闭包。',
    },
    {
      id: 'test-sync-paths',
      path: 'components/execd/pkg/telemetry/startup_test.go',
      symbol: 'TestInitKeepsConfiguredAndDisabledPathsSynchronous',
      lines: [42, 60],
      role: '验证显式设置 `OTEL_SDK_DISABLED`、导出器端点或 `HOST_IP` 时仍保持同步返回。',
    },
    {
      id: 'test-shutdown-join',
      path: 'components/execd/pkg/telemetry/startup_test.go',
      symbol: 'TestShutdownCancelsAndJoinsPendingFallback',
      lines: [62, 79],
      role: '用 `testing/synctest` 验证关停时取消在途探测并等其结束后才返回。',
    },
    {
      id: 'test-late-reg',
      path: 'components/execd/pkg/telemetry/startup_test.go',
      symbol: 'TestLateMetricsRegistration',
      lines: [96, 134],
      role: '对照注册前写入值 `1`、注册后写入值 `2`，断言最终直方图 `Count == 1, Sum == 2.0`，证明注册前指标不补发。',
    },
  ],
  diagramTitle: 'execd 遥测初始化分流：同步显式路径 vs 后台可选发现',
  diagramCaption: '后台发现让沙箱启动不再卡在 DNS/TCP 超时上，代价是注册窗口内的首批指标直接丢弃不回补。',
  diagramSvg: `<svg viewBox="0 0 820 246" width="820" height="246" role="img" aria-label="execd 遥测初始化同步与后台发现分流">
  <rect x="1" y="1" width="818" height="244" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="16" y="18" width="202" height="164" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="117" y="46" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">initMetrics()</text>
  <text x="117" y="78" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">检查是否禁用、已设</text>
  <text x="117" y="102" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">OTLP 环境变量或</text>
  <text x="117" y="126" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">/etc/hostinfo 回退</text>

  <path d="M222 60h26m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M222 140h26m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="252" y="18" width="552" height="72" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="268" y="42" font-size="12" font-weight="700" fill="var(--accent)">已显式配置或禁用 → 同步执行 start(ctx)</text>
  <text x="268" y="64" font-size="11.5" fill="var(--text-secondary)">启动即完成初始化或立即返回错误，不改变原有确定性路径</text>

  <rect x="252" y="102" width="552" height="80" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="268" y="126" font-size="12" font-weight="700" fill="var(--accent)">未配置 → safego.Go 后台探测，initMetrics 立即返回 stop</text>
  <text x="268" y="148" font-size="11.5" fill="var(--text)">• 注册前：active 为 nil，首批指标（如 1ms）静默跳过、不缓冲补发</text>
  <text x="268" y="168" font-size="11.5" fill="var(--text-secondary)">• 关停时：stop() 先 cancel() 再等 &lt;-done 汇合，若已就绪则调 shutdown()</text>

  <rect x="16" y="196" width="788" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="219" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">若业务需要严格统计冷启动首个请求耗时，必须显式配置 OTLP 端点走同步路径，不可依赖后台发现。</text>
</svg>`,
  sections: [
    {
      heading: '为什么只把“未配置的默认发现”挪到后台',
      body: [
        '在 OpenSandbox 的容器内守护进程 `execd` 中，如果部署方没有显式提供 OTLP 地址，遥测模块会尝试探测 `sandbox.host.local`。在隔离网络或 DNS 解析缓慢的沙箱环境里，同步探测会直接卡住进程启动。',
        '`initMetrics()` 在固定提交 `1107927a` 里做了一刀干净的分流：凡是显式禁用（`OTEL_SDK_DISABLED` / `OTEL_METRICS_EXPORTER=none`）、显式设置了 OTLP 端点环境变量，或命中 `/etc/hostinfo` 节点回退的路径，全部保持**同步执行**（由 `TestInitKeepsConfiguredAndDisabledPathsSynchronous` 验证）；只有可能撞上 DNS/TCP 超时的默认发现才放进 `safego.Go` 后台协程，主启动流程立即返回。',
      ],
      evidence: ['init-metrics', 'test-sync-paths'],
    },
    {
      heading: '第一批指标去哪了：注册前不缓冲、不补发',
      body: [
        '把发现挪到后台后，服务在遥测就绪之前就开始接请求了。`TestLateMetricsRegistration` 用一个阻塞的 `release` 通道精确卡住了这个窗口：在后台注册完成前先调用 `RecordHTTPRequest(..., 1)` 与 `RecordExecutionDuration(..., 1)`，确认请求不会被阻塞；放行注册后再分别记录值 `2`。',
        '最终从 `ManualReader` 采集到的两个直方图均断言 `Count == 1`、`Sum == 2.0`——注册前那批值为 `1` 的指标**直接丢弃了，不会在内存中排队补发**。如果探测最终失败（`TestFallbackFailureLeavesRecordersInactive`），`active` 原子指针保持 `nil`，仅打印一条 warning，主业务不受影响。',
      ],
      evidence: ['init-metrics', 'test-late-reg'],
    },
    {
      heading: '关停如何收束后台协程，以及不能外推的边界',
      body: [
        '后台初始化最容易埋下的坑是“短命沙箱还没等探测返回就退出了，留下孤儿协程或竞争调用 shutdown”。`initMetrics()` 返回的 `stop` 闭包严格按三步收尾：先调用 `cancel()` 终止后台探测的 `ctx`，再阻塞等待 `<-done` 确保后台协程退出，最后若 `shutdown != nil` 再关闭已创建的 MeterProvider（由 `TestShutdownCancelsAndJoinsPendingFallback` 验证）。',
        '需要分清两件事：第一，本文结论基于源码与 `testing/synctest` 单元测试的静态核对，上游 PR 中作者给出的启动耗时测量不能直接当作本机或生产集群实测数据；第二，如果你需要精确采集每个短命沙箱的冷启动首请求指标，后台发现窗口内的丢数不可接受，应显式配置 OTLP 端点走同步路径。',
      ],
      evidence: ['init-metrics', 'test-shutdown-join'],
    },
  ],
  verification: {
    input:
      '固定提交 `1107927a` 的 `init.go` 与 `startup_test.go`：分别构造显式环境变量路径、阻塞中的后台发现关停、发现失败以及注册前后各写入一次指标（值 `1` 与 `2`）的对照。',
    assertion:
      '显式路径同步返回；关停在探测协程结束后返回；注册前写入的 `1` 不进入直方图，注册后写入的 `2` 产生 `Count == 1, Sum == 2.0`；关停后 reader 返回 `ErrReaderShutdown`。',
    result:
      '本轮未在本地安装 Go 工具链执行 `go test`；结论基于固定提交 `1107927a7c0b5784872c344646d919468a03bf40` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 4 条引用路径、行号与符号文本。',
    limit:
      '未执行本地 Go 测试，未实测真实 DNS/TCP 超时对容器冷启动延迟的影响，不把作者实测数字当作本机结果。',
    command:
      '在 OpenSandbox 仓库的 components/execd 目录运行：go test -v ./pkg/telemetry -run "TestInitKeeps|TestShutdownCancels|TestFallbackFailure|TestLateMetricsRegistration"',
  },
  invariants: [
    '显式配置或禁用遥测的路径必须保持同步，只有未配置的默认发现才进入后台协程。',
    '后台发现完成前记录的指标不缓冲、不补发；探测失败时记录器保持未激活状态且不阻塞主服务。',
    '`stop()` 必须先取消后台 `ctx` 并等待 `<-done` 汇合，再决定是否调用 `shutdown()`。',
  ],
  codeExcerpts: [
    {
      title: '后台探测与关停汇合闭包',
      lang: 'go',
      code: `ctx, cancel := context.WithCancel(ctx)
done := make(chan struct{})
var shutdown func(context.Context) error
safego.Go(func() {
    defer close(done)
    shutdown, _ = start(ctx)
})
stop := func(stopCtx context.Context) error {
    cancel()
    <-done // 等探测协程退出再决定是否 shutdown
    if shutdown != nil {
        return shutdown(stopCtx)
    }
    return nil
}`,
      caption: '本站精简示意，展示 `initMetrics()` 如何把可选发现移到后台并在关停时干净汇合。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.17',
      ref: '1107927',
      url: 'https://github.com/opensandbox-group/OpenSandbox/commit/1107927a7c0b5784872c344646d919468a03bf40',
      change: '将未配置 OTLP 时的可选遥测发现改为后台非阻塞执行，明确注册前不补发指标并在关停时取消汇合后台协程。',
    },
  ],
  engineeringChecklist: [
    '把非核心可观测性初始化挪到后台时，明确记录并告知调用方：就绪窗口内的首批指标是“直接丢弃”还是“有界环形缓冲后补发”。',
    '任何后台初始化协程都必须返回一个带 `cancel() + join` 的 `stop` 句柄，防止短命容器或单元测试退出时发生协程泄漏与数据竞争。',
    '保留显式配置路径为同步执行，方便需要强确定性采集的环境绕过后台发现窗口。',
  ],
  relatedLessonIds: ['evals-and-verification', 'background-tasks'],
  relatedArticleIds: ['anthropic-demystifying-evals', 'openai-harness-engineering'],
};

export default teardown;
