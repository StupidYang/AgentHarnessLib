import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'harbor-regrade-retry',
  repo: 'harbor-framework/harbor',
  repoUrl: 'https://github.com/harbor-framework/harbor',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '532f244b89d546fb4dd39448be09c4526c784661',
  analyzedDate: '2026.12',
  sortOrder: 20261215,
  title: 'Harbor 重评得了 0 分，还要再跑一遍吗？',
  subtitle: '一次重评里有三种判断。评分是否完成、原任务哪里失败、分数能否纳入统计。',
  domain: '评测与训练',
  mechanisms: ['终止条件', '重试与退避', '评分规则'],
  scenarios: ['评测结果失真', '判断任务是否完成'],
  difficulty: '入门',
  readMinutes: 7,
  oneLiner: '一个 Agent 做到一半碰上限流。第二天你换了评分规则，只想拿昨天留下的文件再判一次。评分器正常返回了 0 分，结果里却还有限流异常。假如你在写重试队列，你会再排一次吗？',
  keyFindings: [
    '先分清谁失败了。原尝试里的异常可以被带到新的重评结果里。',
    '重评一旦拿到 `verifier_result`，队列就返回。即使奖励是 0，也不再因为历史异常重复执行。',
    '是否计入统计，还要检查 `reward_valid`。退出重试只回答队列要不要继续。',
  ],
  sourceFiles: [
    {
      id: 'mode',
      path: 'src/harbor/models/trial/config.py',
      symbol: 'is_regrade',
      lines: [557, 562],
      role: '从 source_trial 判定是否是重评。',
    },
    {
      id: 'history',
      path: 'src/harbor/trial/regrade.py',
      symbol: '_source_agent_exception',
      lines: [717, 760],
      role: '评分之后带回原 Agent 或准备阶段的异常，过滤掉旧评分异常。',
    },
    {
      id: 'retry',
      path: 'src/harbor/trial/queue.py',
      symbol: '_execute_trial_with_retries',
      lines: [172, 218],
      role: '先识别已有重评结果，再决定是否进入普通错误重试。',
    },
    {
      id: 'score',
      path: 'src/harbor/models/trial/result.py',
      symbol: 'reward_valid',
      lines: [129, 151],
      role: '汇总任务和步骤异常，按错误策略判断分数是否有效。',
    },
    {
      id: 'case',
      path: 'tests/unit/test_regrade.py',
      symbol: 'test_queue_stops_retrying_after_regrade_succeeds',
      lines: [655, 707],
      role: '固定历史限流错误，比较单步、多步和评分环境首次超时。',
    },
  ],
  diagramTitle: '读一份带旧错误的新结果',
  diagramCaption: '示例取自单步重评。把停止重试、保留历史、统计资格放在不同位置判断。',
  diagramSvg: `<svg viewBox="0 0 820 214" width="820" height="214" role="img" aria-label="读一份带旧错误的新结果">
  <rect x="1" y="1" width="818" height="212" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />
  <rect x="16" y="17" width="246" height="132" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="139" y="46" font-size="14" font-weight="700" text-anchor="middle" fill="var(--accent)">原任务留下产物</text>
  <text x="139" y="78" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">执行时遇到限流</text>
  <text x="139" y="104" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">保存异常和当时的文件</text>
  <text x="139" y="130" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">下一轮只重新评分</text>
  <path d="M266 82h15m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2"/>
  <rect x="287" y="17" width="246" height="132" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="410" y="46" font-size="14" font-weight="700" text-anchor="middle" fill="var(--accent)">评分器返回结果</text>
  <text x="410" y="78" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">reward = 0.0</text>
  <text x="410" y="104" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">旧的限流记录仍然保留</text>
  <text x="410" y="130" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">队列停止重评</text>
  <path d="M537 82h15m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2"/>
  <rect x="558" y="17" width="246" height="132" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="681" y="46" font-size="14" font-weight="700" text-anchor="middle" fill="var(--accent)">汇总器决定取舍</text>
  <text x="681" y="78" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">检查分数字典和异常策略</text>
  <text x="681" y="104" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">再判断 reward_valid</text>
  <text x="681" y="130" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">单独记录有效样本数</text>
  <rect x="16" y="162" width="788" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="185" text-anchor="middle" font-size="13" font-weight="600" fill="var(--text)">同一个结果可以同时含有分数和错误。先确认错误来自哪一次执行。</text>
</svg>`,
  sections: [
    {
      heading: '一次执行结束，任务的历史还在',
      body: [
        'Harbor 把一次具体任务的执行称为 trial。它可以保留产物、运行信息、异常和评分结果。重新评分时，配置里的 `source_trial` 指回原来的尝试。重评关注如何评价已有产物，不负责让昨天那个限流请求成功。',
        '看单步路径。新评分器先执行，结果写到 `verifier_result`。接着代码检查旧异常的时间和阶段，保留源任务中属于 Agent 或准备阶段的错误，避免混入已过时的评分器错误。这就解释了开头看似矛盾的结果。',
      ],
      evidence: ['mode', 'history'],
    },
    {
      heading: '重试条件只改了一处，省下了什么',
      body: [
        '假如队列第一件事就是遍历所有异常，看到一个允许重试的历史错误就会重跑。这一轮即使顺利拿到分数，下轮依然会带回同一个错误。把最大重试次数调高，只会让相同评分重复更多次。',
        '`532f244b` 在通用重试判断前加了一条更具体的返回条件。当前任务是重评，且评分结果对象已存在，就直接返回。这里检查的是对象是否存在，没有拿奖励数值当布尔值。',
      ],
      evidence: ['retry'],
      callout: {
        type: 'practice',
        title: '先猜一次调用次数',
        content: '把最大重试次数设为 2。若第一次评分环境启动超时，第二次返回 0 分，单步用例一共调用评分器 2 次。旧限流记录还在，也不会触发第 3 次。',
      },
    },
    {
      heading: '把一个变量换掉，再看两组对照',
      body: [
        '上游的三个用例都先把限流异常写进源记录，再交给同一个队列。单步且一次成功，评分器调用 1 次。单步且首次启动失败，调用 2 次。两步都顺利的样本也调用 2 次，因为本来就要逐步评分。',
        '最后两组调用次数相同，原因完全不同。如果运行日志只有一个全局重试计数，你很难区分必要的第二步和额外的一次失败。至少要把源任务、重评尝试与步骤编号分开。',
      ],
      evidence: ['case'],
    },
    {
      heading: '报表里的 0 分，分母怎么算',
      body: [
        '`recorded_exceptions()` 先读任务级异常，再按步骤收集异常。`reward_valid` 还要求存在非空的奖励字典，并且相关错误策略都允许使用分数。`{reward: 0.0}` 这个字典有内容，至于结果是否有效，还要看异常策略。',
        '看板上建议分别统计评分完成数、有效分数数和任务通过数。只报一个“成功率”，很容易把重评流程变稳定误读成模型能力变强。',
      ],
      evidence: ['score'],
    },
  ],
  verification: {
    input: '源记录带限流异常，返回 0 分。分别使用单步成功、单步先超时再成功、正常两步三组输入。',
    assertion: '评分器调用次数依次为 1、2、2。三个结果都保留原异常和新评分结果。',
    result: '在固定提交的仓库根目录运行上游这三组参数化测试，3 组通过。测试替换了环境和评分调用。临时环境未安装这条路径不需要的 LiteLLM，pytest 报告了弃用提示。',
    limit: '未调用外部模型，未启动真实沙箱。这里没有测全量报表或推导某个错误策略一定保留分数。',
    command: 'python -m pytest -q -o asyncio_mode=auto tests/unit/test_regrade.py::TestRegradeTrial::test_queue_stops_retrying_after_regrade_succeeds',
  },
  invariants: ['保留原任务异常不会自动触发成功重评的再次执行。', '没有评分结果时，仍要结合异常种类和重试预算判断下一步。', '重试完成、奖励有效和得分为正是三个独立条件。'],
  codeExcerpts: [
    {
      title: '把重评分支放在普通重试前',
      lang: 'python',
      code: 'def next_action(is_regrade, verifier_result, errors, can_retry):\n    if is_regrade and verifier_result is not None:\n        return "return_result"\n    if not errors or not all(can_retry(e) for e in errors):\n        return "return_result"\n    return "check_retry_budget"',
      caption: '本站按队列分支改写的示意。省略了创建任务、退避等待和清理等步骤。',
    },
  ],
  crossRepoCompare: [
    {
      repo: 'UKGovernmentBEIS/inspect_ai',
      approach: '对固定的模型输出核对选项解析以及评分器的判定。',
      tradeoff: '先确认评分的含义，再检查重评队列是否做了多余的工作。两者都可以用相同输入复查。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.15',
      ref: '532f244',
      url: 'https://github.com/harbor-framework/harbor/commit/532f244b89d546fb4dd39448be09c4526c784661',
      change: '重评获得评分结果后直接返回，避免因源任务遗留异常重复执行。',
    },
  ],
  engineeringChecklist: ['用真正的 0 分测试返回分支，再单独测试没有结果对象。', '保留源任务错误及其阶段，另记重评本身的错误。', '统计时同时展示总样本、有效样本和重评次数。'],
  relatedLessonIds: ['evals-and-verification', 'background-tasks'],
  relatedArticleIds: ['meituan-merchant-agent-eval', 'anthropic-demystifying-evals'],
};

export default teardown;
