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
  domain: '任务调度',
  mechanisms: ['身份绑定', '权限继承', '事务与回滚'],
  scenarios: ['限制操作权限', '消息投递失败'],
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
    { id: 'legacy-permission-adoption', commitSha: '6f74bfc7f0bf6780bc17c687bc2cebf91fcefda5', path: 'packages/core/src/project.ts', symbol: 'UPDATE OR IGNORE', lines: [315, 353], role: '先保目标冲突项再清理旧权限并移动产物' },
    { id: 'legacy-permission-revoke', commitSha: '6f74bfc7f0bf6780bc17c687bc2cebf91fcefda5', path: 'packages/core/test/project.test.ts', symbol: 'const afterRevoke', lines: [935, 1036], role: '撤销后重新 resolve 不恢复被覆盖的旧权限' },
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
    {
      heading: '旧项目 ID 归并时，权限撤销也要留得住',
      body: [
        '会话移动改变归属。旧项目 ID 归并还要处理两个项目名下的持久权限和产物。`persist` 发现旧项目行后，先 `UPDATE OR IGNORE` 转移旧权限，让目标项目已经存在的冲突记录优先，再删除旧 ID 剩余的权限。',
        '第二步决定了下次解析项目时会不会回填已撤销的规则。若只跳过冲突，用户以后删掉目标权限，下一次归并就会看到空位，旧规则随即补回。Artifacts 改归目标 ID，同时保留自己的更新时间。',
        '回归从归档的旧 mixed-case 项目开始。它核对迁入与目标已有规则的 ID 和时间，旧侧清空，产物指向目标并保留时间。随后撤销目标冲突规则，再解析同一路径，只有原本迁入的另一条规则仍在。',
      ],
      evidence: ['legacy-permission-adoption', 'legacy-permission-revoke'],
    },
  ],
  verification: {
    input: "同目录的 A、B 各留代码任务，A 另有自发和外部来源的 prompt。移动 A 后，另试旧项目归并，目标已有冲突权限与旧产物，撤销目标权限后再次解析。",
    assertion: "会话移动仅更改 A 的代码和自发 prompt 的项目 ID，A 的外部 prompt 和 B 的代码仍属原项目。归并保留目标冲突规则、清空旧侧且撤销后不复活，产物改归并保留更新时间。",
    result: "静态核对会话移动投影、项目解析写入及各自数据库断言，未执行上游测试。",
    limit: "会话移动和项目归并有独立入口和夹具。未运行调度器，也未验证移动与定时触发并发时的投递次数。",
  },
  invariants: [
    '同一 session_id 可能同时出现在应迁移和应保留的自动化行中。',
    '只有携带目标项目 ID 的移动事件执行这个投影分支的自动化批量更新。',
  ],
  evolutionLog: [
    {
      date: '2026.12.31',
      ref: '归档旧项目认领',
      url: 'https://github.com/anomalyco/opencode/commit/6f74bfc7f0bf6780bc17c687bc2cebf91fcefda5',
      change: '迁移持久权限和产物，清除旧侧冲突权限，覆盖撤销后的重复解析。',
    },
  ],
  engineeringChecklist: [
    '准备同一来源会话发往自身与另一个会话的两个 prompt，分别查其 project_id。',
    '验证投影不会因为目录相同而移动另一个 session_id 的记录。',
    '把任务是否实际触发的验收与数据库归属断言独立执行。',
    '在迁移验收里加入撤销目标授权后再次执行迁移入口。',
  ],
};

export default article;
