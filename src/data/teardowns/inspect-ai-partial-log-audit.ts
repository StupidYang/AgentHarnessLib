import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'inspect-ai-partial-log-audit',
  repo: 'UKGovernmentBEIS/inspect_ai',
  repoUrl: 'https://github.com/UKGovernmentBEIS/inspect_ai',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '5205035eeb8a018cb37b68105f8f5a876d4c5bdf',
  analyzedDate: '2026.12',
  sortOrder: 20261216,
  title: 'Inspect AI 评测审计遇到一条读不出来的记录，其他评测还要不要继续核？',
  subtitle: '拆解 `_tamper_check.py` 的 `unreadable_record` 隔离：单条失读记为独立 finding，不中断同库其余评测核验。',
  domain: '评测与训练',
  mechanisms: ['结果校验', '版本校验', '轨迹记录'],
  scenarios: ['评测结果失真', '排查运行异常'],
  difficulty: '进阶',
  readMinutes: 7,
  oneLiner:
    '审计防篡改评测存储时，只要有一条记录损坏或来自更新的存储格式版本（`STORE_VERSION + 1`），如果校验器直接抛异常退出，同一存储里其余完好评测的核验结果就全丢了。Inspect AI 把无法读取/解析的记录收敛为 `unreadable_record` finding，跳过该 eval 的深度比对，但继续完成其余评测检查并保留非零失败退出信号。',
  keyFindings: [
    '`_read_eval()` 对每条记录捕获 `UnreadableRecordError`（含 `NewerStoreVersionError`），将其登记为 `kind="unreadable_record"` 的 `Finding`，而不是让异常中止整次 `tamper_check_store()` 扫描。',
    '只要某次 eval 存在 `unreadable_record`（或 `missing_start`），`_read_eval()` 返回 `_unchecked_eval(...)`，不再拿残缺记录继续做 `.eval` 比对，但若 `start` 记录可读则保留其 `prior_eval_id` 与 `nonce`，确保跨重试链路和重评校验不断裂。',
    '`test_unreadable_records_leave_other_evals_checked` 构造了一条字段类型错误的 start 记录和一条高版本（version 2）sample 记录，验证 CLI 返回失败退出码、精确列出 2 条 `unreadable_record` finding，同时同库中另一份完好评测的 `samples_compared == 1` 依然完成核验。',
  ],
  sourceFiles: [
    {
      id: 'tamper-unreadable-error',
      path: 'src/inspect_ai/log/_tamper_evident/_tamper_check.py',
      symbol: 'UnreadableRecordError',
      lines: [85, 103],
      role: '定义 `unreadable_record` finding 类型及 `UnreadableRecordError` / `NewerStoreVersionError` 异常层次。',
    },
    {
      id: 'tamper-read-eval',
      path: 'src/inspect_ai/log/_tamper_evident/_tamper_check.py',
      symbol: '_read_eval',
      lines: [432, 471],
      role: '逐条解析单个 eval 的记录：捕获 `UnreadableRecordError` 转为 finding，存在失读时返 `_unchecked_eval` 而不中断其他 eval。',
    },
    {
      id: 'test-tamper-partial-audit',
      path: 'tests/log/test_tamper_evident_store.py',
      symbol: 'test_unreadable_records_leave_other_evals_checked',
      lines: [4351, 4383],
      role: '构造损坏 start 记录与高版本 sample 记录，验证 CLI 失败退出且列出两条失读 finding，同时另一份完好评测照常完成比对。',
    },
  ],
  diagramTitle: 'Inspect AI 防篡改日志审计：坏记录隔离为 Finding，其余评测继续核验',
  diagramCaption: '单份 eval 失读只阻断该 eval 自身比对，既不吞掉失败退出信号，也不连坐放弃其他可读评测。',
  diagramSvg: `<svg viewBox="0 0 820 246" width="820" height="246" role="img" aria-label="Inspect AI 防篡改存储部分失读审计流程">
  <rect x="1" y="1" width="818" height="244" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="184" height="150" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="110" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">tamper_check_store</text>
  <text x="110" y="84" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">遍历存储内所有 eval</text>
  <text x="110" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">Eval A：含坏 start / 新版格式</text>
  <text x="110" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">Eval B：记录完好</text>

  <path d="M206 66h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M206 138h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="238" y="24" width="320" height="68" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="254" y="46" font-size="12" font-weight="700" fill="var(--accent)">Eval A → _read_eval 捕获 UnreadableRecordError</text>
  <text x="254" y="66" font-size="11.5" fill="var(--text-secondary)">记 unreadable_record finding，返 _unchecked_eval</text>
  <text x="254" y="83" font-size="11.5" fill="var(--text-secondary)">若 start 可读，仍保留 prior_eval_id 与 nonce</text>

  <rect x="238" y="106" width="320" height="68" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="254" y="128" font-size="12" font-weight="700" fill="var(--accent)">Eval B → 正常重建并比对 .eval 文件</text>
  <text x="254" y="148" font-size="11.5" fill="var(--text-secondary)">samples_compared 正常计入</text>
  <text x="254" y="165" font-size="11.5" fill="var(--text-secondary)">不受 Eval A 解析异常影响</text>

  <path d="M562 66h22v32h18m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M562 138h22v-36h18" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="606" y="42" width="196" height="114" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="704" y="70" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">最终审计报告</text>
  <text x="704" y="96" font-size="11.5" text-anchor="middle" fill="var(--text)">2 evals, 1 sample compared</text>
  <text x="704" y="118" font-size="11.5" text-anchor="middle" fill="var(--text)">2 unreadable findings</text>
  <text x="704" y="140" font-size="11.5" font-weight="600" text-anchor="middle" fill="var(--accent)">CLI 保持失败退出码</text>

  <rect x="18" y="190" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="213" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">“继续核完其余评测”绝不等于“忽略坏记录”：只要存在任何 finding，审计退出状态仍为失败。</text>
</svg>`,
  sections: [
    {
      heading: '为什么审计工具遇到单条坏记录不能直接 crash',
      body: [
        '防篡改审计（`tamper_check_store`）面向的是包含多场评测的整个存储目录。实际运维里，单个对象可能因磁盘损坏、字段被改坏或由更新版本写入（`NewerStoreVersionError`）而无法解析。如果解析器直接向外抛异常中断，审计员既看不到到底坏了哪几个 key，也拿不到同一目录里其他完好评测的核验结果。',
        '`_tamper_check.py` 把“读不出来”正式建模成一等审计发现 `unreadable_record`：在 `_read_eval()` 遍历单个 eval 的所有 key 时，遇到 `UnreadableRecordError` 就调用 `finding("unreadable_record", str(ex), key)` 记录下来，继续扫完该 eval 的其余 key，避免漏报同一 eval 里的第二处损坏。',
      ],
      evidence: ['tamper-unreadable-error', 'tamper-read-eval'],
    },
    {
      heading: '隔离损坏 eval 但保留链路元数据，同时守住失败退出码',
      body: [
        '当一个 eval 出现任意 `unreadable_record` 时，`_read_eval()` 立即返回 `_unchecked_eval(findings, start, keys, stored)`——不再拿着半截记录去和 `.eval` 文件做无意义的对比，但如果它的 `start` 记录可读，仍会保留 `prior_eval_id` 和 `nonce`，保证指向它的重试链与重评记录不会跟着断链。',
        '`test_unreadable_records_leave_other_evals_checked` 构造了一个同时包含完好评测与伪造损坏评测（`start["eval_id"] = 1` + `sample["version"] = STORE_VERSION + 1`）的存储：CLI 既以失败退出并明确报出两个损坏 key 的 `unreadable_record` finding，又把完好评测的样本完整比对完毕（`2 eval(s), 1 sample(s) compared, 2 finding(s)`，`report.samples_compared == 1`）。',
      ],
      evidence: ['tamper-read-eval', 'test-tamper-partial-audit'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装 `inspect_ai` 依赖运行 pytest，也未测试真实云对象存储（如 S3/GCS）权限拒绝或归档恢复场景；结论基于固定提交 `5205035e` 源码与单测静态核对。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `5205035e` 的 `_tamper_check.py` 与 `test_tamper_evident_store.py`：同库放置一份完好评测与一份含非法 start 字段 + 高版本 sample 的损坏评测。',
    assertion:
      '损坏记录产生各自独立的 `unreadable_record` finding，CLI 返回失败退出码；完好评测仍被比对（`samples_compared == 1`）。',
    result:
      '本轮未在本地安装 `inspect_ai` 依赖运行 pytest；结论基于固定提交 `5205035eeb8a018cb37b68105f8f5a876d4c5bdf` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 3 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 pytest，未验证真实对象存储权限错误、网络超时或归档冷存储恢复路径。',
    command:
      '在 inspect_ai 仓库安装测试依赖后运行：pytest -q tests/log/test_tamper_evident_store.py -k "unreadable_records_leave_other_evals_checked"',
  },
  invariants: [
    '单条记录的解析或版本不兼容异常必须收敛为 `unreadable_record` finding，不得中断同库其余 eval 的审计。',
    '存在 `unreadable_record` 时跳过该 eval 的深度比对，但最终报告仍必须保留所有 finding 并让审计以失败状态退出。',
  ],
  codeExcerpts: [
    {
      title: '按 key 收集 unreadable_record 并隔离损坏 eval',
      lang: 'python',
      code: `for key in keys:
    try:
        stored[key] = _parse_record(record_type, key, read(key))
    except UnreadableRecordError as ex:
        finding("unreadable_record", str(ex), key)

if any(f.kind == "unreadable_record" for f in findings):
    return _unchecked_eval(findings, start, keys, stored)`,
      caption: '本站伪代码，提炼 `_read_eval()` 将解析错误转化为独立审计发现并保护其余评测检查的机制。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.16',
      ref: '5205035',
      url: 'https://github.com/UKGovernmentBEIS/inspect_ai/commit/5205035eeb8a018cb37b68105f8f5a876d4c5bdf',
      change: '在防篡改日志校验中把无法读取或版本过新的记录建模为 `unreadable_record` finding，确保同库其余评测继续受检且失败信号不丢失。',
    },
  ],
  engineeringChecklist: [
    '写批量审计/校验器时，把“单对象不可读”做成结构化 finding 而不是未捕获异常，防止一条坏数据遮蔽整个批次的真实状态。',
    '遇到坏对象时继续扫描其余对象，但必须保留非零退出码，绝不能“跳过坏记录然后返回成功”。',
    '提前为存储格式版本号（`STORE_VERSION`）设计显式的 `NewerStoreVersionError`，避免老版本审计工具把新格式误判成篡改。',
  ],
  relatedLessonIds: ['evals-and-verification'],
  relatedArticleIds: ['anthropic-demystifying-evals', 'langchain-docs-agent-trace-eval'],
};

export default teardown;
