import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentmemory-expired-checkpoint-resolution',
  repo: 'rohitg00/agentmemory',
  repoUrl: 'https://github.com/rohitg00/agentmemory',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: 'bd3696989481349a813ad86ffa57785bca3c94b9',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: 'AgentMemory 清理器没跑，迟到的审批还能解锁动作吗？',
  subtitle: '解决请求自身判定截止时间，并支持补写同一条过期审计',
  domain: '权限与审批',
  mechanisms: ['人工审批', '锁与租约', '补偿清理'],
  scenarios: ['审批后继续执行', '排查运行异常'],
  difficulty: '专家',
  readMinutes: 4,
  oneLiner: '创建一个 60 秒审批，关联动作被阻塞。计时到了但清理器没扫描，审批请求此时到达。只看 pending 字段会错误放行动作。',
  keyFindings: [
    'resolve 在 checkpoint 锁内用当前时间判定到期，恰好在截止点也算过期。',
    'resolve 与定时清理都可推进过期；先保存过期状态，再用固定 ID 补审计。',
    '日期无法表示的输入在创建前拒绝，区别于先成功创建后到期。',
    "自动诊断的过期处理以审计成功作为回收动作的条件，测试覆盖恢复失败时仍上报原审计错误。",
  ],
  sourceFiles: [
    {
      id: 'resolve',
      path: 'src/functions/checkpoints.ts',
      symbol: 'mem::checkpoint-resolve',
      lines: [88, 148],
      role: '按 checkpoint 串行读取和检查截止时间，只有有效通过进入解锁路径。',
    },
    {
      id: 'sweep',
      path: 'src/functions/checkpoints.ts',
      symbol: 'mem::checkpoint-expire',
      lines: [171, 198],
      role: '清理候选后在锁内读回，补审计与推进新过期分开计数。',
    },
    {
      id: 'audit',
      path: 'src/functions/checkpoints.ts',
      symbol: 'auditCheckpointExpiration',
      lines: [202, 232],
      role: '先保存过期状态与待审计标识，用确定 ID 和原时间补写。',
    },
    {
      id: 'deadline-test',
      path: 'test/checkpoints.test.ts',
      symbol: 'expires a checkpoint instead of resolving',
      lines: [157, 199],
      role: '假时钟到达和刚过截止，核对拒绝、checkpoint 状态、动作和重扫。',
    },
    {
      id: 'audit-test',
      path: 'test/checkpoints.test.ts',
      symbol: 'recovers an expiration audit',
      lines: [201, 256],
      role: '模拟审计写前或写后抛错，跨月由另一入口恢复。',
    },
    {
      id: 'date',
      commitSha: '93743d2d47e97b0aca0ea6586fa2c2bb3c04ff95',
      path: 'src/functions/checkpoints.ts',
      symbol: 'expiry',
      lines: [27, 41],
      role: '日期边界修订，在存值前验证转换结果。',
    },
    {
      id: 'date-test',
      commitSha: '93743d2d47e97b0aca0ea6586fa2c2bb3c04ff95',
      path: 'test/checkpoints.test.ts',
      symbol: 'rejects an out-of-range expiresInMs',
      lines: [126, 132],
      role: '超范围毫秒数返回错误且没有记录。',
    },
    {
      "id": "heal-rollback",
      "commitSha": "8b2b421b395ef208d52631da65d12c360f707ee4",
      "path": "src/functions/diagnostics.ts",
      "symbol": "restoreAfterExpiryAuditFailure",
      "lines": [
        67,
        80
      ],
      "role": "审计失败后的补偿写与告警"
    },
    {
      "id": "heal-lease",
      "commitSha": "8b2b421b395ef208d52631da65d12c360f707ee4",
      "path": "src/functions/diagnostics.ts",
      "symbol": "restoreAfterExpiryAuditFailure",
      "lines": [
        838,
        893
      ],
      "role": "租约过期写、审计及动作推进次序"
    },
    {
      "id": "heal-regression",
      "commitSha": "8b2b421b395ef208d52631da65d12c360f707ee4",
      "path": "test/diagnostics.test.ts",
      "symbol": "retries stale lease expiry",
      "lines": [
        704,
        729
      ],
      "role": "审计失败原状与再试结果"
    },
    {
      "id": "heal-sentinel",
      "commitSha": "8b2b421b395ef208d52631da65d12c360f707ee4",
      "path": "test/diagnostics.test.ts",
      "symbol": "retries stale sentinel expiry",
      "lines": [
        771,
        815
      ],
      "role": "哨兵过期及双重失败"
    },
    {
      "id": "sweeper",
      "commitSha": "03e50c6491c61261e3bdcb089bf32d4ab21e5e09",
      "path": "src/functions/leases.ts",
      "symbol": "mem::lease-cleanup",
      "lines": [
        264,
        324
      ],
      "role": "过期租约回收及动作所有权检查"
    },
    {
      "id": "sweeper-regression",
      "commitSha": "03e50c6491c61261e3bdcb089bf32d4ab21e5e09",
      "path": "test/leases.test.ts",
      "symbol": "does not rescan leases for missing, pending, or reassigned actions",
      "lines": [
        851,
        891
      ],
      "role": "动作可回收性与租约枚举次数"
    },
  ],
  sections: [
    {
      heading: '在到期的那一毫秒，pending 已经不能用来授权',
      body: [
        '请求先取得单个 checkpoint 的键锁，再读当前状态和期限。当前仍 pending，且 expiresAt 小于或等于现在时，请求走 expireCheckpoint，保存 expired 与 resolvedAt，返回 checkpoint already expired。这个路径在 passed 和 failed 两种请求前都执行。回归一组用到期后 1 毫秒提交 passed，另一组恰好到期提交 failed，两个动作都仍 blocked，随后运行 expire 的新过期计数都是 0。',
      ],
      evidence: [
        'resolve',
        'audit',
        'deadline-test',
      ],
    },
    {
      heading: '写审计时断了，后续请求还能看到什么',
      body: [
        '第一次处理在 checkpoint 上先写 expired 和 expirationAuditPending，再写审计。这两步之间如果出错，调用方可能只看到错误，实际动作仍阻塞、checkpoint 已经终止。重复 resolve 或 expire 都可以按原 resolvedAt 和固定 aud_expire_<id> 补写审计。清理器只把新状态变化加到 expired 计数。',
        '一条测试令审计完全未写即报错，另一条令已写成功但回执报错。进入新月份后，从另一入口补完，都只留下原月份的一条过期审计和原处理入口标识。这个约束依赖 KV 对相同键的覆盖语义。',
      ],
      evidence: [
        'sweep',
        'audit',
        'audit-test',
      ],
    },
    {
      heading: '创建失败与到期拒绝要给不同结果',
      body: [
        '后续修订在生成 ID 和写 checkpoint 之前确认截止日期可表示。传 1e16 毫秒会得到日期范围错误，表里没有记录，之后也没有可供 resolve 或 expire 的 checkpoint。正常创建并到期仍会留下可见的 expired 记录，以及绑定动作的阻塞状态。',
      ],
      evidence: [
        'date',
        'date-test',
      ],
    },
    {
      "heading": "自动诊断过期处理把审计纳入推进条件",
      "body": [
        "诊断任务发现已过期租约时，在动作锁内将租约写成 expired，再写 expiry audit。审计抛错就尝试把刚读出的租约原样写回并重抛，动作退回 pending 的路径要等审计成功才能进入。哨兵过期也有相同的补偿分支。",
        "回归把审计首次写入变成一次报错，验证第一次处理后的租约和动作与输入一致，第二次才写入过期及待接手状态。哨兵双重失败用例让补偿也失败，保留原始审计异常并记录补偿失败。存储发生第二次故障时，状态需要另行检查。"
      ],
      "evidence": [
        "heal-rollback",
        "heal-lease",
        "heal-regression",
        "heal-sentinel"
      ]
    },
    {
      "heading": "常规租约扫描只重排仍归该租约持有者的动作",
      "body": [
        "另一提交里的定时清理先标记过期租约。动作缺失、已回到 pending 或已换持有者时，清理器可以马上处理下一条。只有动作仍在执行且持有者一致，才查同一动作有没有其他未过期租约来决定能否重排。测试比较了不需要重排时的一次列表扫描，以及另有有效租约时保留 active 的分支。"
      ],
      "evidence": [
        "sweeper",
        "sweeper-regression"
      ]
    },
  ],
  verification: {
    input: "基准用假时钟检查关联 blocked action 的 60 秒审批在刚好到期与刚过期的行为，注入审计写前/写后失败，再尝试用 1e16 毫秒创建。续版另让 heal 审计或补偿失败，并给扫描器安排已换持有者或另有有效租约的动作。",
    assertion: "基准中到期拒绝且动作保持 blocked，二次扫描新增过期数为 0，补审计只在原月出现一条，越界创建无记录。heal 首次审计失败保留原租约与动作，重试才把租约写为 expired。补偿也失败时保留原审计异常。常规扫描保留另有有效租约的 active 动作。",
    result: "静态比对各固定版的假时钟、KV 状态、审计和租约回归。",
    limit: "未运行上游测试。未验证跨进程锁、审计后端条件更新或墙钟回拨。双重存储故障后的持久状态需要重新读取。",
  },
  invariants: [
    'resolve 的截止判断早于成功通过的解锁写入。',
    '审计补写的身份与时间取原过期记录，重复扫不会再增加新过期数。',
  ],
  engineeringChecklist: [
    '用假时钟精确控制到期毫秒，核对 API 返回、checkpoint 状态与 action 状态。',
    '分别让审计写前和写后报错，跨月重试后对比两个月的审计数及时间。',
    "给过期回收注入审计失败和补偿失败，分别核对租约、动作及抛出的异常。",
  ],
  evolutionLog: [
    {
      "date": "2026.12.31",
      "ref": "8b2b421b",
      "url": "https://github.com/rohitg00/agentmemory/commit/8b2b421b395ef208d52631da65d12c360f707ee4",
      "change": "为诊断路径的租约及哨兵过期补偿审计失败，保留原异常。"
    },
    {
      "date": "2026.12.31",
      "ref": "03e50c64",
      "url": "https://github.com/rohitg00/agentmemory/commit/03e50c6491c61261e3bdcb089bf32d4ab21e5e09",
      "change": "常规租约扫描先判断动作是否仍能被该租约重排，再按需扫描有效租约。"
    },
  ],
};

export default teardown;
