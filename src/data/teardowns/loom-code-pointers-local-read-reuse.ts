import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'loom-code-pointers-local-read-reuse',
  repo: 'ClickHouse/loom',
  repoUrl: 'https://github.com/ClickHouse/loom',
  language: 'JavaScript',
  subsystem: 'retrieval',
  commitSha: '3a5b293abb3da1ccecc23e79c1872e63de62eb73',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '上轮已经读过这一行，Loom 为什么还可能再问代码索引？',
  subtitle: '只有可证明送进当前上下文的原文能替代自动指针',
  domain: '检索与RAG',
  mechanisms: ['缓存复用', '身份绑定', '结果校验'],
  scenarios: ['检索结果不准', '上下文超长'],
  difficulty: '进阶',
  readMinutes: 5,
  oneLiner: '上一轮读过 `a.cpp:1`，这一轮又说“修改第 1 行”。若上下文已压缩、文件改了或之前的读取被截断，直接复用旧读可能让 Agent 失去用于定位的唯一线索。',
  keyFindings: ['仅短位置型编辑指令获得省掉自动索引请求的资格。', '本地代码证据要匹配会话、文件状态与已送达的完整工具返回。'],
  sourceFiles: [
    {
      id: 'card',
      path: 'integrations/claude-code-plugin/lib/prompt-pack.mjs',
      symbol: 'editPointer',
      lines: [962, 1012],
      role: '压缩计划仅渲染能本地核对的短行段和可选测试位置',
    },
    {
      id: 'card-test',
      path: 'integrations/claude-code-plugin/tests/prompt-pack-hook.test.mjs',
      symbol: 'compact edit and test uses one local-read plan and never includes bodies',
      lines: [1832, 1875],
      role: '验证省略正文和拒绝不符合计划的响应',
    },
    {
      id: 'route',
      path: 'integrations/claude-code-plugin/hooks/loom-prompt-pack.mjs',
      symbol: 'focus.visible',
      lines: [301, 351],
      role: '完成证据判断后决定是否发自动查找请求',
    },
    {
      id: 'scope',
      path: 'integrations/claude-code-plugin/lib/prompt-focus.mjs',
      symbol: 'identity',
      lines: [58, 117],
      role: '工作区、Git HEAD、服务器、命名空间和会话共同界定复用',
    },
    {
      id: 'transcript',
      path: 'integrations/claude-code-plugin/lib/prompt-focus.mjs',
      symbol: 'claudeResults',
      lines: [288, 401],
      role: '从宿主的完整工具回执与轮次边界恢复可见材料',
    },
    {
      id: 'proof',
      path: 'integrations/claude-code-plugin/lib/prompt-focus.mjs',
      symbol: 'verifiedLines',
      lines: [404, 459],
      role: '比较文件 blob、行号、内容和读取录像',
    },
    {
      id: 'switch',
      path: 'integrations/claude-code-plugin/lib/prompt-focus.mjs',
      symbol: 'promptFocus',
      lines: [463, 497],
      role: '按 bare edit 和活跃文件生成这次的 visible 结论',
    },
    {
      id: 'regression',
      path: 'integrations/claude-code-plugin/tests/prompt-pack-hook.test.mjs',
      symbol: 'reuse counts only automatic pointers for unchanged lines on a completed branch',
      lines: [1889, 1957],
      role: '重读指令、会话切换、压缩、权限变更及文件变化对照',
    },
    {
      id: 'shell',
      path: 'integrations/claude-code-plugin/tests/prompt-pack-hook.test.mjs',
      symbol: 'reuse on a shell read needs a successful complete turn and respects compaction',
      lines: [1959, 2004],
      role: 'Codex shell 必须成功完整并归到同轮次',
    },
    {
      id: 'metrics',
      path: 'bench/test_client_receipts.py',
      symbol: 'test_local_repeats_are_distinct_from_code_tool_delivery',
      lines: [578, 589],
      role: '本地重复读计数与代码工具返回重复计数分别验证',
    },
  ],
  sections: [
    {
      heading: '一条代码指针只告诉你去哪里读',
      body: [
        '压缩模式的 local_read 计划要求服务返回一张不含正文的卡片，并提供格式正确的索引 commit 和覆盖目标行的最多七行范围。客户端还会拒绝服务声明来源未核实的结果。夹具请求第 80 行，正确计划给出 77–83 行和测试位置；改成 20–25 行、标记来源未核实或改为内联模式，均不渲染指针。',
      ],
      evidence: ['card', 'route', 'card-test'],
    },
    {
      heading: '曾经发起 Read，和模型现在能用证据有一段距离',
      body: [
        '开启复用后，连续两轮分别读 `a.cpp:1` 和 `:2`，两次工具返回都能从当前对话的已完成分支找到。记录的工作区和索引标识吻合，本地文件时间戳、大小和 Git blob 与来源一致，返回中的行号与文本也逐行吻合。再收到 `Fix a.cpp:1` 时，客户端给出 `visible`，省掉这次自动代码位置查询。',
        '明确要求“重新读”或“再核查”会保留查询。换 session、出现 compact boundary、重置上下文、撤销权限，或者文件追加一个空行，旧的证明也失效。用于 Codex 的 `exec_command` 回执还要能找齐同一轮开始/完成边界、有退出码 0 且正文未截断。夹具对每种变化断言 0 或 1 次新的查找。',
      ],
      evidence: ['scope', 'transcript', 'proof', 'switch', 'regression', 'shell'],
    },
    {
      heading: '省掉索引指针与重复本地读取分开数',
      body: [
        '`visible` 是客户端省了一次自动 lookup。基准夹具让连续三个回合读相同一行，第三回合前做 compaction，`local_repeats` 为 0、1、0，代码工具的 `rereads` 一直为 0。用这两个指标能区分同一正文送进上下文的重复与索引工具再次返回的位置；无法从这些计数直接换算推理缓存账单。',
      ],
      evidence: ['metrics', 'route'],
    },
  ],
  verification: {
    input: '先给同一工作区的两个有效本地行读取；重复定位其中一行，再加入明确重读、session 切换、compaction、文件变化与 Codex 工具截断。',
    assertion: '仅证据完整且仍当前的短编辑指令不发新的自动查询；其他例子恢复查询。',
    result: '仅静态核对固定提交的源码与测试断言，未本地执行。核对假索引服务的请求次数、`visible` 收据及本地重复读取指标。',
    limit: '静态阅读 Node 测试与 Python 基准夹具。未运行真实 Claude Code/Codex、模型提示缓存或真实成本采样。',
  },
  invariants: ['调用记录本身不足以证明内容留在当前上下文。', '证明失败后回到正常自动查询路径，是否最终注入指针仍取决于检索和预算。'],
  engineeringChecklist: [
    '对同一个仓库的 Read 记录，删掉轮次边界或加截断标志，数后续 `code.symbol` 请求。',
    '读完后在同文件加一个换行，再发同一短编辑指令，检查不再记录 `visible`。',
  ],
};

export default teardown;
