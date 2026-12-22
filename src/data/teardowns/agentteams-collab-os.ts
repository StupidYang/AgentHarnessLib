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
  title: '阿里 AgentTeams 怎么在 K8s 里混编 10 种不同的 Agent，换容器还不脑裂、不漏密钥？',
  subtitle: '拆解 agentscope-ai/AgentTeams：异构运行时统一控制面、确认旧进程死透才交接的 Finalizer，以及防覆写、防串投的协作协议',
  difficulty: '专家',
  readMinutes: 11,
  oneLiner:
    '真实研发团队很难只用一种 Agent——可能让 Codex 写 Rust、Claude Code 做评审、Hermes 跑巡检。阿里通义 AgentTeams 直接用 Kubernetes 控制器把 10 种主流 Agent 运行时装进同一套“多 Agent 协作 OS”：配置里绝不存明文密钥、换容器前必须证明旧进程彻底死透防双写脑裂，连用户提示词防覆盖、Worker 改号防串投和产物显式交付都做成了硬契约。',
  keyFindings: [
    '**一套 K8s 控制面混编 10 种异构 Agent，配置不存明文密钥**：支持 `codex`、`opencode`、`claudecode`、`deepseek-harness`、`hermes`、`openclaw` 等 10 种运行时混组团队；团队默认配置采用“读时合并”绝不覆写成员个性化配置；云端与工具凭据只在配置里写引用和白名单，运行期再去换 10–60 分钟的短期令牌。',
    '**切换容器前必须拿到“停机证明”，杜绝新旧双活把工作区写烂**：在共享磁盘上重启或升级 Worker 时，强制删除 Pod 并不代表旧进程真的退出了。AgentTeams 先给旧 Pod 挂上 `confirm-runtime-stop` 终结器，盯到所有容器都上报确切退出时间才放行新实例；Docker 后端也坚持非强制删除防容器复活。',
    '**2026.12 补齐四条一线协作防线**：托管 Docker Worker 换容器可经命名卷留住装好的 CLI；工作区 `AGENTS.md` 成为用户指令唯一权威并用 ETag 乐观锁防并发写丢；同名 Worker 换了 Matrix 账号后旧派单直接拦截标失败（对新号投递 0 次）；交活时默认只交报告，必须显式点名已验收文件 ID 才会发附件。',
  ],
  storyGuide: {
    scenario:
      '**AgentTeams** 是阿里通义开源的“企业级多 Agent 协作 OS”。在真实大团队里，你不会只绑死一家 Agent——可能让 Codex 写 Rust、Claude Code 做评审、Hermes 跑巡检，还得让它们在集群里共享工作区、长期协同干活。',
    problem:
      '把多种不同的开源 Agent 塞进同一个集群长期跑，立刻撞上四个运维噩梦：每个 Agent 配置和密钥管法不一样（把明文密钥放进配置极不安全）；换容器升级时旧进程没死透就起新容器，双写直接把工作区写烂；多人同时改提示词互相覆盖；交活时顺手把一堆草稿文件全发给了用户。',
    options: [
      {
        name: '方案 A：单机脚本 + Docker Compose 手工拼装',
        how: '写几个脚本把不同 Agent 塞进容器，通过环境变量传明文 API Key，升级直接 `docker rm -f`。',
        pros: '前期搭起来快。',
        cons: '明文密钥满天飞，强制删容器无法证明旧进程已停极易双写脑裂，没法多租户治理。',
      },
      {
        name: '方案 B：全公司强制统一只用一种 Agent',
        how: '禁用其他开源 Agent，只维护一套自研运行时。',
        pros: '控制面简单。',
        cons: '吃不到各家前沿编码/推理 Agent 的生态红利，团队迁移成本极高。',
      },
      {
        name: '方案 C：K8s 控制器统一编排 10 种运行时 + 停机证明 + 零密钥换票',
        how: '用 K8s CRD 统一调度 10 种异构 Agent；配置只存引用运行期换短期令牌；换容器前靠 Finalizer 确认旧进程死透再移交。',
        pros: '异构混编、零明文密钥、换容器零脑裂，配合 ETag 锁和显式点名交附件稳如云原生微服务。',
        cons: '需要 Kubernetes / OpenKruise 集群与控制器运维底座。',
        chosen: true,
      },
    ],
    whyThis:
      '多 Agent 团队从玩具走向企业生产，本质上就是**云原生工作负载治理问题**。借用 K8s 控制器、Finalizer 停机观测和短期令牌换票，能一次性把安全和稳定性拉满。',
    solutionSteps: [
      '**一套 CRD 混编 10 种运行时 + 读时合并**：团队默认配置绝不覆写成员个性化 Spec，etcd 里只存非密钥引用与工具白名单，运行期换 10–60 分钟短期令牌。',
      '**Finalizer 拿“停机证明”防脑裂**：切容器前挂 `confirm-runtime-stop` 终结器，盯到所有容器都上报确切退出时间才放行新实例；Docker 后端坚持非强制删除。',
      '**`AGENTS.md` 权威指令 + ETag 乐观锁**：用户提示词统一收口，常规调谐绝不覆盖，并发编辑冲突直接返 HTTP 412。',
      '**防串投 + 显式点名交附件**：同名 Worker 换 Matrix 账号后旧派单直接作废（对新号投递 0 次）；交活默认只发报告，附件必须显式传入精确已验收 `artifactId`。',
    ],
  },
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
    {
      id: 'agentteams-notif-etag-cache',
      commitSha: '3a6962a8fcdba92de51a2e2e3bed435e51f5bcf4',
      path: 'agentteams-controller/internal/server/task_notifications.go',
      symbol: 'isSettledTaskVersion',
      lines: [34, 65],
      role: '演进（3a6962a8）：缓存已结清任务对象的 `(key, etag)` 版本，仅当列表 ETag 与已核验结清版本一致时跳过重复对象读。',
    },
    {
      id: 'test-agentteams-notif-cache',
      commitSha: '3a6962a8fcdba92de51a2e2e3bed435e51f5bcf4',
      path: 'agentteams-controller/internal/server/task_notifications_cache_test.go',
      symbol: 'TestRecoverySkipsOnlyUnchangedSettledTasks',
      lines: [64, 125],
      role: '演进（3a6962a8）：对照已结清未变（跳过读）、待恢复/ETag 不可靠/缓存满与畸形值（继续读），验证扫描减少对象读且不漏补送。',
    },
    {
      id: 'agentteams-minio-refresh-ttl',
      commitSha: '4d74a2bce7669fc3ae25eae8d584053caca7dac6',
      path: 'agentteams-controller/internal/oss/minio_admin.go',
      symbol: 'refreshWindow',
      lines: [46, 108],
      role: '演进（4d74a2bc）：为常规重刷引入 30 秒不延期的 `refreshWindow` 与配置摘要缓存，仅在成功且配置未变时短期跳过重复管理写，部分失败不入缓存以便立即重试。',
    },
    {
      id: 'test-agentteams-minio-refresh',
      commitSha: '4d74a2bce7669fc3ae25eae8d584053caca7dac6',
      path: 'agentteams-controller/internal/oss/minio_admin_refresh_test.go',
      symbol: 'TestMinIORefreshRetriesPartialPolicyFailure',
      lines: [14, 135],
      role: '演进（4d74a2bc）：对照 30 秒内跳过、超窗重刷、策略变更立即刷新及部分失败不缓存立即重试。',
    },
    {
      id: 'agentteams-phase-recovery',
      commitSha: 'bc66b6bd51d12fccb839a95b40fd00f4023bdef5',
      path: 'agentteams-controller/internal/server/coordination_retry.go',
      symbol: 'recoverUnfinishedPhase',
      lines: [39, 78],
      role: '演进（T-19-E9）：派单已确认投递但 Leader 阶段未终结时，通过 `recoverUnfinishedPhase` 与 `coordinationPhasePending` 在重启后沿原阶段恢复，不重复发送公开发言。',
    },
    {
      id: 'test-agentteams-phase-recovery',
      commitSha: 'bc66b6bd51d12fccb839a95b40fd00f4023bdef5',
      path: 'agentteams-controller/internal/server/coordination_retry_test.go',
      symbol: 'TestLeaderCompletionRecoveryAfterFinalReply',
      lines: [422, 470],
      role: '对照已确认投递但阶段未终结、重启恢复原阶段与完成态，以及与 `#1935` 漏派单（`TestLostHandoffRetriesThroughOutbox`）的区别。',
    },
    {
      id: 'agentteams-single-artifact-matrix',
      commitSha: '1f4913f4216deb47ce005893e1bfe47a57ebe286',
      path: 'agentteams-controller/internal/server/coordination_transport.go',
      symbol: 'projectFinalArtifacts',
      lines: [393, 425],
      role: '演进（T-19-E10）：交活仅选中单个已验收附件时，在 `projectFinalArtifacts` 与 Matrix 通知发送中将报告与精确版本合在同一原生 Matrix 事件发送（并用事务 ID 保重试幂等）。',
    },
    {
      id: 'test-agentteams-single-artifact',
      commitSha: '1f4913f4216deb47ce005893e1bfe47a57ebe286',
      path: 'tests/test_teamharness_notification_wait.py',
      symbol: 'test_delivery_requires_one_native_file_with_the_report_and_matching_version',
      lines: [72, 102],
      role: '对照单附件报告随正确版本同事件到场，以及多附件与无附件情形；夹具验证不等同真实 Matrix 投递。',
    },
    {
      id: 'agentteams-accept-recheck-cancel',
      commitSha: '7b845a8af097a275f55fb8e46dc96f523009870f',
      path: 'plugins/teamharness/mcp/project/flow.py',
      symbol: 'rebase_acceptance',
      lines: [287, 340],
      role: '演进（T-19-E11）：Leader 验收重试在写回前重新同步权威项目状态（`rebase_acceptance`），若期间本任务或兄弟任务已被取消，重读后保留取消态，不被旧快照覆写回去。',
    },
    {
      id: 'test-agentteams-accept-recheck-cancel',
      commitSha: '7b845a8af097a275f55fb8e46dc96f523009870f',
      path: 'plugins/tests/teamharness/test_pause_gate.py',
      symbol: 'test_accept_task_result_rechecks_cancellation',
      lines: [2085, 2170],
      role: '在读取与接受之间插入本任务取消或并发兄弟任务取消，验证重读后保留取消态而不被旧快照回滚。',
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
      heading: '1. 把 10 种不同的 Agent 当成 K8s 工作负载来统一编排',
      body: [
        '一个工程团队往往不会只绑死一家 Agent：可能让 Codex 写 Rust、Claude Code 做评审、DeepSeek 跑脚本、Hermes 做巡检。AgentTeams 直接用 Kubernetes 控制器把 10 种主流运行时装进了同一套调度面（`backend/interface.go` + `api/v1beta1/types.go`）：',
      ],
      bullets: [
        '**刻意不在 CRD 里写死默认运行时**：这是个很懂 K8s 的细节——如果在 CRD Schema 里设了 `spec.runtime` 默认值，API Server 会在控制器看到对象之前就静默填满，导致你配的环境变量兜底全失效。所以它留空交由控制器三级解析（显式声明 → 环境变量 → `codex`）。',
        '**团队默认配置“读时合并”，绝不覆写成员个性配置**：当团队级的默认模型变更时，控制器不会去直接改每个成员的 `Worker.spec`，而是通过注解触发成员重调谐、在读取时合并，保证“成员自己配的永远胜过团队默认”。',
        '**etcd 里绝不存明文密钥**：云端访问和工具凭据在 CRD 里只写非密钥引用（`AccessEntry` / `CredentialBinding`）和工具白名单，运行期再去向 sidecar 换 10–60 分钟的短期令牌；团队技能还能直接从 Nacos 或 STS 拉取。',
      ],
    },
    {
      heading: '2. 换容器前为什么不能直接强制删 Pod？必须拿到“停机证明”',
      body: [
        '多个 Agent 共享同一块磁盘或工作区时，如果在旧容器进程还没真正退出前就拉起新容器，两个进程同时写文件会直接把工作区写烂。`runtime_handoff.go` 里的注释一针见血：**“强制删除 Pod 或失联 Pod 消失，都不能证明里面的进程已经退出了。”**',
      ],
      bullets: [
        '**K8s 用 Finalizer 盯到所有容器彻底退出**：切换运行时前，先给旧 Pod 挂上 `agentteams.io/confirm-runtime-stop` 终结器，再带 `UID + resourceVersion` 前置条件正常删除；之后持续盯着 kubelet 上报，必须所有 Init、Main、Ephemeral 容器全部带确切退出时间（`FinishedAt`）且状态不是 `ContainerStatusUnknown`，才摘掉终结器放行新实例。',
        '**Docker 后端坚持“非强制删除”**：用 `containerID/startedAt` 双段 ID 防容器重建冒名顶替，必须先确认进程已退出，且删除时故意不用 `force=true`——万一容器在检查和删除的间隙意外重启，Docker 引擎会直接拒绝删除。',
      ],
    },
    {
      heading: '3. 2026.12 演进：工具持久化、用户指令防覆写与 Skill 热更新判定',
      body: [
        '把多 Agent 团队真正在日常跑起来后，运维最常吐槽三件事：换一次镜像装好的 CLI 全没了、自己改的提示词被系统更新冲掉了、改个 Skill 到底要不要重启容器。2026-12 上游连续合入了 `#1800`、`#1797` 与 `#1829` 来解决这三个痛点：',
      ],
      bullets: [
        '**托管 Docker Worker 用命名卷留住 CLI 与缓存（`#1800`）**：受支持的托管 Docker Worker 启动时会自动挂载 `<container>-volume` 到 `/opt/agent-data`，换镜像重建容器后工具缓存还在。建卷失败只发 Warning 事件、**不阻断容器启动**；该卷只存工具缓存、不放宽权限，且仅适用于受支持的托管 Docker Worker（不泛化到 K8s）。',
        '**工作区 `AGENTS.md` 成为用户指令唯一权威，ETag 锁防并发写丢（`#1797`）**：用户可编辑提示词统一收口到对象存储的 `agents/{runtimeName}/AGENTS.md`，控制器常规调谐绝不覆盖它（哪怕空文件也当成用户意图）；团队角色契约单独下发、绝不回写进 `AGENTS.md`，改 `AGENTS.md` 也绝不能提权。两人同时改时用 `ETag` 乐观锁保护，后写者拿旧 ETag 会直接收到 HTTP `412` 拒绝覆盖。',
        '**能不能 Skill 热更新，看控制器记录的“能力哈希”（`#1829`）**：目前仅 `Hermes` 与 `OpenHuman` 参与计算；Worker 就绪时上报 `skillHotReload: true` 才会记录能力哈希，同一 Worker 后续部分上报不会误清；一旦休眠、重启，或换了未声明支持的新 Worker，能力自动清空并回退到标准容器重启。注意：**能查到“支持热更新”声明，不等于已端到端实测生效**。',
      ],
    },
    {
      heading: '4. 2026.12 演进：Worker 改号防串投，以及“点名交附件 + 6 节点分页核对”',
      body: [
        '在多 Agent 跨房间协作里，还有两个隐蔽的线上事故源头：同名 Worker 换了 Matrix 账号后旧派单误发给新号，以及主任务交活时顺手把一堆没选的草稿文件全发给了用户。上游通过 `#1818`、`#1859`、`#1866` 立了硬规矩：',
      ],
      bullets: [
        '**同名 Worker 换了 Matrix 账号，未接收的旧派单直接作废（`#1818`）**：哪怕注册名一样（例如从 `@worker-a:old` 迁到 `@worker-a:new`），只要发现当前 Matrix 账号变了，尚未被接收的旧派单立刻标 `failed`（对新账号投递 **0 次**），必须由 Leader 显式改派发新单；查找暂时出错则不误判漂移。注意：此处核验的是控制面路由契约，而非 Matrix 在线送达回执。',
        '**交活默认只发报告，附件必须显式点名精确 `artifactId`（`#1859`）**：旧版省略 `artifacts` 会把所有已验收文件全发出去；现在省略或传空数组 `[]` 都只回报告，只有显式传入已验收的精确 `artifactId` 才会随报告入队附件（同名其他版本不入选、未验收直接 404，未选文件留在存储里）。同样要区分“已入队附件清单”与“Matrix 实际收件”。',
        '**模型侧 6 节点分页核对与 `force_finish` 兜底（`#1866`）**：主任务给模型看时按每页 6 个子节点（`NODE_PAGE_SIZE = 6`）分页。如果必交文件在第 7 个子任务里，Leader 必须顺着 `nextOffset` 翻页并用真实 `taskId` 核对版本，不能光看总节点数没变就以为全核完了；页外存在不可核证据时普通读取仍会报 503 阻断。若 Leader 触发 `force_finish`，可保留最终报告并只放行显式选中的已验收文件，**绝不会把不可核证据算作已验收或偷偷发出**。',
        '**公开阶段摘要与完整报告分开封口 + 仅原房间原 Leader 可续改未保存方案（`#1873` / `#1874` / `#1868`）**：公开短摘要与完整验收报告分开保存并封口，`task_recovery.go` 在 Matrix 重试投递时核对相同封口字节、保留显式提交产物与投递身份，支持最后阶段后再审阅，`#1874` 同时固定六个已验 Harness 修订版（保留上游未全通联测范围声明）；`#1868` 严校节点 ID，仅允许原房间原 Leader 恢复**未保存的首版规划**（非所有者、跨房间、畸形节点 ID 均拒，且不涉及已派活任务，队伍角色 ≠ 跨房间授权）。',
      ],
      callout: {
        type: 'warning',
        title: '核验范围说明',
        content:
          '上述 2026.12 演进均基于固定提交（`2a09f86`、`391650c`、`95be2218`、`e5b4cc00`、`ef1cd385`、`02743790`、`b29d61d`、`2c6abfd`、`b06118e`）的源码与单测静态核验，上游合入不等同于已随正式版发布。',
      },
    },
    {
      heading: '5. 2026.12 演进（3a6962a8）：恢复扫描怎么少读元数据，又不会漏掉待补送通知？',
      body: [
        '在周期性扫描对象存储以补送未达任务通知时，每轮都全量 `GetObject` 读取已结清任务会造成大量冗余 IO。提交 `3a6962a8` 在 `task_notifications.go` 中为已结清任务增加 `(key, etag)` 缓存（`isSettledTaskVersion` / `rememberSettledTaskVersion`）：只有在列表返回的 ETag 可靠且与缓存中“已核验无待恢复工作（`taskHasNoRecoveryWork`）”的版本完全一致时，才跳过本次对象正文读取；只要任务仍有待补送通知、ETag 不可靠、缓存容量已满或先前值是畸形 JSON，都会照常重新读取（`task_notifications_cache_test.go` L64-125 静态核验；列表调用仍会发生，未验真实存储负载）。',
      ],
      evidence: ['agentteams-notif-etag-cache', 'test-agentteams-notif-cache'],
    },
    {
      heading: '6. 2026.12 演进（4d74a2bc）：同一 MinIO 配置短时间重刷，如何省操作又能重试部分失败？',
      body: [
        '在高频调谐周期里重复调用 MinIO 管理写操作（`EnsureUser`/策略绑定）会带来不必要的管理面抖动。提交 `4d74a2bc` 在 `minio_admin.go` 中引入 `WithStorageRefresh(ctx)` 与固定 30 秒不延期的 `refreshWindow`：仅当常规重刷携带相同 SHA-256 配置摘要且距上次完整成功不足 30 秒时跳过管理写；超过 30 秒或策略摘要变化立刻重新下发；若某次下发出现部分失败，则绝不记录成功摘要以便下次立即重试（`minio_admin_refresh_test.go` L14-135 静态核验；短期跳过不等同持续检测外部漂移）。',
      ],
      evidence: ['agentteams-minio-refresh-ttl', 'test-agentteams-minio-refresh'],
    },
    {
      heading: '7. 2026.12 演进（T-19-E9）：派单已确认但 Leader 没走完，恢复从哪一阶段继续？',
      body: [
        '如果控制面已经确认派单送达，但 Leader 在当前阶段尚未走到终结态就发生进程重启，简单重发派单会导致重复发言或状态倒退。提交 `bc66b6bd` 在 `coordination_retry.go` 中引入 `recoverUnfinishedPhase` 与 `coordinationPhasePending`：只有当当前阶段尝试的最终回复确实已投递（且阶段仍未结清）时，才在重启后沿原阶段继续推进到完成状态，而不是从头重新派单。',
        '这一机制与 `#1935` 解决的“漏派单通过 outbox 重试（`TestLostHandoffRetriesThroughOutbox`）”属于两个不同故障面；上游单测 `TestLeaderCompletionRecoveryAfterFinalReply` 与 `TestCoordinationPhaseCallbackIsScopedAndRetryIsDurable` 在控制面夹具下验证了原阶段恢复与不重复公开发言（静态核验，不外推 Matrix 实服送达）。',
      ],
      evidence: ['agentteams-phase-recovery', 'test-agentteams-phase-recovery'],
    },
    {
      heading: '8. 2026.12 演进（T-19-E10）：验收选中一个附件时，报告为何能原生随文件到场？',
      body: [
        '延续 E4/E5 的精确产物版本选择规则，当 Leader 验收交活时只选中**单个**已验收附件，提交 `1f4913f4` 在 `coordination_transport.go`（L393-425）的 `projectFinalArtifacts` 与 `sendMatrixEvent` 中将最终报告正文与该精确版本的附件合并进同一条原生 Matrix 事件（并依靠 `matrixTransactionID()` 保障不确定发送的重试幂等）。',
        '上游测试 `test_delivery_requires_one_native_file_with_the_report_and_matching_version` 核对单附件随报告与匹配版本同事件投递，而多附件与无附件仍走各自对照路径；需注意夹具测试验证的是事件构造与等待契约，不能把 fixture 当成真实 Matrix 服务器的端到端投递。',
      ],
      evidence: ['agentteams-single-artifact-matrix', 'test-agentteams-single-artifact'],
    },
    {
      heading: '9. 2026.12 演进（T-19-E11）：重试 Leader 验收时，取消状态会被旧快照改回去吗？',
      body: [
        '在 Leader 发起验收（`accept_task_result`）与真正落盘之间，如果并发插入了本任务或兄弟任务的取消事件，直接拿初次读取的旧计划快照做重试写回会把取消状态覆盖掉。提交 `7b845a8a` 在 `plugins/teamharness/mcp/project/flow.py`（L287-340）中通过 `_sync_project(..., accepting_task_id=task_id, rebase_acceptance=apply_decision)` 强制在验收写回前重拉权威任务记录并重新校验任务状态（`submitted`）与提交身份，确保重试不会绕过门控或把已取消任务改回完成态。',
        '上游单测 `test_accept_task_result_rechecks_cancellation` 与 `test_accept_preserves_concurrent_sibling_cancellation` 在读取与接受的窗口之间分别注入本任务取消和并发兄弟取消，验证重读后两者取消状态都被完整保留（静态核验，范围限于 teamharness 插件验收流，不外推其他存储和前端）。',
      ],
      evidence: ['agentteams-accept-recheck-cancel', 'test-agentteams-accept-recheck-cancel'],
    },
  ],
  verification: {
    input: '固定提交 `3a6962a8`（任务通知 ETag 缓存）与 `4d74a2bc`（MinIO 30 秒重刷窗口与部分失败重试）对应的源码与 Go 单测。',
    assertion: '仅对已核验结清且 ETag 未变的对象跳过二次读；MinIO 常规重刷 30s 内跳过重复管理写，策略变更或部分失败立即重试。',
    result: '本机未安装 Go 工具链，未执行 `go test`；上述演进基于固定提交源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地 `go test`，未验证真实对象存储/MinIO 集群负载与持续漂移检测。',
  },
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
    {
      date: '2026.12.15',
      ref: 'PR #1873 / #1874 / #1868',
      url: 'https://github.com/agentscope-ai/AgentTeams/pull/1873',
      change:
        '【T-19-E5/E6 演进】公开阶段摘要与完整报告分开封口保存，Matrix 重试投递校验相同封口字节、保留显式提交产物与投递身份，并固定六个已验 Harness 修订版（#1873/#1874）；严校节点 ID 且仅允许原房间原 Leader 恢复未保存的首版规划（非所有者/跨房间拒，队伍角色 ≠ 跨房间授权，不涉已派活任务）（#1868）。',
    },
    {
      date: '2026.12.16',
      ref: '3a6962a8',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/3a6962a8fcdba92de51a2e2e3bed435e51f5bcf4',
      change:
        '【T-19-E7 演进】`task_notifications.go` 仅对已核验结清且 ETag 未变的对象跳过二次读取，对有待恢复工作、ETag 不可靠、缓存满及畸形值继续重读（静态核验，未运行 go test）。',
    },
    {
      date: '2026.12.16',
      ref: '4d74a2bc',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/4d74a2bce7669fc3ae25eae8d584053caca7dac6',
      change:
        '【T-19-E8 演进】`minio_admin.go` 引入 30 秒不延期 `refreshWindow` 与摘要缓存，常规重刷短期跳过重复管理写，策略变更或部分失败立即重试（静态核验，未运行 go test）。',
    },
    {
      date: '2026.12.19',
      ref: 'bc66b6b',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/bc66b6bd51d12fccb839a95b40fd00f4023bdef5',
      change:
        '【T-19-E9 演进】`coordination_retry.go` 增加 `recoverUnfinishedPhase`，针对派单已确认但 Leader 阶段未终结的场景在重启后恢复原阶段与完成状态，区分于 `#1935` 漏派单（静态核验，不外推 Matrix 实服）。',
    },
    {
      date: '2026.12.20',
      ref: '1f4913f',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/1f4913f4216deb47ce005893e1bfe47a57ebe286',
      change:
        '【T-19-E10 演进】单附件交活时在 `coordination_transport.go` 中将报告与正确版本附件合入同一原生 Matrix 事件发送，多附件/无附件另作对照（静态核验，不把 fixture 当真实投递）。',
    },
    {
      date: '2026.12.21',
      ref: '7b845a8',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/7b845a8af097a275f55fb8e46dc96f523009870f',
      change:
        '【T-19-E11 演进】`plugins/teamharness/mcp/project/flow.py` 验收重试前经 `rebase_acceptance` 重同步权威状态，防止读取与接受间隙插入的本任务或兄弟任务取消被旧快照覆盖（静态核验，不外推其他存储与前端）。',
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
