import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'pydantic-model-stream-generator-close',
  repo: 'pydantic/pydantic-ai',
  repoUrl: 'https://github.com/pydantic/pydantic-ai',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '7e32b4ed389a2d01a3244ad12f603bf353add776',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: 'Pydantic AI 的流提前离开时，谁收迭代器，谁接异常？',
  subtitle: '两个固定版本对照底层资源所有权与上层异常边界',
  domain: '模型路由',
  mechanisms: ['资源回收', '超时控制', '取消传播'],
  scenarios: ['流式输出不完整', '排查运行异常'],
  difficulty: '进阶',
  readMinutes: 3,
  oneLiner: '读取首个事件后 break，和已经读到输出后调用者抛错，都会离开流的上下文。漏掉前者会遗留生成器，吞掉后者则可能报告一次假成功。',
  keyFindings: [
    '退出模型流的上下文时先关闭事件迭代器，再退出连接上下文。',
    '有请求期限时多一层生成器，它在 finally 里关闭包装的迭代器。',
    '流结果交给调用者之后，恢复钩子即便成功返回，块内的异常仍会传给调用者。',
  ],
  sourceFiles: [
    {
      id: 'direct',
      path: 'pydantic_ai_slim/pydantic_ai/models/_request_timeout.py',
      symbol: 'open_request_stream',
      lines: [223, 243],
      role: '底层请求上下文对事件迭代器和连接的收尾顺序。',
    },
    {
      id: 'deadline',
      path: 'pydantic_ai_slim/pydantic_ai/models/_request_timeout.py',
      symbol: 'async def iterate',
      lines: [123, 136],
      role: '逐次等待和释放被包裹的迭代器。',
    },
    {
      id: 'frames',
      path: 'tests/test_streaming.py',
      symbol: 'test_leaving_model_request_stream_early_closes_the_model_stream',
      lines: [8594, 8615],
      role: '验证无 timeout 和有 timeout 时已启动的生成器均无活动 frame。',
    },
    {
      id: 'guard',
      commitSha: '79dd25c4b2daa9c0978327a66c37c55f4692e5aa',
      path: 'pydantic_ai_slim/pydantic_ai/agent/abstract.py',
      symbol: '_ConsumerError',
      lines: [418, 451],
      role: '异常握手：保留块内异常，在内部上下文成功退出后重新抛出。',
    },
    {
      id: 'run-stream',
      commitSha: '79dd25c4b2daa9c0978327a66c37c55f4692e5aa',
      path: 'pydantic_ai_slim/pydantic_ai/agent/abstract.py',
      symbol: 'consumer.raising',
      lines: [1387, 1423],
      role: '在 run_stream 中将恢复边界包入消费者异常守卫。',
    },
    {
      id: 'yield-consumer',
      commitSha: '79dd25c4b2daa9c0978327a66c37c55f4692e5aa',
      path: 'pydantic_ai_slim/pydantic_ai/agent/abstract.py',
      symbol: 'with consumer',
      lines: [1488, 1499],
      role: '把结果交给调用方时记录从 async with 使用块传回来的异常。',
    },
    {
      id: 'hook-test',
      commitSha: '79dd25c4b2daa9c0978327a66c37c55f4692e5aa',
      path: 'tests/test_capabilities.py',
      symbol: 'test_run_error_recovery_does_not_swallow_an_error_raised_after_run_stream_yields',
      lines: [1717, 1761],
      role: '对照模型中途失败和调用者代码错误，都被 hook 看见且向外传播。',
    },
  ],
  sections: [
    {
      heading: '读一段就走，迭代器的 finally 何时跑',
      body: [
        '假模型返回 one two three，调用者收到第一个事件后便离开循环。Python 的 async for 提前 break 不会替生成器执行关闭，资源所有者是包住连接的请求上下文。它在退出时检查事件迭代器是否已经建立，存在才显式关闭，然后才退出 provider 的连接上下文。请求有期限时额外生成一层迭代器，每次拉取事件时才进入超时作用域，最后关闭它包装的底层迭代器。',
        '测试以 None 与 60 秒跑同一首事件退出逻辑，记录实际启动的生成器名字并检查其 frame。两组都有模型迭代器和计时外层，只有 60 秒组出现 RequestDeadline.iterate，退出后两组都没有活动 frame。',
      ],
      evidence: [
        'direct',
        'deadline',
        'frames',
      ],
    },
    {
      heading: '内容已经交给调用者，恢复值还能交给谁',
      body: [
        '另一个固定版本检查代理层的 run_stream。假模型先吐出 hello 然后失败，或者先成功输出 hello，再由调用者在 async with 块里抛 caller bug。代理的钩子能看到两类错误，并返回 recovered。可调用者已经拿到了流结果，内部恢复没有第二次交付它的机会。_ConsumerError 在 yield 边界记录原异常，如果内层恢复让退出变成正常返回，守卫就在退出后重新抛出该异常，并清掉保存的异常引用。',
        '测试分别让 on_run_error 和 wrap_run 恢复，外层依然收到各自的 RuntimeError，钩子记录恰好两条。这个分支只处理结果交付后的错误。对于还没把流交给调用方就失败的流程，仍应单独检查恢复结果的交付。',
      ],
      evidence: [
        'guard',
        'run-stream',
        'yield-consumer',
        'hook-test',
      ],
    },
  ],
  verification: {
    input: 'TestModel 读首个事件后提前退出；FunctionModel 对照流中失败和收到完整结果后 caller bug。',
    assertion: '两种 deadline 设置均无活动生成器 frame；两种恢复 hook 组合均记录两个错误，两个上下文分别向外抛原错误。',
    result: '仅静态核对两个固定版本的实现与参数化用例，未本地执行。',
    limit: '假模型无法证明真实 provider 断开已经到达服务端，也不覆盖清理函数自己抛出第二个异常。',
  },
  invariants: [
    '资源退出与恢复值交付是不同的上下文行为。',
    '结果交出后，内层恢复成功不会把块内失败改成调用成功。',
  ],
  engineeringChecklist: [
    '给三层 fake iterator 各记一条 finally 日志，确认退出 async with 时全已执行，再检查 provider 连接最后释放。',
    '分别在流产出前和拿到结果后抛错，测异常从哪个边界传出，钩子有无重复调用。',
  ],
};

export default teardown;
