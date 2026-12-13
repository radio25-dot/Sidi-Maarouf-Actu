import { useEffect, useState } from 'react';
import { Check, Share2, X } from 'lucide-react';
import { CATEGORY_LABELS, type Article } from '../types/news';
import { CategoryIcon } from './CategoryIcon';
import { EditorialImage } from './EditorialImage';

interface ArticleReaderModalProps {
  article: Article | null;
  onClose: () => void;
}

export function ArticleReaderModal({ article, onClose }: ArticleReaderModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!article) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [article, onClose]);

  if (!article) return null;

  const formattedDate = new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(article.createdAtMs));

  const paragraphs = article.content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#article-${article.slug}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C1917]/60 backdrop-blur-xs overflow-y-auto p-0 sm:p-6 flex justify-center items-start"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reader-article-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <article className="bg-[#FBF9F5] w-full max-w-4xl min-h-screen sm:min-h-0 sm:my-6 sm:rounded-xl border border-[#E6E0D6] shadow-xl overflow-hidden">
        {/* Top Reading Utility Bar */}
        <div className="sticky top-0 z-10 bg-[#FBF9F5]/95 backdrop-blur-sm border-b border-[#E6E0D6] px-5 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-[#57534E] min-w-0">
            <CategoryIcon name={article.iconName} className="w-4 h-4 text-[#9A3412] shrink-0" />
            <span className="font-medium text-[#9A3412] whitespace-nowrap">
              {CATEGORY_LABELS[article.category]}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{article.locationTag}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#44403C] bg-white border border-[#E6E0D6] rounded-md hover:border-[#C9BFA9] transition-colors min-h-[36px]"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#14532D]" aria-hidden="true" />
                  <span>Lien copié</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Partager</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer l’article"
              className="inline-flex items-center justify-center w-9 h-9 rounded-md text-[#1C1917] hover:bg-[#EFEAE1] transition-colors"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Reading Canvas */}
        <div className="px-5 sm:px-10 py-8 sm:py-12">
          <header className="max-w-2xl mx-auto mb-8">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E] mb-4">
              <span>{article.authorName}</span>
              <span aria-hidden="true">·</span>
              <time className="font-mono tabular-nums">{formattedDate}</time>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {article.readingTimeMinutes} min de lecture
              </span>
            </div>

            <h1
              id="reader-article-title"
              className="font-serif text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold leading-[1.16] text-[#1C1917] mb-5"
            >
              {article.title}
            </h1>

            {article.subtitle && (
              <p className="text-base sm:text-lg text-[#44403C] leading-relaxed font-normal">
                {article.subtitle}
              </p>
            )}
          </header>

          {article.coverImage && (
            <figure className="max-w-3xl mx-auto mb-10">
              <div className="aspect-[16/9] overflow-hidden rounded-lg border border-[#E6E0D6] bg-[#F2EDE4]">
                <EditorialImage
                  src={article.coverImage}
                  alt={article.title}
                  title={article.title}
                  iconName={article.iconName}
                />
              </div>
              {article.coverCaption && (
                <figcaption className="mt-2.5 font-serif italic text-xs text-[#57534E]">
                  {article.coverCaption}
                </figcaption>
              )}
            </figure>
          )}

          {/* Optimal Reading Measure (65-75ch) */}
          <div className="max-w-2xl mx-auto space-y-6 text-[16px] sm:text-[17px] leading-[1.8] text-[#292524]">
            {paragraphs.map((para, idx) => (
              <p
                key={idx}
                className={idx === 0 ? 'editorial-dropcap' : undefined}
              >
                {para}
              </p>
            ))}
          </div>

          <footer className="max-w-2xl mx-auto mt-12 pt-6 border-t border-[#E6E0D6] flex flex-wrap items-center justify-between gap-4 text-xs text-[#57534E]">
            <span>Sidi Marouf Actualité · Casablanca</span>
            <button
              type="button"
              onClick={onClose}
              className="font-medium text-[#1E3A8A] hover:underline"
            >
              Retour au journal
            </button>
          </footer>
        </div>
      </article>
    </div>
  );
}
