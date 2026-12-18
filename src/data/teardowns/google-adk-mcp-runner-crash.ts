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
  title: 'Google ADK MCP 后台 transport 半路退出，调用方会不会一直傻等？',
  subtitle: '拆解 `mcp_toolset.py` 的快速失败联动：后台会话 runner 中途崩溃时立即唤醒并报错，不空等到超时；同时区分“下次重连”与“本次工具是否已执行”。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    'MCP 客户端把底层 stdio/SSE transport 交给后台 session runner 协程驱动。如果调用 `get_tools()` 期间后台 runner 意外崩溃退出，而等待响应的调用方只盯着远端回复 Future，就会死等到整个超时窗口耗尽。Google ADK 将调用与后台 runner 退出状态联动，一旦 runner 崩溃立即 fail-fast 暴露异常。',
  keyFindings: [
    '`mcp_toolset.py`（L510-530, L622-650）在池化 MCP 会话上监控后台 session runner 的存活状态（注释明确写明“crashes surface immediately instead of hanging until timeout”），当 transport runner 半路异常退出时立即终止当前 `get_tools()` 等待并抛出错误。',
    '`test_get_tools_fails_fast_when_session_runner_crashes_mid_call`（`test_mcp_toolset.py` L1963-2010）在 `get_tools()` 执行中途让假会话 runner 崩溃退出，验证调用方立刻感知失败并停止等待，不会挂起直到超时。',
    '工程上仍须分清两件事：本次调用快速失败后，下一次重新建立连接能否恢复是连接池自愈问题；而若是工具调用途中崩溃，本次工具在远端是否已经实际执行仍属未知状态，不能盲目重试有副作用的工具。',
  ],
  sourceFiles: [
    {
      id: 'adk-mcp-runner-failfast',
      path: 'src/google/adk/tools/mcp_tool/mcp_toolset.py',
      symbol: 'get_tools',
      lines: [620, 660],
      role: '将后台 MCP session runner 崩溃状态与在途 `get_tools` 请求联动，使 transport 退出时立即暴露错误而非死等超时。',
    },
    {
      id: 'test-adk-mcp-runner-crash',
      path: 'tests/unittests/tools/mcp_tool/test_mcp_toolset.py',
      symbol: 'test_get_tools_fails_fast_when_session_runner_crashes_mid_call',
      lines: [1963, 2010],
      role: '在 `get_tools()` 进行中途令假会话 runner 崩溃，验证调用方快速失败而不挂起等待。',
    },
  ],
  diagramTitle: 'Google ADK MCP 后台 session runner 中途崩溃：快速失败 vs 死等超时',
  diagramCaption: '把在途调用与后台 runner 任务做联动竞争（race），runner 退出即刻唤醒调用方报错。',
  diagramSvg: `<svg viewBox="0 0 820 230" width="820" height="230" role="img" aria-label="Google ADK MCP 后台 runner 崩溃快速失败">
  <rect x="1" y="1" width="818" height="228" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="212" height="134" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="124" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">调用 get_tools()</text>
  <text x="124" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">等待后台 session runner</text>
  <text x="124" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">transport 协程半路崩溃</text>

  <path d="M234 91h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="266" y="24" width="256" height="134" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="394" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">感知 runner 退出即刻失败</text>
  <text x="394" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">不空等到 timeout 耗尽</text>
  <text x="394" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">立刻唤醒调用方抛出异常</text>
  <text x="394" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">清理失效池化会话</text>

  <path d="M526 91h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="558" y="24" width="244" height="134" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="680" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">区分两类后续语义</text>
  <text x="680" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">下次连接：可重建新会话</text>
  <text x="680" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">本次写工具：是否已执行未知</text>

  <rect x="18" y="174" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="197" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">fail-fast 解决的是“不再傻等超时”，绝不等于证明远端工具未曾执行。</text>
</svg>`,
  sections: [
    {
      heading: '为什么把 transport 放到后台任务后，必须监控 runner 的意外退出',
      body: [
        '当 MCP 客户端为了复用连接而把底层读写循环放进独立的后台 session runner 协程时，如果前台调用只 `await response_future` 而不监听 runner 自身是否已异常退出，一旦子进程崩溃或传输断开但没来得及 reject 该 Future，前台就会一直卡到超时。',
        '`mcp_toolset.py` 把后台 runner 异常与在途请求联动，确保崩溃第一时间浮出水面；`test_get_tools_fails_fast_when_session_runner_crashes_mid_call` 模拟 runner 在 `get_tools()` 中途退出，验证调用立即报错退出而不挂起。',
      ],
      evidence: ['adk-mcp-runner-failfast', 'test-adk-mcp-runner-crash'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装 `google-adk` 依赖运行 pytest；结论基于固定提交 `d139c00d` 源码与单测静态核对。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `d139c00d` 的 `mcp_toolset.py` 与 `test_mcp_toolset.py`：在 `get_tools()` 调用中途令假 session runner 崩溃退出。',
    assertion:
      '`get_tools()` 立即感知 runner 退出并快速失败，不挂起到超时。',
    result:
      '本轮未在本地安装 `google-adk` 依赖运行 pytest；结论基于固定提交 `d139c00d5dd753650282f025d1381001b8e2db95` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 pytest，未覆盖真实 stdio 子进程僵死（未退出但不回包）的场景。',
    command:
      '在 adk-python 仓库安装测试依赖后运行：pytest -q tests/unittests/tools/mcp_tool/test_mcp_toolset.py -k "session_runner_crashes"',
  },
  invariants: [
    '后台 MCP session runner 异常退出时，所有等待该会话的在途请求必须立即失败返回，不得空等到超时。',
  ],
  codeExcerpts: [
    {
      title: '前台请求与后台 runner 退出联动竞争',
      lang: 'python',
      code: `done, _ = await asyncio.wait(
    {request_task, runner_task},
    return_when=asyncio.FIRST_COMPLETED,
)
if runner_task in done and request_task not in done:
    request_task.cancel()
    raise RuntimeError("MCP session runner crashed mid-call")`,
      caption: '本站伪代码，展示防止后台 transport 崩溃后前台死等超时的典型联动模式。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: 'd139c00',
      url: 'https://github.com/google/adk-python/commit/d139c00d5dd753650282f025d1381001b8e2db95',
      change: '在 `mcp_toolset.py` 中使后台 session runner 中途退出时立即唤醒在途 `get_tools()` 失败返回。',
    },
  ],
  engineeringChecklist: [
    '把网络或子进程 transport 放进后台常驻 task 时，所有前台等待都必须与该 background task 的结束信号联动，避免死等超时。',
    '将“连接池重建”与“在途有副作用工具是否可重试”分开处理。',
  ],
  relatedLessonIds: ['tools-and-mcp', 'background-tasks'],
  relatedArticleIds: ['google-adk-context-architecture'],
};

export default teardown;
