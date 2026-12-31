import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'google-adk-sqlite-revision-monotonic',
  repo: 'google/adk-python',
  repoUrl: 'https://github.com/google/adk-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'dfb5a2d85ef3f78845101f69aa8e40bc7d3e0524',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'Google ADK 收到迟到事件，SQLite 会话版本该写什么时间？',
  subtitle: '用相同时间、迟到时间和浮点上限检查版本推进',
  domain: '会话与持久化',
  mechanisms: ['版本校验', '参数校验'],
  scenarios: ['历史重复或丢失'],
  difficulty: '入门',
  readMinutes: 3,
  oneLiner: '上一条记录版本是 1.0，新事件的时间是 0.5。直接用事件时间会让版本倒退，把两者取最大值又会让读者误以为没有新事件。',
  keyFindings: ['有限性检查作用于计算后的版本，测试覆盖正无穷及最大浮点数再递增。', '同一批事件按相同顺序写入时，批量与逐条写入的最终版本应一致。'],
  sourceFiles: [
    {
      id: 'ref-1',
      path: 'src/google/adk/sessions/sqlite_session_service.py',
      symbol: 'math.nextafter',
      lines: [523, 550],
      role: '比较存储版本、事件时间和下一个可表示值',
    },
    {
      id: 'ref-2',
      path: 'tests/unittests/sessions/test_session_service.py',
      symbol: 'test_sqlite_revision_advances_for_delayed_or_equal_event',
      lines: [3007, 3085],
      role: '分别比较保存的事件时间与会话版本，批量与单条对照',
    },
    {
      id: 'ref-3',
      path: 'tests/unittests/sessions/test_session_service.py',
      symbol: 'test_sqlite_append_events_rejects_infinite_update_time',
      lines: [3095, 3111],
      role: '正无穷和连续写入溢出的反例',
    },
  ],
  sections: [
    {
      heading: '给版本号留出最小增量',
      body: [
        '实现先用 `math.nextafter(update_time, math.inf)` 找到比当前版本大的下一个浮点值，再和事件时间取最大值。以 1.0 为例，结果是 1.0000000000000002，而事件自身的时间仍然是 0.5。',
        '批量操作每次都使用上一步的版本作为起点。上游还把同一批乱序时间分别逐条写入和批量写入，比较两次最终版本是否相同。',
      ],
      evidence: ['ref-1', 'ref-2'],
    },
    {
      heading: '哪些异常值确实被这段代码拦下？',
      body: [
        '检查对象是计算出的 `update_time`。测试传入正无穷，以及最大有限浮点数后再追加事件的组合。两种输入都会使版本变成无穷，测试要求抛出异常且没有新增事件。',
        '另做一个表达式实验。Python 3.12 中 `max(math.nextafter(1.0, math.inf), math.nan)` 返回有限的 1.0000000000000002。因此仅看后面的 `isfinite` 不能证明所有 NaN 输入都会在这里报错。',
      ],
      evidence: ['ref-1', 'ref-3'],
    },
  ],
  verification: {
    input: '旧版本为 1.0，事件时间分别取 0.5、1.0、正无穷和 NaN。',
    assertion: '相等和迟到都推进到下一个可表示值；正无穷未通过检查。NaN 作为第二个参数时表达式仍可返回有限值。',
    result: '本机 Python 3.12 复算了相等、迟到、正无穷、NaN 和最大有限浮点数的表达式。会话版本和原子失败断言来自 dfb5a2d8 的静态核对。',
    limit: '本次未运行上游测试。没有向会话服务提交 NaN，输入模型和数据库驱动可能另有校验。',
    command: 'python -c "import math,sys; print(max(math.nextafter(1.0,math.inf),math.nan)); print(math.nextafter(sys.float_info.max,math.inf))"',
  },
  invariants: ['事件记录保留原始时间；会话版本需要独立向前推进。'],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: 'dfb5a2d',
      url: 'https://github.com/google/adk-python/commit/dfb5a2d85ef3f78845101f69aa8e40bc7d3e0524',
      change: '【T-118 首次建立】拆解 Google ADK SQLite 会话版本的严格单调推进与非有限时间戳原子拒写（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 dfb5a2d8',
      url: 'https://github.com/google/adk-python/commit/dfb5a2d85ef3f78845101f69aa8e40bc7d3e0524',
      change: '有限性检查作用于计算后的版本，测试覆盖正无穷及最大浮点数再递增。',
    },
  ],
  engineeringChecklist: ['依次输入旧时间和相同时间，比较事件时间与保存后的会话版本。', '用最大有限值后追加一条事件，检查失败后既没有新事件也没有半更新的版本。'],
  relatedLessonIds: ['memory-and-long-running', 'agent-loop-protocol'],
  relatedArticleIds: ['google-adk-context-architecture'],
  diagramTitle: '事件时间与会话版本分开计算',
  diagramCaption: '每一行都从旧版本 1.0 开始。第三列只表示版本表达式的判断。',
  diagramSvg: `<svg viewBox="0 0 820 256" width="820" height="256" role="img" aria-label="事件时间与会话版本分开计算">
<rect x="1" y="1" width="818" height="254" rx="12" fill="var(--bg-elevated)" stroke="var(--border)" />
<text x="26" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">事件时间</text>
<text x="299" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">计算结果</text>
<text x="551" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">有限性检查</text>
<path d="M16 48H804" stroke="var(--border)" />
<text x="26" y="79" font-size="15" font-weight="500" fill="var(--text)">0.5</text>
<text x="299" y="79" font-size="15" font-weight="500" fill="var(--text)">1.0000000000000002</text>
<text x="551" y="79" font-size="15" font-weight="650" fill="var(--accent)">通过</text>
<path d="M16 96H804" stroke="var(--border)" />
<text x="26" y="127" font-size="15" font-weight="500" fill="var(--text)">1.0</text>
<text x="299" y="127" font-size="15" font-weight="500" fill="var(--text)">1.0000000000000002</text>
<text x="551" y="127" font-size="15" font-weight="650" fill="var(--accent)">通过</text>
<path d="M16 144H804" stroke="var(--border)" />
<text x="26" y="175" font-size="15" font-weight="500" fill="var(--text)">正无穷</text>
<text x="299" y="175" font-size="15" font-weight="500" fill="var(--text)">正无穷</text>
<text x="551" y="175" font-size="15" font-weight="650" fill="var(--accent)">拒绝</text>
<path d="M16 192H804" stroke="var(--border)" />
<text x="26" y="223" font-size="15" font-weight="500" fill="var(--text)">NaN</text>
<text x="299" y="223" font-size="15" font-weight="500" fill="var(--text)">1.0000000000000002</text>
<text x="551" y="223" font-size="15" font-weight="650" fill="var(--accent)">该表达式仍通过</text>
</svg>`,
};

export default teardown;
