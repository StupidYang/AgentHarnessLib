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
  domain: 'MCP与外部协议',
  mechanisms: ['取消传播', '重试与退避', '超时控制'],
  scenarios: ['工具不可用', '排查运行异常'],
  difficulty: '进阶',
  readMinutes: 2,
  oneLiner: '前台已经发出工具列表请求，负责读响应的后台任务却提前退出。只等待回复，调用者就得等到超时才知道这次请求无望。',
  keyFindings: [
    '崩溃测试在五秒会话超时外另设一秒截止时间，预期是连接异常。', '真实 SessionContext 才走后台任务监视逻辑，替代对象仍可能走普通超时。',
    'T-362 让通用 MCP 管理入口与幂等列举和会话创建使用不同的取消识别，真实任务取消优先传播。',
  ],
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
    {
      id: 'mcp-retry',
      path: 'src/google/adk/tools/mcp_tool/_retry_utils.py',
      symbol: 'make_retry_on_errors',
      lines: [27, 117],
      role: '通用与幂等两类重试策略',
      commitSha: '178714e7b48848733af714cb30dbf1af19821bb0',
    },
    {
      id: 'mcp-retry-test',
      path: 'tests/unittests/tools/mcp_tool/test_mcp_session_manager.py',
      symbol: 'test_retry_on_errors_decorator_skips_idempotent_only_cancel_chains',
      lines: [3802, 3925],
      role: '通用装饰器在超时包装和取消链上的断言',
      commitSha: '178714e7b48848733af714cb30dbf1af19821bb0',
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
    {
      heading: '找到连接故障后，是否可重试取决于取消来源',
      body: [
        '`178714e7` 处理的是收到异常后的下一步。`make_retry_on_errors` 先查当前任务是否已在取消，再走异常链。通用管理入口沿 cause、context 查取消，测试中的 `wait_for` 超时和被抑制的取消链都只产生一次调用。',
        '普通连接关闭且当前任务未取消时，同一个测试方法执行两次并返回 success；模拟宿主已取消时，即使错误也叫连接关闭，调用仍只有一次。列举工具与创建会话的幂等入口另允许识别 Python 超时自己使用的内部取消，忽略被压制的 context，同时检查异常组里的主动取消。`anyio.fail_after` 暴露的未抑制取消仍传播。这里不推断业务工具的重试资格。',
      ],
      evidence: ['mcp-retry', 'mcp-retry-test'],
    },
  ],
  verification: {
    input: '启用优雅错误处理，预热成功后在第二次列工具期间使传输协程抛错。 另核对 `178714e7` 的 wait_for 超时及带被抑制取消的连接错误。',
    assertion: '外层一秒截止前应得到带模拟传输原因的 ConnectionError。 通用管理入口在两例都维持一次调用；已取消任务不会由该装饰器重新驱动。',
    result: '已在固定版本 d139c00d 核对 _run_guarded、test_get_tools_fails_fast_when_session_runner_crashes_mid_call。 新演进静态核对重试谓词和通用入口用例，未运行 pytest。',
    limit: '本次未运行上游测试。一秒是回归用例的等待上限，不能当作生产延迟指标。 未验证远端业务工具执行后中断的重试或回滚承诺。',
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
    {
      date: '2026.12.31',
      ref: '178714e7',
      url: 'https://github.com/google/adk-python/commit/178714e7b48848733af714cb30dbf1af19821bb0',
      change: 'T-362 让通用 MCP 管理入口与幂等列举和会话创建使用不同的取消识别，真实任务取消优先传播。',
    },
  ],
  engineeringChecklist: [
    '先预热连接再使后台读取任务崩溃。', '检查异常类型和原始故障信息，排除只靠外层超时退出。',
    '同时测试通用入口与幂等入口上的 wait_for 超时、真实取消和含取消的异常组，记录调用次数。',
  ],
  relatedLessonIds: ['tools-and-mcp', 'background-tasks'],
  relatedArticleIds: ['google-adk-context-architecture'],
};

export default teardown;
