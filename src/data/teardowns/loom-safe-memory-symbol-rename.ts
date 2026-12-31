import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'loom-safe-memory-symbol-rename',
  repo: 'ClickHouse/loom',
  repoUrl: 'https://github.com/ClickHouse/loom',
  language: 'Python',
  subsystem: 'memory',
  commitSha: 'abf49c32804db201819f50b1b1d1978aa29d3377',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: '让 Agent 提出代码更名补丁，写回时如何挡住旧计划',
  subtitle: 'Loom 的定位编辑、版本前置条件与提交后恢复',
  domain: '记忆系统',
  mechanisms: ['记忆更新', '版本校验', '事务与回滚'],
  scenarios: ['并发写入冲突', '记忆过期或串用'],
  difficulty: '专家',
  readMinutes: 4,
  oneLiner: '记忆里的符号可以随代码重命名自动更新，前提是找到可验证的文本跨度，并在写入时核对原头和文件集合。',
  keyFindings: ['规划器把代码索引的迁移转成明确文本跨度或拒绝原因。', '自动修订预先构造新链接，在确认内容已提交后写入，并保留已改代码的链接状态。'],
  sourceFiles: [
    {
      id: 'plan',
      path: 'server/memory/domain/code_rename.py',
      symbol: 'plan',
      lines: [170, 238],
      role: '形成保守的编辑计划',
    },
    {
      id: 'offset',
      path: 'tests/unit/test_memory_code_rename_plan.py',
      symbol: 'test_an_edit_is_positioned_in_unicode_code_points',
      lines: [118, 154],
      role: '同形词、Unicode 坐标和重复计算',
    },
    {
      id: 'write',
      path: 'server/memory/app/code_renames.py',
      symbol: 'revise',
      lines: [133, 186],
      role: '预构建链接、核对前置条件、恢复',
    },
    {
      id: 'fail',
      path: 'tests/unit/test_memory_code_rename_plan.py',
      symbol: 'test_a_revision_that_fails_past_its_commit_is_linked_all_the_same',
      lines: [1565, 1657],
      role: '拒绝、未提交和晚失败测试',
      commitSha: '6fb93bf210f108d585656879d35d46f19b675310',
    },
  ],
  sections: [
    {
      heading: '先定位要改的是哪一个 `read_rows`',
      body: [
        '记忆一边记录 `Reader.read_rows`，一边提到 `get_read_rows_fast`。迁移计划读取当前链接、索引定义与已消失路径，只有相关符号和地址在文本中能确切定位时才给出编辑。链接尚未解决、匹配不完整或曾用名仍可能指向现存定义时退出。',
        '计划的每个编辑保留 `start`、`end` 和原串，正文的内容散列随计划返回。测试让火箭字符位于代码段之前，旧串出现在 Unicode 码点的 `[3, 12)`，按 UTF-16 单元直接套下标会取错。读计划的 UI 要明确坐标单位。',
      ],
      evidence: ['plan', 'offset'],
    },
    {
      heading: '写入时核对原文本和文件数组',
      body: [
        '后台使用 `keeps_links=True` 的计划，准备修订文本和新链接，再把 `if_match_sha256` 和 `if_match_files` 交给 `revise_as_pipeline`。用户在规划之后改了记忆，旧计划的已准备链接也不会被写到仓储；测试验证前置条件被拒时停在 `link → write`。',
        '落库成功但发布仍待处理时，可以继续存新链接。其他写入异常下先回读核对提交是否发生，匹配上新头才继续；提交前失败则抛出，等待后续处理。测试让写后失败的链接仍保持 `changed`，避免简单重建把尚待判断的代码变更误读为 `fresh`。',
      ],
      evidence: ['write', 'fail'],
    },
  ],
  verification: {
    input: '含非 BMP 字符的重命名文本；准备编辑后前置条件失配，以及写入提交后搜索文档落库失败。',
    assertion: '只替换原跨度；失配不插入预组装链接；晚失败回读新头后插入并保留 `changed`。',
    result: '仅静态核对固定提交的源码与测试断言，未本地执行。核对编辑坐标与回放测试、写拒绝与提交后失败夹具的步骤序列。',
    limit: '未运行生产并发或 Postgres/ClickHouse 双端故障注入。',
  },
  invariants: ['自动修订的输入哈希和文件集合在写入点重新核实。', '只在修订确实落库时发布为其准备的链接。'],
  engineeringChecklist: [
    '在代码名附近同时放普通单词、相似符号和非 BMP 字符，断言坐标和外围内容。',
    '在规划和写入之间更改文件数组或正文，验证均能拒绝过期计划。',
    '分别注入提交前和提交后的失败，回读链接状态和待修记录。',
  ],
};

export default teardown;
