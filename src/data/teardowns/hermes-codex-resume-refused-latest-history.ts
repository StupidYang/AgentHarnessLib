import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'hermes-codex-resume-refused-latest-history',
  repo: "NousResearch/hermes-agent",
  repoUrl: "https://github.com/NousResearch/hermes-agent",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "c818afe7a839be358f797753697a40a8ba952918",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "Codex 线程恢复失败后，怎么给新线程找回最近对话？",
  subtitle: "同线程续接与替换线程初始化使用不同输入",
  domain: '会话与持久化',
  mechanisms: ['断点恢复', '上下文注入', '历史裁剪'],
  scenarios: ['运行中断后继续', '历史重复或丢失'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "Codex 线程初次创建时还没听过用户说狗叫 Shadow。它空闲退出后，旧线程也无法恢复。Hermes 改建新线程时，要把后来已知的 Shadow 加进去，却不能把当前问题发两遍。",
  keyFindings: [
    "子进程退出先保留旧 thread ID，作为新连接的单次恢复目标。",
    "恢复成功继续依赖旧线程保存的历史，拒绝后 fresh start 才附带当前历史种子。",
    "历史种子不参与提示配置比较，当前用户问题仍从正常回合输入送出。"
  ],
  sourceFiles: [
    {
      id: "start",
      path: "agent/transports/codex_app_server_session.py",
      symbol: "ensure_started",
      lines: [
        269,
        315
      ],
      role: "一次尝试恢复与新建线程的不同初始化参数"
    },
    {
      id: "restore",
      path: "agent/transports/codex_app_server_session.py",
      symbol: "_drop_exited_client",
      lines: [
        317,
        345
      ],
      role: "检测退出后保留旧线程身份并检查恢复协议"
    },
    {
      id: "seed",
      path: "tests/agent/test_codex_runtime_history_seed.py",
      symbol: "test_fresh_thread_is_seeded_with_prior_turns_but_not_the_current_one",
      lines: [
        39,
        64
      ],
      role: "检查旧事实、工具简述与不重复本轮问题"
    },
    {
      id: "replace",
      path: "tests/agent/test_codex_runtime_history_seed.py",
      symbol: "test_codex_that_exits_while_idle_and_cannot_resume_keeps_the_turns_since_the_session_began",
      lines: [
        67,
        119
      ],
      role: "成功恢复、拒绝后新建和空闲退出的对照"
    }
  ],
  sections: [
    {
      heading: "同线程恢复与新建的证据不同",
      body: [
        "运行时看到旧子进程已经退出时，关掉这条 client，保留原 thread ID 作为恢复目标。`ensure_started` 在新握手后尝试一次 `thread/resume`，回复如果指向不同线程也视为失败。能恢复的路径保留原历史，不把本地 transcript 重放为新开发者指令。创建新线程时才向原开发者提示追加历史种子。"
      ],
      evidence: [
        "start",
        "restore",
        "replace"
      ]
    },
    {
      heading: "重建要从会话现在的状态开始",
      body: [
        "第一次创建时夹具只给出更早的历史片段。进程随后退出，假服务返回 unknown thread。最新的 transcript 还包括 Shadow、已运行的 memory 工具和它的结果。新线程参数包含最近已知事实，却没有末尾的“我的狗叫什么？”。另一个预置全历史的新建夹具核对系统提示只出现一次、下一轮保持同一 thread，证明历史种子不会被错视为提示配置变化。"
      ],
      evidence: [
        "seed",
        "replace"
      ]
    }
  ],
  verification: {
    input: "假 Codex 子进程先启动，新增对话事实后空闲退出。分别允许与拒绝恢复原 thread。",
    assertion: "恢复请求不重复播种，新线程携带最近已发生内容以及工具提示，没包含当前用户问题。",
    result: "仅静态核对固定版本源码与上游测试断言，未本地执行上游测试。",
    limit: "对照记录的是发给 app-server 的参数，未验证 real Codex 对历史摘要的理解或写工具状态转移。"
  },
  invariants: [
    "恢复失败后的新线程只能使用最新已准备历史作种子。",
    "当前问题需要独立于历史初始化保留一次。"
  ],
  engineeringChecklist: [
    "在第一次建线程以后新增可验证事实，再模拟旧进程退出。",
    "捕获 thread/resume、thread/start 和用户回合的三份实际载荷。",
    "用错误或其他 ID 的恢复返回检查是否沿新建分支。"
  ]
};

export default article;
