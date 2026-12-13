export type ArticleCategory =
  | 'sidi-marouf'
  | 'casablanca'
  | 'economie-tech'
  | 'mobilite'
  | 'culture'
  | 'environnement';

export type TimelineIconName =
  | 'building'
  | 'train'
  | 'cpu'
  | 'landmark'
  | 'palette'
  | 'leaf'
  | 'megaphone';

export type ArticleStatus = 'draft' | 'published';
export type DispatchPriority = 'normal' | 'urgent';

export interface Article {
  id: string;
  title: string;
  subtitle: string;
  slug: string;
  category: ArticleCategory;
  content: string;
  coverImage: string;
  coverCaption: string;
  authorName: string;
  authorUid: string;
  status: ArticleStatus;
  featured: boolean;
  readingTimeMinutes: number;
  locationTag: string;
  iconName: TimelineIconName;
  createdAtMs: number;
  updatedAtMs: number;
  isInauguralSample?: boolean;
}

export interface Dispatch {
  id: string;
  headline: string;
  summary: string;
  category: ArticleCategory;
  iconName: TimelineIconName;
  location: string;
  priority: DispatchPriority;
  linkedArticleId: string;
  authorUid: string;
  createdAtMs: number;
  updatedAtMs: number;
  isInauguralSample?: boolean;
}

export const ARTICLE_LIMITS = {
  TITLE_MIN: 3,
  TITLE_MAX: 180,
  SUBTITLE_MAX: 320,
  SLUG_MIN: 3,
  SLUG_MAX: 180,
  CONTENT_MIN: 20,
  CONTENT_MAX: 25000,
  COVER_IMAGE_MAX: 1000,
  COVER_CAPTION_MAX: 240,
  AUTHOR_NAME_MIN: 2,
  AUTHOR_NAME_MAX: 100,
  LOCATION_TAG_MIN: 1,
  LOCATION_TAG_MAX: 80,
  READING_TIME_MIN: 1,
  READING_TIME_MAX: 60,
} as const;

export const DISPATCH_LIMITS = {
  HEADLINE_MIN: 5,
  HEADLINE_MAX: 200,
  SUMMARY_MIN: 5,
  SUMMARY_MAX: 600,
  LOCATION_MIN: 1,
  LOCATION_MAX: 80,
} as const;

export const SLUG_REGEX = /^[a-z0-9-]+$/;

export const CATEGORY_LABELS: Record<ArticleCategory, string> = {
  'sidi-marouf': 'Sidi Maârouf',
  casablanca: 'Casablanca',
  'economie-tech': 'Économie & Tech',
  mobilite: 'Mobilité',
  culture: 'Culture',
  environnement: 'Environnement',
};

export const ICON_OPTIONS: { value: TimelineIconName; label: string }[] = [
  { value: 'building', label: 'Urbanisme' },
  { value: 'train', label: 'Tramway & Mobilité' },
  { value: 'cpu', label: 'Nearshore & Tech' },
  { value: 'landmark', label: 'Économie & Ville' },
  { value: 'palette', label: 'Culture & Arts' },
  { value: 'leaf', label: 'Littoral & Écologie' },
  { value: 'megaphone', label: 'Flash Info' },
];

export const BUILTIN_COVER_IMAGES: {
  url: string;
  label: string;
  defaultCaption: string;
}[] = [
  {
    url: '/src/assets/images/hero_sidi_marouf_skyline_1797184842605.jpg',
    label: 'Boulevard Sidi Maârouf & Casa Nearshore',
    defaultCaption:
      'Perspective sur les tours tertiaires et le boulevard de Sidi Maârouf en fin d’après-midi à Casablanca.',
  },
  {
    url: '/src/assets/images/casablanca_tramway_avenue_1797184844531.jpg',
    label: 'Tramway de Casablanca',
    defaultCaption:
      'Rame du tramway casablancais traversant les grandes artères vers les pôles économiques du sud.',
  },
  {
    url: '/src/assets/images/nearshore_innovation_campus_1797184845589.jpg',
    label: 'Campus Innovation Nearshore',
    defaultCaption:
      'Atrium collaboratif au sein des espaces technologiques de Sidi Maârouf.',
  },
  {
    url: '/src/assets/images/casablanca_atlantic_coastline_1797184844128.jpg',
    label: 'Littoral Atlantique & Corniche',
    defaultCaption:
      'Promenade côtière de Casablanca et vue vers la Mosquée Hassan II au lever du jour.',
  },
  {
    url: '/src/assets/images/casablanca_cultural_exhibition_1797184843295.jpg',
    label: 'Pavillon Culturel Casablancais',
    defaultCaption:
      'Exposition contemporaine d’architecture et de sculpture dans le Grand Casablanca.',
  },
];

