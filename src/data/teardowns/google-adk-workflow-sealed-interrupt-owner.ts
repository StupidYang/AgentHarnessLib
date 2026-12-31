import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'google-adk-workflow-sealed-interrupt-owner',
  repo: 'google/adk-python',
  repoUrl: 'https://github.com/google/adk-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '16cba76fc36b4ebdde971e68477272707ee8a4ca',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: '并行 Agent 的失败封口，应该关闭哪一个等待槽',
  subtitle: 'Google ADK 回放按中断所有者处理局部失败',
  domain: '执行循环',
  mechanisms: ['事件重放', '身份绑定', '状态机'],
  scenarios: ['子任务协作异常', '运行中断后继续'],
  difficulty: '专家',
  readMinutes: 4,
  oneLiner: '同级并行节点可能重复使用相似工具请求标识，回放需要同时知道中断归属和错误封住的路径，再还原等待顺序。',
  keyFindings: ['回放索引保留中断所有权，响应只进入归属节点的重建输入。', '封口事件让等待集合和动态子节点顺序调整，但仍有其他等待或已完成结果时保留应有槽位。'],
  sourceFiles: [
    {
      id: 'index',
      path: 'src/google/adk/workflow/utils/_replay_manager.py',
      symbol: '_index_events',
      lines: [145, 188],
      role: '索引一批用户回复和封口错误',
    },
    {
      id: 'seq',
      path: 'src/google/adk/workflow/utils/_replay_manager.py',
      symbol: '_scan_sequence',
      lines: [258, 315],
      role: '当前调用内更新等待和顺序',
    },
    {
      id: 'barrier',
      path: 'src/google/adk/workflow/utils/_replay_manager.py',
      symbol: 'prepare_parent_sequence_barrier',
      lines: [379, 395],
      role: '封口祖先沿传递索引恢复',
    },
    {
      id: 'peer',
      path: 'tests/unittests/workflow/utils/test_replay_manager.py',
      symbol: 'test_sibling_seal_keeps_other_item_in_sequence',
      lines: [1797, 1841],
      role: '兄弟槽与已回复节点回归',
    },
    {
      id: 'abort',
      path: 'tests/unittests/workflow/utils/test_replay_manager.py',
      symbol: 'test_abort_seal_rehydrates_static_and_dynamic_children',
      lines: [1374, 1436],
      role: '无路径封口的归属对照',
    },
    {
      id: 'incremental-reply',
      path: 'tests/unittests/workflow/utils/test_replay_manager.py',
      symbol: 'test_interrupt_ownership_survives_an_incremental_update',
      lines: [705, 726],
      role: '后续批收到的根路径回复按原等待方的父路径归档',
    },
  ],
  sections: [
    {
      heading: '前一批的工具等待，本批回复还要找到原 owner',
      body: [
        '回放可能分批收到事件。一批记录等待工具响应的节点，下一批才收到用户回复。`ReplayManager` 把中断归属跨批保留，再按 `parent_node_path(reply.owner)` 填恢复索引。无路径的 abort 也可沿待封口的中断归属进入实际等待节点，夹具同时检查无关 peer 没读到这条错误。',
      ],
      evidence: ['index', 'abort', 'incremental-reply'],
    },
    {
      heading: '错误收到之后，动态顺序要删掉哪一项',
      body: [
        '并行 worker 中 item_0 和 item_1 都有等待记录，item_0 被路径限定的错误封口。扫描只用当前 invocation，按错误的 `owner` 消掉对应的挂起 ID。只有 owner 已无等待且没有完成凭据时才丢掉该顺序项。测试中 item_1 仍在顺序中，`zip` 已带原回复 `94103`；item_0 的挂起和回复均清空。',
        '封口进入祖先路径时，受影响父级改从传递索引扫描，并以动态直接子节点的准入规则建 barrier。夹具还验证已经回答的中断被后续后代封口碰到时，既有顺序仍保留。这让外层重放可以等待真正活着的子节点。',
      ],
      evidence: ['seq', 'barrier', 'peer'],
    },
  ],
  verification: {
    input: '两个动态兄弟均有待回应工具调用，只对第一个子树发送失败封口；对已答复的调用再送后代封口。',
    assertion: '失败只更新归属槽位，兄弟等待和 schema 保留；已答复的顺序项仍可重放。',
    result: '仅静态核对固定提交的源码与测试断言，未本地执行。核对路径封口的归属、动态槽位及已完成回放测试。',
    limit: '静态核对 ReplayManager 测试，未运行多进程恢复、重新提交时的存储或模型。',
  },
  invariants: ['中断所有权在事件索引批次之间保留。', '序列障碍根据归属、挂起集和已完成结果恢复。'],
  engineeringChecklist: ['把调用、局部失败和用户回复拆成不同批次，比较完整索引与增量索引。', '造同级节点、无路径 abort 和后代 seal，记录各自获得的事件 ID 与动态顺序。'],
};

export default teardown;
