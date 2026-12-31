import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'pydantic-pax-plugin-prompt-prefix',
  repo: 'pydantic/pydantic-ai',
  repoUrl: 'https://github.com/pydantic/pydantic-ai',
  language: 'Python',
  subsystem: 'compaction',
  commitSha: '5414a8a633b08180aaadd0cf61bc0b5ceab26468',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: 'PAX 关闭会话后启用插件，恢复时怎样续接原提示？',
  subtitle: '借历史请求元数据区分开场插件与后续追加',
  domain: '上下文工程',
  mechanisms: ['插件扩展', '上下文注入', '缓存复用'],
  scenarios: ['运行中断后继续', '控制调用成本'],
  difficulty: '进阶',
  readMinutes: 3,
  oneLiner: '曾用插件 A 开场。关闭会话后在别处启用 B，再恢复时，B 的说明要生效，原系统指令的前缀还要留给模型复用。',
  keyFindings: [
    '每次请求记录当前在延迟组之外绑定的插件名。',
    '恢复和分叉从各自截取的消息判断插件此前是否加入，把晚到的说明追加到历史。',
    '缺失元数据的旧会话采取兼容分支，下一次请求建立新的分类依据。',
  ],
  sourceFiles: [
    {
      id: 'metadata',
      path: 'src/pydantic_ai_pax/pydantic_ai_pax/runtime/prompt_plugins.py',
      symbol: 'saved_prompt_plugins',
      lines: [12, 39],
      role: '记录原地绑定插件名，逆向寻找最新一次保存的名单。',
    },
    {
      id: 'capture',
      path: 'src/pydantic_ai_pax/pydantic_ai_pax/plugins/loader.py',
      symbol: 'def prompt_plugins',
      lines: [625, 630],
      role: '取已加载插件中排除延迟组后的名称，注入请求记录。',
    },
    {
      id: 'resume-branch',
      path: 'src/pydantic_ai_pax/pydantic_ai_pax/plugins/loader.py',
      symbol: '_joined_later',
      lines: [699, 707],
      role: '把历史带加载标记或名单明确排除的插件识别为后加入。',
    },
    {
      id: 'resume-test',
      path: 'tests/pax/test_plugin_instructions_append.py',
      symbol: 'test_a_plugin_enabled_while_a_conversation_was_closed_appends',
      lines: [336, 361],
      role: '两种恢复入口，比较指令、初始插件与只追加一次。',
    },
    {
      id: 'fork-test',
      path: 'tests/pax/test_plugin_instructions_append.py',
      symbol: 'test_a_fork_keeps_the_prefix_of_its_source',
      lines: [399, 420],
      role: '同源分叉分别核对已追加和未追加过的历史。',
    },
    {
      id: 'old-test',
      path: 'tests/pax/test_plugin_instructions_append.py',
      symbol: 'test_a_history_without_saved_prompt_plugins_takes_those_of_its_next_request',
      lines: [423, 441],
      role: '无元数据旧历史首轮兼容，下一轮可区分后来加入的插件。',
    },
  ],
  sections: [
    {
      heading: '恢复时同样启用 A 和 B，为什么位置不一样',
      body: [
        '启动时加载 A，然后发一次 Hi。请求元数据记录正在正式绑定、未进入延迟组的名称，这次名单只有 A。关闭会话后在另一进程启用 B。恢复会话时，加载器会先查历史是否已经记录 B 的延迟加载，也会查最近保存的名单里有没有 B。名单明确缺 B，B 走后来追加的路径，A 仍参加原前缀。',
        'fake model 对命令恢复与启动恢复分别断言三次请求的 instructions 相同。首次恢复的追加内容含目录和加载说明，紧接着的一轮追加列表为空。',
      ],
      evidence: [
        'metadata',
        'capture',
        'resume-branch',
        'resume-test',
      ],
    },
    {
      heading: '分叉读取它实际拥有的那段历史',
      body: [
        '从加载 B 之前的位置切一个 fork。该历史上没留下 B 的追加内容，第一次从 fork 发请求仍要注入相应目录和说明。恢复源会话后，是否需要追加取决于源历史有没有先走过加载 B 的那轮。测试比较原历史是否保持相等，再按是否截掉那轮核对追加列表。',
        '如果历史连插件名单都没写过，同时也没有加载标记，恢复首轮会把当前插件纳入前缀。旧记录无法证明 B 的加入顺序，测试只要求从这次有记录的请求起，下一次新加入的插件可追加。',
      ],
      evidence: [
        'fork-test',
        'old-test',
        'metadata',
      ],
    },
  ],
  verification: {
    input: '原会话发过一个请求后关闭，在外部启用插件，再以启动、命令两种方式恢复；另从启用点之前 fork。',
    assertion: '此前指令相同，新插件目录与说明只追加一次；fork 与源的追加由各自保留的历史决定。',
    result: '仅静态核对固定版实现和 Recorder 测试，未本地执行。',
    limit: '验证的是本地组装的指令和消息，未测服务端提示缓存命中、价格或跨版本同时改变 B 内容的情况。',
  },
  invariants: [
    '历史明示该插件晚加入，与旧历史根本没有插件名单，是不同入口。',
  ],
  engineeringChecklist: [
    '在 A 已启动且 B 关闭期间新开时，对比三次请求的 instructions 和追加列表。',
    '把 fork 点移到首次追加之前和之后，确认恢复源会话时读取原历史而非 fork 历史。',
  ],
};

export default teardown;
