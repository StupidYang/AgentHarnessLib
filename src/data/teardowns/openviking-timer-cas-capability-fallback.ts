import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openviking-timer-cas-capability-fallback',
  repo: 'volcengine/OpenViking',
  repoUrl: 'https://github.com/volcengine/OpenViking',
  language: 'JavaScript / Python',
  subsystem: 'runtime-protocol',
  commitSha: 'fc456f29bea9ac9fa9edade85d97f51561dc093a',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: 'OpenViking 写入面临竞争时，比较旧版本与要求不存在有什么差别？',
  subtitle: '用 timer 客户端的响应不确定性和服务端 create-only 的锁内刷新作对照',
  domain: '会话与持久化',
  mechanisms: ['版本校验', '锁与租约', '重试与退避'],
  scenarios: ['并发写入冲突', '运行中断后继续'],
  difficulty: '专家',
  readMinutes: 4,
  oneLiner: '客户端写定时器文件时收到 502，无法确定这次替换有没有提交。第一次创建还多一个问题，先读不存在，也许在真正写入前就有别的调用抢先创建。',
  keyFindings: [
    '默认旧模式发无条件替换。启用 CAS 时，确认服务端能力以后才按读到的版本写。',
    '已知旧基线的模糊回执可以读回判断是否重发；首次写读到缺失无法提供同等依据。',
    '另一个固定版本的服务端接到 create-only 时，在持有写租约后刷新实际状态，已有内容时拒绝。',
  ],
  sourceFiles: [
    {
      id: 'probe',
      path: 'superagent/packages/daemon/src/ov-timers.mjs',
      symbol: 'verifyCas',
      lines: [135, 164],
      role: '版本元数据和空 URI 验证要求，能力不确认则暂停。',
    },
    {
      id: 'first-write',
      path: 'superagent/packages/daemon/src/ov-timers.mjs',
      symbol: 'async write',
      lines: [185, 198],
      role: '该客户端版本的首次写用非替换探针和再次读取，最后仍是无条件创建。',
    },
    {
      id: 'retry',
      path: 'superagent/packages/daemon/src/ov-timers.mjs',
      symbol: 'mutate',
      lines: [201, 267],
      role: '模糊结果读回、条件冲突 rebase 与无条件重试限制。',
    },
    {
      id: 'legacy-test',
      path: 'superagent/packages/daemon/test/ov-timers.test.mjs',
      symbol: 'writes a single unconditional replacement',
      lines: [85, 95],
      role: '未启用 CAS 时正常调用只有一次 POST。',
    },
    {
      id: 'retry-test',
      path: 'superagent/packages/daemon/test/ov-timers.test.mjs',
      symbol: 'retries a completion after',
      lines: [350, 378],
      role: '断连或 502 后取得旧基线才重试，缺失首次写不会重发。',
    },
    {
      id: 'pause-test',
      path: 'superagent/packages/daemon/test/ov-timers.test.mjs',
      symbol: 'pauses instead of writing without CAS',
      lines: [665, 680],
      role: '旧服务器拒绝探测时保持持久内容，模拟升级后恢复。',
    },
    {
      id: 'lease',
      commitSha: '2d829d54ca710c69b8a6d6aa52747e9278ae0263',
      path: 'openviking/storage/content_write.py',
      symbol: 'pathlock_acquire_exact',
      lines: [2283, 2300],
      role: '服务端先拿写租约，随后判定真实目标。',
    },
    {
      id: 'precondition',
      commitSha: '2d829d54ca710c69b8a6d6aa52747e9278ae0263',
      path: 'openviking/storage/content_write.py',
      symbol: '_classify_locked_write_target',
      lines: [2823, 2867],
      role: 'create-only 和版本条件刷新 stat；前者已有即拒，后者要求匹配版本。',
    },
    {
      id: 'validate',
      commitSha: '2d829d54ca710c69b8a6d6aa52747e9278ae0263',
      path: 'openviking/storage/content_write.py',
      symbol: 'create cannot be combined',
      lines: [563, 567],
      role: '入口拒绝把两种互斥前提填在同一请求。',
    },
    {
      id: 'create-test',
      commitSha: '2d829d54ca710c69b8a6d6aa52747e9278ae0263',
      path: 'tests/server/test_api_content_write.py',
      symbol: 'test_write_rejects_duplicate_create_and_updates_persisted_tags',
      lines: [391, 445],
      role: '重试 create 触发强制 stat 刷新、409 和原文读回。',
    },
  ],
  sections: [
    {
      heading: '502 之后先找回已知基线',
      body: [
        '未启用 CAS 时，一次正常 timer 修改发一个无条件 POST。若出现断连或 502，客户端不知道写有没有发生。代码保存本次发出的内容摘要和本地旧基线，读回若正是已发内容，可以直接取回该次变换结果；读回还等于已知基线，才按退避重发相同载荷。如果首次写没有基线，即使读取返回不存在也不按旧值相同处理。测试记录三步请求“写、读、原样再写”，另用首次写 502 检查只有一次 POST。',
      ],
      evidence: [
        'legacy-test',
        'retry',
        'retry-test',
      ],
    },
    {
      heading: '有条件修改先看版本能力，但初始创建仍有缺口',
      body: [
        'CAS 是带比较条件的写入。启用时，客户端发送无目标的空 URI 与负数版本，只认可表示‘版本参数存在且拒绝负数’的特定校验结果，显式不认识字段时暂停。既有文件用读取到的 timestamp_version 替换，409 版本冲突后重读再决定是否重算。该版本首次写没有持有旧版本，先做一个不会替换内容的条件探测并重读；最后一次写仍无版本，探测与写入之间存在窗口。',
      ],
      evidence: [
        'probe',
        'first-write',
        'retry',
        'pause-test',
      ],
    },
    {
      heading: '服务端明示 create，把检查搬进写锁',
      body: [
        '另一个版本的服务端已有 create-only。请求到达后先拿目标路径租约，再刷新 stat；此时若已有文件，返回 409 ALREADY_EXISTS，保留第一次创建的正文。版本更新要求内容存在且版本相符，create-only 要求不存在，入口因此拒绝在同一个请求里混用两项。测试先建文件，再发同 URI create，并检查 stat 收到了 refresh 参数、响应为冲突且旧正文仍能读到。',
        '这个例子说明服务端可以承诺检查与写入的相对顺序。前两个版本的定时器客户端仍用自己的逻辑，服务端 API 的存在不能证明那个版本的 timer 已采用它。',
      ],
      evidence: [
        'lease',
        'precondition',
        'validate',
        'create-test',
      ],
    },
  ],
  verification: {
    input: 'timer 仓库分别注入 502、断连、旧服务端参数拒绝和首次写无读回；独立在服务端先写再向同 URI 发 create-only。',
    assertion: '旧协议写遇 502 且读回仍等于已知旧值时按写、读、重发顺序执行；旧协议首次写结果不明且读回缺失时只发一次 POST。无法确认 CAS 能力时保留持久文件。新版 create-only 重复请求返回 409 并保留原文。',
    result: '仅静态核对两个版本的客户端、服务端和各自回归，未本地执行。',
    limit: '未跑两台写入者的竞争，没有验证版本时间精度、代理误分类或旧客户端已经改用 create-only。',
  },
  invariants: [
    '无条件写的重试要依赖可以比较的基线，缺失读取不能把不确定写自动转为已知失败。',
    '服务端锁内刷新是 create-only 拒绝覆盖的依据。',
  ],
  engineeringChecklist: [
    '分别记录出错前基线、发出载荷、读回载荷和重发次数。',
    '对同 URI 连续 create，核对刷新 stat、返回码与首个正文。',
  ],
};

export default teardown;
