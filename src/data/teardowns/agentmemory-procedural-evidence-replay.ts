import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentmemory-procedural-evidence-replay',
  repo: 'rohitg00/agentmemory',
  repoUrl: 'https://github.com/rohitg00/agentmemory',
  language: 'TypeScript',
  subsystem: 'memory',
  commitSha: 'b08dcf78a15d57782480f3565d587b84b9b427cb',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: 'AgentMemory 重新抽取同一批模式，技能频次为什么不涨？',
  subtitle: '把模型请求缓存与证据计数拆开，分别验证重放',
  domain: '记忆系统',
  mechanisms: ['幂等与去重', '缓存复用', '记忆更新'],
  scenarios: ['记忆过期或串用', '控制调用成本'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '合并任务从相同两条行为模式里抽出一个技能。重启 worker 再扫一遍，模型调用可以省掉，技能在排序里也不应因为这次重跑而超越另一条。',
  keyFindings: [
    '请求键包含项目、模型、提示和证据；命中还需核对已发布输出。',
    '证据覆盖以每项工作流的来源快照为基准，决定是否增加频次与强度。',
    '更换模型或关缓存可使推理重新发生，既有证据仍不得重复加分。',
  ],
  sourceFiles: [
    {
      id: 'key',
      path: 'src/functions/consolidation-pipeline.ts',
      symbol: 'extractProcedures',
      lines: [315, 351],
      role: '用请求指纹与发布输出判断是否重算；推理期间模式变化时丢弃候选。',
    },
    {
      id: 'support',
      path: 'src/functions/consolidation-pipeline.ts',
      symbol: 'nextEvidence',
      lines: [255, 309],
      role: '已有批次、已知来源计数及有界证据窗口决定强化。',
    },
    {
      id: 'publication',
      path: 'src/functions/consolidation-pipeline.ts',
      symbol: 'patternEvidence',
      lines: [353, 414],
      role: '按工作流身份合并，按 reinforce 改频次，完整结果才更新 receipt。',
    },
    {
      id: 'replay',
      path: 'test/procedural-replay.test.ts',
      symbol: 'keeps skill scores and order stable on replay',
      lines: [46, 63],
      role: '在同 KV 上重建 worker 并检查排序、状态与调用次数。',
    },
    {
      id: 'model',
      path: 'test/procedural-replay.test.ts',
      symbol: 'only skips inference in the same scope',
      lines: [105, 137],
      role: '对照真实证据变化、更换 scope/model 和关闭缓存。',
    },
    {
      id: 'bad',
      path: 'test/procedural-replay.test.ts',
      symbol: 'retries extraction after provider errors',
      lines: [139, 195],
      role: '错误与不完整输出会再次抽取，推理期间证据变动时丢弃。',
    },
  ],
  sections: [
    {
      heading: '重复跑模型，与重复相信证据，是两个故障',
      body: [
        '测试放入一个强度 0.65 的对照技能，基于两条重复模式抽取的技能初始为 0.5。首次执行后两次重扫，最后一次用同一假 KV 重新注册 worker。若每次对已有技能都加 0.1，两次之后会超过对照。用例比较首次与最终排序，断言已存技能对象与首次结果相同，summarizer 总共调用一次。',
        '省掉模型要看上次请求是否相同，还要看实际发布的成果是否完整。代码对项目、provider 身份、提示和模式快照一起求指纹，读回上次发布的 ID 与输出摘要。缺输出或同 ID 内容已变，都要重新抽取。',
      ],
      evidence: [
        'key',
        'replay',
      ],
    },
    {
      heading: '换模型能增加一次调用，不能增加一条经历',
      body: [
        '更换模型或关闭缓存时，请求端允许再调用 summarizer。若仍得到同一工作流，代码按规格化的名字、触发条件与步骤找到既有条目，再比较此前计入的批次、项目来源及次数。已有证据提前返回，确认出现新支持才增加 frequency、strength 和更新时间。模型更换与关闭缓存的对照累计五次模型调用，现存技能依然 frequency=1、strength=0.5。',
        '来源记录有上限。无法证明某个替换来源以前没计数时，代码用可证的计数增长判断强化。新的请求指纹与新的来源证据不可以相互代替。',
      ],
      evidence: [
        'support',
        'publication',
        'model',
      ],
    },
    {
      heading: '只有完整、仍然对应旧输入的结果可以当作收据',
      body: [
        '模型在运行时如果内存版本变化，会重新读取模式并比较证据指纹。发现输入已变就丢弃模型答案。输出含第一条完整工作流和第二条未完工作流时，可以先发布第一条，缓存收据要等完整结果才写。回归让第二次模型调用返回完整输出，再跑一次以确认命中缓存。最后两条技能的 frequency 都为 1，summarizer 只调用两次。',
      ],
      evidence: [
        'publication',
        'key',
        'bad',
      ],
    },
  ],
  verification: {
    input: '两条 recurring pattern 和一条强度更高的对照技能，随后重扫、重建 worker、换模型和关缓存。',
    assertion: '重扫后排序、已存对象和单次模型调用不变；模型重算时频次仍为 1；模式实质更新的对照会增长。',
    result: '仅静态核对固定版实现和 fake provider/KV 回归，未本地执行。',
    limit: '未核多进程使用不同内存锁时的写入竞争、真实模型输出质量和数据库崩溃事务边界。',
  },
  invariants: [
    '跳过推理以请求和已发布输出为条件，强化采用证据新颖性。',
    '缺乏证据时的重算不产生额外的技能频次。',
  ],
  engineeringChecklist: [
    '重启测试要保留原 KV，并同时比较输出排名、模型调用数及所有技能字段。',
    '关闭抽取缓存后重复同一工作流，再增加一条可辨来源，分别比较调用数与 frequency。',
  ],
};

export default teardown;
