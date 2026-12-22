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
  title: 'Google ADK 并行节点有一个失败，重试会把已完成项又跑一次吗？',
  subtitle: '拆解 `workflow/_node_runner.py` 的 `_attempt_retry` 与 `_reset_dynamic_children_for_retry`：只重试失败子项而保住已完成静态/并行项，同时区分本地重试与外部副作用恰好一次。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '工作流并行节点中多项并发执行、其中一项失败触发重试时，若直接把整个父工作流重跑一遍，不仅会让已经成功完成的项被重复执行，还会让带自身 `retry_config` 的静态子项发生重试次数相乘。ADK 在 `_node_runner.py` 中把重试收口在节点级，仅重置需要重跑的失败子项，不重跑已完成项。',
  keyFindings: [
    '`src/google/adk/workflow/_node_runner.py`（`eda8f073` L180-226）明确区分静态子项的原地重试与动态子项重试（`_reset_dynamic_children_for_retry`），注释指出“static children retry in place under their own or the inherited retry_config, so retrying the workflow on top would multiply their retries”。',
    '`tests/unittests/workflow/test_node_runner_failure.py`（L44-160）验证节点按异常匹配策略决定立即失败还是局部重试，确保并行多项中仅失败项进入重试，已完成项不被重复调度。',
    '边界需说清：节点级跳过已完成项保证的是工作流调度器不再重跑已成功节点，**不承诺失败项之前可能已经产生的外部副作用具备恰好一次（exactly-once）语义**。',
  ],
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
      symbol: 'test_node_retries_on_matched_exception_string',
      lines: [63, 155],
      role: '对照匹配异常触发节点级重试与不匹配异常立即失败的调度行为。',
    },
  ],
  sections: [
    {
      heading: '避免工作流级“连坐重跑”与重试次数相乘',
      body: [
        '在并行工作流节点里，如果 A、B、C 三项并发执行，A 和 B 都已成功而 C 抛出可重试异常，把整个并行父节点打回重跑会带来双重灾难：已完成项 A、B 被白白再跑一遍，且静态子项自带的重试配额还会和外层重试叠加成指数级放大。',
        'ADK 在 `workflow/_node_runner.py`（L180-226）中让静态子项原地按自身或继承的 `retry_config` 重试，并对动态子项通过 `_reset_dynamic_children_for_retry(ctx, counters_at_start)` 精确控制重试范围（`eda8f073` 静态核验）。同时必须牢记：不重跑已完成项属于调度层语义，不能替代外部接口的幂等键。',
      ],
      evidence: ['adk-node-runner-retry', 'test-adk-node-runner-failure'],
    },
  ],
  verification: {
    input: '固定提交 `eda8f073` 的 `workflow/_node_runner.py` 与 `test_node_runner_failure.py`：并行多项中某项抛出匹配/不匹配异常并触发节点重试。',
    assertion: '仅失败项按匹配策略重试，已完成项不重跑，且父工作流不与子项重试配额叠加相乘。',
    result: '本轮未在本地安装 Google ADK 测试依赖运行 pytest；结论基于固定提交 `eda8f073` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地 pytest，且不承诺失败节点已触发的外部副作用满足恰好一次。',
    command: '在 adk-python 仓库根目录安装依赖后运行：pytest -q tests/unittests/workflow/test_node_runner_failure.py',
  },
  invariants: [
    '并行或复合工作流中单个子项失败时，重试必须隔离在失败项本身，不得重跑已完成项或与子项 `retry_config` 叠加倍增。',
    '调度器层跳过已完成项不等于外部副作用恰好一次，有写操作的节点仍需业务幂等保护。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'eda8f07',
      url: 'https://github.com/google/adk-python/commit/eda8f0733775818c4f92706fe90e7045ada8d490',
      change: '【T-244 首次建立】拆解 Google ADK 并行工作流节点级重试跳过已完成项与防重试倍增机制（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '设计嵌套工作流重试时，明确区分节点级局部重试与父图级重试，防止重试次数相乘。',
    '在并行扇出测试里断言已完成项执行计数保持为 1，仅失败项递增。',
  ],
  relatedLessonIds: ['multi-agent-and-harness2', 'agent-loop-protocol'],
  relatedArticleIds: ['google-adk-context-architecture'],
};

export default teardown;
