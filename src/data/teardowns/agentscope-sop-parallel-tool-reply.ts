import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentscope-sop-parallel-tool-reply',
  repo: 'agentscope-ai/agentscope',
  repoUrl: 'https://github.com/agentscope-ai/agentscope',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'e2940e5d34236ddd3496c138f4453aa3f688ae92',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '并行工具只回了一笔，AgentScope 的 SOP 步骤何时继续？',
  subtitle: '用同一条回复中的审批与外部执行，还原执行者和复核者之间的暂停边界。',
  domain: '多智能体协作',
  mechanisms: ['调用配对', '状态机', '取消传播'],
  scenarios: ['审批后继续执行', '工具回执丢失'],
  difficulty: '进阶',
  readMinutes: 8,
  oneLiner: '执行者同时要求人工批准和外部查询。查询先回来，执行者说“还在等”。此时 SOP 应保留同一次尝试，等审批回执到账后再判断有没有交付。若恢复流随后明确结束且始终没有结构化交付，这一次尝试才会失败。',
  keyFindings: [
    '工具请求可以在同一次回复里分批返回，部分答复后的 `AWAITING` 仍属于原尝试。',
    '等待时过滤临时等待消息，继续对外转发进度和中间件事件。',
    '收到匹配回复的终止事件后，步骤依据实际 handover 或 verdict 结算。',
    '参与者能以内层中断消息结束时，SOP 仍停止该次派发，避免误提交或在同次调用自动重试。',
  ],
  sourceFiles: [
    {
      id: 'reply-routing',
      path: 'src/agentscope/sop/_schema.py',
      symbol: 'reply_stream',
      lines: [230, 320],
      role: '根据是否已有交付决定执行或复核，未交付或无裁决时记失败。',
    },
    {
      id: 'pause',
      path: 'src/agentscope/sop/_schema.py',
      symbol: '_participant_reply',
      lines: [328, 388],
      role: '转发请求并区分回复未结束、匹配回复的结束事件和普通等待提示。',
    },
    {
      id: 'split',
      path: 'tests/sop_engine_test.py',
      symbol: 'test_parallel_requests_can_be_answered_separately',
      lines: [583, 716],
      role: '执行和复核分别覆盖外部结果先回、审批后回，以及不同进度尾事件。',
    },
    {
      id: 'interrupt-test',
      path: 'tests/sop_engine_test.py',
      symbol: 'test_an_interrupt_abandons_the_attempt_without_charging_it',
      lines: [852, 917],
      role: '断言中止由参与者消费，步骤返回 PENDING 且不记录验证失败。',
    },
    {
      id: 'no-final',
      path: 'tests/sop_engine_test.py',
      symbol: 'test_resumed_reply_can_end_without_a_final_message',
      lines: [536, 580],
      role: '有进度但无结构化交付时，在回复终止事件后结算失败。',
    },
    {
      id: 'participant-interrupt',
      path: 'src/agentscope/sop/_engine.py',
      commitSha: 'be8e76641836d43badeb96ade4142f6b994bc25a',
      symbol: 'interrupting',
      lines: [149, 185],
      role: '识别参与者中断，报告步骤结束后停止派发',
    },
    {
      id: 'participant-test',
      path: 'tests/pipeline_cancellation_test.py',
      commitSha: 'be8e76641836d43badeb96ade4142f6b994bc25a',
      symbol: 'test_sop_cancellation_abandons_executor_or_verifier',
      lines: [108, 164],
      role: '执行者和核验者分别覆盖两种取消传播',
    },
  ],
  sections: [
    {
      heading: '先完成外部查询',
      body: [
        '假执行者发出审批请求和 `call-2` 外部执行请求，两条共享一个 `reply_id`。SOP 收到任一种请求就将步骤置为 `AWAITING`，并继续读参与者的流，因此第二条请求仍然能送达调用方。',
        '调用方只回 `call-2` 的结果。输入携带的回复 ID 继续标定同一条回复。若参与者没有重发请求，只留下没有完成原因的等待消息，适配层保留 `AWAITING` 并从缓冲尾部略过这一条等待消息。这个状态的序列化结果与上一次暂停相同。',
      ],
      evidence: ['pause', 'split'],
    },
    {
      heading: '等到结束再结算',
      body: [
        '执行者暂停时没有 submission，恢复输入交给执行者。复核者暂停时已有 submission，恢复输入继续交给复核者。成功收完以后，执行者产出 handover，复核者产出 verdict。夹具对两种角色都断言实际收到的恢复输入顺序。',
        '只回答外部查询后出现其他 reply ID 的结束事件时，步骤继续等待原审批。把下一次回复改成进度消息和同一 ID 的结束事件 `EXCEED_MAX_ITERS`，等待真正结束。由于没有 handover，只有一次尝试额度的步骤进入 `FAILED`，失败记录明确缺少结构化交付。如果用户改为发送中断，执行器关闭当前参与者的回复，清空 submission 并回到 `PENDING`，这次中止不扣尝试。',
      ],
      evidence: ['pause', 'reply-routing', 'split', 'no-final', 'interrupt-test'],
    },
    {
      heading: '本次执行取消后，下一步骤还没有交付物',
      body: [
        '模型在执行者或核验者中阻塞时，取消可以直接抛出，也可以由 Agent 消化后返回 interrupted 消息。SOP 引擎在流中识别后一种结果并立即停止该次派发。测试断言本步骤仍为 pending，没有填 submission 或核验结果，后续发布步骤也没有被调用。',
        '下一条显式 Retry 可以重新执行这次被放弃的尝试，成功才形成新的核验结果。这样核验者拒绝与执行者被中途取消保留不同的后续动作。',
      ],
      evidence: ['participant-interrupt', 'participant-test'],
    },
  ],
  verification: {
    input: "基准让执行者和复核者分批收到同一回复的两个回执，再让恢复流只产生进度及终止事件。续版分别在两种角色中直接抛取消或返回 interrupted。",
    assertion: "首个回执后仍是相同 AWAITING 序列化状态，最后一个回执后才结算。没有 handover 的结束流耗尽尝试后失败。续版取消还原为 pending，无 submission 或核验结果，下一步调用数为零；显式 Retry 成功后才形成核验记录。",
    result: "静态核对固定版执行和复核两条路由，以及并行回执、耗尽预算和取消回归。",
    limit: "未执行 pytest。参与者事件由夹具预置，未验证真实工具去重、交付顺序或回执与取消同时到达。",
    command: "# e2940e5d · 在上游仓库根目录运行\npytest -q tests/sop_engine_test.py -k 'parallel_requests or resumed_reply_can_end'",
  },
  invariants: [
    '分批回执传给原来暂停的参与者，等待过程中不会增加一次已结算尝试。',
    '匹配回复的终止事件本身足以结束等待，随后按是否有结构化结果结算。',
  ],
  evolutionLog: [
    {
      date: '2026.12.31',
      ref: 'be8e7664',
      url: 'https://github.com/agentscope-ai/agentscope/commit/be8e76641836d43badeb96ade4142f6b994bc25a',
      change: '补充执行者或核验者中途取消时的 SOP 结算，覆盖异常和中断消息两条路径。',
    },
  ],
  engineeringChecklist: [
    '对照参与者已发两个请求、回一个和回完后的序列化状态，确认未多产一条复核记录。',
    '用别的回复 ID 发送结束事件，检查当前步骤仍由自己的回复收尾。',
    '分别取消 executor 与 verifier，并检查下一步骤模型调用数和现有核验数组。',
  ],
};

export default teardown;
