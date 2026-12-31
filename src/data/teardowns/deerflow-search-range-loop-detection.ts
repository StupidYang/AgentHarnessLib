import type { SourceTeardown } from '../../types';

export default {
  id: 'deerflow-search-range-loop-detection',
  repo: "bytedance/deer-flow",
  repoUrl: "https://github.com/bytedance/deer-flow",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "b8cc13aaa0ec9a45b54ce199d60a32c5370d7545",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "查询文本没变，DeerFlow 为什么继续搜？",
  subtitle: "时间范围进入目标签名，并行失败按同类工具实际进展累计",
  domain: '执行循环',
  mechanisms: ['终止条件', '幂等与去重'],
  scenarios: ['判断任务是否完成'],
  difficulty: "进阶",
  readMinutes: 5,
  oneLiner: "同一句天气查询先搜一天，再搜一周，返回的都是空结果。循环检测若只对文本和输出判重，这两次目的不同的检索也会被提前拦下。",
  keyFindings: [
    "目标签名包含检索过滤范围。",
    "搜索参数变化和新结果需要分开观察。",
    "并行错误按工具归属累计，新成功只在合适窗口内截断。"
  ],
  sourceFiles: [
    {
      id: "query",
      path: "backend/packages/harness/deerflow/agents/middlewares/loop_detection_middleware.py",
      symbol: "_extract_target_signature",
      lines: [
        400,
        428
      ],
      role: "归一化的搜索目标入口",
      commitSha: "b8cc13aaa0ec9a45b54ce199d60a32c5370d7545"
    },
    {
      id: "scope",
      path: "backend/packages/harness/deerflow/agents/middlewares/loop_detection_middleware.py",
      symbol: "_search_signature",
      lines: [
        459,
        460
      ],
      role: "过滤范围进入目标签名",
      commitSha: "b8cc13aaa0ec9a45b54ce199d60a32c5370d7545"
    },
    {
      id: "ranges",
      path: "backend/tests/test_loop_detection_middleware.py",
      symbol: "test_search_time_ranges_are_distinct_targets",
      lines: [
        2807,
        2826
      ],
      role: "同文本和空输出的五种范围",
      commitSha: "b8cc13aaa0ec9a45b54ce199d60a32c5370d7545"
    },
    {
      id: "limit",
      path: "backend/tests/test_loop_detection_middleware.py",
      symbol: "test_search_limit_retries_only_stop_when_results_stagnate",
      lines: [
        2829,
        2875
      ],
      role: "结果条数变化和停滞对照",
      commitSha: "b8cc13aaa0ec9a45b54ce199d60a32c5370d7545"
    },
    {
      id: "reset",
      path: "backend/packages/harness/deerflow/agents/middlewares/loop_detection_middleware.py",
      symbol: "new_success_tools",
      lines: [
        1274,
        1303
      ],
      role: "同工具的有效进展截断错误 streak",
      commitSha: "9449d0387048adff2f0254d3809e3eb17718269a"
    },
    {
      id: "fingerprint",
      path: "backend/packages/harness/deerflow/agents/middlewares/loop_detection_middleware.py",
      symbol: "new_success_tools",
      lines: [
        1406,
        1419
      ],
      role: "与当前窗口已出现的成功指纹比较",
      commitSha: "9449d0387048adff2f0254d3809e3eb17718269a"
    },
    {
      id: "parallel",
      path: "backend/tests/test_loop_detection_middleware.py",
      symbol: "test_repeated_success_does_not_hide_a_failing_parallel_sibling",
      lines: [
        2534,
        2606
      ],
      role: "新页面、全失败与重复成功反例",
      commitSha: "9449d0387048adff2f0254d3809e3eb17718269a"
    }
  ],
  sections: [
    {
      heading: "时间范围是搜索目标的一部分",
      body: [
        "中文和英文查询各自经过归一化，筛选范围连同归一化文本写进搜索目标签名。用同一文本依次传空、day、week、month、year，五次都返回空；固定测试仍要求分别执行、签名各异、没有循环提示或停止原因。",
        "改结果数量属于另一种尝试。范围与文本固定时，结果窗口大小本身不能证明有所进展，因此还要看结果是否停滞。"
      ],
      evidence: [
        "query",
        "scope",
        "ranges",
        "limit"
      ]
    },
    {
      heading: "看同类成功是否带来新结果",
      body: [
        "`9449d038` 保存每一批成功调用的指纹，交给当前历史窗口前先减去窗口内已有成功。同一工具的兄弟调用若产生新结果，即使同批另一条失败，也会截断该工具的连续错误累计。相同调用和输出在窗口里反复出现时，重复成功不能替失败清零。",
        "在六批抓取的夹具里，每批一页 403、另一页地址递增且成功，测试要求成功抓满六次并正常归纳。两页都失败则会出现提示与停止。另一个回归在同批反复执行成功的 `pwd` 并运行不同但同类失败的脚本。即使两批之间夹杂其他工具响应，循环仍被截停。"
      ],
      evidence: [
        "reset",
        "fingerprint",
        "parallel"
      ]
    }
  ],
  verification: {
    input: "保持查询文字和空结果，改变时间范围；再安排并行抓取一成一败、全失败和重复成功。",
    assertion: "范围各自运行；新成功页继续工作；持续全失败或回放同一成功页会停止。",
    result: "静态核对固定提交的实作与测试断言，未运行上游测试。",
    limit: "两组规则来自不同提交，关注目标归组和历史窗口内的错误连续性。用离线工具，未测公网搜索结果。"
  },
  invariants: [
    "同文本的不同时间范围不能因空输出就被互相判重。",
    "同一成功结果的回放不持续豁免失败。"
  ],
  engineeringChecklist: [
    "用一组时间范围各异的空查询绘制工具执行次数。",
    "固定一个重复成功的命令，对照每批都有新抓取与整批失败。"
  ]
} satisfies SourceTeardown;
