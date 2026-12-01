import React, { useState } from 'react';
import { ArrowRight, Filter } from 'lucide-react';
import { FUNDAMENTAL_LESSONS } from '../data/fundamentals';
import { GRAPH_EDGES, GRAPH_NODES } from '../data/roadmap';
import type { GraphNode, Vendor } from '../types';

interface Props {
  onSelectNode: (node: GraphNode) => void;
}

type CategoryFilter = 'all' | 'core' | Vendor;
type StageFilter = 'all' | 'L1' | 'L2' | 'L3' | 'L4';

function getNodeColors(category: GraphNode['category']) {
  switch (category) {
    case 'openai':
      return { fill: 'var(--openai-soft)', stroke: 'var(--openai)', text: 'var(--openai)' };
    case 'anthropic':
      return { fill: 'var(--anthropic-soft)', stroke: 'var(--anthropic)', text: 'var(--anthropic)' };
    case 'google':
      return { fill: 'var(--google-soft)', stroke: 'var(--google)', text: 'var(--google)' };
    default:
      return { fill: 'var(--accent-soft)', stroke: 'var(--accent)', text: 'var(--accent)' };
  }
}

export const KnowledgeGraph: React.FC<Props> = ({ onSelectNode }) => {
  const [catFilter, setCatFilter] = useState<CategoryFilter>('all');
  const [stageFilter, setStageFilter] = useState<StageFilter>('all');
  const [activeId, setActiveId] = useState<string>('n-harness-core');

  const nodeMap = new Map(GRAPH_NODES.map((n) => [n.id, n]));
  const activeNode = nodeMap.get(activeId) || GRAPH_NODES[0];

  const isHighlighted = (node: GraphNode) => {
    const catOk = catFilter === 'all' || node.category === catFilter;
    const stageOk = stageFilter === 'all' || node.stage === stageFilter;
    return catOk && stageOk;
  };

  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
      <div
        style={{
          padding: '14px 18px',
          borderBottom: '1px solid var(--border)',
          background: 'var(--bg-subtle)',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 10,
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 700, color: 'var(--text-secondary)', marginRight: 4 }}>
            <Filter size={14} /> 视角筛选：
          </span>
          {(
            [
              ['all', '全部节点'],
              ['core', `核心 ${FUNDAMENTAL_LESSONS.length} 课`],
              ['openai', 'OpenAI'],
              ['anthropic', 'Anthropic'],
              ['google', 'Google'],
            ] as [CategoryFilter, string][]
          ).map(([val, label]) => (
            <button
              key={val}
              className={`chip ${catFilter === val ? 'active' : ''}`}
              onClick={() => setCatFilter(val)}
            >
              {label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
          <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-secondary)' }}>阶段：</span>
          {(['all', 'L1', 'L2', 'L3', 'L4'] as StageFilter[]).map((st) => (
            <button
              key={st}
              className={`chip ${stageFilter === st ? 'active' : ''}`}
              onClick={() => setStageFilter(st)}
            >
              {st === 'all' ? '全部' : st}
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding: '14px 16px', overflowX: 'auto', background: 'var(--bg)' }}>
        <svg viewBox="0 0 1120 675" width="1120" height="675" style={{ display: 'block', margin: '0 auto', maxWidth: '100%', height: 'auto' }}>
          {/* Stage band guides in dedicated left margin */}
          <text x="14" y="82" fill="var(--text-muted)" fontSize="11.5" fontWeight="700">L1 认知与循环</text>
          <text x="14" y="219" fill="var(--text-muted)" fontSize="11.5" fontWeight="700">L2 上下文与工具</text>
          <text x="14" y="369" fill="var(--text-muted)" fontSize="11.5" fontWeight="700">L3 生产与可靠性</text>
          <text x="14" y="565" fill="var(--text-muted)" fontSize="11.5" fontWeight="700">L4 平台与自演进</text>

          {/* Edges */}
          {GRAPH_EDGES.map((edge, idx) => {
            const from = nodeMap.get(edge.from);
            const to = nodeMap.get(edge.to);
            if (!from || !to) return null;
            const bothActive = isHighlighted(from) && isHighlighted(to);
            const touchesSelected = edge.from === activeId || edge.to === activeId;
            return (
              <line
                key={idx}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke={touchesSelected ? 'var(--accent)' : 'var(--border-strong)'}
                strokeWidth={touchesSelected ? 2.4 : 1.4}
                opacity={bothActive ? (touchesSelected ? 0.95 : 0.65) : 0.16}
              />
            );
          })}

          {/* Nodes */}
          {GRAPH_NODES.map((node) => {
            const colors = getNodeColors(node.category);
            const lit = isHighlighted(node);
            const selected = node.id === activeId;
            const w = 166;
            const h = 54;
            return (
              <g
                key={node.id}
                transform={`translate(${node.x - w / 2}, ${node.y - h / 2})`}
                onClick={() => setActiveId(node.id)}
                onDoubleClick={() => onSelectNode(node)}
                style={{ cursor: 'pointer', opacity: lit ? 1 : 0.22, transition: 'opacity 0.15s ease' }}
              >
                <rect
                  width={w}
                  height={h}
                  rx="11"
                  fill={colors.fill}
                  stroke={colors.stroke}
                  strokeWidth={selected ? 2.8 : 1.5}
                />
                <text
                  x={w / 2}
                  y="23"
                  textAnchor="middle"
                  fill={colors.text}
                  fontSize="12.5"
                  fontWeight="800"
                >
                  {node.label}
                </text>
                <text
                  x={w / 2}
                  y="41"
                  textAnchor="middle"
                  fill="var(--text-secondary)"
                  fontSize="10.2"
                >
                  {node.sublabel}
                </text>
                <rect
                  x={w - 28}
                  y="-8"
                  width="26"
                  height="16"
                  rx="8"
                  fill="var(--bg-elevated)"
                  stroke={colors.stroke}
                  strokeWidth="1"
                />
                <text
                  x={w - 15}
                  y="3"
                  textAnchor="middle"
                  fill={colors.text}
                  fontSize="9.5"
                  fontWeight="700"
                >
                  {node.stage}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Node Detail Bar */}
      <div
        style={{
          padding: '16px 20px',
          borderTop: '1px solid var(--border)',
          background: 'var(--bg-elevated)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 14,
        }}
      >
        <div style={{ flex: 1, minWidth: 260 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span className={`badge badge-${activeNode.category}`}>
              {activeNode.category === 'core' ? '基础课程' : activeNode.category.toUpperCase()}
            </span>
            <span className="badge badge-neutral">阶段 {activeNode.stage}</span>
            <strong style={{ fontSize: 15 }}>{activeNode.label}</strong>
          </div>
          <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)' }}>
            {activeNode.summary}
          </p>
        </div>
        <button className="btn-primary" onClick={() => onSelectNode(activeNode)}>
          {activeNode.linkType === 'lesson' ? '进入基础课程' : '阅读中文精讲'}
          <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
};