export function slugifyFrench(input: string): string {
  const normalized = input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, ARTICLE_LIMITS.SLUG_MAX);
  return normalized.length >= ARTICLE_LIMITS.SLUG_MIN ? normalized : 'article-sidi-marouf';
}

export function estimateReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.min(60, Math.ceil(words / 200)));
}

export const INAUGURAL_ARTICLES: Article[] = [
  {
    id: 'inaugural-sidi-marouf-pole-tertiaire',
    title: 'Sidi Maârouf affirme son rôle de premier pôle tertiaire et technologique du Grand Casablanca',
    subtitle:
      'Entre extension de Casa Nearshore, nouvelles liaisons de mobilité et réaménagement des espaces piétons, le quartier sud de la métropole poursuit sa transformation urbaine.',
    slug: 'sidi-marouf-pole-tertiaire-casablanca',
    category: 'sidi-marouf',
    content: `Au sud de Casablanca, le paysage de Sidi Maârouf continue de se redessiner à un rythme soutenu. Longtemps perçu uniquement comme une zone de transit entre l’autoroute urbaine et l’aéroport Mohammed V, le secteur s’est imposé en moins de deux décennies comme l’un des poumons économiques les plus dynamiques du Royaume.

Autour de Casa Nearshore et des grands ensembles tertiaires, ce sont désormais des dizaines de milliers d’ingénieurs, d’analystes, de créatifs et d’entrepreneurs qui animent quotidiennement les boulevards. Les nouveaux aménagements paysagers, conjugués aux cheminements piétons élargis, traduisent une volonté claire : faire de Sidi Maârouf un véritable quartier de vie, et non plus seulement un plateau de bureaux.

Les commerces de proximité, les cafés de quartier et les espaces de restauration se multiplient le long des axes secondaires, offrant aux actifs comme aux résidents des lieux de rencontre plus apaisés en fin de journée.

Pour les observateurs de l’urbanisme casablancais, le principal défi des prochains mois reste l’articulation fluide entre cette croissance économique rapide et la qualité des déplacements quotidiens. L’intermodalité entre tramway, bus à haut niveau de service et dessertes locales demeure au cœur des attentes des habitants.`,
    coverImage: '/src/assets/images/hero_sidi_marouf_skyline_1797184842605.jpg',
    coverCaption:
      'Fig. 1 — Perspective sur le boulevard principal de Sidi Maârouf et ses ensembles tertiaires en fin de journée.',
    authorName: 'Rédaction Sidi Marouf',
    authorUid: 'inaugural',
    status: 'published',
    featured: true,
    readingTimeMinutes: 4,
    locationTag: 'Sidi Maârouf · Casa Nearshore',
    iconName: 'building',
    createdAtMs: Date.now() - 1000 * 60 * 55,
    updatedAtMs: Date.now() - 1000 * 60 * 55,
    isInauguralSample: true,
  },
  {
    id: 'inaugural-mobilite-tramway-corridor-sud',
    title: 'Mobilité urbaine : comment le corridor sud fluidifie la liaison entre le centre-ville et Sidi Maârouf',
    subtitle:
      'Fréquentation en hausse aux heures de pointe et réorganisation des stations clés : bilan des déplacements entre les quartiers centraux et la porte sud de Casablanca.',
    slug: 'mobilite-urbaine-corridor-sud-casablanca',
    category: 'mobilite',
    content: `Chaque matin dès 7h30, les rames traversant les boulevards casablancais en direction du sud témoignent d’un changement profond des habitudes de déplacement. Face à la densité automobile sur les grands axes, le transport en site propre s’affirme comme la colonne vertébrale des trajets domicile-travail.

À Sidi Maârouf, l’accès direct aux pôles technologiques et aux zones résidentielles a permis à de nombreux actifs de réduire sensiblement leur temps de parcours. Les usagers saluent notamment la régularité des fréquences matinales, tout en souhaitant un renforcement de la signalétique et des zones d’ombre aux abords des quais.

Les acteurs locaux soulignent également l’essor des mobilités douces sur les derniers kilomètres entre les stations et les campus d’entreprises, un maillon devenu indispensable dans la métropole.`,
    coverImage: '/src/assets/images/casablanca_tramway_avenue_1797184844531.jpg',
    coverCaption:
      'Fig. 2 — Le réseau de tramway irrigue quotidiennement les grands axes casablancais vers le sud.',
    authorName: 'Rédaction Sidi Marouf',
    authorUid: 'inaugural',
    status: 'published',
    featured: false,
    readingTimeMinutes: 3,
    locationTag: 'Corridor Sud · Casablanca',
    iconName: 'train',
    createdAtMs: Date.now() - 1000 * 60 * 180,
    updatedAtMs: Date.now() - 1000 * 60 * 180,
    isInauguralSample: true,
  },
  {
    id: 'inaugural-nearshore-startups-ia',
    title: 'Écosystème numérique : une nouvelle génération de jeunes pousses s’installe autour de Nearshore',
    subtitle:
      'Des incubateurs orientés vers l’ingénierie logicielle, la fintech et les services cloud attirent les diplômés des grandes écoles casablancaises.',
    slug: 'ecosysteme-numerique-nearshore-startups',
    category: 'economie-tech',
    content: `Derrière les façades de pierre et de verre des campus de Sidi Maârouf, une nouvelle dynamique entrepreneuriale prend racine. Aux côtés des grands groupes internationaux déjà solidement implantés, de jeunes structures technologiques marocaines choisissent la proximité de Casa Nearshore pour développer leurs produits.

Ce voisinage favorise les passerelles : mentors issus des directions techniques, rencontres mensuelles autour de l’architecture logicielle et recrutements de jeunes talents issus des universités et écoles d’ingénieurs de Casablanca-Settat.

L’ouverture de nouveaux espaces de travail flexibles répond précisément à cette demande, offrant aux équipes agiles des infrastructures modernes sans les lourdeurs d’un bail traditionnel.`,
    coverImage: '/src/assets/images/nearshore_innovation_campus_1797184845589.jpg',
    coverCaption:
      'Fig. 3 — Espaces collaboratifs et pôles d’ingénierie au cœur de l’écosystème numérique casablancais.',
    authorName: 'Rédaction Sidi Marouf',
    authorUid: 'inaugural',
    status: 'published',
    featured: false,
    readingTimeMinutes: 3,
    locationTag: 'Casa Nearshore',
    iconName: 'cpu',
    createdAtMs: Date.now() - 1000 * 60 * 420,
    updatedAtMs: Date.now() - 1000 * 60 * 420,
    isInauguralSample: true,
  },
  {
    id: 'inaugural-littoral-casablanca-promenade',
    title: 'Littoral atlantique : la promenade côtière retrouve ses marcheurs dès l’aube',
    subtitle:
      'Réaménagement des belvédères, éclairage sobre et parcours sportifs en bord d’océan offrent une respiration appréciée des Casablancais.',
    slug: 'littoral-casablanca-promenade-aube',
    category: 'environnement',
    content: `Dès les premières lueurs sur l’Atlantique, la promenade côtière casablancaise accueille coureurs, promeneurs et familles venus profiter de la fraîcheur marine. Les aménagements minéraux clairs et la continuité des cheminements piétons redonnent toute sa place au front de mer.

L’enjeu environnemental reste au premier plan : préservation de la bande rocheuse, gestion raisonnée de l’éclairage nocturne et sensibilisation à la propreté du littoral font l’objet d’initiatives régulières portées par des associations locales.`,
    coverImage: '/src/assets/images/casablanca_atlantic_coastline_1797184844128.jpg',
    coverCaption:
      'Fig. 4 — Promenade maritime de Casablanca à l’heure dorée, face à l’océan Atlantique.',
    authorName: 'Rédaction Sidi Marouf',
    authorUid: 'inaugural',
    status: 'published',
    featured: false,
    readingTimeMinutes: 2,
    locationTag: 'Corniche · Casablanca',
    iconName: 'leaf',
    createdAtMs: Date.now() - 1000 * 60 * 780,
    updatedAtMs: Date.now() - 1000 * 60 * 780,
    isInauguralSample: true,
  },
  {
    id: 'inaugural-culture-galerie-architecture',
    title: 'Architecture et arts visuels : Casablanca met à l’honneur ses bâtisseurs et jeunes plasticiens',
    subtitle:
      'Une rétrospective consacrée au dialogue entre patrimoine moderne casablancais et création contemporaine attire un public curieux.',
    slug: 'architecture-arts-visuels-casablanca',
    category: 'culture',
    content: `Sous la lumière zénithale d’un pavillon aux murs d’albâtre, l’exposition saisonnière dédiée aux formes architecturales et sculpturales de Casablanca invite les visiteurs à ralentir le pas. Entre maquettes d’archives, terres cuites contemporaines et photographies documentaires, le parcours met en lumière la richesse créative de la ville blanche.

Des visites commentées destinées aux étudiants et aux habitants des différents arrondissements rythment la programmation tout au long du mois.`,
    coverImage: '/src/assets/images/casablanca_cultural_exhibition_1797184843295.jpg',
    coverCaption:
      'Fig. 5 — Scénographie épurée mettant en dialogue matériaux bruts et création contemporaine casablancaise.',
    authorName: 'Rédaction Sidi Marouf',
    authorUid: 'inaugural',
    status: 'published',
    featured: false,
    readingTimeMinutes: 3,
    locationTag: 'Centre Culturel · Casablanca',
    iconName: 'palette',
    createdAtMs: Date.now() - 1000 * 60 * 1440,
    updatedAtMs: Date.now() - 1000 * 60 * 1440,
    isInauguralSample: true,
  },
];

