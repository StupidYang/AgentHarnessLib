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
    titleZh: '美团商家助手查错了日期，为什么报告看起来仍然合格？',
    url: 'https://tech.meituan.com/2026/11/17/Agent-Evaluation-White-Paper-02.html',
    sourceLanguage: 'zh-CN',
    difficulty: '进阶',
    readMinutes: 8,
    tags: ['evals-observability', 'tools-mcp'],
    oneLiner: '商家要查昨天的投放，助手却取了今天的数据。美团团队把巡检拆成可核查的步骤，再用业务专家的判断校准评分器。',
    keyTakeaways: [
      '把日期、工具参数和调用依赖交给代码核对。报告里的判断是否有证据支持，单独评估。',
      '投放花费减少，未必能推出效果转差。业务专家和模型裁判的分歧，能帮助定位评分标准缺失的条件。',
      '修好评分器后先重放旧样本，确认误判变化，再用同一套标准比较两版 Agent。',
    ],
    sections: [
      {
        heading: '1. 先把报告放到一边，看看它到底查了哪一天',
        body: [
          '美团技术团队在一次抽检中发现，商家想知道昨天的广告投放状况，助手交出了一份结构完整的报告。直到检查工具调用记录，才发现它查的是当天的数据。格式再齐全，也无法补救时间范围选错。',
          '如果只保存最终答复和总分，复盘时就很难区分是助手选择了错误的日期、工具返回了错误的数据，还是评分器压根没检查日期。把任务目标、请求参数、返回数据和结论连起来，才能定位分歧。',
        ],
      },
      {
        heading: '2. 评分器也会犯两种相反的错',
        body: [
          '一类错误放过了没有证据的结论，另一类错误把合理的执行过程判成违规。它们需要不同的修正。',
        ],
        bullets: [
          '**不该放行的结论。** 工具显示广告投放的花费比之前少，报告据此断言投放效果变差。模型裁判接受了这个推断，业务专家却指出，单看支出无法说明效果。团队把结论需要数据支撑的条件写得更明确，再用历史样本检查评审结果。',
          '**不该拒绝的执行顺序。** 早期规则把调用写成固定步骤序列，两个可以并行的步骤一换顺序，就可能被判失败。团队改用有向无环图，只保留真实的数据依赖，允许互不依赖的工作交换顺序。',
          '**证据不足时保留疑问。** 让专家确认正确、错误和临界样本，分别检查轨迹解析、确定性规则和模型判定。遇到缺少证据的高风险判断，允许暂时无法判定。',
        ],
        callout: {
          type: 'warning',
          title: '本站建议 · 把两次改动分开验收',
          content:
            '第一次只换评分规则，用原来保存的轨迹重判。第二次固定新规则，比较不同版本的 Agent。把同一条轨迹从错判改为正确判定，说明评测更准确，不能直接算成模型能力提升。',
        },
      },
      {
        heading: '3. 做自己的巡检用例',
        body: [
          '先列出本次巡检不可缺少的检查，再标出哪些步骤只有满足条件才需要执行。例如没有异常门店时，可以跳过下钻，报告仍需交付。额外的工具调用次数可以用来衡量效率，不必和日期错误放在同一类。',
        ],
      },
    ],
    engineeringChecklist: [
      '用固定的“昨天”样本，同时检查传给工具的日期和报告引用的数据。',
      '保留一组允许并行的步骤，对调顺序后不应无故判错。',
      '加入支出减少但效果未知的样本，让评分器指出哪条结论缺少证据。',
      '分别回放评分标准变化和 Agent 版本变化，记录每次新增或消除的误判。',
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
    oneLiner: 'LangChain 用生产对话微调文档助手。离线得分、线上追问率和响应时间给出了不同答案，读数字之前要先认清各自的对照组。',
    keyTakeaways: [
      '离线用同一模拟环境中的 128 道留出题，每题尝试 8 次。GLM 5.3 Flash 从基础版的 0.679 提升到微调版的 0.735。',
      '在线上对照中，Gemini 3.5 Flash Lite 和微调版的追问会话占比分别为 41% 和 36%。这里换了比较对象。',
      '微调版每千个问题的成本较低，但回答约需两倍时间。用户等待时长和任务效果必须同时观察。',
    ],
    sections: [
      {
        heading: '1. 受控离线评测：固定环境、多次采样与非对称扣分',
        body: [
          'LangChain 用历史对话构造文档问答任务，为每题准备评判依据，并把工具和文档放入模拟环境，减少数据更新对比较的干扰。模型选用 GLM 5.3 Flash。',
          '128 道留出题中，有 78 道是因为基础模型表现较差而特意选入。每题尝试 8 次，完整正确得 1 分，不完整得 0 分，自信答错扣 0.5 分。平均分从基础版的 0.679 上升到微调版的 0.735。这个指标包含负分，不能当成准确率，也不能直接代表线上自然流量。',
        ],
      },
      {
        heading: '2. 线上比较的对象变了',
        body: [
          '团队把微调版、基础版和此前提供服务的 Gemini 3.5 Flash Lite 放进真实流量对照。读这组结果时，先把指标放回各自的样本和基线。',
        ],
        bullets: [
          '**工具行为。** 部分训练方案增加了搜索次数和交互轮数。回答更充分，也可能带来额外等待和 Token 消耗。',
          '**追问会话占比。** Gemini 为 41%，微调版为 36%，相差 5 个百分点。这是两个模型在线上的比较，不能把这 5 个百分点全归因于微调。',
          '**时间和成本。** 按原文口径，每 1,000 个问题的费用，Gemini 是 20 美元，微调版是 12 美元。微调版回答约慢一倍。在线测试初期超过 30 秒的运行占 18.7%，加入简洁作答指令后，接下来六天这个比例降到 5.9%。',
        ],
        callout: {
          type: 'practice',
          title: '本站建议 · 固定离线标尺，再看线上代价',
          content:
            '更新模型、检索器或提示词时，保留同一份知识和工具快照。在离线样本里加入需要澄清和需要多文档核对的题目。线上再按各自的对照组比较成本、长尾延迟、答案依据与追问率。文中的数字来自 LangChain 团队披露，本站未独立复测。',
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
