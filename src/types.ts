import type { DIFFICULTIES, DOMAINS, MECHANISMS, SCENARIOS, TeardownFilters } from './data/teardownTaxonomy';

export type Vendor = 'openai' | 'anthropic' | 'google';
export type ArticlePublisher = Vendor | 'deepseek' | 'meituan' | 'ant' | 'didi' | 'langchain';

export type TopicTag =
  | 'agent-loop'
  | 'protocol-runtime'
  | 'context-engineering'
  | 'tools-mcp'
  | 'long-running'
  | 'memory'
  | 'evals-observability'
  | 'multi-agent'
  | 'auto-evolution';

export type Difficulty = typeof DIFFICULTIES[number];

export type DiagramId =
  | 'harness-anatomy'
  | 'openai-codex-loop'
  | 'openai-app-server'
  | 'openai-repo-guardrails'
  | 'openai-improvement-loop'
  | 'openai-arc-benchmark'
  | 'openai-agents-api'
  | 'anthropic-workflow-vs-agent'
  | 'anthropic-context-goldilocks'
  | 'anthropic-mcp-code-exec'
  | 'anthropic-long-running-relay'
  | 'anthropic-evals-pyramid'
  | 'anthropic-planner-gen-eval'
  | 'anthropic-memory-dreaming'
  | 'anthropic-deterministic-hooks'
  | 'google-adk-compiled-view'
  | 'google-cloud-memory-scopes'
  | 'google-harness2-loop'
  | 'enterprise-fusion';

export interface CodeBlockData {
  title: string;
  lang: string;
  filename?: string;
  code: string;
  caption?: string;
}

export interface HandsOnLab {
  id: string;
  code: string; // 's01' .. 's08'
  stage: string;
  title: string;
  motto: string;
  difficulty: Difficulty;
  duration: string;
  problem: string;
  mechanism: string;
  diagramId?: DiagramId;
  codeBlocks: CodeBlockData[];
  walkthrough: string[];
  vendorBridges: {
    vendor: Vendor;
    articleId: string;
    howItScales: string;
  }[];
  relatedLessonIds: string[];
}

export interface ArticleSection {
  heading: string;
  body: string[];
  bullets?: string[];
  callout?: {
    type: 'insight' | 'warning' | 'practice';
    title: string;
    content: string;
  };
}

export interface DeepDiveArticle {
  id: string;
  vendor: ArticlePublisher;
  date: string; // YYYY.MM or '入门基准'
  sortOrder: number; // YYYYMM for chronological sorting
  titleEn: string;
  titleZh: string;
  url: string;
  officialZhUrl?: string;
  sourceLanguage?: 'zh-CN';
  sourceArchive?: { path: string; label: string; note?: string; licenseUrl?: string };
  licensedTranslation?: {
    sourceUrl: string;
    credit: string;
    licenseName: string;
    licenseFile: string;
  };
  readingHtmlUrl?: string;
  extraUrl?: { label: string; url: string };
  mustRead?: boolean;
  difficulty: Difficulty;
  readMinutes: number;
  tags: TopicTag[];
  oneLiner: string;
  keyTakeaways: string[];
  diagramId?: DiagramId;
  diagramCaption?: string;
  sections: ArticleSection[];
  engineeringChecklist: string[];
  relatedLessonIds: string[];
}

export interface FundamentalLesson {
  id: string;
  number: string; // '00' .. '11'
  stage: string;
  title: string;
  subtitle: string;
  duration: string;
  difficulty: Difficulty;
  /** What concrete runnable capability you finish building in this step */
  whatYouBuild: string;
  /** Real terminal session preview showing the result */
  terminalPreview: string;
  /** Why this layer is needed (concise, concrete) */
  whyThisLayer: string;
  /** Incremental architecture diagram */
  diagramId: DiagramId;
  diagramCaption: string;
  /** Complete, zero-stub, copy-paste runnable code blocks */
  codeBlocks: CodeBlockData[];
  /** Key design decisions explained line-by-line */
  keyPoints: string[];
  /** Exact commands to run and verify it works locally */
  verifySteps: {
    command: string;
    expected: string;
  }[];
  /** How this minimal code maps to OpenAI / Anthropic / Google production systems */
  vendorBridges: {
    vendor: Vendor;
    articleId: string;
    howItScales: string;
  }[];
  relatedArticleIds: string[];
}

