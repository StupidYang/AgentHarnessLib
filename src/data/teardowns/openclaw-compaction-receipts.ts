import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-compaction-receipts',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'compaction',
  commitSha: 'ccb3f73b6a1b66f6cbccbd9b8c24188bfdf09a34',
  analyzedDate: '2026.12',
  sortOrder: 20261215,
  title: 'OpenClaw 压缩检查点与用量收据：压完怎么留住改过的文件线索，记账又不双计、不干扰预热？',
  subtitle: '拆解 openclaw/openclaw #222714 / #214648：合并文件操作清单进预算、前台摘要用量收据防重计，以及为何空闲预热暂不计入收据',
  difficulty: '专家',
  readMinutes: 9,
  oneLiner:
    '对话压缩完之后，两个很容易被忽略的麻烦接踵而至：一是模型写摘要时经常把前面读过、改过哪些文件路径漏写，多压两次就彻底失忆；二是压缩本身调了大模型，前台摘要（含失败重试、重写和 fork）怎么把用量收据准确记进会话总账还不重计？OpenClaw 在 `#222714` 和 `#214648` 里把这两本账都理顺了，并坦诚把“空闲预热摘要”留在当前收据覆盖范围之外。',
  keyFindings: [
    '**文件操作清单由代码合并重放，不指望模型背路径（`#222714` `0c619f5`）**：`checkpoint.ts` 通过 `mergeSummaryFileOperations()` 将多轮检查点的 `readFiles` / `modifiedFiles` 合并在结构化 `details` 中，每次渲染摘要时代码确定性地重建 `## Recorded file operations` 段落（即便连续几次模型回复都漏提文件路径也不会丢），并在 `summaryTokenBudget` 内预留预算；若单段落超预算则不塞进文本、只保留结构化 `details` 防止撑爆摘要上限。',
    '**前台压缩摘要用量收据：失败重试、重写、fork 都不重计（`#214648` `ccb3f73`）**：前台压缩请求（包括验证失败后的重试）都会将用量收据持久化进内部记账路径，支持 transcript 重写和会话 fork 后在 `usage refresh lock` 下重算而不双计；本地归集合计不等同于供应商账单。',
    '**刻意不对“空闲预热摘要（keep-warm）”写外部收据**：`#214648` 明确撤回了给空闲预热摘要写外部收据的尝试——因为从 fork 外部往源 transcript 写收据会触发变更通知、覆盖掉更新的前台唤醒候选。因此当前只有**前台压缩**纳入收据统计，空闲预热摘要仍不在覆盖范围内。',
  ],
  storyGuide: {
    scenario:
      '你用 **OpenClaw** 连续改了一下午代码，触发了两次上下文压缩（checkpoint）。你希望压缩后 AI 依然清楚“前面读过哪些参考文档、改过哪几个源码文件”，同时会话用量面板能把压缩本身花掉的 Token 准确算进去。',
    problem:
      '这里有两个很现实的坑：第一，如果靠大模型自己把文件路径抄进摘要，压两次基本就抄丢了，而硬把超长文件列表全贴进去又可能撑爆摘要预算；第二，如果给后台空闲预热摘要也往主 transcript 里写用量收据，收据自己的写入事件反而会覆盖掉更新的前台唤醒任务。',
    options: [
      {
        name: '方案 A：全靠模型写摘要时顺便列文件路径，压缩用量不记账',
        how: '只在提示词里叮嘱模型“记住改过的文件”，压缩消耗忽略不计。',
        pros: '实现最省事。',
        cons: '多压几次文件路径必丢，用户看到的总用量账本与实际消耗严重脱节。',
      },
      {
        name: '方案 B：所有文件无上限硬拼进摘要 + 前后台压缩全往主记录写收据',
        how: '把全部历史文件原样拼到摘要末尾，同时让空闲预热也直接向源会话落收据。',
        pros: '表面上看起来“全覆盖”。',
        cons: '长路径列表撑爆摘要预算，空闲预热写收据会污染源 transcript 覆盖前台唤醒。',
      },
      {
        name: '方案 C：结构化合并文件清单（受预算约束）+ 前台压缩收据防重计（预热暂留外）',
        how: '代码侧合并 `readFiles`/`modifiedFiles` 进 `details` 并在 `summaryTokenBudget` 内重建段落；前台压缩收据覆盖重试/重写/fork 且不双计，空闲预热保持无外部写入。',
        pros: '文件线索多轮不丢且不爆预算、前台用量账本准确防重计、绝不干扰前台唤醒。',
        cons: '空闲 keep-warm 预热摘要的用量目前尚未纳入收据统计（留待支持收据感知的变更机制后补齐）。',
        chosen: true,
      },
    ],
    whyThis:
      '文件清单是**确定性事实**，该由代码合并而不是让模型背诵；而记账系统绝不能为了覆盖边缘的空闲预热，反过来破坏主循环的唤醒正确性。',
    solutionSteps: [
      '**代码合并跨轮文件线索**：每次压缩通过 `mergeSummaryFileOperations` 把新旧 `readFiles` / `modifiedFiles` 合并进 `details`，哪怕模型回复里没提也能自动重放 `## Recorded file operations`。',
      '**在 `summaryTokenBudget` 内优雅降级**：渲染前给文件操作段落预留空间；如果路径过长会撑爆摘要预算，则省略渲染段落但保留结构化 `details`。',
      '**前台压缩走内部用量收据**：记录成功与失败重试的前台摘要用量，在 transcript 重写、fork 与锁内重算时做到不重计。',
      '**明确划清预热与账单边界**：空闲 keep-warm 摘要暂不写收据以免污染源会话；所有收据统计仅代表本地会话归集，不等于服务商账单。',
    ],
  },
  sourceFiles: [
    {
      path: 'src/agents/sessions/compaction/checkpoint.ts',
      symbol: 'runCheckpointCompaction / renderCheckpointSummary / readPreviousCheckpoint / FILE_OPERATIONS_HEADING',
      role: '检查点压缩引擎：合并跨轮文件操作清单、在 `summaryTokenBudget` 内预留渲染预算并防重复段落',
    },
    {
      path: 'src/agents/sessions/agent-session-compaction.ts',
      symbol: 'foreground compaction usage receipts',
      role: '前台压缩摘要用量收据持久化与重试/重写/fork 归集接入',
    },
    {
      path: 'src/agents/prompt-cache-keep-warm.ts',
      symbol: 'keep-warm idle summary path (unmetered)',
      role: '空闲预热摘要路径：显式不写外部收据，防止源 transcript 变更通知覆盖更新的前台唤醒',
    },
  ],
  diagramTitle: 'openclaw/openclaw · 检查点文件线索合并与前台压缩用量收据边界（#222714 / #214648）',
  diagramCaption:
    '代码侧合并跨轮文件操作并受摘要预算约束；前台压缩（含重试/重写/fork）持久记收据防双计，空闲预热摘要刻意留白不写外部收据。',
  diagramSvg: `<svg viewBox="0 0 820 308" width="820" height="308" role="img" aria-label="OpenClaw 压缩检查点与用量收据架构">
  <rect x="16" y="14" width="788" height="280" rx="14" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1.8" />
  <text x="34" y="40" fill="var(--accent)" font-size="13.5" font-weight="800">openclaw/openclaw · Checkpoint File-Ops Continuity &amp; Foreground Compaction Receipts</text>

  <rect x="34" y="58" width="366" height="140" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" />
  <text x="217" y="80" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="800">1. 检查点文件操作线索（#222714）</text>
  <text x="50" y="102" fill="var(--text-secondary)" font-size="11">• mergeSummaryFileOperations 跨轮合并 read / modified</text>
  <text x="50" y="122" fill="var(--text-secondary)" font-size="11">• 即使模型回复漏写路径，代码仍重建文件操作段落</text>
  <text x="50" y="142" fill="var(--text-secondary)" font-size="11">• 在 summaryTokenBudget 内预留空间，不改超窗逻辑</text>
  <text x="50" y="162" fill="var(--text-secondary)" font-size="11">• 超预算时省略正文段落，但保留结构化 details</text>
  <text x="50" y="182" fill="var(--text-muted)" font-size="10">防多轮压缩后“忘了之前改过哪几个文件”</text>

  <rect x="420" y="58" width="366" height="140" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" />
  <text x="603" y="80" text-anchor="middle" fill="var(--ok-text)" font-size="12.5" font-weight="800">2. 前台压缩用量收据（#214648）</text>
  <text x="436" y="102" fill="var(--text-secondary)" font-size="11">• 前台摘要（含校验失败重试）均经内部路径落收据</text>
  <text x="436" y="122" fill="var(--text-secondary)" font-size="11">• transcript 重写、fork 与锁内重算均不双计</text>
  <text x="436" y="142" fill="var(--text-secondary)" font-size="11">• 失败/取消压缩不掩盖调用方应得的 reject 结果</text>
  <text x="436" y="162" fill="var(--text-secondary)" font-size="11">• 空闲 keep-warm 预热摘要刻意不写外部收据</text>
  <text x="436" y="182" fill="var(--text-muted)" font-size="10">避免外部写收据改写源会话、覆盖更新的前台唤醒</text>

  <rect x="34" y="214" width="752" height="64" rx="10" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="52" y="238" fill="var(--warn-text)" font-size="12" font-weight="700">明确边界：本地收据归集 ≠ 供应商账单，且不包含空闲预热摘要</text>
  <text x="52" y="258" fill="var(--text-secondary)" font-size="11">基于 #222714 (0c619f5) 与 #214648 (ccb3f73) 源码与单测静态核验</text>
</svg>`,
  sections: [
    {
      heading: '1. 检查点里的文件操作线索：代码合并 + 预算守门（`#222714`）',
      body: [
        '在多轮长对话里，连续两次压缩如果全靠模型把之前读过、改过的文件抄一遍，第三轮基本就全丢了。`src/agents/sessions/compaction/checkpoint.ts` 把它做成了确定性逻辑：',
      ],
      bullets: [
        '**跨轮结构化合并**：先用 `parseCompactionDetails` + `mergeSummaryFileOperations` 把上一轮检查点的 `readFiles` 与 `modifiedFiles` 合并进本轮，再由 `renderCheckpointSummary()` 统一拼出 `## Recorded file operations`（不会把上次渲染过的段落重复塞进下次提示词导致叠罗汉）。',
        '**预算超限时优雅保 `details`**：为文件段落预留 `summaryTokenBudget` 空间；如果某次路径列表过长塞不下，正文省略渲染段落以确保总摘要不超预算，同时结构化 `details` 依然完整保留。',
      ],
    },
    {
      heading: '2. 前台摘要用量收据：防重计与刻意排除空闲预热（`#214648`）',
      body: [
        '压缩摘要本身也在花模型 Token。`#214648` 把前台压缩接入了内部用量收据体系，同时在工程上做了一个非常清醒的取舍：',
      ],
      bullets: [
        '**覆盖失败重试、重写与 fork 且防双计**：前台压缩哪怕因为格式校验失败重试了两次，两次消耗都会如实入账；在 transcript 重写、会话 fork 或 `usage refresh lock` 下重算时不会重复计数，且收据结算绝不会掩盖取消压缩应返回的拒绝结果。',
        '**空闲 keep-warm 预热摘要暂不计收据**：源码提交 `849741c` 明确说明，从 fork 外部往源 transcript 写空闲预热收据会触发变更通知、进而可能覆盖更新的前台唤醒候选，因此现阶段刻意不给空闲预热写收据。同时，所有本地收据汇总仅反映本地归集，不等同于服务商真实账单。',
      ],
    },
  ],
  invariants: [
    '检查点渲染后的总摘要压力必须保持在 `summaryTokenBudget` 以内；超预算时可省略文件操作文本段落，但必须保留结构化 `details`。',
    '前台压缩的用量收据在 transcript 重写、fork 与锁内重算时不得双计，且不得吞掉取消压缩的异常结果。',
    '空闲 keep-warm 预热摘要当前不写外部收据，避免污染源 transcript 变更流并覆盖更新的前台唤醒。',
  ],
  crossRepoCompare: [
    {
      repo: 'bytedance/deer-flow',
      approach: '`SubagentTokenCollector` 按 `source_run_id` 去重归集子任务调用至父 `RunJournal`，缺失用量记 `missing_usage_calls`',
      tradeoff: 'Deer-Flow 侧重子任务向父账本归集与缺失用量诚实标注；OpenClaw 侧重压缩摘要自身消耗的收据持久化、fork 防重计以及不干扰 keep-warm 唤醒。',
    },
    {
      repo: 'badlogic/pi-mono',
      approach: '扩展通过 `pi.appendUsage()` 显式向会话总账补记子任务消耗',
      tradeoff: 'Pi 走极简显式 API；OpenClaw 深度耦合会话重写、fork 与并发刷新锁，防重计和防竞态边界更严密。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.15',
      ref: 'PR #222714 / #214648 (0c619f5 / ccb3f73)',
      url: 'https://github.com/openclaw/openclaw/pull/222714',
      change:
        '【T-29 首次建立】拆解 OpenClaw 检查点合并文件操作线索与摘要预算保护（#222714），以及前台压缩用量收据在重试/重写/fork 下的防重计与空闲预热暂留外边界（#214648）。',
    },
  ],
  engineeringChecklist: [
    '把“读过/改过哪些文件”做成代码侧跨轮合并的结构化 `details`，不要指望大模型每次写摘要都能把路径背全。',
    '给文件线索段落预留摘要预算，超限时降级省略正文渲染但保留结构化元数据。',
    '给压缩摘要记用量收据时，务必验证重试、重写与 fork 场景不双计，并避免后台预热写入反向干扰前台唤醒。',
  ],
  relatedLessonIds: ['context-engineering', 'memory-and-long-running'],
  relatedArticleIds: ['anthropic-context-engineering', 'openai-harness-engineering'],
};

export default teardown;
