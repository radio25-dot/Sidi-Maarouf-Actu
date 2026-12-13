import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  signOut,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  collection,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  type Unsubscribe,
  type Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  type Article,
  type ArticleCategory,
  type ArticleStatus,
  type Dispatch,
  type DispatchPriority,
  type TimelineIconName,
  ARTICLE_LIMITS,
  DISPATCH_LIMITS,
  INAUGURAL_ARTICLES,
  INAUGURAL_DISPATCHES,
  slugifyFrench,
} from '../types/news';

const OWNER_EMAIL_HASH =
  '5911742e00192ab2fa58a21d924bfe75dcefe18a4ec3c24ecc6f9f4aa4b0528b';
export const FIREBASE_PROJECT_ID = firebaseConfig.projectId;

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value.trim().toLowerCase());
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function checkIsVerifiedOwner(user: User | null): Promise<boolean> {
  if (!user || !user.email || user.emailVerified !== true) return false;
  try {
    const digest = await sha256Hex(user.email);
    return digest === OWNER_EMAIL_HASH;
  } catch {
    return false;
  }
}

export async function signInOwnerWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function signInOwnerWithEmailPassword(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function sendOwnerPasswordReset(email: string) {
  return sendPasswordResetEmail(auth, email.trim());
}

export async function resendVerification(user: User) {
  return sendEmailVerification(user);
}

export async function signOutOwner() {
  return signOut(auth);
}

function timestampToMs(ts: unknown): number {
  if (ts && typeof (ts as Timestamp).toMillis === 'function') {
    return (ts as Timestamp).toMillis();
  }
  return Date.now();
}

function generateDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function subscribePublishedArticles(
  onData: (articles: Article[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'articles';
  const q = query(
    collection(db, path),
    where('status', '==', 'published'),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: Article[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          title: String(d.title ?? ''),
          subtitle: String(d.subtitle ?? ''),
          slug: String(d.slug ?? docSnap.id),
          category: (d.category as ArticleCategory) || 'sidi-marouf',
          content: String(d.content ?? ''),
          coverImage: String(d.coverImage ?? ''),
          coverCaption: String(d.coverCaption ?? ''),
          authorName: String(d.authorName ?? 'Rédaction'),
          authorUid: String(d.authorUid ?? ''),
          status: (d.status as ArticleStatus) || 'published',
          featured: Boolean(d.featured),
          readingTimeMinutes: Number(d.readingTimeMinutes ?? 3),
          locationTag: String(d.locationTag ?? 'Sidi Maârouf'),
          iconName: (d.iconName as TimelineIconName) || 'building',
          createdAtMs: timestampToMs(d.createdAt),
          updatedAtMs: timestampToMs(d.updatedAt),
        };
      });
      items.sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeOwnerArticles(
  onData: (articles: Article[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'articles';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: Article[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          title: String(d.title ?? ''),
          subtitle: String(d.subtitle ?? ''),
          slug: String(d.slug ?? docSnap.id),
          category: (d.category as ArticleCategory) || 'sidi-marouf',
          content: String(d.content ?? ''),
          coverImage: String(d.coverImage ?? ''),
          coverCaption: String(d.coverCaption ?? ''),
          authorName: String(d.authorName ?? 'Rédaction'),
          authorUid: String(d.authorUid ?? ''),
          status: (d.status as ArticleStatus) || 'draft',
          featured: Boolean(d.featured),
          readingTimeMinutes: Number(d.readingTimeMinutes ?? 3),
          locationTag: String(d.locationTag ?? 'Sidi Maârouf'),
          iconName: (d.iconName as TimelineIconName) || 'building',
          createdAtMs: timestampToMs(d.createdAt),
          updatedAtMs: timestampToMs(d.updatedAt),
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeDispatches(
  onData: (dispatches: Dispatch[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'dispatches';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(40));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: Dispatch[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          headline: String(d.headline ?? ''),
          summary: String(d.summary ?? ''),
          category: (d.category as ArticleCategory) || 'sidi-marouf',
          iconName: (d.iconName as TimelineIconName) || 'megaphone',
          location: String(d.location ?? 'Sidi Maârouf'),
          priority: (d.priority as DispatchPriority) || 'normal',
          linkedArticleId: String(d.linkedArticleId ?? ''),
          authorUid: String(d.authorUid ?? ''),
          createdAtMs: timestampToMs(d.createdAt),
          updatedAtMs: timestampToMs(d.updatedAt),
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export interface ArticleInput {
  title: string;
  subtitle: string;
  slug: string;
  category: ArticleCategory;
  content: string;
  coverImage: string;
  coverCaption: string;
  authorName: string;
  status: ArticleStatus;
  featured: boolean;
  readingTimeMinutes: number;
  locationTag: string;
  iconName: TimelineIconName;
}

function sanitizeArticlePayload(input: ArticleInput, authorUid: string) {
  const title = input.title.trim().slice(0, ARTICLE_LIMITS.TITLE_MAX);
  const subtitle = input.subtitle.trim().slice(0, ARTICLE_LIMITS.SUBTITLE_MAX);
  const slug = slugifyFrench(input.slug || title);
  const content = input.content.trim().slice(0, ARTICLE_LIMITS.CONTENT_MAX);
  const coverImage = input.coverImage.trim().slice(0, ARTICLE_LIMITS.COVER_IMAGE_MAX);
  const coverCaption = input.coverCaption.trim().slice(0, ARTICLE_LIMITS.COVER_CAPTION_MAX);
  const authorName =
    input.authorName.trim().slice(0, ARTICLE_LIMITS.AUTHOR_NAME_MAX) || 'Rédaction Sidi Marouf';
  const locationTag =
    input.locationTag.trim().slice(0, ARTICLE_LIMITS.LOCATION_TAG_MAX) || 'Sidi Maârouf';
  const readingTimeMinutes = Math.max(
    ARTICLE_LIMITS.READING_TIME_MIN,
    Math.min(ARTICLE_LIMITS.READING_TIME_MAX, Math.round(input.readingTimeMinutes || 3))
  );

  return {
    title,
    subtitle,
    slug,
    category: input.category,
    content,
    coverImage,
    coverCaption,
    authorName,
    authorUid,
    status: input.status,
    featured: Boolean(input.featured),
    readingTimeMinutes,
    locationTag,
    iconName: input.iconName,
  };
}

export async function createArticle(input: ArticleInput): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentification propriétaire requise.');
  const id = generateDocId('art');
  const path = `articles/${id}`;
  const payload = {
    ...sanitizeArticlePayload(input, uid),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'articles', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateArticle(id: string, input: ArticleInput): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentification propriétaire requise.');
  const path = `articles/${id}`;
  const sanitized = sanitizeArticlePayload(input, uid);
  const updatePayload = {
    title: sanitized.title,
    subtitle: sanitized.subtitle,
    slug: sanitized.slug,
    category: sanitized.category,
    content: sanitized.content,
    coverImage: sanitized.coverImage,
    coverCaption: sanitized.coverCaption,
    authorName: sanitized.authorName,
    status: sanitized.status,
    featured: sanitized.featured,
    readingTimeMinutes: sanitized.readingTimeMinutes,
    locationTag: sanitized.locationTag,
    iconName: sanitized.iconName,
    updatedAt: serverTimestamp(),
  };

  try {
    await updateDoc(doc(db, 'articles', id), updatePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteArticle(id: string): Promise<void> {
  const path = `articles/${id}`;
  try {
    await deleteDoc(doc(db, 'articles', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface DispatchInput {
  headline: string;
  summary: string;
  category: ArticleCategory;
  iconName: TimelineIconName;
  location: string;
  priority: DispatchPriority;
  linkedArticleId: string;
}

export async function createDispatch(input: DispatchInput): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentification propriétaire requise.');
  const id = generateDocId('disp');
  const path = `dispatches/${id}`;
  const payload = {
    headline: input.headline.trim().slice(0, DISPATCH_LIMITS.HEADLINE_MAX),
    summary: input.summary.trim().slice(0, DISPATCH_LIMITS.SUMMARY_MAX),
    category: input.category,
    iconName: input.iconName,
    location: input.location.trim().slice(0, DISPATCH_LIMITS.LOCATION_MAX) || 'Sidi Maârouf',
    priority: input.priority,
    linkedArticleId: input.linkedArticleId.trim().slice(0, 128),
    authorUid: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'dispatches', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteDispatch(id: string): Promise<void> {
  const path = `dispatches/${id}`;
  try {
    await deleteDoc(doc(db, 'dispatches', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedInauguralEditionToFirestore(): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentification propriétaire requise.');

  for (const article of INAUGURAL_ARTICLES) {
    const payload = {
      title: article.title.slice(0, ARTICLE_LIMITS.TITLE_MAX),
      subtitle: article.subtitle.slice(0, ARTICLE_LIMITS.SUBTITLE_MAX),
      slug: article.slug,
      category: article.category,
      content: article.content.slice(0, ARTICLE_LIMITS.CONTENT_MAX),
      coverImage: article.coverImage,
      coverCaption: article.coverCaption.slice(0, ARTICLE_LIMITS.COVER_CAPTION_MAX),
      authorName: article.authorName,
      authorUid: uid,
      status: 'published' as const,
      featured: article.featured,
      readingTimeMinutes: article.readingTimeMinutes,
      locationTag: article.locationTag,
      iconName: article.iconName,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'articles', article.id), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `articles/${article.id}`);
    }
  }

  for (const dispatch of INAUGURAL_DISPATCHES) {
    const payload = {
      headline: dispatch.headline.slice(0, DISPATCH_LIMITS.HEADLINE_MAX),
      summary: dispatch.summary.slice(0, DISPATCH_LIMITS.SUMMARY_MAX),
      category: dispatch.category,
      iconName: dispatch.iconName,
      location: dispatch.location,
      priority: dispatch.priority,
      linkedArticleId: dispatch.linkedArticleId,
      authorUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'dispatches', dispatch.id), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `dispatches/${dispatch.id}`);
    }
  }
}
