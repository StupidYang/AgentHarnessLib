import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'openai-agents-native-skill-approval-owner',
  repo: "openai/openai-agents-python",
  repoUrl: "https://github.com/openai/openai-agents-python",
  language: "Python",
  subsystem: "sandbox",
  commitSha: "1df99d59a655625b93b5a55336d5e22e10270652",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "Skill 脚本恢复时，谁持有批准，谁负责回收沙箱？",
  subtitle: "从交接身份、脚本快照到子作业的资源生命周期",
  domain: '权限与审批',
  mechanisms: ['身份绑定', '版本校验', '资源回收'],
  scenarios: ['审批后继续执行', '环境启动或退出'],
  difficulty: "专家",
  readMinutes: 10,
  oneLiner: "两个名为 desk 的代理各持有不同的 `status` 文档。互换两条路由的文档后，旧审批快照无法恢复。独立的脚本用例则检查获批时的文件暂存范围、脚本执行和沙箱清理。",
  keyFindings: [
    "自定义交接需要把候选代理纳入恢复身份图。Skill 审批还绑定原恢复路径和目录。",
    "允许清单既决定可执行路径，也决定 staging 内容，换成更宽设置会使原快照验证失败。",
    "直属调用等待 sandbox close 与 delete；应用另启任务或线程时，脚本生命周期由后台作业承担。"
  ],
  sourceFiles: [
    {
      id: "dynamic-target",
      path: "src/agents/_run_state_agent_identity.py",
      commitSha: "5df9ecb8524f73762e8a25bb8e4a5e78ccb21aff",
      symbol: "_iter_agent_graph",
      lines: [
        30,
        79
      ],
      role: "自定义交接的声明目标进入身份图"
    },
    {
      id: "handoff-approval",
      path: "tests/test_run_state_agent_identity.py",
      commitSha: "5df9ecb8524f73762e8a25bb8e4a5e78ccb21aff",
      symbol: "test_custom_handoff_restores_pending_approval",
      lines: [
        47,
        125
      ],
      role: "直接和嵌套运行的批准或拒绝对照"
    },
    {
      id: "owner-save",
      path: "src/agents/run_state.py",
      symbol: "_unresolved_skill_owner",
      lines: [
        2429,
        2447
      ],
      role: "保存时拒绝未能识别的当前技能所有者"
    },
    {
      id: "catalog-pin",
      path: "src/agents/run_state.py",
      symbol: "_skill_pin",
      lines: [
        4762,
        4791
      ],
      role: "预期目录与同名 owner 路径关联"
    },
    {
      id: "catalog-restore",
      path: "src/agents/run_state.py",
      symbol: "skill_catalog_digest",
      lines: [
        5077,
        5089
      ],
      role: "恢复失败条件"
    },
    {
      id: "same-name-route",
      path: "tests/skills/test_lifecycle.py",
      symbol: "test_duplicate_owners_follow_the_declared_path_from_the_root",
      lines: [
        412,
        458
      ],
      role: "交换目录和重排 handoff 的对照"
    },
    {
      id: "script-selection",
      path: "src/agents/skills/_scripts.py",
      symbol: "run_skill_script",
      lines: [
        112,
        184
      ],
      role: "脚本材料、单次恢复选择和派发检查"
    },
    {
      id: "staging-test",
      path: "tests/skills/test_github_skill_example.py",
      symbol: "test_resume_pins_sandbox_staging_policy",
      lines: [
        199,
        232
      ],
      role: "改变 staging 清单后拒绝恢复且不创建沙箱"
    },
    {
      id: "app-effect",
      path: "tests/skills/test_lifecycle.py",
      symbol: "test_application_checks_the_approved_effect_at_dispatch",
      lines: [
        357,
        408
      ],
      role: "区分框架审批、应用执行尝试和账本效果"
    },
    {
      id: "cleanup",
      path: "src/agents/skills/_scripts.py",
      symbol: "sandbox_runner",
      lines: [
        27,
        77
      ],
      role: "保护资源创建及 close/delete 的完成"
    },
    {
      id: "scope",
      path: "src/agents/run_internal/script_sessions.py",
      symbol: "ScriptSessions",
      lines: [
        24,
        104
      ],
      role: "关联调用者、父资源范围、重复取消与清理等待"
    },
    {
      id: "parent-cancel",
      path: "tests/skills/test_github_skill_example.py",
      symbol: "test_runner_waits_for_script_deletion_on_cancel",
      lines: [
        277,
        381
      ],
      role: "在取消返回前等待已取得或正在取得的会话资源"
    },
    {
      id: "detached-test",
      path: "tests/skills/test_github_skill_example.py",
      symbol: "test_detached_script_job_owns_its_own_cleanup",
      lines: [
        386,
        453
      ],
      role: "父任务 queued 后后台仍拥有沙箱清理职责"
    },
    {
      id: "agent-identity-map",
      path: "src/agents/run_state.py",
      commitSha: "86c7f97c417e828d0646f51403ef2d06dcd9d1cc",
      symbol: "_build_agent_identity_map",
      lines: [5119, 5149],
      role: "构建身份映射并校验技能目录与 MCP 审批策略，再解析快照中的当前代理",
    },
    {
      id: "duplicate-agent-name",
      path: "tests/test_run_state_agent_identity.py",
      commitSha: "86c7f97c417e828d0646f51403ef2d06dcd9d1cc",
      symbol: "test_from_json_restores_duplicate_name_current_agent_with_reordered_graph",
      lines: [306, 335],
      role: "交换同名 Alpha 和 Beta 的交接顺序，断言当前代理仍恢复为 Beta",
    },
  ],
  sections: [
    {
      heading: "让恢复回到正确的执行人",
      body: [
        "在 `5df9ecb` 的用例里，路由回调通过参数选中 billing，显式的 `target_agents` 让恢复图能找到运行中实际获得的 Agent。序列化后待审批仍归 billing，调用 ID 仍是 `ticket-42`。批准才会写入测试列表，拒绝仍可得到最终回答。声明候选在此参与身份恢复，回调本身仍负责选择。",
        "`1df99d59` 进一步处理技能目录：序列化前保护仍无法识别的活动 owner，生成目录指纹时把同名技能 owner 的可区分路径与技能注册和来源绑定；恢复重新计算并比较。夹具交换 shipping、returns 两条路由的技能文档并重排后被拒。只重排 handoff 声明时可以恢复，批准只触发 shipping 的普通 confirm 工具。还有一组声明路径无法区分，其中一条分支虽然禁用，序列化仍直接失败。"
      ],
      evidence: [
        "dynamic-target",
        "handoff-approval",
        "owner-save",
        "catalog-pin",
        "catalog-restore",
        "same-name-route"
      ]
    },
    {
      heading: "同一入口也可能改变实际沙箱内容",
      body: [
        "脚本绑定使用当次选择标记 `selection_pin`；已恢复的标记限于对应 `call_id`，读取后立即取出。提交前再次核对目标和选择。在固定的 sandbox 脚本回归中，将允许两条脚本的设置改为无清单，原入口名称和路径仍可用，但会增加 staging 文件，检查点因此被拒，沙箱一次也没创建。原配置恢复后只调用一次，传给创建接口的 manifest 不含被排除的笔记。",
        "应用效果也可以另设校验。退款样例把同一快照恢复两次。均批准时记录两次执行尝试，原授权和操作都匹配时账本写入一次。更改目标、货币、操作或应用授权时账本为空。两次都拒绝时，应用执行尝试零次。账本去重由样例应用提供。"
      ],
      evidence: [
        "script-selection",
        "staging-test",
        "app-effect"
      ]
    },
    {
      heading: "父运行何时可以返回 queued",
      body: [
        "脚本运行器在自己的作用域创建临时会话，把 `aclose` 和 `delete` 放进清理路径。创建已开始时先等资源返回，好让取消走到同一个清理边界。跟踪层只在 SDK 调用任务或同步工具 worker 确为当前调用者时继承父的资源所有权；仅复制上下文的后台应用任务会开启独立所有者。",
        "回归卡住创建或删除环节，直接调用、嵌套工具和流式读取都等到沙箱关闭、删除后才结束取消。创建阶段被取消时，获取到资源后直接清理，启动和执行均未调用。另一个夹具让应用任务接单，父运行返回 `queued` 时后台尚未结束，有一组甚至还没启动后台运行。释放删除闸门后，后台才返回 `complete`。"
      ],
      evidence: [
        "cleanup",
        "scope",
        "parent-cancel",
        "detached-test"
      ]
    },
    {
      heading: "没有 Skill 的同名代理仍需要稳定身份",
      body: [
        "恢复时先建 identity map 并校验 Skill 目录 pin，再还原 current agent。回归把两个同名 `sandbox` 代理的 handoff 排列反过来，工具与指令继续区分两个代理，恢复仍选 `Beta` 对应的新实例。Skill 审批另需要原目录与 owner。",
      ],
      evidence: ["agent-identity-map", "duplicate-agent-name"],
    },
  ],
  verification: {

    input: "同名 Agent 交接后恢复原或替换目录，切换 fake sandbox staging 策略，分别让取消与后台任务停在 delete。",
    assertion: "换目录或扩宽 staging 拒绝；原路径触发原工具；取消等 delete，父 queued 时后台仍可继续清理。 无 Skill 的重名代理交换遍历顺序时仍按保存的当前代理身份恢复。",
    result: "仅静态核对固定版本源码与对应测试断言，未本地执行上游测试。",
    limit: "仅 fake 模型与 fake sandbox 测试静态核对，未运行脚本、真实提供方或账本服务。"
  },
  invariants: [
    "用于恢复的同名 Agent 必须能按运行时声明定位其实际 owner。",
    "预授权快照、脚本材料和后台作业的资源所有权需要分别校对。"
  ],
  evolutionLog: [
    {
      date: "2026.12",
      ref: "86c7f97c417e",
      url: "https://github.com/openai/openai-agents-python/commit/86c7f97c417e828d0646f51403ef2d06dcd9d1cc",
      change: "没有 Skill 的同名代理仍需要稳定身份",
    },
  ],
  engineeringChecklist: [
    "构造同名但不同定义的两个代理并交换顺序，验证当前所有者的绑定。",
    "同名代理的恢复测试分别重排声明和交换技能，记录哪一个实际执行工具。",
    "在 fake sandbox 的 create、close、delete 分别设置闸门，比较普通取消返回与后台 queued 的时间线。"
  ]
};

export default article;
