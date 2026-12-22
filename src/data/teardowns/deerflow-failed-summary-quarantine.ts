import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-failed-summary-quarantine',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'memory',
  commitSha: '347a79f0917808b1f02a063630fefcfa03b93ac5',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'DeerFlow 隔离坏摘要文件失败，为什么不能继续重建？',
  subtitle: '拆解 `deermem/core/markdown_storage.py`：把“内容损坏（先隔离再重建）”与“读/隔离 I/O 失败（原地抛错保原文件）”彻底分开。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '本地 Markdown 记忆摘要文件解析失败时，DeerMem 会先将其重命名隔离为 `memory.json.corrupt-<timestamp>` 再允许重建；但如果读文件本身遇到权限/I/O 错误，或者隔离重命名失败，必须直接抛 `MemoryStorageCorruption` 并保持原文件不动，绝不跳过隔离直接覆盖重建。',
  keyFindings: [
    '`markdown_storage.py`（`347a79f0` L11-100）明确区分两类异常：① 文件成功读出但内容损坏或缺少可用 fenced block 时调用 `_quarantine_unreadable(path)` 隔离后返回 `None` 供下次 `save` 重建；② 文件访问/I/O 读失败或隔离重命名本身失败时直接抛出 `MemoryStorageCorruption`，不删除或覆盖原文件。',
    '`test_memory_storage.py`（L458-560）分别注入隔离失败（`test_quarantine_error_preserves_summary_and_retries_after_recovery`）与读 I/O 失败（`test_read_error_preserves_summary_and_retries_after_recovery`），验证原文件保持完整，且在权限/I/O 恢复后能够正常重试隔离或读写。',
    '该保护针对本地文件系统存储语义（原子重命名与错误码），不能直接泛化到无原子 rename 保证的远端网络卷。',
  ],
  sourceFiles: [
    {
      id: 'deerflow-markdown-quarantine',
      path: 'backend/packages/harness/deerflow/agents/memory/backends/deermem/deermem/core/markdown_storage.py',
      symbol: '_quarantine_unreadable',
      lines: [45, 102],
      role: '区分内容损坏（先隔离再允许重建）与读/隔离 I/O 失败（保原文件并抛异常），防止覆盖未备份的原文件。',
    },
    {
      id: 'test-deerflow-markdown-quarantine',
      path: 'backend/tests/test_memory_storage.py',
      symbol: 'test_quarantine_error_preserves_summary_and_retries_after_recovery',
      lines: [458, 560],
      role: '注入隔离失败与读 I/O 失败，验证原摘要文件不被改动，恢复后可重试。',
    },
  ],
  sections: [
    {
      heading: '为什么读失败与隔离失败都必须阻止重建？',
      body: [
        '许多自愈存储实现会把 `load()` 里的所有异常一律当成“文件坏了，返回空并重建”。一旦线上磁盘暂时只读、权限抖动或隔离重命名失败，这种写法就会在没有保住现场的情况下把原本完好或有价值的记忆摘要直接覆盖掉。',
        'DeerFlow 的 `MarkdownMemoryStorage`（`347a79f0`）把路径一分为二：只有真正读出内容并确认无法解析时才触发 `_quarantine_unreadable(path)`；凡是读 I/O 报错或隔离本身报错，一律原样保留文件并抛出异常，等待存储恢复后重试（`test_memory_storage.py` L458-560 静态核验；限于本地文件系统，不泛化至远端卷）。',
      ],
      evidence: ['deerflow-markdown-quarantine', 'test-deerflow-markdown-quarantine'],
    },
  ],
  verification: {
    input: '固定提交 `347a79f0` 的 `markdown_storage.py` 与 `test_memory_storage.py`：注入隔离失败与读 I/O 失败后检查原文件，再模拟故障恢复后重试。',
    assertion: '隔离失败与读错误均保持原摘要文件不变并抛异常；恢复后重试按预期完成隔离或读取。',
    result: '本轮未在本地安装 DeerFlow 测试依赖运行 pytest；结论基于固定提交 `347a79f0` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地 pytest，且结论限于本地存储后端，不泛化到远端卷或分布式对象存储。',
    command: '在 deer-flow/backend 目录安装依赖后运行：pytest -q tests/test_memory_storage.py -k "quarantine_error or read_error"',
  },
  invariants: [
    '仅在成功读取且确认内容不可解析并成功隔离原文件后，才允许后续 `save` 从零重建摘要。',
    '读 I/O 错误与隔离重命名失败必须保持原文件不动并向上报错，以便恢复后重试。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: '347a79f',
      url: 'https://github.com/bytedance/deer-flow/commit/347a79f0917808b1f02a063630fefcfa03b93ac5',
      change: '【T-169 首次建立】拆解 DeerFlow 本地记忆摘要文件隔离失败与读 I/O 错误的 Fail-Closed 保护（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '不要用宽泛的 `except Exception` 把文件权限/I/O 错误和 JSON/Markdown 解析错误混为一谈。',
    '在覆盖重建任何本地持久化文件前，把“隔离原文件成功”作为硬前置条件。',
  ],
  relatedLessonIds: ['memory-and-long-running', 'evals-and-verification'],
  relatedArticleIds: ['anthropic-agent-memory'],
};

export default teardown;
