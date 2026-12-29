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
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '组内交互都落在同一个 `session_id`。用户先发起任务，运行中发来补充，再回答队友的审批问题。若每条入站消息都换一个根 span，这一次任务会被拆成多条 trace。若永远沿用旧根，真正的新任务又会带上上一请求的身份。',
  keyFindings: [
    '是否轮换考虑请求身份，还检查成员、审批、工作台和后台运行是否已安静。',
    '确认新轮后等同会话先结束上一根，再用新路由信息建立根。',
    '团队长期工作有独立活动检测，待完成的后台运行或权限交互会阻止 idle 路径提前收根。',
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
  ],
  verification: {
    input: '模拟同一 Team 会话再次接收不同请求，分别建立运行中、队友忙、审批待答和完全空闲场景，并用内存 exporter 查看 spans。',
    assertion: '忙碌时复用同一个根，空闲后的新请求替换根并结束旧 root。后台活动和待批权限使 idle 收尾保留 root。',
    result: '仅静态核对固定版本的轮换、交互门和回归断言，未本地运行。',
    limit: '内存 exporter 检查过本地 Span 生命周期和路由属性，真实上报延迟、链路采样以及不同进程传播不在覆盖内。',
    command: '在对应 agent-core 版本运行 `pytest -q tests/unit_tests/agent_teams/observability/test_team_trace_identity.py`。',
  },
  invariants: [
    '同一会话的不同请求 ID 只有达到新轮条件时才触发交互根轮换。',
    '存在后台运行或待处理权限中断时，普通 idle 通知不足以结束当前根。',
  ],
  engineeringChecklist: [
    '用两个不同用户请求与一个中途回复检查 exporter，依次比对根 trace ID、会话 ID、请求 ID 和用户 ID。',
    '在组长空闲但后台 Agent 尚未完成时触发 idle，检查后续 span 是否仍可挂接原入口。',
  ],
};

export default teardown;
