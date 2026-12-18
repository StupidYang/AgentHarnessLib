import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'inspect-ai-eval-export',
  repo: 'UKGovernmentBEIS/inspect_ai',
  repoUrl: 'https://github.com/UKGovernmentBEIS/inspect_ai',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: 'fff36dca998ae802361c737d63c6b19d49884f13',
  analyzedDate: '2026.12',
  sortOrder: 20261217,
  title: 'Inspect AI 评测结束后导出 ATIF 轨迹和 EEE 记录，逐任务导出到底保留了什么、又丢掉了什么？',
  subtitle: '拆解 `convert_eval_logs` 的两类外部导出格式：状态准入门槛、目录冲突拦截，以及轨迹投影中的有意识裁剪。',
  difficulty: '进阶',
  readMinutes: 7,
  oneLiner:
    '跑完一批包含多轮工具调用、评分器模型和半途取消样本的评测日志后，你执行 `convert_eval_logs(..., to="atif")` 和 `EEEOptions` 导出。两份产物都能通过各自格式校验，但它们各自过滤掉了什么——又为什么“格式合法”不能证明原始轨迹完整？',
  keyFindings: [
    '`_convert_to_format()` 统一驱动 ATIF 与 EEE 导出，但准入门槛不同：ATIF 接受 `success`、`error`、`cancelled` 三种终态日志，拒绝 `started`；EEE 仅接受有效且带结果的 `success` 日志。目录模式下遇到不支持状态只记 warning 跳过，单文件模式直接抛 `UnsupportedLogStatus`。',
    'ATIF 按日志文件主干名（stem）建子目录，每样本每轮写一份 `<uuid>.json`；目录导出前 `_check_atif_dirs()` 先检测同名 stem 冲突，避免不同子目录下的日志互相覆盖。',
    'ATIF 导出不是原始事件流的无损拷贝：它保留工具调用、工具超时时的截断部分输出、压缩与子代理引用，但刻意剔除评分器模型调用（`origin="scorer"`）、缓存预热调用、失败压缩与未采纳分支。',
  ],
  sourceFiles: [
    {
      id: 'convert-format',
      path: 'src/inspect_ai/log/_convert.py',
      symbol: '_convert_to_format',
      lines: [165, 220],
      role: '统一调度 ATIF 与 EEE 转换：目录模式跳过不支持状态的日志，ATIF 导出前用 `_check_atif_dirs` 拦截同名输出目录冲突。',
    },
    {
      id: 'atif-entry',
      path: 'src/inspect_ai/log/_formats/atif.py',
      symbol: 'write_atif',
      lines: [15, 65],
      role: '定义 ATIF 逐样本输出路径规则（`<output_dir>/<log_stem>/<uuid>.json`），并在 Windows 本地输出目录上拦截带盘符前缀的文件名。',
    },
    {
      id: 'eee-entry',
      path: 'src/inspect_ai/log/_formats/eee.py',
      symbol: 'EEEOptions',
      lines: [10, 58],
      role: '定义 EEE 导出选项与输出结构：要求 `success` 且有结果且未作废，输出聚合 `<uuid>.json` 与可选样本行 `<uuid>_samples.jsonl`。',
    },
    {
      id: 'atif-status',
      path: 'src/inspect_ai/log/_formats/_atif_mapping.py',
      symbol: '_ATIF_STATUSES',
      lines: [55, 100],
      role: '声明 `ATIF-v1.8` 版本与允许转换的日志状态集合（`success` / `error` / `cancelled`）。',
    },
    {
      id: 'test-scorer-drop',
      path: 'tests/log/test_convert_atif.py',
      symbol: 'test_atif_scorer_calls_give_no_steps',
      lines: [449, 477],
      role: '验证同一日志中 `scorers` span 内的评分器模型调用不会生成 ATIF 步骤。',
    },
    {
      id: 'test-tool-partial',
      path: 'tests/log/test_convert_atif.py',
      symbol: 'test_atif_keeps_partial_output_with_a_tool_error',
      lines: [1050, 1080],
      role: '用 `mockllm/model` 构造工具超时并带 `truncated_output`，验证 ATIF 保留工具调用步骤及其错误/部分输出。',
    },
    {
      id: 'test-dir-collision',
      path: 'tests/log/test_convert_atif.py',
      symbol: 'test_atif_directory_conversion_refuses_logs_sharing_a_directory',
      lines: [1336, 1362],
      role: '对照目录转换自动跳过 `started` 日志，并在两个子目录存在同名 `a.eval` 时在写入前整体拒绝。',
    },
  ],
  diagramTitle: '同一份 Inspect 评测日志：ATIF 与 EEE 两条导出路径的裁剪边界',
  diagramCaption: '两者都是有损投影而非原始 .eval 的字节等价备份；格式校验通过只代表符合目标 schema，不代表保留了全部执行事件。',
  diagramSvg: `<svg viewBox="0 0 820 254" width="820" height="254" role="img" aria-label="Inspect 评测日志导出 ATIF 与 EEE 的裁剪边界">
  <rect x="1" y="1" width="818" height="252" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="16" y="20" width="188" height="168" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="110" y="48" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">原始 EvalLog</text>
  <text x="110" y="80" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">.eval / .json 完整事件树</text>
  <text x="110" y="106" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">含工具调用、评分器调用、</text>
  <text x="110" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">缓存预热、分支与压缩</text>
  <text x="110" y="160" font-size="11.5" font-weight="600" text-anchor="middle" fill="var(--text)">convert_eval_logs()</text>

  <path d="M208 66h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M208 148h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="240" y="20" width="564" height="78" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="256" y="44" font-size="12.5" font-weight="700" fill="var(--accent)">ATIF-v1.8（轨迹交换格式） · 允许 success / error / cancelled</text>
  <text x="256" y="66" font-size="11.5" fill="var(--text)">保留：工具回合、超时截断输出、媒体附件、成功压缩、子代理引用</text>
  <text x="256" y="86" font-size="11.5" fill="var(--text-secondary)">丢弃：评分器模型调用、缓存预热、失败压缩、未采纳分支；同名 stem 预先报错</text>

  <rect x="240" y="110" width="564" height="78" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="256" y="134" font-size="12.5" font-weight="700" fill="var(--accent)">EEE（Every Eval Ever） · 仅限有效且有结果的 success 日志</text>
  <text x="256" y="156" font-size="11.5" fill="var(--text)">输出：聚合 &lt;uuid&gt;.json + 可选逐样本 &lt;uuid&gt;_samples.jsonl</text>
  <text x="256" y="176" font-size="11.5" fill="var(--text-secondary)">边界：侧重基准汇总与 provenance，非完整多轮交互事件日志</text>

  <rect x="16" y="202" width="788" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="225" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">目录批量转换会静默跳过不支持状态的日志（仅记 warning）；审计与排错仍须保留原 .eval 日志。</text>
</svg>`,
  sections: [
    {
      heading: '全量转换与目录批量转换：为什么同样的坏日志表现不一样',
      body: [
        'Inspect AI 的 `convert_eval_logs()` 既能把 `.eval` / `.json` 互转，也能在 `_convert_to_format()` 里直接导出面向轨迹分析的 **ATIF-v1.8**（Agent Trajectory Interchange Format）和面向基准汇总的 **EEE**（Every Eval Ever）。两种外部格式都不会把运行中的 `started` 日志导出去：ATIF 允许 `success`、`error`、`cancelled`，而 EEE 只接受未作废且带结果的 `success` 日志。',
        '但单文件转换与目录批量转换对失败的处理完全不同：单文件导出遇到 `UnsupportedLogStatus` 会直接抛出异常；目录导出则会捕获 `UnsupportedLogStatus`、记一条 `logger.warning` 后跳过该文件继续转换其余日志。此外，ATIF 按输入日志文件名主干（stem）作为输出子目录名，`_check_atif_dirs()` 会在写入任何文件之前先扫描全目录——只要 `x/a.eval` 和 `y/a.eval` 撞名，整批转换就会提前抛 `ValueError`，确保输出目录不会半写或互相覆盖。',
      ],
      evidence: ['convert-format', 'atif-entry', 'eee-entry', 'atif-status', 'test-dir-collision'],
    },
    {
      heading: '逐样本导出 ATIF：保留了哪些工具细节，又主动丢掉了哪些事件',
      body: [
        '在把一条包含工具调用的多轮样本写成 `<output_dir>/<stem>/<uuid>.json` 时，ATIF 映射器重点还原“Agent 自身走过的对话与工具步骤”。例如上游测试 `test_atif_keeps_partial_output_with_a_tool_error` 用 `mockllm/model` 触发 `SandboxTimeoutError("timed out", truncated_output=partial)`，确认工具调用步骤仍然完整落盘，并且保留了超时前已经产出的截断输出。',
        '但反过来，原始 `.eval` 日志里大量与“评测框架自身”相关的事件会被刻意裁剪掉。`test_atif_scorer_calls_give_no_steps` 直接展示了这一点：同一个样本里既有 `solvers` 生成回答，也有 `scorers` 调用模型打分（`origin="scorer"`），导出后的 ATIF `steps` 只剩系统提示、用户问题和 solver 回答，评分器那次模型调用完全不占步骤。同理，缓存预热调用、失败的上下文压缩和未合并分支都不会进入最终轨迹。',
      ],
      evidence: ['test-tool-partial', 'test-scorer-drop'],
    },
    {
      heading: '不要把“导出格式合法”当成“轨迹与评测完整”',
      body: [
        '把 ATIF 和 EEE 放在一起对比，转换损失就很清楚：如果你只留 ATIF，你会丢失评分器调用细节、失败压缩尝试以及被目录转换静默跳过的 `started` 日志；如果你只留 EEE，它会直接过滤掉 `error` 和 `cancelled` 评测，且关注的是聚合分数与样本摘要行而非底层事件树。',
        '因此，ATIF 适合做跨框架的 Agent 轨迹对比与回放，EEE 适合对接外部基准汇总库，但两者都只是原始 `.eval` 日志的有损视图。线上排查评分器异常、压缩失败或半途崩溃样本时，必须回到原始 `.eval` 日志而不是只看导出产物。',
      ],
      evidence: ['convert-format', 'eee-entry'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装 `inspect_ai` 测试环境执行 pytest，结论基于对固定提交 `fff36dca` 的 `_convert.py`、`atif.py`、`eee.py`、`_atif_mapping.py` 与 `test_convert_atif.py` 静态核对，未覆盖全部 `_eee_mapping.py` 字段映射细节。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `fff36dca` 的 `_convert.py`、`atif.py`、`eee.py` 与 `test_convert_atif.py`：包含工具超时截断输出、评分器模型调用、`started` 状态日志与同名子目录冲突用例。',
    assertion:
      'ATIF 保留工具调用与超时部分输出，丢弃 `origin="scorer"` 调用；目录模式跳过 `started` 日志并记录告警；同名 stem 在写入前抛 `ValueError`；EEE 仅接受有效 `success` 日志。',
    result:
      '本轮未在本地安装 `inspect_ai` 依赖运行 pytest；结论基于固定提交 `fff36dca998ae802361c737d63c6b19d49884f13` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 7 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 pytest，也未逐字段核对 `_eee_mapping.py` 与外部对象存储（如 S3）下的 fsspec 路径行为。',
    command:
      '在 inspect_ai 仓库根目录安装开发依赖后运行：pytest -q tests/log/test_convert_atif.py -k "scorer_calls_give_no_steps or keeps_partial_output_with_a_tool_error or directory_conversion"',
  },
  invariants: [
    'ATIF 仅转换 `success`、`error`、`cancelled` 三种状态；EEE 仅转换未作废且有结果的 `success` 日志。',
    'ATIF 目录批量转换前先执行 `_check_atif_dirs()`，若存在同名 stem 冲突则在写出任何文件前抛错中止。',
    'ATIF 轨迹只投影 Agent 主对话与工具步骤，不把评分器调用（`origin="scorer"`）写成 Agent 步骤。',
    '目录批量导出遇到 `UnsupportedLogStatus` 时跳过并记录告警，不会静默中断其余合法日志的转换。',
  ],
  codeExcerpts: [
    {
      title: '单文件 vs 目录转换的状态与冲突护栏',
      lang: 'python',
      code: `if to == "atif":
    check_no_stem_collision(logs, output_dir)  # 写入前先拦同名目录覆盖

for log in logs:
    try:
        export_one(log, to, output_dir)
    except UnsupportedLogStatus as ex:
        if not is_dir:
            raise  # 单文件明确报错
        logger.warning("Skipping log: %s", ex)  # 目录批量跳过并留痕`,
      caption: '本站伪代码，提炼 `_convert_to_format()` 在单文件与目录模式下的差异化收口逻辑。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.17',
      ref: 'fff36dc',
      url: 'https://github.com/UKGovernmentBEIS/inspect_ai/commit/fff36dca998ae802361c737d63c6b19d49884f13',
      change: '在 `convert_eval_logs()` 中统一支持 ATIF-v1.8 与 EEE 导出，明确状态过滤、同名输出目录预检与轨迹事件裁剪规则。',
    },
  ],
  engineeringChecklist: [
    '导出评测轨迹到第三方格式时，把“哪些事件会被丢弃（如评分器、预热、失败压缩）”写进数据字典，避免下游拿导出文件做故障根因分析。',
    '批量导出目录时，先检查不同子目录下的输入文件是否会映射到同一个输出目录名，冲突就在写盘前直接拒绝。',
    '统计全量评测覆盖率时，检查导出日志里的 skipped warning，不要把“目录转换退出码为 0”当成“所有日志都已导出”。',
  ],
  relatedLessonIds: ['evals-and-verification'],
  relatedArticleIds: ['anthropic-demystifying-evals', 'langchain-docs-agent-trace-eval'],
};

export default teardown;
