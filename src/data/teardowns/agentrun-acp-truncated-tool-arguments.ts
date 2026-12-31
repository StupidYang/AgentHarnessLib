import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentrun-acp-truncated-tool-arguments',
  repo: "Parcha-ai/agentrun",
  repoUrl: "https://github.com/Parcha-ai/agentrun",
  language: "TypeScript",
  subsystem: "runtime-protocol",
  commitSha: "6bb7bd3ad6b2ff7a233c690037fbff376867dd0c",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "同一批工具调用里有半截参数，如何保住其他完整调用？",
  subtitle: "Grok ACP 代理按流式块收集参数，用原调用 ID 回填拒绝说明",
  domain: '工具调用',
  mechanisms: ['参数校验', '调用配对'],
  scenarios: ['工具参数或结果异常', '流式输出不完整'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "模型一轮生成两项工具调用。第一项参数完整，第二项少了结尾的 JSON。若收到首个片段就派发，就可能把半截参数交给真实工具；把整条模型回复都拒绝又会丢掉可执行的第一项。AgentRun 的 Grok 代理以工具块为单位作决定。",
  keyFindings: [
    "代理按块序号收集 JSON 片段，直到释放完整块才解析并检查该工具是否受允许。",
    "解析失败时只将该调用替换为预留的不可执行名称，保留调用 ID，后续按同一 ID 回填明确未执行。",
    "连续坏调用的样本以失败结束该轮，下一条用户输入仍可独立处理。"
  ],
  sourceFiles: [
    {
      id: "hold",
      path: "packages/run-adapters-acp/src/host/grok-proxy.ts",
      symbol: "held.set",
      lines: [
        425,
        464
      ],
      role: "按块编号缓冲工具参数并在释放时作决定"
    },
    {
      id: "validate",
      path: "packages/run-adapters-acp/src/host/grok-proxy.ts",
      symbol: "grokCallAllowed",
      lines: [
        362,
        379
      ],
      role: "解析完整参数并选择真实、不可读或拒绝的调用槽位"
    },
    {
      id: "receipt",
      path: "packages/run-adapters-acp/src/host/grok-proxy.ts",
      symbol: "tellUnread",
      lines: [
        182,
        211
      ],
      role: "对同 ID 的工具结果写未执行说明，并核 MCP 工具是否合法"
    },
    {
      id: "end",
      path: "packages/run-adapters-acp/src/host/grok-proxy.ts",
      symbol: "STEP_CALLS_UNREAD",
      lines: [
        740,
        747
      ],
      role: "记录不可读调用导致的终态原因"
    },
    {
      id: "same-batch",
      path: "packages/run-adapters-acp/test/unread-call-binary.test.mjs",
      symbol: "GROK_UNREAD",
      lines: [
        71,
        103
      ],
      role: "同批好坏调用、连续破损和下一轮请求的回归断言"
    },
    {
      id: "different",
      path: "packages/run-adapters-acp/test/unread-call-binary.test.mjs",
      symbol: "bodies.length",
      lines: [
        129,
        165
      ],
      role: "对照合法无字段与空参数串在不同 adapter 的实际结果"
    }
  ],
  sections: [
    {
      heading: "先保住块的界线，再判断能不能调用",
      body: [
        "接到 `tool_use` 的开头时，Grok 代理先保留块并继续收集 `partial_json`，给每个并列块独立的序号。从槽位释放完整请求时才做 JSON 解析，检查工具名字、目标 server、允许的已装工具和字段。解析不出来的一项投影为 `agentrun_unread_call`，这个名字不会路由到真实工具，其调用 ID 留给后续工具结果关联。",
        "随后代理识别与占位调用 ID 相同的 tool result，换成“调用结束过早，未执行”的说明。上游断言同一次回复中完整的工具只运行一次，破损项没运行，下一请求里两条结果各归各的 ID。"
      ],
      evidence: [
        "hold",
        "validate",
        "receipt"
      ]
    },
    {
      heading: "连续破损以失败结束，另一个输入仍可开始",
      body: [
        "连续多个应答都只含破损参数的负例最终写失败，假工具完全没有启动。将同一会话接下来的一条消息改为普通正文，轮次又能完成。日志对不可读输入保留的是字符长度与分片数，避免把可能包含私密内容的片段再发一遍到日志。",
        "空参数本身也有合法语义。Grok 无字段工具的用例接受空对象或省略内部 `arguments`，Muse 二进制夹具对显式 `{}` 与空字符串给出不同结果。每个 adapter 需要按各自协议规定什么算完成，而不能把所有空值一概作残缺处理。"
      ],
      evidence: [
        "end",
        "same-batch",
        "different"
      ]
    }
  ],
  verification: {
    input: "固定二进制夹具向 Grok 返回一项完整调用及一项截断调用，再令后续轮次重复返回破损请求；对照 Grok/Muse 无字段调用。",
    assertion: "完整同行仅调用一次，破损项回执保留并写明未执行，连续破损按失败收尾且下一用户轮仍可完成。",
    limit: "未本地运行二进制夹具，只核 Grok/Muse 的固定实现与对应测试，未推定 Gemini 或其他提供方具有同一协议。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "参数在工具块结束前仅放在对应槽位的缓冲区。",
    "不可读调用不能以原工具名派发，但其说明要能按原调用 ID 找回。"
  ],
  engineeringChecklist: [
    "给同一批塞一项完整参数和一项截断参数，分别记录实际工具次数和按 ID 绑定的工具结果。",
    "重复发送坏模型响应，检查最终失败、日志只含参数长度统计，以及下一轮能否重新正常执行。",
    "将合法 `{}`、协议允许的缺省参数与截断的非空串分别放进夹具。"
  ]
};

export default teardown;
