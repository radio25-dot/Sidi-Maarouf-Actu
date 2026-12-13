import { useMemo, useState } from 'react';
import { ArrowUpRight, Clock, MapPin, Search } from 'lucide-react';
import {
  CATEGORY_LABELS,
  type Article,
  type ArticleCategory,
  type Dispatch,
  type TimelineIconName,
} from '../types/news';
import { CategoryIcon } from './CategoryIcon';

interface TimelineSectionProps {
  articles: Article[];
  dispatches: Dispatch[];
  onSelectArticle: (article: Article) => void;
}

interface UnifiedTimelineEntry {
  id: string;
  kind: 'article' | 'dispatch';
  title: string;
  summary: string;
  category: ArticleCategory;
  iconName: TimelineIconName;
  location: string;
  priority: 'normal' | 'urgent';
  createdAtMs: number;
  linkedArticle?: Article;
}

function formatTimelineTime(ms: number): { time: string; day: string } {
  const date = new Date(ms);
  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();

  const time = new Intl.DateTimeFormat('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);

  const day = isToday
    ? 'Aujourd’hui'
    : isYesterday
      ? 'Hier'
      : new Intl.DateTimeFormat('fr-FR', {
          day: 'numeric',
          month: 'short',
        }).format(date);

  return { time, day };
}

export function TimelineSection({
  articles,
  dispatches,
  onSelectArticle,
}: TimelineSectionProps) {
  const [activeCategory, setActiveCategory] = useState<'all' | ArticleCategory>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const articleById = useMemo(() => {
    const map = new Map<string, Article>();
    articles.forEach((a) => map.set(a.id, a));
    return map;
  }, [articles]);

  const timelineEntries = useMemo(() => {
    const entries: UnifiedTimelineEntry[] = [];

    dispatches.forEach((d) => {
      entries.push({
        id: `d-${d.id}`,
        kind: 'dispatch',
        title: d.headline,
        summary: d.summary,
        category: d.category,
        iconName: d.iconName,
        location: d.location,
        priority: d.priority,
        createdAtMs: d.createdAtMs,
        linkedArticle: d.linkedArticleId ? articleById.get(d.linkedArticleId) : undefined,
      });
    });

    articles.forEach((a) => {
      entries.push({
        id: `a-${a.id}`,
        kind: 'article',
        title: a.title,
        summary: a.subtitle || a.content.slice(0, 180) + '...',
        category: a.category,
        iconName: a.iconName,
        location: a.locationTag,
        priority: a.featured ? 'urgent' : 'normal',
        createdAtMs: a.createdAtMs,
        linkedArticle: a,
      });
    });

    entries.sort((x, y) => y.createdAtMs - x.createdAtMs);
    return entries;
  }, [articles, dispatches, articleById]);

  const filteredEntries = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return timelineEntries.filter((item) => {
      const catMatch = activeCategory === 'all' || item.category === activeCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q)
      );
    });
  }, [timelineEntries, activeCategory, searchTerm]);

  const categories: { key: 'all' | ArticleCategory; label: string }[] = [
    { key: 'all', label: 'Tout le fil' },
    { key: 'sidi-marouf', label: 'Sidi Maârouf' },
    { key: 'casablanca', label: 'Casablanca' },
    { key: 'economie-tech', label: 'Économie & Tech' },
    { key: 'mobilite', label: 'Mobilité' },
    { key: 'culture', label: 'Culture' },
    { key: 'environnement', label: 'Environnement' },
  ];

  return (
    <section id="timeline" className="py-14 sm:py-20 border-b border-[#E6E0D6]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        {/* Section Heading & Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#9A3412] mb-2">
              Fil d’actualité chronologique
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917]">
              La Timeline de Sidi Maârouf &amp; Casablanca
            </h2>
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Rechercher une actualité..."
              aria-label="Rechercher dans la timeline"
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#E6E0D6] rounded-md text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#1E3A8A] focus:ring-1 focus:ring-[#1E3A8A]"
            />
          </div>
        </div>

        {/* Interactive Category Segmented Filter Bar */}
        <div
          id="rubriques"
          className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-10 border-b border-[#E6E0D6]"
          role="tablist"
          aria-label="Filtrer par rubrique"
        >
          {categories.map((cat) => {
            const isActive = activeCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(cat.key)}
                className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[40px] ${
                  isActive
                    ? 'bg-[#1C1917] text-[#FBF9F5]'
                    : 'text-[#57534E] hover:text-[#1C1917] hover:bg-[#EFEAE1]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Vertical Timeline Spine */}
        {filteredEntries.length === 0 ? (
          <div className="bg-white border border-[#E6E0D6] rounded-lg p-10 text-center">
            <p className="font-serif text-lg text-[#1C1917] mb-1">
              Aucune dépêche ne correspond à votre recherche
            </p>
            <p className="text-sm text-[#57534E]">
              Essayez une autre rubrique ou réinitialisez le filtre.
            </p>
          </div>
        ) : (
          <div className="relative pl-6 sm:pl-10">
            {/* Continuous vertical timeline axis */}
            <div
              className="absolute left-[18px] sm:left-[34px] top-3 bottom-3 w-px bg-[#DFD7CA]"
              aria-hidden="true"
            />

            <ol className="space-y-8">
              {filteredEntries.map((entry) => {
                const { time, day } = formatTimelineTime(entry.createdAtMs);
                const isUrgent = entry.priority === 'urgent';

                return (
                  <li key={entry.id} className="relative pl-8 sm:pl-12">
                    {/* Expressive Architectural Icon Node on Spine */}
                    <div
                      className={`absolute -left-[6px] sm:-left-[6px] top-1 w-10 h-10 rounded-full border flex items-center justify-center transition-colors ${
                        isUrgent
                          ? 'bg-[#9A3412] border-[#9A3412] text-[#FBF9F5]'
                          : 'bg-white border-[#D6CEBE] text-[#1C1917]'
                      }`}
                    >
                      <CategoryIcon name={entry.iconName} className="w-4 h-4" />
                    </div>

                    {/* Timeline Card Content */}
                    <div className="bg-white border border-[#E6E0D6] rounded-lg p-5 sm:p-6 hover:border-[#C9BFA9] transition-colors duration-150">
                      <div className="flex flex-wrap items-center justify-between gap-3 mb-2.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                          <span className="inline-flex items-center gap-1.5 font-mono tabular-nums font-medium text-[#1C1917]">
                            <Clock className="w-3.5 h-3.5 text-[#78716C]" aria-hidden="true" />
                            <span>{time}</span>
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{day}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-[#1E3A8A]">
                            {CATEGORY_LABELS[entry.category]}
                          </span>
                          {isUrgent && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-[#9A3412]">
                                {entry.kind === 'dispatch' ? 'Flash Info' : 'À la Une'}
                              </span>
                            </>
                          )}
                        </div>

                        <span className="inline-flex items-center gap-1 text-xs text-[#57534E]">
                          <MapPin className="w-3.5 h-3.5 text-[#78716C]" aria-hidden="true" />
                          <span>{entry.location}</span>
                        </span>
                      </div>

                      <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#1C1917] leading-snug mb-2">
                        {entry.linkedArticle ? (
                          <button
                            type="button"
                            onClick={() => onSelectArticle(entry.linkedArticle!)}
                            className="text-left hover:text-[#1E3A8A] transition-colors focus-visible:outline-none focus-visible:underline"
                          >
                            {entry.title}
                          </button>
                        ) : (
                          entry.title
                        )}
                      </h3>

                      <p className="text-sm text-[#44403C] leading-relaxed max-w-3xl">
                        {entry.summary}
                      </p>

                      {entry.linkedArticle && (
                        <div className="mt-4 pt-3 border-t border-[#F0ECE4] flex items-center justify-between">
                          <span className="text-xs text-[#57534E]">
                            {entry.kind === 'article' ? 'Article complet' : 'Dossier associé'} ·{' '}
                            <span className="tabular-nums">
                              {entry.linkedArticle.readingTimeMinutes} min
                            </span>
                          </span>
                          <button
                            type="button"
                            onClick={() => onSelectArticle(entry.linkedArticle!)}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A8A] hover:text-[#172D6B] py-1 transition-colors"
                          >
                            <span>Lire l’article</span>
                            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}
