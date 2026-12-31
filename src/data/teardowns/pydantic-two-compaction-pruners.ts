import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'pydantic-two-compaction-pruners',
  repo: "pydantic/pydantic-ai",
  repoUrl: "https://github.com/pydantic/pydantic-ai",
  language: "Python",
  subsystem: "compaction",
  commitSha: "3e4e906a3b4deaa3279ac1b1c56ed9852d428e36",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "Pydantic AI 如何让两轮裁剪保留已有占位",
  subtitle: "重复文件读、旧工具参数和重新摘要各保留什么",
  domain: '上下文工程',
  mechanisms: ['历史裁剪', '摘要压缩', '幂等与去重'],
  scenarios: ['上下文超长', '历史重复或丢失'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "先清工具结果再合并重复文件读取时，之前的占位和统计仍需保持原义。",
  keyFindings: [
    "清结果和合并重复文件读取共用已清状态。",
    "相关性策略把更早的摘要正文带进新 `CompactionPart`，旧裁剪说明和旧已清计数则退出现在的范围。"
  ],
  sourceFiles: [
    {
      id: "e-1-1",
      path: "src/pydantic_ai_harness/pydantic_ai_harness/compaction/_clear_tool_results.py",
      symbol: "inputs_cleared",
      lines: [
        192,
        213
      ],
      role: "允许清理已有占位结果的工具参数，并保留之前的清理说明"
    },
    {
      id: "e-1-2",
      path: "tests/harness/compaction/test_clear_tool_results.py",
      symbol: "test_leaves_results_deduplicate_file_reads_cleared_and_the_other_way_round",
      lines: [
        533,
        568
      ],
      role: "交换裁剪次序，核对两种策略都不覆写既有占位"
    },
    {
      id: "e-2-1",
      path: "src/pydantic_ai_harness/pydantic_ai_harness/compaction/_relevance_compaction.py",
      commitSha: "9bd818a613f93e9ff47238a84cc09f10c9c754a3",
      symbol: "_note",
      lines: [
        613,
        660
      ],
      role: "重新生成裁剪说明时只沿用旧摘要正文并移除旧计数"
    },
    {
      id: "e-2-2",
      path: "tests/harness/compaction/test_relevance_compaction.py",
      commitSha: "9bd818a613f93e9ff47238a84cc09f10c9c754a3",
      symbol: "test_an_earlier_summarys_notes_are_replaced_and_left_out_of_its_update",
      lines: [
        428,
        458
      ],
      role: "确认新摘要不重复旧清理说明，后续摘要器只看到正文"
    }
  ],
  sections: [
    {
      heading: "共享已清状态",
      body: [
        "假设三条读结果依次来自 a.py、b.py、a.py，先按年龄清掉第一条以后，它已经变成无法还原文件键的占位。去重再走这段历史时要跳过第一条，同时保留最新的 a.py。反过来，先去重可能留下表示「被后一次读取替代」的占位，年龄裁剪也跳过该条，让原因仍然可辨。两种裁剪使用同一种已清标记，但保留各自的占位文本。启用 `clear_tool_inputs` 时，已清理结果对应的旧参数还能单独变短。回归对照两种执行顺序，且用自定义占位验证判断来自标记。"
      ],
      evidence: [
        "e-1-1",
        "e-1-2"
      ]
    },
    {
      heading: "重新摘要只继承摘要文本",
      body: [
        "带着一份旧摘要再次压缩时，前情仍需继承，上一轮裁掉多少项却不再描述这一次的窗口。相关性策略把旧摘要正文放进新 `CompactionPart`，取出时用 `<previous-summary>` 表明来源。回归给旧摘要加上裁剪说明和计数，核对合并后正文还以旧事实开头，但清理短语和计数元数据都消失。"
      ],
      evidence: [
        "e-2-1",
        "e-2-2"
      ]
    }
  ],
  verification: {
    input: "重复读文件与已有压缩说明的历史。",
    assertion: "旧占位不重复统计，旧参数仍可裁去，后续摘要收到纯正文。",
    result: "仅静态核对固定提交的实现和上游测试断言，未本地执行上游测试。",
    limit: "两项来自独立提交，未用真实模型运行。"
  },
  invariants: [
    "清结果和合并重复文件读取共用已清状态。",
    "相关性策略把更早的摘要正文带进新 `CompactionPart`，旧裁剪说明和旧已清计数则退出现在的范围。"
  ],
  engineeringChecklist: [
    "两种裁剪策略交换顺序，分别检查保留的占位、自定义占位与已清计数。",
    "重新摘要前从旧摘要拆下说明，核对传给摘要器的前摘要区块。"
  ]
};

export default article;
