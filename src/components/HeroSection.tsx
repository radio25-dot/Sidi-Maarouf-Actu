import { ArrowRight } from 'lucide-react';
import { CATEGORY_LABELS, type Article } from '../types/news';
import { EditorialImage } from './EditorialImage';

interface HeroSectionProps {
  leadArticle: Article;
  secondaryArticles: Article[];
  onSelectArticle: (article: Article) => void;
}

function formatFrenchDate(ms: number): string {
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(ms));
}

export function HeroSection({
  leadArticle,
  secondaryArticles,
  onSelectArticle,
}: HeroSectionProps) {
  const todayFormatted = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  return (
    <section id="une" className="pt-6 pb-12 sm:pt-10 sm:pb-16 border-b border-[#E6E0D6]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        {/* Editorial Dateline Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-8 border-b border-[#E6E0D6] text-xs text-[#57534E]">
          <span className="font-medium tracking-wide text-[#44403C]">
            Casablanca · Sidi Maârouf — Édition locale &amp; métropolitaine
          </span>
          <time className="font-mono tabular-nums capitalize text-[#57534E]">
            {todayFormatted}
          </time>
        </div>

        {/* Tier 1: Lead Story (Balanced 12-col Split) */}
        <article className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col">
            <button
              type="button"
              onClick={() => onSelectArticle(leadArticle)}
              className="group block w-full text-left overflow-hidden rounded-lg border border-[#E6E0D6] bg-[#F2EDE4] aspect-[16/9] lg:h-full lg:min-h-[380px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
            >
              <EditorialImage
                src={leadArticle.coverImage}
                alt={leadArticle.title}
                title={leadArticle.title}
                iconName={leadArticle.iconName}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </button>
            {leadArticle.coverCaption && (
              <p className="mt-2.5 font-serif italic text-xs text-[#57534E]">
                {leadArticle.coverCaption}
              </p>
            )}
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between py-1">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#9A3412] font-medium mb-3">
                <span>À la Une</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#57534E]">
                  {CATEGORY_LABELS[leadArticle.category]}
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-[#57534E]">{leadArticle.locationTag}</span>
              </div>

              <h1 className="font-serif text-[clamp(1.85rem,3.2vw,2.75rem)] font-semibold leading-[1.15] text-[#1C1917] mb-4">
                <button
                  type="button"
                  onClick={() => onSelectArticle(leadArticle)}
                  className="text-left hover:text-[#9A3412] transition-colors duration-150 focus-visible:outline-none focus-visible:underline"
                >
                  {leadArticle.title}
                </button>
              </h1>

              <p className="text-[15px] sm:text-base text-[#44403C] leading-[1.65] mb-6">
                {leadArticle.subtitle}
              </p>
            </div>

            <div className="pt-5 border-t border-[#E6E0D6] flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs text-[#57534E] flex items-center gap-2">
                <span className="font-medium text-[#1C1917]">
                  {leadArticle.authorName}
                </span>
                <span aria-hidden="true">·</span>
                <time className="font-mono tabular-nums">
                  {formatFrenchDate(leadArticle.createdAtMs)}
                </time>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {leadArticle.readingTimeMinutes} min
                </span>
              </div>

              <button
                type="button"
                onClick={() => onSelectArticle(leadArticle)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#FBF9F5] bg-[#1E3A8A] hover:bg-[#172D6B] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[40px]"
              >
                <span>Lire le dossier</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </article>

        {/* Tier 2: Secondary Features */}
        {secondaryArticles.length > 0 && (
          <div className="mt-12 pt-10 border-t border-[#E6E0D6]">
            <div className="flex items-baseline justify-between mb-6">
              <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#1C1917]">
                Sélection de la rédaction
              </h2>
              <span className="text-xs text-[#57534E] font-mono tabular-nums">
                {secondaryArticles.length} dossiers récents
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              {secondaryArticles.slice(0, 3).map((article) => (
                <article
                  key={article.id}
                  className="group flex flex-col border border-[#E6E0D6] bg-white rounded-lg overflow-hidden hover:border-[#C9BFA9] transition-colors duration-150"
                >
                  <button
                    type="button"
                    onClick={() => onSelectArticle(article)}
                    className="block w-full aspect-[4/3] overflow-hidden bg-[#F2EDE4] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
                  >
                    <EditorialImage
                      src={article.coverImage}
                      alt={article.title}
                      title={article.title}
                      iconName={article.iconName}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </button>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#57534E] mb-2">
                        <span className="font-medium text-[#9A3412]">
                          {CATEGORY_LABELS[article.category]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{article.locationTag}</span>
                      </div>

                      <h3 className="font-serif text-lg font-semibold leading-snug text-[#1C1917] mb-2.5">
                        <button
                          type="button"
                          onClick={() => onSelectArticle(article)}
                          className="text-left hover:text-[#1E3A8A] transition-colors focus-visible:outline-none focus-visible:underline"
                        >
                          {article.title}
                        </button>
                      </h3>

                      <p className="text-sm text-[#57534E] leading-relaxed line-clamp-2 mb-4">
                        {article.subtitle}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#F0ECE4] flex items-center justify-between text-xs text-[#57534E]">
                      <time className="font-mono tabular-nums">
                        {formatFrenchDate(article.createdAtMs)}
                      </time>
                      <span className="tabular-nums">
                        {article.readingTimeMinutes} min de lecture
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
