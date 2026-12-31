import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'ageval-replay-preflight-missing-action',
  repo: 'ZJU-REAL/ageval',
  repoUrl: 'https://github.com/ZJU-REAL/ageval',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '025df3b368f8717b8b445b41232c3403b4045e8a',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  domain: '评测与训练',
  mechanisms: ['调用配对', '事件重放', '版本校验'],
  scenarios: ['评测结果失真', '运行中断后继续'],
  difficulty: '进阶',
  readMinutes: 5,
  sourceFiles: [
    {
      id: 'pair',
      path: 'src/ageval/evidence/replay_input.py',
      symbol: 'open_ids',
      lines: [101, 133],
      role: '记录在途动作和曾经发生的重叠'
    },
    {
      id: 'assemble',
      path: 'src/ageval/evidence/replay_input.py',
      symbol: 'pair_tool_calls',
      lines: [340, 391],
      role: '汇总配对与分类缺口，生成可重放标记'
    },
    {
      id: 'classifier',
      path: 'tests/evidence/test_replay_input.py',
      symbol: '_bash_classifier',
      lines: [95, 127],
      role: '上游测试专用的 Bash 判定与动作字段'
    },
    {
      id: 'blocked',
      path: 'tests/evidence/test_replay_input.py',
      symbol: 'test_unsupported_action_is_not_skipped',
      lines: [130, 190],
      role: '普通、脱敏和未支持的操作分别处理'
    },
    {
      id: 'defaults',
      path: 'src/ageval/plugins/base.py',
      symbol: 'classify_replay_actions',
      lines: [130, 146],
      role: '未提供适配器时使用拒绝分类'
    },
    {
      id: 'unavailable',
      path: 'tests/evidence/test_replay_input.py',
      symbol: 'test_executor_without_adapter_states_the_gap',
      lines: [193, 204],
      role: '默认执行器和没有保留资料时的不同结果'
    },
    {
      id: 'mcp',
      path: 'src/ageval/evidence/replay_input.py',
      symbol: 'classify_mcp_actions',
      lines: [238, 275],
      role: '按来源、参数与完成状态检查 MCP 动作'
    },
    {
      id: 'mcp-example',
      path: 'tests/evidence/test_replay_input.py',
      symbol: 'test_mcp_program_is_replayable_independent_of_executor',
      lines: [321, 352],
      role: '工具服务可重置且参数完整的正例'
    },
    {
      id: 'source',
      path: 'src/ageval/evidence/replay_input.py',
      symbol: 'read_replay_input',
      lines: [491, 528],
      role: '没有保留输入和日志时拒绝诊断请求'
    },
    {
      id: 'compare',
      path: 'src/ageval/evidence/replay_input.py',
      symbol: 'allow_profile_diff',
      lines: [429, 447],
      role: '默认镜像和已知语义版本的比较'
    },
    {
      id: 'decision',
      path: 'src/ageval/evidence/replay_input.py',
      symbol: 'compare_identities',
      lines: [570, 602],
      role: '合并当前环境与原有动作清单的结论'
    },
    {
      id: 'image',
      path: 'tests/evidence/test_replay_input.py',
      symbol: 'test_image_mismatch_blocks_replay',
      lines: [207, 236],
      role: '相同命令在镜像不同时不能直接重放'
    }
  ],
  title: 'Ageval 的轨迹里有命令和退出码，这次操作就能重放吗？',
  subtitle: '用两次都成功的操作，检查重放程序能否表达原来的执行顺序',
  oneLiner: '两条命令都记录了参数和成功回执。把日志从“先完成 A，再开始 B”改成“A、B 同时在途”，动作清单依旧能列出两行，重放资格却消失了。',
  keyFindings: [
    '配对时要记录是否曾有多项操作同时未完成。事后的两条成功回执无法把并行历史改成串行。',
    '活动记录、动作分类和运行环境各有拒绝条件。清单有内容还不够，每一项都应能执行。',
    '工具种类决定分类入口。不能用一个测试用的命令分类器推断所有执行器都支持重放。'
  ],
  sections: [
    {
      heading: '把四条事件重新排列',
      body: [
        '先用 `echo hi` 模拟两次终端动作 A、B。按 A 开始、A 完成、B 开始、B 完成排列，配对器能依次取到各自的输入与输出。现在只把 B 的开始移到 A 的完成之前。即使两个调用都有成功回执，列表也不能再断言它们原本就是顺序执行的。',
        '`pair_tool_calls` 读取开始记录时查看当前仍在途的标识。若已经有未闭合的动作，就把 `concurrent_actions` 写进缺口列表。后续完成记录会移走标识，缺口列表仍保留重叠诊断。生成动作清单时，缺口仍在，所以两个动作各自可执行也无法让整个程序通过预检。'
      ],
      evidence: ['pair', 'assemble', 'classifier']
    },
    {
      heading: '保留退出码，拿走重新执行的条件',
      body: [
        '在上游测试提供的 Bash 分类器里，一条普通命令能得到可执行的参数。把一段参数换成脱敏占位后，会得到 `command_redacted`。再把工具换成该分类器不认识的浏览器动作，就算记录里退出码为 0，诊断也包含 `unsupported_action`。丢掉这项继续运行，得到的将是另一份实验。',
        '换成默认执行器的分类方法，同一条 Bash 命令会得到 `terminal_replay_unsupported`。这次缺的是执行器能力。MCP 工具还有专门的分类分支，会看服务标识、参数是否可用、调用是否完成，以及有服务清单时对应服务能否重置。测试里一条完整的 MCP 查询即使配上默认终端分类器也能产出独立的 MCP 动作。'
      ],
      evidence: ['classifier', 'blocked', 'defaults', 'unavailable', 'mcp', 'mcp-example', 'assemble']
    },
    {
      heading: '动作清单通过，还要看放到哪里重放',
      body: [
        '执行前的诊断需要原有重放输入或活动记录。两者都没有时，直接得到 `recovery_state_missing`。对于记录已保留的尝试，还要再比对任务、数据集、执行环境和工具语义等信息。',
        '上游有个很小的反例。记录中只是打印一句话，但当前镜像从上一版切到了另一版。默认比较把 `image` 列入不匹配项，最终不能重放。显式开启 `allow_profile_diff` 可以放宽镜像等运行配置的比较。任务标识和工具语义的比较仍按各自规则执行。'
      ],
      evidence: ['source', 'compare', 'decision', 'image']
    }
  ],
  verification: {
    input: '给同一分类器依次提供普通命令、脱敏参数、未知工具、交错的两次调用，再将普通命令交给没有终端支持的分类器。',
    assertion: '普通命令可以形成重放输入，其余各自留下参数已脱敏、工具不支持、存在并发、执行器缺少终端重放能力方面的诊断。默认比较下更换镜像也会阻止重放。',
    result: 'Windows Python 3.12.3 提取该版配对和清单构建函数，使用上游测试定义的 Bash 分类器、默认拒绝函数与合成记录运行五个场景，结果均符合预期。镜像和 MCP 用例只静态核对，未运行 pytest。',
    limit: '仅构建重放输入，没有执行命令、连接 MCP 服务或启动容器。预检通过不证明重跑的输出或外部状态相同。'
  },
  invariants: [
    '动作可以逐项列出，不代表这份清单能重现它们的时间关系。',
    '无法重建的动作必须反映在整份程序的可重放判定中。'
  ],
  engineeringChecklist: [
    '把两次成功调用的开始与完成顺序交错，检查并发诊断在收齐回执后仍存在。',
    '保留同一条命令，更换分类器，区分日志不全和执行器不支持。',
    '比对镜像不同的两次运行，要求报告指出哪项身份信息有变化。'
  ]
};

export default teardown;
