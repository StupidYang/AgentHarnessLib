import { ArrowRight, ExternalLink } from 'lucide-react';
import type { DeepDiveArticle } from '../types';

export function ArticleLinks({
  article,
  onOpen,
  showCompanion = false,
}: {
  article: DeepDiveArticle;
  onOpen?: () => void;
  showCompanion?: boolean;
}) {
  return (
    <div className="article-links">
      {onOpen && (
        <button
          type="button"
          className="btn-secondary article-link"
          aria-label={`中文精讲：${article.titleZh}`}
          onClick={(event) => {
            event.stopPropagation();
            onOpen();
          }}
        >
          中文精讲 <ArrowRight size={14} aria-hidden="true" />
        </button>
      )}
      <a
        className="btn-secondary article-link article-source-link"
        href={article.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`阅读原文：${article.titleEn}（新标签页）`}
        onClick={(event) => event.stopPropagation()}
      >
        阅读原文 <ExternalLink size={14} aria-hidden="true" />
      </a>
      {showCompanion && article.extraUrl && (
        <a
          className="btn-secondary article-link"
          href={article.extraUrl.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {article.extraUrl.label} <ExternalLink size={14} aria-hidden="true" />
        </a>
      )}
    </div>
  );
}
