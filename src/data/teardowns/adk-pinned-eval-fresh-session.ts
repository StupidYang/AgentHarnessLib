import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'adk-pinned-eval-fresh-session',
  repo: 'google/adk-python',
  repoUrl: 'https://github.com/google/adk-python',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '5fb8895f15fab2761c36cb3b9625683ab8bd036a',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'Google ADK 案例钉住同一个会话 ID，多次评测如何不共享运行历史？',
  subtitle: '拆解 `evaluation/agent_evaluator.py`：即使评测集里固定了 `session_id`，每次重复运行（`repetition_index`）仍隔离到全新会话，防止前轮历史污染后轮。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '在基准评测中，同一个 eval case 经常钉死了一个 `session_id` 并配置多次重复评测（`num_runs > 1`）；如果每次重复都直接复用原会话，第二轮模型就会看到第一轮的对话历史导致评测失真。ADK 在 `agent_evaluator.py` 中为每次重复创建独立的新会话，同时保留原始固定输入不变。',
  keyFindings: [
    '`src/google/adk/evaluation/agent_evaluator.py`（`5fb8895f` L836-862）在构造 `inference_request` 时明确注释并实现：按 `repetition_index` 追踪，即便 eval case 钉住了固定的 `session_id`，每次重复评测也必须获得一个全新的干净会话。',
    '`tests/unittests/evaluation/test_agent_evaluator.py`（L187-245）中的 `test_evaluate_eval_set_runs_each_repeat_in_a_fresh_pinned_session` 验证同一钉住 `session_id` 的案例多次重复启动时，每轮都在独立新会话中运行，原固定输入不被污染且后轮看不到前轮历史。',
    '边界在于：该隔离解决的是重复评测间的历史污染，不代表所有会话存储后端都支持任意高并发写同一评测集。',
  ],
  sourceFiles: [
    {
      id: 'adk-eval-fresh-session',
      path: 'src/google/adk/evaluation/agent_evaluator.py',
      symbol: 'perform_inference',
      lines: [836, 862],
      role: '在多次重复评测中按 `repetition_index` 隔离会话，即使 eval case 钉住 `session_id` 也为每轮提供全新会话。',
    },
    {
      id: 'test-adk-eval-fresh-session',
      path: 'tests/unittests/evaluation/test_agent_evaluator.py',
      symbol: 'test_evaluate_eval_set_runs_each_repeat_in_a_fresh_pinned_session',
      lines: [187, 245],
      role: '重复启动同一钉住 `session_id` 的评测案例，验证每轮使用独立新会话且历史不互相污染。',
    },
  ],
  sections: [
    {
      heading: '为什么“钉住 `session_id`”绝不能等同于“多轮复用同一条运行历史”？',
      body: [
        '评测集 JSON 里写死 `session_id` 往往是为了复现某种初始会话输入或满足工具依赖的会话键格式。但在多次重复采样（pass@k / 均值方差统计）时，如果评测框架直接把第 1 轮跑完的会话交给第 2 轮，第 2 轮模型就会直接读到第 1 轮的答案和工具输出，彻底毁掉重复评测的独立性。',
        'ADK 在 `agent_evaluator.py`（L836-862）中把“原始案例里钉住的输入”与“每次重复运行的实际新会话”分开，保证每轮 `repetition_index` 都从零开始（`test_evaluate_eval_set_runs_each_repeat_in_a_fresh_pinned_session` 静态核验；不代表所有持久化后端都支持无锁并发）。',
      ],
      evidence: ['adk-eval-fresh-session', 'test-adk-eval-fresh-session'],
    },
  ],
  verification: {
    input: '固定提交 `5fb8895f` 的 `agent_evaluator.py` 与 `test_agent_evaluator.py`：同一钉住 `session_id` 的案例重复运行多轮，比较实际新会话与原固定输入。',
    assertion: '每次重复评测都在全新会话中执行，前轮对话历史不污染后轮，原始案例输入保持不变。',
    result: '本轮未在本地安装 Google ADK 测试依赖运行 pytest；结论基于固定提交 `5fb8895f` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地 pytest，且不代表所有外部会话后端在并发评测时都无锁竞争。',
    command: '在 adk-python 仓库根目录安装依赖后运行：pytest -q tests/unittests/evaluation/test_agent_evaluator.py -k fresh_pinned_session',
  },
  invariants: [
    '同一 eval case 配置多次重复评测时，即使钉住了 `session_id`，每次重复也必须隔离在全新的会话实例中。',
    '重复评测的会话隔离不得篡改原始 eval case 里的固定输入定义。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: '5fb8895',
      url: 'https://github.com/google/adk-python/commit/5fb8895f15fab2761c36cb3b9625683ab8bd036a',
      change: '【T-240 首次建立】拆解 Google ADK 钉住 `session_id` 的多轮重复评测如何隔离新会话防历史污染（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '在支持 `num_runs > 1` 的评测框架里，把 `repetition_index` 编入会话隔离策略，防止多轮重复共享历史。',
    '在评测单元测试中显式断言第 2 轮启动时的初始历史长度与第 1 轮完全一致。',
  ],
  relatedLessonIds: ['evals-and-verification', 'context-engineering'],
  relatedArticleIds: ['anthropic-demystifying-evals', 'google-adk-context-architecture'],
};

export default teardown;
