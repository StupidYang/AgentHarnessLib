import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'inspect-hf-template-field-restriction',
  repo: 'UKGovernmentBEIS/inspect_ai',
  repoUrl: 'https://github.com/UKGovernmentBEIS/inspect_ai',
  language: 'Python',
  subsystem: 'sandbox',
  commitSha: '597602302af21b76370440681fcc37feaaf705ec',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  domain: '评测与训练',
  mechanisms: ['参数校验', '结果校验'],
  scenarios: ['评测结果失真'],
  difficulty: '进阶',
  readMinutes: 5,
  sourceFiles: [
    {
      id: 'syntax',
      path: 'src/inspect_ai/_eval/task/hf.py',
      symbol: '_check_fields',
      lines: [97, 127],
      role: '按格式化语法解析，限制字段名与嵌套层数'
    },
    {
      id: 'schema',
      path: 'src/inspect_ai/_eval/task/hf.py',
      symbol: 'HFTemplate',
      lines: [130, 163],
      role: '普通字段验证器如何进入求解器和评分器的参数类型'
    },
    {
      id: 'validate',
      path: 'src/inspect_ai/_eval/task/hf.py',
      symbol: 'validate_python',
      lines: [296, 319],
      role: '依据参数表验证值并保留错误上下文'
    },
    {
      id: 'factory',
      path: 'src/inspect_ai/_eval/task/hf.py',
      symbol: '_hf_spec_args',
      lines: [387, 441],
      role: '核对内置工厂，验证参数后再创建实例并标识评分器来源'
    },
    {
      id: 'order',
      path: 'src/inspect_ai/_eval/task/hf.py',
      symbol: '_hf_task_dataset',
      lines: [545, 556],
      role: '加载数据前先创建求解器和评分器'
    },
    {
      id: 'rebuild',
      path: 'src/inspect_ai/_eval/task/hf.py',
      symbol: '_hf_create',
      lines: [454, 471],
      role: '校验记录中的模型角色后重走创建入口'
    },
    {
      id: 'grammar',
      path: 'tests/_eval/task/test_hf.py',
      symbol: 'test_hf_task_refuses_fields_nested_more_than_one_level',
      lines: [1588, 1614],
      role: '允许嵌套一层字段，拒绝再嵌一层'
    },
    {
      id: 'first-load',
      path: 'tests/_eval/task/test_hf.py',
      symbol: 'test_hf_task_refuses_template_fields_with_steps',
      lines: [1430, 1447],
      role: '首次加载时，求解器和评分器的模板参数都走字段规则'
    },
    {
      id: 'log-route',
      path: 'src/inspect_ai/_eval/score.py',
      symbol: 'hf_scorer_from_log',
      lines: [1238, 1244],
      role: '日志中明确标记为 HF 来源的评分器走同源重建函数'
    },
    {
      id: 'retry',
      path: 'tests/_eval/task/test_hf.py',
      symbol: 'test_hf_task_retry_refuses_template_fields_with_steps',
      lines: [1617, 1654],
      role: '用会抛错的数据集替身锁定重试的拒绝时机'
    },
    {
      id: 'rescore',
      path: 'tests/_eval/task/test_hf.py',
      symbol: 'resolve_scorers',
      lines: [1657, 1686],
      role: '修改已保存的模板，验证两个重建入口都拒绝'
    }
  ],
  title: 'Inspect AI 重跑评测时，为什么要重新检查模板？',
  subtitle: '同一条字段规则如何覆盖首次加载、失败重试和历史日志复评分',
  oneLiner: '昨天任务里的模板只填入整段问题。今天有人把它改成只取第一个字符。再拿昨天的日志重跑，应该相信上次的检查，还是检查现在准备执行的那份配置？',
  keyFindings: [
    '外部任务的模板要经过字段语法检查，普通格式选项与沿对象继续取值有不同的处理。',
    '任务先构建求解器和评分器，再加载数据。重试时配置发生变化，可以在读取数据之前发现。',
    '从历史日志恢复评分器也会经过受限的创建入口，不能把已记录的选项直接当成可信对象。'
  ],
  sections: [
    {
      heading: '只看最外面的字段，会错过什么？',
      body: [
        'Inspect AI 可以按外部 `eval.yaml` 的声明创建评测任务。假设题干叫 `prompt`，显示宽度叫 `width`。想把题干排到指定宽度，`{prompt:>{width}}` 可以通过这一步检查。若模板直接写 `{prompt[0]}`，它要求对题干进一步取下标，构建过程就会拒绝。',
        '实现按格式化语法拆开普通文本、字段名和格式说明，检查真正的字段名，再进入格式说明检查其中的字段。这样 `{{x.y}}` 作为字面文本可以留下，写在宽度位置的属性访问却不会因为藏在第二层而漏过。',
        '这里有两条独立边界。普通格式说明可以包含一层字段，内层字段还能带静态格式，但继续嵌入第三个字段会被拒绝。通过语法检查也不保证运行时能找到对应值。'
      ],
      evidence: ['syntax', 'schema', 'grammar']
    },
    {
      heading: '先写一份合法日志，再改当前任务',
      body: [
        '加载任务时，程序先根据声明选择受支持的内置组件，再按组件的参数表验证值和创建对象。模板的语法检查通过参数类型接入。首次加载的回归逐一替换求解器和评分器的模板字段，断言同一条规则能拦住无效声明。组件均构建完才加载数据。',
        '上游重试测试先用普通字段跑出一份模拟日志，再将当前求解器模板换成带下标的写法。测试把数据集加载器换成一调用就报错的函数。预期得到的却是模板字段错误，说明重试没有借用旧日志的通过结论，也没有等到读取样本后才拒绝。'
      ],
      evidence: ['schema', 'validate', 'factory', 'order', 'first-load', 'retry']
    },
    {
      heading: '换成只对旧答案重新打分',
      body: [
        '如果回答已经生成，复评分可以沿用记录中的评分器选项。对于带 HF 来源标记的评分器，通用日志解析器调用 `hf_scorer_from_log`。它复制选项，在记录带有评分模型角色时核对其值，再回到同一个 `_hf_create` 入口。',
        '测试将日志里评分器的模板替换成不允许的字段表达式。通过通用的评分器解析流程和直接调用重建函数，两个入口都应拒绝。这个对照可以发现一种常见回归：首次加载仍然拦住了错误声明，离线重算却另走了没有验证的快捷路径。'
      ],
      evidence: ['log-route', 'rebuild', 'factory', 'rescore']
    }
  ],
  invariants: [
    '重建对象时检查当次实际使用的配置。',
    '模板语法通过和样本运行时字段齐全是两个独立条件。'
  ],
  verification: {
    input: '普通字段与转义文本、允许的一层嵌套、下标、格式说明内的属性、过深嵌套和不成对的大括号。另对照重试时修改任务和复评时修改日志两条用例。',
    assertion: '七个语法样例中三个允许，四个依次触发字段、字段、嵌套、语法错误。重试应在加载数据前失败，复评的两个入口均需拒绝不支持的表达式。',
    result: 'Windows Python 3.12.3 直接提取固定版 _plain_fields 和 _check_fields 两个函数，用本地异常替身记录错误类别，七个语法样例均符合预期。任务重试和复评分只静态核对上游用例，未运行 pytest。',
    limit: '该实验没有加载 Pydantic、真实数据集或模型。它检验字段语法，不能证明任意模板、取值对象或整个评测环境的安全性。'
  },
  engineeringChecklist: [
    '针对同一字段，分别检查普通文本、合法嵌套宽度、字段下标和格式说明中的属性访问。',
    '保留合法日志后修改当前模板，让数据加载器在触发时立即报错，检查重试是否先报告模板问题。',
    '直接改日志里的评分器选项，对照通用解析入口与单独重建入口的错误原因。'
  ]
};

export default teardown;
