import { ArrowRight, ExternalLink, Languages } from 'lucide-react';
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
  const readingLabel = article.licensedTranslation ? '站内全文译文' : '中文导读';
  return (
    <div className="article-links">
      {onOpen && (
        <button
          type="button"
          className="btn-secondary article-link"
          aria-label={`${readingLabel}：${article.titleZh}`}
          onClick={(event) => {
            event.stopPropagation();
            onOpen();
          }}
        >
          {readingLabel} <ArrowRight size={14} aria-hidden="true" />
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
      {article.officialZhUrl ? (
        <a
          className="btn-secondary article-link article-source-link"
          href={article.officialZhUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`官方中文：${article.titleZh}（新标签页）`}
          onClick={(event) => event.stopPropagation()}
        >
          <Languages size={14} aria-hidden="true" /> 官方中文
        </a>
      ) : !article.licensedTranslation && article.sourceLanguage !== 'zh-CN' ? (
        <details onClick={(event) => event.stopPropagation()}>
          <summary className="btn-secondary article-link" style={{ cursor: 'pointer' }}>
            <Languages size={14} aria-hidden="true" /> 用浏览器读中文
          </summary>
          <div style={{ marginTop: 8, maxWidth: 380, fontSize: 13, color: 'var(--text-secondary)' }}>
            <a href={article.readingHtmlUrl ?? article.url} target="_blank" rel="noopener noreferrer">
              打开英文网页 <ExternalLink size={12} aria-hidden="true" />
            </a>
            ，然后用浏览器地址栏的翻译按钮选「中文（简体）」。这是浏览器机翻，不是站内译本。
          </div>
        </details>
      ) : null}
      {article.sourceArchive && (
        <a
          className="btn-secondary article-link article-source-link"
          href={`${import.meta.env.BASE_URL}${article.sourceArchive.path}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(event) => event.stopPropagation()}
        >
          {article.sourceArchive.label} <ExternalLink size={14} aria-hidden="true" />
        </a>
      )}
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
