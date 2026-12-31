import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'loom-replay-edit-history-eligibility',
  repo: 'ClickHouse/loom',
  repoUrl: 'https://github.com/ClickHouse/loom',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '32998de1617ff2ed177b6b4949cb8e6d0a139a37',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '经验重放本该挡下一条坏建议，为什么还要算这次回归？',
  subtitle: '分别重建读取当时的资格、交付事实与双跑成绩',
  domain: '评测与训练',
  mechanisms: ['事件重放', '评分规则', '结果校验'],
  scenarios: ['评测结果失真'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '同一道题，基线编辑正确，带记忆的版本改错了。离线重跑的筛选器认为那条经验当时不该发出。若因此把这次错改从分母里剔除，正好会隐藏筛选失守造成的回归。',
  keyFindings: ['经验资格按读取时刻之前每条记忆的最后观察重建。', '可比较用例先计比分变化，历史不可排序仍可观察编辑回归。'],
  sourceFiles: [
    {
      id: 'qualify',
      path: 'bench/replay_edit_lessons.py',
      symbol: 'eligible',
      lines: [35, 102],
      role: '依据精确目标、历史观察、版本所有关系和当前资格计算',
    },
    {
      id: 'paired',
      path: 'bench/replay_edit_lessons.py',
      symbol: 'exclusion',
      lines: [104, 120],
      role: '判定两路首次编辑前的交付与成绩能否比较',
    },
    {
      id: 'report',
      path: 'bench/replay_edit_lessons.py',
      symbol: 'report',
      lines: [128, 177],
      role: '先统计成败转换，再计算资格与交付差异',
    },
    {
      id: 'fixture',
      path: 'bench/test_replay_edit_lessons.py',
      symbol: 'test_history_and_grades_are_independent',
      lines: [71, 110],
      role: '固定七对输入及两次回归、一份不合资格交付',
    },
    {
      id: 'unordered',
      path: 'bench/test_replay_edit_lessons.py',
      symbol: 'test_unordered_history_cannot_hide_a_graded_regression',
      lines: [113, 163],
      role: '历史不明、漏交付和配对条件变化各有断言',
    },
  ],
  sections: [
    {
      heading: '用读的那一刻重建经验资格',
      body: [
        '给经验 X 两条观察，10 时有效，20 时被取代，而检索发生在 30。取每条记忆在读取时刻之前最新的记录，用目标代码位置和版本及当前适用状态判定 X 的版本。不要只收集历来合格过的观察，否则 10 时的版本会在 20 时失效之后残留在候选。反过来，把替代观察改到 50，30 时就还不该使用它。',
        '两次观察同一条记忆且时间相同，或者观察恰好与读取同一时刻，资格返回未知。对参与本次历史重建的观察，发现同一个交付凭据绑定到不同记忆会直接报错。晚于读取的观察会先跳过。',
      ],
      evidence: ['qualify', 'unordered'],
    },
    {
      heading: '允许查询历史失败，评分还可以存在',
      body: [
        '两路若运行条件、工具权限、交付时间或评分不可对照，样本记为排除。进入配对后，`report` 先按成绩累计 correct→wrong 等转换，如果实验路确实收到经验，还累计到 `with_delivery`。接下来才重建 `eligible`，记录交付了几条失格/无关经验、漏给了几条相关经验。',
        '测试把 20 时的替代版本改成 10 或 30 时的冲突观察，得到 `history_unknown=1`，同时 `paired.correct_then_wrong=1`。七对样本的整体断言中，回归计两次，其中一份已交付经验不具资格。将某次 recall 的错误评分改成正确将改变转换计数，观察时钟与资格材料保持相同。',
      ],
      evidence: ['paired', 'report', 'fixture', 'unordered'],
    },
  ],
  verification: {
    input: '保留一份被后续观察取代但已经交付的经验，令基线正确、实验错误；再让两条观察同一时间。',
    assertion: '状态不可排序一次，回归仍计一次；资格与实际交付分开统计。',
    result: '仅静态核对固定提交的源码与测试断言，未本地执行。核对了七对样本的完整计数，以及时间顺序未知仍计实际回归的参数化断言。',
    limit: '测试是合成 fixture。没有运行真实 Agent、没有评测实际编辑收益，也没有建立统计因果关系。',
  },
  invariants: ['时间顺序不明使资格未知，已可比较的成绩仍进入配对计数。', '没有交付的实验样本也能用于总体配对统计，`with_delivery` 只计实际收到凭据的样本。'],
  engineeringChecklist: ['给同一条经验分别注入读取前、读取后和与读取同时的状态变化，对照 eligible 结果。', '在相同历史输入下只改实验评分，验证 paired 的变化与资格统计相互独立。'],
};

export default teardown;
