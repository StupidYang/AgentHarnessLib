import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'opensandbox-resume-expiry',
  repo: 'opensandbox-group/OpenSandbox',
  repoUrl: 'https://github.com/opensandbox-group/OpenSandbox',
  language: 'Python / Go',
  subsystem: 'runtime-protocol',
  commitSha: '5c8a526ae1f20cd66e38462187727ef046f4e3d1',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'OpenSandbox 的 resume lifetime 和 readiness timeout 是同一种计时吗？',
  subtitle: '分开实例寿命、连接等待与 ingress 唤醒的终止条件',
  difficulty: '入门',
  readMinutes: 5,
  oneLiner: '恢复请求设置的是远端沙箱还能存活多久。随后连接实例时使用的是另一组就绪选项，本地超时不能证明实例已过期。',
  keyFindings: [
    'Python SDK `manager.py`（`5c8a526a` L275-296）的 `resume_sandbox(sandbox_id, *, timeout: timedelta | None = None)` 明确注释 `timeout` 为“恢复后的沙箱存活寿命（以正整秒发送）”；`test_resume_request.py`（L31-105）对照了未传（省略请求体字段）、自定义正整数秒与非法值（0/负数/非整秒拒绝）的请求序列化边界。',
    'Go SDK `sandbox.go`（`b07d1aba` L482-505）进一步将两者拆成 `ResumeSandbox(..., opts ...ReadyOptions)` 与 `ResumeSandboxWithTimeout(..., timeoutSeconds int, opts ...ReadyOptions)`：`timeoutSeconds` 是远端恢复后的存活时长，而 `ReadyOptions` 才是客户端等待 Running/execd/健康检查的就绪超时选项。',
    '客户端参数只负责向控制面发送合法的期望寿命，具体集群的实际回收与失效时刻仍受服务端调度与时钟影响，仅凭客户端参数不能保证精确到毫秒的集群失效时刻。',
    'Ingress 的唤醒尝试有独立寿命和并发名额。永久拒绝结束共享尝试，等待预算不能把这个结果变成可重试。',
  ],
  sourceFiles: [
    { id: 'wake-release', path: 'components/ingress/pkg/wake/flight.go', commitSha: '2a4ec3bc63df4209b3e93668648d58746a79925c', symbol: 'finish', lines: [97, 153], role: '结束时唤醒等待方、删除登记并归还恢复名额' },
    { id: 'wake-reprobe', path: 'components/ingress/pkg/wake/flight.go', commitSha: '2a4ec3bc63df4209b3e93668648d58746a79925c', symbol: 'establishResume', lines: [170, 241], role: '冲突或空 checkpoint 的不明确成功触发重新探测' },
    { id: 'wake-poll', path: 'components/ingress/pkg/wake/flight.go', commitSha: '2a4ec3bc63df4209b3e93668648d58746a79925c', symbol: 'pollUntilReady', lines: [244, 271], role: '终态与永久拒绝终结已接受的唤醒，短暂错误由退避等待' },
    { id: 'wake-reprobe-test', path: 'components/ingress/pkg/wake/wake_test.go', commitSha: '2a4ec3bc63df4209b3e93668648d58746a79925c', symbol: 'TestWakeEndsImmediatelyOnReprobePermanentRejection', lines: [506, 557], role: '在两种不明确分支验证一次恢复、两次探测及名额归还' },
    {
      id: 'opensandbox-py-resume-lifetime',
      path: 'sdks/sandbox/python/src/opensandbox/manager.py',
      symbol: 'resume_sandbox',
      lines: [275, 296],
      role: 'Python SDK 恢复入口：接收可选正整秒 `timeout` 作为恢复后沙箱存活寿命，未传时由服务端默认决定。',
    },
    {
      id: 'test-opensandbox-py-resume',
      path: 'sdks/sandbox/python/tests/test_resume_request.py',
      symbol: 'test_resume_lifetime_is_optional_and_requires_positive_whole_seconds',
      lines: [31, 95],
      role: '验证 resume lifetime 可选、要求正整秒并拒绝非法值，以及同步/异步适配器请求体序列化一致。',
    },
    {
      id: 'opensandbox-go-resume-options',
      commitSha: 'b07d1abaaae7c042ade73fa95a500ec39f27d039',
      path: 'sdks/sandbox/go/sandbox.go',
      symbol: 'ResumeSandboxWithTimeout',
      lines: [480, 505],
      role: 'Go SDK 对齐（b07d1aba）：将远端恢复寿命 `timeoutSeconds` 与客户端就绪选项 `ReadyOptions` 显式分离。',
    },
    {
      id: 'test-opensandbox-go-resume',
      commitSha: 'b07d1abaaae7c042ade73fa95a500ec39f27d039',
      path: 'sdks/sandbox/go/opensandbox_test.go',
      symbol: 'TestResumeSandboxWithTimeout',
      lines: [534, 575],
      role: 'Go SDK 对照测试（b07d1aba）：验证带/不带恢复寿命及就绪选项时的请求参数与重连行为。',
    },
  ],
  diagramTitle: 'OpenSandbox 恢复沙箱的两种计时：远端存活寿命 vs 本地就绪超时',
  diagramCaption: '两者作用域完全不同：前者发给服务端决定何时过期回收，后者留在客户端决定等多久就绪。',
  diagramSvg: `<svg viewBox="0 0 820 230" width="820" height="230" role="img" aria-label="OpenSandbox resume lifetime 与 readiness timeout 区分">
  <rect x="1" y="1" width="818" height="228" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="380" height="134" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="208" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">计时 1：Resume Lifetime（远端存活寿命）</text>
  <text x="208" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">Python: resume_sandbox(timeout=...) / Go: timeoutSeconds</text>
  <text x="208" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">可选正整秒；非法值（≤0/非整秒）在客户端直接拒绝</text>
  <text x="208" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">序列化进 resume 请求体交由控制面设定新过期时间</text>

  <rect x="422" y="24" width="380" height="134" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="612" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">计时 2：Readiness Timeout（本地就绪超时）</text>
  <text x="612" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">Go: opts ...ReadyOptions</text>
  <text x="612" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">仅控制客户端等待 Running / execd / 健康检查的预算</text>
  <text x="612" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">不会延长或缩短沙箱在集群里的生命周期</text>

  <rect x="18" y="174" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="197" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">仅凭客户端请求参数不能保证具体集群的精确回收时刻；本篇静态核验 Python 与 Go 两端 SDK。</text>
</svg>`,
  sections: [
    {
      heading: '设置两分钟寿命，客户端也会等待两分钟吗？',
      body: [
        '在 Python 适配器测试里，调用者传入两分钟的 timedelta，检查同步和异步请求体中的 timeout 都是 120。这个数字描述恢复后沙箱的寿命。未指定时，适配器走不传这个参数的分支。',
        '另一个 Go 提交把 `timeoutSeconds` 交给生命周期客户端，随后才调用 `ConnectSandbox`，把就绪选项传进去。设置远端寿命并不会自动调整本地等待时间。',
        '复现时可给远端较长的寿命，给连接设很短的等待时间。连接超时后应先查询实例状态，再决定是否重新操作，不能由本地超时推断实例已过期。',
      ],
      evidence: [
        'opensandbox-py-resume-lifetime',
        'test-opensandbox-py-resume',
        'opensandbox-go-resume-options',
        'test-opensandbox-go-resume',
      ],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content: '本轮未运行 Python pytest 或 Go `go test`；结论基于固定提交 `5c8a526a`（Python）与 `b07d1aba`（Go）源码与单测静态核对，不代表对线上集群精确 TTL 回收时刻的实测。',
      },
    },
    {
      heading: '预算还有剩，网关要继续替请求等吗？',
      body: [
        'Ingress 版本 2a4ec3bc 为同一个沙箱的唤醒维护共享 flight。恢复到期和客户端连接超时之外，网关还区分调用者可停放多久与恢复尝试可占用名额多久。调用方脱离等待时，后台尝试仍有它自己的最大寿命。',
        '沙箱先报告暂停，恢复提交返回 checkpoint 冲突。网关再次探测，若读到新的 checkpoint 就能据此重新提交，读到已在收敛则可接入现有恢复。返回 LifecycleRejected 或 NotFound 时，立即结束 flight。暂时错误会进入退避循环。已进入后置 readiness 轮询的尝试也把这两个错误作为终态。',
        '回归令第二次探测返回带 PermissionDenied 说明的 LifecycleRejected。第一次提交无论遇到 checkpoint 冲突，还是 checkpoint 为空时收到语义不明的 AlreadyRunning，都断言只恢复一次、探测两次，唤醒调用返回拒绝，恢复名额随后归零。测试用足够长的等待预算，把永久拒绝和时间耗尽区分开。',
      ],
      evidence: ['wake-release', 'wake-reprobe', 'wake-poll', 'wake-reprobe-test'],
    },
  ],
  verification: {
    input:
      'SDK 模拟未传、正整秒与非法值。Ingress 另用 fake lifecycle 由暂停进入恢复冲突或空 checkpoint 已运行，再令探测永久拒绝。',
    assertion:
      'SDK 分别观察省略、正整秒编码、非法输入拒绝及 Go 选项独立。Ingress 返回 LifecycleRejected，恢复一次、探测两次并归还名额。',
    result:
      '仅静态核对三笔固定提交的实现及回归断言，本轮未运行 Python 或 Go 上游测试。',
    limit:
      '未涉及真实集群控制面的过期回收、网关多副本或正在断开连接的真实客户端。',
    command:
      '分别在 sdks/sandbox/python 运行 pytest -q tests/test_resume_request.py 与在 sdks/sandbox/go 运行 go test -v -run TestResumeSandbox',
  },
  invariants: [
    '远端沙箱存活寿命（resume lifetime）与客户端就绪等待超时（readiness timeout）属于不同计时域，必须在 API 契约与文档用词上明确区分。',
    '可选的 resume lifetime 仅接受正整数秒，非法值在客户端序列化前即拒绝。',
    '共享唤醒的后台寿命与单个等待者可停放的时间各有上限。永久拒绝使等待提前收敛。',
  ],
  codeExcerpts: [
    {
      title: 'Go SDK 将远端恢复寿命与本地就绪选项分离',
      lang: 'go',
      code: `// timeoutSeconds 控制远端沙箱恢复后的存活寿命；opts 控制客户端等待就绪超时
sb, err := ResumeSandboxWithTimeout(ctx, cfg, sandboxID, 600, ReadyOptions{
    Timeout: 30 * time.Second,
})`,
      caption: '本站示例，展示 `ResumeSandboxWithTimeout` 对两种计时的显式区分。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: '5c8a526 / b07d1ab',
      url: 'https://github.com/opensandbox-group/OpenSandbox/commit/5c8a526ae1f20cd66e38462187727ef046f4e3d1',
      change: '梳理 OpenSandbox Python 与 Go SDK 中 resume lifetime 校验序列化及与 readiness timeout 的边界区分。',
    },
    {
      date: '2026.12.24',
      ref: '审校 5c8a526a',
      url: 'https://github.com/opensandbox-group/OpenSandbox/commit/5c8a526ae1f20cd66e38462187727ef046f4e3d1',
      change: '恢复寿命与连接等待分别传递，补上两分钟转换成 120 秒的实际断言。',
    },
    {
      date: '2026.12.29',
      ref: '2a4ec3bc · #4177',
      url: 'https://github.com/opensandbox-group/OpenSandbox/commit/2a4ec3bc63df4209b3e93668648d58746a79925c',
      change: '补入 ingress 唤醒时再次探测的终态分类，区分调用者等待预算和持有恢复名额的后台寿命。',
    },
  ],
  engineeringChecklist: [
    '设计恢复/续租 API 时，避免只叫 `timeout`——把远端资源寿命命名为 `lifetime` / `ttlSeconds`，把客户端等待命名为 `readyTimeout`。',
    '在客户端发请求前即校验 TTL 必须为正整数秒，避免把 `0` 或小数秒发给服务端造成意外立刻过期。',
    '在 checkpoint 冲突后的第二次探测注入 LifecycleRejected，核对返回错误和名额，对照一次短暂 unavailable。',
  ],
  relatedLessonIds: ['tools-and-mcp', 'background-tasks'],
  relatedArticleIds: ['openai-unrolling-codex'],
};

export default teardown;
