import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'ms-latest-checkpoint-decode-failclosed',
  repo: 'microsoft/agent-framework',
  repoUrl: 'https://github.com/microsoft/agent-framework',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '1ed5a404ceb0e28764cdfa98e0ffdea44b732483',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: '最新 checkpoint 读不开，恢复为什么应停住',
  subtitle: 'Microsoft Agent Framework 先选恢复位置，再解码内容',
  domain: '会话与持久化',
  mechanisms: ['检查点', '结果校验', '断点恢复'],
  scenarios: ['运行中断后继续', '历史重复或丢失'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '历史列表可以略过看不懂的旧快照，工作流恢复却需要明确最新快照是否可用。两种入口承担不同责任。',
  keyFindings: ['`get_latest` 先按归属、顺序元数据和 lineage 找到最新版，然后只解码该快照。', '最新记录坏掉时显式失败，列举历史仍可以返回其他可读快照。'],
  sourceFiles: [
    {
      id: 'latest',
      path: 'python/packages/core/agent_framework/_workflows/_checkpoint.py',
      symbol: 'get_latest',
      lines: [931, 1016],
      role: '限定存储目录、选最新并单独解码',
    },
    {
      id: 'order',
      path: 'python/packages/core/agent_framework/_workflows/_checkpoint.py',
      symbol: '_select_latest_checkpoint',
      lines: [244, 271],
      role: '解析时间和同时间 lineage',
    },
    {
      id: 'broken',
      path: 'python/packages/core/tests/workflow/test_checkpoint.py',
      symbol: 'test_file_checkpoint_storage_get_latest_raises_when_newest_cannot_be_decoded',
      lines: [1852, 1892],
      role: '最新版不可解码与列表对照',
    },
    {
      id: 'old',
      path: 'python/packages/core/tests/workflow/test_checkpoint.py',
      symbol: 'test_file_checkpoint_storage_get_latest_does_not_decode_older_checkpoint',
      lines: [1895, 1929],
      role: '旧版不可读不抢占解码',
    },
    {
      id: 'metadata-failure',
      path: 'python/packages/core/tests/workflow/test_checkpoint.py',
      symbol: 'test_file_checkpoint_storage_get_latest_surfaces_invalid_matching_timestamp',
      lines: [1967, 2020],
      role: '最新项内容字段缺失与同工作流时间戳损坏均返回异常',
    },
  ],
  sections: [
    {
      heading: '先确定最新快照，再确认恢复内容是否合法',
      body: [
        '磁盘里有 older 和 newer 两个同一工作流的 checkpoint。扫描读取根 JSON，匹配 `workflow_name` 并检查必要排序字段。候选先按最新时间入选；同一时间戳中另一个同批候选点名的父节点出局，其余按 ID 决胜。扫描时读到的原编码留到解码，避免重新读文件得到另一版。匹配项时间戳坏掉时单测要求报选择失败，目标仍无法安全定位。',
        '新版本 JSON 的根可读，但含一个未注册的应用类型时，选择仍得出 newer。解码被阻断后，把错误返回给恢复方，避免隐式用 older 造成任务回退、重复工具调用或覆盖进度。',
      ],
      evidence: ['latest', 'order', 'metadata-failure'],
    },
    {
      heading: '检查历史时容许旧损坏，处理恢复时保留明确失败',
      body: [
        '上游夹具把旧版本无检查写入的自定义 payload 放在 newer，`get_latest` 要报 `WorkflowCheckpointException`，`list_checkpoints` 仍能返回 older。交换两个版本后，旧损坏不会进入最新版解码。',
        '文件连根 JSON 都不可读时不能确定属哪个工作流，扫描记录告警后跳过；扫描中已经删除的文件也退出可用集。这样调用方可以分别经营无法归属的损坏记录和已知工作流的恢复异常。',
      ],
      evidence: ['latest', 'broken', 'old'],
    },
  ],
  verification: {
    input: '准备两个同工作流 checkpoint，分别让最新和较旧的内容无法解码，再比较历史列表。',
    assertion: '最新损坏报错；旧损坏不进入最新项解码；可读历史仍可列出。',
    result: '仅静态核对固定提交的源码与测试断言，未本地执行。核读新旧两种损坏位置和列表可用的测试。',
    limit: '静态核对文件存储与回归测试，未运行工作流恢复或模拟真实文件系统竞态。',
  },
  invariants: ['恢复顺序先判定，最新版内容必须经实际解码验收。'],
  engineeringChecklist: ['为同名工作流分别造最新与旧版损坏，比较 list 和 latest。', '记录选中的 checkpoint ID、排序依据和解码错误，再决定如何恢复。'],
};

export default teardown;
