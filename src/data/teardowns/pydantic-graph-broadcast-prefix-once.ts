import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'pydantic-graph-broadcast-prefix-once',
  repo: "pydantic/pydantic-ai",
  repoUrl: "https://github.com/pydantic/pydantic-ai",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "3658a59947b0e492bb2138210a66068766cdcd69",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "Pydantic Graph 广播为什么只执行一次共同转换",
  subtitle: "首层广播和嵌套广播从空的分支路径开始构建",
  domain: '执行循环',
  mechanisms: ['并行派发', '结果校验'],
  scenarios: ['子任务协作异常'],
  difficulty: "入门",
  readMinutes: 6,
  oneLiner: "当共同转换将 int 变为 str，再把结果广播三路，重复执行会立即触发类型错误。",
  keyFindings: [
    "`EdgePathBuilder.broadcast` 拷贝 builder，同时用空的 `PathBuilder` 替换回调 builder 的路径。",
    "夹具通过 edge 或 decision 两种构造入口，把 `10` 转为 `11` 字符串，分支中还嵌套下一次广播。"
  ],
  sourceFiles: [
    {
      id: "e-1-1",
      path: "pydantic_graph/pydantic_graph/paths.py",
      symbol: "branch_builder",
      lines: [
        349,
        375
      ],
      role: "为回调分支初始化空路径，在父路径上接入广播节点"
    },
    {
      id: "e-2-1",
      path: "tests/graph/builder/test_broadcast_and_spread.py",
      symbol: "test_steps_before_callback_broadcast_run_once",
      lines: [
        651,
        709
      ],
      role: "在普通边与决策边中嵌套广播，核对三路输出和共享转换只调用一次"
    }
  ],
  sections: [
    {
      heading: "分支回调只从新路径开始",
      body: [
        "`EdgePathBuilder.broadcast` 拷贝 builder，同时用空的 `PathBuilder` 替换回调 builder 的路径。回调返回的分支放进原路径的广播节点，因此之前的转换仍留在分叉外。空分支显式报构图错误。假设前缀将数值规范成字符串，再广播给左右两支。若回调手上的 builder 保留旧路径，每个分支都可能再执行一次共同转换。即使转换是幂等的、最终字符串相同，真实的服务请求次数和副作用也会增加。"
      ],
      evidence: [
        "e-1-1"
      ]
    },
    {
      heading: "把调用次数也放到输出断言里",
      body: [
        "夹具通过 edge 或 decision 两种构造入口，把 `10` 转为 `11` 字符串，分支中还嵌套下一次广播。三个分支的结果是 `left 11!`、`other 11`、`right 11`，测试同时断言共同转换只收到一次 `10`。输出断言守住数据流，计数断言守住共同执行次数，两者缺一就可能放过前缀拷贝问题。"
      ],
      evidence: [
        "e-2-1"
      ]
    }
  ],
  verification: {
    input: "输入整数 10，两种 builder 各带嵌套广播。",
    assertion: "得到三条对应字符串，共同转换调用一次。",
    result: "仅静态核对固定提交的实现和上游测试断言，未本地执行上游测试。",
    limit: "图运行在单进程，未验证中断重试的外部副作用。"
  },
  invariants: [
    "`EdgePathBuilder.broadcast` 拷贝 builder，同时用空的 `PathBuilder` 替换回调 builder 的路径。",
    "夹具通过 edge 或 decision 两种构造入口，把 `10` 转为 `11` 字符串，分支中还嵌套下一次广播。"
  ],
  engineeringChecklist: [
    "令共享转换改变输入类型，确保分支拿到的是转换后的值。",
    "覆盖 edge 与 decision 的嵌套广播，计数共同转换。"
  ]
};

export default article;
