import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentteams-collab-os',
  repo: 'agentscope-ai/AgentTeams',
  repoUrl: 'https://github.com/agentscope-ai/AgentTeams',
  language: 'Go',
  subsystem: 'subagent',
  commitSha: '74de68f380a96717509a97209d8af7a1910b22af',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'agentscope-ai/AgentTeams 多 Agent 协作 OS 深拆：异构运行时编排、K8s Finalizer 无脑裂交接与零密钥凭据绑定',
  subtitle: '直读 agentteams-controller/api/v1beta1/types.go 与 internal/backend/*：看阿里通义如何用 Kubernetes 控制器范式统一编排 10 种异构 Agent 运行时',
  difficulty: '专家',
  readMinutes: 11,
  oneLiner:
    '阿里通义 AgentTeams 将多 Agent 团队协作下沉到 Kubernetes 控制器层（`agentteams.io/v1beta1`），一套控制面同时编排 `codex` / `opencode` / `claudecode` / `deepseek-harness` / `hermes` / `openclaw` / `qwenpaw` 等 10 种异构 Worker 运行时，并用 `confirm-runtime-stop` Finalizer 证明旧容器彻底退出后再移交，以及读时合并配置与非密钥 `CredentialBinding` 实现企业级多租户隔离。',
  keyFindings: [
    '**10 种异构 Agent 运行时统一控制面（`backend/interface.go`）**：原生支持 `codex`、`opencode`、`claudecode`、`deepseek-harness`、`hermes`、`openclaw`、`qwenpaw`、`copaw`、`openhuman`、`qoder` 混合组队，CRD 刻意不写死 `spec.runtime` 默认值，由 `ResolveRuntime(req.Runtime, fallback)` 按“显式声明 → 环境变量（区分 Manager/Worker）→ `codex`”三级解析，并支持 `Local` / `Remote` / `Edge` 三种部署形态与 `pod` / OpenKruise `sandbox` 后端。',
    '**防脑裂的 Runtime Handoff 停机证明（`backend/runtime_handoff.go`）**：切换或升级 Worker 运行时时，K8s 后端先给旧 Pod 挂上 `agentteams.io/confirm-runtime-stop` Finalizer 再带 `UID + resourceVersion` 前置条件删除，持续观测 kubelet 汇报直到所有 Init/Main/Ephemeral 容器全部进入有 `FinishedAt` 且非 `ContainerStatusUnknown` 的终止态才摘除 Finalizer；Docker 后端同样要求 `dockerProcessExited == true` 且非强制删除，彻底杜绝新旧双活同时写同一工作区。',
    '**读时配置合并 + 零密钥凭据绑定（`api/v1beta1/types.go`）**：`TeamReconciler` 绝不直接改写成员 `Worker.spec`，而是通过 `AnnotationSubagentModelApplied` 检测变更后触发成员重建配置实现读时合并；所有云端权限（`AccessEntry`）与工具凭证（`CredentialBinding` + `ToolWhitelist`）在 CRD 中完全不存明文密钥，由 `AgentIdentitySpec` 在运行期向 sidecar 换取短期作用域令牌（默认 3,600s，下限 600s）。',
  ],
  sourceFiles: [
    {
      path: 'agentteams-controller/api/v1beta1/types.go',
      symbol: 'WorkerSpec / AccessEntry / CredentialBinding / RemoteSkillSource / AnnotationSubagentModelApplied',
      role: '多 Agent 协作 OS 核心 CRD 契约：定义多控制器隔离标签、边缘 UUID 轮换注解、非密钥凭据绑定、Nacos 远程技能源与热更新流式超时参数',
    },
    {
      path: 'agentteams-controller/internal/backend/interface.go',
      symbol: 'ResolveRuntime / ValidRuntime / UsesMemberRuntimeConfig / NormalizeAuthTokenExpirationSeconds',
      role: '10 种异构 Agent 运行时注册表与三级默认解析、自主巡检能力声明及短期令牌有效期边界归一化',
    },
    {
      path: 'agentteams-controller/internal/backend/runtime_handoff.go',
      symbol: 'RuntimeHandoffSource / StopRuntimeInstance / RemoveStoppedRuntime / patchStopFinalizer / handoffPodTerminated',
      role: '跨 Docker 与 Kubernetes 的崩溃可重试运行时移交状态机：以 Finalizer + 条件删除证明旧进程完全退出后再释放资源',
    },
    {
      path: 'agentteams-controller/internal/backend/sandbox/openkruise.go',
      symbol: 'OpenKruise Sandbox Backend',
      role: '基于 OpenKruise SandboxSet 的云原生弹性沙箱后端适配，支持动态卷挂载与原地镜像升级',
    },
  ],
  diagramTitle: 'agentscope-ai/AgentTeams · K8s 控制器编排与防脑裂 Runtime Handoff 状态机（commit 74de68f）',
  diagramCaption:
    '控制面将 10 种异构 Agent 运行时统一纳入 CRD 调谐，通过非密钥身份换票、读时配置合并与 Finalizer 停机证明，让多 Agent 团队像云原生微服务一样安全扩缩与热迁移。',
  diagramSvg: `<svg viewBox="0 0 820 326" width="820" height="326" role="img" aria-label="AgentTeams 多 Agent 协作 OS 与防脑裂移交架构">
  <defs>
    <marker id="at-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
    </marker>
    <marker id="at-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ok-text)" />
    </marker>
  </defs>

  <rect x="16" y="14" width="788" height="298" rx="14" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1.8" />
  <text x="34" y="40" fill="var(--accent)" font-size="13.5" font-weight="800">agentscope-ai/AgentTeams · K8s Multi-Runtime Control Plane + Crash-Safe Handoff</text>

  <!-- Step 1: CRD & Identity -->
  <rect x="34" y="58" width="222" height="122" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" />
  <text x="145" y="80" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">1. CRD 与零密钥身份</text>
  <text x="145" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">Team / Manager / Worker CR</text>
  <text x="145" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">读时合并 Team 默认值不改 Spec</text>
  <text x="145" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">CredentialBinding + 白名单</text>
  <text x="145" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">短期 Token (600s..3600s)</text>

  <line x1="256" y1="118" x2="292" y2="118" stroke="var(--accent)" stroke-width="2" marker-end="url(#at-accent)" />

  <!-- Step 2: 10 Heterogeneous Runtimes -->
  <rect x="298" y="58" width="234" height="122" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="415" y="80" text-anchor="middle" fill="var(--text)" font-size="12.5" font-weight="700">2. 10 种异构运行时混编</text>
  <text x="415" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">Codex / OpenCode / ClaudeCode</text>
  <text x="415" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">DeepSeek / Hermes / OpenClaw…</text>
  <text x="415" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">Local / Remote / Edge 部署</text>
  <text x="415" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">Pod / OpenKruise SandboxSet</text>

  <line x1="532" y1="118" x2="568" y2="118" stroke="var(--ok-text)" stroke-width="2" marker-end="url(#at-ok)" />

  <!-- Step 3: Finalizer Handoff -->
  <rect x="574" y="58" width="212" height="122" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" stroke-width="1.6" />
  <text x="680" y="80" text-anchor="middle" fill="var(--ok-text)" font-size="12.5" font-weight="800">3. 防脑裂停机移交</text>
  <text x="680" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">挂 confirm-runtime-stop 终结器</text>
  <text x="680" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">UID + RV 条件删除旧 Pod</text>
  <text x="680" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">核验全部容器 Terminated</text>
  <text x="680" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">Docker 验 zero process 再删</text>

  <!-- Bottom: Multi-Controller & Edge Isolation -->
  <rect x="34" y="200" width="752" height="92" rx="10" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="52" y="224" fill="var(--warn-text)" font-size="12.5" font-weight="700">云原生多 Agent 集群治理细节（types.go）</text>
  <text x="52" y="246" fill="var(--text-secondary)" font-size="11.5">• 同 Namespace 多控制器隔离：informer 按 agentteams.io/controller 标签过滤，避免多个控制器抢同一 CR</text>
  <text x="52" y="266" fill="var(--text-secondary)" font-size="11.5">• 边缘节点身份轮换：对比 LabelWorkerEdgeUUID 与 AnnotationEdgeAppliedUUID 自动重签 SA 凭据并热更新流超时参数</text>
</svg>`,
  sections: [
    {
      heading: '1. 把异构 Agent 运行时当“可插拔容器工作负载”来编排',
      body: [
        '真实团队往往不会只用一家 Agent：可能让 Codex 写 Rust、Claude Code 做架构评审、DeepSeek Harness 跑批量脚本、QwenPaw 管业务工作流。`agentteams-controller/internal/backend/interface.go` 直接把 10 种主流运行时抽象成了统一 `Backend` 契约：',
      ],
      bullets: [
        '**刻意不在 CRD Schema 设默认运行时**：`ResolveRuntime()` 注释点破了一个经典 K8s 陷阱——如果 CRD schema 填了 `spec.runtime` 默认值，API Server 会在控制器看到对象之前就静默填满，导致 `AGENTTEAMS_MANAGER_RUNTIME` / `AGENTTEAMS_DEFAULT_WORKER_RUNTIME` 环境变量兜底失效。',
        '**读时合并团队默认配置**：当 `Team.spec.subagentModel` 变化时，控制器不直接修改每个成员的 `Worker.spec`，而是比对 `AnnotationSubagentModelApplied` 并递增成员 `resourceVersion` 触发重调谐，保持“成员显式覆写永远胜过团队默认”的声明式纯洁性。',
        '**零密钥 CRD 与远程技能源**：`AccessEntry`（支持 `object-storage` / `ai-gateway` / `ai-registry` / `schedulerx3` 模板变量 `${self.name}`）与 `CredentialBinding`（含 `ToolWhitelist`）在 etcd 中不存明文密钥；`RemoteSkillSource` 支持直接从 `nacos://` 或 STS 凭据源拉取带版本/标签的团队技能。',
      ],
    },
    {
      heading: '2. `runtime_handoff.go`：为什么强制删除 Pod 不能证明旧 Agent 已经停了？',
      body: [
        '多 Agent 共享存储卷或持久化工作区时，如果在旧 Worker 进程还没真正退出前就拉起新运行时，两边并发写文件会直接把状态写烂。`agentteams-controller/internal/backend/runtime_handoff.go` 的注释一针见血：**“Neither forced deletion nor the disappearance of an unreachable Pod proves its container processes have exited.”**',
      ],
      bullets: [
        '**Kubernetes Finalizer 停机观测**：`K8sBackend.StopRuntimeInstance()` 先通过带 `UID + resourceVersion` 条件的 MergePatch 给旧 Pod 挂上 `agentteams.io/confirm-runtime-stop` Finalizer，再发带前置条件的普通 `Delete`；此后反复检查 `handoffPodTerminated()`——必须 `Phase` 为 `Failed`/`Succeeded` 且 Init、Main、Ephemeral 全部容器都携带非零 `FinishedAt` 且 `Reason != "ContainerStatusUnknown"` 才确认停机成功。',
        '**Docker 非强制删除校验**：`DockerBackend` 通过 `containerID/startedAt` 双段实例 ID 防容器重建冒名顶替，停机前确认 `dockerProcessExited == true`，移除时故意不用 `force=true`——如果容器在 inspect 与 delete 之间意外重启，Docker 引擎会直接拒绝删除。',
      ],
    },
    {
      heading: '4. 2026.12 演进（T-19-E1）：Docker Worker 工具命名卷持久化与工作区 `AGENTS.md` 权威指令',
      body: [
        '在旧版架构中，托管 Docker Worker 每次更换镜像或重建容器后，运行时动态安装的 CLI 工具与本地缓存都会随容器销毁而丢失；同时，Agent 的用户可编辑提示词分散在 `identity` / `soul` / `agents` 与 `desired.inlineConfig` 中，既容易与团队/角色契约混写，又在多编辑者并发修改或控制器常规 Reconcile 时存在被静默覆盖的风险。',
        '2026-12 上游合入 `#1800`（`2a09f86`）与 `#1797`（`391650c`）后，这两条边界被彻底厘清：',
      ],
      bullets: [
        '**受支持 Docker Worker 的命名卷复用（`#1800`）：** `agentteams-controller/internal/backend/docker.go` 在 `Create()` 中对满足 `SupportsDockerWorkerVolume(req.Runtime) && req.Labels[v1beta1.LabelWorker] != ""` 的受支持托管 Docker Worker，显式调用 `ensureWorkerVolume(ctx, containerName + "-volume")` 创建/复用命名卷并挂载到 `/opt/agent-data`，使容器替换后 CLI 与工具缓存留存。若创建卷失败（如 Docker API 5s 超时或存储异常），仅记录 `[WARN] [Docker]` 日志并向 K8s EventRecorder 发射 `WorkerVolumeCreateFailed` Warning 事件，**不阻断容器启动**；该持久卷仅存放工具/缓存数据，**不放宽任务权限或工具白名单**，且明确仅适用于受支持的托管 Docker Worker，不泛化到 Kubernetes 后端。',
        '**工作区 `AGENTS.md` 作为用户可编辑指令唯一权威源（`#1797`）：** Manager、Leader 与 Worker 统一以 MinIO/OSS 中的 `agents/{runtimeName}/AGENTS.md` 作为用户可编辑提示词权威（标注 `agentteams.io/prompt-source: workspace-v1`），控制器不再把提示词塞进 `runtime/runtime.yaml` 或 `desired.inlineConfig`，也不在常规 Reconcile、安装包刷新或角色变更时覆盖已有内容（甚至空文件也被视为合法用户意图）。',
        '**角色指令独立下发 + ETag 乐观锁防覆盖：** 协作协议与角色契约（TeamHarness）继续独立于 `AGENTS.md` 下发，Harness 适配器通过原生拼接机制将两者分开注入，严禁把生成的角色/团队段落回写进 `AGENTS.md`，编辑 `AGENTS.md` 也绝不能提权或关闭审批。控制面通过 `GET/PUT /api/v1/workers/{name}/prompt` 读写 `{content, etag}`：写路径经 `store.Replace(ctx, runtimeName, content, input.ETag)` 做条件替换，若两个编辑者并发编辑、后者持有旧 `ETag`，上游返回 `oss.ErrPreconditionFailed` 并转为 HTTP `412 Precondition Failed` 拒绝覆盖；旧配置迁移前需先收紧对象直写权限并退役旧写入方，已支持该协议的 Harness（Codex、Claude Code、DeepSeek Harness、QwenPaw、Hermes、OpenHuman）与未验证部署需在生产严格区分。',
      ],
      callout: {
        type: 'warning',
        title: '边界与版本说明',
        content:
          '`#1800` 仅覆盖受支持的托管 Docker Worker（挂载 `/opt/agent-data`）；`#1797` 的 `workspace-v1` 协议需配套对应版本的 Harness 适配器与对象存储直写限制策略，未升级或未验证部署不应盲目切换。以上结论均基于 `2a09f86` 与 `391650c` 源码与设计文档核验。',
      },
    },
    {
      heading: '5. 2026.12 演进（T-19-E2 / T-19-E3 / T-19-E4）：Skill 热更新能力判定、Matrix 身份漂移拦截与显式产物交付分页',
      body: [
        '2026-12-09 至 12-13 上游接连合入了三组控制面与任务协议演进，分别补齐了“已部署 Worker 的 Skill 热更新能力判定”、“同名 Worker 重建 Matrix 账号后的路由防串投”以及“显式产物交付、分页索引与强制完结边界”：',
      ],
      bullets: [
        '**T-19-E2 · 判断已部署 Worker 是否支持 Skill 热更新（`#1829`，固定提交 `95be2218`）：** 链路贯通就绪上报（`lifecycle_handler.go::workerRuntimeReport.SkillHotReload *bool`）、控制器状态（`Worker.Status.SkillHotReloadSpecHash` + `SkillHotReloadBaseHash`）与查询 API/CLI。`worker_controller.go` 仅对 `RuntimeHermes` / `RuntimeOpenHuman` 计算剥离 `Skills` 后的 `skillBaseHash`；当**当前 Worker 声明 `skillHotReload: true`** 时，写入 `SkillHotReloadSpecHash = worker.Status.SpecHash`；同一 Worker 后续发出**部分上报**（`SkillHotReload == nil`）时保留既有能力哈希不误清；一旦进入非 `Running`（如 `Sleep`）、`Restart`（显式写入 `SkillHotReload: false`）或**替换的新 Worker 未声明/声明 `false`**，则清空 `SkillHotReloadSpecHash`；调谐期仅当 `workerCanApplySkillUpdate()` 确认 `SkillHotReloadSpecHash == SpecHash` 且基础非 Skill 字段哈希未变（`SkillHotReloadBaseHash == skillBaseHash`）时跳过重建，否则自动回退到标准容器重启。注意：**能查询到热更新能力声明，不等于已端到端实测热更新生效**。',
        '**T-19-E3 · 同名 Worker 更换 Matrix 账号后的身份漂移拦截（`#1818`，固定提交 `e5b4cc00`）：** `coordination_transport.go` 新增 `coordinationRecipientIdentity()` 与 `recipientIdentityDrifted()`。对于一条尚未被原生运行时接收的旧派单，即使目标注册名不变（如域名迁移或 Worker CR 重建，从 `@worker-a:old-server` 变为 `@worker-a:new-server`），只要当前 `Worker.Status.MatrixUserID != queued.Recipient`，`advance()` 立即将其标为 `failed`（旧派单对新账号的投递次数为 `0`）并将失败投影进房间，由 Team Leader 经修订流程显式改派——只有新派单才发往新账号；对照已被接收、身份未变与查找暂时失败（`h.worker` 报错返回 `drifted = false` 不误判漂移）均各走原路径。需明确：**此处核验的是控制面路由契约，而非 Matrix 在线送达回执**。',
        '**T-19-E4 · 显式产物交付、6 节点分页核对与强制完结边界（`#1859` `ef1cd385` + `#1866` `02743790`）：** 旧版 `task complete` 省略 `artifacts` 清单时会默认发回全部已验收文件；`#1859` 改为**省略或传空数组 `[]` 均只回报告**，仅当显式传入已验收的精确 `artifactId` 时才随报告入队附件（同名其他版本不入选、未验收 ID 报 404 拒绝、未选文件仍留在任务存储；相同请求重试幂等，用省略替换空数组则因请求摘要不同触发冲突）。注意区分**入队附件清单**与 **Matrix 实际收件**（无投递证据不宣称收件成功）。`#1866` 进一步在 `task_context.py::model_get()` 引入 `NODE_PAGE_SIZE = 6` 的模型侧分页视图：当唯一必交文件位于第 7 个子任务时，Leader 必须沿 `nextOffset` 逐页 `get` 主任务并用真实 `taskId` 核对 `submissionId`、`artifactId` 与 `version`；若翻页期间节点变更但 `nodeCount` 不变，绝不能凭总数宣称已全覆盖，版本变化须重新核对；分页只缩小模型可见输出，底层 `GetTaskResource` 仍校验完整快照，页外证据不可核仍会阻断普通读取（503）；Leader 触发 `force_finish`（携带 `forceFinishReason`）可保留最终报告并仅放行显式选中的已验完成子任务文件，**绝不把不可核证据算作已验收或将该文件发出**。',
      ],
      callout: {
        type: 'warning',
        title: '核验范围说明',
        content:
          '上述 E2/E3/E4 演进均基于固定提交 `95be2218`、`e5b4cc00`、`ef1cd385`、`02743790` 的源码与单测静态核验，上游合入不等同于已随正式版本发布。',
      },
    },
  ],
  invariants: [
    'Kubernetes 运行时移交在确认旧 Pod 所有容器均由 kubelet 上报确定终止态前，绝不摘除 `agentteams.io/confirm-runtime-stop` Finalizer，且绝不使用强制删除绕过停机观测。',
    '短期认证令牌有效期经 `NormalizeAuthTokenExpirationSeconds()` 强制钳制在至少 `600s`（默认 `3,600s`），避免配置过短引发频繁鉴权抖动。',
    '`TeamReconciler` 传播团队级默认值时绝不回写成员 `Worker.spec`，仅通过注解与 `resourceVersion` 触发成员读时合并。',
    '同命名空间部署多套控制器时，informer 必须按 `agentteams.io/controller` 标签隔离，防止跨实例互相调谐。',
  ],
  crossRepoCompare: [
    {
      repo: 'bytedance/deer-flow',
      approach: '单进程/LangGraph 内原生 DAG 批处理子代理 + 流式验收证据链',
      tradeoff: 'Deer-Flow 适合单租户长程研究与编码任务的轻量编排；阿里 AgentTeams 则是集群级多 Agent 协作 OS，能把 10 种异构开源 Agent 装进 K8s/OpenKruise 沙箱长期协同运行。',
    },
    {
      repo: 'anomalyco/opencode',
      approach: '单机 Effect 后台 Subagent + Rust `process-daemon` 热重启移交',
      tradeoff: 'OpenCode 的 `process-daemon` 解决单机进程不杀终端；AgentTeams 的 `runtime_handoff.go` 解决的是分布式 K8s/Docker 节点上跨运行时切换的防脑裂停机证明。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: '74de68f',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/74de68f380a96717509a97209d8af7a1910b22af',
      change: '首次建立阿里通义 AgentTeams 多 Agent 协作 OS 源码拆解：覆盖 10 种异构运行时编排、K8s Finalizer 防脑裂移交与零密钥凭据绑定。',
    },
    {
      date: '2026.12.09',
      ref: 'PR #1800 / #1797',
      url: 'https://github.com/agentscope-ai/AgentTeams/pull/1800',
      change:
        '【T-19-E1 演进】受支持托管 Docker Worker 替换容器时通过命名卷 `<container>-volume` 挂载 `/opt/agent-data` 留存 CLI/缓存（建卷失败发 `WorkerVolumeCreateFailed` Warning 但不阻断启动，不放宽权限，不泛化至 K8s）；工作区 `AGENTS.md` 成为用户指令权威源，角色契约独立下发，并发编辑经 `ETag` 乐观锁返回 `412` 防覆盖。',
    },
    {
      date: '2026.12.14',
      ref: '95be2218 (#1829)',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/95be2218f6190791e609bb2956ac30c48274bec4',
      change:
        '【T-19-E2 演进】贯通就绪上报（`skillHotReload`）、控制器状态（`SkillHotReloadSpecHash` / `SkillHotReloadBaseHash`）与 API；同 Worker 部分上报保留旧能力，休眠/重启/未声明替换 Worker 清空能力并回退标准重启（能查询能力不等于已实测热更新）。',
    },
    {
      date: '2026.12.14',
      ref: 'e5b4cc00 (#1818)',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/e5b4cc00128bc20c2787b5e68e6f7c9b1f44b14a',
      change:
        '【T-19-E3 演进】`coordination_transport.go` 经 `recipientIdentityDrifted()` 拦截同名 Worker 更换 Matrix 账号后的未接收旧派单（标为 `failed`、对新账号投递 `0` 次），需由 Leader 显式改派后由新派单投递新账号；对照已接收、身份不变与查找暂败（核验的是路由，非在线送达）。',
    },
    {
      date: '2026.12.14',
      ref: 'ef1cd385 / 02743790 (#1859/#1866)',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/02743790e2d4c45ccd36f9b7c62cd58452b883d1',
      change:
        '【T-19-E4 演进】`task complete` 省略或传空 `artifacts` 均只回报告，仅显式传入已验收 `artifactId` 才随报告入队（未选仍留存储，区分入队清单与 Matrix 实际收件）；模型侧主任务视图按 `NODE_PAGE_SIZE = 6` 分页，须沿 `nextOffset` 用真实 `taskId` 核对版本，页外不可核证据仍阻断普通读取，`force_finish` 保留报告但不把不可核证据算作已验收或发出。',
    },
  ],
  engineeringChecklist: [
    '在共享工作区上切换或重启 Agent 容器时，不要只看删除 API 返回成功：必须用 Finalizer + 容器级 `Terminated` 状态证明旧进程彻底退出再拉起新实例。',
    '团队级默认配置向成员下发时采用“读时合并”而非覆写成员 Spec，保住成员个性化配置不被覆盖。',
    'CRD/配置层只存 `CredentialRef` 与 `ToolWhitelist`，运行期再由 Workload Identity 向 sidecar 换取短期令牌。',
  ],
  relatedLessonIds: ['multi-agent-and-harness2', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-harness-long-running-apps', 'openai-codex-platform'],
};

export default teardown;
