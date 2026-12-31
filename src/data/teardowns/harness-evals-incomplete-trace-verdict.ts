import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'harness-evals-incomplete-trace-verdict',
  repo: 'harness/harness-evals',
  repoUrl: 'https://github.com/harness/harness-evals',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '02e97b8a8c3445cb5db698551abc41506689eae2',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  domain: '评测与训练',
  mechanisms: ['评分规则', '结果校验', '轨迹记录'],
  scenarios: ['评测结果失真'],
  difficulty: '进阶',
  readMinutes: 5,
  sourceFiles: [
    {
      id: 'fixture',
      path: 'tests/test_trace_eval.py',
      symbol: 'def record',
      lines: [84, 113],
      role: '样本的起止时间和节点 ID 生成方式'
    },
    {
      id: 'reasons',
      path: 'src/harness_evals/trace_eval.py',
      symbol: 'has_missing_parents',
      lines: [924, 956],
      role: '保存采集诊断并限制默认输出选择'
    },
    {
      id: 'latency',
      path: 'tests/test_trace_eval.py',
      symbol: 'test_missing_parent_latency_only_is_incomplete',
      lines: [917, 925],
      role: '延迟通过而整体退出 3'
    },
    {
      id: 'map',
      path: 'src/harness_evals/trace_eval.py',
      symbol: 'mapping_provenance',
      lines: [957, 997],
      role: '显式字段覆盖样本并保存映射状态'
    },
    {
      id: 'skip',
      path: 'src/harness_evals/trace_eval.py',
      symbol: 'MetricInput.OUTPUT',
      lines: [1455, 1472],
      role: '未指定输出属性时跳过依赖输出的指标'
    },
    {
      id: 'mapped',
      path: 'tests/test_trace_eval.py',
      symbol: 'test_mapping_does_not_bypass_missing_parent_or_partial_capture',
      lines: [2266, 2281],
      role: '显式映射和两项通过仍留下缺口'
    },
    {
      id: 'conflict',
      path: 'tests/test_trace_eval.py',
      symbol: 'test_conflicting_span_observations_cannot_produce_a_passing_preview',
      lines: [264, 275],
      role: '同一节点两份输出仍能完成字段映射'
    },
    {
      id: 'observed-empty',
      path: 'tests/test_trace_eval.py',
      symbol: 'test_mapped_empty_values_are_observed_and_scored',
      lines: [2227, 2260],
      role: '映射为可观测空值后，精确匹配可正常评分'
    },
    {
      id: 'exit',
      path: 'src/harness_evals/trace_eval.py',
      symbol: 'report.finish',
      lines: [1635, 1657],
      role: '按执行、输入、失败和完整性依次给出最终结果'
    },
    {
      id: 'precedence',
      path: 'tests/test_trace_eval.py',
      symbol: 'test_missing_parent_skips_output_and_judge_with_result_precedence',
      lines: [861, 914],
      role: '改变延迟阈值和异常指标，同时拦截意外评分或网络访问'
    }
  ],
  title: 'Harness Evals 两项指标都通过，为什么流水线仍然退出 3？',
  subtitle: '从一条缺少父节点的调用记录，看字段映射、单项评分和整条轨迹的判定顺序',
  oneLiner: '日志里有一条 10 毫秒的模型调用，延迟没超限，答案也符合要求。唯独它指向的父调用不见了。把两项 PASS 相与，会给这次采集发出错误的放行信号。',
  keyFindings: [
    '每个 span 记录一次操作，父子关系说明它在整次调用中的位置。缺少父节点时，没有充分证据把这条操作的答案当作整条轨迹的最终答案。',
    '缺父节点时，默认输出选择会停下。显式指定输出字段可以让单项继续评分，完整性告警仍然保留。',
    '在评测执行路径上，指标执行出错、输入出错、指标失败、证据不完整依次判定，最终结果不能靠数绿灯计算。'
  ],
  sections: [
    {
      heading: '先做一个只看延迟的绿灯',
      body: [
        '测试里的 `record()` 生成一条从 0 到 10,000,000 纳秒的记录。给它填上一个没有对应记录的父节点 ID，把延迟上限设为 100 毫秒。判断 10 是否小于 100，用不到父节点，因此延迟项能够通过。',
        '轨迹解析同时报告 `missing_parent`。命令行会一边打印延迟通过，一边将整体结果记作 `INCOMPLETE`，退出码为 3。前者回答这条记录有多快，后者提醒你还不知道调用树里缺了哪一截。'
      ],
      evidence: ['fixture', 'reasons', 'latency']
    },
    {
      heading: '把答案直接指给评分器，能补回什么？',
      body: [
        '默认路径要从调用树挑选输出。父节点缺失时先把候选输出置空。没有显式指定输出属性时，依赖答案的指标和模型裁判在评分前跳过。回归用例把输出选择函数、评分函数和网络调用都换成一调用就报错的替身，检查这些路径确实没有执行。',
        '换一份输入。在留下的节点加一个自定义属性，指定它为输出，并要求答案不等于某个禁用值。属性映射成功会把值写回评测样本。此时精确匹配和延迟两项都能通过，报告仍保留父节点缺失的事实。',
        '同一个操作 ID 收到两份互相矛盾的输出时，显式映射同样能选出值。测试仍断言整体退出 3，报告保留 `conflicting_span`。',
        '输出确实是空字符串时，评分规则不同。另一用例显式映射并解析得到空输入与空输出，数据集也把预期答案设为空。报告标记两个字段都已观测，精确匹配通过，整体退出 0。'
      ],
      evidence: ['reasons', 'map', 'skip', 'mapped', 'conflict', 'observed-empty', 'precedence']
    },
    {
      heading: '把延迟阈值从 100 改成 1',
      body: [
        '仍然保留缺失的父节点。10 毫秒超过新上限，已有一项可确定的失败，最终退出 1。再增加一个执行时抛错的指标，最终退出 4。三个场景只有阈值和额外指标发生了变化，采集缺口一直在。',
        '工程上可以把单项结果、采集原因和进程退出码一起保存。只保留退出码会丢掉失败背后的采集缺口，只保留单项又可能让有争议的轨迹通过。对比的是执行评测命令，配置验证模式的成功状态另有名称。'
      ],
      bullets: [
        '指标执行异常先返回 ERROR（4），其次是输入错误 ERROR（2）。',
        '已评分项有失败时返回 FAIL（1）。',
        '若前面均未命中，跳过、捕获不全、冲突或映射缺口等条件可使结果为 INCOMPLETE（3）。执行评测剩下的成功路径才返回 PASS（0）。'
      ],
      evidence: ['exit', 'precedence', 'mapped']
    }
  ],
  invariants: [
    '显式映射改变评分器能看到的值，不能改变父节点是否存在。',
    '失败和执行异常可以优先决定退出码，报告仍需保留已有的采集诊断。'
  ],
  verification: {
    input: '对缺父节点的 10 ms 样本分别只评延迟、加显式映射与精确匹配、收紧阈值、再加入抛错指标。另对照同 ID 冲突与明确映射为空字符串的完整轨迹。',
    assertion: '缺父节点的四组退出码依次为 3、3、1、4。两项 PASS 或冲突样本映射成功时仍保留诊断。空字符串在完整样本中被标记为已观察，符合预期时正常通过。',
    result: '静态核对固定版命令实现与测试中的指标数组、调用替身、报告原因和退出码断言。未在本地运行 pytest。',
    limit: '只讨论该版 trace eval 路径识别到的缺口。若采集方遗漏整棵独立调用树且没留下任何警告，这些检查不能据此发现缺失。'
  },
  engineeringChecklist: [
    '制作一条只有子节点的样本，在流水线同时断言延迟 PASS 和整体 INCOMPLETE。',
    '为缺父节点的样本显式指定输出，确认结果数组变绿以后仍保留 missing_parent。',
    '在缺失和失败并存时单独检查退出码与原因列表，避免只重采数据就忽略已确认的超时。'
  ]
};

export default teardown;
