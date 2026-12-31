import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentscope-first-chunk-stream-retry',
  repo: 'agentscope-ai/agentscope',
  repoUrl: 'https://github.com/agentscope-ai/agentscope',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '2a90222cb10d83412b27f3aa575a4971fe6ef7b0',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: 'AgentScope 流式模型失败，首个数据块之后还能换模型吗？',
  subtitle: '分开处理首块前重试、消费者退出和末块缺失。',
  domain: '模型路由',
  mechanisms: ['模型回退', '重试与退避', '资源回收'],
  scenarios: ['模型选择与切换', '模型请求失败'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '模型先发响应已创建，随后报失败，一条文本都没交给 Agent。这时可以在关闭原响应后重试。如果已经交出一个数据块，新的模型再从同一提示生成就会接到已经公开的前缀后面。',
  keyFindings: [
    '回退包装只有首块前可以将异常交回尝试生成器。',
    '已经交出首块时，关流负责释放派生流水线，不再触发回退。',
    '流自然结束却没有最后一块，在回合层仍然属于失败。',
  ],
  sourceFiles: [
    {
      id: 'open',
      path: 'src/agentscope/agent/_agent.py',
      symbol: '_model_attempts',
      lines: [4221, 4257],
      role: '显式保留模型尝试生成器来处理首块失败。',
    },
    {
      id: 'first',
      path: 'src/agentscope/agent/_utils.py',
      symbol: '_recover_model_stream',
      lines: [78, 120],
      role: '首块前可换尝试，首块后继续消费原流。',
    },
    {
      id: 'retry',
      path: 'tests/model_openai_response_test.py',
      symbol: 'test_retry_before_first_delta',
      lines: [1290, 1329],
      role: '失败响应关闭后同一模型第二次请求，关替代流也释放响应。',
    },
    {
      id: 'close',
      path: 'tests/middleware_test.py',
      commitSha: 'fb7474c34028e7149cf0dadecb12d9167dce4b45',
      symbol: 'test_closing_a_reply_cleans_up_each_layer_once',
      lines: [1545, 1581],
      role: '有透传中间件时关闭回复核清理一次。',
    },
    {
      id: 'last',
      path: 'src/agentscope/agent/_agent.py',
      commitSha: '46145ea7d99019d53c2069f57f7a94e12bfab2c0',
      symbol: 'is_last',
      lines: [1962, 2080],
      role: '后续回合实现缺少终态时明确失败。',
    },
  ],
  sections: [
    {
      heading: '连接已打开，和首块已交付之间隔着什么？',
      body: [
        '测试送出 response.created 后立即报错。直到调用方拉第一个数据块，首个流才失败，旧 HTTP 流退出，重试后读到 ok。配置的是同一模型一次重试，而实现还可在该预算用尽后选择备用模型。',
        '包装在第一次 anext 上有专门的异常处理。拿到首块并对外 yield 之后，后续读错误沿当前流传播。这里的阈值是 ChatResponse 数据块，不能用用户界面上有没有显示字符来替代。',
      ],
      evidence: ['open', 'first', 'retry'],
    },
    {
      heading: '能关闭流，也要识别没收到正式结束',
      body: [
        '消费者提前退出时只需关闭派生流并等待资源清理。另一版本的测试在回复开始后关闭，内层、中层和外层分别完成一次清理。',
        '继续消费却在终态之前耗尽流则是不同问题。回合层用最后一块的 is_last 判断是否有完成回复。没有最后一块会失败。该判断不把已经暴露的部分输出变成可重试的空响应。',
      ],
      evidence: ['first', 'close', 'last'],
    },
  ],
  verification: {
    input: '初次 Responses 流只发创建事件然后失败，第二次成功发 ok；另给有多层流的回复提前关流。',
    assertion: '第二次模型请求发生前第一条流已经退出，显式关流会关闭仍活跃的响应，后续版本无终态按错误处理。',
    result: '静态核对三个提交的实现和对应单测，未执行上游测试。',
    limit: '首块之后的边界来自包装源码；这些例子没有接入真实模型、浏览器或传输链路。',
  },
  invariants: [
    '回退包装不能为已交出首块的当前流重开生成。',
    '模型流要等明确的最后一块才能认为完成。',
  ],
  engineeringChecklist: [
    '分别在首个 chunk 前、后和终态前断开，采集模型请求次数、已交付块与释放。',
    '提早关外层回复时分别统计各 middleware 的清理次数。',
  ],
};

export default teardown;
