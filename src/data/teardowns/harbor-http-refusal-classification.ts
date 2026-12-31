import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'harbor-http-refusal-classification',
  repo: 'harbor-framework/harbor',
  repoUrl: 'https://github.com/harbor-framework/harbor',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '0d7cd41f5b4db569661b2472a8ac2cc7b8a4710a',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  domain: '评测与训练',
  mechanisms: ['结果校验'],
  scenarios: ['评测结果失真', '排查运行异常'],
  difficulty: '进阶',
  readMinutes: 5,
  sourceFiles: [
    {
      id: 'patterns',
      path: 'src/harbor/agents/installed/base.py',
      symbol: '_HTTP_403_SAFETY_REFUSAL_PATTERN',
      lines: [251, 269],
      role: '把错误上下文和可识别的正文限定在同一匹配中'
    },
    {
      id: 'labels',
      path: 'src/harbor/agents/installed/base.py',
      symbol: 'AgentSafetyRefusalError',
      lines: [642, 653],
      role: '将 403 模式映射到具体的异常类别'
    },
    {
      id: 'compile',
      path: 'src/harbor/agents/installed/base.py',
      symbol: 're.IGNORECASE',
      lines: [750, 753],
      role: '按错误模式表编译规则'
    },
    {
      id: 'match',
      path: 'src/harbor/agents/installed/base.py',
      symbol: '_classify_exec_error',
      lines: [1031, 1067],
      role: '合并输出、筛选候选并选择结束位置更晚的匹配'
    },
    {
      id: 'example',
      path: 'tests/unit/agents/installed/test_error_patterns.py',
      symbol: '_mini_swe_agent_log',
      lines: [1092, 1109],
      role: '含终端换行和代码回溯的模拟日志'
    },
    {
      id: 'rejected',
      path: 'tests/unit/agents/installed/test_error_patterns.py',
      symbol: 'test_mini_swe_agent_run_classifies_http_403_refusal',
      lines: [1111, 1142],
      role: '明确拒绝时检查完整 Agent 执行的异常'
    },
    {
      id: 'access',
      path: 'tests/unit/agents/installed/test_error_patterns.py',
      symbol: 'test_mini_swe_agent_run_preserves_auth_403_classification',
      lines: [1144, 1186],
      role: '密钥错误、无权限和普通拒绝访问的反向对照'
    },
    {
      id: 'cases',
      path: 'tests/unit/agents/installed/test_error_patterns.py',
      symbol: 'test_http_403_refusal_shapes_classify_as_safety_refusal',
      lines: [1188, 1224],
      role: '不同服务包装与换行形式的正例'
    },
    {
      id: 'separate',
      path: 'tests/unit/agents/installed/test_error_patterns.py',
      symbol: 'NonZeroAgentExitCodeError',
      lines: [1279, 1300],
      role: '不相干的助手文字与分离日志的预期分类'
    },
    {
      id: 'expected',
      path: 'tests/unit/agents/installed/test_error_patterns.py',
      symbol: 'test_negative_cases_keep_expected_classification',
      lines: [1327, 1344],
      role: '在完整入口验证负例对应的异常类型'
    }
  ],
  title: 'Harbor 看见 HTTP 403，凭什么把这次失败算作模型拒绝？',
  subtitle: '同一返回码可能对应密钥错误、模型访问限制，或服务返回的拒绝答复',
  oneLiner: '在三次失败里，一次密钥错误，一次没有模型权限，另一次的响应正文明确拒绝回答。如果用日志里有没有 403 来统计拒绝率，三次都可能被分到同一栏。',
  keyFindings: [
    'Harbor 在已安装 Agent 的命令失败后检查输出。这里的输入是进程日志，和模型直接返回的结构化结果有区别。',
    '识别规则要求特定错误上下文和拒绝正文相互对应。日志里两处无关的文字不应该拼成一次拒绝。',
    '多个错误模式命中时，所匹配文本的结束位置会影响最后的异常类型。'
  ],
  sections: [
    {
      heading: '先给三次退出都填上非零状态',
      body: [
        '把模拟执行器替换成同一个失败环境，分别输入三段日志。第一段明确说明密钥错误，第二段说明无权访问目标模型，第三段在服务拒绝的错误正文里说明无法帮助处理这次请求。',
        '在 MiniSweAgent 的上游用例中，第一段走认证错误，第二段保留普通的非零退出，第三段才被识别为 `AgentSafetyRefusalError`。另一个只报 `Forbidden` 的例子也没有被升级成模型拒绝。分类使用的是能够从日志得到的证据，并没有询问供应商真实策略。'
      ],
      evidence: ['example', 'rejected', 'access']
    },
    {
      heading: '同一份日志里出现两段话，还不够',
      body: [
        '回溯有时会把处理 403 的源代码打印出来，助手也可能在正常正文中引用过一句拒绝说明。把“出现过返回码”和“出现过拒绝措辞”当成两个独立的布尔条件，就会把它们错误拼到一起。',
        '匹配器把服务错误包装、响应正文和允许的换行放进同一个判断。它能处理部分终端折行和 JSON 包装。反向用例中特意放入无关的助手文本、代码片段和分散在日志两处的内容，检查它们仍归入各自的失败类别。'
      ],
      evidence: ['patterns', 'cases', 'separate', 'expected']
    },
    {
      heading: '当一份退出日志同时命中多条规则',
      body: [
        '执行器把标准输出和错误输出拼起来，对可用的错误模式逐一查找。每次匹配结束的位置如果比当前记录更靠后，便更新最终类别。相同结束位置不会覆盖先登记的结果。这里比较的是拼接后字符串的位置，不能推断两条流在现实中的发生时间。',
        '如果一段退出日志先出现匹配的拒绝响应，拼接末尾又有符合规则的认证错误，较晚结束的认证匹配可以成为最终分类。另有软回退情形，只有 `model_refusal_fallback` 而缺失 `model_refusal_no_fallback` 时会跳过安全拒绝类别。因此测试既要覆盖短文本，也要保留整个失败命令的输出，并直接核返回的异常类型。'
      ],
      evidence: ['compile', 'match', 'labels', 'access']
    }
  ],
  verification: {
    input: '单独给匹配器明确拒绝、普通 Forbidden、密钥错误、助手引用和两段无关文本五组输入，再对照整条失败输出的上游用例。',
    assertion: '五组中只有明确的拒绝正文匹配该规则。完整分类还需核对认证、普通失败和多条错误规则的选择。',
    result: 'Windows Python 3.12.3 提取固定版 403 匹配规则，按原有忽略大小写设置跑了五个合成样例，均符合。完整命令分类、错误优先级和 Agent 运行仅静态核对实现与测试，未执行 pytest。',
    limit: '本地样例只验证一条规则，不能当成完整分类器的精确率。真实模型可能使用其他语言、消息格式或错误类别。'
  },
  invariants: [
    '一段普通授权错误不能只凭状态码就进入模型拒绝统计。',
    '匹配某条规则和最终选中该异常类型需要分别检查。'
  ],
  engineeringChecklist: [
    '让三段日志共享相同的状态码，分别构造密钥错误、访问限制和明确拒绝。',
    '给错误日志附上一句无关的助手引文，检查没有发生跨段拼接。',
    '同时保留 stdout 与 stderr，在完整分类入口断言确切的异常类型。'
  ]
};

export default teardown;
