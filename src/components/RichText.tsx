import React, { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';
import type { CodeBlockData } from '../types';

/**
 * Renders inline Markdown-like code (`code`) and bold (**bold**) spans cleanly
 * so raw backticks never leak into rendered prose.
 */
export const InlineText: React.FC<{ text: string }> = ({ text }) => {
  const renderCode = (segment: string, keyPrefix: string) => {
    const parts = segment.split(/(`[^`]+`)/g);
    return parts.map((part, idx) =>
      part.startsWith('`') && part.endsWith('`') && part.length > 2 ? (
        <code key={`${keyPrefix}-${idx}`}>{part.slice(1, -1)}</code>
      ) : (
        <React.Fragment key={`${keyPrefix}-${idx}`}>{part}</React.Fragment>
      )
    );
  };

  const tokens = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {tokens.map((tok, i) => {
        if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
          return <strong key={i}>{renderCode(tok.slice(2, -2), `b${i}`)}</strong>;
        }
        return <React.Fragment key={i}>{renderCode(tok, `t${i}`)}</React.Fragment>;
      })}
    </>
  );
};

export const CodeBlock: React.FC<{ block: CodeBlockData }> = ({ block }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(block.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors in restricted environments
    }
  };

  const lines = block.code.replace(/\n$/, '').split('\n');

  return (
    <div className="code-card">
      <div className="code-card-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Terminal size={14} color="var(--accent)" />
          <strong style={{ fontSize: 13 }}>{block.title}</strong>
          {block.filename && (
            <span className="code-filename">{block.filename}</span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="code-lang">{block.lang}</span>
          <button className="code-copy-btn" onClick={handleCopy}>
            {copied ? <Check size={13} /> : <Copy size={13} />}
            {copied ? '已复制' : '复制'}
          </button>
        </div>
      </div>
      <div className="code-card-body">
        <pre>
          <code>
            {lines.map((line, idx) => (
              <span key={idx} className="code-line">
                <span className="code-ln">{idx + 1}</span>
                <span className="code-text">{line || ' '}</span>
              </span>
            ))}
          </code>
        </pre>
      </div>
      {block.caption && <div className="code-card-caption">{block.caption}</div>}
    </div>
  );
};
