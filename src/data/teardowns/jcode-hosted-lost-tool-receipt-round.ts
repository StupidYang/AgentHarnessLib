import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'jcode-hosted-lost-tool-receipt-round',
  repo: "1jehuang/jcode",
  repoUrl: "https://github.com/1jehuang/jcode",
  language: "Rust",
  subsystem: "runtime-protocol",
  commitSha: "ed5b5d170c69edae7b8b685e2da5bf398a683790",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "工具已派发却丢了回执，托管 jcode 如何接着判断？",
  subtitle: "能查到原回执就收据归位，结果仍未知时给模型或用户明确边界。",
  domain: '工具调用',
  mechanisms: ['调用配对', '断线重连', '结果校验'],
  scenarios: ['工具回执丢失'],
  difficulty: "专家",
  readMinutes: 7,
  oneLiner: "一个回合先读出现场，再向 Worker 发写入请求，原计划还要跑一个依赖它的工具。写入已送出，接收方却断开。托管 jcode 可以结束这批工具并把不确定性交给仍在线的模型，依赖项不会按旧计划继续运行。",
  keyFindings: [
    "托管、未关停且结果通道仍可用时，未知回执作为工具结果回交，不重发原命令。",
    "同批未执行的后续项给出 `not run`。本机模式或 native 回调接收者失效时先持久补齐本地历史，再结束调用。",
    "另一固定版本的 owner Bash 可查原会话回执。查询带原 ID、没有执行参数，只有能证明完成的收据会被接受。"
  ],
  sourceFiles: [
    {
      id: "native",
      path: "crates/jcode-app-core/src/agent/streaming.rs",
      symbol: "can_report_lost_receipt",
      lines: [
        150,
        204
      ],
      role: "识别 native 回调接收关闭、待发送结果与保留未知"
    },
    {
      id: "round",
      path: "crates/jcode-app-core/src/agent/streaming.rs",
      symbol: "finish_uncertain_round",
      lines: [
        206,
        249
      ],
      role: "托管可停当前工具批并回交，非托管持久收尾后返回错误"
    },
    {
      id: "receipts-test",
      path: "crates/jcode-app-core/src/agent_tests/tool_receipts.rs",
      symbol: "check_lost_receipt",
      lines: [
        108,
        140
      ],
      role: "形成 Worker、native Worker 和 native receiver 的矩阵"
    },
    {
      id: "matrix",
      path: "crates/jcode-app-core/src/agent_tests/tool_receipts.rs",
      symbol: "let continued",
      lines: [
        211,
        303
      ],
      role: "验证续跑条件、未派项和落历史内容"
    },
    {
      id: "owner",
      path: "crates/jcode-app-core/src/tool/remote_exec/mobile_device.rs",
      symbol: "ReceiptLookup",
      lines: [
        354,
        388
      ],
      role: "查询需要同可见设备、会话及回执范围，只发送查询帧",
      commitSha: "507a4f5e5501aa92308b14d3fe8bdf1dbfb879fa"
    },
    {
      id: "owner-test",
      path: "crates/jcode-app-core/src/serverless_runtime/sandbox/tests/owner/receipt.rs",
      symbol: "receipt_lookup",
      lines: [
        109,
        175
      ],
      role: "注入丢回执、跨 epoch、miss 等场景并核只执行一次",
      commitSha: "507a4f5e5501aa92308b14d3fe8bdf1dbfb879fa"
    },
    {
      "id": "owner-cache",
      "path": "crates/jcode-app-core/src/tool/remote_exec/worker/share_receipts.rs",
      "symbol": "fn take",
      "lines": [
        104,
        116
      ],
      "role": "查回执同时核前连接期限、收据期限、会话与 ID",
      "commitSha": "507a4f5e5501aa92308b14d3fe8bdf1dbfb879fa"
    },
    {
      "id": "owner-expiry-test",
      "path": "crates/jcode-app-core/src/tool/remote_exec/worker/share_receipts.rs",
      "symbol": "no_recovery_of_unconfirmed_results_or_expired_leases",
      "lines": [
        148,
        212
      ],
      "role": "回执保留期与旧租约过期各自拒绝查询",
      "commitSha": "507a4f5e5501aa92308b14d3fe8bdf1dbfb879fa"
    }
  ],
  sections: [
    {
      heading: "同批的先前成功、未知结果和未运行，不能合成一种失败",
      body: [
        "工具 `prior` 已成功，接下来 `remote` 派发后 Worker 消失，`sibling` 还没派。托管正常路径把 `remote` 原 ID 的结果记成 `outcome unknown`，后面的 `sibling` 明确写成 `not run`。模型下一步可以先查写入后的现场。测试保留 `prior:ok`，检查兄弟未运行，托管模型最终才追加 `done`。",
        "带 native callback 的工具，若 live 接收方仍在，可将未知回报发给它继续判断。若接收方自己已关闭，原推理无处收回执，jcode 把悬而未决的调用和回报落到历史，结束这次推理。测试要求 `UnknownToolOutcome` 不进入网络重试分类。"
      ],
      evidence: [
        "round",
        "native",
        "receipts-test",
        "matrix"
      ]
    },
    {
      heading: "先查原回执，再决定是否真的未知",
      body: [
        "owner Bash 的独立固定版本还有一条窄恢复路径。断线后仅向仍属于同会话、同回执范围的新连接发 `ReceiptLookup {id, session_id}`。请求不带命令也没有执行兜底，返回值还得能证明原 Bash 已完成。原连接只写了 JSON 前缀，即使文字可以解析，缺了结束分隔符也不能确认原收据。",
        "夹具让命令只给 marker 写一个 `x`。同会话查回真收据时请求成功，miss、代次错误或未确认的结果返回冲突且保留未知。所有分支都断言 marker 只有 `x`。worker 缓存单测另让保留窗口耗尽、或直接让上一个连接租约过期，两者都查不到回执。连接恢复也不改变这两个时限。"
      ],
      evidence: [
        "owner",
        "owner-test",
        "owner-cache",
        "owner-expiry-test"
      ]
    }
  ],
  verification: {
    input: "模拟同批 prior→remote→sibling，令 Worker 或 native 回调丢失。另用 owner 连接恢复原回执，分别命中、缺失或资格不匹配。",
    assertion: "只有仍能交给活跃托管模型时继续，独立标注未知及未运行；owner 查回真收据才能正常结束，全部样本 marker 仅一次。",
    limit: "两套证据来自各自固定提交和模拟连接。未验证实际桌面副作用或生产远端账本。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "发送后丢回执保持未知，禁止把原执行作为链接重试的回退。",
    "已证实的旧回执与需要由模型继续判断的未知结果来自两个独立分支。"
  ],
  engineeringChecklist: [
    "断开工具发出后的接收通道，按原 ID 查看执行计数、持久历史和下一批模型输入。",
    "刻意替换 owner 代次及会话，确认收据查回失败也不会补发 Bash。",
    "在同批安排一个已成功和一个后续工具，分别检查两条结果不会被误判成同一种失败。"
  ]
};

export default teardown;
