import type { DeepDiveArticle } from '../types';

export const ENGINEERING_ARTICLES: DeepDiveArticle[] = [
  {
    id: 'deepseek-harness-compaction',
    vendor: 'deepseek',
    date: '实现文档 · 2026.12 核对',
    sortOrder: 202612,
    titleEn: 'DeepSeek Harness: Compaction subsystem',
    titleZh: 'DeepSeek Harness：不删原始事件，如何让压缩后的上下文可重放？',
    url: 'https://github.com/deepseek-ai/deepseek-harness/blob/841f76d3c51966375ebed9b25512ebce4ac020797/docs/subsystems/compaction.md',
    officialZhUrl: 'https://github.com/deepseek-ai/deepseek-harness/blob/841f76d3c51966375ebed9b25512ebce4ac020797/docs/subsystems/compaction.zh.md',
    sourceArchive: {
      path: 'sources/deepseek-compaction.html',
      label: '站内授权原文（中文）',
    },
    difficulty: '进阶',
    readMinutes: 8,
    tags: ['context-engineering', 'protocol-runtime', 'memory'],
    oneLiner: 'DeepSeek Harness 压缩子系统设计文档：通过只追加的记账事件与表层替换操作（surfaceOp）更新模型工作视图，在不删除任何历史事件的前提下兼顾并发安全与崩溃恢复。',
    keyTakeaways: [
      '日志层与模型视图层分离：`compaction/start`、`compaction/summary`、`compaction/end` 三类记账事件仅写入会话日志，而摘要内容通过带 `surfaceOp: replace` 的消息替换模型当前可见视图（Surface），旧事件被遮蔽而非物理删除。',
      '全周期持久锁与崩溃检测：从追加 `compaction/start` 到写入摘要和替换检查点，最后才追加 `compaction/end` 释放锁；中途崩溃会在日志中留下可识别的未闭合锁，而非伪造成功状态。',
      '精细处理异步并发与配对边界：手动压缩期间允许无关空闲上下文注入，提交前仅重验被选中的位置跨度（若已变动则返回 `changed` 放弃覆盖），并强制保持工具调用与返回结果的配对完整。',
    ],
    sections: [
      {
        heading: '1. 核心机制：追加记账事件，而非就地删改消息数组',
        body: [
          '在很多简易 Agent 实现中，上下文压缩就是把 `messages` 数组的前半截直接删掉、换成一段摘要字符串。这样做一旦摘要漏掉关键约束，既无法审计原始工具输出，也无法在进程重启后确定性地复现任意时刻的模型输入。',
          'DeepSeek Harness 将压缩设计为独立于主循环的可选能力接口（`ctx.compaction`），严格区分底层会话事件日志（Log）与模型可见表层（Surface）。压缩生命周期产生的 `compaction/start`、`compaction/summary`、`compaction/end` 仅写入日志用于记账与重放，绝不直接发给模型；真正改变模型视野的是一条携带 `surfaceOp: { op: "replace", startSeq, endSeq }` 与事务标识检查点（`compactCheckpointSource`）的 `user/message`。被替换的旧节点只从当前 Surface 遮蔽（记录在 `shadowedSeqs` 中），原始事件依然完整保存在日志里。',
        ],
      },
      {
        heading: '2. 工程细节：并发追加、非单调序号与工具配对守恒',
        body: [
          '源码文档揭示了三个极易在生产环境中踩坑的边界问题，并给出了明确的不变量约束：',
        ],
        bullets: [
          '**手动压缩期间的新消息保护：** 调用模型生成摘要需要耗时。在手动空闲压缩（`compactNow`）等待摘要返回期间，系统可能注入了新的空闲上下文。实现没有用排他锁把新消息挡死或用旧快照粗暴覆盖，而是在提交替换前重新校验当初选定的表层位置跨度——只要该选区未被篡改，替换之后新注入的上下文仍会完整保留；若选区已变，则以 `changed` 错误码安全闭合本次尝试，不写入摘要替换。',
          '**按表层位置而非数值区间定位：** `shadowedRange` 表示当前表层上的起止节点位置跨度，而不是简单的递增序号区间。因为前一次压缩可能已经把高序号的新摘要节点插在了靠前的旧位置上，再次压缩时起点的 `start` 序号完全可能大于终点的 `end` 序号，必须以按表层顺序排列的 `shadowedSeqs` 为准。',
          '**先剪枝后摘要与工具配对检查：** 触发窗口压力或上下文溢出（`context-overflow`）时，`compaction-basic` 会优先调用确定性的 `ctx.toolResultPruner`（按 Unicode 码点裁剪超长工具输出中间段，避免截断代理对字符）重新测算 Token，够用就不必调用模型做摘要；若需压缩区间，则通过 `toolPairingBalancedBefore` / `toolPairingBalancedAfter` 校验边界，严禁把某次助手 `tool_call` 与对应的 `tool_result` 劈在压缩边界两侧。',
        ],
        callout: {
          type: 'practice',
          title: '本站实验建议：为 Step 05 上下文压缩补一组重放测试',
          content:
            '参考该设计检验你自己的压缩模块：先写入几条长工具输出并启动异步摘要，在摘要返回前模拟追加一条用户的需求变更，待压缩落盘后重启进程，从同一份事件日志重放推导两次模型视图。合格标准不是“文本变短了”，而是两次重放视图完全一致、中途追加的需求变更未丢失、且被遮蔽的原始工具记录仍可按序号追溯。',
        },
      },
      {
        heading: '3. 适用边界：什么时候值得引入这套复杂度？',
        body: [
          '这套事件溯源式压缩子系统并非零成本：你需要维护日志序号（`SessionSeq`）、表层投影逻辑、显式的失败分类（`busy` / `cancelled` / `changed` / `summary` / `commit` / `persistence`）以及独立的 Token 计量器（`ctx.tokenMeter`）。对于一次性短对话脚本，简单的确定性旧工具输出截断已经够用；但当你在构建支持长程编码、断点恢复、并发事件注入与线上故障回放的托管 Harness 时，这种“不可变日志 + 表层替换检查点”是非常扎实的工程范式。',
        ],
      },
    ],
    engineeringChecklist: [
      '区分只追加的原始事件日志与发给模型的当前视图（Surface），用带唯一事务 ID 的替换事件更新视图，不要物理覆写历史记录。',
      '用表层节点标识列表（而非数组下标或假设单调递增的数字区间）记录被压缩范围，并在边界处强制校验 `tool_call` 与 `tool_result` 成对出现。',
      '优先对超预算工具输出执行确定性首尾保留剪枝（注意按 Unicode 码点切分），仍超阈值再触发模型摘要。',
      '专门编写故障与并发用例：覆盖摘要调用失败、压缩期间插入新消息、以及进程在 `start` 与 `end` 之间崩溃后的锁恢复。',
    ],
    relatedLessonIds: ['context-engineering', 'memory-and-long-running'],
  },
  {
    id: 'meituan-merchant-agent-eval',
    vendor: 'meituan',
    date: '2026.11',
    sortOrder: 202611,
    titleEn: 'Meituan agent evaluation white paper: merchant AI assistant',
    titleZh: '美团商家 Agent 评测实践：先校准评测尺子，再迭代 Agent',
    url: 'https://tech.meituan.com/2026/11/17/Agent-Evaluation-White-Paper-02.html',
    sourceLanguage: 'zh-CN',
    difficulty: '进阶',
    readMinutes: 8,
    tags: ['evals-observability', 'tools-mcp'],
    oneLiner: '美团《Agent 评测白皮书》业务实践篇复盘商家 AI 助手（经营分析与巡检任务）：将长链路 SOP 拆解为代码取证与模型语义评分两类检查项，先校准评测器与人类专家一致，再按执行轨迹精准归因修复。',
    keyTakeaways: [
      '过程合规与结果文本分开判分：工具是否调对、时间窗口与门店参数是否合规等客观事实由代码直接查验执行轨迹（Trace）；开放性的业务归因与建议质量再交给带评分量表的模型评测器。',
      '先校准“裁判员”，再优化“运动员”：LLM 评测器天生偏爱排版工整但事实有误的“假通过”报告，必须用专家标注的正例、反例与边界例校准人机一致性后，分数才能指导迭代。',
      '基于完整 Trace 做故障归因：把失败具体定位到模型推理、Prompt / SOP 规则冲突、工具接口异常或评测标准缺陷，沉淀黄金集、错题集与挑战集支撑持续回归。',
    ],
    sections: [
      {
        heading: '1. 为什么长链路业务 Agent 常出现“离线高分、线上投诉”？',
        body: [
          '在商家经营分析与日常巡检这类多步骤场景中，Agent 需要先识别意图、拆解步骤、跨多个业务工具拉取数据，最后汇总成分析报告。美团团队在实践中发现，如果只对最终回复做粗粒度的文本打分，极易掩盖中间链路的严重偏差——例如 Agent 把本该查实时工具的问题路由到了静态知识库，或者查错了日期区间，却凭语言组织能力写出了一份措辞通顺的报告，骗过了粗放的自动评分。',
          '更棘手的是，单一总分无法回答工程团队最关心的问题：版本改动后指标波动，究竟是底座模型退化、Prompt 引导歧义、下游 SOP 规则自相矛盾，还是外部工具接口返回异常？没有过程级证据，改 Prompt 往往只是在盲目试错。',
        ],
      },
      {
        heading: '2. 核心方法：拆解 SOP 检查项、校准评测器与分层归因',
        body: [
          '白皮书围绕真实巡检与经营分析任务，梳理出一套可落地的评测与优化闭环：',
        ],
        bullets: [
          '**按证据类型拆分评分器：** 将业务 SOP 拆解为结果层、过程层、效率层与风险层检查项。凡是能从 `Trace`（执行轨迹）直接取证的客观动作——例如调用了哪个 Skill、传入的门店 ID 与日期边界是否正确、遇到异常或缺失数据时是否按规定停止或转交——一律优先用确定性代码评分器（Code-based Scorer）校验；而诊断逻辑是否贴合餐饮经营常识等主观语义，再使用细化规则的 LLM-as-a-Judge。',
          '**评测器校准（Evaluator Calibration）：** 针对模型裁判容易“给长文高分”的系统性偏置，团队用业务专家确认过的真实标注集（含标准正例、典型错误反例与临界样本）反复检验评分器的人机一致性，修补评分标准中的歧义，防止“评测分数上涨、业务风险反而升高”。',
          '**错误分析（Error Analysis）与分类回归集：** 对未通过样本回溯完整 `Trace` 定责，区分模型能力短板、提示词/规则问题与环境问题；同时将线上高频场景、历史踩坑与高难边界分别沉淀为黄金集、错题集与挑战集，纳入每次模型切换、Prompt 调整或新增工具时的门禁回归。',
        ],
        callout: {
          type: 'warning',
          title: '本站解读：严禁让“文笔加分”抵消“动作越界”',
          content:
            '迁移这套方法时有一个常见反模式：把所有检查项加权平均成一个总分。比如在一个跨门店库存核查任务里，Agent 传入了未授权的门店参数（越权读取），最后却写出了一篇结构清晰的缺货说明。工程上必须把“权限与参数合规”设为独立的一票否决项（Hard Gate），绝不能用最终文案的高分去抵消中间动作的违规。',
        },
      },
      {
        heading: '3. 阅读边界：复用工程闭环，而非照搬内部业务数字',
        body: [
          '本文是一篇企业内部业务落地复盘，其评测集与线上流量绑定美团自有的商家业务体系与内部评测平台。外部团队最有价值的收获，是复用其“先拆解 Trace 可验证检查项 → 用专家反例校准评测器 → 按轨迹归因是改规则、修工具还是换模型”的先后顺序，而不是脱离自身业务数据去套用某一个具体的准确率数字。',
        ],
      },
    ],
    engineeringChecklist: [
      '把评测指标拆成两层：工具选择、参数范围与异常停机等事实由代码解析 `Trace` 判定，禁止全靠大模型凭印象打总分。',
      '将安全红线、权限边界与核心参数正确性设为独立门禁（一票否决），不与行文流畅度等软指标加权混算。',
      '上线或修改 LLM 评分器前，先在专家确认过的正例、典型反例与边界样本集上跑通一致性校准。',
      '每次变更评分量表或 `Trace` 解析脚本时，像管理业务代码一样在固定回归集上重跑校验，防止尺子本身漂移。',
    ],
    relatedLessonIds: ['evals-and-verification', 'agent-loop-protocol'],
  },
  {
    id: 'ant-embeddings-vs-grep',
    vendor: 'ant',
    date: '2026.11',
    sortOrder: 202611,
    titleEn: 'Embeddings vs. Grep: Rethinking the Dense Advantage in Code Search',
    titleZh: '蚂蚁研究：代码检索该不该上向量索引？先把词法基线对齐',
    url: 'https://arxiv.org/html/2611.20455v1',
    extraUrl: {
      label: '作者公开的实验仓库',
      url: 'https://github.com/hq-bench/repo-premium',
    },
    difficulty: '进阶',
    readMinutes: 9,
    tags: ['context-engineering', 'tools-mcp', 'evals-observability'],
    oneLiner: '蚂蚁团队构建跨语言真实仓库基准 REPOPREMIUM（覆盖 2,825 条查询与 13 款编码向量模型），系统拆解“向量检索大幅领先 BM25”背后的评测偏差、查询措辞缺口与端到端 Agent 边界。',
    keyTakeaways: [
      '先拉平评测基线再看差距：传统基准把代码切成 `1,000` 字符小块并把修改过的测试文件算作命中，人为放大了向量优势；改用整文件 BM25、剥离 PR 模板噪声并统一源码文件标签后，精编问题上的向量溢价从 `+0.121` 骤降至 `+0.034`（统计上不再显著）。',
      '缺失标识符是剩余差距主因，固定融合优于按查询路由：原始 PR 描述缺少罕见代码标识符时向量召回更广；用一次 LLM 调用补齐候选标识符（`generate-then-grep`）即可让整文件 BM25 追平甚至反超向量模型，而简单的倒数排序融合（RRF）在 539 条锁盒测试上稳定优于单路检索与复杂路由器。',
      '在完整编码 Agent 循环中，换底座模型远比换搜索工具关键：固定同一 LLM 时，切换原生 `grep`、BM25、向量索引或路由器的文件定位完全匹配率波动不足 `0.04`；而更换底座模型可使匹配率从 `0.033` 拉开到 `0.300`。',
    ],
    sections: [
      {
        heading: '1. 为什么榜单说向量遥遥领先，一线编码 Agent 却靠 grep 就能跑通？',
        body: [
          '行业里长期存在一个割裂现象：在代码检索榜单上，专用稠密向量模型（Dense Embeddings）往往领先 BM25 达 `0.1–0.2` nDCG@10；但许多高分 SWE-bench 编码 Agent 仅靠 `grep` / `ripgrep` 搜索就能取得顶尖成绩。为了查清稠密向量的真实收益（论文定义为 Dense Premium，即向量与 BM25 的 `nDCG@10` 差值），作者构建了包含 10 个核心 Python 仓库（1,265 条查询）以及跨 JS、TS、Go、Rust、Java 等扩展集与 91 仓库预注册锁盒集（共 1,560 条扩展查询）的仓库级文件定位基准 REPOPREMIUM，横向评测了 6 大系列共 13 款开源向量编码器。',
          '实验首先揪出了过往基准人为压低词法检索的两处设定偏差：第一是**分块粒度偏差**——向量模型受限于输入长度需要按 `1,000` 字符切块，而把同一切块强加给喜欢长窗口的 BM25 会严重伤及词法打分（还要先剥离 PR 里的检查清单与 HTML 模板注释，否则 `django` 上的 BM25 会因模板词刷屏暴跌至 `0.010`）；仅把 BM25 改为整文件索引，精编问题池上的向量领先幅度就从 `+0.121` 缩水到 `+0.034`。第二是**测试文件标签偏差**——向量模型在 59% 的精编查询中把测试文件排在第一（BM25 仅为 34%），若把 PR 里顺带修改的测试文件也算作“找对源码”，原始 PR 池的向量溢价会被直接翻倍。',
        ],
      },
      {
        heading: '2. 向量检索真正赢在哪里？该路由、扩展还是直接融合？',
        body: [
          '在对齐整文件 BM25 与纯源码文件标签后，论文通过受控干预给出了清晰的选型依据：',
        ],
        bullets: [
          '**补齐代码词汇**（`generate-then-grep`）**能抹平剩余差距：** 在未经润色的原始 PR 描述上，向量检索仍保有 `+0.059` 至 `+0.125` 的优势（主要体现在 Top-10 召回覆盖率），集中在用户只描述现象、未提及代码内罕见标识符的查询上。若在检索前调用一次大模型写出可能涉及的函数名、API 与报错词并拼回查询，整文件 BM25 的 `nDCG@10` 提升 `+0.11–0.19`，在所有 Python 池及模型发布后的新 PR 上均追平或超越稠密向量（而只补自然语言短语或用传统 RM3 伪相关反馈则无效）。',
          '**别赌单题路由器，直接做固定排序融合（RRF）：** BM25 在约四分之一的查询上严格优于向量检索，但作者尝试了约 30 种特征分类器、向量逻辑回归与零样本大模型裁判，预测单条查询谁会赢的 `AUROC` 均只有 `0.47–0.54`（近乎随机猜测），预注册路由器在 539 条锁盒测试上未能跑赢固定融合。相反，把稠密向量与整文件 BM25 做免调参的倒数排序融合（RRF），在开发集与跨语言锁盒集上均稳定优于任一单路检索。',
          '**检索频次决定成本账：** 按单次查询花约 1.5 秒调一次小模型做词法扩展，在低频检索仓库（单个仓库累计查询少于约 158 次）上比预先对全仓跑一遍向量编码更省算力；而在高频检索的常驻大仓上，一次性建好向量索引并与整文件 BM25 做 RRF 融合更划算。',
        ],
      },
      {
        heading: '3. 端到端 Agent 边界与评测防泄漏启示',
        body: [
          '当检索器真正装进多步自主循环（作者在 96 个留出仓库任务上用受控的 `mini-swe-agent` 实测，屏蔽外部命令确保公平调用），结论进一步收敛：只要底座大模型固定，无论底层给它原生 Shell `grep`、整文件 BM25、稠密向量索引还是动态路由器，最终修改文件的完全匹配率差距都在 `0.04` 以内；但把底座模型从较弱开源权重换成更强模型，完全匹配率会从 `0.033` 跃升至 `0.300`——因为多步 Agent 会自己改写搜索词，真正的瓶颈在于模型能否读懂代码并选对要改的文件，而非单次首轮检索榜单上的几分之差。',
          '此外，论文附录 Q.2 还坦诚记录了一次极具警示价值的评测污染问题：初版 Agent 评测用 `git worktree` 切到历史基准提交，结果共享的 `.git` 对象库让 Agent 在 30 次运行中有 8 次直接执行 `git log --all` 读取到了后续的修复提交。作者随后改为用 `git archive` 导出单提交干净目录并断网、在 `PATH` 层拦截未授权命令，才测出真实水平。',
        ],
        callout: {
          type: 'insight',
          title: '本站解读：不要把论文结论简化成“grep 全面替代向量”',
          content:
            '这篇论文既没有宣称“永远不需要向量索引”，也没有测量最终补丁能否跑通全部业务单测（它衡量的是文件级修改定位）。如果你在做企业代码助手：第一步是给词法检索去模板噪声并按整文件建 BM25 基线；第二步在高频仓库采用“向量 + 整文件 BM25”固定 RRF 融合，在临时低频仓库用“模型生成标识符 + grep/BM25”；第三步把主要预算优先投在更强的推理模型与防泄漏的评测沙箱上。',
        },
      },
    ],
    engineeringChecklist: [
      '评估向量检索收益前，先建立公平的词法基线：剥离工单/PR 模板噪声、使用整文件级 BM25、并明确声明测试文件是否计入正例标签。',
      '需要兼顾语义模糊查询与精确符号定位时，直接采用“稠密向量 + 整文件 BM25”的固定倒数排序融合（RRF），避免维护脆弱的单查询分类路由器。',
      '对临时挂载、查询次数少的仓库，优先用一次轻量模型调用生成候选函数名/报错词再跑 `rg` 或 BM25，省去全仓预建向量索引的冷启动开销。',
      '搭建基于历史 Git 提交的编码 Agent 评测沙箱时，使用 `git archive` 导出无历史记录的快照并隔离网络，防止 Agent 通过 `git log --all` 读取后续答案。',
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
    titleZh: '滴滴 HelixHarness：用独立验收与分阶段归档管住需求闭环',
    url: 'https://github.com/didi/helixharness/blob/70d90024d31c65c9829de999457f13080aaac83f/examples/README.md',
    sourceLanguage: 'zh-CN',
    sourceArchive: {
      path: 'sources/didi-helix-task-filter.html',
      label: '站内授权原文（含中文步骤）',
    },
    difficulty: '进阶',
    readMinutes: 7,
    tags: ['memory', 'long-running', 'evals-observability'],
    oneLiner: '滴滴开源 HelixHarness 的最小可复现示例（任务列表筛选）：通过 Propose → Apply → Archive 三阶段工件隔离与在起始代码上必败的独立验收脚本，示范可审计的规范驱动开发流程。',
    keyTakeaways: [
      '先冻结规格再动手改代码：`Propose` 阶段先在 `docs/specs/active/` 下生成明确的规格说明与 6 条验收标准，经人工确认边界后再进入 `Apply` 编码、补测与评审。',
      '先证明验收脚本“真能抓错”：起始仓库的基础单测全绿，但独立验收脚本 `verify_feature.py` 在起始代码上必须故意失败，以此证明验收确实覆盖了尚未实现的新行为。',
      '“脚本跑通”不等于“评审与归档完成”：Agent 输出完成提示或验收脚本变绿，都不能替代对代码评审记录、`verify-report.md` 实证以及 `docs/specs/completed/` 归档工件的核查。',
    ],
    sections: [
      {
        heading: '1. 为什么用一个小巧的“任务筛选”示例看工程纪律？',
        body: [
          '很多工程框架喜欢展示宏大的演示视频，却很难让外部读者复核每一步到底产出了什么。HelixHarness 的入门示例故意只选了一个零外部依赖的 Python 标准库小需求——给返回全部任务标题的起始项目增加按状态筛选能力（需同时满足过滤、顺序保持、向后兼容、空输入/无匹配处理、非法状态校验与原列表不可变 6 条准则）。',
          '它的巧妙之处在于双重基线设计：第一步把 `starter/` 复制到插件源码外的独立临时 Git 仓库时，原有的 2 条基础单测是跑通的，但仓库外置的独立验收脚本 `verify_feature.py` 在起始代码上运行会明确失败。先确认“验收脚本在旧代码上会红”，再去跑 Agent 工作流并看它变绿，直接杜绝了测试放水或空跑通过的假象。',
        ],
      },
      {
        heading: '2. Propose → Apply → Archive：把活跃施工区与归档沉淀分开',
        body: [
          '该工作流在 Codex、Claude Code、Cursor 等宿主中将一次功能交付拆成三个职责分明的阶段，每个阶段都落盘可审阅的文件工件：',
        ],
        bullets: [
          '**提案冻结**（`Propose`）：执行 `/helix:propose` 后，先在 `docs/specs/active/task-filter/` 下生成 `spec.md` 与 `tasks.md`，把 6 条验收标准与任务拆解固定下来，并在对话中澄清需求边界。',
          '**实现、补测与留证**（`Apply`）：实现向后兼容的状态过滤、补充行为单元测试、执行代码评审，并生成包含真实运行证据的 `verify-report.md`。',
          '**完成态归档**（`Archive`）：只有前序测试与评审齐全后，`/helix:archive` 才把已完成的特性工件移入 `docs/specs/completed/task-filter/`，同时保留源码与 Git 提交历史供独立复查（若工作流已自动提交，除了看 `git diff` 还必须核查 `git log`）。',
        ],
        callout: {
          type: 'practice',
          title: '本站延伸建议：从单次任务归档走向团队知识库时的过滤原则',
          content:
            '原文聚焦于单次功能规格从 `active/` 到 `completed/` 的严谨归档；如果你在此基础上进一步把已完成特性里的经验提炼回项目级 `AGENTS.md` 或团队长期记忆库，本站建议多加一道过滤：只写入经验证稳定、跨任务复用的架构约束（并注明证据来源与失效条件），切勿把某次排障时的临时绕行手段、偶然凑效的提示词或单一宿主的特殊兼容补丁直接升格为团队通用规则。',
        },
      },
      {
        heading: '3. 诚实标注宿主差异与证据边界',
        body: [
          '这份文档的另一处工程优点是对支持边界非常克制：它明确区分了不同宿主的命令前缀与能力差异（例如 Cursor 使用 `/helix-` 前缀；OpenCode 2.3.2 macOS 虽在稳定矩阵内，但不支持项目级 Hooks 与遥测统计，仅合并 `AGENTS.md`，且部分旧版本仅有自动化兼容覆盖）。同时，作者直白声明该文档提供的是可复现的操作规程与预期检查项，并未在仓库里伪造任何预先录制的模型生成规格或审批结论——评估真实效果时，必须把插件契约测试与接入具体大模型后的实跑表现分开记录。',
        ],
      },
    ],
    engineeringChecklist: [
      '为 Agent 编写新功能验收脚本时，先在未修改的起始基线上跑一遍并确认其预期失败（Red-first），防止空测或漏测。',
      '将活跃施工文档（`active/`）、运行验证报告（`verify-report.md`）与评审通过后的完成归档（`completed/`）分成不同状态，不拿最终一句“已完成”回复当交付凭证。',
      '跨多种编码宿主（Claude Code / Codex / Cursor / OpenCode）分发同一套 Harness 流程时，显式列出各宿主的 Hooks、命令语法与遥测降级矩阵。',
      '将归档工件沉淀为全局规则前，剔除临时绕行方案与特定模型偶发技巧，并用第二个独立任务验证新规则不会引发过度泛化。',
    ],
    relatedLessonIds: ['project-context-skills', 'evals-and-verification', 'memory-and-long-running'],
  },
  {
    id: 'langchain-docs-agent-trace-eval',
    vendor: 'langchain',
    date: '2026.12',
    sortOrder: 202612,
    titleEn: 'Fine-tuning an open model on our docs agent\'s traces',
    titleZh: 'LangChain 生产复盘：离线评测涨分后，上线还要盯住哪些指标？',
    url: 'https://www.langchain.com/blog/fine-tuning-an-open-model-on-our-docs-agents-traces',
    difficulty: '进阶',
    readMinutes: 8,
    tags: ['evals-observability', 'tools-mcp', 'auto-evolution'],
    oneLiner: 'LangChain Labs 复盘官方文档助手（Chat LangChain）利用生产 Trace 微调开源模型并推上线的全过程：示范如何用受控离线基准惩罚“自信胡编”，并在上线后联合监控工具调用膨胀、延迟、引用依据与用户追问率。',
    keyTakeaways: [
      '离线对比先锁死外部变量并重罚幻觉：在固定文档与模拟工具环境下，用 128 道留出真实难题（每题跑 8 次）评估，对完整正确记 `+1`、保守不完整记 `0`、自信答错倒扣 `-0.5`。',
      '警惕训练带来的工具调用行为漂移：后训练不仅改变文本措辞，还会改变模型调工具的激进程度；部分方案虽然拉高了回答得分，却因多轮冗余搜索显著推高了 Token 消耗与响应延迟。',
      '困难留出集涨分不能直接替代线上验收：推入真实流量后，需联合追踪文档依据匹配度（Groundedness）、单次成功对话成本、长尾延迟以及用户的后续追问率变化。',
    ],
    sections: [
      {
        heading: '1. 受控离线评测：固定环境、多次采样与非对称扣分',
        body: [
          '这篇文章记录了 LangChain 团队利用 LangSmith 采集的线上多轮 Agent 轨迹（含检索工具调用与推理过程），对开源权重模型（GLM 5.3 Flash）做后训练以支撑自家文档助手 Chat LangChain 的工程实践。即便你的团队完全不打算做模型微调，它搭建评测脚手架的方式也值得直接借鉴。',
          '为了排除文档每日更新与外部接口抖动的干扰，团队构建了隔离的模拟评测环境，并从真实历史记录中留出 128 道未参与训练的用户问题（刻意提高了复杂多跳问题的比例）。考虑到模型采样与多步工具选择的不确定性，每道题重复运行 8 次取均值；更重要的是其非对称计分规则——完整准确的回答得 `1` 分，信息不足但未瞎编得 `0` 分，而语气笃定的错误回答倒扣 `-0.5` 分。在这一口径下，微调后模型从基线的 `0.679` 提升至 `0.735`，逼近成本高得多的前沿闭源模型。',
        ],
      },
      {
        heading: '2. 为什么离线分数涨了，还不能直接当自动发布绿灯？',
        body: [
          '复盘中最有工程含金量的部分，是揭示了多轮 Agent 优化里“单看准确率榜单”会漏掉的三类取舍：',
        ],
        bullets: [
          '**工具调用次数与延迟的隐性膨胀：** 在多步轨迹上做监督微调（SFT）或强化学习（RL）时，模型很容易学到“多搜几次更保险”的策略——通过发起更多轮工具调用换取更高的离线得分，但代价是上下文迅速膨胀、单题耗时拉长；而只针对最终答案给奖励的强化学习若缺少严格的环境约束，又容易破坏工具调用稳定性。',
          '**困难集分布与真实自然流量的落差：** 离线评测集为了拉开区分度，往往富集了高难边界题；其分值提升幅度并不等价于日常高频简单问答下的整体正确率变化。',
          '**线上闭环看用户体验与单位解决成本：** 团队在切换线上模型后，除了核查回答是否忠于检索到的文档依据，还重点跟踪了真实对话中的**用户追问率（Follow-up Rate）**与单次成本——上线后需要继续追问的会话占比从 41% 降至 36%，同时大幅压低了相比重型闭源模型的推理账单。',
        ],
        callout: {
          type: 'practice',
          title: '本站建议：不花微调预算，也能照搬这套双阶段门禁',
          content:
            '日常升级底座模型、调整检索器或改写系统提示词时，同样可以落地这套方法：第一阶段固定同一份文档快照与工具集，专门混入“现有文档无答案（应拒答或澄清）”与“需跨多篇文档拼合证据”的样本，用自信答错倒扣分的规则跑多轮均值；第二阶段灰度放量时，同时对比平均工具调用轮数、P95 延迟、引用命中率与用户二次追问比例。注：文内具体得分与追问率来自 LangChain 官方博客披露，非本站独立复测。',
        },
      },
      {
        heading: '3. 适用范围与迁移前提',
        body: [
          '需要注意，该案例聚焦于边界相对清晰的开发者技术文档问答场景，知识源权威且公开，工具集也收敛在文档检索与阅读范围内。若迁移到包含写操作（如修改订单、执行运维脚本）的企业 Agent，除了文中的真实性与延迟指标，还必须像前文美团与滴滴案例那样叠加确定性的动作权限护栏与独立状态验收。',
        ],
      },
    ],
    engineeringChecklist: [
      '离线对比不同模型或提示词前，冻结同一份知识库快照、工具返回环境与评分标准，并对每道题做多次采样统计均值与波动。',
      '在评分规则中区分“承认资料不足（0 分）”与“自信编造（负分）”，激励 Agent 在证据缺失时诚实收敛而非强行猜答案。',
      '分别统计困难挑战集与自然抽样流量的表现，不在汇报中把高难集涨分直接外推为全量流量收益。',
      '将“单次成功解决的平均工具调用数、Token 成本、P95 延迟与用户追问率”与回答准确率并列作为上线放量门禁。',
    ],
    relatedLessonIds: ['evals-and-verification', 'context-engineering', 'tools-and-mcp'],
  },
];
