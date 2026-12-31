import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'google-adk-remote-a2a-resume',
  repo: 'google/adk-python',
  repoUrl: 'https://github.com/google/adk-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '2b6986a9fd17a1197e6d88ab1183d87de0a8ae87',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'Google ADK 恢复工作流时，远程 A2A 转交目标为何需要重新驱动？',
  subtitle: '拆解 `_workflow_graph_utils.py`：识别 `RemoteA2aAgent` 并在恢复时启用 `rerun_on_resume`、重绑回调并送入中断回复。',
  domain: 'MCP与外部协议',
  mechanisms: ['任务交接', '断点恢复', '资源回收'],
  scenarios: ['审批后继续执行', '子任务协作异常'],
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '工作流中把控制权转交给远程 `RemoteA2aAgent` 后如果因人工审批或外部输入暂停，恢复执行时不能像普通本地静态节点一样直接跳过——远程代理必须重新进入以接收中断回复并重新绑定回调。Google ADK 在 `_workflow_graph_utils.py` 中不强依赖可选 `a2a` 包即可识别 `RemoteA2aAgent`，并为其打开恢复重入路径。',
  keyFindings: [
    '`_is_remote_a2a_agent()`（`_workflow_graph_utils.py` L48-65）通过 `sys.modules` 延迟查找 `RemoteA2aAgent` 类，在不强制导入可选 `a2a` extra 的前提下准确识别远程 A2A 节点，使其在构建图节点时启用 `rerun_on_resume`。',
    '`test_workflow_graph_utils.py`（L270-345）分别验证了 `test_build_node_remote_a2a_agent_rerun_on_resume`、`test_build_node_remote_a2a_transfer_target_rebinds_callbacks` 与 `test_remote_a2a_transfer_target_receives_interrupt_response`：恢复时转交目标重新绑定回调并携带中断回复再次驱动。',
    '需要明确边界：工作流图驱动远程 A2A 节点重入传递中断回复，但不承诺远端服务自身的执行天然幂等。',
    'T-310 明确错误事件可以是调用者读到的最后一帧，关闭或取消时不会再生成结算事件。',
  ],
  sourceFiles: [
    {
      id: 'adk-is-remote-a2a',
      path: 'src/google/adk/workflow/utils/_workflow_graph_utils.py',
      symbol: '_is_remote_a2a_agent',
      lines: [37, 70],
      role: '无需导入可选 `a2a` 依赖即可识别 `RemoteA2aAgent` 节点，使其在工作流恢复时走重入与回调重绑路径。',
    },
    {
      id: 'test-adk-remote-a2a-resume',
      path: 'tests/unittests/workflow/utils/test_workflow_graph_utils.py',
      symbol: 'test_remote_a2a_transfer_target_receives_interrupt_response',
      lines: [270, 349],
      role: '构图后回调归属与第二次运行的中断回复',
    },
    {
      id: 'adk-remote-a2a-clone-client',
      commitSha: 'd0cc51ed3d7bce13dada588f21b53c80d57569ec',
      path: 'src/google/adk/a2a/agent/_remote_a2a_agent.py',
      symbol: '_resolution',
      lines: [861, 912],
      role: '克隆对象访问共享解析状态',
    },
    {
      id: 'test-adk-remote-a2a-clone',
      commitSha: 'd0cc51ed3d7bce13dada588f21b53c80d57569ec',
      path: 'tests/unittests/a2a/agent/test_remote_a2a_agent.py',
      symbol: 'test_clones_reuse_one_card_and_client',
      lines: [9698, 9808],
      role: '复用、清理、重建和不同事件循环对照',
    },
    {
      id: 'cleanup',
      commitSha: 'd0cc51ed3d7bce13dada588f21b53c80d57569ec',
      path: 'src/google/adk/a2a/agent/_remote_a2a_agent.py',
      symbol: 'cleanup',
      lines: [2607, 2632],
      role: '检查客户端所有权后清理',
    },
    {
      id: 'a2a-close-body',
      path: 'src/google/adk/a2a/agent/_remote_a2a_agent.py',
      symbol: 'should_release_task_control',
      lines: [2424, 2485],
      role: '正常释放和展开异常时的收尾门槛',
      commitSha: '57f9620d12a0e7c7d226e612c63bb99e84868041',
    },
    {
      id: 'a2a-close-test',
      path: 'tests/unittests/a2a/agent/test_remote_a2a_agent.py',
      symbol: 'test_run_async_impl_task_mode_cancelled_at_error_event',
      lines: [5409, 5499],
      role: '完整消费、关闭、取消及请求失败对照',
      commitSha: '57f9620d12a0e7c7d226e612c63bb99e84868041',
    },
  ],
  diagramTitle: 'Google ADK 工作流恢复远程 A2A 转交目标：重入 + 重绑回调 + 携带中断回复',
  diagramCaption: '普通已完成节点恢复时跳过；远程 A2A 转交目标在暂停后必须重新驱动以把中断回复送达远端。',
  diagramSvg: `<svg viewBox="0 0 820 230" width="820" height="230" role="img" aria-label="Google ADK 恢复远程 A2A 转交目标流程">
  <rect x="1" y="1" width="818" height="228" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="218" height="134" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="127" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">1. 识别 RemoteA2aAgent</text>
  <text x="127" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">_is_remote_a2a_agent()</text>
  <text x="127" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">查 sys.modules 避免硬导入 a2a</text>
  <text x="127" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">标记 rerun_on_resume</text>

  <path d="M240 91h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="272" y="24" width="246" height="134" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="395" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">2. 暂停后恢复工作流</text>
  <text x="395" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">重新绑定转交目标回调</text>
  <text x="395" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">将中断回复送入目标节点</text>
  <text x="395" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">不把远程转交误当作已完成跳过</text>

  <path d="M522 91h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="554" y="24" width="248" height="134" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="678" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">3. 远端继续推进</text>
  <text x="678" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">假远程代理收到恢复载荷</text>
  <text x="678" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">不承诺远端服务天然幂等</text>

  <rect x="18" y="174" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="197" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">重入节点保证中断回复与回调送达远程 A2A 代理，远端自身仍需按业务幂等键防重。</text>
</svg>`,
  sections: [
    {
      heading: '零额外依赖识别远程 A2A 节点，恢复时重绑回调并传递中断回复',
      body: [
        '在 ADK 工作流里，如果节点在暂停时处于远程 A2A 转交目标内，恢复工作流时必须再次驱动该节点才能把用户的中断回复发给远端并恢复事件回调。`_workflow_graph_utils.py` 用 `_is_remote_a2a_agent()` 查 `sys.modules` 避免强制导入可选的 `a2a` 依赖，并在图节点构造期为远程 A2A 节点开启 `rerun_on_resume`。',
        '`test_workflow_graph_utils.py` 用假远程代理验证了暂停后恢复时，节点重入既能重新绑定回调，又能准确收到中断回复；同时提醒开发者重入只解决驱动链路，不自动保证远端服务执行幂等。',
      ],
      evidence: ['adk-is-remote-a2a', 'test-adk-remote-a2a-resume'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content: '本轮未在本地安装 `google-adk` 依赖运行 pytest，也未联调真实远端 A2A 服务器；结论基于固定提交 `2b6986a9` 与 `d0cc51ed` 源码与单测静态核对。',
      },
    },
    {
      heading: '演进（T-90-E1）：远程 A2A Agent 每轮克隆，谁复用连接又由谁关闭？',
      body: [
        '工作流每轮克隆 `RemoteA2aAgent` 时，如果每个克隆都重新拉取 AgentCard 并各自新建却没人关闭 HTTP client，很快就会引发连接泄漏和重复握手。提交 `d0cc51ed` 在 `_remote_a2a_agent.py` 与 `test_remote_a2a_agent.py` 中明确了连接与 card 归属：同事件循环下跨轮复用已解析的 AgentCard 与底层客户端，并由原对象统一清理 clone 创建的 client；切换到不同事件循环时另做隔离对照（静态核验，不推导网络重试保证）。',
      ],
      evidence: ['adk-remote-a2a-clone-client', 'test-adk-remote-a2a-clone', 'cleanup'],
    },
    {
      heading: '任务报错后停止消费，生成器如何退出',
      body: [
        '`57f9620d` 验证的是另一个入口。远程任务已经失败并 yield 第一条客户端错误，消费方此时可能停止。遇到请求异常时，代码先设置准备释放标记；若调用者随后 `aclose()` 或注入 `CancelledError`，外层 `except BaseException` 重新清掉该标记并继续传播。`finally` 只有正常离开且 TASK 模式才追加任务完成工具事件与 `end_of_agent`。',
        '完整消费初始化失败的生成器，测试收齐客户端错误、完成工具错误和代理结束，共三条。若在第一条错误处关闭或取消，测试直接检查 `set_agent_state` 没有被调用。发送远端请求失败时也另测了首帧关闭。由此上层区分完整消费后收到的一次控制权释放，与主动停止消费后应自行承担的清理。',
      ],
      evidence: ['a2a-close-body', 'a2a-close-test'],
    },
  ],
  verification: {
    input:
      '固定提交 `2b6986a9` 的 `_workflow_graph_utils.py` 与 `test_workflow_graph_utils.py`：假远程 A2A 转交目标暂停后恢复。 在 `57f9620d` 的任务模式下复核初始化和代理发送错误，并在错误首帧关闭或取消。',
    assertion:
      '远程 A2A 节点启用 `rerun_on_resume`，恢复时重新绑定回调并携带中断回复重新驱动。 完整迭代收到三条事件；在首帧关闭或取消不补写结束状态。',
    result:
      '本轮未在本地安装 `google-adk` 依赖运行 pytest；结论基于固定提交 `2b6986a9fd17a1197e6d88ab1183d87de0a8ae87` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。 新演进仅静态检查异常与生成器夹具，未运行 pytest。',
    limit:
      '未运行本地 pytest，未验证真实跨网 A2A 代理超时或重复投递时的远端幂等性。 未验证远端系统是否收到取消或负责清理远端任务。',
    command: "# 2b6986a9 · 在上游仓库根目录运行\npytest -q tests/unittests/workflow/utils/test_workflow_graph_utils.py -k \"remote_a2a\"",
  },
  invariants: [
    '包含暂停/恢复交互的远程 A2A 转交目标必须在工作流恢复时重入并重绑回调，不得被跳过。',
  ],
  codeExcerpts: [
    {
      title: '通过 sys.modules 延迟识别 RemoteA2aAgent',
      lang: 'python',
      code: `def _is_remote_a2a_agent(node: BaseNode) -> bool:
    for mod_name in _REMOTE_A2A_AGENT_MODULE_NAMES:
        mod = sys.modules.get(mod_name)
        cls = getattr(mod, "RemoteA2aAgent", None) if mod else None
        if cls is not None and isinstance(node, cls):
            return True
    return False`,
      caption: '本站伪代码，提炼 `_workflow_graph_utils.py` 无可选依赖侵入的节点识别方式。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: '2b6986a',
      url: 'https://github.com/google/adk-python/commit/2b6986a9fd17a1197e6d88ab1183d87de0a8ae87',
      change: '在 `_workflow_graph_utils.py` 中为远程 A2A 转交目标启用 `rerun_on_resume`、重绑回调并传递中断回复。',
    },
    {
      date: '2026.12.19',
      ref: 'd0cc51e',
      url: 'https://github.com/google/adk-python/commit/d0cc51ed3d7bce13dada588f21b53c80d57569ec',
      change: '【T-90-E1 演进】梳理远程 A2A Agent 每轮克隆的连接与 AgentCard 复用归属、原对象清理 clone client 及跨事件循环隔离（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 2b6986a9',
      url: 'https://github.com/google/adk-python/commit/2b6986a9fd17a1197e6d88ab1183d87de0a8ae87',
      change: '连接共享原证据指向错误事件和测试辅助函数，已换成解析对象、清理和克隆用例。',
    },
    {
      date: '2026.12.31',
      ref: '57f9620d',
      url: 'https://github.com/google/adk-python/commit/57f9620d12a0e7c7d226e612c63bb99e84868041',
      change: 'T-310 明确错误事件可以是调用者读到的最后一帧，关闭或取消时不会再生成结算事件。',
    },
  ],
  engineeringChecklist: [
    '工作流图引擎恢复暂停态时，把远程代理/跨进程节点标记为可重入，确保恢复回复与回调都能重新接通。',
    '不要把客户端重入驱动当成远端天然幂等——远程 A2A 写操作仍需显式幂等键。',
    '对同一任务分别消费完整错误流、在首条错误处 `aclose()`、注入取消，断言状态写入次数和最终事件。',
  ],
  relatedLessonIds: ['multi-agent-and-harness2', 'agent-loop-protocol'],
  relatedArticleIds: ['google-adk-context-architecture'],
};

export default teardown;
