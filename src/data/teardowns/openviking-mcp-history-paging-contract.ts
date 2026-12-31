import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openviking-mcp-history-paging-contract',
  repo: 'volcengine/OpenViking',
  repoUrl: 'https://github.com/volcengine/OpenViking',
  language: 'JavaScript',
  subsystem: 'runtime-protocol',
  commitSha: '5c9200bf5977bcf2b12c239d5b09deea7eb257df',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: 'OpenViking 历史检索读到一半，会话变了还能接着翻吗？',
  subtitle: 'MCP 游标如何固定请求、复用批次结果和推进字符偏移',
  domain: '检索与RAG',
  mechanisms: ['协议适配', '版本校验', '身份绑定'],
  scenarios: ['历史重复或丢失', '检索结果不准'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '第一次搜出一段包含引号、损坏日志和表情的历史。客户端拿游标读第二页时，要知道自己还在读原来那批结果。',
  keyFindings: [
    '游标将任务、原检索参数、当前会话批次与已序列化正文绑在一起。',
    'MCP 文本首行是分页元数据，首个换行后的正文片段可原样累计。',
    '长度和偏移按 UTF-16 代码单元算，切页时仍保持代理对完整。',
  ],
  sourceFiles: [
    {
      id: 'lookup',
      path: 'superagent/packages/daemon/src/actions/ov-history.mjs',
      symbol: 'async read',
      lines: [56, 103],
      role: '核对会话绑定、游标所属任务与原请求参数，复用当前批正文。',
    },
    {
      id: 'slice',
      path: 'superagent/packages/daemon/src/actions/ov-history.mjs',
      symbol: 'text.codePointAt',
      lines: [104, 113],
      role: '调整页尾代理对，区分同批后续偏移和新批归零。',
    },
    {
      id: 'cursor-store',
      path: 'superagent/packages/daemon/src/actions/ov-history.mjs',
      symbol: 'remember',
      lines: [42, 54],
      role: '限制遗留游标数和缓存正文大小。',
    },
    {
      id: 'envelope',
      path: 'superagent/packages/daemon/src/actions/service.mjs',
      symbol: 'async readOVSession',
      lines: [2613, 2619],
      role: '权限复验后，将分页头和正文片段拼装为 MCP 文本。',
    },
    {
      id: 'mcp-test',
      path: 'superagent/packages/daemon/test/actions.test.mjs',
      symbol: 'exposes OV page metadata',
      lines: [1141, 1175],
      role: '本地 MCP handler 检查正文拼接及 grep 调用次数，另直调 reader 检查跨任务拒绝。',
    },
    {
      id: 'epoch-test',
      path: 'superagent/packages/daemon/test/actions.test.mjs',
      symbol: 'searches only the current OV session by default',
      lines: [1108, 1139],
      role: '首批后推进 epoch，只查询原批次余下会话，拒绝修改原查询与历史范围。',
    },
    {
      id: 'unicode-test',
      path: 'superagent/packages/daemon/test/actions.test.mjs',
      symbol: 'keeps emoji intact',
      lines: [1177, 1195],
      role: '用多个分页尺寸检查代理对、偏移与整体字符串。',
    },
  ],
  sections: [
    {
      heading: '重新运行检索会让第二页换底稿',
      body: [
        '假设第一页从日志中匹配到两行，翻页前又有一行含相同关键词的消息同步进来。若客户端的第二页只传偏移、服务端重跑 grep，同一个偏移可能插到新序列里的别处。OpenViking 的游标缓存当前批序列化结果，下一页直接从这个字符串继续切。读完当前批还有其它会话时才推进到新的批次，偏移从 0 重新开始。',
        '游标保存于 reader 内存。有上限的缓存会淘汰遗留记录。重复提供参数时必须与原值相同，跨任务使用会报错，继续照旧游标前还会核对批次里的 epoch 与会话链接。这个契约固定当前批的文本，并逐批复核链接，后续会话的内容仍在轮到它时查询。',
        '跨批回归从第 6 个 epoch 开始，先搜出 6 到 3。推进当前 epoch 后沿原游标继续，grep 只补查原计划里的 2 和 1，新 epoch 没进入结果。把游标的原查询改为另一个词，或关闭原先开启的历史范围，分别得到参数冲突。自此可以分开判断两种变化：当前 epoch 推进可续读，原批次绑定被替换则需要重启检索。',
      ],
      evidence: [
        'lookup',
        'cursor-store',
        'epoch-test',
      ],
    },
    {
      heading: '客户端在哪一层解析 JSON',
      body: [
        '服务端给 MCP 的文本只在第一行序列化分页字段，随后直接拼当前正文片段。客户端先找第一个换行，解析头部，在相同批次核对 offset 与已拼文本的长度，再原样累计剩下的字符串。正文自己的引号和日志里不成对的花括号无需逐页处理。到批次末尾，拼出来的 JSON 才可以完整解析。',
        '回归用带引号和损坏日志的假 grep 走本地 handler，翻完后检查拼出的正文等于单次序列化的结果，grep 只执行了一次。每个非终页另外用另一任务 ID 直调 reader，验证该游标被拒绝。',
      ],
      evidence: [
        'envelope',
        'mcp-test',
      ],
    },
    {
      heading: '长度为 1 也得能读走一个表情',
      body: [
        'JavaScript 的字符偏移使用 UTF-16 代码单元。若预设页尾恰好会切开表情的代理对，通常把表情留到下一页。若页大小为 1 且这个表情恰好从该页开头开始，当前页扩一个代码单元，否则会产生空页、游标原地不动。上游用 a😀🚀中 遍历多种页大小，逐页检查文本合法及偏移连续。这个判断只保全代理对，组合音标或多个码点组成的显示字形仍可能跨页。',
      ],
      evidence: [
        'slice',
        'unicode-test',
      ],
    },
  ],
  verification: {
    input: '用假 grep 返回含引号、破损行和邻近上下文的两个命中，另测表情分页和翻页前推进当前 epoch。',
    assertion: '同批 offset 与已拼正文长度一致，最终拼成原 JSON，grep 调用一次。更换任务或查询参数被拒绝。推进 epoch 后只查原先余下会话。表情页保持完整代理对。',
    result: '仅静态核对固定版实现与三条回归断言，未本地执行。',
    limit: '用例覆盖本地假后端和单批拼接。进程重启、跨批实时同步以及跨进程游标共享未验证。',
  },
  invariants: [
    '同一批次的 next_cursor 指向固定文本，换批后 offset 从零开始。',
    'max_chars=1 时为保证推进，完整代理对可以使正文占两个代码单元。',
  ],
  engineeringChecklist: [
    '给一条历史同时放入双引号、换行和表情，以 max_chars=1 连翻，检查除元数据外的片段能逐页复原。',
    '在翻页中途切换任务或重绑当前 epoch，检查客户端重启读取流程。',
  ],
};

export default teardown;
