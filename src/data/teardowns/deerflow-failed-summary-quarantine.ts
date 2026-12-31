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
  domain: '记忆系统',
  mechanisms: ['资源回收', '结果校验'],
  scenarios: ['排查运行异常'],
  difficulty: '入门',
  readMinutes: 3,
  oneLiner:
    '本地 Markdown 记忆摘要文件解析失败时，DeerMem 会先将其重命名隔离为 `memory.json.corrupt-<timestamp>` 再允许重建；但如果读文件本身遇到权限/I/O 错误，或者隔离重命名失败，必须直接抛 `MemoryStorageCorruption` 并保持原文件不动，绝不跳过隔离直接覆盖重建。',
  keyFindings: [
    '读取时的 OSError 会抛出存储错误，不能用空摘要覆盖原文件。',
    '解码失败或内容损坏会尝试隔离。重命名失败则保留原件并报错。',
    '测试分别恢复读取与重命名能力，再验证重试。',
  ],
  sourceFiles: [
    {
      id: 'deerflow-markdown-quarantine',
      path: 'backend/packages/harness/deerflow/agents/memory/backends/deermem/deermem/core/markdown_storage.py',
      symbol: '_quarantine_unreadable',
      lines: [56, 116],
      role: '区分解码、读取和隔离失败',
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
      heading: '读不到文件，和读到坏文件，需要不同处理',
      body: [
        '把同一份摘要放在三个故障点上。首先，读取时发生 `OSError`，此时无法判定内容已损坏。其次，文件无法解码或找不到可用的摘要内容，才尝试隔离原件。',
        '第三种最容易漏掉，已经确定无法解析，但重命名失败。若仍然返回空摘要，调用方下一次保存就可能覆盖唯一可排查的原件。这里选择将异常交还调用者，等存储恢复后重试。',
        '上游用隔离失败后重试的场景检查原件。接入自己的存储时，除了断言出现异常，还要比较失败前后文件内容和下一次读取结果。',
      ],
      evidence: ['deerflow-markdown-quarantine', 'test-deerflow-markdown-quarantine'],
    },
  ],
  verification: {
    input: '固定提交 `347a79f0` 的 `markdown_storage.py` 与 `test_memory_storage.py`：注入隔离失败与读 I/O 失败后检查原文件，再模拟故障恢复后重试。',
    assertion: '读取 I/O 错误和重命名失败都要保留原件；解码失败会尝试隔离。',
    result: '本轮未在本地安装 DeerFlow 测试依赖运行 pytest；结论基于固定提交 `347a79f0` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地 pytest，且结论限于本地存储后端，不泛化到远端卷或分布式对象存储。',
    command: '在 deer-flow/backend 目录安装依赖后运行：pytest -q tests/test_memory_storage.py -k "quarantine_error or read_error"',
  },
  invariants: ['隔离失败时不能继续按空摘要保存。', '读取权限故障不能当成摘要格式错误。'],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: '347a79f',
      url: 'https://github.com/bytedance/deer-flow/commit/347a79f0917808b1f02a063630fefcfa03b93ac5',
      change: '【T-169 首次建立】拆解 DeerFlow 本地记忆摘要文件隔离失败与读 I/O 错误的 Fail-Closed 保护（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 347a79f0',
      url: 'https://github.com/bytedance/deer-flow/commit/347a79f0917808b1f02a063630fefcfa03b93ac5',
      change: '分开处理读失败、解析失败和隔离重命名失败。',
    },
  ],
  engineeringChecklist: [
    '不要用宽泛的 `except Exception` 把文件权限/I/O 错误和 JSON/Markdown 解析错误混为一谈。',
    '在覆盖重建任何本地持久化文件前，把“隔离原文件成功”作为硬前置条件。',
  ],
  relatedLessonIds: ['memory-and-long-running', 'evals-and-verification'],
  relatedArticleIds: ['anthropic-agent-memory'],
  diagramTitle: '从错误发生位置判断是否允许重建',
  diagramCaption: '只对本地摘要文件的错误分支作比较。',
  diagramSvg: `<svg viewBox="0 0 820 208" width="820" height="208" role="img" aria-label="从错误发生位置判断是否允许重建">
<rect x="1" y="1" width="818" height="206" rx="12" fill="var(--bg-elevated)" stroke="var(--border)" />
<text x="26" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">故障点</text>
<text x="299" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">处理动作</text>
<text x="551" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">能否按空值重建</text>
<path d="M16 48H804" stroke="var(--border)" />
<text x="26" y="79" font-size="15" font-weight="500" fill="var(--text)">读取 I/O 失败</text>
<text x="299" y="79" font-size="15" font-weight="500" fill="var(--text)">抛出异常</text>
<text x="551" y="79" font-size="15" font-weight="650" fill="var(--accent)">不能</text>
<path d="M16 96H804" stroke="var(--border)" />
<text x="26" y="127" font-size="15" font-weight="500" fill="var(--text)">解码失败，隔离成功</text>
<text x="299" y="127" font-size="15" font-weight="500" fill="var(--text)">移走原件</text>
<text x="551" y="127" font-size="15" font-weight="650" fill="var(--accent)">允许后续重建</text>
<path d="M16 144H804" stroke="var(--border)" />
<text x="26" y="175" font-size="15" font-weight="500" fill="var(--text)">内容损坏，隔离失败</text>
<text x="299" y="175" font-size="15" font-weight="500" fill="var(--text)">保留原件并报错</text>
<text x="551" y="175" font-size="15" font-weight="650" fill="var(--accent)">不能</text>
</svg>`,
};

export default teardown;