export const INAUGURAL_DISPATCHES: Dispatch[] = [
  {
    id: 'dispatch-1',
    headline: 'Fluidification du carrefour d’accès à Casa Nearshore aux heures de sortie',
    summary:
      'De nouveaux marquages au sol et une synchronisation ajustée des feux tricolores visent à désengorger la sortie vers l’autoroute urbaine entre 17h30 et 19h00.',
    category: 'mobilite',
    iconName: 'train',
    location: 'Sidi Maârouf · Sortie Nearshore',
    priority: 'urgent',
    linkedArticleId: 'inaugural-mobilite-tramway-corridor-sud',
    authorUid: 'inaugural',
    createdAtMs: Date.now() - 1000 * 60 * 28,
    updatedAtMs: Date.now() - 1000 * 60 * 28,
    isInauguralSample: true,
  },
  {
    id: 'dispatch-2',
    headline: 'Ouverture d’une nouvelle médiathèque de quartier à proximité du parc tertiaire',
    summary:
      'Un espace calme dédié à la lecture, à la presse francophone et arabophone et au travail étudiant accueille le public du mardi au dimanche.',
    category: 'culture',
    iconName: 'palette',
    location: 'Sidi Maârouf Centre',
    priority: 'normal',
    linkedArticleId: 'inaugural-culture-galerie-architecture',
    authorUid: 'inaugural',
    createdAtMs: Date.now() - 1000 * 60 * 110,
    updatedAtMs: Date.now() - 1000 * 60 * 110,
    isInauguralSample: true,
  },
  {
    id: 'dispatch-3',
    headline: 'Rencontre Tech Casablanca Sud : appel à projets pour les jeunes développeurs',
    summary:
      'Les équipes indépendantes de la métropole peuvent déposer leurs prototypes d’outils urbains et climatiques jusqu’à la fin du mois.',
    category: 'economie-tech',
    iconName: 'cpu',
    location: 'Casa Nearshore',
    priority: 'normal',
    linkedArticleId: 'inaugural-nearshore-startups-ia',
    authorUid: 'inaugural',
    createdAtMs: Date.now() - 1000 * 60 * 260,
    updatedAtMs: Date.now() - 1000 * 60 * 260,
    isInauguralSample: true,
  },
  {
    id: 'dispatch-4',
    headline: 'Campagne de plantation et d’ombrage le long des allées piétonnes de Sidi Maârouf',
    summary:
      'Plus de 120 arbres adaptés au climat atlantique sont en cours d’implantation pour rafraîchir les cheminements entre les résidences et les bureaux.',
    category: 'environnement',
    iconName: 'leaf',
    location: 'Boulevard Al Qods · Sidi Maârouf',
    priority: 'normal',
    linkedArticleId: 'inaugural-littoral-casablanca-promenade',
    authorUid: 'inaugural',
    createdAtMs: Date.now() - 1000 * 60 * 520,
    updatedAtMs: Date.now() - 1000 * 60 * 520,
    isInauguralSample: true,
  },
];
