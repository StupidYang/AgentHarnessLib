import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'opencode-session-move-automation',
  repo: 'anomalyco/opencode',
  repoUrl: 'https://github.com/anomalyco/opencode',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: '3df3d3eeea8bd253dc0e0d7a69d86b2604573ac4',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '移动会话时，哪些定时任务跟着执行目标一起搬？',
  subtitle: '分开识别自动化的来源会话与真正运行的会话',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '会话 A 从项目 P 移到 Q。A 建了三个任务：运行一段代码、给 A 自己发提示、给仍在 P 的会话 B 发提示。三条记录都关联 A，实际需要切换项目的只有前两条。',
  keyFindings: [
    '会话移动投影先推进会话位置。只有事件带新项目 ID，才按来源会话筛自动化记录。',
    '用 action 指向筛第二遍。明确向其他会话投递的 prompt 留在原项目。',
    '移动分支只更新选中行的 project_id，并保留自动化 time_updated。它没有重写 action 的指向。',
  ],
  sourceFiles: [
    {
      id: 'move-projector',
      path: 'packages/core/src/session/projector.ts',
      symbol: 'SessionEvent.Moved',
      lines: [1043, 1077],
      role: '按会话筛选择集，再按动作的实际会话目标更新项目',
    },
    {
      id: 'move-test',
      path: 'packages/core/test/session-move.test.ts',
      symbol: 'aut_target',
      lines: [695, 748],
      role: '给迁移会话填入代码、自发和外发 prompt，旁置另一会话代码作为对照',
    },
    {
      id: 'prompt-admission',
      path: 'packages/core/src/automation.ts',
      symbol: 'promptTarget',
      lines: [556, 572],
      role: '运行时检查显式目标的项目，派生会话路径检查原会话项目',
    },
    {
      id: 'code-admission',
      path: 'packages/core/src/automation.ts',
      symbol: 'pauseWith',
      lines: [792, 816],
      role: '代码任务发现授权会话换项目但任务仍指旧项目时主动暂停',
    },
    {
      id: 'adoption-path',
      path: 'packages/core/src/session/projector.ts',
      symbol: 'AutomationTable.directory',
      lines: [962, 988],
      role: '目录级认领使用项目候选和实际路径包含关系',
    },
  ],
  sections: [
    {
      heading: '来源能缩小候选，执行目标才能决定归属',
      body: [
        '收到 SessionEvent.Moved 后，projector 先更新会话的目录、相对路径和 workspace。缺少新项目 ID 时，到这里结束。否则查询 `session_id=A` 的自动化。B 创建的代码任务从一开始就不在候选中。',
        '候选里，非 prompt 动作、未显式指定目标会话的 prompt、以及发往 A 自己的 prompt 都跟随 A。若 prompt 显式投递 B，保留原来的项目。投影只更新选中行的项目归属，并保留任务原有的修改时间和 action。',
        '这样改会影响后续运行。代码任务执行前比对授权会话和自动化记录的项目，项目不匹配即暂停。提示的运行校验则看显式目标会话；要为提示新建子会话时才看创建它的会话。因此 A 发给 B 的任务如果盲目跟随 A 改为 Q，会使 B 的请求在运行时项目不匹配。',
      ],
      evidence: [
        'move-projector',
        'prompt-admission',
        'code-admission',
      ],
    },
    {
      heading: '让同一个创建者同时拥有两种相反结果',
      body: [
        '上游用例在一个目录创建 A、B，会话 A 对应三行，B 对应一行。用持久化事件将 A 投影到 destination。以自动化 ID 查项目，A 的代码与自发 prompt 跟随 A，B 的代码以及 A 发给 B 的 prompt 保留 previous。测试没有实际触发定时任务，也没有改变 B 的项目。',
        '同文件还存在项目认领事件的另一条分支，它以候选旧项目与目录包含关系筛自动化。单会话迁移和目录范围项目认领使用不同关联证据，操作入口不同就应相应改变验收夹具。',
      ],
      evidence: [
        'move-test',
        'adoption-path',
      ],
    },
  ],
  verification: {
    input: 'A、B 同目录，放入 A 的代码与两种 prompt 及 B 的代码任务，发布 A 的 SessionEvent.Moved。',
    assertion: '仅 A 代码和 A 自发 prompt 的 project_id 变为 destination，其他两行仍属于 previous。',
    result: '仅静态核对投影、自动化运行时的项目检查及测试的数据库断言，未执行测试。',
    limit: '只验证持久化项目归属，没有运行调度器或验证移动与定时触发并发时的投递次数。',
  },
  invariants: [
    '同一 session_id 可能同时出现在应迁移和应保留的自动化行中。',
    '只有携带目标项目 ID 的移动事件执行这个投影分支的自动化批量更新。',
  ],
  engineeringChecklist: [
    '准备同一来源会话发往自身与另一个会话的两个 prompt，分别查其 project_id。',
    '验证投影不会因为目录相同而移动另一个 session_id 的记录。',
    '把任务是否实际触发的验收与数据库归属断言独立执行。',
  ],
};

export default article;
