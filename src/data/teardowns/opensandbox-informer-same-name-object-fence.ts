import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'opensandbox-informer-same-name-object-fence',
  repo: 'opensandbox-group/OpenSandbox',
  repoUrl: 'https://github.com/opensandbox-group/OpenSandbox',
  language: 'Python · Go',
  subsystem: 'sandbox',
  commitSha: '2501a9e754f50fd82e86caeab80f7fb19c4ff13f',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '同名沙箱已经换了一代，迟到的删除消息还能改什么？',
  subtitle: '用对象 UID、写入起点和资源当前归属约束迟到操作',
  difficulty: '进阶',
  readMinutes: 8,
  oneLiner: '一个名为 foo 的 workload 被删除后立刻按原名重建。旧删除事件迟到时，缓存里已经有新对象，稍早发出的实时读取也可能刚回来。此时用名称定位对象是合理的，决定该删除哪条缓存或该确认哪次写入还需要额外证据。',
  keyFindings: [
    'WATCH 删除只对符合身份条件的当前对象移除缓存，UID 与资源版本各有用途。',
    '实时 GET 的启动序列限制它能确认的 pending write。后来登记的同名写仍需新的证据。',
    'Kubernetes Pod 分配器重放历史 released 列表时，检查内存表中的当前归属，避免把已交给别人使用的 Pod 移除。',
  ],
  sourceFiles: [
    {
      id: 'watch',
      path: 'server/opensandbox_server/services/k8s/informer.py',
      symbol: '_handle_event',
      lines: [722, 763],
      role: '删除按 UID 限定，新增记录被替换 UID，WATCH 推进不透明游标',
    },
    {
      id: 'match',
      path: 'server/opensandbox_server/services/k8s/informer.py',
      symbol: '_PendingExternalWrite',
      lines: [56, 90],
      role: '外部写入的 UID、删除与状态确认',
    },
    {
      id: 'confirm',
      path: 'server/opensandbox_server/services/k8s/informer.py',
      symbol: '_confirm_pending_write',
      lines: [495, 520],
      role: '从 WATCH 版本与身份中删除已观察的 token',
    },
    {
      id: 'recreate-test',
      path: 'server/tests/k8s/test_informer.py',
      symbol: 'test_recreation_confirms_only_the_deleted_uid',
      lines: [694, 726],
      role: '核对新对象待确认期间的不相关读取及最终 ready',
    },
    {
      id: 'fresh-get-test',
      path: 'server/tests/k8s/test_informer.py',
      symbol: 'test_delayed_delete_does_not_confirm_same_name_recreation',
      lines: [242, 264],
      role: '匿名删除与不明写入起点交错时需要新鲜 GET',
    },
    {
      id: 'live-promote',
      path: 'server/opensandbox_server/services/k8s/informer.py',
      symbol: '_promote_external_writes_locked',
      lines: [410, 459],
      role: '筛选读的起始序列，处理缺失记录及版本提升',
    },
    {
      id: 'seq-test',
      path: 'server/tests/k8s/test_informer.py',
      symbol: 'test_observe_live_get_preserves_newer_concurrent_write',
      lines: [873, 884],
      role: '在 GET 发出后登记另一次写，WATCH 仍不能替后写结算',
    },
    {
      id: 'allocator-recover',
      path: 'kubernetes/internal/controller/allocator.go',
      symbol: 'releasedSet',
      lines: [93, 126],
      role: '重建分配映射时不恢复已经完成的释放记录',
      commitSha: '3fb56d71d491a533403bc595c0bb06124d34a5be',
    },
    {
      id: 'allocator-guard',
      path: 'kubernetes/internal/controller/allocator.go',
      symbol: 'ReleaseAllocation',
      lines: [175, 188],
      role: '同一池锁内将释放限定到持有者',
      commitSha: '3fb56d71d491a533403bc595c0bb06124d34a5be',
    },
    {
      id: 'allocator-commit',
      path: 'kubernetes/internal/controller/allocator.go',
      symbol: 'SyncSandboxReleased',
      lines: [649, 666],
      role: '注解持久化成功后才按归属更新内存',
      commitSha: '3fb56d71d491a533403bc595c0bb06124d34a5be',
    },
    {
      id: 'allocator-test',
      path: 'kubernetes/internal/controller/allocator_test.go',
      symbol: 'TestSyncSandboxReleased_PreservesReassignedPods',
      lines: [643, 668],
      role: '重放释放且核对旧占用、新占用和待释放条目',
      commitSha: '3fb56d71d491a533403bc595c0bb06124d34a5be',
    },
    { id: 'recycle-id-contract', commitSha: 'bc56a301dee861c6a5d6c79d5ab977d26ae56bfd', path: 'kubernetes/internal/controller/recycle/interface.go', symbol: 'type Spec struct', lines: [34, 43], role: '定义回收记录所对应的 Sandbox 身份' },
    { id: 'recycle-record-reset', commitSha: 'bc56a301dee861c6a5d6c79d5ab977d26ae56bfd', path: 'kubernetes/internal/controller/recycle/restart/restart_default.go', symbol: 'opts.ID !=', lines: [188, 223], role: '按身份及旧状态决定重建及继承重试预算' },
    { id: 'recycle-identity-test', commitSha: 'bc56a301dee861c6a5d6c79d5ab977d26ae56bfd', path: 'kubernetes/internal/controller/recycle/restart/restart_default_test.go', symbol: 'TestTryRestartUnknownIDContinuesExistingRecord', lines: [485, 531], role: '重放未知请求与已知请求的两条分支' },
  ],
  sections: [
    {
      heading: '同一个名字下，旧删除与新写入是两条因果链',
      body: [
        '让 foo 旧对象 UID 为 old，新对象 UID 为 new。Informer 的缓存以名称索引，收到 DELETED 时记录事件的 UID，只有缓存对象没有 UID 或 UID 相符、或者删除事件不给 UID 时才移除该名称。新 ADDED 若替换了旧 UID，也会记录旧身份已被取代。resourceVersion 保持不透明，跟随 WATCH 顺序推进。',
        '缓存里已有新对象时，仍需单独确认新写入可以从缓存读取。外部写记录可以带预期 UID 和确认条件。旧删除只清除目标 UID 对应的记录，确认新对象必须等到相应状态出现。回归改变旧删除登记的时机。在 foo 未出现 ready 前，整表不能从缓存返回，无关对象仍可单独读。',
      ],
      evidence: [
        'watch',
        'match',
        'confirm',
        'recreate-test',
      ],
    },
    {
      heading: '给实时读请求标上发出时刻',
      body: [
        '给同一个 foo 登记外部写 W1，发出 GET，再登记 W2。采样发生在请求发出前，返回时只挑出序号不大于该快照的记录。于是读到的资源版本即使随后从 WATCH 收到，也只能结算它有资格覆盖的 W1。读取响应不会直接替换由 LIST/WATCH 所有的对象缓存。',
        '实时代码路径还可以确认对象是否已替换。在较迟返回的匿名删除没有 UID 且写入起始顺序未知时，虽然 WATCH 收到同名新对象，测试仍要求先保持待确认。接着发起一个更新的 GET，才恢复为可读。确认时只处理序号允许覆盖的记录；若 WATCH/LIST 尚未同步，先保留外部写观察条件。',
      ],
      evidence: [
        'live-promote',
        'seq-test',
        'fresh-get-test',
      ],
    },
    {
      heading: '释放历史名单时，再看 Pod 的当前归属',
      body: [
        '另一个版本的 Go 分配器没有沿用 Python 缓存算法。旧沙箱在多轮释放后，持久化的 released 名单仍可能包含已经交给新沙箱的 handed-off。分配器先成功保存 released 注解，再在池的内存映射锁内检查名单中的每个 Pod 是否仍由这个旧沙箱持有。pending 还归旧沙箱，因此可释放。handed-off 当前归新沙箱，因此保留。',
        'fake client 用例重复提交释放名单两次，最终分配表只有 handed-off 属于 current，retained 属于 previous，pending 已被删掉。进程恢复重建映射时还会先跳过已经释放的记录，避免恢复顺序覆盖新的占用。池级清理允许空 owner 并走另一语义，不能把同一保护推到所有清理方法。',
      ],
      evidence: [
        'allocator-recover',
        'allocator-guard',
        'allocator-commit',
        'allocator-test',
      ],
    },
    {
      heading: '复用 Pod 时，完成记录也要识别 Sandbox 代次',
      body: [
        'Informer 保护的是读到的对象，复用 Pod 时还要保护写在 Pod 注解里的重启记录。`Spec.ID` 约定优先使用 BatchSandbox UID，可退回名字，空值表示对象已经消失。已知 ID 与旧记录不同，即使旧记录已经成功，也初始化当前代次的记录。',
        '反过来，未知请求继续推进已存在记录，保留它的已知身份。切换 ID 遇上未完成的重启时，已有重试次数及上次时间延续到新记录，避免每次代次改变都从零开始重试。旧重启已经完成时允许新代次使用新预算。',
        '回归分别模拟未知请求接着已知记录和已知请求遇上空 ID 旧记录。前者得到成功且未发新重启命令，后者发出一次新重启、保留新的 ID。',
      ],
      evidence: ['recycle-id-contract', 'recycle-record-reset', 'recycle-identity-test'],
    },
  ],
  verification: {
    input: "交错两个同名不同 UID 的删除与实时 GET，在旧释放名单中混入已交接的 Pod。另让同一 Pod 的重启记录遇到空 ID 或新 ID。",
    assertion: "删除只确认匹配的 UID，GET 不替后来登记的写入作确认，重放旧名单仍保留新 owner。回收请求 ID 未知时沿用已有记录，已知新 ID 遇到未绑定记录时发起一次新重启并存新身份。",
    result: "静态核对 Python informer 与 Go allocator 和 recycle 的独立实现、回归断言，未执行上游测试。",
    limit: "未验证真实 WATCH 交错、缺 UID 的中间层、其他池清理入口或实际容器重启。",
  },
  invariants: [
    'WATCH 的 resourceVersion 用于精确确认和续读游标，代码没有按数值大小判断对象世代。',
    '外部写 token 未获足够证据时，相应名称走缓存外读取路径。',
    '旧沙箱的 released 注解与内存当前分配归属需要同时检查。',
  ],
  evolutionLog: [
    {
      date: '2026.12.31',
      ref: '重启回收记录的 Sandbox 身份',
      url: 'https://github.com/opensandbox-group/OpenSandbox/commit/bc56a301dee861c6a5d6c79d5ab977d26ae56bfd',
      change: '在同名对象防串代之外，追加复用 Pod 注解中重启记录的归属和重试预算。',
    },
  ],
  engineeringChecklist: [
    '让 foo 更新挂起时，检查读取 other 是否仍能命中缓存，随后为 foo 提供含 ready 的新对象。',
    '在 fake GET 返回前登记第二次写，只送一次对应 WATCH，确认第二个 token 仍在。',
    '重复提交旧沙箱同一张释放名单，两轮均检查已交接的 Pod 和待释放 Pod。',
    '同名对象重建时，分别对缓存、所有权以及资源注解内的操作记录断言身份。',
  ],
};

export default article;
