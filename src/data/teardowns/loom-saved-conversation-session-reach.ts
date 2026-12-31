import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'loom-saved-conversation-session-reach',
  repo: 'ClickHouse/loom',
  repoUrl: 'https://github.com/ClickHouse/loom',
  language: 'Python',
  subsystem: 'memory',
  commitSha: '00317cccd769d1e7d913224963cc236c503abed3',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '会话的可见范围变了，保存状态和旧答案还能继续复用吗？',
  subtitle: '在元数据读取与派生答案缓存中延续授权',
  domain: '权限与审批',
  mechanisms: ['数据隔离', '缓存复用', '权限继承'],
  scenarios: ['限制操作权限', '记忆过期或串用'],
  difficulty: '进阶',
  readMinutes: 5,
  oneLiner: 'Ana 和 Ben 在同一会话各保存了一条消息。关闭团队的共享记录后，两人的保存列表分别只显示自己写的消息。另一条读取路径中，收窄记忆问题的受众也会改变旧答案的复用资格。',
  keyFindings: ['已保存列表和已保存状态用同一个会话 reach 限制存储查询。', '对实际收窄受众的 ask，缓存查找与写入都关闭。'],
  sourceFiles: [
    {
      id: 'list',
      path: 'server/knowledge/app/conversations.py',
      symbol: 'handle_conversation_list_saved_messages',
      lines: [2781, 2838],
      role: '按当前会话范围给存储查询传参并构造分页片段',
    },
    {
      id: 'status',
      path: 'server/knowledge/app/conversations.py',
      symbol: 'handle_conversation_saved_status',
      lines: [2841, 2866],
      role: '保存状态按同一会话范围过滤',
    },
    {
      id: 'session-regression',
      path: 'tests/integration/test_conversation_reach.py',
      symbol: 'test_the_saved_listing_and_status_follow_the_session_reach',
      lines: [249, 286],
      role: '同一会话内记录模式切换、重复保存和无权发现',
    },
    {
      id: 'ask',
      path: 'server/memory/app/ask/handler.py',
      symbol: '_precedents_on',
      lines: [215, 246],
      role: '缩小受众优先于缓存开关，关闭后无缓存键',
      commitSha: '5cd4180230f3e8c264c71a2fc4d72f51a4f70429',
    },
    {
      id: 'ask-key',
      path: 'server/memory/app/ask/handler.py',
      symbol: '_ask_precedent',
      lines: [345, 394],
      role: '将本次缓存键、形状和可读范围交给下游',
      commitSha: '5cd4180230f3e8c264c71a2fc4d72f51a4f70429',
    },
    {
      id: 'ask-regression',
      path: 'tests/unit/test_memory_ask_precedents.py',
      symbol: 'test_an_ask_for_an_audience_that_narrows_neither_reuses_nor_stores_a_precedent',
      lines: [1127, 1151],
      role: '缩小受众、默认提问和自名受众的缓存计数',
      commitSha: '5cd4180230f3e8c264c71a2fc4d72f51a4f70429',
    },
  ],
  sections: [
    {
      heading: '元数据同样有会话可见范围',
      body: [
        'Ana 和 Ben 各保存一条消息，使用同一个 namespace、conversation 和 `user_id`。共享记录开启时，Ben 的保存列表和状态都能看到两条。关闭共享记录后，每人只看到自己写的消息。两个 API 都先求当前 `session_reach`，把它随请求范围传给存储读取，状态接口再按输入消息 ID 的去重顺序输出。给它一个准确的外来消息 ID，也不会让它出现在 `saved` 中。',
        '同一回归里 Ben 重复请求保存 Ana 的消息，回执是 `indexed=true, reason=duplicate`，可见列表和状态仍只有 Ben 的消息。Ben 随后请求 unsave，返回 `found=true`。重新打开共享记录后，Ana 查询两条消息的保存状态也只剩 Ben 那条。这个对照把读取范围与取消保存的行为并排展示。',
      ],
      evidence: ['list', 'status', 'session-regression'],
    },
    {
      heading: '重用答案前，先比较这次受众是否真的变窄',
      body: [
        '在另一个 Loom 入口，`memory.ask` 的已保存答案键不编码请求头或令牌里临时指定的受众。粗粒度共享会出现双向污染：范围变窄后的请求拿到旧的宽范围结果，或者只从窄范围合成的答案被宽范围请求沿用。只要 `auth_reach.narrowed()` 为真，调用甚至不生成已保存答案键，`precedents=true` 也无效。',
        '回归先用 group 受众问同一问题，确认新合成且插入为空。默认提问产生一条缓存；再以 group 问，仍新合成且没有第二条缓存。最后由 Ana 给自己命名受众，读取范围没有缩小，复用默认结果，搜索总次数停在 3。这里验证的是 `memory.ask` 的答案缓存。',
      ],
      evidence: ['ask', 'ask-key', 'ask-regression'],
    },
  ],
  verification: {
    input: '两个主体在一条会话各保存一条消息后切换共享记录；同一 ask 分别用 group、默认和实际未收窄的自名用户受众。',
    assertion: '列表和状态同步裁剪，重复保存不改变读取结果；group 请求无缓存读写，自名受众仍可复用一次。',
    result: '仅静态核对固定提交的源码与测试断言，未本地执行。会话集成用例断言两种列表结果及重复保存，ask 的单位用例断言合成来源、缓存插入和搜索计数。',
    limit: '两个入口来自独立提交与夹具，未评估所有后端、其他缓存层或跨服务权限一致性。',
  },
  invariants: ['消息保存状态的返回集合仍受该消息的会话范围限制。', '`memory.ask` 判断真正缩小的受众，临时缩小优先于显式启用已保存答案。'],
  engineeringChecklist: [
    '切换会话记录设置后，用另一主体已知的消息 ID 同时查列表和状态，再做一次 duplicate。',
    '先填一条默认 ask 缓存，再按组织小组收窄读取，断言搜索次数增加、缓存行数保持 1。',
  ],
};

export default teardown;
