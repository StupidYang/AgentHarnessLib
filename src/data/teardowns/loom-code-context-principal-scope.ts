import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'loom-code-context-principal-scope',
  repo: 'ClickHouse/loom',
  repoUrl: 'https://github.com/ClickHouse/loom',
  language: 'Python',
  subsystem: 'retrieval',
  commitSha: 'abf49c32804db201819f50b1b1d1978aa29d3377',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: '在记忆问答中补查代码，每段读取都要先拿到范围',
  subtitle: 'Loom 的二跳鉴权和 `code.search` 的扫描约束',
  domain: '权限与审批',
  mechanisms: ['身份绑定', '参数校验', '数据隔离'],
  scenarios: ['限制操作权限', '检索结果不准'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: 'Loom 在记忆问答里补查代码前重新授权，在独立的源码搜索入口把模式、路径和语言编译成各检索分支共享的范围。',
  keyFindings: ['记忆范围通过鉴权后，还要以同一主体重查派生代码命名空间的读取权。', '代码搜索先计算符合条件的文件数，允许的模式范围才交给词法和向量分支。'],
  sourceFiles: [
    {
      id: 'auth',
      path: 'server/memory/app/code_grounding.py',
      symbol: '_authorized_code_target',
      lines: [66, 110],
      role: '检查派生目标及审计',
    },
    {
      id: 'denied',
      path: 'tests/unit/test_memory_code_grounding_authz.py',
      symbol: 'test_unauthorized_principal_makes_every_leg_a_noop',
      lines: [80, 138],
      role: '拒绝及未知授权夹具',
    },
    {
      id: 'entry',
      path: 'server/code/app/search/pipeline.py',
      symbol: 'search',
      lines: [94, 130],
      role: '把同一个范围交给预路由',
    },
    {
      id: 'scan',
      path: 'tests/unit/test_code_search_constrained.py',
      symbol: 'test_pattern_skips_the_symbol_route_and_constrains_both_legs',
      lines: [302, 354],
      role: '范围计算、超限与零结果',
    },
    {
      id: 'scope',
      path: 'server/code/domain/search_scope.py',
      symbol: 'build_scope',
      lines: [296, 334],
      role: '校验请求并编译范围',
    },
  ],
  sections: [
    {
      heading: '记忆答复临时追加的代码读取从哪里拿权限',
      body: [
        '假设支持工程师能读 `memory/support`，问答又配置了 `code/private-service` 作为补充来源。入口的记忆鉴权已经完成，Loom 仍用当前主体和派生的代码目标调用 `row_reach(..., Role.VIEWER)`。调用方指定的目标和部署绑定的目标，都走这一道检查。',
        '没有额外授权时，代码跳转拿到空目标，后续分支保持原有的记忆候选池。读授权记录失败返回 `None` 时，额外记录 `code_grounding_unverified`，认证异常也让代码补查退出。授权通过后尝试记录限定范围的访问审计，审计写入以尽力而为执行。',
      ],
      evidence: ['auth', 'denied'],
    },
    {
      heading: '获准阅读的仓库里，还要明确这次准备扫哪些文件',
      body: [
        '独立的 `code.search` 允许助手传 `pattern`、路径包含和排除规则以及语言。`build_scope` 校验输入并把它们编译到 `SearchScope`。测试把形似符号的 `parseQuotaKey` 输给搜索，限制存在时首个仓储调用是 `count`，词法和向量读取收到同一范围对象，符号快捷路由未执行。',
        '将文件数改成 5000、上限设为 400，返回 `pattern_too_broad`；文件数为零则返回 `no_match`。这两个结果都在实际候选读取前决定，助手可以分别缩小模式或修正输入。取消约束的测试保留普通检索入口。',
      ],
      evidence: ['scope', 'entry', 'scan'],
    },
    {
      heading: '给 Agent 的恢复动作随失败种类变化',
      body: [
        '记忆问答跳过代码补查后仍可能有有效的记忆证据，应用可以继续回答并让证据边界可见。独立代码搜索的范围超限可以请 Agent 缩小路径，零匹配可以修正查询。另篇 Loom 链接排除读计划处理的是镜像链接证据能否验证，本篇的判断分别发生在派生读取前与候选范围准入时。',
      ],
      evidence: ['auth', 'scan'],
    },
  ],
  verification: {
    input: '用允许读记忆但不可读代码的主体调用问答；独立运行匹配 12、5000 和 0 个文件的模式搜索。',
    assertion: '派生读被拒或无法验证时代码仓储不访问；合法模式同时约束词法向量两路；超限和零匹配各自退出。',
    result: '仅静态核对固定提交的源码与测试断言，未本地执行。对照授权测试的各条检索计数与约束测试中的调用顺序、对象同一性和拒绝码。',
    limit: '测试使用替身仓储，未覆盖真实授权存储、ClickHouse 扫描成本或端到端答复。',
  },
  invariants: ['派生代码读取与问答入口使用同一调用身份。', '范围计数与带约束的搜索分支使用同一个 `SearchScope`。'],
  engineeringChecklist: [
    '让助手持有记忆读取权而没有代码读取权，核对三个补查分支和记忆候选池。',
    '让授权记录读取失败，核对降级标签与目标是否被省略。',
    '分别喂给代码搜索合法、零命中和超限模式，同时断言候选读取次数与给助手的退出原因。',
  ],
};

export default teardown;
