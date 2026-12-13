import { useState } from 'react';
import { Menu, PenLine, X } from 'lucide-react';

interface HeaderProps {
  isOwnerSignedIn: boolean;
  onOpenEditorOrAuth: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export function Header({
  isOwnerSignedIn,
  onOpenEditorOrAuth,
  onNavigateSection,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'une', label: 'À la Une' },
    { id: 'timeline', label: 'Timeline' },
    { id: 'rubriques', label: 'Rubriques' },
    { id: 'casablanca', label: 'Casablanca' },
  ];

  const handleNav = (id: string) => {
    setMobileMenuOpen(false);
    onNavigateSection(id);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-sm border-b border-[#E6E0D6]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#une"
          onClick={(e) => {
            e.preventDefault();
            handleNav('une');
          }}
          className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] rounded"
        >
          Sidi Marouf Actualité
        </a>

        {/* Zone 2: 4 single-line editorial navigation links */}
        <nav
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57534E]"
          aria-label="Navigation principale"
        >
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleNav(item.id);
              }}
              className="hover:text-[#1C1917] transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#1C1917] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] rounded"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          {isOwnerSignedIn ? (
            <button
              type="button"
              onClick={onOpenEditorOrAuth}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#FBF9F5] bg-[#1C1917] hover:bg-[#292524] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
            >
              <PenLine className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Studio Rédaction</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleNav('timeline')}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#FBF9F5] bg-[#1C1917] hover:bg-[#292524] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
            >
              <span>Fil en direct</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md text-[#1C1917] hover:bg-[#EFEAE1] transition-colors"
            aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E6E0D6] bg-[#FBF9F5] px-4 py-4 space-y-2">
          <nav className="flex flex-col space-y-1" aria-label="Navigation mobile">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(item.id);
                }}
                className="px-3 py-2.5 text-sm font-medium text-[#1C1917] hover:bg-[#EFEAE1] rounded-md transition-colors min-h-[44px] flex items-center"
              >
                {item.label}
              </a>
            ))}
          </nav>
          {isOwnerSignedIn && (
            <div className="pt-2 border-t border-[#E6E0D6]">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenEditorOrAuth();
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#FBF9F5] bg-[#1C1917] hover:bg-[#292524] rounded-md transition-colors min-h-[44px]"
              >
                <PenLine className="w-4 h-4" aria-hidden="true" />
                <span>Studio Rédaction</span>
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
