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
  subtitle: '拆解 Python SDK（`manager.py`）与 Go SDK（`sandbox.go`）：区分恢复后的沙箱存活寿命与客户端等待就绪超时，校验正整数秒边界。',
  difficulty: '入门',
  readMinutes: 6,
  oneLiner:
    '恢复（resume）一个暂停中的沙箱时，有两个名字都带 `timeout` 的参数极易混淆：一个是传给服务端的**恢复后存活寿命（resume lifetime）**，决定沙箱恢复后多久自动过期；另一个是客户端本地的**就绪等待超时（readiness timeout）**，决定 SDK 最多等多久才放弃连接。OpenSandbox 在 Python 与 Go SDK 中将两者清晰拆开并严格校验。',
  keyFindings: [
    'Python SDK `manager.py`（`5c8a526a` L275-296）的 `resume_sandbox(sandbox_id, *, timeout: timedelta | None = None)` 明确注释 `timeout` 为“恢复后的沙箱存活寿命（以正整秒发送）”；`test_resume_request.py`（L31-105）对照了未传（省略请求体字段）、自定义正整数秒与非法值（0/负数/非整秒拒绝）的请求序列化边界。',
    'Go SDK `sandbox.go`（`b07d1aba` L482-505）进一步将两者拆成 `ResumeSandbox(..., opts ...ReadyOptions)` 与 `ResumeSandboxWithTimeout(..., timeoutSeconds int, opts ...ReadyOptions)`：`timeoutSeconds` 是远端恢复后的存活时长，而 `ReadyOptions` 才是客户端等待 Running/execd/健康检查的就绪超时选项。',
    '客户端参数只负责向控制面发送合法的期望寿命，具体集群的实际回收与失效时刻仍受服务端调度与时钟影响，仅凭客户端参数不能保证精确到毫秒的集群失效时刻。',
  ],
  sourceFiles: [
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
      heading: '把“沙箱还能活多久”和“客户端最多等多久”在 API 签名里拆清',
      body: [
        '在云沙箱 SDK 中，如果只暴露一个模糊的 `timeout` 参数，调用方很容易把“等待恢复就绪的 30 秒超时”错传成“沙箱恢复后只活 30 秒就销毁”。Python SDK（`5c8a526a`）在 `manager.py` 与 `test_resume_request.py` 中明确校验 `resume` 携带的可选正整秒存活寿命（未传则省略字段、非法值在发请求前拒绝）；Go SDK（`b07d1aba`）则通过 `ResumeSandboxWithTimeout(..., timeoutSeconds, opts ...ReadyOptions)` 从函数签名上将远端存活寿命与客户端就绪等待超时彻底分开。',
      ],
      evidence: ['opensandbox-py-resume-lifetime', 'test-opensandbox-py-resume', 'opensandbox-go-resume-options', 'test-opensandbox-go-resume'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未运行 Python pytest 或 Go `go test`；结论基于固定提交 `5c8a526a`（Python）与 `b07d1aba`（Go）源码与单测静态核对，不代表对线上集群精确 TTL 回收时刻的实测。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `5c8a526a`（Python `manager.py` + `test_resume_request.py`）与 `b07d1aba`（Go `sandbox.go` + `opensandbox_test.go`）：对照未传、正整秒与非法值。',
    assertion:
      '未传时省略请求体寿命字段；正整秒正确序列化；0/负数/非整秒被拒绝；Go SDK 将 `timeoutSeconds` 与 `ReadyOptions` 分离。',
    result:
      '本轮未运行本地 Python/Go 测试；结论基于两笔固定提交源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 4 条引用路径、行号与符号文本。',
    limit:
      '未运行本地测试，未涵盖 C# SDK 源码及真实集群控制面的实际过期回收延迟。',
    command:
      '分别在 sdks/sandbox/python 运行 pytest -q tests/test_resume_request.py 与在 sdks/sandbox/go 运行 go test -v -run TestResumeSandbox',
  },
  invariants: [
    '远端沙箱存活寿命（resume lifetime）与客户端就绪等待超时（readiness timeout）属于不同计时域，必须在 API 契约与文档用词上明确区分。',
    '可选的 resume lifetime 仅接受正整数秒，非法值在客户端序列化前即拒绝。',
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
  ],
  engineeringChecklist: [
    '设计恢复/续租 API 时，避免只叫 `timeout`——把远端资源寿命命名为 `lifetime` / `ttlSeconds`，把客户端等待命名为 `readyTimeout`。',
    '在客户端发请求前即校验 TTL 必须为正整数秒，避免把 `0` 或小数秒发给服务端造成意外立刻过期。',
  ],
  relatedLessonIds: ['tools-and-mcp', 'background-tasks'],
  relatedArticleIds: ['openai-unrolling-codex'],
};

export default teardown;
