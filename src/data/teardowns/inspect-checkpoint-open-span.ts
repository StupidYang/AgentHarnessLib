import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'inspect-checkpoint-open-span',
  repo: 'UKGovernmentBEIS/inspect_ai',
  repoUrl: 'https://github.com/UKGovernmentBEIS/inspect_ai',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '11208a9d2c67ca23fcb7c368217f37367dc366b8',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'Inspect AI 跨检查点仍打开的 span 怎么恢复？',
  subtitle: '拆解 `util/_checkpoint/hydrate.py` 的 `_wrap_prior_run`：用 `prior_run` 与 `checkpoint` span 分组还原跨检查点未闭合层级，不把日志层级等同任务重跑。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '当评测任务在打开的子 span 内连续保存两次检查点、崩溃后从最新检查点恢复时，`hydrate.py` 的 `_wrap_prior_run` 会将此前未闭合的先序事件包裹进受控的 `prior_run` / `checkpoint` 恢复分组并重建父子 span 链接，避免前端日志树断裂或把旧 span 误当成当前仍在执行。',
  keyFindings: [
    '`hydrate.py`（`11208a9d` L706-815）中的 `_wrap_prior_run(events, parent_span_id)` 在水合历史事件流时识别已有 `prior_run` 与 `checkpoint` 类型的 `SpanBeginEvent`，为跨检查点仍未闭合的 span 补齐分组边界与新的 `parent_span_id` 挂载点。',
    '连续保存两次检查点并恢复一次时，水合层以最新已提交快照为基准恢复沙箱与框架事件，同时在事件树中将前序运行清晰归入 `prior_run` 分组，与恢复后的新事件层级隔离。',
    '需明确边界：日志浏览器的 `prior_run` / `checkpoint` 分组层级只用于还原历史轨迹结构，不等同于那些跨检查点 span 内的业务任务在恢复后又被实际重新执行了一遍。',
  ],
  sourceFiles: [
    {
      id: 'inspect-hydrate-wrap-prior',
      path: 'src/inspect_ai/util/_checkpoint/hydrate.py',
      symbol: '_wrap_prior_run',
      lines: [706, 815],
      role: '水合阶段将先序运行事件按 `prior_run` / `checkpoint` 分组包裹并重接 `parent_span_id`，处理跨检查点未闭合 span 的层级归属。',
    },
    {
      id: 'test-inspect-resume-kill',
      path: 'tests/checkpoint/resume_kill_harness.py',
      symbol: 'checkpoint_retention',
      lines: [100, 185],
      role: '检查点崩溃-恢复测试夹具，配置快照策略、保留模式、崩溃信号与取消次数以验证多检查点恢复轨迹。',
    },
  ],
  sections: [
    {
      heading: '未闭合 span 跨越两次检查点后，水合如何保住日志树结构？',
      body: [
        '长程评测在子 span 尚未关闭时连续保存两次检查点，随后被信号终止并从最新检查点恢复。如果直接把旧事件流拼接到新运行里，未闭合的 `SpanBeginEvent` 会悬挂在根层级或吞掉后续新事件。',
        '`hydrate.py` 的 `_wrap_prior_run`（L706-815）专门在恢复水合阶段扫描历史事件中的 `prior_run` 与 `checkpoint` 标记，构造 `wrap_begin = SpanBeginEvent(...)` 对先序事件进行显式分组并校正 `parent_span_id`。读者在排查评测轨迹时应注意：日志查看器里看到的嵌套 restore 分组只是历史记录结构，不能据此推断被恢复的旧 span 内部步骤被再次实际执行。',
      ],
      evidence: ['inspect-hydrate-wrap-prior', 'test-inspect-resume-kill'],
    },
  ],
  verification: {
    input: '固定提交 `11208a9d` 的 `hydrate.py` 与 `tests/checkpoint/resume_kill_harness.py`：打开子 span、连续保存两次检查点、崩溃后恢复一次的事件流与最新检查点对照。',
    assertion: '`_wrap_prior_run` 正确识别 `prior_run` / `checkpoint` span 并重接父级层级，恢复基线对齐最新已提交快照。',
    result: '本轮未在本地运行 Inspect AI 崩溃恢复测试套件；结论基于固定提交 `11208a9d` 源码与测试夹具静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地 pytest 或真实 restic/沙箱崩溃恢复流程；日志层级不代表任务再次执行。',
    command: '在 inspect_ai 仓库根目录安装依赖后运行：pytest -q tests/checkpoint',
  },
  invariants: [
    '检查点水合阶段只恢复最新已提交快照并把先序事件封装在 `prior_run` / `checkpoint` 分组中，不让未闭合旧 span 污染恢复后的新事件树。',
    '前端/日志中的 restore span 层级仅表示轨迹归档关系，不等同于原任务再次执行。',
  ],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: '11208a9',
      url: 'https://github.com/UKGovernmentBEIS/inspect_ai/commit/11208a9d2c67ca23fcb7c368217f37367dc366b8',
      change: '【T-102 首次建立】拆解 Inspect AI 跨检查点未闭合 span 的 `_wrap_prior_run` 水合分组与层级恢复契约（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '为崩溃恢复事件流引入显式 `prior_run` 分组包裹，避免未闭合 span 在二次启动后错挂新事件。',
    '在排查恢复日志时区分“历史轨迹水合还原”与“实际重新执行”。',
  ],
  relatedLessonIds: ['evals-and-verification', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-demystifying-evals'],
};

export default teardown;
