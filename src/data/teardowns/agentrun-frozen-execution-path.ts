import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentrun-frozen-execution-path',
  repo: "Parcha-ai/agentrun",
  repoUrl: "https://github.com/Parcha-ai/agentrun",
  language: "TypeScript",
  subsystem: "runtime-protocol",
  commitSha: "7299358f268cfd7486bbd8dfc8a2c217a12a0843",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "完成状态被清理后，AgentRun 怎么判断一条旧路径该不该再跑？",
  subtitle: "用嵌套坐标、链前沿和输入摘要约束工作流重入",
  domain: '执行循环',
  mechanisms: ['状态机', '检查点', '断点恢复'],
  scenarios: ['运行中断后继续', '历史重复或丢失'],
  difficulty: "专家",
  readMinutes: 5,
  oneLiner: "一个 loop 和 map 已经完成，驱动可以清理内部节点的临时状态。若恢复时再次问到旧节点，却误把找不到结果理解成从未运行，嵌套图就会重复执行。AgentRun 额外记录完成坐标与推进前沿。",
  keyFindings: [
    "同一个执行路径拥有自己的输入约束和完成标记，恢复还能从链前沿找到可复用的状态。",
    "已完成的路径只会拿到已有状态或被明确拒绝。提交检查链前沿、loop 轮次及重复路径。",
    "上游从生成图录制合法提交次序，再扰动已有路径而非只测试不存在的路径。"
  ],
  sourceFiles: [
    {
      id: "resume",
      path: "packages/dsl/src/recovery/driver.ts",
      symbol: "async resume",
      lines: [
        744,
        772
      ],
      role: "校验运行输入、应答已提交状态并阻止清理后的旧路径重入"
    },
    {
      id: "commit",
      path: "packages/dsl/src/recovery/driver.ts",
      symbol: "async commit",
      lines: [
        774,
        805
      ],
      role: "检查路径和循环次序，清理内部状态并推进链前沿"
    },
    {
      id: "order",
      path: "packages/dsl/test/recovery-path-guards-property.test.mjs",
      symbol: "FROZEN_PATH_INVALID",
      lines: [
        79,
        134
      ],
      role: "变换合法路径的提交次序、恢复已完成状态"
    },
    {
      id: "input",
      path: "packages/dsl/test/recovery-path-guards-property.test.mjs",
      symbol: "FROZEN_INPUT_CHANGED",
      lines: [
        136,
        156
      ],
      role: "覆盖同路径输入和跨进程输入变化"
    }
  ],
  sections: [
    {
      heading: "有合法坐标，仍要检查它的顺序",
      body: [
        "两步 chain 中，在夹具直接调用提交接口时先提交后一步，再提交前一步，后一次报 `FROZEN_PATH_INVALID`。因为提交后一步已把整条 chain 的前沿推进，先前坐标虽然仍能解析，却落在已越过、不能再提交的历史范围。loop 的判定更强，若当前轮次是 0，发出属于同一 loop 的第 1 轮提交会立即拒绝，不能等第 0 轮日后补齐。",
        "这组用例暴露了一个契约边界，后步先 commit 自身可以推进前沿。驱动允许解释器按合法调用顺序推进，`commit` 检查的是过期及跨轮提交，不能将它当作完整工作流调度器。"
      ],
      evidence: [
        "commit",
        "order"
      ]
    },
    {
      heading: "清理暂存状态时留住完成事实",
      body: [
        "容器节点提交后，驱动清理内部路径的暂存状态。若旧路径再次进入 `resume`，会先从完成状态或适用的 chain 前沿尝试答复，找不到可用结果时还会查询该路径是否已经提交。已完成但状态释放的路径被拒绝。测试把合法序列全部提交后逐一再问，断言除明确拒绝之外都返回状态。"
      ],
      evidence: [
        "resume",
        "commit",
        "order"
      ]
    },
    {
      heading: "输入不同，不能借用这条执行路径",
      body: [
        "打开的 frame 首次绑定实际物化输入，每个启动节点还留自己的输入摘要，随之后的提交持久化。测试分别给原路径增加 `changed` 字段，并在重开同一 store 后给初始状态增加 `other` 字段，两者命中不同位置的 `FROZEN_INPUT_CHANGED`。这与写工具对账不同，即使不存在待对账调用，运行输入或路径本身发生变化也不能沿用之前的执行进度。"
      ],
      evidence: [
        "resume",
        "input"
      ]
    }
  ],
  verification: {
    input: "上游固定种子生成嵌套图的合法提交轨迹，再扰动同路径重复提交、同 chain 逆序、loop 跨轮及输入变化。",
    assertion: "不合法坐标与链/轮次违反报告 `FROZEN_PATH_INVALID`，恢复输入变化报告 `FROZEN_INPUT_CHANGED`，已完成路径不得再次返回表示启动的 `undefined`。",
    limit: "生成器覆盖其构造的图和扰动，未证明任意用户图、任意新解释器或网络存储并发都满足相同性质。",
    command: "在已构建 DSL 包的上游根目录运行 `node --test packages/dsl/test/recovery-path-guards-property.test.mjs`。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "每条完成路径只能提交一次；释放暂存状态后仍保留阻止重复执行的事实。",
    "链前沿只能往前推进，嵌套提交的每层 loop 轮次都必须匹配当前轮。"
  ],
  engineeringChecklist: [
    "从正向运行捕获路径和顺序，交换同 chain 两项及同 loop 两轮，分别检查确切错误。",
    "容器提交后，拿内部节点旧路径调用恢复，检查结果为已完成状态或明确拒绝。",
    "重开时改变原物化输入的一项，确认不会复用同路径的旧进度。"
  ]
};

export default teardown;
