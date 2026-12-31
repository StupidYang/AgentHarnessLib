import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'cognee-session-lesson-watermark',
  repo: 'topoteretes/cognee',
  repoUrl: 'https://github.com/topoteretes/cognee',
  language: 'Python',
  subsystem: 'memory',
  commitSha: 'a227b368460639e39cd185e1b2ac6495ecea4253',
  analyzedDate: '2026.12',
  sortOrder: 20261216,
  title: 'Cognee 一次提炼有两条经验，第二条写入失败还能推进水位吗？',
  subtitle: '拆解 `agent_context_extraction.py` 的窗口水位协议：先写完整个窗口的经验再推水位，失败不推进且下次重试补齐。',
  domain: '记忆系统',
  mechanisms: ['记忆更新', '检查点', '幂等与去重'],
  scenarios: ['运行中断后继续', '历史重复或丢失'],
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '从 Agent 执行轨迹里批量提炼会话经验时，一个窗口可能产出两条经验。如果第一条写入缓存成功、第二条被拒收，若此时仍把处理水位（`TRACE_EXTRACTION_WATERMARK`）推进到窗口末尾，第二条经验就会永久丢失。Cognee 让写失败直接中止当前窗口、不推进水位，等下一次 `improve()` 重跑窗口时补齐第二条且保留第一条。',
  keyFindings: [
    '`agent_context_extraction.py` 按 `_trace_windows()` 从旧到新逐窗口执行 `_extract_batch_from_traces()`，只有当前窗口全部候选经验写入完成后，才调用 `TRACE_EXTRACTION_WATERMARK.write_count(..., count=end)` 推进水位。',
    '写失败向上抛出 `CogneeTransientError`，绝不在窗口内部吞错后强推水位；“fail-open（不影响主链路）”由调用方（如 trace 写入路径）自己包裹 `try` 实现，而不是由提炼函数悄悄推进水位掩盖失败。',
    '`test_a_rejected_later_lesson_fails_the_window_and_keeps_the_stored_one` 验证：缓存拒收第二条经验时，第一条保留在缓存中、水位仍为 `0`；再次运行后两条经验齐全且水位推进至 `TRACE_COUNT`。',
  ],
  sourceFiles: [
    {
      id: 'trace-extraction-watermark',
      path: 'cognee/infrastructure/session/agent_context_extraction.py',
      symbol: 'TRACE_EXTRACTION_WATERMARK',
      lines: [65, 80],
      role: '定义已提炼轨迹计数水位（`TRACE_EXTRACTION_WATERMARK`）与尝试水位（`TRACE_EXTRACTION_ATTEMPT`），区分“真正提炼完成”与“何时尝试”。',
    },
    {
      id: 'window-extract-then-advance',
      path: 'cognee/infrastructure/session/agent_context_extraction.py',
      symbol: '_extract_batch_from_traces',
      lines: [439, 454],
      role: '按从旧到新的窗口逐段提炼并写入经验，仅在 `_extract_batch_from_traces()` 无异常返回后才推进 `TRACE_EXTRACTION_WATERMARK`。',
    },
    {
      id: 'test-rejected-later-lesson',
      path: 'cognee/tests/unit/infrastructure/session/test_lesson_write_failure.py',
      symbol: 'test_a_rejected_later_lesson_fails_the_window_and_keeps_the_stored_one',
      lines: [151, 171],
      role: '模拟同一窗口第二条经验被缓存拒收：首次抛 `CogneeTransientError`、第一条保留且水位保持 0；再次运行补齐第二条并推进水位。',
    },
  ],
  diagramTitle: 'Cognee 会话经验提炼的窗口水位边界：全部落库后再推进',
  diagramCaption: '单条写入失败不回滚已落库的第一条（依赖去重幂等），但严格阻断水位推进，确保下一轮重试能补齐漏写项。',
  diagramSvg: `<svg viewBox="0 0 820 244" width="820" height="244" role="img" aria-label="Cognee 经验提炼窗口写入与水位推进流程">
  <rect x="1" y="1" width="818" height="242" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="182" height="148" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="109" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">第 1 轮提炼窗口</text>
  <text x="109" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">[start, end]</text>
  <text x="109" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">产出经验 L1 + L2</text>
  <text x="109" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">当前水位 = 0</text>

  <path d="M204 98h26m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="234" y="24" width="276" height="148" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="372" y="52" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">写入阶段：L1 成功，L2 被拒</text>
  <text x="372" y="82" font-size="11.5" text-anchor="middle" fill="var(--text)">抛 CogneeTransientError</text>
  <text x="372" y="106" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">跳过 write_count(end)</text>
  <text x="372" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">缓存保留 [L1]，水位仍为 0</text>
  <text x="372" y="152" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">其他会话不受连坐影响</text>

  <path d="M514 98h26m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="544" y="24" width="258" height="148" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="673" y="52" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">第 2 轮重试同一窗口</text>
  <text x="673" y="82" font-size="11.5" text-anchor="middle" fill="var(--text)">从水位 0 重跑 [start, end]</text>
  <text x="673" y="106" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">L1 幂等保留 + L2 补写成功</text>
  <text x="673" y="130" font-size="11.5" font-weight="600" text-anchor="middle" fill="var(--accent)">推进水位 → TRACE_COUNT</text>

  <rect x="18" y="188" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="211" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">水位表达“已安全落盘”，绝不能在部分写入失败时提前推进；未覆盖多实例并发写竞态。</text>
</svg>`,
  sections: [
    {
      heading: '“主链路 fail-open”不等于“提炼器内部吞错并推水位”',
      body: [
        '在异步记忆提炼系统里，常见误区是把“不能影响主对话/trace 写入”直接写成在提炼函数里 `except Exception: pass` 然后把游标往后挪。一旦存储层短暂抖动拒收了某条经验，游标已经划过这个窗口，这条经验就再也没有机会被重新提炼。',
        'Cognee 的 `agent_context_extraction.py` 把两件事彻底分开：第一，维护 `TRACE_EXTRACTION_WATERMARK`（已提炼完成的进度）与 `TRACE_EXTRACTION_ATTEMPT`（何时尝试）；第二，按 `_trace_windows()` 从最老的积压窗口依次执行 `_extract_batch_from_traces()`，**只有整段窗口全部写入成功返回后，才执行 `TRACE_EXTRACTION_WATERMARK.write_count(..., count=end)`**。任何写入失败都直接向上抛 `CogneeTransientError`，由最外层的 trace 写入路径自行决定是否捕获以保证主链路不中断。',
      ],
      evidence: ['trace-extraction-watermark', 'window-extract-then-advance'],
    },
    {
      heading: '第二条被拒收时的行为：保留第一条、冻结水位、下次补齐',
      body: [
        '`test_a_rejected_later_lesson_fails_the_window_and_keeps_the_stored_one` 精确构造了这个半成功故障：模型在窗口内提炼出 `LESSON` 和 `SECOND_LESSON` 两条经验，测试拦截缓存让 `SECOND_LESSON` 第一次写入被拒。',
        '断言结果显示：第一轮 `_improve_extraction()` 抛出 `CogneeTransientError("did not store the write")`，此时缓存里第一条经验仍安全保留（`[LESSON.content]`），但水位停在 `0`；等存储恢复后再次执行 `_improve_extraction()`，同一窗口重跑，去重 applier 保留第一条并补写第二条，最终两条经验齐全且水位推进到 `TRACE_COUNT`。同文件后续测试还确认，一个会话的写入失败不会拖垮同批次其他会话，也不会阻塞 trace 写入返回 ID。',
      ],
      evidence: ['test-rejected-later-lesson'],
      callout: {
        type: 'warning',
        title: '静态核对与边界说明',
        content:
          '本轮未在本地安装 `cognee` 依赖运行 pytest；结论基于固定提交 `a227b368` 的源码与单测静态核对，未覆盖多实例并发提炼同一会话或进程崩溃后的持久化恢复。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `a227b368` 的 `agent_context_extraction.py` 与 `test_lesson_write_failure.py`：同窗口两条经验，缓存首次拒收第二条。',
    assertion:
      '首次提炼抛 `CogneeTransientError`，第一条保留、水位保持 `0`；再次运行补齐第二条并推进水位至 `TRACE_COUNT`。',
    result:
      '本轮未在本地安装 `cognee` 测试依赖运行 pytest；结论基于固定提交 `a227b368460639e39cd185e1b2ac6495ecea4253` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 3 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 pytest，未覆盖多节点并发写同一水位或非幂等存储后端下的重复写入问题。',
    command:
      '在 cognee 仓库安装测试依赖后运行：pytest -q cognee/tests/unit/infrastructure/session/test_lesson_write_failure.py',
  },
  invariants: [
    '仅当一个轨迹窗口内所有候选经验都成功写入存储后，才能推进 `TRACE_EXTRACTION_WATERMARK`。',
    '单条经验写入失败必须向上抛出可重试错误，不能静默吞掉并前进水位；主链路的 fail-open 策略应由外层调用方显式控制。',
  ],
  codeExcerpts: [
    {
      title: '先完成整窗落库，再提交窗口水位',
      lang: 'python',
      code: `for context_start, start, end in _trace_windows(processed, total, overlap, max_window):
    touched += await _extract_batch_from_traces(...)  # 任意一条写失败即抛异常中断
    await TRACE_EXTRACTION_WATERMARK.write_count(session_manager, user_id, session_id, count=end)`,
      caption: '本站伪代码，提炼 `agent_context_extraction.py` 按窗口顺序提交水位的防丢边界。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.16',
      ref: 'a227b36',
      url: 'https://github.com/topoteretes/cognee/commit/a227b368460639e39cd185e1b2ac6495ecea4253',
      change: '确立会话经验提炼的窗口水位推进边界：任一经验写入被拒时冻结水位不推进，待下次重试补齐。',
    },
  ],
  engineeringChecklist: [
    '后台异步记忆/摘要流水线务必区分“尝试时间”和“已完成水位”，只有写入全部确认后才推进水位。',
    '允许同窗口重试的前提是写入层具备幂等去重，避免第一条已落盘的经验在补写第二条时被重复入库。',
    '把“不影响主链路（fail-open）”的 try/except 放在最外层入口，不要放在写库与推进水位之间。',
  ],
  relatedLessonIds: ['memory-and-long-running', 'background-tasks'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
