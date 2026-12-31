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
  title: 'Inspect AI 逐任务自动导出和事后转换，覆盖的是同一批评测吗？',
  subtitle: '拆解 `convert_task_log` 自动导出与离线 ATIF 转换的分母差异、失败隔离与子代理轨迹引用边界。',
  domain: '评测与训练',
  mechanisms: ['轨迹记录', '取消传播', '协议适配'],
  scenarios: ['评测结果失真'],
  difficulty: '进阶',
  readMinutes: 8,
  oneLiner:
    '同样是导出 ATIF 轨迹：评测结束时的逐任务自动导出（`log_convert`）只接最终写盘的 `success` 日志，且导出失败绝不改写原评测状态；而事后离线 `write_atif` 却能转换仍有可用步骤的 `error`/`cancelled` 终态日志。此外，`as-tool` 与 `handoff` 虽然都会生成 `subagent_trajectories`，但只有前者在父步带显式 `subagent_trajectory_ref`。',
  keyFindings: [
    '自动导出与离线转换的**分母不同**：`convert_task_log()` 只转换 `log.status == "success"` 且已写盘（`log.location` 非空）的最终日志，跳过 `error` 终态日志与中间重试失败日志；而事后离线 `write_atif()` 接受 `success`、`error`、`cancelled` 三种终态，仅拒绝 `started`。',
    '导出失败与评测运行账本严格解耦：`_convert_target()` 在子任务中执行导出，单个目标抛错或被取消只记 warning，既不修改原 `EvalLog.status`，也不阻断同一任务的其他目标（如 `eee` 失败时 `atif` 仍继续写出）。',
    '子轨迹引用随编排方式分化：`as-tool` 与 `handoff` 都会把子代理写入 `subagent_trajectories`，但 `as-tool` 在父步结果附带 `subagent_trajectory_ref` 且回填实际返回值，`handoff` 则无显式引用且只留交接提示文本；这些轨迹投影规则仅针对 ATIF，不外推 EEE。',
  ],
  sourceFiles: [
    {
      id: 'auto-convert-task',
      path: 'src/inspect_ai/_eval/log_convert.py',
      symbol: 'convert_task_log',
      lines: [79, 99],
      role: '逐任务自动导出入口：只转换已写盘且 `status == "success"` 的最终日志，其余状态记告警跳过。',
    },
    {
      id: 'auto-convert-target',
      path: 'src/inspect_ai/_eval/log_convert.py',
      symbol: '_convert_target',
      lines: [102, 129],
      role: '隔离单个导出目标的异常与非运行级取消，记 warning 而不改写原评测结果或阻断其他目标。',
    },
    {
      id: 'test-auto-convert',
      path: 'tests/log/test_convert_eval.py',
      symbol: 'test_conversion_error_warns_and_keeps_log',
      lines: [168, 231],
      role: '三组对照：终态 error 日志不自动导出、重试任务只导出最终成功日志、单目标导出报错时原日志保持 success 且另一目标仍成功写出。',
    },
    {
      id: 'test-atif-status',
      path: 'tests/log/test_convert_atif.py',
      symbol: 'test_atif_converts_status',
      lines: [1298, 1324],
      role: '离线 ATIF 状态边界：接受 `success`/`error`/`cancelled`，拒绝 `started`；目录转换跳过不支持状态。',
    },
    {
      id: 'test-atif-subagent-ref',
      path: 'tests/log/test_convert_atif.py',
      symbol: 'subagent_trajectory_ref',
      lines: [542, 568],
      role: '对照 `as-tool` 与 `handoff`：两者均产出 `subagent_trajectories`，但仅 `as-tool` 在父步结果上附带显式 `subagent_trajectory_ref`。',
    },
    {
      id: 'convert-format',
      path: 'src/inspect_ai/log/_convert.py',
      symbol: '_convert_to_format',
      lines: [165, 220],
      role: '离线批量导出调度：单文件遇不支持状态抛 `UnsupportedLogStatus`，目录模式记告警跳过；ATIF 写入前用 `_check_atif_dirs` 拦截同名 stem 冲突。',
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
      role: '验证工具超时带 `truncated_output` 时，ATIF 保留工具调用步骤及其错误与截断部分输出。',
    },
  ],
  diagramTitle: 'Inspect AI 逐任务自动导出 vs 离线 ATIF 转换：分母、失败隔离与子轨迹引用',
  diagramCaption: '自动导出只取最终成功日志且与评测状态隔离；离线 ATIF 可补采终态失败/取消日志，但轨迹本身仍是裁剪后的投影。',
  diagramSvg: `<svg viewBox="0 0 820 264" width="820" height="264" role="img" aria-label="Inspect AI 逐任务自动导出与离线 ATIF 转换对照">
  <rect x="1" y="1" width="818" height="262" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="16" y="20" width="188" height="178" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="110" y="48" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">原始 EvalLog 账本</text>
  <text x="110" y="78" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">.eval / .json 完整事件树</text>
  <text x="110" y="104" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">状态：started / success</text>
  <text x="110" y="128" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">/ error / cancelled</text>
  <text x="110" y="158" font-size="11.5" font-weight="600" text-anchor="middle" fill="var(--text)">运行状态与导出状态分账</text>

  <path d="M208 66h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M208 156h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="240" y="20" width="564" height="82" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="256" y="44" font-size="12.5" font-weight="700" fill="var(--accent)">路径 A：逐任务自动导出（convert_task_log）</text>
  <text x="256" y="66" font-size="11.5" fill="var(--text)">准入：仅最终写盘的 success 日志（重试只导最终版，跳过 error / shard）</text>
  <text x="256" y="88" font-size="11.5" fill="var(--text-secondary)">隔离：_convert_target 吞掉单目标异常记 warning，原日志保持 success 且不阻断其余目标</text>

  <rect x="240" y="114" width="564" height="84" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="256" y="138" font-size="12.5" font-weight="700" fill="var(--accent)">路径 B：离线 ATIF 转换（write_atif / convert_eval_logs）</text>
  <text x="256" y="160" font-size="11.5" fill="var(--text)">准入：success / error / cancelled（拒绝 started；目录模式跳过不支持状态并预检 stem 冲突）</text>
  <text x="256" y="182" font-size="11.5" fill="var(--text-secondary)">投影：保留工具超时输出；剔除 scorer 调用；as-tool 带 subagent_trajectory_ref，handoff 为 None</text>

  <rect x="16" y="212" width="788" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="235" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">切勿混用两套分母：自动导出目录不含终态失败样本，且导出失败不影响原评测成功账本。</text>
</svg>`,
  sections: [
    {
      heading: '逐任务自动导出 vs 离线 ATIF：为什么两份目录的样本分母不一致',
      body: [
        '把一批评测任务交给 Inspect AI 执行并打开 `log_convert=["atif"]` 时，任务结束触发的是 `src/inspect_ai/_eval/log_convert.py` 里的 `convert_task_log()`。它设了一道硬门槛：`if log.status != "success" or not log.location:` 直接记录告警并返回。这意味着终态 `error` 日志不会产生任何自动导出产物（`test_error_log_warns_and_converts_nothing`），而在开启 `task_retry_attempts=1` 时，首次失败的中间日志也不会导出，只有最终重试成功的日志才会落成 ATIF 目录（`test_task_retry_converts_final_log_only`）。',
        '但如果你事后对同一个 `logs/` 目录调用离线 `write_atif()` 或 `convert_eval_logs(..., to="atif")`，覆盖面马上变大：`test_atif_converts_status` 明确验证离线 ATIF 接受 `success`、`error`、`cancelled` 三种终态日志，只要它们里边有可用步骤就能导出，仅拒绝仍在进行中的 `started` 日志（目录模式下记 warning 跳过并预检同名 stem 冲突）。因此，**自动导出目录天然偏向成功样本，离线 ATIF 才能把终态失败与取消样本一并纳入诊断分母**。',
      ],
      evidence: ['auto-convert-task', 'test-auto-convert', 'test-atif-status', 'convert-format'],
    },
    {
      heading: '导出失败绝不污染原评测状态：运行账本与导出状态必须分账',
      body: [
        '在真实流水线里，导出目标不可写或某个格式插件抛错很常见。如果把导出异常直接冒泡给调度器，原本跑完的评测会被错记为失败。`convert_task_log()` 把每个导出目标包进 `_convert_target()` 的独立子任务中：普通异常被捕获并记 `logger.warning`，而只发生在导出子任务内部的取消也会被收敛成返回 `False` 并记告警，只有整个评测运行的取消才向上传播。',
        '`test_conversion_error_warns_and_keeps_log` 直接验证了这种双账本隔离：当 `log_convert=[EEE, "atif"]` 且 `write_eee_async` 抛出 `RuntimeError("conversion failed")` 时，评测返回的 `log.status` 仍然是 `"success"`，警告日志明确指出 `eee` 转换失败，同时同批次的 `"atif"` 导出照常完成。运维侧因此必须分开监控“评测运行状态”和“导出产物完整度”。',
      ],
      evidence: ['auto-convert-target', 'test-auto-convert'],
    },
    {
      heading: 'ATIF 轨迹投影与子代理引用：as-tool 和 handoff 的结构差异（不外推 EEE）',
      body: [
        '即便拿到了合法的 ATIF JSON，也必须清楚它不是 `.eval` 事件树的无损拷贝：它保留工具超时前的 `truncated_output`（`test_atif_keeps_partial_output_with_a_tool_error`），但会剔除 `scorers` span 内的评分器模型调用（`test_atif_scorer_calls_give_no_steps`）。',
        '多 Agent 场景下还有一个容易踩坑的细节：`tests/log/test_convert_atif.py` 对照了 `as-tool`（调用 `helper`）与 `handoff`（调用 `transfer_to_helper`）两种子代理编排。两者都会把子代理轨迹写入顶层 `trajectory["subagent_trajectories"]`，但在父代理那一步的 `observation.results` 里，`as-tool` 带有显式 `subagent_trajectory_ref: [{"trajectory_id": ...}]` 且正文是子代理结果 `"3"`；而 `handoff` 的 `subagent_trajectory_ref` 为 `None`，正文只是 `"Successfully transferred to helper."`。如果下游分析脚本只靠 `subagent_trajectory_ref` 关联父子步骤，就会漏掉 `handoff` 链路。以上投影与子轨迹规则仅针对 ATIF 证据，不外推到 EEE 导出格式。',
      ],
      evidence: ['test-atif-subagent-ref', 'test-tool-partial', 'test-scorer-drop'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装 `inspect_ai` 运行 pytest，结论基于固定提交 `fff36dca` 的 `_eval/log_convert.py`、`_convert.py`、`test_convert_eval.py` 与 `test_convert_atif.py` 静态核对；EEE 的字段映射与子轨迹表达不在本文外推范围内。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `fff36dca` 的 `_eval/log_convert.py`、`test_convert_eval.py` 与 `test_convert_atif.py`：包含终态 error 日志、重试后成功日志、单目标导出失败、离线 `success/error/cancelled/started` 状态，以及 `as-tool` vs `handoff` 子轨迹用例。',
    assertion:
      '自动导出仅转换最终写盘 `success` 日志且导出报错不改原日志状态、不阻断其他目标；离线 ATIF 接受 `success`/`error`/`cancelled` 并拒绝 `started`；`as-tool` 带 `subagent_trajectory_ref` 而 `handoff` 为 `None`。',
    result:
      '本轮未在本地安装 `inspect_ai` 依赖运行 pytest；结论基于固定提交 `fff36dca998ae802361c737d63c6b19d49884f13` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 8 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 pytest，也未覆盖 EEE 格式的逐字段映射、分片合并后导出以及远程对象存储（S3 等）路径行为。',
    command:
      '在 inspect_ai 仓库根目录安装开发依赖后运行：pytest -q tests/log/test_convert_eval.py tests/log/test_convert_atif.py -k "error_log_warns or retry_converts_final or conversion_error_warns or converts_status or subagent"',
  },
  invariants: [
    '逐任务自动导出（`convert_task_log`）仅转换已写盘且 `status == "success"` 的最终日志，不导出终态失败或中间重试日志。',
    '单目标导出异常或非运行级取消在 `_convert_target()` 内收敛为 warning，不改写原 `EvalLog.status`，也不阻断同批其他目标。',
    '离线 ATIF 转换覆盖 `success`、`error`、`cancelled` 三种终态日志并拒绝 `started`；目录模式写入前先拦截同名 stem 冲突。',
    'ATIF 中 `as-tool` 与 `handoff` 均产出 `subagent_trajectories`，但仅 `as-tool` 在父步结果上提供显式 `subagent_trajectory_ref`。',
  ],
  codeExcerpts: [
    {
      title: '自动导出的准入与双账本隔离',
      lang: 'python',
      code: `async def convert_task_log(log, log_convert):
    if log.status != "success" or not log.location:
        logger.warning("skip non-success or unwritten log")
        return  # 终态 error 与中间失败重试不走自动导出

    for target in log_convert.targets:
        try:
            await run_in_child_task(target, log.location, log_convert.output_dir)
        except Exception as ex:
            logger.warning("export failed for %s: %s", target, ex)
            # 原 EvalLog.status 保持 success，继续处理下一个 target`,
      caption: '本站伪代码，提炼 `_eval/log_convert.py` 将评测运行账本与导出目标失败解耦的边界。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.17',
      ref: 'fff36dc',
      url: 'https://github.com/UKGovernmentBEIS/inspect_ai/commit/fff36dca998ae802361c737d63c6b19d49884f13',
      change: '初稿梳理 `convert_eval_logs()` 的 ATIF-v1.8 与 EEE 导出准入与裁剪规则。',
    },
    {
      date: '2026.12.18',
      ref: 'fff36dc',
      url: 'https://github.com/UKGovernmentBEIS/inspect_ai/commit/fff36dca998ae802361c737d63c6b19d49884f13',
      change: '按看板纠偏补齐 `_eval/log_convert.py` 逐任务自动导出与离线 ATIF 的分母差异、导出失败不改原评测状态的双账本隔离，以及 `as-tool` vs `handoff` 的 `subagent_trajectory_ref` 差异，并收回对 EEE 的外推。',
    },
  ],
  engineeringChecklist: [
    '不要拿 `log_convert` 自动导出目录直接算全量失败率——它只包含最终 `success` 日志；排查 `error`/`cancelled` 轨迹请用离线 ATIF 转换或直接读 `.eval`。',
    '把“评测任务状态”和“导出任务状态”分成两张账本告警，避免导出目录权限或格式报错把成功的评测误判成失败。',
    '解析多 Agent ATIF 轨迹时，不要假设所有子代理都通过父步 `subagent_trajectory_ref` 关联——`handoff` 场景需从顶层 `subagent_trajectories` 联合定位。',
  ],
  relatedLessonIds: ['evals-and-verification'],
  relatedArticleIds: ['anthropic-demystifying-evals', 'langchain-docs-agent-trace-eval'],
};

export default teardown;
