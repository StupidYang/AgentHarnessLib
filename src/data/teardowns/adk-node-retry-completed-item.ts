import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'adk-node-retry-completed-item',
  repo: 'google/adk-python',
  repoUrl: 'https://github.com/google/adk-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'eda8f0733775818c4f92706fe90e7045ada8d490',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'Google ADK 并行重试时，成功的分支还会再跑吗？',
  subtitle: '从兄弟分支和外层批次的执行次数定位重复工作',
  domain: '任务调度',
  mechanisms: ['重试与退避', '并行派发', '幂等与去重'],
  scenarios: ['判断任务是否完成'],
  difficulty: '进阶',
  readMinutes: 3,
  oneLiner: '记录两个分支各自执行了几次，再看一个始终失败的批次。两组计数能分别发现重复调度和重试次数相乘。',
  keyFindings: ['已成功的兄弟分支在该并行用例中只执行一次。', '单项耗尽重试后，外层不会重新执行整个批次。', '失败分支可能已产生写入，外部服务仍需按操作标识去重。'],
  sourceFiles: [
    {
      id: 'adk-node-runner-retry',
      path: 'src/google/adk/workflow/_node_runner.py',
      symbol: '_reset_dynamic_children_for_retry',
      lines: [180, 226],
      role: '节点级重试调度：静态子项原地按自身/继承策略重试避免倍增，动态子项按起始计数器精准重置，不重跑已完成项。',
    },
    {
      id: 'test-adk-node-runner-failure',
      path: 'tests/unittests/workflow/test_node_runner_failure.py',
      symbol: 'test_workflow_retry_with_parallel_branches_runs_succeeded_branch_once',
      lines: [1506, 1560],
      role: '等待兄弟分支完成后注入一次失败',
    },
    {
      id: 'batch',
      path: 'tests/unittests/workflow/test_node_runner_failure.py',
      symbol: 'test_parallel_worker_never_reruns_the_batch_for_an_item_failure',
      lines: [1562, 1609],
      role: '同时断言元素和外层的尝试次数',
    },
  ],
  sections: [
    {
      heading: '让 B 先返回，再让 A 失败',
      body: [
        '让两个分支同时启动。A 先等 B 完成，第一次才抛出可重试异常。上游把总尝试上限设为 2，最终检查 A 运行两次、B 只运行一次。如果只检查最后的输出，即使第二次把 B 也跑了一遍，测试也可能通过。',
      ],
      evidence: ['test-adk-node-runner-failure'],
    },
    {
      heading: '把一次失败放到两层循环里',
      body: [
        '静态子节点按自身或继承的配置在原地重试。如果内外两层都允许三次尝试，外层每次从头执行，单项最多会跑九次。另一条测试只输入一个始终失败的元素，预期元素执行三次，外层却只尝试一次，最终错误仍返回调用者。',
        '动态节点另有处理。遇到 `DynamicNodeFailError` 后先判断内部异常是否可重试，允许时才按本次开始的计数器重置动态子项。不要把静态分支的计数直接套在任意动态子图上。',
      ],
      evidence: ['adk-node-runner-retry', 'batch'],
    },
  ],
  verification: {
    input: 'B 先完成，A 首次抛出可重试异常；另设一个始终失败的单元素批次。',
    assertion: 'A 执行两次，B 一次。单元素执行三次后批次仍只尝试一次。',
    result: 'eda8f073 的并行分支用例分别检查 branch_a_runs 和 branch_b_runs，批次用例还检查了外层 attempt_count。',
    limit: '本次未运行上游测试。这些计数只覆盖所列调度路径。',
  },
  invariants: ['成功项的调度次数与失败项的外部写入次数必须分开核对。'],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'eda8f07',
      url: 'https://github.com/google/adk-python/commit/eda8f0733775818c4f92706fe90e7045ada8d490',
      change: '【T-244 首次建立】拆解 Google ADK 并行工作流节点级重试跳过已完成项与防重试倍增机制（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 eda8f073',
      url: 'https://github.com/google/adk-python/commit/eda8f0733775818c4f92706fe90e7045ada8d490',
      change: '并行分支执行次数要看后面的并行用例，原引用只检查异常匹配。',
    },
  ],
  engineeringChecklist: ['让 A 等 B 返回后失败一次，再单独测试一个连续失败的并行元素。', '分别核对分支计数 2 和 1，以及单项计数 3 与外层计数 1。'],
  relatedLessonIds: ['multi-agent-and-harness2', 'agent-loop-protocol'],
  relatedArticleIds: ['google-adk-context-architecture'],
  diagramTitle: '把两次失败放在不同层级',
  diagramCaption: '前两行来自同一工作流，第三行是独立的批处理测试。',
  diagramSvg: `<svg viewBox="0 0 820 208" width="820" height="208" role="img" aria-label="把两次失败放在不同层级">
<rect x="1" y="1" width="818" height="206" rx="12" fill="var(--bg-elevated)" stroke="var(--border)" />
<text x="26" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">场景</text>
<text x="299" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">允许尝试</text>
<text x="551" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">实际断言</text>
<path d="M16 48H804" stroke="var(--border)" />
<text x="26" y="79" font-size="15" font-weight="500" fill="var(--text)">分支 A 失败一次</text>
<text x="299" y="79" font-size="15" font-weight="500" fill="var(--text)">最多 2 次</text>
<text x="551" y="79" font-size="15" font-weight="650" fill="var(--accent)">A 执行 2 次</text>
<path d="M16 96H804" stroke="var(--border)" />
<text x="26" y="127" font-size="15" font-weight="500" fill="var(--text)">分支 B 已经完成</text>
<text x="299" y="127" font-size="15" font-weight="500" fill="var(--text)">同一工作流</text>
<text x="551" y="127" font-size="15" font-weight="650" fill="var(--accent)">B 执行 1 次</text>
<path d="M16 144H804" stroke="var(--border)" />
<text x="26" y="175" font-size="15" font-weight="500" fill="var(--text)">元素持续失败</text>
<text x="299" y="175" font-size="15" font-weight="500" fill="var(--text)">最多 3 次</text>
<text x="551" y="175" font-size="15" font-weight="650" fill="var(--accent)">元素 3 次，外层 1 次</text>
</svg>`,
};

export default teardown;
