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
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '创建一个 60 秒审批，关联动作被阻塞。计时到了但清理器没扫描，审批请求此时到达。只看 pending 字段会错误放行动作。',
  keyFindings: [
    'resolve 在 checkpoint 锁内用当前时间判定到期，恰好在截止点也算过期。',
    'resolve 与定时清理都可推进过期；先保存过期状态，再用固定 ID 补审计。',
    '日期无法表示的输入在创建前拒绝，区别于先成功创建后到期。',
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
  ],
  verification: {
    input: '关联一个 blocked action，设置 60000 毫秒期限，比较精确到期和刚过期；另注入审计写前/写后失败，传入 1e16 毫秒创建。',
    assertion: '过期拒绝且 action 保持 blocked，扫描新增过期为 0；补审计只有原月一条；越界创建没有 checkpoint。',
    result: '仅静态核对固定版本代码和假时钟、KV 回归，未本地执行。',
    limit: '未测跨进程锁实现、审计后端条件更新与墙钟回拨。',
  },
  invariants: [
    'resolve 的截止判断早于成功通过的解锁写入。',
    '审计补写的身份与时间取原过期记录，重复扫不会再增加新过期数。',
  ],
  engineeringChecklist: [
    '用假时钟精确控制到期毫秒，核对 API 返回、checkpoint 状态与 action 状态。',
    '分别让审计写前和写后报错，跨月重试后对比两个月的审计数及时间。',
  ],
};

export default teardown;
