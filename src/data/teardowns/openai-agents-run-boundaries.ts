import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openai-agents-run-boundaries',
  repo: 'openai/openai-agents-python',
  repoUrl: 'https://github.com/openai/openai-agents-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '2d094f436867dc060d15a02fc4ab1f5143ff73bb',
  analyzedDate: '2026.12',
  sortOrder: 20261209,
  title: 'OpenAI Agents SDK 中，子代理退出会取消父级输入检查吗？',
  subtitle: '父级检查的取消归属与已经批准的操作能否继续',
  difficulty: '专家',
  readMinutes: 2,
  oneLiner: '主代理启动输入检查，同时把工作交给一个作为工具运行的代理。如果子代理先退出，父代理仍需要知道这份输入有没有被拒绝。',
  keyFindings: ['子任务等待父检查时避免取消父任务；已经停止的审批恢复另有派发前检查。', '子任务不会获得处理父级检查生命周期的权限，拒绝结果仍需向上传播。'],
  sourceFiles: [
    {
      path: 'src/agents/run_internal/guardrails.py',
      symbol: 'wait_for_parent_input_guardrails',
      role: '把父级检查传给作为工具运行的代理并屏蔽子级取消',
      id: 'ref-1',
      lines: [36, 75],
    },
    {
      id: 'nonstream-run-cancel',
      commitSha: 'efd5a2db80cca05c4f45d4bc4cc2ec17f5d2e536',
      path: 'src/agents/run_internal/run_cancellation.py',
      symbol: '_Owner',
      lines: [117, 160],
      role: '演进（T-21-E3）：非流式运行协作式停止状态机（`_Owner` / `_Callback` / `_forwarded_stop`），在模型解析、工具发现、应用回调和并发容量等待前检查停止信号。',
    },
    {
      id: 'test-nonstream-run-cancel',
      commitSha: 'efd5a2db80cca05c4f45d4bc4cc2ec17f5d2e536',
      path: 'tests/test_run_cancellation_dispatch.py',
      symbol: 'test_stopped_approval_resume_skips_discovery_and_can_retry',
      lines: [94, 145],
      role: '对照回合接受后、审批恢复发现前、准备阶段应用回调前、发现后归还连接及容量等待中触发 stop 时的阻断、清理与 Runner 再用。',
    },
  ],
  sections: [
    {
      heading: '检查任务归谁管理？',
      body: [
        '调用方把当前检查上下文传入子代理，退出作用域后再恢复原值。子代理等待父级任务时使用 `asyncio.shield`，这样子级取消不会沿等待关系自动取消父级检查。',
        '屏蔽取消不等于忽略拒绝。若父级留下拒绝结果，等待函数会抛出输入护栏异常。',
      ],
      evidence: ['ref-1'],
    },
    {
      heading: '用户已经批准，为什么仍可能没有写操作？',
      body: [
        '另一个提交 `efd5a` 的测试关注恢复入口。用户批准之后，执行器仍可能已经收到停止信号。这时测试先确认事件列表为空，再允许重新尝试。',
        '重新运行后，结果为 ok，写操作只出现一次。审批记录表达了许可，当前执行是否仍应推进需要另行判断。',
      ],
      evidence: ['nonstream-run-cancel', 'test-nonstream-run-cancel'],
    },
  ],
  verification: {
    input: '子级在等待父检查期间取消；另一用例在批准后的恢复处停止。',
    assertion: '子级等待不会直接取消父检查。停止时没有写入，允许重试后只写一次。',
    result: '已在固定版本 2d094f43、efd5a2db 核对 wait_for_parent_input_guardrails、_Owner、test_stopped_approval_resume_skips_discovery_and_can_retry。',
    limit: '本次未运行上游测试。两个版本分别说明父级检查与停止后的恢复，未验证所有第三方工具的取消行为。',
  },
  invariants: ['通过审批不能覆盖已经生效的停止信号。'],
  evolutionLog: [
    {
      date: '2026.12.09',
      ref: '2d094f4',
      url: 'https://github.com/openai/openai-agents-python/commit/2d094f436867dc060d15a02fc4ab1f5143ff73bb',
      change: '首次建立 OpenAI Agents SDK 调度与持久化边界源码拆解：覆盖输入护栏三类门控（PR #6524）与会话持久化快路径（#6249）。',
    },
    {
      date: '2026.12.10',
      ref: '#6524',
      url: 'https://github.com/openai/openai-agents-python/blob/2d094f436867dc060d15a02fc4ab1f5143ff73bb/src/agents/run_internal/run_loop.py#L2188-L2208',
      change: '同一上游版本的内容更正：取消不回滚已发生的外部动作；补上流式下一轮与正式交接的输入裁决门，以及三种合成验收用例。',
    },
    {
      date: '2026.12.15',
      ref: 'PR #6692 (3663006)',
      url: 'https://github.com/openai/openai-agents-python/pull/6692',
      change: '【T-21-E1 演进】暂停恢复时对 shell 与 patch 工具重新校验当前权限规则（区分仍许可、规则改变与明确拒绝），将历史审批状态与恢复后的实际权限判断分开（基于源码与夹具单测静态核验）。',
    },
    {
      date: '2026.12.17',
      ref: '9d839c4 / f7ac2ca',
      url: 'https://github.com/openai/openai-agents-python/commit/f7ac2cad8e334d781edc43ec7e1b7362093242f1',
      change: '【T-21-E2 演进】先在 `9d839c4` 保证记忆入队被取消时沙箱仍释放，再在 `f7ac2ca` 用嵌套 `finally` 保护沙箱清理、computer 释放与 span 收尾，经四阶段取消测试（stub）静态核验。',
    },
    {
      date: '2026.12.19',
      ref: 'efd5a2d',
      url: 'https://github.com/openai/openai-agents-python/commit/efd5a2db80cca05c4f45d4bc4cc2ec17f5d2e536',
      change: '【T-21-E3 演进】`run_cancellation.py` 建立非流式 Runner 协作式停止门控，在模型解析、审批恢复发现、应用回调与容量等待前阻断下一步工作并清理资源以便 Runner 再用；不承诺强杀已在外部运行的工具（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 2d094f43',
      url: 'https://github.com/openai/openai-agents-python/commit/2d094f436867dc060d15a02fc4ab1f5143ff73bb',
      change: '子任务等待父检查时避免取消父任务；已经停止的审批恢复另有派发前检查。',
    },
  ],
  engineeringChecklist: ['在子代理等待期间取消子任务，检查父级检查是否仍在运行。', '停止后恢复已批准操作，观察写入次数，再独立验证正常重试。'],
  relatedLessonIds: ['agent-loop-protocol', 'tools-and-mcp'],
  relatedArticleIds: ['openai-unrolling-codex', 'anthropic-building-effective-agents'],
};

export default teardown;
