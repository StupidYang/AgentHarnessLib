import type { SourceTeardown } from '../../types';
import { facetOptions, indexTeardowns } from '../../teardownFilters';

// Auto-discover all teardown modules in this directory so multiple AI workers
// can each add src/data/teardowns/<id>.ts without editing any shared registry file.
const modules = import.meta.glob<{ default?: SourceTeardown }>('./*.ts', { eager: true });

export const ALL_TEARDOWNS: SourceTeardown[] = Object.entries(modules)
  .filter(([path]) => path !== './index.ts' && path !== './meta.ts')
  .map(([, mod]) => mod.default)
  .filter((item): item is SourceTeardown => Boolean(item && item.id))
  .sort((a, b) => b.sortOrder - a.sortOrder || a.id.localeCompare(b.id));

export const TEARDOWN_INDEX = indexTeardowns(ALL_TEARDOWNS);
export const TEARDOWN_OPTIONS = facetOptions(TEARDOWN_INDEX);

// Resolve bookmarks without adding duplicate search results or completion targets.
const mergedIds = new Map<string, string>([
  ['agentscope-remote-command-cancel', 'agentscope-local-tool-process-cancellation'],
  ['deerflow-sse-store-only-first-read', 'deerflow-authoritative-terminal-event'],
  ['hermes-stop-during-413-shrink', 'hermes-durable-stop-recovery-fence'],
  ['jcode-hosted-continuation-after-tool-work', 'jcode-hosted-silent-reasoning-retry'],
  ['jcode-malformed-compaction-count', 'jcode-compaction-trigger-receipts'],
  ['openhands-acp-usage-cost', 'openhands-acp-cost-currency'],
]);

export function getTeardownById(id: string): SourceTeardown | undefined {
  const target = mergedIds.get(id) ?? id;
  return ALL_TEARDOWNS.find((t) => t.id === target);
}
