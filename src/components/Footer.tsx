interface FooterProps {
  onOpenEditorOrAuth: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export function Footer({ onOpenEditorOrAuth, onNavigateSection }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#FBF9F5] py-12 text-sm text-[#57534E]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[#E6E0D6]">
          <div className="md:col-span-5">
            <p className="font-serif text-xl font-semibold text-[#1C1917] mb-2">
              Sidi Marouf Actualité
            </p>
            <p className="text-xs leading-relaxed text-[#57534E] max-w-sm">
              Publication numérique indépendante dédiée à l’actualité urbaine, économique, culturelle et citoyenne de Sidi Maârouf et du Grand Casablanca.
            </p>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs font-semibold text-[#1C1917] mb-3">
              Navigation éditoriale
            </p>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('une')}
                  className="hover:text-[#1C1917] transition-colors"
                >
                  À la Une
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('timeline')}
                  className="hover:text-[#1C1917] transition-colors"
                >
                  Timeline News
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('casablanca')}
                  className="hover:text-[#1C1917] transition-colors"
                >
                  Chroniques de Casablanca
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-semibold text-[#1C1917] mb-3">
              Rédaction
            </p>
            <p className="text-xs text-[#57534E] mb-3">
              Casablanca · Sidi Maârouf, Maroc
            </p>
            <button
              type="button"
              onClick={onOpenEditorOrAuth}
              className="text-xs font-semibold text-[#1E3A8A] hover:underline"
            >
              Accès propriétaire &amp; rédaction
            </button>
          </div>
        </div>

        <div className="pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#78716C]">
          <span>© {year} Sidi Marouf Actualité. Tous droits réservés.</span>
          <span>Casablanca · Édition numérique synchronisée</span>
        </div>
      </div>
    </footer>
  );
}
