import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'ms-agent-framework-provider-terminal-tool-fence',
  repo: 'microsoft/agent-framework',
  repoUrl: 'https://github.com/microsoft/agent-framework',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '96af0327d8ab2fbf4597ccd8271c397b44cbf536',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: '工具参数已经齐全，为什么还要等模型终态',
  subtitle: 'Microsoft Agent Framework 的 Bedrock 工具执行门槛',
  domain: '工具调用',
  mechanisms: ['终止条件', '结果校验'],
  scenarios: ['流式输出不完整', '判断任务是否完成'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '流式模型可以先完整输出本地工具调用，最后再用 stop reason 宣告本次结果失效。Bedrock adapter 需要把这个拒绝传到本地执行边界。',
  keyFindings: ['流式路径记录是否发出本地函数调用，并在 `messageStop` 检查失效结果。', '一次性路径直接核对响应中的调用与结束原因，两个入口的测试都验证工具执行次数为零。'],
  sourceFiles: [
    {
      id: 'stop',
      path: 'python/packages/bedrock/agent_framework_bedrock/_chat_client.py',
      symbol: '_raise_for_invalidating_stop_reason',
      lines: [237, 257],
      role: '本地调用筛选与失效结束原因',
    },
    {
      id: 'stream',
      path: 'python/packages/bedrock/agent_framework_bedrock/_chat_client.py',
      symbol: '_inner_get_response',
      lines: [420, 453],
      role: '流式记忆与终态校验',
    },
    {
      id: 'single',
      path: 'python/packages/bedrock/agent_framework_bedrock/_chat_client.py',
      symbol: '_process_converse_response',
      lines: [801, 821],
      role: '完整响应预判执行资格',
    },
    {
      id: 'tested',
      path: 'python/packages/bedrock/tests/test_bedrock_client.py',
      symbol: 'test_invalidating_stop_reason_does_not_run_local_tool',
      lines: [1385, 1415],
      role: '工具有副作用夹具双入口',
    },
  ],
  sections: [
    {
      heading: '可解析的工具参数还缺哪一步',
      body: [
        'Bedrock 流中先给出一个可读的本地工具调用，具体值已经能解析。过一会儿 `messageStop` 才说模型输出被安全过滤或工具结构损坏。适配器在见到本地、非信息性调用后记录标记，抵达终态检查失败就抛 `ResponseInvalidatedException`。',
        '完整响应路径同时拿到所有内容块和 stop reason，直接在返回 `ChatResponse` 前做相同判定。两条路径对上层提供一致的拒绝信号。流中已经见到的中间块可以展示，调用执行器需要等流完成。',
      ],
      evidence: ['stop', 'stream', 'single'],
    },
    {
      heading: '验证副作用比只看异常更直接',
      body: [
        '夹具把一个免审批的 `send_email` 注册为本地工具，工具实现仅向列表记收件人。假的 Bedrock 先返回工具调用块，分别以 `guardrail_intervened` 等四种原因停下。一次性响应和流最终结果都抛失效异常，记录列表为空，模型只被请求一次。',
        '这里的准入保护本地函数，已在供应商侧执行的 hosted tool 是另一条边界。自动重试也要看响应抛错前调用是否在本地真正开始。',
      ],
      evidence: ['tested'],
    },
  ],
  verification: {
    input: 'Bedrock 给可解析的假邮件工具调用，随后报告 guardrail、内容过滤或格式损坏。',
    assertion: '流式与非流式均抛出 `ResponseInvalidatedException`，本地执行次数为零。',
    result: '仅静态核对固定提交的源码与测试断言，未本地执行。核对四种失效终态、两种响应路径及工具计数。',
    limit: '静态核读适配器和模拟 Runtime 测试，未连接 AWS 或投递实际邮件。',
  },
  invariants: ['工具调用结构有效与模型批准本轮输出有各自的检查。'],
  engineeringChecklist: ['消费流到完成后才把本地工具放进副作用队列。', '在夹具里观察工具执行计数、模型请求计数和终态异常。'],
};

export default teardown;
