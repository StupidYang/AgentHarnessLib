import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'opensandbox-go-endpoint-readiness',
  repo: 'opensandbox-group/OpenSandbox',
  repoUrl: 'https://github.com/opensandbox-group/OpenSandbox',
  language: 'Go',
  subsystem: 'sandbox',
  commitSha: '74de453f1bcc084c18c77e445407d8d1e6177b49',
  analyzedDate: '2026.12',
  sortOrder: 20261216,
  title: 'OpenSandbox 沙箱报告 Running，为什么 Go SDK 还不能返回可用句柄？',
  subtitle: '拆解 Go SDK 的 `waitForExecd`：区分暂态端点未分配与普通 404，以及关闭健康探测后为何仍须等端点就绪。',
  difficulty: '进阶',
  readMinutes: 7,
  oneLiner:
    '沙箱控制面已经把状态切到 `Running`，但 Kubernetes Pod IP 可能还没同步到端点表里。如果 SDK 看到 `Running` 就立刻返回句柄，调用方第一条命令就会扑空；如果对所有 404 盲目重试，又会在沙箱已被删除时白白空等到超时。OpenSandbox Go SDK 只对 `404 + KUBERNETES::POD_IP_NOT_AVAILABLE` 重试，并让端点解析与健康探测共享同一份超时预算。',
  keyFindings: [
    '`waitForExecd()` 只重试精确匹配 `StatusCode == 404 && Response.Code == "KUBERNETES::POD_IP_NOT_AVAILABLE"` 的暂态错误；普通 `404 SANDBOX_NOT_FOUND` 或 `403` 会立刻短路返回错误，不消耗剩余超时预算。',
    '即使配置了 `SkipHealthCheck: true`，SDK 依然会等待 `execd` 端点解析成功（源码注释明确写明“skips health probes but still waits for the execd endpoint”），防止返回没有可用地址的空壳句柄。',
    '端点等待与后续健康探测共享同一个 `deadline`（`TestConnectEndpointSharesHealthDeadline`），且 `waitForExecd()` 在 `resolveExecd()` 返回成功后仍复核 `time.Now().Before(deadline)`，避免超预算后的迟到结果混入成功路径。',
  ],
  sourceFiles: [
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
      symbol: 'setConditionInStatus',
      lines: [45, 90],
      role: '演进（T-40-E1）：服务端控制器侧在 Pod 处于 Pending 且尚未分配 IP 时延后写批量端点，不提前写入空端点，待地址就绪后再补写。',
    },
    {
      id: 'test-k8s-batchsandbox-endpoints',
      commitSha: '88adf455ec5a8ab573f71ebbbc60a6bf542c84ca',
      path: 'kubernetes/internal/controller/batchsandbox_status_test.go',
      symbol: 'TestPatchBatchSandboxEndpoints',
      lines: [150, 220],
      role: '对照 Pending 无 IP 不写空端点、地址就绪后补写以及已有地址保留；envtest 不代表真实 K8s 网络。',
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
        '反过来，如果 SDK 对一切 404 都盲目重试，又会踩进另一个坑：沙箱明明已经因为配额或清理变成 `SANDBOX_NOT_FOUND`，客户端却傻等完整超时才报错。OpenSandbox Go SDK 在 `waitForExecd()`（`sdks/sandbox/go/sandbox.go` L436-470）里给出精确分流：只有 `errors.As(err, &apiErr) && apiErr.StatusCode == 404 && apiErr.Response.Code == "KUBERNETES::POD_IP_NOT_AVAILABLE"` 才继续等待；哪怕是同样的错误码配了 `403 Forbidden`，或者普通 `404 SANDBOX_NOT_FOUND`，都会立刻短路返回错误。',
      ],
      evidence: ['go-wait-for-execd', 'test-go-endpoint-failures'],
    },
    {
      heading: '关闭健康探测仍须等端点，且与健康探测共用一份超时预算',
      body: [
        '调用方有时会设置 `SkipHealthCheck: true` 来跳过应用层健康探针，但这不等于跳过端点解析：`sandbox.go` 注释明确指出 `SkipHealthCheck` 只跳过健康检查，仍会等待 `execd` 端点可用，否则返回的句柄连目标地址都没有。',
        '同时，为了防止“等端点花光 30 秒 + 等健康检查再花 30 秒”把调用方拖成双倍超时，`waitForExecd()` 与 `waitUntilReady()` 共享同一个 `deadline`。并且 `waitForExecd()` 在 `resolveExecd()` 成功返回后还会再检查一次 `time.Now().Before(deadline)`，杜绝刚好踩线超时的迟到响应被当成按时就绪。',
      ],
      evidence: ['go-skip-health-doc', 'go-wait-for-execd', 'test-go-shared-deadline'],
      callout: {
        type: 'warning',
        title: '静态核对与边界说明',
        content:
          '本机未安装 Go 工具链，未运行 `go test`。结论基于固定提交 `74de453f` 与 `88adf455` 源码与单测静态核对；envtest 控制器测试不代表真实 Kubernetes 集群网络表现。',
      },
    },
    {
      heading: '演进（T-40-E1）：服务端视角——Pod 尚未分配 IP，批量端点应该先空写还是延后？',
      body: [
        '补齐服务端控制器侧证据：在 `kubernetes/internal/controller/batchsandbox_status.go`（`88adf455`）中，当 Pod 仍处于 Pending 且尚未拿到 IP 时，控制器不再提前把空端点写进 `BatchSandbox` 状态，而是延后到 Pod 地址真正就绪后再补写端点，并与已有地址的增量更新区分开（`TestPatchBatchSandboxEndpoints` 静态核验）。这样与下游 Go SDK 的 `POD_IP_NOT_AVAILABLE` 暂态等待形成两端闭环；但仍需注意 envtest 不代表真实 Kubernetes CNI 网络行为。',
      ],
      evidence: ['k8s-batchsandbox-status', 'test-k8s-batchsandbox-endpoints'],
    },
  ],
  verification: {
    input:
      '固定提交 `74de453f` 的 `sandbox.go` 与 `sandbox_endpoint_readiness_test.go`：包含 `404 SANDBOX_NOT_FOUND`、`403 POD_IP_NOT_AVAILABLE`、暂态 `404 POD_IP_NOT_AVAILABLE` 恢复、超时与共享预算用例。',
    assertion:
      '仅 `404 + KUBERNETES::POD_IP_NOT_AVAILABLE` 触发重试；普通 404 与非 404 立刻返回错误；关闭健康探测仍等待端点；端点解析与健康探测共享单一 `deadline`。',
    result:
      '本机未安装 Go 工具链，未执行 `go test`；结论基于固定提交 `74de453f1bcc084c18c77e445407d8d1e6177b49` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 4 条引用路径、行号与符号文本。',
    limit:
      '未运行 `go test`，未在真实集群验证 Pod IP 分配抖动及清理失败后的孤儿回收。',
    command:
      '在 OpenSandbox/sdks/sandbox/go 目录安装 Go 后运行：go test -v -run "TestCreateEndpoint|TestConnectEndpoint|TestReadinessRejects"',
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
if err == nil && time.Now().Before(deadline) {
    return nil
}
var apiErr *APIError
if !errors.As(err, &apiErr) || apiErr.StatusCode != 404 ||
   apiErr.Response.Code != "KUBERNETES::POD_IP_NOT_AVAILABLE" {
    return err // 普通 404 / 403 / 5xx 立刻失败，不空等
}`,
      caption: '本站伪代码，提炼 `waitForExecd()` 在共享 deadline 内筛选可重试错误的核心判断。',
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
      change: '【T-40-E1 演进】补齐服务端控制器证据：`batchsandbox_status.go` 在 Pod Pending 且无 IP 时延后写端点而非先写空端点，地址就绪后再补写（静态核验，envtest 不代表真实 K8s 网络）。',
    },
  ],
  engineeringChecklist: [
    'SDK 轮询远端就绪时，绝不要把“所有 404”当成暂态错误——必须同时校验业务错误码（如 `POD_IP_NOT_AVAILABLE`）。',
    '多阶段就绪（Running → 解析端点 → 健康探测）必须共享一个 `context.WithDeadline`，防止超时成倍膨胀。',
    '提供跳过健康检查开关时，仍应保证连接地址已解析完成再交出客户端句柄。',
  ],
  relatedLessonIds: ['background-tasks', 'agent-loop-protocol'],
  relatedArticleIds: ['openai-unrolling-codex'],
};

export default teardown;
