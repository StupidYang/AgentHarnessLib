import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'loom-draft-citation-per-reference-verdict',
  repo: 'ClickHouse/loom',
  repoUrl: 'https://github.com/ClickHouse/loom',
  language: 'Python',
  subsystem: 'retrieval',
  commitSha: 'c226472d80ccaaca2d9cc8889aea1b54637b4973',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '一段草稿有四条引用，Loom 怎样让每条得到自己的结论？',
  subtitle: '从文本位置回到可读版本，再核对引用里的原句',
  domain: '检索与RAG',
  mechanisms: ['结果校验', '版本校验', '身份绑定'],
  scenarios: ['检索结果不准', '记忆过期或串用'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '一句话可以同时引用记忆旧版、文档链接和一段貌似原话的引文。Loom 给每个文本位置单独判定，读者据此定位究竟该换出处、更新版本还是修改引文。',
  keyFindings: ['文档版本、引文和记忆历史读拥有各自的失败出口。', '结论按原文位置回填，即使物理读取或引文比较采用批量。'],
  sourceFiles: [
    {
      id: 'assemble',
      path: 'server/knowledge/app/draft_citations.py',
      symbol: 'check_text',
      lines: [72, 124],
      role: '抽取候选并按位置汇总 states',
    },
    {
      id: 'input',
      path: 'server/knowledge/app/draft_citations.py',
      symbol: '_decided_by_input',
      lines: [127, 146],
      role: '识别无需读取即可判定的引用',
    },
    {
      id: 'document',
      path: 'server/knowledge/app/draft_citations.py',
      symbol: '_documents',
      lines: [149, 213],
      role: '读取可服务文档和来源链接并分流引文比较',
    },
    {
      id: 'memory',
      path: 'server/knowledge/app/draft_citations.py',
      symbol: '_memory_answer',
      lines: [216, 297],
      role: '按请求者读历史版本并区分缺失、改动、策略和引文差异',
    },
    {
      id: 'draft',
      path: 'tests/integration/test_knowledge_citations_check.py',
      symbol: 'test_a_draft_resolves_its_memory_link_and_quoted_document',
      lines: [739, 784],
      role: '同时断言三类位置、状态以及记忆更新后的变化',
    },
    {
      id: 'absentquote',
      path: 'tests/integration/test_knowledge_citations_check.py',
      symbol: 'test_a_quote_the_document_lacks_is_not_found_in_both_forms',
      lines: [787, 805],
      role: '精确断言原句缺失与旧接口输出',
    },
  ],
  sections: [
    {
      heading: '先把草稿中的每个出处编号',
      body: [
        '假设草稿说某次清理会保留固定项，文中给出当时的记忆版本、运维手册链接和引文。`check_text` 先识别引用的起止位置。能直接决定的先赋值，例如 live 查询结果未被保存，输出 `unresolved/live_not_retained`。剩余的按文档、链接、记忆分批读取，最后按原先编号组装结果。客户端用 `start/end` 就能定位待修片段。',
        '已有测试用三条不同的有效引用，逐条把输出位置切回原字符串。返回正文只含结论和出处旁注，测试同时检查源文档另一句正文未泄出。',
      ],
      evidence: ['assemble', 'input', 'draft'],
    },
    {
      heading: '版本、原句和读权限依次影响结论',
      body: [
        '文档引用显式指定版本时，若该版本与可读 head 不一致，输出 `stale/superseded`。引用没指定版本时，可用当前可读 head 核对引文。把原文里的“固定项”换成手册从未出现的“锁定项”，对应引用得到 `quote_not_found`。来源链接也要对应可服务的文档。如果受扫描行数或单次查询参数上限影响而无法读完，返回 `unresolved/over_budget`。',
        '记忆读使用本次请求的用户和会话标识，按键和版本合并读请求。每次实际读取前先检查策略。带引文时，旧值不含这句话会先得到 `quote_not_found`；能核对引文但当前记忆已改写时，才继续判断 `stale/changed`。上游测试复查的是一条未附引文的记忆引用，新 head 写入后由 resolved 变为 stale。引用能解析、所附引文能匹配，仍只提供出处证据。',
      ],
      evidence: ['document', 'memory', 'absentquote', 'draft'],
    },
  ],
  verification: {
    input: '构造有效链接和记忆版本、文档错版本、有效文档内缺失原句的混合草稿，再更新记忆 head。',
    assertion: '按输入位置得到独立结论。记忆更新后复查旧版本可得到 `stale/changed`，缺失原句对应 `quote_not_found`。',
    result: '仅静态核对固定提交的源码与测试断言，未本地执行。集成用例断言三条引用的状态和偏移、记忆重写后的状态、以及缺失引文的状态。',
    limit: '四组输入组合为读者实验；现有断言分组覆盖文档引文和记忆更新，未验证语义蕴含、全网链接或真实多源时延。',
  },
  invariants: ['live 引用按未保留结果处理。', '文本模式的结论按被解析出来的引用位置回填；超出数量上限的引用只计数。'],
  engineeringChecklist: [
    '把文档引用当中的一个词改成来源从未使用的词，比较 `quote_not_found` 和原引文的结果。',
    '写新记忆 head 后再次检查同一旧引用，按 `start/end` 确认变旧的具体位置。',
  ],
};

export default teardown;