export interface RoadmapStage {
  id: string;
  stageCode: string; // 'L1' .. 'L4'
  title: string;
  subtitle: string;
  goal: string;
  estimatedTime: string;
  milestone: string;
  items: {
    id: string;
    type: 'lesson' | 'article';
    targetId: string;
    label: string;
    why: string;
  }[];
}

export interface GraphNode {
  id: string;
  label: string;
  sublabel: string;
  category: 'core' | Vendor;
  stage: 'L1' | 'L2' | 'L3' | 'L4';
  x: number; // 0..1000 SVG coordinate
  y: number; // 0..640 SVG coordinate
  linkType: 'lesson' | 'article';
  targetId: string;
  summary: string;
}

export interface GraphEdge {
  from: string;
  to: string;
  label?: string;
}

export type TeardownSubsystem =
  | 'compaction'
  | 'memory'
  | 'subagent'
  | 'retrieval'
  | 'runtime-protocol'
  | 'evals-observability'
  | 'sandbox';

export interface SourceTeardown {
  id: string; // Must match filename: src/data/teardowns/<id>.ts
  repo: string; // e.g. 'openai/codex'
  repoUrl: string; // e.g. 'https://github.com/openai/codex'
  language: string; // e.g. 'Rust' | 'TypeScript' | 'Python'
  subsystem: TeardownSubsystem;
  domain: typeof DOMAINS[number];
  mechanisms: (typeof MECHANISMS[number])[];
  scenarios: (typeof SCENARIOS[number])[];
  commitSha: string; // Full Git object ID (SHA-1 or SHA-256)
  analyzedDate: string; // e.g. '2026.12'
  sortOrder: number; // YYYYMM or YYYYMMDD for chronological sorting
  title: string;
  subtitle: string;
  difficulty: Difficulty;
  readMinutes: number;
  oneLiner: string;
  keyFindings: string[];
  /** 仅在有实际选型取舍时使用。故障复盘可直接从用例和证据讲起。 */
  storyGuide?: {
    /** 01 场景：先介绍项目是干嘛的，以及你在什么真实场景里会碰到这件事 */
    scenario: string;
    /** 02 问题：在这个场景里，如果不专门设计，具体会翻什么车 */
    problem: string;
    /** 03 有哪几种方案：业内常见路线对比 */
    options: {
      name: string;
      how: string;
      pros: string;
      cons: string;
      chosen?: boolean;
    }[];
    /** 04 为什么选这个方案：核心取舍（用什么代价换来了什么收益） */
    whyThis: string;
    /** 05 具体怎么解决：落地步骤（3–4 步） */
    solutionSteps: string[];
  };
  sourceFiles: {
    /** Article-local key for inline evidence links. */
    id?: string;
    /** Falls back to the article revision unless this row documents another change. */
    commitSha?: string;
    lines?: [number, number];
    path: string;
    symbol?: string;
    role: string;
  }[];
  /** Optional theme-aware inline SVG (<svg viewBox="0 0 820 ...">) using CSS variables */
  diagramSvg?: string;
  diagramTitle?: string;
  diagramCaption?: string;
  sections: (ArticleSection & { evidence?: string[] })[];
  /** Separate expected behavior from what was run. */
  verification?: {
    input: string;
    assertion: string;
    result: string;
    limit: string;
    command?: string;
  };
  /** Key engineering invariants & edge-case guarantees verified in source */
  invariants: string[];
  codeExcerpts?: CodeBlockData[];
  crossRepoCompare?: {
    repo: string;
    approach: string;
    tradeoff: string;
  }[];
  evolutionLog?: {
    date: string;
    ref: string;
    url?: string;
    change: string;
  }[];
  engineeringChecklist: string[];
  relatedLessonIds?: string[];
  relatedArticleIds?: string[];
}

export type PageRoute =
  | { page: 'home' }
  | {
      page: 'teardowns';
      teardownId?: string;
      subsystem?: TeardownSubsystem | 'all';
      filters?: TeardownFilters;
      query?: string;
      sortBy?: 'latest' | 'refs';
    }
  | { page: 'radar' }
  | { page: 'fundamentals'; lessonId?: string }
  | { page: 'labs'; labId?: string }
  | { page: 'roadmap' }
  | { page: 'compare' }
  | { page: 'library'; articleId?: string; vendor?: ArticlePublisher | 'all'; tag?: TopicTag | 'all' };
