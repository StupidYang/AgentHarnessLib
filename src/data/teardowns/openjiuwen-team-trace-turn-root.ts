import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openjiuwen-team-trace-turn-root',
  repo: 'openJiuwen-ai/agent-core',
  repoUrl: 'https://github.com/openJiuwen-ai/agent-core',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: 'bd052589218f8eb92ba883f295146d85f3c400b0',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '团队会话没变，openJiuwen 的 trace root 什么时候换？',
  subtitle: '维持会话身份的同时，用是否有活动工作划出真正的新请求。',
  domain: '可观测性',
  mechanisms: ['轨迹记录', '状态机', '资源回收'],
  scenarios: ['排查运行异常'],
  difficulty: '进阶',
  readMinutes: 8,
  oneLiner: '组内交互都落在同一个 `session_id`。用户先发起任务，运行中发来补充，再回答队友的审批问题。若每条入站消息都换一个根 span，这一次任务会被拆成多条 trace。若永远沿用旧根，真正的新任务又会带上上一请求的身份。',
  keyFindings: [
    '是否轮换考虑请求身份，还检查成员、审批、工作台和后台运行是否已安静。',
    '确认新轮后等同会话先结束上一根，再用新路由信息建立根。',
    '团队长期工作有独立活动检测，待完成的后台运行或权限交互会阻止 idle 路径提前收根。',
    '结束回调使用 OTel 稳定 span 键移除活动引用，迟到的旧 span 不能清掉重试的索引。',
  ],
  sourceFiles: [
    {
      id: 'quiescence',
      path: 'openjiuwen/core/runner/team_runner.py',
      symbol: '_team_turn_is_quiescent',
      lines: [707, 795],
      role: '交互入口结合当前请求和活动工作来决定是否旋转根 span。',
    },
    {
      id: 'rotate',
      path: 'openjiuwen/agent_teams/observability/setup.py',
      symbol: 'ensure_team_root',
      lines: [127, 169],
      role: '发现匹配会话已有 root 时选择复用或轮换。',
    },
    {
      id: 'flush',
      path: 'openjiuwen/agent_teams/observability/setup.py',
      symbol: 'finalize_team_trace',
      lines: [172, 194],
      role: '结束 Team 监控 spans 和 root，按选项刷新 provider。',
    },
    {
      id: 'route-test',
      path: 'tests/unit_tests/agent_teams/observability/test_team_trace_identity.py',
      symbol: 'test_team_root_consumes_session_messaging_route',
      lines: [112, 129],
      role: '检查 exporter 中请求 ID、用户 ID 和会话 ID 各自归属。',
    },
    {
      id: 'turn-test',
      path: 'tests/unit_tests/agent_teams/observability/test_team_trace_identity.py',
      symbol: 'test_interact_rotates_only_when_a_new_turn_starts',
      lines: [368, 448],
      role: '在运行、队友忙、审批待答和真正新轮之间对照。',
    },
    {
      id: 'idle-test',
      path: 'tests/unit_tests/agent_teams/observability/test_team_trace_identity.py',
      symbol: 'test_team_idle_keeps_the_root_while_background_runs_are_active',
      lines: [881, 942],
      role: '空闲、后台仍有运行和审批待答分别检查根是否结束。',
    },
    {
      id: 'otel-span-key',
      path: 'openjiuwen/extensions/observability/span_context.py',
      commitSha: 'd2b49f3e26708d741564afbba39d070c065b0b3b',
      symbol: '_span_key',
      lines: [94, 103],
      role: '两种 OTel span 表示的稳定身份',
    },
    {
      id: 'otel-end-cleanup',
      path: 'openjiuwen/extensions/observability/span_context.py',
      commitSha: 'd2b49f3e26708d741564afbba39d070c065b0b3b',
      symbol: '_remove_llm_index',
      lines: [145, 217],
      role: '按 span 键清除活动记录并保护新绑定',
    },
    {
      id: 'otel-index-test',
      path: 'tests/unit_tests/extensions/observability/test_span_context.py',
      commitSha: 'd2b49f3e26708d741564afbba39d070c065b0b3b',
      symbol: 'test_llm_end_releases_indexes_and_spares_retry',
      lines: [367, 424],
      role: 'SDK 的 ReadableSpan 回调及迟到的重试场景',
    },
  ],
  sections: [
    {
      heading: '真正的新轮才能关闭旧根',
      body: [
        '团队在同一个会话里处理请求 A，随后有一条带新网关请求 ID 的交互到达。Runner 首先验证当前团队运行时仍属于该会话。同一个非空请求 ID 继续复用 A 的根跨度。若两个 ID 未形成相同的明确对应，就去查组长及队友的待审批、运行状态、任务板和后台任务。检查报错也保留旧根。',
        '夹具改变网关请求 ID，依次让组长仍运行、队友尚忙、审批等待。三种情况下读取到的仍是相同根对象。只有下一条在空闲状态下确认开始新轮的请求改变根对象，这时上一根已经停止记录。',
      ],
      evidence: ['quiescence', 'turn-test'],
    },
    {
      heading: '用 exporter 查看谁归属哪条请求',
      body: [
        '旧根属于当前团队时，先结束会话关联的监控跨度与旧根，默认推动 provider 刷新，再用入站消息创建新跨度。如果旧根属于另一团队，创建函数保留它，避免关闭另一团队的观测状态。测试直接观察 exporter 里的属性，同一会话 ID 对应整段会话，具体网关请求与终端用户则来自入站路由。',
        '空闲检测还有自己的一条结束路径。纯空闲会结束并移除根。若后台有活动，或权限交互正在等待，测试确认同一根仍在记录。这样用户已经收到阶段答复、团队还在后台工作时，后续活动仍能关联当前任务。',
      ],
      evidence: ['rotate', 'flush', 'route-test', 'idle-test'],
    },
    {
      heading: '根 span 还活着，已结束的子 span 可以先释放',
      body: [
        '另一个提交修订的是 OTel 活动记录。开始回调收到能录制的 Span，结束回调则拿到另一个 ReadableSpan。跟踪器按 `(trace_id, span_id)` 删除活动引用，所以长时间打开的根 span 不必保留所有已结束的子 span。测试在同一根下结束 500 个子 span，确认弱引用全被回收。',
        '模型调用重试可以复用 `call_id`。旧 span 迟到结束时，只有映射还指向自己的 span 键才删除，不会误清新的尝试。',
      ],
      evidence: ['otel-span-key', 'otel-end-cleanup', 'otel-index-test'],
    },
  ],
  verification: {
    input: "基准在同一 Team 会话改变网关请求 ID，模拟组长运行、队友忙、审批待答和完全空闲，用内存 exporter 读取跨度。续版在一个长寿命 root 下结束 500 个子 span，并让旧重试回调迟到。",
    assertion: "基准忙碌与后台待批保留同一 root，空闲新轮更换 root 并结束旧 root。续版 500 个已结束子 span 的弱引用可回收，旧结束回调后相同 call ID 仍能查到新的重试 span。",
    result: "静态对照基准轮换和内存 exporter 断言，以及续版 SDK 回调与引用释放用例。",
    limit: "未运行上游测试。未验证生产上报延迟、采样、跨进程传播或生产并发内存曲线。",
    command: "# bd052589 · 在上游仓库根目录运行\npytest -q tests/unit_tests/agent_teams/observability/test_team_trace_identity.py",
  },
  invariants: [
    '同一会话的不同请求 ID 只有达到新轮条件时才触发交互根轮换。',
    '存在后台运行或待处理权限中断时，普通 idle 通知不足以结束当前根。',
  ],
  evolutionLog: [
    {
      date: '2026.12.31',
      ref: 'd2b49f3e',
      url: 'https://github.com/openJiuwen-ai/agent-core/commit/d2b49f3e26708d741564afbba39d070c065b0b3b',
      change: '补充 OTel recording/readable span 的稳定键清理和同一 LLM call ID 的重试保护。',
    },
  ],
  engineeringChecklist: [
    '用两个不同用户请求与一个中途回复检查 exporter，依次比对根 trace ID、会话 ID、请求 ID 和用户 ID。',
    '在组长空闲但后台 Agent 尚未完成时触发 idle，检查后续 span 是否仍可挂接原入口。',
    '在根 span 仍开启时验证已结束子 span 不再受跟踪器强引用。',
    '给相同调用 ID 注册新 span，延迟旧 span 的结束回调。',
  ],
};

export default teardown;
