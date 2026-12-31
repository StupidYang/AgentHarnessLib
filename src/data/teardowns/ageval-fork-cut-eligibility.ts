import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'ageval-fork-cut-eligibility',
  repo: 'ZJU-REAL/ageval',
  repoUrl: 'https://github.com/ZJU-REAL/ageval',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '025df3b368f8717b8b445b41232c3403b4045e8a',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  domain: '评测与训练',
  mechanisms: ['检查点', '断点恢复', '结果校验'],
  scenarios: ['运行中断后继续', '评测结果失真'],
  difficulty: '进阶',
  readMinutes: 5,
  sourceFiles: [
    {
      id: 'kinds',
      path: 'src/ageval/evidence/fork_cuts.py',
      symbol: 'FORK_CONTINUATION_KINDS',
      lines: [19, 22],
      role: '支持续接的执行器与受检查的操作种类'
    },
    {
      id: 'classify',
      path: 'src/ageval/evidence/fork_cuts.py',
      symbol: '_classify',
      lines: [130, 161],
      role: '按序号组合阶段、文件状态和拒绝原因'
    },
    {
      id: 'ownership',
      path: 'src/ageval/evidence/fork_cuts.py',
      symbol: '_open_inflight',
      lines: [206, 234],
      role: '选择所属记录、已登记会话与尚未闭合的调用'
    },
    {
      id: 'reason',
      path: 'src/ageval/evidence/fork_cuts.py',
      symbol: '_reason',
      lines: [237, 274],
      role: '先判评分和封存，再查阶段、所有者、一致性与执行器'
    },
    {
      id: 'demo',
      path: 'tests/evidence/test_fork_cuts.py',
      symbol: 'test_run_phase_cut_is_forkable_and_environment_cut_is_not',
      lines: [121, 131],
      role: '对照环境阶段与可分叉的工具调用'
    },
    {
      id: 'boundaries',
      path: 'tests/evidence/test_fork_cuts.py',
      symbol: 'test_solver_sealed_before_gold',
      lines: [134, 160],
      role: '多会话、无法续接和两个封存边界的断言'
    },
    {
      id: 'manifest',
      path: 'src/ageval/evidence/fork_cuts.py',
      symbol: '_manifest_state',
      lines: [277, 301],
      role: '按清单检查序号、条目和内容文件是否存在'
    },
    {
      id: 'missing',
      path: 'tests/evidence/test_fork_cuts.py',
      symbol: 'test_missing_blob_is_not_restorable',
      lines: [163, 172],
      role: '移走一个内容文件后，原位置失去分叉资格'
    },
    {
      id: 'restore-files',
      path: 'src/ageval/evidence/checkpoints.py',
      symbol: 'def restore',
      lines: [195, 236],
      role: '恢复清单内文件并移除范围内后加的内容'
    },
    {
      id: 'restore-case',
      path: 'tests/evidence/test_checkpoints.py',
      symbol: 'test_restore_rolls_back_files_and_deletes_extras',
      lines: [105, 120],
      role: '笔记正文、权限、额外文件和空目录的对照'
    }
  ],
  title: 'Ageval 工作区快照完好，为什么仍不能换模型继续做题？',
  subtitle: '从目录能否还原，到检查点是否仍然保有独立评测的条件',
  oneLiner: '两次运行都有第 6 个检查点，清单里的文件也都在。一个可以从这里换模型，另一个却只能查看。影响分叉资格的还有求解时机、会话归属和未完成的动作。',
  keyFindings: [
    '文件可读和决策可继续是两次判断。检查点的文件状态必须可用，活动日志也要给出允许分叉的上下文。',
    '没有结束的操作、无法确定的所属记录或多个会话，都可能让一次分叉无法准确继承状态。',
    '真正还原文件时需要处理快照之后多出来的文件。权限和修改时间只能尽力恢复。'
  ],
  sections: [
    {
      heading: '把第 3 项和第 6 项并排看',
      body: [
        'Ageval 的检查点列表会读取活动日志和快照清单，标出哪些位置可以另开一次尝试。测试里第 3 项仍在准备环境，尽管有记录，理由是 `not_run_phase`。第 6 项位于执行阶段，能定位到一次完成的工具调用，状态为 `available`，也没有拒绝原因。',
        '这里的序号有两种用法。文件清单用它定位保存的内容，日志用它界定当时已经发生的事。在其余条件相同且快照可读时，把同一份清单放错位置，或让两份记录都声称自己产生了这个检查点，都会得到 `inconsistent`。'
      ],
      evidence: ['classify', 'ownership', 'reason', 'demo']
    },
    {
      heading: '改一条活动记录，观察拒绝原因',
      body: [
        '让另一条工具调用只有开始记录，没有完成或中止记录。此时复制文件无法告诉新执行者，那次操作到底有没有产生结果。检查会按操作种类和请求 ID 寻找对应终态，发现未结操作时拒绝分叉。再换成两个已登记的会话，返回的是 `multi_session`。即使只有一个会话，它的执行器也得支持续接。',
        '继续向后移。求解器已经封存时，结果是 `solver_sealed`。进入评测阶段后，系统把标准答案可能暴露当作拒绝条件，先返回 `gold_exposed`。这个标记来自评测阶段出现的位置，没有跟踪某个模型是否真的读过标准答案。',
        '这些判断会按顺序短路。一次只改一个条件，才能知道删掉一条未完成记录后究竟还剩什么限制。'
      ],
      evidence: ['reason', 'kinds', 'ownership', 'boundaries', 'classify']
    },
    {
      heading: '即使可以分叉，也别用覆盖复制模拟恢复',
      body: [
        '保留第 6 项的清单，只删除它引用的一份内容文件，列表会显示 `incomplete`。原本合格的位置因此变成 `state_not_restorable`。清单检查会看内容文件是否存在，这一步没有重新计算每一份文件的摘要。',
        '另一个独立的本地目录测试先写入内容为 kept、权限为 0640 的笔记，捕获快照后把正文改成 changed，再新增 `nested/extra.txt`。恢复后笔记回到 kept，多余文件和空目录都消失。只覆盖旧笔记会把未来产生的文件留给新模型。',
        '恢复实现清理未排除的额外文件，并单独收尾空目录。恢复权限和时间时会容忍操作系统错误。测试里的权限值是这个环境下期望的结果，不能据此承诺任意宿主上都会一模一样。'
      ],
      evidence: ['manifest', 'missing', 'restore-files', 'restore-case']
    }
  ],
  invariants: [
    '可分叉位置必须同时满足文件状态可用和没有拒绝原因。',
    '判断执行资格时只使用截至该序号的历史，不能借后一次调用的完成状态填补先前的空白。'
  ],
  verification: {
    input: '用单会话、运行阶段、已完成调用的第 6 项为基准，分别改变阶段、会话数量、在途调用、封存标记、评测标记、清单状态和序号。另对照恢复前新增文件的用例。',
    assertion: '基准允许，另外七组分别给出阶段、多个会话、未结操作、封存、标准答案、状态缺失或序号不符的拒绝结果。文件测试检查原文和额外路径。',
    result: 'Windows Python 3.12.3 从固定源码提取 _reason 及其会话和在途检查，用合成记录运行 8 组判断，全部符合。列表构建、缺文件和目录还原用例仅静态核对，未执行 pytest。',
    limit: '实验没有切换真实模型或恢复远端沙箱。分叉资格、文件恢复和外部操作对账各自有独立前提。'
  },
  engineeringChecklist: [
    '保留同一份清单，在运行、已封存、已开始评分三个时点分别计算拒绝原因。',
    '增加一条没有对应终态的操作，再对照没有缺口的记录。',
    '恢复后检查旧笔记内容、额外文件和空目录，单独记录当前平台能否恢复权限。'
  ]
};

export default teardown;
