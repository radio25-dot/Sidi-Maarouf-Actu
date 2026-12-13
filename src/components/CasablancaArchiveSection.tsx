import { ArrowRight } from 'lucide-react';
import { CATEGORY_LABELS, type Article } from '../types/news';
import { CategoryIcon } from './CategoryIcon';

interface CasablancaArchiveSectionProps {
  articles: Article[];
  onSelectArticle: (article: Article) => void;
}

function formatShortDate(ms: number): string {
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(ms));
}

export function CasablancaArchiveSection({
  articles,
  onSelectArticle,
}: CasablancaArchiveSectionProps) {
  return (
    <section id="casablanca" className="py-14 sm:py-20 bg-[#F5F2EB]/70 border-b border-[#E6E0D6]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Editorial Column */}
          <div className="lg:col-span-4">
            <p className="text-xs font-medium tracking-wide text-[#9A3412] mb-2">
              Métropole &amp; Quartiers
            </p>
            <h2 className="font-serif text-3xl font-semibold text-[#1C1917] mb-4">
              Chroniques du Grand Casablanca
            </h2>
            <p className="text-sm text-[#44403C] leading-relaxed mb-6">
              De l’axe tertiaire de Sidi Maârouf et Casa Nearshore jusqu’au littoral atlantique et aux artères du centre-ville, retrouvez l’ensemble de nos dossiers de fond classés par édition.
            </p>
            <div className="border-t border-[#DFD7CA] pt-5 space-y-2 text-xs text-[#57534E]">
              <p className="font-medium text-[#1C1917]">Couverture éditoriale</p>
              <p>Sidi Maârouf · Casa Nearshore · Bouskoura · Aïn Diab · Centre-Ville</p>
            </div>
          </div>

          {/* Compact Text-Led Editorial Archive List */}
          <div className="lg:col-span-8">
            <div className="bg-white border border-[#E6E0D6] rounded-lg divide-y divide-[#EFEAE1]">
              {articles.slice(0, 8).map((article, index) => (
                <article
                  key={article.id}
                  className="p-5 sm:px-6 sm:py-5 hover:bg-[#FBF9F5] transition-colors duration-150"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E] mb-1.5">
                        <span className="font-mono tabular-nums text-[#78716C]">
                          {String(index + 1).padStart(2, '0')}.
                        </span>
                        <span className="font-medium text-[#9A3412]">
                          {CATEGORY_LABELS[article.category]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{article.locationTag}</span>
                        <span aria-hidden="true">·</span>
                        <time className="font-mono tabular-nums">
                          {formatShortDate(article.createdAtMs)}
                        </time>
                      </div>

                      <h3 className="font-serif text-lg font-semibold text-[#1C1917] leading-snug mb-1">
                        <button
                          type="button"
                          onClick={() => onSelectArticle(article)}
                          className="text-left hover:text-[#1E3A8A] transition-colors focus-visible:outline-none focus-visible:underline"
                        >
                          {article.title}
                        </button>
                      </h3>

                      <p className="text-sm text-[#57534E] line-clamp-1">
                        {article.subtitle}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectArticle(article)}
                      aria-label={`Lire : ${article.title}`}
                      className="shrink-0 w-10 h-10 rounded-full border border-[#E6E0D6] flex items-center justify-center text-[#44403C] hover:border-[#1C1917] hover:text-[#1C1917] transition-colors"
                    >
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}

              {articles.length === 0 && (
                <div className="p-8 text-center text-sm text-[#57534E] flex flex-col items-center">
                  <CategoryIcon name="landmark" className="w-5 h-5 mb-2 text-[#78716C]" />
                  <span>Aucun dossier archivé pour le moment.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
