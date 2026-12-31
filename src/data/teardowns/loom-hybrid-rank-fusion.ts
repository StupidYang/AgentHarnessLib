import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'loom-hybrid-rank-fusion',
  repo: 'ClickHouse/loom',
  repoUrl: 'https://github.com/ClickHouse/loom',
  language: 'Python',
  subsystem: 'retrieval',
  commitSha: 'abf49c32804db201819f50b1b1d1978aa29d3377',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: '混合代码检索里，排序第一和证据充分各怎么判',
  subtitle: 'Loom 用 RRF 合并名次，并保留检索路径与置信度',
  domain: '检索与RAG',
  mechanisms: ['检索排序', '评分规则', '结果校验'],
  scenarios: ['检索结果不准'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '排在候选前面、过了证据门槛、有实测向量信号，在 Loom 的代码搜索中都有独立依据。',
  keyFindings: ['RRF 使用各路内的名次，异构词法分数和向量距离无需直接相加。', '候选来源记录实际参加的分支，向量余弦未知时置信度和放行判定使用独立字段。'],
  sourceFiles: [
    {
      id: 'fuse',
      path: 'server/code/app/search/fusion.py',
      symbol: '_rrf_fuse',
      lines: [81, 125],
      role: '基于名次融合候选',
    },
    {
      id: 'fixture',
      path: 'tests/unit/test_code_search_fusion.py',
      symbol: 'test_rank_agreement_beats_a_single_leg_score_gap',
      lines: [18, 41],
      role: '交叉排名样例',
    },
    {
      id: 'calibrate',
      path: 'server/code/app/search/calibrate.py',
      symbol: '_calibrate',
      lines: [15, 85],
      role: '分离放行判断和余弦置信度',
    },
    {
      id: 'routes',
      path: 'tests/unit/test_code_search_provenance.py',
      symbol: 'test_single_leg_route_agreement_is_not_penalised_for_the_missing_leg',
      lines: [212, 252],
      role: '单路、混合路径与缺失向量测试',
    },
    {
      id: 'separate-confidence',
      path: 'tests/unit/test_code_search_provenance.py',
      symbol: 'test_the_confidence_reads_the_vector_legs_best_row_whatever_the_fusion_puts_first',
      lines: [302, 340],
      role: '实测余弦与融合门槛分别测量',
    },
    {
      id: 'legs',
      path: 'server/code/app/search/fusion.py',
      symbol: 'via',
      lines: [37, 56],
      role: '写候选来源和分支名次',
    },
  ],
  sections: [
    {
      heading: '三条候选的排名可以拿纸笔重算',
      body: [
        '测试把 A、B、C 在词法路排成这个次序，向量路则按 B、C、A 排列。以常数 60 算倒数名次和，B 得 `1/62 + 1/61`，A 得 `1/61 + 1/63`，C 得 `1/63 + 1/62`，所以 B 领先。40 的词法分数和 0.30 的向量距离各自确定本路名次。',
        '来源记录把每个结果对应的 `via` 和各路名次暴露给调用方。缺席分支的名次为 0，展示层可以标出只有词法证据的结果，而不误读为在向量路排名最前。',
      ],
      evidence: ['fuse', 'fixture', 'legs'],
    },
    {
      heading: '结果过门槛还能解释余弦读数缺席',
      body: [
        '候选完成融合后，`_calibrate` 先读取筛选门槛以及路线一致性。词法与向量的前十名有交集才记交叉支持，请求只运行一路时把未运行的路线排除在一致性分母之外。余弦置信度另从真实向量首行的距离计算。无向量行时，输出余弦缺席说明和 `UNREAD_CONFIDENCE`。',
        '反例把阈值设为 0.45，噪声底设为 0.22。主动请求 `legs=lexical` 时，内部替代值能达到 0.45，样例可放行。缺少 embedder 的降级路径保留 0.32，样例给出 `below_threshold`。两种情况下向量首行都缺席，报告中余弦仍未知。',
        '两路都返回时也可能出现不同读数。测试让 A 在融合榜首，融合侧读 0.8；向量榜首是 C，可信度侧从 0.9 读为 1.0。另一个用例中，向量可信度已到 1.0，双路无重合且最好的向量结果并列，融合放行仍以 `low_calibrated_confidence` 拒绝。',
      ],
      evidence: ['calibrate', 'routes', 'separate-confidence'],
    },
  ],
  verification: {
    input: '词法候选 A、B、C 与向量候选 B、C、A；对同一查询分别主动关闭向量路和移除 embedder。',
    assertion: '融合的 B 居首；无实测向量行持续标记未知；阈值 0.45 下两种路径各保留原判。',
    result: '仅静态核对固定提交的源码与测试断言，未本地执行。核读 RRF 名次测试、单路一致性和两种缺向量路径的断言。',
    limit: '排名和门槛由静态测试夹具提供，未验证实际语料召回或分数阈值是否适配其他模型。',
  },
  invariants: ['融合位置、余弦置信度、是否继续交给 Agent 使用分别按其来源解释。'],
  engineeringChecklist: [
    '用三候选交叉排名夹具重算融合名次，同时保留每路的名次。',
    '切换主动单路、无 embedder 和空向量结果，检查输出的余弦说明与退出原因。',
    '改变门槛后用真实任务重新验证答复质量，夹具分数仅用来钉住语义。',
  ],
};

export default teardown;
