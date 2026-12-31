import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'pydantic-filesystem-model-relative-path',
  repo: "pydantic/pydantic-ai",
  repoUrl: "https://github.com/pydantic/pydantic-ai",
  language: "Python",
  subsystem: "sandbox",
  commitSha: "e5c3389986f7e751c145a6c2f9402cd066e30b4f",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "Pydantic AI 怎样给文件工具返回可直接重试的路径",
  subtitle: "模型相对工作目录，事件可相对 workspace 根",
  domain: '工具调用',
  mechanisms: ['参数校验', '结果校验'],
  scenarios: ['工具参数或结果异常'],
  difficulty: "入门",
  readMinutes: 6,
  oneLiner: "当工作目录是 `project`、允许范围包含相邻目录时，缺父目录的写操作应提示 `../new`，让下一次调用确定同一个目标。",
  keyFindings: [
    "`_model_safe_filename` 允许传入不同起点，模型文字相对 `cwd`，事件路径可相对 root。",
    "写文件确定真实目标后先查父目录。"
  ],
  sourceFiles: [
    {
      id: "e-1-1",
      path: "src/pydantic_ai_harness/pydantic_ai_harness/file_system/_toolset.py",
      symbol: "_model_safe_filename",
      lines: [
        596,
        651
      ],
      role: "把工作区内绝对路径改为模型工作目录相对路径，并隐藏根之外的路径"
    },
    {
      id: "e-2-1",
      path: "src/pydantic_ai_harness/pydantic_ai_harness/file_system/_toolset.py",
      symbol: "_write_file",
      lines: [
        1332,
        1358
      ],
      role: "写入前检查父目录，缺失时给出从模型工作目录可到达的相对路径"
    },
    {
      id: "e-2-2",
      path: "tests/harness/file_system/test_filesystem.py",
      symbol: "test_write_missing_parent_outside_the_working_directory_names_a_path_that_reaches_it",
      lines: [
        1349,
        1363
      ],
      role: "按错误中的 ../new 创建目录后重试，核对写入原目标文件"
    }
  ],
  sections: [
    {
      heading: "同一个已定位文件拥有两种相对称呼",
      body: [
        "`_model_safe_filename` 允许传入不同起点，模型文字相对 `cwd`，事件路径可相对 root。根外的绝对路径用占位处理，普通可恢复 OS 错误可以沿此方式生成 `ModelRetry`。不可更正的 workspace 拒绝另走 `ToolFailed`。"
      ],
      evidence: [
        "e-1-1"
      ]
    },
    {
      heading: "把提示中的路径拿去实际操作",
      body: [
        "写文件确定真实目标后先查父目录。缺失时用 `scope.bounds.cwd` 起算位置。回归配置两种 root 表示，先尝试写 `../new/file.txt`。错误提示给出 `../new`，模型照用该路径建目录，再重试原目标，结果落在 workspace 根下的 sibling。如果提示显示相对 workspace 根的 `new`，在同一 cwd 下照抄会创建到工作目录之内，原目标仍旧没有父目录。测试证明的是提示与重试落点一致，对越界输入的规则仍由工作区解析器判定。"
      ],
      evidence: [
        "e-2-1",
        "e-2-2"
      ]
    }
  ],
  verification: {
    input: "工作目录在允许根内，目标在同根的相邻目录且没有父目录。",
    assertion: "重试提示给可复用的 cwd 相对路径，创建和写入最后落在同一目标。",
    result: "仅静态核对固定提交的实现和上游测试断言，未本地执行上游测试。",
    limit: "仅核对本地 workspace 路径反馈。未扩展底层访问策略。"
  },
  invariants: [
    "`_model_safe_filename` 允许传入不同起点，模型文字相对 `cwd`，事件路径可相对 root。",
    "写文件确定真实目标后先查父目录。"
  ],
  engineeringChecklist: [
    "将 cwd 放在根下一层，把工具报出的父目录直接作为下一次调用参数。",
    "核对创建目录与重试写的落盘目标一致，同时检查模型报告和事件路径的不同起点。"
  ]
};

export default article;
