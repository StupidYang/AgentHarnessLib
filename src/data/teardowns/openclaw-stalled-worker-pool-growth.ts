import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-stalled-worker-pool-growth',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: '9ff156b3e869b684d012a92db7bcd2ffd36a27be',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: 'OpenClaw 调度卡住时，哪些请求该等，哪些可以先跑？',
  subtitle: '用共享 worker 池临时扩容和会话配置锁有界等待作对照',
  domain: '任务调度',
  mechanisms: ['队列调度', '超时控制', '预算分配'],
  scenarios: ['任务排队与阻塞'],
  difficulty: '专家',
  readMinutes: 3,
  oneLiner: '一个长期占位的任务后面排了两项工作。立即增开 worker 会让普通高峰也抬高内存；一直等待则把一项停滞变成整池阻塞。',
  keyFindings: [
    '只有任务或退出中的 worker 超过占用阈值才贡献临时容量。',
    '可用额外槽位还需通过内存准入，容量不足保留排队。',
    '会话配置入口的目录发现使用请求期限或取消退出，并让同会话后续配置能够继续。',
  ],
  sourceFiles: [
    {
      id: 'stall',
      path: 'packages/worker-runtime/src/worker-task-pool-stall.ts',
      symbol: 'createWorkerTaskPoolStall',
      lines: [3, 56],
      role: '占位计时、受限额外槽位和再次派发定时器。',
    },
    {
      id: 'budget',
      path: 'packages/worker-runtime/src/worker-task-pool-memory.ts',
      symbol: 'workerLimit',
      lines: [27, 55],
      role: '批量工位增长须通过内存预算，单点读取有单独 lane。',
    },
    {
      id: 'pool-test',
      path: 'src/infra/worker-task-pool.owned.test.ts',
      symbol: 'adds a bounded worker only while an active task is stalled',
      lines: [872, 915],
      role: '999ms 不扩，1000ms 后至多补一个，降回常态后先等在途完成。',
    },
    {
      id: 'mem-test',
      path: 'packages/worker-runtime/src/worker-task-pool.memory-budget.test.ts',
      symbol: 'asks the memory budget before adding a worker',
      lines: [213, 244],
      role: '内存准入允许与拒绝的独立 fake worker 对照。',
    },
    {
      id: 'catalog-budget',
      commitSha: '1c7b37365c9f46fa9d7ee73cbe7e1af73a881032',
      path: 'src/gateway/server-methods/session-model-catalog-wait.ts',
      symbol: 'createSessionModelCatalogWait',
      lines: [13, 51],
      role: '目录查找与运行时选择共用绝对期限及多个取消来源。',
    },
    {
      id: 'catalog-use',
      commitSha: '1c7b37365c9f46fa9d7ee73cbe7e1af73a881032',
      path: 'src/gateway/server-methods/sessions-patch-engine.ts',
      symbol: 'waitForRuntimeChoice',
      lines: [486, 506],
      role: '实际 sessions.patch 的选择调用复用等待边界。',
    },
    {
      id: 'catalog-test',
      commitSha: '1c7b37365c9f46fa9d7ee73cbe7e1af73a881032',
      path: 'src/gateway/server-methods/sessions-mutations.catalog-queue.test.ts',
      symbol: 'releases a stalled runtime choice',
      lines: [268, 334],
      role: '让老选择继续挂起，比较超时和连接断开，确认继任修改成功且旧模型未写。',
    },
  ],
  sections: [
    {
      heading: '先让短任务证明忙碌本身不该扩容',
      body: [
        '池上限为 1，短任务占了 999ms，测试始终只有一个 worker。接着复用该 worker 的任务达到 1000ms，候选附加容量从 0 变 1。每个在用或正在退出的槽都要基于占用起点单独计时，候选数不能超过策略上限。附加 worker 也只是接下一个排队任务，旧任务没有被偷偷重跑。即使再过 5 秒，也没有第三个 worker。',
        '另一测试给相同的停滞顺序加内存预算。999ms 时没有问预算，到 1000ms 才尝试增长。预算拒绝时仍是一个 worker，并开始记内存等待；允许时才看到两个。老任务收尾后，排队仍可依次结算，不靠无限扩容。',
      ],
      evidence: [
        'stall',
        'budget',
        'pool-test',
        'mem-test',
      ],
    },
    {
      heading: '会话配置不能让没有响应的发现调用继续持锁',
      body: [
        '在另一版本的 sessions.patch，模型 catalog 已花约 1 秒，随后的运行时选择迟迟未完成。单目标请求两处共用一个绝对期限，剩余时间从最初预算扣除。连接提前断开也能结束等待。测试分别让 20 秒期限走完、提前断开；两种情况下都只答一次 UNAVAILABLE。旧 discovery promise 仍挂起时，同会话修改颜色已经可以成功。之后才放开旧 promise，读回颜色为 purple、modelOverride 仍为空。',
        '共享池用有限额外容量给其他任务腾位；同会话的写序无法靠多开 worker 解决，因此采用让失败请求退出临界区的方式。',
      ],
      evidence: [
        'catalog-budget',
        'catalog-use',
        'catalog-test',
      ],
    },
  ],
  verification: {
    input: '构造 999ms、1000ms、内存拒绝/允许的 fake worker；另让 sessions.patch 查完目录后挂起，用假时钟或断开信号结束。',
    assertion: '正常短占用不扩，停滞且预算容许仅补一槽；拒绝时排队。会话 API 仅回复一次，后续更新成功，旧 discovery 不晚写。',
    result: '仅静态核对两个固定版本的实现和回归，未本地执行。',
    limit: '没有真实 worker 内存压力、性能测量或生产目录访问，也未断言老发现调用已经在资源层中止。',
  },
  invariants: [
    '可临时扩容的前提包含停滞候选数和内存准入。',
    '有界等待的失败响应不允许晚到选择写回会话。',
  ],
  engineeringChecklist: [
    '在相同阈值前后读取 worker 数和预算请求计数。',
    '保持旧 discovery pending，发新请求改另一个字段，再释放旧结果并读回。',
  ],
};

export default teardown;
