import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'pydantic-sticky-fallback-retry',
  repo: "pydantic/pydantic-ai",
  repoUrl: "https://github.com/pydantic/pydantic-ai",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "feee8d0616451c4778c347cdcf4e443f99d1e66a",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "上一轮都由备用模型回答，下一轮为什么有时回到主模型？",
  subtitle: "Pydantic AI 怎样区分同模型重试、真正切换与候选配额耗尽",
  domain: '模型路由',
  mechanisms: ['模型回退', '重试与退避'],
  scenarios: ['模型选择与切换', '模型请求失败'],
  difficulty: "进阶",
  readMinutes: 4,
  oneLiner: "启用 `sticky=True` 后，两条会话的最后一条回答都来自 `backup`。一条下一轮继续用它，另一条却回到 `primary`。决定结果的是上一轮怎么到达 `backup`。",
  keyFindings: [
    "`_fallen_back_to` 自末尾逆查连续由同一模型回答的历史，只有失败记录包含 `fallback` 才返回固定候选。",
    "PAX 的 `CooldownModel` 按候选名记配额冷却。"
  ],
  sourceFiles: [
    {
      id: "actual-model-fallback",
      path: "tests/test_capability_model_fallback.py",
      symbol: "test_a_fallback_from_an_explicit_run_model_is_sticky_for_later_runs",
      lines: [2733, 2739],
      role: "实际跨模型后重用备选，与同模型重试对照",
    },
    {
      id: "e-1-1",
      path: "pydantic_ai_slim/pydantic_ai/capabilities/model_fallback.py",
      symbol: "_fallen_back_to",
      lines: [
        641,
        660
      ],
      role: "逆向检查最近同一模型的连续回答，区分 retry 与 fallback"
    },
    {
      id: "e-1-2",
      path: "pydantic_ai_slim/pydantic_ai/capabilities/model_fallback.py",
      symbol: "_pinned_candidate",
      lines: [
        439,
        466
      ],
      role: "分别处理挂起响应、显式选择以及默认模型的粘性路由"
    },
    {
      id: "e-1-3",
      path: "tests/test_capability_model_fallback.py",
      symbol: "test_a_retry_of_an_explicit_run_model_does_not_make_it_sticky",
      lines: [
        2742,
        2759
      ],
      role: "同模型重试后序列化再恢复，下一轮仍回到主模型"
    },
    {
      id: "e-2-1",
      path: "src/pydantic_ai_pax/pydantic_ai_pax/runtime/model_cooldowns.py",
      commitSha: "9c7bd3995e2a06e3e5ec8397b679648ee8077197",
      symbol: "CooldownModel",
      lines: [
        109,
        183
      ],
      role: "请求前检查当前候选的冷却剩余时间，配额失败后按候选名记录"
    },
    {
      id: "e-2-2",
      path: "tests/pax/test_cancelled_history.py",
      commitSha: "9c7bd3995e2a06e3e5ec8397b679648ee8077197",
      symbol: "test_a_turn_whose_whole_chain_is_out_of_quota_says_so_and_cools_each_model_down",
      lines: [
        543,
        570
      ],
      role: "模拟两个候选全部耗尽，检查各自的冷却时间与历史中的失败提示"
    }
  ],
  sections: [
    {
      heading: "看失败记录，才能解释成功回答的去向",
      body: [
        "`_fallen_back_to` 自末尾逆查连续由同一模型回答的历史，只有失败记录包含 `fallback` 才返回固定候选。这条规则只在开启粘性选择并使用默认模型时才生效。挂起响应的恢复有另一条分支，会先查原模型是否还在候选链中。",
        "显式指定备用模型遇到同模型重试时，失败记录是 `retry`，序列化往返后调用顺序仍是 `backup, backup, primary`。把开头改为一个会失败的显式模型，使请求实际切换到备选，下一次默认轮会继续使用备选，对照序列是 `explicit, backup, backup`。"
      ],
      evidence: [
        "e-1-1",
        "e-1-2",
        "actual-model-fallback",
        "e-1-3"
      ]
    },
    {
      heading: "上轮的选择还在，候选现在能接单吗？",
      body: [
        "另一个版本中，PAX 的 `CooldownModel` 在真正发请求前查询候选名的剩余冷却时间。仍在冷却就直接报告配额错误。这个判断解决的是候选眼下能否接单，不能从一条历史 `fallback` 推出。",
        "测试让 `a@work:x` 和 `a:x` 分别报告 3,600 秒和 7,200 秒后恢复。两者底层都叫 x，却应留下两条独立的冷却记录。全部候选都用尽时，回合抛出 `FallbackExceptionGroup`，历史里只产生一条整链用量耗尽的提示。"
      ],
      evidence: [
        "e-2-1",
        "e-2-2"
      ]
    }
  ],
  verification: {
    input: "显式备用模型重试，另测全部候选配额错误。",
    assertion: "下一轮回主模型。全链失败保留每个候选的冷却。",
    result: "在 Python 3.12.3 下，从 feee8d06 取出 `_fallen_back_to`，用轻量响应对象构造六组历史。空历史和单独 retry 没有固定候选。fallback 后保持同一模型时可选回它，末尾改成其他模型或缺少 ID 时返回 `None`。六组结果均符合。",
    limit: "本地只执行了历史选择函数，上游序列化回归与另一版本的 PAX 冷却逻辑只做静态核对。未发起真实模型请求。"
  },
  invariants: [
    "`_fallen_back_to` 自末尾逆查连续由同一模型回答的历史，只有失败记录包含 `fallback` 才返回固定候选。",
    "PAX 的 `CooldownModel` 按候选名记配额冷却。"
  ],
  engineeringChecklist: [
    "从序列化历史恢复以显式模型开始且只发生 retry 的会话，检查下一次默认选择。",
    "让候选逐个报限额，核对整链提示以及每个候选重置时刻。"
  ]
};

export default article;
