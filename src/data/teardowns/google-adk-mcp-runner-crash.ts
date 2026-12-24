import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'google-adk-mcp-runner-crash',
  repo: 'google/adk-python',
  repoUrl: 'https://github.com/google/adk-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'd139c00d5dd753650282f025d1381001b8e2db95',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'Google ADK 的 MCP 后台任务已经崩溃，为什么前台还在等待？',
  subtitle: '用五秒请求超时与一秒外层等待区分主动报错和被动超时',
  difficulty: '进阶',
  readMinutes: 2,
  oneLiner: '前台已经发出工具列表请求，负责读响应的后台任务却提前退出。只等待回复，调用者就得等到超时才知道这次请求无望。',
  keyFindings: ['崩溃测试在五秒会话超时外另设一秒截止时间，预期是连接异常。', '真实 SessionContext 才走后台任务监视逻辑，替代对象仍可能走普通超时。'],
  sourceFiles: [
    {
      id: 'ref-1',
      path: 'src/google/adk/tools/mcp_tool/mcp_toolset.py',
      symbol: '_run_guarded',
      lines: [504, 529],
      role: '真实会话上下文与普通等待的差别',
    },
    {
      id: 'ref-2',
      path: 'tests/unittests/tools/mcp_tool/test_mcp_toolset.py',
      symbol: 'test_get_tools_fails_fast_when_session_runner_crashes_mid_call',
      lines: [1963, 2056],
      role: '先预热，第二次调用触发模拟传输失败',
    },
  ],
  sections: [
    {
      heading: '同时关心请求和会话的生命周期',
      body: [
        '`_execute_with_session` 尝试取得当前连接的会话上下文。只有取得真正的 `SessionContext` 且请求是协程时，才用 `_run_guarded` 监听后台任务。普通替代对象仍走 `wait_for`。',
      ],
      evidence: ['ref-1'],
    },
    {
      heading: '用更短的外层超时做反例',
      body: [
        '测试打开优雅错误处理开关，设置五秒请求超时。第一次 `get_tools` 成功，第二次才让模拟传输抛错，并给调用套上一秒外层超时。',
        '断言要求收到包含模拟故障原因的 `ConnectionError`。若代码只等请求超时，会先撞到外层截止时间，测试照样失败。',
      ],
      evidence: ['ref-2'],
    },
  ],
  verification: {
    input: '启用优雅错误处理，预热成功后在第二次列工具期间使传输协程抛错。',
    assertion: '外层一秒截止前应得到带模拟传输原因的 ConnectionError。',
    result: '已在固定版本 d139c00d 核对 _run_guarded、test_get_tools_fails_fast_when_session_runner_crashes_mid_call。',
    limit: '本次未运行上游测试。一秒是回归用例的等待上限，不能当作生产延迟指标。',
  },
  invariants: ['会话任务出错必须有路径通知正在等待该会话的协程。'],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: 'd139c00',
      url: 'https://github.com/google/adk-python/commit/d139c00d5dd753650282f025d1381001b8e2db95',
      change: '在 `mcp_toolset.py` 中使后台 session runner 中途退出时立即唤醒在途 `get_tools()` 失败返回。',
    },
    {
      date: '2026.12.24',
      ref: '审校 d139c00d',
      url: 'https://github.com/google/adk-python/commit/d139c00d5dd753650282f025d1381001b8e2db95',
      change: '崩溃测试在五秒会话超时外另设一秒截止时间，预期是连接异常。',
    },
  ],
  engineeringChecklist: ['先预热连接再使后台读取任务崩溃。', '检查异常类型和原始故障信息，排除只靠外层超时退出。'],
  relatedLessonIds: ['tools-and-mcp', 'background-tasks'],
  relatedArticleIds: ['google-adk-context-architecture'],
};

export default teardown;
