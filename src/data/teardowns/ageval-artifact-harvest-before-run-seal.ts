import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'ageval-artifact-harvest-before-run-seal',
  repo: 'ZJU-REAL/ageval',
  repoUrl: 'https://github.com/ZJU-REAL/ageval',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '025df3b368f8717b8b445b41232c3403b4045e8a',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  domain: '评测与训练',
  mechanisms: ['检查点', '断点恢复', '结果校验'],
  scenarios: ['评测结果失真', '运行中断后继续'],
  difficulty: '专家',
  readMinutes: 5,
  sourceFiles: [
    {
      id: 'finish',
      path: 'src/ageval/attempt/phases/run.py',
      symbol: 'harvest_workspace_artifacts',
      lines: [65, 85],
      role: '在停止写入之后收集文件，再记录封存完成'
    },
    {
      id: 'write',
      path: 'src/ageval/attempt/phases/run.py',
      symbol: '_log_seal_run',
      lines: [135, 149],
      role: '已完成的封存不再重复追加'
    },
    {
      id: 'order',
      path: 'tests/attempt/test_resume_sealed_artifacts.py',
      symbol: 'test_harvest_failure_does_not_complete_seal_run',
      lines: [129, 170],
      role: '收集抛错、收集进行中和成功返回三处的日志断言'
    },
    {
      id: 'resume',
      path: 'src/ageval/attempt/__init__.py',
      symbol: '_artifacts_ready',
      lines: [56, 78],
      role: '运行和评测各自决定是否需要重入'
    },
    {
      id: 'ready',
      path: 'src/ageval/attempt/__init__.py',
      symbol: 'artifacts_present',
      lines: [175, 179],
      role: '把任务声明和暂存目录传给存在性检查'
    },
    {
      id: 'presence',
      path: 'src/ageval/attempt/artifact_harvest.py',
      symbol: 'regrade_harvest_gap',
      lines: [132, 166],
      role: '区分没有交付声明和已有声明却缺产物'
    },
    {
      id: 'snapshot',
      path: 'src/ageval/attempt/artifact_harvest.py',
      symbol: '_snapshot_present',
      lines: [169, 190],
      role: '区分目录与文件，检查非空条件'
    },
    {
      id: 'variants',
      path: 'tests/attempt/test_resume_sealed_artifacts.py',
      symbol: 'test_sealed_run_with_missing_artifact_reenters_run',
      lines: [90, 125],
      role: '封存相同而产物状态不同，下一阶段随之改变'
    },
    {
      id: 'evaluate',
      path: 'src/ageval/attempt/phases/evaluate.py',
      symbol: 'ctx.bind_evaluation',
      lines: [44, 70],
      role: '选择评分插件并约束后置处理器返回的状态'
    },
    {
      id: 'upload',
      path: 'src/ageval/attempt/phases/evaluate.py',
      symbol: '_materialize_on_host',
      lines: [354, 376],
      role: '评分主机的产物与标准答案上传'
    },
    {
      id: 'bind',
      path: 'src/ageval/attempt/ctx.py',
      symbol: 'bind_evaluation',
      lines: [119, 129],
      role: '检查阶段并拒绝重复绑定'
    },
    {
      id: 'raw',
      path: 'tests/attempt/test_eval_seal_phases.py',
      symbol: 'test_runtime_return_is_not_a_bound_pass',
      lines: [98, 133],
      role: '比较直接调用和经过评分阶段后的实际字段'
    },
    {
      id: 'flip',
      path: 'tests/attempt/test_eval_seal_phases.py',
      symbol: 'flip_status',
      lines: [137, 157],
      role: '后处理改判时抛错并保留原结论'
    },
    {
      id: 'restore',
      path: 'src/ageval/attempt/__init__.py',
      symbol: '_restore_verdict',
      lines: [182, 194],
      role: '恢复已保留的原始结果，缺失或不可读时返回假'
    }
  ],
  title: 'Ageval 已记下运行结束，为什么恢复后还要再执行？',
  subtitle: '用一份 answer.json 区分停止写入、封存产物和绑定评分',
  oneLiner: '评测器等待一份答案。运行日志显示已经封存，暂存目录却没有 answer.json。只认日志会拿着空目录去评分，只认文件又可能把半成品当答案。',
  keyFindings: [
    '完成求解阶段的封存记录，和恢复时仍能找到声明的产物，是两项独立检查。',
    '文件非空只能证明通过了这一层存在性检查。内容是否正确交给评分器判断。',
    '插件直接返回 PASS 并不会自动写入评测结果。正常评分路径由 evaluate 阶段选择插件并绑定结论。'
  ],
  sections: [
    {
      heading: '先让答题程序停笔，再收卷',
      body: [
        '任务声明需要交付 `answer.json`。求解过程结束时，运行阶段在清理分支里封住服务入口，记录写入者已经停止。随后才把工作区产物收集到评测尝试的证据目录。两步之间如果发生故障，可能出现程序已停、答案还没收齐的状态。',
        '上游测试让答题程序成功返回，再让收集函数抛错。此时写入已停止的标志为真，活动日志里却没有完成的 `seal_run`。另一次在收集函数内部查看日志，得到的仍是假，等整个运行阶段返回以后才变成真。'
      ],
      evidence: ['finish', 'write', 'order']
    },
    {
      heading: '恢复时补查一次文件，改变下一步',
      body: [
        '重新打开一次尝试时，主流程先检查有没有完成的封存记录，再检查声明的产物是否仍在。即使已经封存，答案文件丢失也会重新进入运行阶段。上游用替身记录调用顺序，第一步是运行，之后才评分。把非空答案放回原处，第一步变成评分。如果根本没声明可发布产物，已封存的运行也能跳过。',
        '检查实际落到文件或目录。普通文件必须存在且长度大于零，目录至少有一个条目。独立探针还放入了一段无法解析的 JSON，存在性检查仍返回真。它没有尝试解出答案，更没有判分。这里的“重新进入运行阶段”也不表示每个外部工具都会重新执行。'
      ],
      evidence: ['resume', 'ready', 'presence', 'snapshot', 'variants']
    },
    {
      heading: '亲手调用评分插件，为什么结果栏还是空的？',
      body: [
        '在另一组测试里，直接调用假评分器拿到 `PASS`，上下文中的 `evaluation_result` 仍然为空。走完整的评分阶段时，程序先确认求解端的写入已停止。使用默认评分环境时，框架先准备评分主机，上传收集到的材料和可用的标准答案目录，再调用选中的评分插件。若配置了命名环境，则在评分插件首次请求该环境时启动。',
        '插件返回的状态必须为 `PASS` 或 `FAIL`。绑定方法检查当前阶段、已有结果和返回结构。测试中的评分器交付了分数 1，框架记录插件归属和标准答案的上传。后置处理器若返回一份改成 `FAIL` 的副本，流程抛错，已绑定的原结论仍为 `PASS`。这条检查针对返回的状态变化，不能推断整个对象都被冻结。',
        '已有评分记录的恢复路径另有判断。若评分阶段已完成且能读到保留的原始结果字典，主流程可以直接恢复它。丢了这个文件，单凭以前的阶段记录无法恢复分数。'
      ],
      evidence: ['evaluate', 'upload', 'bind', 'raw', 'flip', 'resume', 'restore']
    }
  ],
  verification: {
    input: '对照未声明产物、声明后缺失、空文件、非空但无效的 JSON。另看产物收集抛错、直接调用假评分器、通过评分阶段调用和后处理改判。',
    assertion: '存在性检查依次得到真、假、假、真。收集失败不写封存完成。正常绑定后尝试从 PASS 改到 FAIL 会报错，原结果仍为 PASS。',
    result: 'Windows Python 3.12.3 从固定提交提取产物存在性函数及其辅助函数，给出已展开的普通字典作为配置，在临时目录验证了四组输入。阶段次序和评分绑定只静态核对源码及测试，未运行 pytest。',
    limit: '没有执行求解模型、远端工作区复制或真实评分插件。非空文件不是合格答案的证明，已绑定结果也不保证后续记录阶段一定成功。'
  },
  invariants: [
    '求解端停止写入后，还要等产物收集完成才能记录封存成功。',
    '是否继续求解、是否需要重新评分由两组不同的证据决定。'
  ],
  engineeringChecklist: [
    '在产物复制之前和之后各中断一次，核对写入停止标记与封存日志是否分开。',
    '手工保留封存记录并移走必需产物，只看下一阶段先调用谁。',
    '给评分后处理器返回一份改过状态的结果，同时检查异常和已绑定的值。'
  ]
};

export default teardown;
