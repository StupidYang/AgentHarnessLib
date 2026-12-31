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
  title: 'AgentTeams 更换 worker，为什么删掉 Pod 还不能接管？',
  subtitle: '用 UID、容器启动身份和终止报告判断能否放行',
  domain: '沙箱与运行环境',
  mechanisms: ['任务交接', '身份绑定', '结果校验'],
  scenarios: ['环境启动或退出', '子任务协作异常'],
  difficulty: '专家',
  readMinutes: 3,
  oneLiner: '旧进程可能还在写共享目录。控制器如何区分删除已受理、Pod 已消失和旧实例已退出？',
  keyFindings: [
    '同名对象的 UID 不同，控制器会停止本次删除。', '查询不到 Pod 无法替代容器终止记录。', '这里只讨论 K8s 后端，未模拟实际节点失联。',
    'Worker 镜像更新等未结束的真实工作，按任务终态或审计事件退休旧通知。',
    'K8s 订阅账号按成员 UID 隔离，运行时切换下单独区分就绪等待与已终止实例。',
  ],
  sourceFiles: [
    {
      path: 'agentteams-controller/internal/backend/runtime_handoff.go',
      symbol: 'StopRuntimeInstance',
      role: '核对实例身份并带 UID 请求删除',
      id: 'ref-1',
      lines: [131, 165],
    },
    {
      path: 'agentteams-controller/internal/backend/runtime_handoff.go',
      symbol: 'handoffPodTerminated',
      role: '核对所有容器的终止状态与 worker 身份',
      id: 'ref-2',
      lines: [167, 198],
    },
    {
      id: 'busy-before-update',
      path: 'agentteams-controller/internal/controller/member_reconcile.go',
      commitSha: '89d01b83df50fee09a8e9956ded2ef306e250458',
      symbol: 'workerImageUpgradeBusy',
      lines: [690, 716],
      role: '启动替换前审视运行中任务与未结 inbox',
    },
    {
      id: 'audit-retirement',
      path: 'agentteams-controller/internal/controller/member_reconcile.go',
      commitSha: '1cb0deb2a3d81357037bbb0c5ef08c2048a842dd',
      symbol: 'workerImageUpgradeBusy',
      lines: [2374, 2438],
      role: '用终态和删除审计判断任务通知',
    },
    {
      id: 'audit-retirement-test',
      path: 'agentteams-controller/internal/controller/member_reconcile_test.go',
      commitSha: '1cb0deb2a3d81357037bbb0c5ef08c2048a842dd',
      symbol: 'TestWorkerImageUpgradeAfterTaskNotification',
      lines: [101, 167],
      role: '迟到任务通知、房间审计与续凭证',
    },
    {
      id: 'account-binding',
      path: 'agentteams-controller/internal/backend/kubernetes_account.go',
      commitSha: '8162b222bb486b1127708ac90de69efe86de6de1',
      symbol: 'prepareAccountMember',
      lines: [77, 120],
      role: '创建时校验成员所有权与运行身份',
    },
    {
      id: 'account-pvc',
      path: 'agentteams-controller/internal/backend/kubernetes_account.go',
      commitSha: '8162b222bb486b1127708ac90de69efe86de6de1',
      symbol: 'nativeVolume',
      lines: [149, 185],
      role: '账号 PVC 绑定成员角色和 UID',
    },
    {
      id: 'login-binding',
      path: 'agentteams-controller/internal/backend/kubernetes_account.go',
      commitSha: '8162b222bb486b1127708ac90de69efe86de6de1',
      symbol: 'SubscriptionLogin',
      lines: [282, 339],
      role: '核对 Pod、控制器所有者与实际挂载',
    },
    {
      id: 'account-isolation-test',
      path: 'agentteams-controller/internal/backend/kubernetes_account_test.go',
      commitSha: '8162b222bb486b1127708ac90de69efe86de6de1',
      symbol: 'TestK8sCodexWorkerIsolation',
      lines: [62, 128],
      role: '重启、同名重建、另一成员登录和退出',
    },
    {
      id: 'target-readiness',
      path: 'agentteams-controller/internal/backend/kubernetes.go',
      commitSha: 'f07c3495bebde96b161316fa3f6579e7f3b43900',
      symbol: 'podContainerFailureStatus',
      lines: [522, 574],
      role: '进程已启动且等待 readiness 的判定',
    },
    {
      id: 'target-readiness-test',
      path: 'agentteams-controller/internal/backend/runtime_handoff_test.go',
      commitSha: 'f07c3495bebde96b161316fa3f6579e7f3b43900',
      symbol: 'TestRuntimeHandoffK8sReadinessIsNotTargetFailure',
      lines: [66, 131],
      role: 'Running Pod 未就绪、CrashLoop 和终止身份',
    },
  ],
  diagramTitle: '控制器为什么仍在等待？',
  diagramCaption: '最后一行还要求容器列表和 worker 实例身份全部匹配。',
  diagramSvg: `<svg viewBox="0 0 820 256" width="820" height="256" role="img" aria-label="控制器为什么仍在等待？">
<rect x="1" y="1" width="818" height="254" rx="12" fill="var(--bg-elevated)" stroke="var(--border)" />
<text x="26" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">观察结果</text>
<text x="299" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">缺少的证据</text>
<text x="551" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">动作</text>
<path d="M16 48H804" stroke="var(--border)" />
<text x="26" y="79" font-size="15" font-weight="500" fill="var(--text)">只找到同名新 Pod</text>
<text x="299" y="79" font-size="15" font-weight="500" fill="var(--text)">原来的 UID</text>
<text x="551" y="79" font-size="15" font-weight="650" fill="var(--accent)">拒绝操作新实例</text>
<path d="M16 96H804" stroke="var(--border)" />
<text x="26" y="127" font-size="15" font-weight="500" fill="var(--text)">删除请求成功</text>
<text x="299" y="127" font-size="15" font-weight="500" fill="var(--text)">容器是否退出</text>
<text x="551" y="127" font-size="15" font-weight="650" fill="var(--accent)">继续等待</text>
<path d="M16 144H804" stroke="var(--border)" />
<text x="26" y="175" font-size="15" font-weight="500" fill="var(--text)">Pod 已终止但报告不全</text>
<text x="299" y="175" font-size="15" font-weight="500" fill="var(--text)">全部容器的终止记录</text>
<text x="551" y="175" font-size="15" font-weight="650" fill="var(--accent)">暂不交接</text>
<path d="M16 192H804" stroke="var(--border)" />
<text x="26" y="223" font-size="15" font-weight="500" fill="var(--text)">报告齐全且身份吻合</text>
<text x="299" y="223" font-size="15" font-weight="500" fill="var(--text)">无缺失</text>
<text x="551" y="223" font-size="15" font-weight="650" fill="var(--accent)">退出检查可以通过</text>
</svg>`,
  sections: [
    {
      heading: '同名 Pod 可能已经换了主人',
      body: [
        '假设控制器重试删除 writer，读到的却是一个新建的同名 Pod。它先从原实例串中取出 UID，与当前对象比较。遇到 UID 或容器启动身份变化就停止。',
        '即使读到正确对象，检查和删除之间依旧有替换窗口。因此删除请求还带 UID 前置条件。',
      ],
      evidence: ['ref-1'],
    },
    {
      heading: '怎样才算看到了退出证据？',
      body: [
        '删除中的 Pod 首先要处于 Failed 或 Succeeded。控制器检查结束时间和未知终态，再逐一核对普通容器、初始化容器和临时容器是否有报告。',
        'worker 的身份还要匹配容器 ID 与启动时刻。查询不到 Pod 无法替代容器终止记录。',
      ],
      evidence: ['ref-2'],
    },
    {
      heading: '镜像更新先等未结束的工作',
      body: [
        '旧 Worker 领走 Matrix 通知后仍可能在执行。更新默认镜像时，Controller 除了检查运行状态与任务数，还读取待处理记录。如果存储暂时找不到任务元数据，继续等。有相同任务、团队、房间与接收者的终态，或者对应团队与房间在投递之后的永久删除审计，才允许这条旧通知不再阻塞。等待期间 Docker 的旧容器还会续用它的 API 凭证。',
      ],
      evidence: ['busy-before-update', 'audit-retirement', 'audit-retirement-test'],
    },
    {
      heading: '订阅登录绑定成员 UID',
      body: [
        '切到 K8s 的订阅模式时，Manager 和 Worker 走明确的身份构造，并核对 Controller、命名空间、镜像与成员所有权。账号 PVC 名从 profile 和成员 UID 得出，登录时再核对 Pod 所有者、挂载及 PVC UID。Worker 同 UID 换 Pod 可以继续登录；同名成员被清理后以新 UID 创建，就分配另一份账号状态。',
      ],
      evidence: ['account-binding', 'account-pvc', 'login-binding', 'account-isolation-test'],
    },
    {
      heading: '目标仍等 readiness 时可以登记启动',
      body: [
        '交接目标的 Pod 可以处于 Running，但容器尚未就绪或 readiness gate 尚未通过。这个版本将两种等待条件映射为 Starting，并保留运行中的实例 ID。测试在相同的未就绪条件下换成 `CrashLoopBackOff`，结果变为 Failed。进入 Pod 终态后，停止接口只承认与已终止容器相符的实例 ID。',
      ],
      evidence: ['target-readiness', 'target-readiness-test'],
    },
  ],
  verification: {
    input: "基准尝试删除同名不同 UID 的 Pod，并从缺容器终止报告的终态判断能否完成。续版分别构造投递后删除审计、同 UID 换 Pod、新 UID 重建、Running 未就绪和 CrashLoopBackOff。",
    assertion: "UID 不一致在删前报错，发出删除也不能替代终止检查，缺报告仍为未确认。续版仅匹配团队和房间且时间晚于投递的审计可解除等待；同 UID 保留订阅，新 UID 使用新状态；未就绪映射 Starting，CrashLoopBackOff 则 Failed。",
    result: "静态比对基准 74de68f3 的删除和终止分支，以及续版对应 Controller 与存储断言。各自按独立版本和后端解释。",
    limit: "未执行上游测试或操作真实 K8s、Docker、Matrix、账号提供方，也未模拟节点失联。",
  },
  invariants: ['只有终止证据属于原实例，才能用来判断交接。'],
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
      change: '【T-19-E1 演进】受支持托管 Docker Worker 替换容器时通过命名卷 `<container>-volume` 挂载 `/opt/agent-data` 留存 CLI/缓存（建卷失败发 `WorkerVolumeCreateFailed` Warning 但不阻断启动，不放宽权限，不泛化至 K8s）；工作区 `AGENTS.md` 成为用户指令权威源，角色契约独立下发，并发编辑经 `ETag` 乐观锁返回 `412` 防覆盖。',
    },
    {
      date: '2026.12.14',
      ref: '95be2218 (#1829)',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/95be2218f6190791e609bb2956ac30c48274bec4',
      change: '【T-19-E2 演进】贯通就绪上报（`skillHotReload`）、控制器状态（`SkillHotReloadSpecHash` / `SkillHotReloadBaseHash`）与 API；同 Worker 部分上报保留旧能力，休眠/重启/未声明替换 Worker 清空能力并回退标准重启（能查询能力不等于已实测热更新）。',
    },
    {
      date: '2026.12.14',
      ref: 'e5b4cc00 (#1818)',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/e5b4cc00128bc20c2787b5e68e6f7c9b1f44b14a',
      change: '【T-19-E3 演进】`coordination_transport.go` 经 `recipientIdentityDrifted()` 拦截同名 Worker 更换 Matrix 账号后的未接收旧派单（标为 `failed`、对新账号投递 `0` 次），需由 Leader 显式改派后由新派单投递新账号；对照已接收、身份不变与查找暂败（核验的是路由，非在线送达）。',
    },
    {
      date: '2026.12.14',
      ref: 'ef1cd385 / 02743790 (#1859/#1866)',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/02743790e2d4c45ccd36f9b7c62cd58452b883d1',
      change: '【T-19-E4 演进】`task complete` 省略或传空 `artifacts` 均只回报告，仅显式传入已验收 `artifactId` 才随报告入队（未选仍留存储，区分入队清单与 Matrix 实际收件）；模型侧主任务视图按 `NODE_PAGE_SIZE = 6` 分页，须沿 `nextOffset` 用真实 `taskId` 核对版本，页外不可核证据仍阻断普通读取，`force_finish` 保留报告但不把不可核证据算作已验收或发出。',
    },
    {
      date: '2026.12.15',
      ref: 'PR #1873 / #1874 / #1868',
      url: 'https://github.com/agentscope-ai/AgentTeams/pull/1873',
      change: '【T-19-E5/E6 演进】公开阶段摘要与完整报告分开封口保存，Matrix 重试投递校验相同封口字节、保留显式提交产物与投递身份，并固定六个已验 Harness 修订版（#1873/#1874）；严校节点 ID 且仅允许原房间原 Leader 恢复未保存的首版规划（非所有者/跨房间拒，队伍角色 ≠ 跨房间授权，不涉已派活任务）（#1868）。',
    },
    {
      date: '2026.12.16',
      ref: '3a6962a8',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/3a6962a8fcdba92de51a2e2e3bed435e51f5bcf4',
      change: '【T-19-E7 演进】`task_notifications.go` 仅对已核验结清且 ETag 未变的对象跳过二次读取，对有待恢复工作、ETag 不可靠、缓存满及畸形值继续重读（静态核验，未运行 go test）。',
    },
    {
      date: '2026.12.16',
      ref: '4d74a2bc',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/4d74a2bce7669fc3ae25eae8d584053caca7dac6',
      change: '【T-19-E8 演进】`minio_admin.go` 引入 30 秒不延期 `refreshWindow` 与摘要缓存，常规重刷短期跳过重复管理写，策略变更或部分失败立即重试（静态核验，未运行 go test）。',
    },
    {
      date: '2026.12.19',
      ref: 'bc66b6b',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/bc66b6bd51d12fccb839a95b40fd00f4023bdef5',
      change: '【T-19-E9 演进】`coordination_retry.go` 增加 `recoverUnfinishedPhase`，针对派单已确认但 Leader 阶段未终结的场景在重启后恢复原阶段与完成状态，区分于 `#1935` 漏派单（静态核验，不外推 Matrix 实服）。',
    },
    {
      date: '2026.12.20',
      ref: '1f4913f',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/1f4913f4216deb47ce005893e1bfe47a57ebe286',
      change: '【T-19-E10 演进】单附件交活时在 `coordination_transport.go` 中将报告与正确版本附件合入同一原生 Matrix 事件发送，多附件/无附件另作对照（静态核验，不把 fixture 当真实投递）。',
    },
    {
      date: '2026.12.21',
      ref: '7b845a8',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/7b845a8af097a275f55fb8e46dc96f523009870f',
      change: '【T-19-E11 演进】`plugins/teamharness/mcp/project/flow.py` 验收重试前经 `rebase_acceptance` 重同步权威状态，防止读取与接受间隙插入的本任务或兄弟任务取消被旧快照覆盖（静态核验，不外推其他存储与前端）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 74de68f3',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/74de68f380a96717509a97209d8af7a1910b22af',
      change: '删除请求成功后函数仍返回 false，交接还需旧容器终止记录。',
    },
    {
      date: '2026.12.31',
      ref: '89d01b83',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/89d01b83df50fee09a8e9956ded2ef306e250458',
      change: '镜像替换先检查当前 Worker 的忙碌信号和未结束工作。',
    },
    {
      date: '2026.12.31',
      ref: '1cb0deb2',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/1cb0deb2a3d81357037bbb0c5ef08c2048a842dd',
      change: '补充旧通知的终态/删除审计核验与延迟更新时的凭证续用。',
    },
    {
      date: '2026.12.31',
      ref: '8162b222',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/8162b222bb486b1127708ac90de69efe86de6de1',
      change: '补充 K8s Worker、Manager 的订阅账号身份和 PVC 登录隔离。',
    },
    {
      date: '2026.12.31',
      ref: 'f07c3495',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/f07c3495bebde96b161316fa3f6579e7f3b43900',
      change: '补充目标挂起 readiness、显式容器失败和终止实例身份对照。',
    },
  ],
  engineeringChecklist: [
    '让删除与同名重建交错，核对新 UID 是否受到保护。', '移除一份终止报告，确认即使 Pod 已进入终态也不能放行。',
    '让升级遇到旧任务通知，并检查缺文件、仅归档、正确终态三种状态。',
    '分别验证账号 PVC 在同 UID 重启和同名新 UID 重建时的行为。',
    '把 readiness 消息与容器失败状态同时输入切换状态判断。',
  ],
  relatedLessonIds: ['multi-agent-and-harness2', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-harness-long-running-apps', 'openai-codex-platform'],
};

export default teardown;
