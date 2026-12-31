import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'inspect-sentinel-final-counts',
  repo: 'UKGovernmentBEIS/inspect_ai',
  repoUrl: 'https://github.com/UKGovernmentBEIS/inspect_ai',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '54884d0e01349fce01111c83644c55bf32390b73',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  domain: '可观测性',
  mechanisms: ['用量统计', '版本校验', '身份绑定'],
  scenarios: ['评测结果失真', '排查运行异常'],
  difficulty: '专家',
  readMinutes: 5,
  sourceFiles: [
    {
      id: 'copies',
      path: 'src/inspect_ai/_sentinel/_sidecar/_stats.py',
      symbol: 'copy_answered',
      lines: [169, 207],
      role: '按读取编号和最终标记选择保留的回报'
    },
    {
      id: 'report',
      path: 'src/inspect_ai/_sentinel/_sidecar/_stats.py',
      symbol: 'answered.final',
      lines: [243, 288],
      role: '把计数与不完整原因分别放入报告'
    },
    {
      id: 'send',
      path: 'src/inspect_ai/_sentinel/_sidecar/_task.py',
      symbol: 'close_attempt',
      lines: [286, 307],
      role: '最终复制请求指定要关闭的尝试'
    },
    {
      id: 'answer',
      path: 'src/inspect_ai/_sentinel/_sidecar/_task.py',
      symbol: 'named_attempt',
      lines: [329, 365],
      role: '核对样本与尝试，读取对方返回的最终标记'
    },
    {
      id: 'settle',
      path: 'src/inspect_ai/_sentinel/_sidecar/_task.py',
      symbol: 'copy_answered',
      lines: [272, 284],
      role: '分开传递本地关闭请求与服务端最终回报'
    },
    {
      id: 'selected',
      path: 'src/inspect_ai/_sentinel/_sidecar/_task.py',
      symbol: 'sample_stats',
      lines: [485, 517],
      role: '选出这次尝试的统计并传递恢复与重启标记'
    },
    {
      id: 'registrations',
      path: 'src/inspect_ai/_sentinel/_sidecar/_task.py',
      symbol: '_attempt_registrations',
      lines: [526, 538],
      role: '仅考虑本次尝试中实际发过请求的旁路注册'
    },
    {
      id: 'late',
      path: 'tests/sentinel/test_sentinel_sidecar_real.py',
      symbol: 'test_a_retry_after_a_closed_attempt_is_counted_by_the_sidecar',
      lines: [154, 189],
      role: '分别验证旧尝试迟到、另一轮重试和最终计数'
    }
  ],
  title: 'Inspect 样本已经评分，旁路监控的数字就定了吗？',
  subtitle: '同一份样本会被重试，同一次尝试也可能收到多份乱序回报',
  oneLiner: '两次 Sentinel 计数读取按相反顺序返回。已经看到较新请求报告的两步，报表还要决定是否收下迟到的一步，以及什么时候有权宣称计数完整。',
  keyFindings: [
    '旁路服务按尝试记录监控状态，最后一次复制状态时会带上要关闭的尝试标识。',
    '请求关闭和服务确认计数最终有效是两件事。即使确认过，监控重启或从检查点恢复也可能使计数不完整。',
    '迟到的旧请求和合法的样本重试有不同标识。最终样本统计只选择最后那次尝试。'
  ],
  sections: [
    {
      heading: '把两次读取故意倒过来返回',
      body: [
        'Inspect 的 Sentinel 可以在独立的旁路服务里观察模型请求。评分器要读它积累的状态，先把监控结果复制到样本上下文。一次评测尝试可能发起多次读取。若只按响应到达的先后写入，慢回来的老结果会盖掉更新的数据。',
        '计数器给每次读取编号。先开始的读取 A 看到 1 步，后开始的 B 看到 2 步。让 B 先回来，再送回 A，两份都没声明最终值。此时保留的是 2 步，`complete` 仍为假。对方给出可读最终值后，后续普通读取无法替换它。若之前的最终响应只有错误说明，新的最终响应可以替换这项记录。'
      ],
      evidence: ['copies', 'report']
    },
    {
      heading: '要求关闭时，还有一份请求在路上',
      body: [
        '最后一次复制时，客户端在请求里带上当前的 `close_attempt`。返回必须带匹配的尝试标识与合法的样本存储。缺少尝试标识或指向其他尝试时，按读取失败处理。代码把自己是否请求关闭和对方是否明确回复 `final` 分开记。对方还在处理请求时，即使发过关闭指令，报表仍可有数字并说明为什么不完整。',
        '上游另做了一次迟到请求实验。请求在评分后才交到旁路服务，得到 HTTP 400。样本仍成功，日志计数与旁路服务最后的计数一致。这个用例说明已关闭的尝试不会再吸收这条迟到请求。'
      ],
      evidence: ['send', 'answer', 'settle', 'report', 'late']
    },
    {
      heading: '换成评分器失败后的重试，结论就变了',
      body: [
        '同一题第一次评分失败，第二次再做。两次的样本标识相同，尝试标识却不同。测试要求关闭请求分别点名各自的尝试，回报都确认最终值。最后只记录重试这一轮的模型调用次数 1。',
        '把条件再收紧一些。若旁路服务中途重启、已经丢失该样本，或当前尝试从检查点恢复，`final` 也无法把整段缺失的历史补回来。读报表时应保留 `incomplete_reason`，以便区分“只看到两步”和“总共就两步”。'
      ],
      evidence: ['late', 'selected', 'registrations', 'report']
    }
  ],
  invariants: [
    '普通回报不能覆盖已经确认且可读的最终回报。',
    '最终样本统计的边界是指定尝试，不能把重试前后的请求全算给同一份报告。'
  ],
  verification: {
    input: '先后发起两次读取，按相反次序返回。随后依次给出未最终确认的关闭回报、最终回报、普通回报，最后分别标记为从检查点恢复、监控已重启。',
    assertion: '乱序时保留较新读取的 2 步，关闭未确认仍不完整。确认最终值 4 后，后来的暂计 5 不会覆盖它。恢复与重启均使完整标记为假。',
    result: 'Windows Python 3.12.3 提取固定版 AttemptTally 和响应记录定义，以普通对象代替统计输出类型，六组判断均符合。迟到 HTTP 请求与评分重试只静态核对上游断言，未启动服务或运行 pytest。',
    limit: '本地检查没有经过真实代理、并发网络和监控模型。记录中的步数与模型调用数是不同指标。'
  },
  engineeringChecklist: [
    '同时留存样本 ID、尝试标识、读取编号和服务返回的最终标记。',
    '让迟到请求与重试各出现一次，分别检查 HTTP 状态和重试那一轮的统计。',
    '在最终值已返回后模拟监控重启，确认仍显示数字但不再声称完整。'
  ]
};

export default teardown;
