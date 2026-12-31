import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agno-response-chain-instructions',
  repo: 'agno-agi/agno',
  repoUrl: 'https://github.com/agno-agi/agno',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'b7c97b9306a6cf95ca568ad628e10f412ddd7cf5',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: 'Agno 通过响应 ID 续写时，为什么还要重新发送系统指令？',
  subtitle: '服务器续写引用与本轮指令、消息阶段是不同信息。',
  domain: '上下文工程',
  mechanisms: ['上下文注入', '事件重放', '协议适配'],
  scenarios: ['历史重复或丢失'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '上一轮模型保存在 resp_first，本轮系统指令多了一条新规则。请求可以只把新增问题和上一轮响应 ID 交给服务器，但当前生效的系统指令仍须显式发送。',
  keyFindings: [
    '有链式配置的推理模型会把可提取的首条系统消息移到 instructions。',
    '未启用续写链时通过输入历史保留消息。',
    '过程说明和最终文本的 phase 会随被保留的助手消息回放。',
  ],
  sourceFiles: [
    {
      id: 'instructions',
      path: 'libs/agno/agno/models/openai/responses.py',
      symbol: '_chained_instructions',
      lines: [133, 163],
      role: '将首条系统消息与请求自定义说明组成本轮 instructions。',
    },
    {
      id: 'wire',
      path: 'libs/agno/tests/unit/models/openai/test_openai_responses_chaining.py',
      symbol: 'test_chained_run_sends_its_own_system_message',
      lines: [90, 146],
      role: '对照链式与普通输入并核更新指令。',
    },
    {
      id: 'phase-replay',
      path: 'libs/agno/agno/models/openai/responses.py',
      commitSha: '5425d6a1497a3f2a8f1b0487f1f53aacc135f8e8',
      symbol: 'assistant_input',
      lines: [813, 840],
      role: '重放助手文字时保留原来存在的 phase。',
    },
    {
      id: 'phase-parse',
      path: 'libs/agno/agno/models/openai/responses.py',
      commitSha: '5425d6a1497a3f2a8f1b0487f1f53aacc135f8e8',
      symbol: 'message_phase',
      lines: [1394, 1471],
      role: '解析最终回答、过程说明和工具调用。',
    },
    {
      id: 'phase-test',
      path: 'libs/agno/tests/unit/models/openai/test_openai_responses_phase.py',
      commitSha: '5425d6a1497a3f2a8f1b0487f1f53aacc135f8e8',
      symbol: 'test_commentary_before_a_tool_call_round_trips',
      lines: [106, 154],
      role: '不启用服务端保存时过程说明与后续工具历史一起往返。',
    },
  ],
  sections: [
    {
      heading: '省掉旧输入，不省掉本轮规则',
      body: [
        '推理模型开启响应链时，连续请求能用上一回复 ID 关联旧输入。Agno 仍从本轮消息单独提取最前的系统文字，与额外的自定义 instructions 合并。测试让第二次请求使用 resp_first，却明确断言第二轮自己的指令和问题。',
        '首条系统消息之后没有内容时，适配器不把它移出输入。未启用链式路径，历史继续进 input，比较请求体即可看到本轮系统消息出现在不同位置。',
      ],
      evidence: ['instructions', 'wire'],
    },
    {
      heading: '过程说明在哪种情况下要回放',
      body: [
        '另一版本区分 checking 这类工具前过程说明与真正的 final_answer。两者同时出现在没有后续工具的返回时，最终输出保留最后的 final_answer；工具前说明则能随工具调用保留。',
        '测试关闭 store，用一条 Checking、一次 lookup 和最终工具结果重建输入。适配器把 Checking 的 commentary 阶段和调用 ID 都留在历史，使下一步仍可区分过程说明与最终答案。',
      ],
      evidence: ['phase-parse', 'phase-replay', 'phase-test'],
    },
  ],
  verification: {
    input: '给同一假模型分别启用、关闭响应链，改变第二轮系统指令。另用带 commentary 的工具调用走本地回放。',
    assertion: '核对 previous_response_id、instructions 与实际 input，确认 commentary 出现在所属调用前，并保留 call_id。',
    result: '两个提交都仅静态核对源码和请求体断言，未运行上游回归。',
    limit: '结论针对对应的 OpenAI Responses 客户端，未对服务端 retention、缓存命中率和所有模型适用性做实测。',
  },
  invariants: [
    '链式请求以本轮 instructions 作为客户端提供的指令。',
    '历史消息有 phase 时需保留其原有语义。',
  ],
  engineeringChecklist: [
    '第二轮只改系统规则，捕获两个请求中的指令、响应链和用户输入。',
    '去掉服务端链并重放工具前的过程说明，核对与工具调用的先后位置。',
  ],
};

export default teardown;
