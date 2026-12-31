import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { FACET_LABELS, type Facet, type TeardownFilters } from '../data/teardownTaxonomy';
import { TEARDOWN_OPTIONS } from '../data/teardowns';

const primary = ['domain', 'mechanism', 'scenario'] as const;
const secondary = ['language', 'difficulty', 'progress'] as const;

interface Props {
  filters: TeardownFilters;
  counts: Map<Facet, Map<string, number>>;
  onToggle: (key: Facet, value: string) => void;
  onClear: (key: Facet) => void;
}

export function TeardownFacets({ filters, counts, onToggle, onClear }: Props) {
  const [expanded, setExpanded] = useState<Facet>();
  const toggleGroup = (key: Facet) => setExpanded(current => current === key ? undefined : key);

  const options = (key: Facet, compact: boolean) => {
    const selected = filters[key] ?? [];
    const choices = TEARDOWN_OPTIONS[key];
    const group = counts.get(key)!;
    const visible = compact ? [
      ...selected,
      ...choices.filter(value => group.has(value) && !selected.includes(value))
        .sort((a, b) => group.get(b)! - group.get(a)!),
    ].slice(0, 5) : choices;
    return (
      <div className={compact ? 'filter-chips compact' : 'filter-chips'} role="group" aria-label={FACET_LABELS[key]}>
        <button className={selected.length ? 'chip' : 'chip active'}
          aria-pressed={!selected.length} onClick={() => onClear(key)}>全部</button>
        {visible.map(value => {
          const active = selected.includes(value);
          const count = group.get(value) ?? 0;
          return (
            <button key={value} className={active ? 'chip active' : 'chip'}
              disabled={!count && !active} aria-pressed={active} onClick={() => onToggle(key, value)}>
              {value} <span className="chip-count">{count}</span>
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="teardown-facets">
      {primary.map(key => (
        <div className="facet-row" key={key}>
          <span className="filter-label">{FACET_LABELS[key]}</span>
          {options(key, expanded !== key)}
          <button className="facet-expand" aria-expanded={expanded === key}
            aria-label={(expanded === key ? '收起' : '展开') + FACET_LABELS[key]}
            onClick={() => toggleGroup(key)}>
            {expanded === key ? <>收起 <ChevronUp size={14} /></> : <>更多 <ChevronDown size={14} /></>}
          </button>
        </div>
      ))}
      <div className="facet-extra">
        {secondary.map(key => (
          <button key={key} aria-expanded={expanded === key} onClick={() => toggleGroup(key)}>
            {FACET_LABELS[key]} {!!filters[key]?.length && <strong>{filters[key]?.length}</strong>}
            {expanded === key ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        ))}
      </div>
      {secondary.map(key => expanded === key && <div key={key}>{options(key, false)}</div>)}
    </div>
  );
}
