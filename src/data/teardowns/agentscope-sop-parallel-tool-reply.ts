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
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '执行者同时要求人工批准和外部查询。查询先回来，执行者说“还在等”。此时 SOP 应保留同一次尝试，等审批回执到账后再判断有没有交付。若恢复流随后明确结束且始终没有结构化交付，这一次尝试才会失败。',
  keyFindings: [
    '工具请求可以在同一次回复里分批返回，部分答复后的 `AWAITING` 仍属于原尝试。',
    '等待时过滤临时等待消息，继续对外转发进度和中间件事件。',
    '收到匹配回复的终止事件后，步骤依据实际 handover 或 verdict 结算。',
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
  ],
  verification: {
    input: '复用上游假参与者，分别让执行者和复核者接收两个分批回执，再让恢复流只产生进度和终止事件。',
    assertion: '首个回执后序列化状态保持等待，最后一个回执后结算；无 handover 的已结束尝试用尽预算后失败。',
    result: '仅静态核对固定提交的实现及脚本化测试断言，未在本地运行。',
    limit: '夹具预置参与者事件，不证明底层工具执行去重、实际服务交付顺序或模型一定输出结构化数据。',
    command: '在该提交的 agentscope 仓库准备测试依赖后执行 `pytest -q tests/sop_engine_test.py -k \'parallel_requests or resumed_reply_can_end\'`。',
  },
  invariants: [
    '分批回执传给原来暂停的参与者，等待过程中不会增加一次已结算尝试。',
    '匹配回复的终止事件本身足以结束等待，随后按是否有结构化结果结算。',
  ],
  engineeringChecklist: [
    '对照参与者已发两个请求、回一个和回完后的序列化状态，确认未多产一条复核记录。',
    '用别的回复 ID 发送结束事件，检查当前步骤仍由自己的回复收尾。',
  ],
};

export default teardown;
