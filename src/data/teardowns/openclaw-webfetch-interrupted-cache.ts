import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-webfetch-interrupted-cache',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'retrieval',
  commitSha: 'd913269dad9c8eebd759b09ab9c823860bec7bd1',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: 'OpenClaw 让中途断掉的 web_fetch 可以重新读取',
  subtitle: '把已收到的内容交给当前调用，按响应来源决定是否进入缓存',
  domain: '工具调用',
  mechanisms: ['缓存复用', '结果校验'],
  scenarios: ['流式输出不完整', '工具不可用'],
  difficulty: '入门',
  readMinutes: 3,
  oneLiner: 'web_fetch 读到 CSV 一半时连接中断。当前工具调用还能返回已有的行，但下一次不能从缓存读到同一份半截内容。',
  keyFindings: [
    '读取流可返回截断的前缀，并把流故障标志传给负责缓存的工具层。',
    '回归测试的三次调用分别得到截断结果、完整下载和缓存命中。',
  ],
  sourceFiles: [
    {
      id: 'read',
      path: 'src/agents/tools/web-shared.ts',
      symbol: 'readResponseBytes',
      lines: [177, 220],
      role: '区分读流故障和正常预算截断',
    },
    {
      id: 'publish',
      path: 'src/agents/tools/web-fetch.ts',
      symbol: 'directReadInterrupted',
      lines: [892, 930],
      role: '不发布读取中断的工具缓存',
    },
    {
      id: 'case',
      path: 'src/agents/tools/web-tools.fetch.test.ts',
      symbol: 'books,12',
      lines: [244, 265],
      role: '连续拿到半截、完整结果与缓存结果',
    },
    {
      id: 'byte-cap',
      path: 'src/agents/tools/web-tools.fetch.test.ts',
      symbol: 'returns the rest of a cached page',
      lines: [267, 275],
      role: '达到字节预算的正常截断有独立缓存对照',
    },
  ],
  sections: [
    {
      heading: '连接断掉后仍能用已收到的表格前缀',
      body: [
        '第一次工具调用在读取 CSV 中途遇到流错误。读取器保留已有字节，标记 truncated 和 interrupted，继续交给上层解码。测试中的数据只剩 books,12，工具响应同时暴露截断状态。',
        '正常达到字节预算也会显示截断。相邻回归给 40,000 字节的页面设 32,000 上限，第二次同上限访问时仍命中缓存。把上限提到 64,000 后可以读足 40,000。这样能验证底层流异常和正常达到上限是两条不同判定。',
      ],
      evidence: [
        'read',
        'case',
        'byte-cap',
      ],
    },
    {
      heading: '下一次工具调用重新请求服务端',
      body: [
        '缓存读取和写入在工具层。生成结果后，如果本次直接读取遇到流故障，就跳过缓存写入，同一 URL 下次仍会访问服务端。用例第二次拿到多一行 pens,18 的完整结果，第三次带 cached 标记，mock 网络总共只有两次调用。',
      ],
      evidence: [
        'publish',
        'case',
      ],
    },
  ],
  verification: {
    input: '同一工具配置连续访问同一 CSV，第一次中断，第二次完整响应。另准备 40,000 字节的完整页面，用 32,000 与 64,000 字节上限访问。',
    assertion: '首个响应截断，第二个能看见新增行，第三个命中缓存，共两次网络调用。正常预算截断可以命中相同缓存，放宽预算后仍能读取完整页面。',
    result: '静态核对读取、写缓存判定与三次回归调用。',
    limit: '未运行测试，示例采用测试流而非线上不稳定连接。',
  },
  invariants: [
    '一次读取故障留下的前缀不会替换后续 web_fetch 的正常抓取结果。',
  ],
  engineeringChecklist: [
    '回归需要第二次真实下载成功，随后再验证完整内容可以命中缓存。',
    '用不同输入分别覆盖读取错误与可预期的预算截断。',
  ],
};

export default teardown;
