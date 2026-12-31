import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'opensandbox-go-endpoint-readiness',
  repo: 'opensandbox-group/OpenSandbox',
  repoUrl: 'https://github.com/opensandbox-group/OpenSandbox',
  language: 'Go · Python',
  subsystem: 'sandbox',
  commitSha: '74de453f1bcc084c18c77e445407d8d1e6177b49',
  analyzedDate: '2026.12',
  sortOrder: 20261216,
  title: 'OpenSandbox 沙箱报告 Running，为什么 Go SDK 还不能返回可用句柄？',
  subtitle: '端点首写、失败原由与多阶段就绪的截止时间',
  domain: '沙箱与运行环境',
  mechanisms: ['重试与退避', '超时控制', '状态机'],
  scenarios: ['环境启动或退出'],
  difficulty: '进阶',
  readMinutes: 10,
  oneLiner:
    '沙箱控制面已经把状态切到 `Running`，但 Kubernetes Pod IP 可能还没同步到端点表里。如果 SDK 看到 `Running` 就立刻返回句柄，调用方第一条命令就会扑空；如果对所有 404 盲目重试，又会在沙箱已被删除时白白空等到超时。OpenSandbox Go SDK 只对 `404 + KUBERNETES::POD_IP_NOT_AVAILABLE` 重试，并让端点解析与健康探测共享同一份超时预算。',
  keyFindings: [
    '`waitForExecd()` 只重试精确匹配 `StatusCode == 404 && Response.Code == "KUBERNETES::POD_IP_NOT_AVAILABLE"` 的暂态错误；普通 `404 SANDBOX_NOT_FOUND` 或 `403` 会立刻短路返回错误，不消耗剩余超时预算。',
    '即使配置了 `SkipHealthCheck: true`，SDK 依然会等待 `execd` 端点解析成功（源码注释明确写明“skips health probes but still waits for the execd endpoint”），防止返回没有可用地址的空壳句柄。',
    '端点等待与后续健康探测共享同一个 `deadline`（`TestConnectEndpointSharesHealthDeadline`），且 `waitForExecd()` 在 `resolveExecd()` 返回成功后仍复核 `time.Now().Before(deadline)`，避免超预算后的迟到结果混入成功路径。',
  ],
  sourceFiles: [
    { id: 'go-create-stage-budget', path: 'sdks/sandbox/go/sandbox.go', symbol: 'finishCreate', lines: [356, 395], role: '创建先等待 Running，之后才为端点和健康检查创建共用截止时间' },
    { id: 'terminal-phase', commitSha: '7ade63ee242cf3491e7a656c94e22f961d270706', path: 'sdks/sandbox/go/sandbox.go', symbol: 'StateTerminated', lines: [680, 698], role: '立即完成等待并组合端点前的失败诊断' },
    { id: 'terminal-cleanup', commitSha: '7ade63ee242cf3491e7a656c94e22f961d270706', path: 'sdks/sandbox/go/sandbox.go', symbol: 'finishCreate', lines: [365, 396], role: '尝试删除并保留原启动错误' },
    { id: 'terminal-regression', commitSha: '7ade63ee242cf3491e7a656c94e22f961d270706', path: 'sdks/sandbox/go/sandbox_wait_running_test.go', symbol: 'TestCreateSandbox_TerminalStatusBeforeCleanup', lines: [67, 127], role: '断言终态错误细节及一次 cleanup' },
    { id: 'health-auth', commitSha: 'c98834d1fa8b065a96ddc425466b7f5544576c57', path: 'sdks/sandbox/go/sandbox.go', symbol: 'isReadinessAuthError', lines: [629, 679], role: '内建 ping 的直接鉴权失败与自定义探测分流' },
    { id: 'pool-auth', commitSha: 'c98834d1fa8b065a96ddc425466b7f5544576c57', path: 'sdks/sandbox/go/pool.go', symbol: 'isReadinessAuthError', lines: [311, 354], role: '池不为内建直接认证拒绝继续换另一沙箱' },
    { id: 'health-regressions', commitSha: 'c98834d1fa8b065a96ddc425466b7f5544576c57', path: 'sdks/sandbox/go/sandbox_readiness_auth_test.go', symbol: 'TestWaitUntilReady_BuiltinProbeFailsFastOnAuthError', lines: [39, 104], role: '分别断言一次鉴权、暂态恢复与自定义超时' },
    { id: 'py-budget', commitSha: '93bed1f8b25f71ead258c395d1de79302d68886e', path: 'sdks/code-interpreter/python/src/code_interpreter/sync/code_interpreter.py', symbol: 'budget.run_sync', lines: [185, 227], role: '两层同步探针使用一份 readiness budget' },
    { id: 'py-budget-tests', commitSha: '93bed1f8b25f71ead258c395d1de79302d68886e', path: 'sdks/code-interpreter/python/tests/test_code_interpreter_create_and_delegation.py', symbol: 'test_sync_create_shares_ready_timeout_between_ping_and_runtime', lines: [354, 406], role: '五秒预算、剩余三秒、正常 60 秒与迟到成功' },
    {
      id: 'go-wait-for-execd',
      path: 'sdks/sandbox/go/sandbox.go',
      symbol: 'waitForExecd',
      lines: [436, 470],
      role: '在共享 `deadline` 内轮询 `resolveExecd`：仅放行 `404 + KUBERNETES::POD_IP_NOT_AVAILABLE` 重试，其余错误立即返回，超时抛出 `SandboxReadyTimeoutError`。',
    },
    {
      id: 'go-skip-health-doc',
      path: 'sdks/sandbox/go/sandbox.go',
      symbol: 'SkipHealthCheck',
      lines: [108, 118],
      role: '声明 `SkipHealthCheck` 语义：跳过健康探测但仍等待 `execd` 端点就绪。',
    },
    {
      id: 'test-go-endpoint-failures',
      path: 'sdks/sandbox/go/sandbox_endpoint_readiness_test.go',
      symbol: 'TestCreateEndpointFailures',
      lines: [118, 175],
      role: '表驱动对照 `404 SANDBOX_NOT_FOUND`、`403 POD_IP_NOT_AVAILABLE`、暂态重试超时与取消路径。',
    },
    {
      id: 'test-go-shared-deadline',
      path: 'sdks/sandbox/go/sandbox_endpoint_readiness_test.go',
      symbol: 'TestConnectEndpointSharesHealthDeadline',
      lines: [314, 339],
      role: '验证端点解析与健康探测共用同一超时预算，不会把两个阶段各自叠加成双倍等待。',
    },
    {
      id: 'k8s-batchsandbox-status',
      commitSha: '88adf455ec5a8ab573f71ebbbc60a6bf542c84ca',
      path: 'kubernetes/internal/controller/batchsandbox_status.go',
      symbol: 'patchBatchSandboxEndpoints',
      lines: [790, 811],
      role: '首次没有任何非空 IP 时跳过 metadata annotation 写，已有地址仍可清除。',
    },
    {
      id: 'k8s-status-order',
      commitSha: '88adf455ec5a8ab573f71ebbbc60a6bf542c84ca',
      path: 'kubernetes/internal/controller/batchsandbox_status.go',
      symbol: 'persistRuntimeView',
      lines: [739, 776],
      role: '先在所见 resourceVersion 上写 status，再 patch 端点 annotation。',
    },
    {
      id: 'test-k8s-batchsandbox-endpoints',
      commitSha: '88adf455ec5a8ab573f71ebbbc60a6bf542c84ca',
      path: 'kubernetes/internal/controller/batchsandbox_status_test.go',
      symbol: 'TestPatchBatchSandboxEndpoints',
      lines: [153, 187],
      role: 'fake client 核对首次全空不写且 RV 不变、保留原序号、已有地址可清空。',
    },
    {
      id: 'test-k8s-allocation-before-ip',
      commitSha: 'df8996aedd6c92a91f637b09d4e643e9375b4954',
      path: 'kubernetes/internal/controller/batchsandbox_status_test.go',
      symbol: 'TestPatchBatchSandboxEndpoints',
      lines: [153, 198],
      role: '独立 envtest 先持久化分配状态，稍后给 Pod IP 并补写 annotation。',
    },
  ],
  diagramTitle: 'OpenSandbox Go SDK 接入契约：Running 之后的端点解析分流',
  diagramCaption: '状态 Running 不等于端点可达；SDK 用错误码白名单区分“Pod IP 尚未分配”与“沙箱已不存在”。',
  diagramSvg: `<svg viewBox="0 0 820 246" width="820" height="246" role="img" aria-label="OpenSandbox Go SDK waitForExecd 端点就绪分流">
  <rect x="1" y="1" width="818" height="244" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="180" height="150" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="108" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">沙箱已 Running</text>
  <text x="108" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">waitForExecd(deadline)</text>
  <text x="108" y="110" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">即使 SkipHealthCheck=true</text>
  <text x="108" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">也必须先拿到 execd 端点</text>

  <path d="M202 58h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M202 104h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M202 148h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="234" y="24" width="568" height="44" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="250" y="43" font-size="12" font-weight="700" fill="var(--accent)">404 + KUBERNETES::POD_IP_NOT_AVAILABLE → 暂态重试</text>
  <text x="250" y="60" font-size="11.5" fill="var(--text-secondary)">按 readinessSleep(interval, deadline) 退避重查；耗尽共享预算返 SandboxReadyTimeoutError</text>

  <rect x="234" y="78" width="568" height="44" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="250" y="97" font-size="12" font-weight="700" fill="var(--accent)">普通 404 (SANDBOX_NOT_FOUND) / 403 / 其余错误 → 立即失败</text>
  <text x="250" y="114" font-size="11.5" fill="var(--text-secondary)">不进入重试循环，立刻向上返回原错误，避免白白空等整个超时窗口</text>

  <rect x="234" y="132" width="568" height="44" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="250" y="151" font-size="12" font-weight="700" fill="var(--accent)">拿到端点且未过 deadline → 进入健康检查（或跳过）</text>
  <text x="250" y="168" font-size="11.5" fill="var(--text-secondary)">若未设 SkipHealthCheck，沿用同一 deadline 继续 waitUntilReady</text>

  <rect x="18" y="190" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="213" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">接入失败时 SDK 仅执行一次清理尝试；未在真实 Kubernetes 集群验证端到端回收。</text>
</svg>`,
  sections: [
    {
      heading: '为什么 Running 不等于“能发命令”',
      body: [
        '在 Kubernetes 沙箱场景里，控制面把沙箱状态标为 `Running` 与 Pod 分配出可访问 IP 之间存在天然时间差。如果 Go SDK 看到 `Running` 就返回 `*Sandbox` 句柄，调用方立刻发起命令执行就会撞上尚未就绪的 `execd` 端点。',
        '反过来，如果 SDK 对一切 404 都盲目重试，又会踩进另一个坑：沙箱 ID 已经找不到时，客户端会把本应立即返回的错误拖到超时。OpenSandbox Go SDK 在 `waitForExecd()`（`sdks/sandbox/go/sandbox.go` L436-470）里给出精确分流：只有 `errors.As(err, &apiErr) && apiErr.StatusCode == 404 && apiErr.Response.Code == "KUBERNETES::POD_IP_NOT_AVAILABLE"` 才继续等待；哪怕是同样的错误码配了 `403 Forbidden`，或者普通 `404 SANDBOX_NOT_FOUND`，都会立刻短路返回错误。',
      ],
      evidence: ['go-wait-for-execd', 'test-go-endpoint-failures'],
    },
    {
      heading: '关闭健康探测仍须等端点，且与健康探测共用一份超时预算',
      body: [
        '调用方有时会设置 `SkipHealthCheck: true` 来跳过应用层健康探针，但这不等于跳过端点解析：`sandbox.go` 注释明确指出 `SkipHealthCheck` 只跳过健康检查，仍会等待 `execd` 端点可用，否则返回的句柄连目标地址都没有。',
        '同时，为了防止“等端点花光 30 秒 + 等健康检查再花 30 秒”把调用方拖成双倍超时，`waitForExecd()` 与 `waitUntilReady()` 共享同一个 `deadline`。并且 `waitForExecd()` 在 `resolveExecd()` 成功返回后还会再检查一次 `time.Now().Before(deadline)`，避免刚好踩线超时的迟到响应被当成按时就绪。创建路径先独立执行 waitForRunning，取得 Running 才创建这个用于端点和健康探测的 deadline。ConnectSandbox 已有 ID，从端点解析直接开始。',
      ],
      evidence: ['go-skip-health-doc', 'go-wait-for-execd', 'test-go-shared-deadline', 'go-create-stage-budget'],
      callout: {
        type: 'warning',
        title: '端点迟到时仍走超时',
        content: '测试时应特意让端点解析函数在 deadline 之后才返回 nil。正常成功、迟到成功、父上下文取消是三条不同的出口。',
      },
    },
    {
      heading: '服务端先记录分配状态，再补第一个端点',
      body: [
        '给 BatchSandbox 分到三个槽位，最初都没有 IP。端点是 metadata annotation，首写守卫只看两个条件：该 annotation 原先不存在，而且列表没有任何非空地址。Pod phase 不参与这个判定。有一个 IP 后会写入整个列表，例如 [空, 10.0.0.2, 空]，保留位置。先前发布的地址丢失时允许写成空槽，Pod 全部移出时允许写成空数组。',
        '服务端先比较并更新 status，再补端点 annotation。注解写也推进同一对象的 resourceVersion，因此状态的乐观锁需要先使用计算视图时观察的版本。88adf455 的 fake-client 用例检查首次全空时 annotation 不存在且 resourceVersion 不变，并检查后续填充和清空。另一固定版 df8996ae 通过 envtest 的 API server 先写 allocated=1，读回时 annotation 仍不存在，再补 Pod IP 并读到端点。这两组回归只覆盖各自控制器行为，Go SDK 端点重试来自独立测试。',
      ],
      evidence: ['k8s-batchsandbox-status', 'k8s-status-order', 'test-k8s-batchsandbox-endpoints', 'test-k8s-allocation-before-ip'],
    },
    {
      heading: '启动已经失败时，等待和清理各有结果',
      body: [
        '状态查询可能直接读到 Failed 或 Terminated。7ade63ee 立即返回带状态、原因和消息的诊断，接着用独立上下文尝试删除，并把终态错误返回给调用者。测试模拟删除成功且只发生一次，同时核对 ContainerFailed 和原消息。源码忽略删除返回值，删除也失败这条路径由代码确认。',
        'c98834d1 的内建 /ping 收到直接 401 或 403 时立即结束，保留 APIError 的业务码和 RequestID。429、503 后若探测到 200 仍可恢复。自定义 HealthCheck 的 401 则保留到超时的 LastErr，因为探测受调用者定义。Pool 遇到这类内建认证失败时清理已取出的 idle 并返回，不再换下一台或启动直接创建。Pool 分支来自实现，测试直接经过 WaitUntilReady。',
      ],
      evidence: ['terminal-phase', 'terminal-cleanup', 'terminal-regression', 'health-auth', 'pool-auth', 'health-regressions'],
    },
    {
      heading: '同一解释器就绪检查，第二个请求只拿剩余预算',
      body: [
        '同步 Python 解释器已拿到 sandbox 的端点，还要检查 execd 的 ping 与运行时是否能执行命令。93bed1f8 从同一 ReadinessBudget 调 is_healthy，让同步 HTTP 调用使用剩余时间。测试把初始化设为五秒，ping 模拟花两秒，后续 command 的读取超时至多三秒。创建完成后主动调用 is_healthy，两个请求又使用正常的 60 秒。',
        '另一个假时钟用例让探测返回 true 的时刻直接跳到十秒之后，check_ready 仍抛就绪超时。测试观察请求预算和结果判定，无真实 TCP 阻塞。',
      ],
      evidence: ['py-budget', 'py-budget-tests'],
    },
  ],
  verification: {
    input: "Go 对照 404 POD_IP_NOT_AVAILABLE、普通 404、403、关闭探测及共享预算。控制器分别模拟全空、首次有 IP、清除旧地址。另测启动终态、401、同步 Python 两段探测。",
    assertion: "Go 仅对精确暂态 404 重试，关闭探测仍等端点。创建先独立等 Running，端点和健康共用下一段截止时间。fake client 首次全空时不写 annotation，envtest 先分配后补 IP。启动终态保留诊断，内建鉴权一次即停，Python 后续探测只拿剩余预算。",
    result: "按独立的 Go、控制器和 Python 版本静态核对源码与回归，未运行上游测试。",
    limit: "Go 的迟到成功检查与 Pool 鉴权传递根据实现，Python 另有假时钟回归。未在真实集群或启动及清理重叠失败中复现。",
    command: "# 74de453f · 在 sdks/sandbox/go 目录运行\ngo test -v -run 'TestCreateEndpoint|TestConnectEndpoint|TestReadinessRejects'",
  },
  invariants: [
    '仅当响应同时满足 HTTP 404 与业务码 `KUBERNETES::POD_IP_NOT_AVAILABLE` 时才重试端点解析。',
    '`SkipHealthCheck: true` 只跳过健康探测，不得跳过 `execd` 端点解析。',
    '端点解析与健康探测必须共享同一 `deadline`，避免串行阶段放大总等待时间。',
  ],
  codeExcerpts: [
    {
      title: '按精确错误码分流暂态重试与快速失败',
      lang: 'go',
      code: `err := s.resolveExecd(waitCtx)
if ctx.Err() != nil {
    return ctx.Err()
}
if err == nil {
    if time.Now().Before(deadline) {
        return nil
    }
    return readyTimeout()
}
if waitCtx.Err() != nil {
    return readyTimeout()
}
var apiErr *APIError
if !errors.As(err, &apiErr) || apiErr.StatusCode != 404 ||
   apiErr.Response.Code != "KUBERNETES::POD_IP_NOT_AVAILABLE" {
    return err
}
// 在剩余预算内等待后重查`,
      caption: '本站伪代码，提炼一次端点解析后的分流；实际 SDK 在下一轮检查 deadline，并保留 LastErr。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.16',
      ref: '74de453',
      url: 'https://github.com/opensandbox-group/OpenSandbox/commit/74de453f1bcc084c18c77e445407d8d1e6177b49',
      change: '在 Go SDK 中将 `waitForExecd` 纳入创建与连接就绪流程，按精确错误码重试并共享健康探测超时预算。',
    },
    {
      date: '2026.12.20',
      ref: '88adf45',
      url: 'https://github.com/alibaba/OpenSandbox/commit/88adf455ec5a8ab573f71ebbbc60a6bf542c84ca',
      change: '引入服务端端点发布的补充对照。该条目于 2026.12.31 重新校对首写守卫和测试性质。',
    },
    {
      date: '2026.12.31',
      ref: '88adf455 / df8996ae · 校订',
      url: 'https://github.com/opensandbox-group/OpenSandbox/commit/88adf455ec5a8ab573f71ebbbc60a6bf542c84ca',
      change: '端点写入是 metadata annotation。首次全空跳过写入与 Pod phase 无关；状态写在前。分列 fake client 与独立 envtest，并修正 SDK 迟到成功的伪代码。',
    },
    {
      date: '2026.12.31',
      ref: '7ade63ee / c98834d1',
      url: 'https://github.com/opensandbox-group/OpenSandbox/commit/7ade63ee242cf3491e7a656c94e22f961d270706',
      change: 'Go SDK 区分生命周期终态和探测鉴权失败，初次清理与原诊断分开。',
    },
    {
      date: '2026.12.31',
      ref: '93bed1f8',
      url: 'https://github.com/opensandbox-group/OpenSandbox/commit/93bed1f8b25f71ead258c395d1de79302d68886e',
      change: '新增同步 Python 解释器两探针共用预算。',
    },
  ],
  engineeringChecklist: [
    '对 Go 内建 probe、调用者自定义 probe 和 pool 分别注入 401，核对探测次数与返回错误。',
    '在同步解释器首个 probe 消耗部分预算，记录第二个请求超时参数和创建后的请求配置。',
    'SDK 轮询远端就绪时，绝不要把“所有 404”当成暂态错误——必须同时校验业务错误码（如 `POD_IP_NOT_AVAILABLE`）。',
    '单独观察进入 Running 用时，以及端点解析和健康探测共享的 deadline。不要把后两段的测试结论当成整个 Create 的超时上界。',
    '提供跳过健康检查开关时，仍应保证连接地址已解析完成再交出客户端句柄。',
    '对首次发布与已有地址被清除分别核对 annotation；首次全空的 fake-client 用例比较 resourceVersion，envtest 则独立检查先分配、再发布 IP。',
  ],
  relatedLessonIds: ['background-tasks', 'agent-loop-protocol'],
  relatedArticleIds: ['openai-unrolling-codex'],
};

export default teardown;
