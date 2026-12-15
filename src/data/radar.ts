import snapshot from './radarSnapshot.json';

export const TRACK_LABELS: Record<string, string> = {
  harness: '全栈 Harness',
  'memory-context': '记忆与上下文库',
  'self-evolution': '自进化与 Skill',
  'multi-agent': '多 Agent 协作',
  retrieval: '代码检索与 RAG',
  'evals-observability': '评测与可观测性',
};

type Commit = { sha: string; date: string; title: string; url: string };
type RadarRepo = {
  repo: string;
  aliases: string[];
  track: string;
  language: string;
  subsystems: string[];
  status: string;
  daysAgo: number | null;
  latest: Commit | null;
  code: (Commit & { path: string }) | null;
  inspected: number;
  failed: number;
  notable: (Commit & { path: string; testPath: string | null; match: string })[];
};

export const radarSnapshot: {
  generatedAt: string;
  hotMaxDays: number;
  staleAfterDays: number;
  repos: RadarRepo[];
} = snapshot;
