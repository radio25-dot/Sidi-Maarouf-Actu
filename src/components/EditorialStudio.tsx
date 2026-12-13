import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  GitBranch,
  Globe,
  LogOut,
  Plus,
  Send,
  Sparkles,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import {
  ARTICLE_LIMITS,
  BUILTIN_COVER_IMAGES,
  CATEGORY_LABELS,
  DISPATCH_LIMITS,
  ICON_OPTIONS,
  estimateReadingTime,
  slugifyFrench,
  type Article,
  type ArticleCategory,
  type ArticleStatus,
  type Dispatch,
  type DispatchPriority,
  type TimelineIconName,
} from '../types/news';
import {
  FIREBASE_PROJECT_ID,
  createArticle,
  createDispatch,
  deleteArticle,
  deleteDispatch,
  seedInauguralEditionToFirestore,
  signOutOwner,
  updateArticle,
} from '../lib/firebase';
import { CategoryIcon } from './CategoryIcon';
import { EditorialImage } from './EditorialImage';

interface EditorialStudioProps {
  isOpen: boolean;
  ownerEmail: string;
  ownerArticles: Article[];
  dispatches: Dispatch[];
  onClose: () => void;
}

type StudioTab = 'write' | 'flash' | 'manage' | 'deploy';

export function EditorialStudio({
  isOpen,
  ownerEmail,
  ownerArticles,
  dispatches,
  onClose,
}: EditorialStudioProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>('write');
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);

  // Article form state
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState<ArticleCategory>('sidi-marouf');
  const [locationTag, setLocationTag] = useState('Sidi Maârouf · Casa Nearshore');
  const [authorName, setAuthorName] = useState('Rédaction Sidi Marouf');
  const [iconName, setIconName] = useState<TimelineIconName>('building');
  const [coverImage, setCoverImage] = useState(BUILTIN_COVER_IMAGES[0].url);
  const [coverCaption, setCoverCaption] = useState(BUILTIN_COVER_IMAGES[0].defaultCaption);
  const [featured, setFeatured] = useState(false);
  const [content, setContent] = useState('');
  const [showPreview, setShowPreview] = useState(false);

  // Dispatch form state
  const [flashHeadline, setFlashHeadline] = useState('');
  const [flashSummary, setFlashSummary] = useState('');
  const [flashCategory, setFlashCategory] = useState<ArticleCategory>('sidi-marouf');
  const [flashLocation, setFlashLocation] = useState('Sidi Maârouf');
  const [flashIcon, setFlashIcon] = useState<TimelineIconName>('megaphone');
  const [flashPriority, setFlashPriority] = useState<DispatchPriority>('normal');
  const [flashLinkedArticleId, setFlashLinkedArticleId] = useState('');

  // UI feedback & inline delete confirm
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  if (!isOpen) return null;

  const resetArticleForm = () => {
    setEditingArticleId(null);
    setTitle('');
    setSlug('');
    setSlugTouched(false);
    setSubtitle('');
    setCategory('sidi-marouf');
    setLocationTag('Sidi Maârouf · Casa Nearshore');
    setAuthorName('Rédaction Sidi Marouf');
    setIconName('building');
    setCoverImage(BUILTIN_COVER_IMAGES[0].url);
    setCoverCaption(BUILTIN_COVER_IMAGES[0].defaultCaption);
    setFeatured(false);
    setContent('');
    setShowPreview(false);
  };

  const startEditingArticle = (article: Article) => {
    setEditingArticleId(article.id);
    setTitle(article.title);
    setSlug(article.slug);
    setSlugTouched(true);
    setSubtitle(article.subtitle);
    setCategory(article.category);
    setLocationTag(article.locationTag);
    setAuthorName(article.authorName);
    setIconName(article.iconName);
    setCoverImage(article.coverImage);
    setCoverCaption(article.coverCaption);
    setFeatured(article.featured);
    setContent(article.content);
    setShowPreview(false);
    setActiveTab('write');
    setFeedback(null);
  };

  const handleSaveArticle = async (targetStatus: ArticleStatus) => {
    setFeedback(null);
    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (trimmedTitle.length < ARTICLE_LIMITS.TITLE_MIN) {
      setFeedback({ type: 'err', text: 'Le titre doit contenir au moins 3 caractères.' });
      return;
    }
    if (trimmedContent.length < ARTICLE_LIMITS.CONTENT_MIN) {
      setFeedback({
        type: 'err',
        text: 'Le corps de l’article doit contenir au moins 20 caractères.',
      });
      return;
    }

    setBusy(true);
    try {
      const input = {
        title: trimmedTitle,
        subtitle: subtitle.trim(),
        slug: slugifyFrench(slug || trimmedTitle),
        category,
        content: trimmedContent,
        coverImage: coverImage.trim(),
        coverCaption: coverCaption.trim(),
        authorName: authorName.trim() || 'Rédaction Sidi Marouf',
        status: targetStatus,
        featured,
        readingTimeMinutes: estimateReadingTime(trimmedContent),
        locationTag: locationTag.trim() || 'Sidi Maârouf',
        iconName,
      };

      if (editingArticleId) {
        await updateArticle(editingArticleId, input);
        setFeedback({
          type: 'ok',
          text:
            targetStatus === 'published'
              ? 'Article mis à jour et publié en direct sur toutes vos plateformes.'
              : 'Brouillon mis à jour.',
        });
      } else {
        await createArticle(input);
        resetArticleForm();
        setFeedback({
          type: 'ok',
          text:
            targetStatus === 'published'
              ? 'Nouvel article publié ! Il apparaît automatiquement sur le site et vos autres hébergements.'
              : 'Brouillon enregistré en sécurité dans votre espace propriétaire.',
        });
      }
    } catch (err: unknown) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erreur lors de l’enregistrement.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handlePublishFlash = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (flashHeadline.trim().length < DISPATCH_LIMITS.HEADLINE_MIN) {
      setFeedback({
        type: 'err',
        text: 'Le titre du flash info doit contenir au moins 5 caractères.',
      });
      return;
    }
    if (flashSummary.trim().length < DISPATCH_LIMITS.SUMMARY_MIN) {
      setFeedback({
        type: 'err',
        text: 'Le résumé du flash info doit contenir au moins 5 caractères.',
      });
      return;
    }

    setBusy(true);
    try {
      await createDispatch({
        headline: flashHeadline.trim(),
        summary: flashSummary.trim(),
        category: flashCategory,
        iconName: flashIcon,
        location: flashLocation.trim() || 'Sidi Maârouf',
        priority: flashPriority,
        linkedArticleId: flashLinkedArticleId,
      });
      setFlashHeadline('');
      setFlashSummary('');
      setFlashPriority('normal');
      setFlashLinkedArticleId('');
      setFeedback({
        type: 'ok',
        text: 'Brève publiée instantanément dans la Timeline News.',
      });
    } catch (err: unknown) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erreur lors de la publication du flash.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleToggleArticleStatus = async (article: Article) => {
    setBusy(true);
    setFeedback(null);
    try {
      const nextStatus: ArticleStatus =
        article.status === 'published' ? 'draft' : 'published';
      await updateArticle(article.id, {
        title: article.title,
        subtitle: article.subtitle,
        slug: article.slug,
        category: article.category,
        content: article.content,
        coverImage: article.coverImage,
        coverCaption: article.coverCaption,
        authorName: article.authorName,
        status: nextStatus,
        featured: article.featured,
        readingTimeMinutes: article.readingTimeMinutes,
        locationTag: article.locationTag,
        iconName: article.iconName,
      });
      setFeedback({
        type: 'ok',
        text:
          nextStatus === 'published'
            ? 'Article publié en ligne.'
            : 'Article repassé en brouillon.',
      });
    } catch (err: unknown) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erreur de mise à jour.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteArticleConfirmed = async (id: string) => {
    setBusy(true);
    setFeedback(null);
    try {
      await deleteArticle(id);
      setConfirmDeleteId(null);
      if (editingArticleId === id) resetArticleForm();
      setFeedback({ type: 'ok', text: 'Article supprimé.' });
    } catch (err: unknown) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erreur lors de la suppression.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteDispatchConfirmed = async (id: string) => {
    setBusy(true);
    setFeedback(null);
    try {
      await deleteDispatch(id);
      setConfirmDeleteId(null);
      setFeedback({ type: 'ok', text: 'Brève supprimée de la timeline.' });
    } catch (err: unknown) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erreur lors de la suppression.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSeedInaugural = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      await seedInauguralEditionToFirestore();
      setFeedback({
        type: 'ok',
        text: 'Édition inaugurale importée dans Firestore. Vous pouvez maintenant modifier ou enrichir chaque article.',
      });
    } catch (err: unknown) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erreur lors de l’importation.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleExportJson = () => {
    const bundle = {
      publication: 'Sidi Marouf Actualité',
      exportedAt: new Date().toISOString(),
      articles: ownerArticles.filter((a) => a.status === 'published'),
      dispatches,
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sidi-marouf-actualite-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C1917]/60 backdrop-blur-xs overflow-y-auto p-0 sm:p-4 lg:p-6 flex justify-center items-start"
      role="dialog"
      aria-modal="true"
      aria-labelledby="studio-title"
    >
      <div className="bg-[#FBF9F5] border border-[#E6E0D6] w-full max-w-5xl min-h-screen sm:min-h-0 sm:my-4 sm:rounded-xl shadow-2xl overflow-hidden flex flex-col">
        {/* Studio Header */}
        <div className="bg-white border-b border-[#E6E0D6] px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#9A3412]">
              Propriétaire vérifié · {ownerEmail}
            </p>
            <h2 id="studio-title" className="font-serif text-xl sm:text-2xl font-semibold text-[#1C1917]">
              Studio de Rédaction — Sidi Marouf Actualité
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void signOutOwner()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#44403C] border border-[#E6E0D6] rounded-md hover:bg-[#F5F2EB] transition-colors min-h-[38px]"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Déconnexion</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer le studio de rédaction"
              className="w-9 h-9 rounded-md flex items-center justify-center text-[#1C1917] hover:bg-[#EFEAE1] transition-colors"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Studio Navigation Tabs */}
        <div className="bg-[#F5F2EB] border-b border-[#E6E0D6] px-5 sm:px-8 py-2.5 flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('write')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors ${
              activeTab === 'write'
                ? 'bg-[#1C1917] text-[#FBF9F5]'
                : 'text-[#44403C] hover:bg-[#E6E0D6]/60'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{editingArticleId ? 'Modifier l’article' : 'Rédiger un article'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('flash')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors ${
              activeTab === 'flash'
                ? 'bg-[#1C1917] text-[#FBF9F5]'
                : 'text-[#44403C] hover:bg-[#E6E0D6]/60'
            }`}
          >
            <Zap className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Flash Timeline</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('manage')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors ${
              activeTab === 'manage'
                ? 'bg-[#1C1917] text-[#FBF9F5]'
                : 'text-[#44403C] hover:bg-[#E6E0D6]/60'
            }`}
          >
            <span>Articles &amp; Brèves</span>
            <span className="font-mono tabular-nums opacity-75">
              ({ownerArticles.length + dispatches.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('deploy')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors ${
              activeTab === 'deploy'
                ? 'bg-[#1C1917] text-[#FBF9F5]'
                : 'text-[#44403C] hover:bg-[#E6E0D6]/60'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5" aria-hidden="true" />
            <span>GitHub &amp; Multi-Plateforme</span>
          </button>
        </div>

        {/* Studio Body */}
        <div className="p-5 sm:p-8 flex-1 overflow-y-auto space-y-6">
          {feedback && (
            <div
              role="status"
              className={`p-3.5 rounded-md border text-xs flex items-center gap-2.5 ${
                feedback.type === 'ok'
                  ? 'bg-[#14532D]/10 border-[#14532D]/25 text-[#14532D]'
                  : 'bg-[#9A3412]/10 border-[#9A3412]/25 text-[#9A3412]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{feedback.text}</span>
            </div>
          )}

          {/* TAB 1: WRITE / EDIT ARTICLE */}
          {activeTab === 'write' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
                  {editingArticleId ? 'Édition d’un article existant' : 'Nouvel article éditorial'}
                </h3>
                <div className="flex items-center gap-2">
                  {editingArticleId && (
                    <button
                      type="button"
                      onClick={resetArticleForm}
                      className="px-3 py-1.5 text-xs font-medium text-[#57534E] border border-[#E6E0D6] rounded-md hover:bg-white"
                    >
                      Nouveau brouillon vierge
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowPreview((p) => !p)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1C1917] bg-white border border-[#E6E0D6] rounded-md hover:bg-[#F5F2EB]"
                  >
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{showPreview ? 'Mode Éditeur' : 'Aperçu lecture'}</span>
                  </button>
                </div>
              </div>

              {showPreview ? (
                <div className="bg-white border border-[#E6E0D6] rounded-lg p-6 sm:p-10 max-w-3xl mx-auto space-y-6">
                  <p className="text-xs text-[#9A3412] font-medium">
                    {CATEGORY_LABELS[category]} · {locationTag}
                  </p>
                  <h4 className="font-serif text-3xl font-semibold text-[#1C1917]">
                    {title || 'Titre de votre article'}
                  </h4>
                  <p className="text-base text-[#44403C]">{subtitle}</p>
                  {coverImage && (
                    <div className="aspect-[16/9] rounded-lg overflow-hidden border border-[#E6E0D6]">
                      <EditorialImage src={coverImage} alt={title} iconName={iconName} />
                    </div>
                  )}
                  <div className="space-y-4 text-[16px] leading-[1.8] text-[#292524]">
                    {content
                      .split(/\n\s*\n/)
                      .filter(Boolean)
                      .map((p, idx) => (
                        <p key={idx} className={idx === 0 ? 'editorial-dropcap' : undefined}>
                          {p}
                        </p>
                      ))}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-8 space-y-5">
                    <div>
                      <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                        Titre de l’article *
                      </label>
                      <input
                        type="text"
                        value={title}
                        maxLength={ARTICLE_LIMITS.TITLE_MAX}
                        onChange={(e) => {
                          const val = e.target.value;
                          setTitle(val);
                          if (!slugTouched) setSlug(slugifyFrench(val));
                        }}
                        placeholder="Ex. Sidi Maârouf inaugure une nouvelle liaison piétonne..."
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E6E0D6] rounded-md text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                        Chapeau / Résumé d’accroche
                      </label>
                      <textarea
                        rows={2}
                        value={subtitle}
                        maxLength={ARTICLE_LIMITS.SUBTITLE_MAX}
                        onChange={(e) => setSubtitle(e.target.value)}
                        placeholder="Une phrase claire résumant l’essentiel de l’information..."
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E6E0D6] rounded-md text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-medium text-[#44403C]">
                          Corps de l’article * (séparez les paragraphes par une ligne vide)
                        </label>
                        <span className="text-xs font-mono tabular-nums text-[#78716C]">
                          ~{estimateReadingTime(content)} min de lecture
                        </span>
                      </div>
                      <textarea
                        rows={12}
                        value={content}
                        maxLength={ARTICLE_LIMITS.CONTENT_MAX}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="Rédigez votre article complet ici..."
                        className="w-full px-3.5 py-3 text-sm leading-relaxed bg-white border border-[#E6E0D6] rounded-md text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
                      />
                    </div>
                  </div>

                  {/* Right Sidebar Controls */}
                  <div className="lg:col-span-4 space-y-4">
                    <div className="bg-white border border-[#E6E0D6] rounded-lg p-4 space-y-4">
                      <div>
                        <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                          Rubrique
                        </label>
                        <select
                          value={category}
                          onChange={(e) => setCategory(e.target.value as ArticleCategory)}
                          className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E6E0D6] rounded-md text-[#1C1917]"
                        >
                          {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
                            <option key={k} value={k}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                          Quartier / Lieu
                        </label>
                        <input
                          type="text"
                          value={locationTag}
                          maxLength={ARTICLE_LIMITS.LOCATION_TAG_MAX}
                          onChange={(e) => setLocationTag(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E6E0D6] rounded-md text-[#1C1917]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                          Icône Timeline
                        </label>
                        <div className="grid grid-cols-4 gap-1.5">
                          {ICON_OPTIONS.map((opt) => (
                            <button
                              key={opt.value}
                              type="button"
                              title={opt.label}
                              onClick={() => setIconName(opt.value)}
                              className={`p-2 rounded-md border flex items-center justify-center transition-colors ${
                                iconName === opt.value
                                  ? 'bg-[#1C1917] text-[#FBF9F5] border-[#1C1917]'
                                  : 'bg-[#FBF9F5] text-[#44403C] border-[#E6E0D6] hover:border-[#C9BFA9]'
                              }`}
                            >
                              <CategoryIcon name={opt.value} className="w-4 h-4" />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                          Photographie de couverture
                        </label>
                        <select
                          value={
                            BUILTIN_COVER_IMAGES.some((i) => i.url === coverImage)
                              ? coverImage
                              : 'custom'
                          }
                          onChange={(e) => {
                            const picked = BUILTIN_COVER_IMAGES.find(
                              (i) => i.url === e.target.value
                            );
                            if (picked) {
                              setCoverImage(picked.url);
                              setCoverCaption(picked.defaultCaption);
                            }
                          }}
                          className="w-full px-3 py-2 text-xs bg-[#FBF9F5] border border-[#E6E0D6] rounded-md text-[#1C1917] mb-2"
                        >
                          {BUILTIN_COVER_IMAGES.map((img) => (
                            <option key={img.url} value={img.url}>
                              {img.label}
                            </option>
                          ))}
                          <option value="custom">URL personnalisée (HTTPS)</option>
                        </select>
                        <input
                          type="text"
                          value={coverImage}
                          maxLength={ARTICLE_LIMITS.COVER_IMAGE_MAX}
                          onChange={(e) => setCoverImage(e.target.value)}
                          placeholder="https://... ou /src/assets/..."
                          className="w-full px-3 py-2 text-xs bg-[#FBF9F5] border border-[#E6E0D6] rounded-md text-[#1C1917]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                          Légende photo
                        </label>
                        <input
                          type="text"
                          value={coverCaption}
                          maxLength={ARTICLE_LIMITS.COVER_CAPTION_MAX}
                          onChange={(e) => setCoverCaption(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-[#FBF9F5] border border-[#E6E0D6] rounded-md text-[#1C1917]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-medium text-[#44403C] mb-1">
                            Signature
                          </label>
                          <input
                            type="text"
                            value={authorName}
                            maxLength={ARTICLE_LIMITS.AUTHOR_NAME_MAX}
                            onChange={(e) => setAuthorName(e.target.value)}
                            className="w-full px-2.5 py-1.5 text-xs bg-[#FBF9F5] border border-[#E6E0D6] rounded-md text-[#1C1917]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#44403C] mb-1">
                            Slug URL
                          </label>
                          <input
                            type="text"
                            value={slug}
                            maxLength={ARTICLE_LIMITS.SLUG_MAX}
                            onChange={(e) => {
                              setSlugTouched(true);
                              setSlug(e.target.value);
                            }}
                            className="w-full px-2.5 py-1.5 text-xs font-mono bg-[#FBF9F5] border border-[#E6E0D6] rounded-md text-[#1C1917]"
                          />
                        </div>
                      </div>

                      <label className="flex items-center gap-2 text-xs font-medium text-[#1C1917] pt-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={featured}
                          onChange={(e) => setFeatured(e.target.checked)}
                          className="rounded border-[#D6CEBE] text-[#1E3A8A]"
                        />
                        <span>Mettre À la Une (article principal)</span>
                      </label>
                    </div>

                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleSaveArticle('published')}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#FBF9F5] bg-[#1E3A8A] hover:bg-[#172D6B] disabled:opacity-60 rounded-md transition-colors min-h-[44px]"
                      >
                        <Send className="w-4 h-4" aria-hidden="true" />
                        <span>
                          {busy ? 'Publication...' : 'Publier sur le blog'}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleSaveArticle('draft')}
                        className="w-full px-4 py-2 text-xs font-semibold text-[#1C1917] bg-white border border-[#D6CEBE] hover:bg-[#F5F2EB] disabled:opacity-60 rounded-md transition-colors min-h-[40px]"
                      >
                        Enregistrer comme brouillon
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: FLASH TIMELINE */}
          {activeTab === 'flash' && (
            <form onSubmit={handlePublishFlash} className="max-w-2xl space-y-5">
              <div>
                <h3 className="font-serif text-lg font-semibold text-[#1C1917] mb-1">
                  Publier un Flash Info dans la Timeline
                </h3>
                <p className="text-xs text-[#57534E]">
                  Idéal pour annoncer immédiatement un fait marquant à Sidi Maârouf ou Casablanca dans le fil chronologique.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                  Titre court du flash *
                </label>
                <input
                  type="text"
                  required
                  value={flashHeadline}
                  maxLength={DISPATCH_LIMITS.HEADLINE_MAX}
                  onChange={(e) => setFlashHeadline(e.target.value)}
                  placeholder="Ex. Réouverture de la voie d’accès près de Casa Nearshore..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E6E0D6] rounded-md text-[#1C1917]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                  Détail de la brève *
                </label>
                <textarea
                  rows={3}
                  required
                  value={flashSummary}
                  maxLength={DISPATCH_LIMITS.SUMMARY_MAX}
                  onChange={(e) => setFlashSummary(e.target.value)}
                  placeholder="Précisez les informations utiles pour les lecteurs..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E6E0D6] rounded-md text-[#1C1917]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                    Rubrique
                  </label>
                  <select
                    value={flashCategory}
                    onChange={(e) => setFlashCategory(e.target.value as ArticleCategory)}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#E6E0D6] rounded-md"
                  >
                    {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                    Lieu précis
                  </label>
                  <input
                    type="text"
                    value={flashLocation}
                    maxLength={DISPATCH_LIMITS.LOCATION_MAX}
                    onChange={(e) => setFlashLocation(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#E6E0D6] rounded-md"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                    Priorité
                  </label>
                  <select
                    value={flashPriority}
                    onChange={(e) => setFlashPriority(e.target.value as DispatchPriority)}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#E6E0D6] rounded-md"
                  >
                    <option value="normal">Standard</option>
                    <option value="urgent">Flash Info (Urgent)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                  Icône sur la timeline
                </label>
                <div className="flex flex-wrap gap-2">
                  {ICON_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setFlashIcon(opt.value)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md border transition-colors ${
                        flashIcon === opt.value
                          ? 'bg-[#1C1917] text-[#FBF9F5] border-[#1C1917]'
                          : 'bg-white text-[#44403C] border-[#E6E0D6]'
                      }`}
                    >
                      <CategoryIcon name={opt.value} className="w-3.5 h-3.5" />
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {ownerArticles.length > 0 && (
                <div>
                  <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                    Lier à un article existant (optionnel)
                  </label>
                  <select
                    value={flashLinkedArticleId}
                    onChange={(e) => setFlashLinkedArticleId(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#E6E0D6] rounded-md"
                  >
                    <option value="">Aucun article lié</option>
                    {ownerArticles
                      .filter((a) => a.status === 'published')
                      .map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.title}
                        </option>
                      ))}
                  </select>
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#FBF9F5] bg-[#9A3412] hover:bg-[#7C2D12] disabled:opacity-60 rounded-md transition-colors min-h-[44px]"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>{busy ? 'Publication...' : 'Publier sur la timeline'}</span>
              </button>
            </form>
          )}

          {/* TAB 3: MANAGE ARTICLES & DISPATCHES */}
          {activeTab === 'manage' && (
            <div className="space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
                    Articles enregistrés dans Firestore
                  </h3>
                  <p className="text-xs text-[#57534E]">
                    Tout article publié ici apparaît immédiatement sur vos autres plateformes connectées.
                  </p>
                </div>

                {ownerArticles.length === 0 && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleSeedInaugural()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1C1917] bg-white border border-[#D6CEBE] hover:bg-[#F5F2EB] rounded-md"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#9A3412]" aria-hidden="true" />
                    <span>Importer l’édition inaugurale</span>
                  </button>
                )}
              </div>

              <div className="bg-white border border-[#E6E0D6] rounded-lg divide-y divide-[#EFEAE1]">
                {ownerArticles.length === 0 ? (
                  <div className="p-8 text-center text-sm text-[#57534E]">
                    Aucun article dans Firestore pour le moment. Rédigez votre premier article ou importez l’édition inaugurale.
                  </div>
                ) : (
                  ownerArticles.map((art) => (
                    <div
                      key={art.id}
                      className="p-4 sm:px-6 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-xs text-[#57534E] mb-1">
                          <span
                            className={`font-semibold ${
                              art.status === 'published' ? 'text-[#14532D]' : 'text-[#9A3412]'
                            }`}
                          >
                            {art.status === 'published' ? 'Publié' : 'Brouillon'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{CATEGORY_LABELS[art.category]}</span>
                          {art.featured && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#1E3A8A] font-medium">À la Une</span>
                            </>
                          )}
                        </div>
                        <p className="font-serif font-semibold text-[#1C1917] truncate">
                          {art.title}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditingArticle(art)}
                          className="px-3 py-1.5 text-xs font-medium border border-[#E6E0D6] rounded hover:bg-[#F5F2EB]"
                        >
                          Modifier
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleToggleArticleStatus(art)}
                          className="px-3 py-1.5 text-xs font-medium border border-[#E6E0D6] rounded hover:bg-[#F5F2EB]"
                        >
                          {art.status === 'published' ? 'Dépublier' : 'Publier'}
                        </button>
                        {confirmDeleteId === art.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleDeleteArticleConfirmed(art.id)}
                              className="px-2.5 py-1.5 text-xs font-semibold bg-[#9A3412] text-white rounded"
                            >
                              Confirmer
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1.5 text-xs text-[#57534E]"
                            >
                              Annuler
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(art.id)}
                            aria-label={`Supprimer ${art.title}`}
                            className="p-2 text-[#57534E] hover:text-[#9A3412] rounded"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Dispatches list */}
              {dispatches.length > 0 && (
                <div>
                  <h4 className="font-serif text-base font-semibold text-[#1C1917] mb-3">
                    Brèves Timeline ({dispatches.length})
                  </h4>
                  <div className="bg-white border border-[#E6E0D6] rounded-lg divide-y divide-[#EFEAE1]">
                    {dispatches.map((disp) => (
                      <div
                        key={disp.id}
                        className="p-4 sm:px-6 flex items-center justify-between gap-4"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-[#57534E] mb-0.5">
                            {CATEGORY_LABELS[disp.category]} · {disp.location}
                          </p>
                          <p className="text-sm font-medium text-[#1C1917] truncate">
                            {disp.headline}
                          </p>
                        </div>
                        {confirmDeleteId === disp.id ? (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleDeleteDispatchConfirmed(disp.id)}
                              className="px-2.5 py-1.5 text-xs font-semibold bg-[#9A3412] text-white rounded"
                            >
                              Confirmer
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1.5 text-xs text-[#57534E]"
                            >
                              Annuler
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(disp.id)}
                            aria-label={`Supprimer ${disp.headline}`}
                            className="p-2 text-[#57534E] hover:text-[#9A3412] rounded shrink-0"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: GITHUB & MULTI-PLATFORM SYNC GUIDE */}
          {activeTab === 'deploy' && (
            <div className="max-w-3xl space-y-6">
              <div className="bg-white border border-[#E6E0D6] rounded-lg p-6 space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#14532D]">
                  <Globe className="w-4 h-4" aria-hidden="true" />
                  <span>Synchronisation automatique multi-plateformes active</span>
                </div>
                <p className="text-sm text-[#44403C] leading-relaxed">
                  Votre blog est connecté à la base cloud Firestore (<code className="font-mono text-xs">{FIREBASE_PROJECT_ID}</code>). Lorsque vous publiez un article ou un flash info depuis Google AI Studio, il est enregistré dans le cloud et s’affiche instantanément sur votre site hébergé via GitHub, Vercel, Netlify ou tout autre hébergeur — sans avoir besoin de redéployer le code.
                </p>
              </div>

              <div className="bg-white border border-[#E6E0D6] rounded-lg p-6 space-y-4">
                <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
                  Déployer sur GitHub &amp; autres plateformes
                </h3>
                <ol className="space-y-3 text-sm text-[#44403C] list-decimal pl-5 leading-relaxed">
                  <li>
                    <strong>Poussez le dépôt sur GitHub</strong> : incluez le fichier <code className="font-mono text-xs">firebase-applet-config.json</code> afin que chaque plateforme pointe vers la même base Firestore.
                  </li>
                  <li>
                    <strong>Compilez avec <code className="font-mono text-xs">npm run build</code></strong> sur Vercel, Netlify, Cloudflare Pages ou GitHub Pages.
                  </li>
                  <li>
                    <strong>Autorisez votre nom de domaine</strong> dans la console Firebase (<code className="font-mono text-xs">{FIREBASE_PROJECT_ID}</code> → <em>Authentication → Settings → Authorized domains</em>) si vous souhaitez aussi vous connecter depuis votre domaine public externe.
                  </li>
                </ol>

                <div className="pt-3 border-t border-[#EFEAE1] flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-[#57534E]">
                    Sauvegarde locale pour archivage GitHub
                  </span>
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#1C1917] bg-[#F5F2EB] hover:bg-[#E6E0D6] rounded-md transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Exporter les articles (JSON)</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
