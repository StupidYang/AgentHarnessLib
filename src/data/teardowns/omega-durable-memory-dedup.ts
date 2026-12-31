import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'omega-durable-memory-dedup',
  repo: 'future-agi/omega',
  repoUrl: 'https://github.com/future-agi/omega',
  language: 'TypeScript',
  subsystem: 'memory',
  commitSha: '5b82a030ed72fd9f5fc92b6a71b95264686d288e',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: 'Omega 的重复记忆，什么时候可以删掉旧副本？',
  subtitle: '写入确认、相同内容胜选与返回 ID 的三层契约',
  domain: '记忆系统',
  mechanisms: ['幂等与去重', '锁与租约', '结果校验'],
  scenarios: ['历史重复或丢失', '记忆过期或串用'],
  difficulty: '专家',
  readMinutes: 4,
  oneLiner: '第二次发出和昨天完全相同的记忆写入，存储调用返回了新 ID，但无法确认重读。此时删昨天那条，可能把唯一确认过的副本也删掉。',
  keyFindings: [
    '同 scope 的写锁内先尝试 put，确认 isDurable 后才能进入重复清理。',
    '筛选自动标记和相同存储形状，按创建时间再按 ID 选出一个活跃记录。',
    '写回执保留本次 ID，即使本次记录因时钟回退在清理中被淘汰。',
  ],
  sourceFiles: [
    {
      id: 'commit',
      path: 'packages/agent-harness/src/agents/memory.ts',
      symbol: 'rememberNote',
      lines: [266, 312],
      role: '写锁内执行准入、写入、持久确认和重复清理。',
    },
    {
      id: 'election',
      path: 'packages/agent-harness/src/agents/memory-remember-dedupe.ts',
      symbol: 'retireAutomaticNotes',
      lines: [3, 48],
      role: '选举范围、稳定排序、删除失败退出语义。',
    },
    {
      id: 'repeat',
      path: 'packages/agent-harness/src/agents/memory-remember-dedupe.test.ts',
      symbol: 'ten identical default remembers',
      lines: [63, 96],
      role: '十次回执和最终活动结果，对照尾空格与其它 scope。',
    },
    {
      id: 'unknown',
      path: 'packages/agent-harness/src/agents/memory-remember-dedupe.test.ts',
      symbol: 'an unconfirmed put stays unknown',
      lines: [129, 148],
      role: '写入结果未知时原有副本不动，后续写入被拒。',
    },
    {
      id: 'clock',
      path: 'packages/agent-harness/src/agents/memory-remember-dedupe.test.ts',
      symbol: 'a later publication during clock rollback',
      lines: [181, 201],
      role: '固定同时间降序 ID 与时钟回拨对照。',
    },
  ],
  sections: [
    {
      heading: '先问新副本是否写成',
      body: [
        '用同一项目笔记先完成一次写入，第二次 put 返回后将 isDurable 模拟成 false。已有文件仍可能出现两条记录，调用者却没有依据认定第二条已安全提交。代码把清理放在确认之后，因此这次不会调用 delete，并把本次运行标为写结果未知。后续尝试在同 scope 的写锁内先检查这一状态，直接拒绝入库。',
      ],
      evidence: [
        'commit',
        'unknown',
      ],
    },
    {
      heading: '回执里是自己的 ID，活跃列表由另一条规则决定',
      body: [
        '确认成功时，自动写才筛选候选。参与的记录除了相同已存内容，还要满足自动标记、scope/身份、kind、importance、tags 与元数据字段约束。尾随空格导致不同已存内容，另一 scope 或显式写入也不会被这一组去重合并。保留项按 createdAt 再按 ID 取最大，因此同一毫秒顺序稳定，晚提交遇到时间回拨时也可能自己被清理。',
        '十次重复写的回归检查每次都返回自己的 ID，同时活跃列表只留一个。回拨时第二次回执有新 ID，留下的却是第一条。API 若需要向用户展示当前有效条目，应再查列表，不能仅使用最后一次写回执作索引。',
      ],
      evidence: [
        'election',
        'repeat',
        'clock',
      ],
    },
    {
      heading: '清理失败与初始入库失败',
      body: [
        '删除候选是后置清理，单条删除失败后仍处理后续候选；读取列表失败同样不会把已经确认的写入误报成 unknown。代码在自己的 scope 锁内比较候选再请求删除，通用存储删除接口无法把 ‘仍然长得一样’ 和删除合并成一次原子判断。绕过该锁的管理改写需要另行协调。',
      ],
      evidence: [
        'commit',
        'election',
        'unknown',
      ],
    },
  ],
  verification: {
    input: '同 scope 重复十次，对照尾空格、异 scope、假 isDurable=false、同时间降序 ID 以及时钟回拨。',
    assertion: '每次确认有独立 ID；活跃选举按时间和 ID；确认失败前不调用 delete，接下来拒写。',
    result: '仅静态核对固定版实现和文件存储测试，未本地执行。',
    limit: '未验证外部管理进程并发改标签、真实磁盘故障，或清理完整操作日志。',
  },
  invariants: [
    '先达成写入确认，才处理候选淘汰。',
    '返回本次写入身份与当前活跃集合是两个观测。',
  ],
  engineeringChecklist: [
    '对第二次 put 注入 isDurable=false，检查 spy、旧记录以及紧接而来的重试错误。',
    '把第二次写入时钟拨回去，对照回执 ID 与 active 列表 ID。',
  ],
};

export default teardown;
