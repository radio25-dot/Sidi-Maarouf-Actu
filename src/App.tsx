/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  auth,
  checkIsVerifiedOwner,
  subscribeDispatches,
  subscribeOwnerArticles,
  subscribePublishedArticles,
} from './lib/firebase';
import {
  INAUGURAL_ARTICLES,
  INAUGURAL_DISPATCHES,
  type Article,
  type Dispatch,
} from './types/news';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { TimelineSection } from './components/TimelineSection';
import { CasablancaArchiveSection } from './components/CasablancaArchiveSection';
import { Footer } from './components/Footer';
import { ArticleReaderModal } from './components/ArticleReaderModal';
import { OwnerAuthModal } from './components/OwnerAuthModal';
import { EditorialStudio } from './components/EditorialStudio';

function isRedactionEntryRoute(): boolean {
  const hash = window.location.hash.toLowerCase();
  const path = window.location.pathname.toLowerCase();
  return hash === '#/redaction' || hash === '#redaction' || path === '/redaction';
}

function NewsAppContent() {
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isOwner, setIsOwner] = useState(false);

  const [publishedArticles, setPublishedArticles] = useState<Article[]>([]);
  const [ownerArticles, setOwnerArticles] = useState<Article[]>([]);
  const [dispatches, setDispatches] = useState<Dispatch[]>([]);
  const [articlesLoaded, setArticlesLoaded] = useState(false);
  const [dispatchesLoaded, setDispatchesLoaded] = useState(false);
  const [feedError, setFeedError] = useState<string | null>(null);

  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);

  // Track Firebase Auth readiness & verify owner securely via SHA-256 hash
  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      const verified = await checkIsVerifiedOwner(user);
      if (!active) return;
      setCurrentUser(user);
      setIsOwner(verified);
      setAuthReady(true);
      if (verified && isRedactionEntryRoute()) {
        window.history.replaceState(null, '', window.location.pathname || '/');
        setAuthModalOpen(false);
        setStudioOpen(true);
      }
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // Private owner entry: #/redaction route or Ctrl/Cmd+Shift+E shortcut
  useEffect(() => {
    const handleLocationRoute = () => {
      if (!isRedactionEntryRoute()) return;
      if (isOwner) {
        window.history.replaceState(null, '', window.location.pathname || '/');
        setAuthModalOpen(false);
        setStudioOpen(true);
      } else {
        setAuthModalOpen(true);
      }
    };

    handleLocationRoute();
    window.addEventListener('hashchange', handleLocationRoute);

    const handleShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        if (isOwner) {
          setStudioOpen(true);
        } else {
          setAuthModalOpen(true);
        }
      }
    };
    window.addEventListener('keydown', handleShortcut);

    return () => {
      window.removeEventListener('hashchange', handleLocationRoute);
      window.removeEventListener('keydown', handleShortcut);
    };
  }, [isOwner]);

  // Subscribe to public published articles & public timeline dispatches
  useEffect(() => {
    if (!authReady) return;
    const unsubArticles = subscribePublishedArticles(
      (items) => {
        setPublishedArticles(items);
        setArticlesLoaded(true);
        setFeedError(null);
      },
      (err) => {
        setArticlesLoaded(true);
        setFeedError(err.message);
      }
    );

    const unsubDispatches = subscribeDispatches(
      (items) => {
        setDispatches(items);
        setDispatchesLoaded(true);
      },
      (err) => {
        setDispatchesLoaded(true);
        setFeedError(err.message);
      }
    );

    return () => {
      unsubArticles();
      unsubDispatches();
    };
  }, [authReady]);

  // Owner-only subscription (includes drafts) gated strictly on verified owner
  useEffect(() => {
    if (!authReady || !isOwner) {
      setOwnerArticles([]);
      return;
    }
    const unsubOwner = subscribeOwnerArticles(
      (items) => {
        setOwnerArticles(items);
      },
      (err) => {
        setFeedError(err.message);
      }
    );
    return unsubOwner;
  }, [authReady, isOwner]);

  // Display live Firestore articles when available, or curated inaugural edition initially
  const displayedArticles = useMemo(() => {
    if (publishedArticles.length > 0) return publishedArticles;
    return INAUGURAL_ARTICLES;
  }, [publishedArticles]);

  const displayedDispatches = useMemo(() => {
    if (dispatches.length > 0) return dispatches;
    return INAUGURAL_DISPATCHES;
  }, [dispatches]);

  // Deep-link support for shared article URLs (#article-<slug>)
  useEffect(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#article-')) {
      const targetSlug = hash.replace('#article-', '');
      const found = displayedArticles.find((a) => a.slug === targetSlug);
      if (found) {
        setSelectedArticle(found);
      }
    }
  }, [displayedArticles]);

  const { leadArticle, secondaryArticles } = useMemo(() => {
    const lead =
      displayedArticles.find((a) => a.featured) || displayedArticles[0];
    const secondary = displayedArticles.filter((a) => a.id !== lead.id);
    return { leadArticle: lead, secondaryArticles: secondary };
  }, [displayedArticles]);

  const handleOpenEditorOnlyIfOwner = () => {
    if (isOwner) {
      setStudioOpen(true);
    }
  };

  const handleCloseAuthModal = () => {
    setAuthModalOpen(false);
    if (isRedactionEntryRoute()) {
      window.history.replaceState(null, '', window.location.pathname || '/');
    }
  };

  const handleNavigateSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const isLoadingInitial = !articlesLoaded && !dispatchesLoaded;

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1C1917]">
      <Header
        isOwnerSignedIn={isOwner}
        onOpenEditorOrAuth={handleOpenEditorOnlyIfOwner}
        onNavigateSection={handleNavigateSection}
      />

      <main className="flex-1">
        {feedError && (
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-4">
            <div className="p-3 bg-[#9A3412]/10 border border-[#9A3412]/25 rounded-md text-xs text-[#9A3412]">
              Synchronisation en mode édition locale : certains éléments distants n’ont pas pu être actualisés.
            </div>
          </div>
        )}

        {isLoadingInitial ? (
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14 space-y-8 animate-pulse">
            <div className="h-4 w-56 bg-[#EAE3D7] rounded" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 aspect-[16/9] bg-[#EAE3D7] rounded-lg" />
              <div className="lg:col-span-5 space-y-4">
                <div className="h-8 bg-[#EAE3D7] rounded w-5/6" />
                <div className="h-8 bg-[#EAE3D7] rounded w-3/4" />
                <div className="h-20 bg-[#EAE3D7] rounded w-full" />
              </div>
            </div>
          </div>
        ) : (
          <>
            {leadArticle && (
              <HeroSection
                leadArticle={leadArticle}
                secondaryArticles={secondaryArticles}
                onSelectArticle={setSelectedArticle}
              />
            )}

            <TimelineSection
              articles={displayedArticles}
              dispatches={displayedDispatches}
              onSelectArticle={setSelectedArticle}
            />

            <CasablancaArchiveSection
              articles={displayedArticles}
              onSelectArticle={setSelectedArticle}
            />
          </>
        )}
      </main>

      <Footer onNavigateSection={handleNavigateSection} />

      <ArticleReaderModal
        article={selectedArticle}
        onClose={() => setSelectedArticle(null)}
      />

      <OwnerAuthModal
        isOpen={authModalOpen}
        currentUser={currentUser}
        isOwner={isOwner}
        onClose={handleCloseAuthModal}
      />

      <EditorialStudio
        isOpen={studioOpen && isOwner}
        ownerEmail={currentUser?.email ?? ''}
        ownerArticles={ownerArticles}
        dispatches={dispatches}
        onClose={() => setStudioOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <NewsAppContent />
    </ErrorBoundary>
  );
}
