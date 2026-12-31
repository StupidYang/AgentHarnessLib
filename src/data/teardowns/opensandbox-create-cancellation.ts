import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'opensandbox-create-cancellation',
  repo: 'opensandbox-group/OpenSandbox',
  repoUrl: 'https://github.com/opensandbox-group/OpenSandbox',
  language: 'Python',
  subsystem: 'sandbox',
  commitSha: 'd1f13ac9eaa1037c5274571e850d0af3ac1aa848',
  analyzedDate: '2026.12',
  sortOrder: 20261215,
  title: 'OpenSandbox 用户取消创建环境时，远端可能刚创建成功，先等还是先清理？',
  subtitle: '拆解 `KubernetesSandboxService` 的 `_finish_kubernetes_write`：取消先屏蔽并等在途写结清，再走受保护回滚。',
  domain: '沙箱与运行环境',
  mechanisms: ['取消传播', '事务与回滚', '资源回收'],
  scenarios: ['用户中途打断', '环境启动或退出'],
  difficulty: '专家',
  readMinutes: 7,
  oneLiner:
    '客户端在沙箱创建中途断连或取消，Python 协程收到 `CancelledError`，但提交到线程池的 Kubernetes 写请求仍在路上。如果不等写入落地就立刻 `delete_workload`，删除可能扑空（404）随后留下孤儿 Pod/PVC。OpenSandbox 用 `CancelScope(shield=True)` 先把在途写入等完，再执行受保护的回滚删除。',
  keyFindings: [
    '`_finish_kubernetes_write()` 把同步 K8s 写调用提交到 executor 线程并直接持有 `write_future`；捕获 `asyncio.CancelledError` 后，在 `anyio.CancelScope(shield=True)` 中循环 `await asyncio.shield(write_future)` 直到该次写入真正结清。',
    '在途写入结清后才进入外层回滚：`except asyncio.CancelledError:` 检查 `provisioning_workload and workload_left_alive`，再通过同一 `_finish_kubernetes_write(rollback_workload)` 发起删除，避免回滚本身被重复取消打断。',
    '如果原写入在取消期间本身就失败了，`_finish_kubernetes_write()` 会记录告警但仍重抛 `CancelledError`；回滚阶段遇到 404（对象已被 TTL 控制器或未创建）视作已安全清理，允许后续 PVC 清扫继续。',
  ],
  sourceFiles: [
    {
      id: 'k8s-finish-write',
      path: 'server/opensandbox_server/services/k8s/kubernetes_service.py',
      symbol: '_finish_kubernetes_write',
      lines: [173, 199],
      role: '取消时屏蔽 AnyIO CancelScope 并循环等待在途 executor 写 Future 结清，记录写入失败并重抛 `CancelledError`。',
    },
    {
      id: 'k8s-create-cancel-rollback',
      path: 'server/opensandbox_server/services/k8s/kubernetes_service.py',
      symbol: 'workload_left_alive',
      lines: [1325, 1358],
      role: '区分正常交接、HTTPException 清理与 `CancelledError` 触发的受保护 `rollback_workload` 路径。',
    },
    {
      id: 'test-k8s-cancel-order',
      path: 'server/tests/k8s/test_kubernetes_service.py',
      symbol: 'test_cancellation_settles_in_flight_write_before_rollback',
      lines: [2752, 2817],
      role: '阻塞在途 PVC/Workload/OwnerReference 写入，分别用 AnyIO 取消和任务取消验证写入先结清、再触发 delete 与 sweep。',
    },
    {
      id: 'docker-cancel-rollback',
      commitSha: '7dad650cf95095c0a24af6080f5654bfbb3f80fe',
      path: 'server/opensandbox_server/services/docker/docker_service.py',
      symbol: '_rollback_cancelled',
      lines: [700, 780],
      role: '演进（7dad650c）：Docker 创建在守护线程中执行 `_provision_sandbox`，通过 `state_lock` 协调 `cancelled`/`provisioned` 并用 `await_shielded(settled)` 保证回滚与零事件循环报错。',
    },
    {
      id: 'test-docker-cancel-disconnect',
      commitSha: '7dad650cf95095c0a24af6080f5654bfbb3f80fe',
      path: 'server/tests/test_routes_create_delete.py',
      symbol: 'test_docker_create_sandbox_mid_flight_disconnect_rolls_back_without_loop_error',
      lines: [860, 920],
      role: '演进（7dad650c）：阻塞 `_provision_sandbox` 后取消任务，验证 `delete_sandbox` 恰好被调用 1 次且 `loop_errors == []`。',
    },
    { id: 'py-cleanup-boundary', commitSha: '35e937025f565d8d902d929d63dcb9d624d5b70f', path: 'sdks/sandbox/python/src/opensandbox/sandbox.py', symbol: '_cleanup_failed_init', lines: [768, 778], role: '按完成状态和 transport 归属释放本地资源' },
    { id: 'py-finally', commitSha: '35e937025f565d8d902d929d63dcb9d624d5b70f', path: 'sdks/sandbox/python/src/opensandbox/sandbox.py', symbol: 'kill_sandbox', lines: [906, 936], role: '远端回滚坠入异常仍进入本地 finally' },
    { id: 'cancel-owned-test', commitSha: '35e937025f565d8d902d929d63dcb9d624d5b70f', path: 'sdks/sandbox/python/tests/test_create_endpoint_readiness.py', symbol: 'test_cancelled_create_rollback_releases_only_owned_transport', lines: [467, 505], role: '取消落在 DELETE 中，检查两种归属的 close 次数' },
    { id: 'docker-response', commitSha: '4772ec1c531486688c8dcc536a7fc566f9fcb44c', path: 'server/opensandbox_server/services/docker/docker_service.py', symbol: 'CreateSandboxResponse', lines: [1218, 1249], role: '响应构造失败时在现有生命周期锁内回滚，保存原异常' },
    { id: 'docker-response-test', commitSha: '4772ec1c531486688c8dcc536a7fc566f9fcb44c', path: 'server/tests/test_docker_service.py', symbol: 'test_create_sandbox_rolls_back_when_response_construction_fails', lines: [7927, 7964], role: '检查异常对象、资源删除次数和过期计时清理' },
  ],
  diagramTitle: 'OpenSandbox Kubernetes 创建取消时间线：先 settle 在途写，再执行受保护回滚',
  diagramCaption: '如果取消时直接并发 delete，可能与在途 create 竞态留下孤儿资源；shield 等待把“是否已创建”变成确定态后再清理。',
  diagramSvg: `<svg viewBox="0 0 820 250" width="820" height="250" role="img" aria-label="OpenSandbox Kubernetes 创建中途取消与回滚时间线">
  <rect x="1" y="1" width="818" height="248" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="176" height="154" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="106" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">1. 在途 K8s 写入</text>
  <text x="106" y="84" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">executor 线程执行</text>
  <text x="106" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">PVC / Workload CR</text>
  <text x="106" y="138" font-size="11.5" font-weight="600" text-anchor="middle" fill="var(--text)">此时收到 CancelledError</text>

  <path d="M198 100h26m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="228" y="24" width="256" height="154" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="356" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">2. _finish_kubernetes_write 屏蔽等待</text>
  <text x="356" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">anyio.CancelScope(shield=True)</text>
  <text x="356" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">循环 await asyncio.shield(write_future)</text>
  <text x="356" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">写入成功或异常均先结清，</text>
  <text x="356" y="154" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">再向外重抛 CancelledError</text>

  <path d="M488 100h26m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="518" y="24" width="284" height="154" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="660" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">3. 受保护回滚（rollback_workload）</text>
  <text x="660" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">workload_left_alive 为真才回滚</text>
  <text x="660" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">同样走 _finish_kubernetes_write</text>
  <text x="660" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">404 视为已清理 → 清扫受管 PVC</text>
  <text x="660" y="154" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">避免取消后遗留孤儿 Pod / PVC</text>

  <rect x="18" y="194" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="217" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">顺序铁律：先等在途远端写入结束（确定成功还是失败），再发起同样受 shield 保护的回滚删除。</text>
</svg>`,
  sections: [
    {
      heading: '为什么取消协程时，绝不能立刻并发调用 delete',
      body: [
        '在 Python 异步服务里调用同步 Kubernetes 客户端时，真正的 API 请求跑在 `loop.run_in_executor(...)` 线程里。当客户端断开 HTTP 连接或服务进入停机阶段，协程会立刻收到 `asyncio.CancelledError`，但线程池里那个 `create_workload` 或 `create_pvc` 请求不会因此神奇消失。',
        '如果取消处理分支直接发起 `delete_workload`，两个远端写操作就会并发竞态：`delete` 可能先到返回 404，随后 `create` 才在 K8s API Server 落库，最终在集群里留下一台没人知道、也没人回收的孤儿沙箱。',
      ],
      evidence: ['k8s-finish-write'],
    },
    {
      heading: '双层 shield 机制：先等在途写结清，再跑受保护回滚',
      body: [
        '`kubernetes_service.py` 的 `_finish_kubernetes_write()` 给出了非常克制的解法：捕获 `asyncio.CancelledError` 后，立刻进入 `with anyio.CancelScope(shield=True):` 屏蔽后续 AnyIO 请求级取消，并在 `while not write_future.done():` 中反复 `await asyncio.shield(write_future)`，直到线程池里的远端写入真正返回结果或抛出异常。若写入本身失败，记录一条 warning 日志，随后继续向外重抛 `CancelledError`。',
        '回到 `create_sandbox()` 的 `except asyncio.CancelledError:` 分支时，因为前一步已经把在途写入等完了，此时 `workload_left_alive` 对应的远端状态不再处于“正在路上”的模糊态。只要工作负载可能已经创建，外层再通过同一个 `_finish_kubernetes_write(rollback_workload)` 执行删除，确保回滚本身也不会被停机期间的二次取消半路截断。',
      ],
      evidence: ['k8s-finish-write', 'k8s-create-cancel-rollback'],
    },
    {
      heading: '单测如何证明顺序：AnyIO 取消与全任务取消双对照',
      body: [
        '`test_cancellation_settles_in_flight_write_before_rollback` 在 `pvc`、`workload`、`owner_reference` 等写入点插入 `threading.Event` 门栓，分别模拟 `anyio.create_task_group()` 取消与事件循环关闭时批量取消所有 asyncio task 两种场景。只有在测试放开 `release.set()` 让在途写入完成后，回滚分支才会记录 `"delete"` 和 `"sweep"`，并覆盖 `delete_workload` 返回 404 等状态码的分支。',
      ],
      evidence: ['test-k8s-cancel-order'],
    },
    {
      heading: '演进（7dad650c）：Docker 后端如何对齐同一创建取消契约？',
      body: [
        '仅有 Kubernetes 的回滚证据并不能自动推导出 Docker 后端同样安全。在后续提交 `7dad650c` 中，`DockerSandboxService.create_sandbox()`（`docker_service.py` L700-780）补齐了独立的取消回滚路径：它把 `_validate_volumes()` 和 `_provision_sandbox()` 放进独立守护线程 `_run()`，并引入 `state_lock` 保护 `cancelled` 与 `provisioned` 两个状态位，以及 `settled` Future 通知主协程后台线程何时收尾。',
        '取消发生时分成两条对称分支：如果任务在 `_provision_sandbox()` 交接结果前就被取消，后台线程加锁读到 `cancelled=True` 后，由后台线程自己在 `finally` 中执行 `_rollback_cancelled()`（调用 `delete_sandbox`，404 视作已清理）；如果取消恰好发生在 `provisioned=True` 之后的一瞬间，主协程先 `await await_shielded(settled)`，再把 `_rollback_cancelled()` 交给 executor 执行。所有 `loop.call_soon_threadsafe` 回调都包在 `try/except RuntimeError` 中，防止循环关闭时抛出未捕获异常。`test_docker_create_sandbox_mid_flight_disconnect_rolls_back_without_loop_error` 证实了创建中途断连时 `delete_sandbox` 触发 1 次且事件循环报错为空列表。',
      ],
      evidence: ['docker-cancel-rollback', 'test-docker-cancel-disconnect'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装 OpenSandbox 服务端依赖运行 pytest，也未接入真实 Kubernetes 集群或 Docker Daemon 验证网络分区与孤儿容器回收；Kubernetes（`d1f13ac9`）与 Docker（`7dad650c`）结论均基于各自固定提交源码与单测静态核对。',
      },
    },
    {
      heading: '创建失败后的回滚也被取消，SDK 仍要关闭自己持有的连接',
      body: [
        '35e93702 中，Python SDK 已拿到沙箱 ID，随后端点查询返回 400。失败处理尝试 DELETE，但如果调用者恰在 DELETE 等待时取消，删除调用本身只走到发出请求，无法确认服务端完成。代码把本地初始化清理放在 finally，因此即便这里抛出 CancelledError，仍会关闭已初始化的沙箱或已创服务与本地 transport。',
        '回归用门闩等到 DELETE 已进入假后端后再取消。两组都收到 CancelledError。SDK 自建 transport 关闭一次，调用者提供的 transport 仍为零次。原始端点错误在这个具体交错下让位于随后发生的取消，测试只证明本地连接所有权，不证明远端沙箱已经删除。',
      ],
      evidence: ['py-cleanup-boundary', 'py-finally', 'cancel-owned-test'],
    },
    {
      heading: '容器起来了，但是响应尚未交给客户端',
      body: [
        'Docker 服务端 4772ec1 已启动容器、准备状态，甚至可能已安排过期定时器，构造 CreateSandboxResponse 却失败。此时客户端没有 ID，worker 仍握生命周期锁，才有能力按现有 ID 进入内部删除。若清理再次报错，只记告警并重抛最初的响应构造异常。',
        'mock 回归让构造器抛一份预造错误，断言返回同一个对象，main、sidecar 和受管卷各删除一次。带 timeout 时定时器先启动后取消，两个 expiration map 都不留 ID。未带 timeout 的路径根本不创建计时器。它没有同时让 Docker 删除失败。',
      ],
      evidence: ['docker-response', 'docker-response-test'],
    },
  ],
  verification: {
    input: "在 Kubernetes PVC/Workload 写入中注入 AnyIO 或 asyncio 取消。另让 Python SDK 的 DELETE 等待时取消，及 Docker 已启动后构造响应失败，分别给容器有无到期时间。",
    assertion: "Kubernetes 等在途写入结算、重抛取消后才执行回滚，随后删除对应 Workload 和 PVC。SDK 取消时仅关闭自有 transport，远端删除未确认。Docker 保留原构造错误，模拟清理删除容器和受管卷，有定时时还取消计时并清除记录。",
    result: "静态核对 Kubernetes、旧 Docker、Python SDK 与新 Docker 的固定版边界及断言，未在本机运行上游测试。",
    limit: "未复现真实集群失联、写请求永久挂起、进程强杀或 Docker 响应失败与删除失败同时发生。",
    command: "# d1f13ac9 · 在 server 目录运行\npytest -q tests/k8s/test_kubernetes_service.py -k cancellation_settles_in_flight_write_before_rollback",
  },
  invariants: [
    '线程池中的远端创建写请求必须先结清（成功或失败），才能发起对应的回滚删除，避免 create 与 delete 竞态留下孤儿资源。',
    '回滚操作本身必须置于屏蔽取消的上下文中（`CancelScope(shield=True)`），防止服务器停机或连接断开的后续取消信号打断清理。',
    '删除返回 404 视为工作负载已不存在，不得阻断后续受管 PVC 的清理。',
  ],
  codeExcerpts: [
    {
      title: '屏蔽取消等待在途写入结清',
      lang: 'python',
      code: `write_future = loop.run_in_executor(None, write_fn)
try:
    return await asyncio.shield(write_future)
except asyncio.CancelledError:
    with anyio.CancelScope(shield=True):
        while not write_future.done():
            try:
                await asyncio.shield(write_future)
            except asyncio.CancelledError:
                continue
            except Exception:
                break
    raise  # 写入已结清，交给外层执行受保护的 rollback_workload`,
      caption: '本站伪代码，提炼 `_finish_kubernetes_write()` 在取消路径上防止孤儿资源的核心护栏。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.15',
      ref: 'd1f13ac',
      url: 'https://github.com/opensandbox-group/OpenSandbox/commit/d1f13ac9eaa1037c5274571e850d0af3ac1aa848',
      change: '在 `KubernetesSandboxService` 中引入 `_finish_kubernetes_write()`，确保创建中途被取消时先等在途 K8s 写入结清，再执行受保护的回滚删除。',
    },
    {
      date: '2026.12.17',
      ref: '7dad650',
      url: 'https://github.com/opensandbox-group/OpenSandbox/commit/7dad650cf95095c0a24af6080f5654bfbb3f80fe',
      change: '在 `DockerSandboxService.create_sandbox()` 中补齐创建中途取消回滚（`state_lock` + `await_shielded(settled)` + `_rollback_cancelled`），消除中途断连后的孤儿容器与事件循环报错。',
    },
    {
      date: '2026.12.31',
      ref: '35e93702 / 4772ec1',
      url: 'https://github.com/opensandbox-group/OpenSandbox/commit/35e937025f565d8d902d929d63dcb9d624d5b70f',
      change: '追加 Python 回滚期间取消的本地资源归属与 Docker 回包构造失败时的远端清理。',
    },
  ],
  engineeringChecklist: [
    '凡是把远端有副作用的写操作扔进 `run_in_executor` / 后台线程的接口，捕获 `CancelledError` 时不要直接 `return` 或立刻发 `delete`——先 shield 等待原写操作结清。',
    '回滚删除本身也要放在 shield 作用域里，否则 AnyIO 请求级取消会让回滚里的第一个 `await` 直接失败。',
    '把“回滚返回 404”明确视作幂等成功，继续清理关联存储卷等次级资源。',
    '先等远端回滚开始再触发第二次取消，独立观测自有和调用方持有的 transport 是否关闭。',
    '让响应构造失败，分别核对原异常身份、主容器、旁路容器与过期表。',
  ],
  relatedLessonIds: ['background-tasks', 'agent-loop-protocol'],
  relatedArticleIds: ['openai-unrolling-codex'],
};

export default teardown;
