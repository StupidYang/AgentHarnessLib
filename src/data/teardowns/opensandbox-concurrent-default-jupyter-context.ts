import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'opensandbox-concurrent-default-jupyter-context',
  repo: 'opensandbox-group/OpenSandbox',
  repoUrl: 'https://github.com/opensandbox-group/OpenSandbox',
  language: 'Go',
  subsystem: 'sandbox',
  commitSha: '9f8a77b58440da7124d2077dcb70918aa1930308',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: '两个首个 Jupyter 请求并发时，OpenSandbox 最终保留哪个会话？',
  subtitle: '把外部会话创建和默认身份发布拆成两步',
  domain: '沙箱与运行环境',
  mechanisms: ['并发控制', '补偿清理'],
  scenarios: ['环境启动或退出', '并发写入冲突'],
  difficulty: '专家',
  readMinutes: 7,
  oneLiner: 'Python 的默认执行上下文为空，两条请求都读到缺失。两次慢速 Jupyter 请求可以并行创建两个 session，控制器需要只发布一个默认身份，并处理另一份已经在远端创建的资源。',
  keyFindings: [
    '早期检查可跳过已有默认会话，但冷请求在锁外分别创建候选。',
    '在语言级默认映射写入前持锁复查。失败的发布者不登记自己的 kernel，并清理刚创建的 session。',
    '测试用门闩迫使两次创建均发生，最终列表与模拟 Jupyter 服务只留同一获胜 session。',
  ],
  sourceFiles: [
    {
      id: 'default-create',
      path: 'components/execd/pkg/runtime/context.go',
      symbol: 'createDefaultLanguageJupyterContext',
      lines: [146, 172],
      role: '冷请求初始化候选，输掉发布竞争后删除自己的 session',
    },
    {
      id: 'publish-default',
      path: 'components/execd/pkg/runtime/context.go',
      symbol: 'storeDefaultJupyterKernel',
      lines: [270, 282],
      role: '持锁复查语言映射再同步写入',
    },
    {
      id: 'concurrent-sessions-test',
      path: 'components/execd/pkg/runtime/context_test.go',
      symbol: 'TestConcurrentStatelessRequestsShareOneDefaultContext',
      lines: [568, 627],
      role: '制造两个外部创建，核对双方均收敛为同一个 session',
    },
  ],
  sections: [
    {
      heading: '不能用第一次读到为空决定最后谁是默认',
      body: [
        '同一个进程中的两个请求都通过 getDefaultLanguageSession 空检查，再用 Jupyter API 创建候选。两次远程创建可以先后完成，完成顺序决定谁先进入提交检查。storeDefaultJupyterKernel 持控制器的锁重查该语言，如果还空，先注册 kernel，再保存语言到 session 的默认映射。若其他请求已提交，本次直接返回 false。调用者按候选自己的 session ID 发 DeleteSession，删除错误只记录告警。',
        '这种设计允许初始化重叠，避免在默认映射锁内等待远程服务。它承诺一个已发布的默认身份。外部删除失败时，未发布的候选仍可能存活，成功返回的请求不等同两份远端创建都已回收。',
      ],
      evidence: [
        'default-create',
        'publish-default',
      ],
    },
    {
      heading: '测试要等两个创建都到达才放行',
      body: [
        '模拟 Jupyter 的 POST /api/sessions 每次生成不同 session ID，并在两次都收到前不返回。测试直接并发调用 createDefaultLanguageJupyterContext，两次初始化均返回 nil，再从控制器的语言列表取默认上下文。断言此时控制器只列出一项，并且模拟服务只剩这个 ID。夹具给两个 session 返回相同的假 kernel ID，所以证据最直接的落点是 session 生命周期。',
      ],
      evidence: [
        'concurrent-sessions-test',
      ],
    },
  ],
  verification: {
    input: '两次相同语言的首次请求，双方在 fake Jupyter 都完成创建后才允许继续。',
    assertion: '两次调用成功，控制器和模拟 Jupyter 都只保留默认 session。',
    result: '仅静态核对固定版实现和并发夹具，未执行测试。',
    limit: '单进程验证 session 归属，未启动真实 Jupyter kernel 或故障清理服务。',
  },
  invariants: [
    '同语言默认映射只在锁内为空时写入。',
    '落败的候选按自己的 session ID 被尝试清理。',
  ],
  engineeringChecklist: [
    '测试先等两个创建调用到齐，再按身份对照 API 列表与控制器。',
    '额外注入输家删除失败，分别观察成功默认记录、残留会话和告警。',
  ],
};

export default article;
