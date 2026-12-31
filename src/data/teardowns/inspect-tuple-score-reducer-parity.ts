import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'inspect-tuple-score-reducer-parity',
  repo: 'UKGovernmentBEIS/inspect_ai',
  repoUrl: 'https://github.com/UKGovernmentBEIS/inspect_ai',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '09b05cbbec4e7a9818d71e5d59f48133c0d13db8',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  domain: '评测与训练',
  mechanisms: ['评分规则', '结果校验'],
  scenarios: ['评测结果失真'],
  difficulty: '进阶',
  readMinutes: 5,
  sourceFiles: [
    {
      id: 'coerce',
      path: 'src/inspect_ai/scorer/_metric.py',
      symbol: '_tuple_value_as_list',
      lines: [257, 266],
      role: '在字段校验之前统一元组与列表的表示'
    },
    {
      id: 'dispatch',
      path: 'src/inspect_ai/scorer/_reducer/reducer.py',
      symbol: '_first_scored',
      lines: [104, 115],
      role: '用已评分样本的结构选择求均值的入口'
    },
    {
      id: 'partition',
      path: 'src/inspect_ai/scorer/_reducer/reducer.py',
      symbol: 'score_length',
      lines: [650, 673],
      role: '排除未评分项，拒绝列表长度不一致'
    },
    {
      id: 'reduce',
      path: 'src/inspect_ai/scorer/_reducer/reducer.py',
      symbol: '_partition_list_scores',
      lines: [529, 547],
      role: '按位置收集合格值并计算统计量'
    },
    {
      id: 'roundtrip',
      path: 'tests/scorer/test_reducers.py',
      symbol: 'test_tuple_score_value_is_a_list',
      lines: [1466, 1476],
      role: '逐列均值和单条评分的 JSON 往返'
    },
    {
      id: 'length-test',
      path: 'tests/scorer/test_reducers.py',
      symbol: 'test_list_reducers_mismatched_lengths_raise',
      lines: [167, 195],
      role: '不论长列表先到还是短列表先到，长度变化都触发清晰错误'
    },
    {
      id: 'config',
      commitSha: '054862d5348b658f9f751a37f436fbfd6709c0ea',
      path: 'src/inspect_ai/scorer/_metrics/grouped.py',
      symbol: 'grouped',
      lines: [17, 26],
      role: '默认选按样本计算总体'
    },
    {
      id: 'group',
      commitSha: '054862d5348b658f9f751a37f436fbfd6709c0ea',
      path: 'src/inspect_ai/scorer/_metrics/grouped.py',
      symbol: 'scores_dict',
      lines: [78, 107],
      role: '按元数据分组并调用分组指标'
    },
    {
      id: 'aggregate',
      commitSha: '054862d5348b658f9f751a37f436fbfd6709c0ea',
      path: 'src/inspect_ai/scorer/_metrics/grouped.py',
      symbol: 'all_group_metric',
      lines: [109, 137],
      role: '重算总体与按组平均的分支'
    },
    {
      id: 'names',
      commitSha: '054862d5348b658f9f751a37f436fbfd6709c0ea',
      path: 'src/inspect_ai/scorer/_metrics/grouped.py',
      symbol: '_flatten',
      lines: [142, 162],
      role: '把区间展开并拒绝重复的最终键'
    },
    {
      id: 'interval',
      commitSha: '054862d5348b658f9f751a37f436fbfd6709c0ea',
      path: 'tests/scorer/test_metric.py',
      symbol: 'test_grouped_mapping_metric_reports_each_entry',
      lines: [840, 891],
      role: '七个样本分别验证全部与分组区间'
    },
    {
      id: 'duplicate',
      commitSha: '054862d5348b658f9f751a37f436fbfd6709c0ea',
      path: 'tests/scorer/test_metric.py',
      symbol: 'test_grouped_mapping_metric_rejects_duplicate_names',
      lines: [947, 961],
      role: '组名与字段名交叉重叠时的错误'
    }
  ],
  title: 'Inspect AI 的向量分数和分组区间，为什么不能都压成一个平均值？',
  subtitle: '先手算两轮的三列分数，再检查一张按组生成的区间报表',
  oneLiner: '同一道题跑两次，每次得到三项得分。应该保留三列平均值。换成分组统计，置信区间又有上下界两项。评测结果在写日志、求均值、生成列名时，都有机会被悄悄算成另一种东西。',
  keyFindings: [
    '元组在进入 Score 时就转换成列表，避免内存值与日志读回后的值走两套归约分支。',
    '按位置求均值要求不同轮次的列表等长。即便长度相同，业务也得保证每个位置含义不变。',
    '分组区间需要保留上下界。总体区间应在全部样本上重算，不能把各组的区间当成标量平均。'
  ],
  sections: [
    {
      heading: '先把平均分写在纸上',
      body: [
        '假设每轮按“选对工具、参数完整、结果可用”的顺序打分。第一次是 `(1, 0, 1)`，第二次是 `(0, 0, 1)`。同列相加除以二，得到 `[0.5, 0, 1]`。只报一个总分，你就看不见第二项连续失败。',
        '看提交 `09b05cb`。`Score` 在字段校验前把元组变成列表。均值归约器找到第一条已评分记录，用它的值类型决定走字典、列表还是标量计算。列表分支逐列收集可归约的值。回归用例既断言均值，也把第一条结果做一次 JSON 往返并检查读回的列表。',
        '如果第二次只交了两项，长度不一致会报错，测试交换两轮顺序也应得到相同结果。如果某个位置算出的值不可用，归约器按列跳过它。整列都没有可用值时结果为 NaN。',
        '换一个不改变长度的反例。第二轮如果把后两列对调，就会提交 `(0, 1, 0)`，统计值变成 `[0.5, 0.5, 0.5]`。代码无法知道结果可用性被写进了参数分数，列的业务含义要由评分器保证。'
      ],
      evidence: ['coerce', 'dispatch', 'partition', 'reduce', 'roundtrip', 'length-test']
    },
    {
      heading: '换一张报表，先看每组返回几项',
      body: [
        '另看提交 `054862d` 的分组指标。这是独立的标量评分例子。x 组三个值为 1、0、1，y 组四个值为 1、0、1、1。对每组运行 `ci()`，一组会产生下界和上界。`grouped` 把它们展开为 `x-lower`、`x-upper` 等列。',
        '默认总体列是把七条样本一起交给指标重算。上游测试分别对前三条、后四条、全部七条调用区间指标，再逐项比较值。设置 `all=False` 后只保留分组列。换成 `all="groups"` 则会遇到明确的错误，因为这里要平均的是每组返回的一整个字典。',
        '用普通均值可以看清两种口径的权重。七条样本中五条为 1，按样本算是 5/7。两个组权重相等时是 (2/3 + 3/4) / 2，得到 17/24。置信区间仍按各组或全体的实际样本计算。'
      ],
      evidence: ['config', 'group', 'aggregate', 'names', 'interval']
    },
    {
      heading: '最后看有没有两列挤进一个名字',
      body: [
        '把组名和字段名用连字符相接，看起来很直观。但 x 组的 `a-b` 与 x-a 组的 `b` 都叫 `x-a-b`。展开结果时如果简单覆盖，先写入的数值会消失。回归用例要求此处明确报出重名。',
        '所以评测回归至少要比较三样东西。第一轮分数写入再读出后保留了哪些位置，统计时每一列的分母是什么，最后结果中的列名能否唯一定位回原来的组和指标。'
      ],
      evidence: ['names', 'duplicate', 'roundtrip']
    }
  ],
  invariants: [
    '同一评分器跨轮输出的位置和含义需要稳定。',
    '按样本重算总体指标和对组分数求均值是两种不同操作。'
  ],
  verification: {
    input: '以两轮三维元组比较按列均值和 JSON 往返。另用 x、y 两组共七个标量，比较默认总体、关闭总体、要求按组平均和人为构造重名四种输入。',
    assertion: '向量均值为 [0.5, 0, 1]。默认区间与独立计算的各组及全体值相符，关闭总体只余四列。对区间字典取组均值与列名冲突都应报错。',
    result: '按示例手算三列均值及两种总体均值，分别静态复核两个固定版本的归约代码、区间测试和重名断言。未执行上游测试。',
    limit: '向量归约和分组区间来自两个版本、两套输入。没有把向量直接传给区间函数，也没有验证区间估计方法是否适合某个数据集。'
  },
  engineeringChecklist: [
    '将相同两轮评分同时走内存和日志读回路径，比较每列和类型，别只比总分。',
    '刻意少返回一列，再交换同长度列表中两列的位置，确认格式与业务含义各由谁检查。',
    '用不等大的分组标明总体权重，给组名和指标名各放一个连字符检验冲突。'
  ]
};

export default teardown;
