import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openviking-gateway-metrics-outcome',
  repo: 'volcengine/OpenViking',
  repoUrl: 'https://github.com/volcengine/OpenViking',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: 'aa218ba80dd24e72fe8738d84d226bf293c3e06f',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: 'OpenViking 网关看到 429，能把它算成一次模型执行吗？',
  subtitle: '观察网关收到什么、转发结果以及 provider 返回的用量',
  domain: '可观测性',
  mechanisms: ['轨迹记录', '用量统计'],
  scenarios: ['排查运行异常', '控制调用成本'],
  difficulty: '进阶',
  readMinutes: 3,
  oneLiner: '两个仪表盘都说处理了一次请求。一个只看到入口拒绝，另一个看的是 provider 用量。若用同一分母解释转发率、缓存率和费用，三项都可能算偏。',
  keyFindings: [
    '入口拒绝、上游响应和网络写出的不确定状态由网关 observation 区分。',
    '预算原因跳过召回与运行召回但结果为空，有各自 outcome。',
    '模型端 usage 缺失单独发事实记录，可以和 token 数为零区分。',
  ],
  sourceFiles: [
    {
      id: 'trace',
      path: 'openviking_gateway/host_metrics.py',
      symbol: 'forwarding_trace',
      lines: [44, 80],
      role: '通过写入、对端断开及响应回调分别记转发事实。',
    },
    {
      id: 'facts',
      path: 'openviking_gateway/host_metrics.py',
      symbol: 'def facts',
      lines: [83, 110],
      role: '将当前 observation 与 HTTP 状态、召回原因组合为有边界的字段。',
    },
    {
      id: 'gateway-test',
      path: 'tests/gateway/test_host_metrics.py',
      symbol: 'test_request_observation_preserves_gateway_outcome',
      lines: [10, 69],
      role: '对照本地 401、上游 429、正常 host 路由和预算跳过。',
    },
    {
      id: 'missing',
      path: 'openviking/observability/provider_usage.py',
      symbol: 'def missing_usage',
      lines: [73, 93],
      role: 'provider 用量缺失发独立事实，携带模型和 payer。',
    },
    {
      id: 'counts',
      path: 'tests/observability/test_execution_reporting.py',
      symbol: 'test_one_record_per_call_and_no_invented_legacy_calls',
      lines: [22, 57],
      role: '五次调用材料同时断言扩展事件和旧计数分母。',
    },
  ],
  sections: [
    {
      heading: '先确认 429 是哪一段返回的',
      body: [
        '入口拿到一个无效密钥，401 时假上游捕获计数不增加，observation 的 forwarded 为 false。换成有效密钥而上游回 429，假上游收到请求，forwarded 为 true，upstream_status 为 429。独立 report 跳过无效密钥的记录，有效请求所报时间与头部事实一致，原提示和凭据标识都未写入。要求发送时间大于零的断言来自另一个 host 路由 200 用例。',
        '写 header 时状态先从 false 进入未知，对端响应才确认为 true。请求体已开始发送后若对端断开，内部 observation 可保留首发时间，但 facts 只在已确认转发时附 main_send_us。看到缺失的时间字段还要查 forwarded，才能区分本地拒绝、未知与有上游响应。',
      ],
      evidence: [
        'trace',
        'facts',
        'gateway-test',
      ],
    },
    {
      heading: '没有召回与没有用量，分别在哪一层发生',
      body: [
        '两条召回记录的计数同样是 0，原因 budget 时输出 skipped，reason 为 empty 时输出 empty。前者告诉你这次没尝试召回，后者才属于已搜但无结果的分母。',
        '在 provider 一侧，测试向 VLM 和 embedding 的响应处理传入五份假响应，其中两份无 usage。五条观测均有独立 execution_id，旧 call_count 总和只有 3。提示缓存命中明示为 0 时保留数字，缺缓存字段时记录 missing。报表可据此单独汇总实际收到的用量样本。网关转发的 429 无法单凭转发字段确定 token 或费用。',
      ],
      evidence: [
        'facts',
        'gateway-test',
        'missing',
        'counts',
      ],
    },
  ],
  verification: {
    input: '假网关 401、上游 429、host 路由 200；两份召回零计数原因；五份 VLM/embedding 处理输入。',
    assertion: '分开检查 forwarded 与 upstream_status、skipped/empty、五个 execution_id 与旧计数 3，缓存数 0 和缺失字段各自保留。',
    result: '仅静态核对固定版本代码和独立测试，未本地执行。',
    limit: '未对接实际供应商计费、网络故障注入或仪表盘采集链。',
  },
  invariants: [
    'forwarded 的观测和 usage 的测量来自不同边界。',
    '缺用量的执行记录没有旧 call_count。',
  ],
  engineeringChecklist: [
    '在入口和假上游两处各记独立计数，确认入口 401 和上游 429 的记录可区分。',
    '用一份完全缺失 usage、一份 cached_tokens=0 的响应检查聚合分母和缺失率。',
  ],
};

export default teardown;
