import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'inspect-s3-checkpoint-prune-after-upload',
  repo: 'UKGovernmentBEIS/inspect_ai',
  repoUrl: 'https://github.com/UKGovernmentBEIS/inspect_ai',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '4d2ede423f21d4e1cd7a590390046c3798d18d1b',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  domain: '会话与持久化',
  mechanisms: ['检查点', '补偿清理', '重试与退避'],
  scenarios: ['运行中断后继续', '历史重复或丢失'],
  difficulty: '专家',
  readMinutes: 5,
  sourceFiles: [
    {
      id: 'publish',
      path: 'src/inspect_ai/util/_checkpoint/checkpointer_impl.py',
      symbol: 'host_egress',
      lines: [621, 642],
      role: '远端传输完成后才发检查点事件'
    },
    {
      id: 'order',
      path: 'src/inspect_ai/util/_checkpoint/_host_egress.py',
      symbol: '_safe_order',
      lines: [248, 288],
      role: '数据、索引、快照和检查点按层次提交'
    },
    {
      id: 'egress',
      path: 'src/inspect_ai/util/_checkpoint/_host_egress.py',
      symbol: '_host_egress',
      lines: [88, 113],
      role: '全部文件写完后登记本机清单，再决定是否清理'
    },
    {
      id: 'candidate',
      path: 'src/inspect_ai/util/_checkpoint/_host_egress.py',
      symbol: '_prune_uploaded_packs',
      lines: [116, 143],
      role: '按仓库识别索引，选择本次确实上传的候选'
    },
    {
      id: 'packs',
      path: 'src/inspect_ai/util/_checkpoint/_host_egress.py',
      symbol: '_data_packs',
      lines: [146, 170],
      role: '只选择索引中有条目且全部为纯数据的包'
    },
    {
      id: 'lock',
      path: 'src/inspect_ai/util/_checkpoint/checkpointer_impl.py',
      symbol: '_checkpoint_lock',
      lines: [304, 313],
      role: '根据暂存配置选择锁'
    },
    {
      id: 'fire',
      path: 'src/inspect_ai/util/_checkpoint/checkpointer_impl.py',
      symbol: '_fire_once',
      lines: [486, 499],
      role: '在锁内完成一次检查点流程'
    },
    {
      id: 'retry',
      path: 'tests/checkpoint/test_host_egress_s3.py',
      symbol: 'test_prune_after_upload_retry',
      lines: [193, 226],
      role: '索引上传失败时保留原包，重试后逐一比较远端字节'
    },
    {
      id: 'restore',
      path: 'tests/checkpoint/test_host_egress_s3.py',
      symbol: 'restore_repo',
      lines: [227, 248],
      role: '第二次备份的增量列表与完整还原结果'
    },
    {
      id: 'selective',
      path: 'tests/checkpoint/test_host_egress_s3.py',
      symbol: 'test_prune_only_confirmed_data',
      lines: [251, 284],
      role: '两个仓库同名包的清理对照'
    },
    {
      id: 'turns',
      path: 'tests/checkpoint/test_host_egress_s3.py',
      symbol: 'test_resume_pruned_checkpoints',
      lines: [147, 190],
      role: '从检查点恢复时的轮次和两阶段回收数量'
    }
  ],
  title: 'Inspect AI 远端检查点上传到一半，本机的备份包能删了吗？',
  subtitle: '从一次索引写失败，追到重试、增量备份和下一次样本恢复',
  oneLiner: '一场长评测不断生成检查点。大块数据已经写到对象存储，只剩索引上传失败。此时立刻删掉本机数据包，下一次重试将拿什么补齐这一批文件？',
  keyFindings: [
    '启用暂存目录时，同一个检查点管理器会把每次保存串行化，避免清理到下一次还在排队的文件。',
    '传输循环全部完成后才更新本地已发送清单。远端目标还要识别出纯数据包，才尝试回收本机空间。',
    '验证回收是否安全，要继续跑到下一次增量备份和恢复，单看空出的磁盘容量不够。'
  ],
  sections: [
    {
      heading: '故意让第二步出错',
      body: [
        'Inspect AI 把主机或沙箱的文件备份分成数据包、索引和快照等文件。一次远端保存先准备本机检查点，再按顺序发送尚未登记的文件。数据先于索引，索引先于快照，检查点文件最后发送；如果一批有多份检查点，先发最新的。远端收到检查点文件即有恢复入口，运行记录还要等传输函数返回才发出检查点事件。',
        '让发送索引的步骤抛出异常。前面的数据可能已经到达远端，但程序还没写本机已发送清单，也没进入清理。所有文件发送成功后，才把本批路径并入清单，然后尝试清理已上传的纯数据包。上游测试先记住每个本机包的原始字节，再制造索引上传失败。失败后要求所有这些字节仍在。恢复上传以后，再从模拟对象存储逐份读取对照。',
        '这里容许上次已经成功的文件再传一次。不要从一张“已发送”清单推断远端从未收到过尚未登记的文件。'
      ],
      evidence: ['publish', 'order', 'egress', 'retry']
    },
    {
      heading: '传完以后，哪些包才有资格离开本机？',
      body: [
        '把同一批数据包命名为 a 到 e。索引说 a 只含数据，b 既有目录树也有数据，c 没有条目，d 的类型无法识别，e 压根没列在索引里。程序先按各自的备份仓库读取本次上传的索引，只选非空且所有条目都是数据的包，再和本次确已上传的路径取交集。',
        '结果只有 a 被清理。测试还让另一个沙箱仓库的索引读取报错，那里同名的 a 仍然保留。读取仓库的索引失败时，清理会对这个仓库停手，不影响另一个成功分类的仓库。',
        '并发时还有一道前提。这里的锁只在使用暂存目录时创建，包住同一个检查点管理器的一次保存。它不能替多个独立进程提供共享目录的互斥保证。'
      ],
      evidence: ['candidate', 'packs', 'selective', 'lock', 'fire']
    },
    {
      heading: '重试成功以后，再造一个只改动一份文件的检查点',
      body: [
        '第一次备份中的文件叫 unchanged。上传重试成功后，测试新增 added，再做一次备份。差异列表里只有 added。把远端材料重新下载并还原，两份文件的正文都在。这个结果同时检验了“后续还能算增量”和“最早的内容还能找回来”。',
        '另一条评测用例跟踪一个名为 `turn` 的整数变量，连续保存两次检查点后抛错。重试从保存的 `turn=2` 恢复，测试记录的两次求解器入口值是 `[0, 2]`。这一数值来自求解器变量，未观察实际模型回合。两个执行阶段中，本机已回收的包数各自都继续增长。测试用的是模拟存储和假模型，不提供真实对象存储的持久性保证。'
      ],
      evidence: ['retry', 'restore', 'turns']
    }
  ],
  invariants: [
    '只有本批已经上传且能从索引确认类型的纯数据包进入清理候选。',
    '记录正在上传的文件、确认远端保存、回收本地副本是不同步骤。'
  ],
  verification: {
    input: '第一次上传故意在 index 处失败，再恢复并增加一个文件。另用一组纯数据、混合、空、未知和无索引条目的包，并让另一个仓库读取索引失败。',
    assertion: '首次失败保留本机全部包。成功后只清理满足条件的已上传包。增量列表只有 added，恢复后新旧内容都在，评测重试从轮次 2 继续。',
    result: '静态核对固定版本的暂存锁、发送次序、清单更新和清理实现，逐条查看模拟对象存储、实际字节比较和重试轮次的测试断言。未在本地运行上游测试。',
    limit: '没有启动备份程序或连接真实 S3。测试不说明跨进程共享暂存目录的安全性、远端保留时间或节省空间的平均比例。'
  },
  engineeringChecklist: [
    '在数据写完、索引尚未提交时中断，按字节核对所有本机待重试文件。',
    '让两个仓库存在同名数据包，只破坏一个索引，检查清理范围。',
    '回收后再做一次增量备份并从远端完整恢复，核对旧文件、新文件和恢复轮次。'
  ]
};

export default teardown;
