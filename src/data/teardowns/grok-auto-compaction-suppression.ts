import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'grok-auto-compaction-suppression',
  repo: 'xai-org/grok-build',
  repoUrl: 'https://github.com/xai-org/grok-build',
  language: 'Rust',
  subsystem: 'compaction',
  commitSha: '2bdd1d6a6369de0e8c68132ea4539e9abd9e14a8',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: '自动压缩失败后，哪些新信号允许再试',
  subtitle: 'Grok Build 让失败原因控制预压缩和溢出补救',
  domain: '上下文工程',
  mechanisms: ['摘要压缩', '状态机', '重试与退避'],
  scenarios: ['上下文超长', '模型请求失败'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '同一次会话可能在主动预算门槛与请求超限时两次尝试压缩。Grok Build 用失败原因约束两个触发入口及后续重试。',
  keyFindings: ['两种自动触发共同读取压缩抑制状态。', '信用阻断与预算导致的确定性失败需要不同恢复信号，轮次切换只清理轮内抑制。'],
  sourceFiles: [
    {
      id: 'mark',
      path: 'crates/codegen/xai-grok-shell/src/session/compaction.rs',
      symbol: 'suppress_auto_compaction',
      lines: [657, 710],
      role: '原子写抑制状态和发送故障通知',
    },
    {
      id: 'class',
      path: 'crates/codegen/xai-grok-shell/src/session/compaction.rs',
      symbol: 'classify_suppress_reason',
      lines: [724, 761],
      role: '分类运行时错误',
    },
    {
      id: 'reasons',
      path: 'crates/codegen/xai-grok-shell/src/session/compaction.rs',
      symbol: 'SuppressReason',
      lines: [457, 490],
      role: '选择状态及其生命周期',
    },
    {
      id: 'gate',
      path: 'crates/codegen/xai-grok-shell/src/session/compaction_inline_auto_compact_flow_tests.rs',
      symbol: 'suppression_gates_and_reset_is_reason_scoped',
      lines: [296, 365],
      role: '两入口与三类状态回归',
    },
    {
      id: 'prefire-gate',
      path: 'crates/codegen/xai-grok-shell/src/session/compaction.rs',
      symbol: 'should_prefire_two_pass',
      lines: [179, 192],
      role: '抑制也阻止下一次后台预跑',
    },
    {
      id: 'auth-reset',
      path: 'crates/codegen/xai-grok-shell/src/session/compaction.rs',
      symbol: 'clear_auth_compact_suppression',
      lines: [815, 832],
      role: '只在认证恢复时清除对应状态',
    },
    {
      id: 'model-reset',
      path: 'crates/codegen/xai-grok-shell/src/session/compaction.rs',
      symbol: 'maybe_compact_on_model_switch',
      lines: [2235, 2256],
      role: '切换模型保留账户类抑制',
    },
  ],
  sections: [
    {
      heading: '一次压缩失败会撞到几个入口',
      body: [
        '夹具给 Actor 填 214000 token 的估值，窗口 200000，同时构造服务端窗口超限错误。正常状态下，`check_auto_compact_needed` 与 `should_compact_on_error` 均为真。压缩先因确定性故障设置抑制后，这两个触发都安静下来。',
        '`suppress_auto_compaction` 仅在状态从 `SUPPRESS_NONE` 成功交换时发告警与用户事件。并发抵达的第二个判断继续服从已有状态，避免把同一故障重复报到会话 UI。',
      ],
      evidence: ['gate', 'mark'],
    },
    {
      heading: '等到对症的信号再重开触发',
      body: [
        '测试先把 `Other` 记成轮内抑制，下一轮的 `SUPPRESS_TURN` 清理放行。额度不足换成等待模型成功的状态，轮次清理不起作用。输入超限和 schema 拒绝持续抑制，切换模型可清除这类状态；额度不足和认证过期则保留。认证过期专门等登录或凭据刷新，因为超窗时可能根本没有机会获得成功采样。',
        '后台第一阶段预压缩也检查同一抑制标志。这里核对的是新任务的进入资格，既有后台任务是否停止取决于独立的取消机制。',
        '分类采用错误文案，SDK 或上游文案变化会影响命中。用固定异常和真实返回各做一次对照，能一起检查分类质量、前端提示和恢复边界。',
      ],
      evidence: ['reasons', 'class', 'gate', 'auth-reset', 'model-reset', 'prefire-gate'],
    },
  ],
  verification: {
    input: '在超预算会话里依次标记 `Other`、`CreditBlock`、`Size`，在每次标记后尝试主动与超限自动压缩。',
    assertion: '两个入口在抑制期一致停止，轮内重置无法清除信用和尺寸状态。',
    result: '仅静态核对固定提交的源码与测试断言，未本地执行。核读两条自动触发的门禁断言及轮内、信用、粘性三种复位路径。',
    limit: '测试直接操作轮次、额度和输入尺寸抑制状态。后台预跑、切换模型及认证恢复的门槛按实现核对，未访问真实网关。',
  },
  invariants: ['同一会话的两个自动压缩入口使用同一抑制门槛。'],
  engineeringChecklist: ['模拟预判压缩和超限后补救同时触发，检查日志及用户通知数量。', '给三种抑制状态分别施加轮次切换、模型成功和窗口变化。'],
};

export default teardown;
