import type { DeepDiveArticle } from '../types';

export const ENGINEERING_ARTICLES: DeepDiveArticle[] = [
  {
    id: 'deepseek-harness-compaction',
    vendor: 'deepseek',
    date: '实现文档 · 2026.12 核对',
    sortOrder: 202612,
    titleEn: 'DeepSeek Harness: Compaction subsystem',
    titleZh: 'DeepSeek Harness：压缩之后，怎样重建同一份上下文？',
    url: 'https://github.com/deepseek-ai/deepseek-harness/blob/841f76d3c51966375ebed9b25512ebce4ac020797/docs/subsystems/compaction.md',
    officialZhUrl: 'https://github.com/deepseek-ai/deepseek-harness/blob/841f76d3c51966375ebed9b25512ebce4ac020797/docs/subsystems/compaction.zh.md',
    sourceArchive: {
      path: 'sources/deepseek-compaction.html',
      label: '站内授权原文（中文）',
    },
    difficulty: '进阶',
    readMinutes: 7,
    tags: ['context-engineering', 'protocol-runtime', 'memory'],
    oneLiner: '用同一份事件历史推导会话视图，把压缩做成可审计的状态变更，而不是就地删除消息。',
    keyTakeaways: ['原始事件与模型看到的工作视图分开保存。', '压缩尝试的生命周期、模型可见替换点、落盘都要分清。', '重放和并发校验比单看摘要是否通顺更重要。'],
    sections: [
      {
        heading: '先分清三份东西',
        body: [
          '事件库保留发生过的事实；当前视图说明哪些消息要送给模型；摘要是替换进入当前视图的新内容。DeepSeek 的设计用事件记下压缩尝试，并由专门的替换检查点改变模型视图。记录成功并不等价于删去旧事件。',
        ],
      },
      {
        heading: '它解决了什么边界问题',
        body: [
          '手动压缩产生摘要要耗时。此间可能有新消息进来，不能用旧快照把新消息覆盖掉。文档明确区分被选择的会话片段与后来加入的内容，并在写入替换前复核。阅读实现时，把压缩失败、压缩成功但写入未确认、重复恢复这几种状态分开看。',
        ],
      },
      {
        heading: '给 Step 05 加个可见验收',
        body: [
          '本站实验：准备几条旧工具结果，开始压缩后再追加一条需求更正。完成后重启，从同一事件序列分别重建两次视图。验收不是“输出能变短”，而是两次视图一致、更正仍在、原始记录仍可追溯。',
        ],
      },
    ],
    engineeringChecklist: [
      '用稳定的消息或事件标识定位被压缩片段，不按数组当前位置盲删。',
      '测试压缩失败、期间追加和重启后恢复。',
      '把摘要里的项目状态视为可复查内容，不让它覆盖已批准的需求或审批记录。',
    ],
    relatedLessonIds: ['context-engineering', 'memory-and-long-running'],
  },
  {
    id: 'meituan-merchant-agent-eval',
    vendor: 'meituan',
    date: '2026.11',
    sortOrder: 202611,
    titleEn: 'Meituan agent evaluation white paper: merchant AI assistant',
    titleZh: '美团商家 Agent：先证明评测尺子可信，再改 Agent',
    url: 'https://tech.meituan.com/2026/11/17/Agent-Evaluation-White-Paper-02.html',
    sourceLanguage: 'zh-CN',
    difficulty: '进阶',
    readMinutes: 7,
    tags: ['evals-observability', 'tools-mcp'],
    oneLiner: '从实际工具和业务证据定位失败：先核对评测器，再判定是规则、模型、环境还是评测本身出了问题。',
    keyTakeaways: ['从执行记录能取证的部分由代码判。', '模型判分负责业务语义，不代替动作事实。', '正例、反例和边界例用于校准评测器本身。'],
    sections: [
      {
        heading: '一条失败分数不能告诉你怎么改',
        body: [
          '原文把一次任务拆成可判断的检查项，再按多次运行汇总。实际改造时，要能回到相应调用位置：函数选没选对、参数和数据范围对不对、有没有过早停止。如果取证错了，改模型可能只是在调一个不可信的分数。',
        ],
      },
      {
        heading: '如何把方法搬到其他业务',
        body: [
          '本站样例：让 Agent 核查一组虚构库存订单。是否查过规定的两个店铺、是否越权，由调用记录判断；是否解释了缺货原因，再用带反例的评分标准判断。把越权成功和最终文案写得漂亮分成两个结果，禁止用后者抵消前者。',
        ],
      },
      {
        heading: '能复用方法，不等于复现业务成绩',
        body: ['可从文章复用的是取证粒度、评测器校准和故障归因顺序。这不是公开业务数据集上的独立复验，不应把案例结论外推为组织通用提效。'],
      },
    ],
    engineeringChecklist: [
      '每个必要检查项记录可复核的来源和失败原因。',
      '保留真实业务专家确认过的正、反和临界案例。',
      '改动评分标准或 Trace 解析时，同样运行固定回归集。',
    ],
    relatedLessonIds: ['evals-and-verification', 'agent-loop-protocol'],
  },
  {
    id: 'ant-embeddings-vs-grep',
    vendor: 'ant',
    date: '2026.11',
    sortOrder: 202611,
    titleEn: 'Embeddings vs. Grep: Rethinking the Dense Advantage in Code Search',
    titleZh: '蚂蚁研究：代码检索要不要上向量？先把词法基线做公平',
    url: 'https://arxiv.org/html/2611.20455v1',
    extraUrl: {
      label: '作者公开的实验仓库',
      url: 'https://github.com/hq-bench/repo-premium',
    },
    difficulty: '进阶',
    readMinutes: 8,
    tags: ['context-engineering', 'tools-mcp', 'evals-observability'],
    oneLiner: '不从论文标题推导“rg 完胜”。先比较同样粒度、同样资料与可解释成本下，到底找对了什么。',
    keyTakeaways: [
      '改进 BM25 基线和加入查询线索会改变比较结果。',
      '论文尺度主要是文件排序，不是 Agent 修改正确率。',
      '代码库结构变化与老入口误导，需要单独造验收用例。',
    ],
    sections: [
      {
        heading: '论文真正比较了什么',
        body: [
          '作者比较了向量检索与词法检索的多个版本，而不是拿原始 `rg` 命令同向量索引简单对打。调过的全文 BM25 以及带模型生成定位线索的词法方案，使差距在论文的核心数据上收窄。它提供的是值得验证的条件，不是对公司技术栈的统一选型结论。',
        ],
      },
      {
        heading: '为什么文件榜单不能代替交付验收',
        body: [
          '核心集规模和语言覆盖都有边界，标注来自某一份参考改动触及的文件。文件排得靠前不代表当前职责落点正确，也不意味着真正修改、测试或保留了最新需求。',
        ],
      },
      {
        heading: '用业务导航卡做公平对照',
        body: [
          '本站试验建议：冻结同一 Java 仓库版本和模型预算，对照 `rg` 原样、业务导航卡加 `rg`、必要时再加结构化索引。保留一个仍存在但已不负责处理的旧入口。分别统计定位路径、改动范围、测试结果和人工返工；不要把先验给更多信息的方案算成免费。',
        ],
      },
    ],
    engineeringChecklist: [
      '公开每组的文件范围、索引粒度、调参集及查询生成成本。',
      '让评审能分开打分：找到入口、遵守范围、通过业务验收。',
      '记录版本变化导致的过期线索，不把搜索命中当职责命中。',
    ],
    relatedLessonIds: ['tools-and-mcp', 'context-engineering', 'evals-and-verification'],
    sourceArchive: {
      path: 'sources/ant-embeddings-vs-grep-v1.pdf',
      label: '站内授权原文（英文 PDF）',
      note: '原作：Siqiao Xue、Ziyin Zhang、Zihan Liao、Jin Qin、Yixiang Mu、Hang Yu。arXiv v1 英文原件，未作修改。',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    },
  },
  {
    id: 'didi-helixharness-knowledge-archive',
    vendor: 'didi',
    date: '实现文档 · 2026.12 核对',
    sortOrder: 202612,
    titleEn: 'HelixHarness: First feature — filter a task list',
    titleZh: '滴滴 HelixHarness：什么时候该把经验写回知识库？',
    url: 'https://github.com/didi/helixharness/blob/70d90024d31c65c9829de999457f13080aaac83f/examples/README.md',
    sourceLanguage: 'zh-CN',
    sourceArchive: {
      path: 'sources/didi-helix-task-filter.html',
      label: '站内授权原文（含中文步骤）',
    },
    difficulty: '进阶',
    readMinutes: 6,
    tags: ['memory', 'long-running', 'evals-observability'],
    oneLiner: '用一条可独立验收的小需求看清提案、实现、归档的分界，不把聊天记录变成不可审计的团队规则。',
    keyTakeaways: ['先把任务和验收标准冻结，再开始改。', '验收通过与已完成评审和归档，是不同状态。', '归档只提取经确认且以后还适用的知识。'],
    sections: [
      {
        heading: '为什么选任务筛选示例，而不是产品介绍',
        body: [
          '该示例给的是合成任务、起始代码、基础测试和一份独立验收。起始代码会故意过不了新功能验收。这能验证测试确实覆盖新增行为；先跑在起始版本上，再看实现结果，比只展示一段完成日志更有说服力。',
        ],
      },
      {
        heading: '把知识更新当作一次有边界的变更',
        body: [
          '工作过程保留任务文件、测试和证据；归档才判断哪些结论应进入项目共享材料。本站建议留下适用范围、证据、经谁确认和如何撤回。某次跑通的绕行路径、偶然成功的提示词和某个宿主独有的支持范围，不应该变成通用规则。',
        ],
      },
      {
        heading: '能跑验收，也不等于跑过所有宿主',
        body: ['示例材料给出操作过程和预期工件，并没有声称这些工件已由模型录制完成。比较宿主时，应把契约测试与真实模型运行分开记录。'],
      },
    ],
    engineeringChecklist: [
      '先证明新验收在旧行为上失败，避免验收放水。',
      '把业务测试、代码评审和知识归档分别留证。',
      '选出一条经批准的稳定知识，再做第二个任务验证是否能正确加载而不过度泛化。',
    ],
    relatedLessonIds: ['project-context-skills', 'evals-and-verification', 'memory-and-long-running'],
  },
  {
    id: 'langchain-docs-agent-trace-eval',
    vendor: 'langchain',
    date: '2026.12',
    sortOrder: 202612,
    titleEn: 'Fine-tuning an open model on our docs agent\'s traces',
    titleZh: 'LangChain 实测：离线分数涨了，线上为什么还要再验一次？',
    url: 'https://www.langchain.com/blog/fine-tuning-an-open-model-on-our-docs-agents-traces',
    difficulty: '进阶',
    readMinutes: 8,
    tags: ['evals-observability', 'tools-mcp', 'auto-evolution'],
    oneLiner: '12 月 2 日 LangChain Labs 复盘文档 Agent 的微调与上线：把工具调用、延迟和答案质量放在一起，比算法名称更重要。',
    keyTakeaways: ['先冻结评测中的工具和资料，再比较模型。', '困难留出集的分数不等于自然流量下的正确率。', '上线决策要同时看证据、长尾耗时和成本。'],
    sections: [
      {
        heading: '这篇值得收，不是因为它用了微调',
        body: [
          '团队从真实问题构建任务，再用接近生产的模拟环境隔离变化。作者报告的评测用了 128 个留出问题、每题多次尝试，并刻意提高了困难问题占比。文章给出的是该文档 Agent 的受控结果，不是模型在任意任务上的胜率。',
        ],
      },
      {
        heading: '为什么不能只看最高分',
        body: [
          '训练能改善回答，也可能教会模型发起更多工具调用。文中对比的方案出现过质量上升、响应时间却明显变长的取舍。线上还需要并行观察依据是否匹配、长尾延迟与真实流量下的成本，而不是把离线分数直接变成自动发布门禁。',
        ],
      },
      {
        heading: '不花训练预算也能学到的做法',
        body: [
          '本站试验：把同一批文档问答固定到同一份快照，用相同工具做两轮对照；保留明确无答案和需要多证据的问题。上线前分别验答案与引用，再比较超时率和每个成功任务的调用数。内部原始数据与报告数字不是本站复验结果。',
        ],
      },
    ],
    engineeringChecklist: [
      '固定查询、工具、资料版本与评分规则，再比较每组的多次试验。',
      '分开报告困难样本集与自然流量指标，不混算。',
      '成本按成功任务统计，同时观察证据真实性和长尾延迟。',
    ],
    relatedLessonIds: ['evals-and-verification', 'context-engineering', 'tools-and-mcp'],
  },
];
