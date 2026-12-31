import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'opencode-fork-staged-revert',
  repo: 'anomalyco/opencode',
  repoUrl: 'https://github.com/anomalyco/opencode',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: 'a8cb8290bc69c47065fbec1cd6353e4a4dd6173b',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: 'OpenCode 从会话分叉时，会复制刚刚撤销的消息吗？',
  subtitle: '将当前可见消息的边界写入分叉事件',
  domain: '会话与持久化',
  mechanisms: ['事件重放', '历史裁剪'],
  scenarios: ['历史重复或丢失'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '父会话已经发送两条消息，第二条暂存撤销，尚未提交。用户点击分叉时，子会话会继承哪段历史？这个问题在事件流和界面各自拥有一份状态时尤其容易出错。',
  keyFindings: [
    '显式边界优先，完整分叉随后看暂存撤销，最后才取父会话最后一条消息。',
    '事件用 before 与 through 表示排除或包含边界，投影按父会话消息顺序读取。',
  ],
  sourceFiles: [
    {
      id: 'fork-boundary',
      path: 'packages/core/src/session.ts',
      symbol: 'const before = input.before',
      lines: [380, 423],
      role: '从父会话可见范围解析分叉边界',
    },
    {
      id: 'fork-projection',
      path: 'packages/core/src/session/projector.ts',
      symbol: 'event.data.boundary.type',
      lines: [145, 177],
      role: '投影按边界类型约束消息序号',
    },
    {
      id: 'fork-staged-test',
      path: 'packages/core/test/session-runner.test.ts',
      symbol: 'forks a full session',
      lines: [2038, 2050],
      role: '暂存撤销后的完整分叉',
    },
    {
      id: 'fork-reproject-test',
      path: 'packages/core/test/session-runner.test.ts',
      symbol: 'reproject',
      lines: [2051, 2087],
      role: '父历史后续变化后的指令重投影',
    },
  ],
  sections: [
    {
      heading: '把可见范围写入分叉事件',
      body: [
        '`fork` 先从当前父会话读取暂存撤销点。传了 `input.before` 时取显式边界，否则优先取撤销点。查询同时限制在父会话 ID 内，显式消息不存在时返回找不到消息。',
        '假设 `First`、`Second` 的消息序号依次为 1、2。暂存撤销 `Second` 后，完整分叉会写入 `before Second`，投影读的是序号小于 2 的消息。如果没有暂存撤销，完整分叉找到的仍是 `Second`，但写入的是 `through Second`，于是范围包含序号 2。只复制消息 ID、丢掉边界类型，这两次分叉就无法区分。',
      ],
      evidence: [
        'fork-boundary',
        'fork-projection',
      ],
    },
    {
      heading: '保留暂存状态与真正删除的区别',
      body: [
        '暂存撤销会收起第二条消息，测试在子会话里过滤出用户消息，断言结果恰好是 `["First"]`。父会话的暂存标记及后续提交依然是独立动作。',
        '显式边界也进入分叉事件。另一个测试显式指定 `before: second.id`，记下子会话的指令快照。父会话继续写入第四条时重放一次，随后对第三条提交撤销，再重放一次。两次得到的指令都等于最初的快照。这个场景检验的是指令重投影，暂存撤销场景检验的是用户消息列表。',
      ],
      evidence: [
        'fork-staged-test',
        'fork-reproject-test',
      ],
    },
  ],
  verification: {
    input: '父会话两条用户消息，将第二条暂存撤销。另造一个带显式 before 边界的分叉。',
    assertion: '前者的子会话只有第一条用户消息，后者重投影仍继承分叉时的指令。',
    result: '静态核对分叉服务、投影和两个上游测试。',
    limit: '未运行上游测试，也未补覆盖显式边界落在暂存点之后的交互。',
  },
  invariants: [
    '撤销点先于或等于分叉切点时，边界的包含关系由事件明确表达。',
  ],
  engineeringChecklist: [
    '让分叉入口与回放投影使用同一边界类型。',
    '用父会话后续写入和重建测试分叉的可重复性。',
  ],
};

export default article;
