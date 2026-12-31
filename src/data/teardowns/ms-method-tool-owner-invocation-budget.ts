import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'ms-method-tool-owner-invocation-budget',
  repo: 'microsoft/agent-framework',
  repoUrl: 'https://github.com/microsoft/agent-framework',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'e8d30d28f59713faa1f3decd33d9272f69c7c22f',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: 'Microsoft Agent Framework 的工具限额跟着实例还是方法绑定？',
  subtitle: '同一工具取两次，在普通实例和不支持弱引用的实例上得到不同结果',
  domain: '工具调用',
  mechanisms: ['用量统计', '身份绑定', '并发控制'],
  scenarios: ['控制调用成本'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '把 `ping` 的上限设为 1，再从同一实例取两次 `ping`。普通实例的第二个绑定会被拒绝。实例若不支持弱引用，两个绑定却可以各成功一次。',
  keyFindings: [
    '支持弱引用时，一个实例在同一个方法上的多个绑定共用调用和异常计数。',
    '两个看起来相等的实例、同一实例的不同方法、通过类取到的描述符，各自维护计数。',
    '并发回归覆盖计数状态的初始化。已建立两个绑定后，测试依次调用它们。',
  ],
  sourceFiles: [
    {
      id: 'binding',
      path: 'python/packages/core/agent_framework/_tools.py',
      symbol: 'def __get__',
      lines: [1436, 1466],
      role: '读取实例方法时复制工具对象，再按实例取得计数状态',
    },
    {
      id: 'registry',
      path: 'python/packages/core/agent_framework/_tools.py',
      symbol: '_counter_state_for_owner',
      lines: [1357, 1392],
      role: '按实例身份查询，锁内复查并初始化，弱引用不支持时退回绑定本地',
    },
    {
      id: 'counter',
      path: 'python/packages/core/agent_framework/_tools.py',
      symbol: 'def invocation_count',
      lines: [1298, 1333],
      role: '读写共享计数，或使用包装对象自己的计数',
    },
    {
      id: 'reserve',
      path: 'python/packages/core/agent_framework/_tools.py',
      symbol: 'def __call__',
      lines: [1500, 1534],
      role: '函数执行前检查两个限额，并记录调用和同步或异步失败',
    },
    {
      id: 'lookup-test',
      path: 'python/packages/core/tests/core/test_tools.py',
      symbol: 'test_method_tool_invocation_limit_is_shared_across_fresh_lookups',
      lines: [925, 948],
      role: '换绑定仍扣同一限额，类描述符计数独立',
    },
    {
      id: 'owner-test',
      path: 'python/packages/core/tests/core/test_tools.py',
      symbol: 'test_method_tool_counters_are_isolated_by_owner_and_method',
      lines: [951, 980],
      role: '相等实例不共享计数，同一实例的不同方法有各自限额',
    },
    {
      id: 'race-test',
      path: 'python/packages/core/tests/core/test_tools.py',
      symbol: 'test_method_tool_state_registration_is_safe_for_concurrent_lookups',
      lines: [983, 1043],
      role: '同步两个首次查询后按顺序调用，第二绑定被拒绝',
    },
    {
      id: 'failure-test',
      path: 'python/packages/core/tests/core/test_tools.py',
      symbol: 'test_method_tool_exception_limit_is_shared_across_fresh_lookups',
      lines: [1073, 1087],
      role: '第一次抛原异常，重新绑定后在执行前拒绝',
    },
    {
      id: 'slots-test',
      path: 'python/packages/core/tests/core/test_tools.py',
      symbol: 'test_method_tool_without_weak_reference_support_keeps_current_binding_behavior',
      lines: [1090, 1105],
      role: '不支持弱引用的实例，两个独立绑定各调用一次均成功',
    },
  ],
  sections: [
    {
      heading: '两次取出工具，可以得到两个对象和同一套计数',
      body: [
        '普通实例的 `service.ping` 每次都经过 `FunctionTool.__get__`。它复制描述符以绑定 `service`，再从这个方法自己的表中查实例对应的计数。比较用 `is`。因此两个不同实例即使实现了相同的 `__eq__` 和 `__hash__`，各自第一次调用仍能成功。同一实例的 `once` 和 `twice` 也分别计数。通过类读 `Service.ping` 时没有绑定实例，读到的是原描述符。',
        '配额检查在函数体之前。配额为 2 的回归先保存两个绑定，调用一次后从另一个读到计数 1，第三次请求被拒绝。把其中一个绑定的计数显式写回 0，重新取出的绑定也看到 0。类描述符原有计数保持 0。',
      ],
      evidence: [
        'binding',
        'registry',
        'counter',
        'reserve',
        'lookup-test',
        'owner-test',
      ],
    },
    {
      heading: '只换成不支持弱引用的实例，第二次调用就能进函数体',
      body: [
        '把场景缩减到 `max_invocations=1`。普通实例的并发取绑定测试用两个线程同时查第一份计数状态，锁内重新查询以确保只登记一份。随后顺序调用这两个绑定，第一个得到 `pong`，第二个抛出上限错误。这个用例覆盖两线程同时建立绑定，实际调用仍按顺序执行。',
        '另一个测试保留同样的限额和返回值，把实例换成 `__slots__ = ()` 的类。`weakref.ref` 在此抛 `TypeError`，查询返回 `None`，每个绑定使用自己的本地计数。两个绑定各自第一次都得到 `pong`。这个对照说明按实例共享限额依赖类能否被弱引用。',
      ],
      evidence: [
        'registry',
        'binding',
        'counter',
        'race-test',
        'slots-test',
      ],
    },
    {
      heading: '上一次抛异常，也会影响下一份绑定的准入',
      body: [
        '`__call__` 先检查总调用上限和异常上限。通过后即计入一次调用。同步抛错或 await 结果时抛错，另加一次异常计数。对于可查到共享状态的实例，这两个值都由同一个方法的所有绑定读取。',
        '测试把异常上限设为 1。第一次 `service.fail()` 进入函数体，得到原始 `ValueError`。重新从实例取方法再调用时，只得到框架的 `ToolException`，报告异常上限已到，异常计数仍是 1。定位时可以据此区分这次函数本身失败与框架在入口拒绝。',
      ],
      evidence: [
        'reserve',
        'counter',
        'failure-test',
      ],
    },
  ],
  verification: {
    input: '从普通实例和无 __weakref__ 的 slotted 实例各获取两个方法绑定，再构造两个相等实例、两个首次查询线程及一次工具异常。',
    assertion: '普通实例 max_invocations=1 的两个绑定只执行一次，slotted 实例的两个绑定各成功一次。相等实例分别扣自己的额度；异常耗尽后，新绑定在运行函数前被拦下。',
    result: 'Python 3.12.3 下取出 e8d30d28 的描述符、注册、计数和调用方法，用简化的初始化、父类浅拷贝和异常类型运行。核实了普通实例共享、不支持弱引用的实例分开、相等实例及不同方法独立、重置，以及同步和异步失败限额。另做 20 轮双线程初次取绑定，随后依次调用，每轮都只执行一次函数体。',
    limit: '未运行完整框架和上游测试。本地实验只让两线程同时开始取绑定，未强制锁内交错。调用按顺序进行，不能证明并发扣减的原子性或跨进程共享。',
    command: "# e8d30d28 · 在上游仓库根目录运行\npython -m pytest python/packages/core/tests/core/test_tools.py -k 'method_tool and (limit or isolated or registration or weak_reference)'",
  },
  invariants: [
    '支持弱引用的实例与方法描述符共同决定计数归属。',
    '不支持弱引用时沿用每份方法绑定自己的计数。',
  ],
  engineeringChecklist: [
    '从同一实例分别取两次绑定并调用，观察第二次是否在函数入口被拒绝。',
    '把同一套调用换成不同但相等的实例，再换成不支持弱引用的实例，比较实际结果。',
    '把争用放在第一次绑定查询处，再单独测试调用并发；分别核注册和执行次数。',
  ],
};

export default teardown;
