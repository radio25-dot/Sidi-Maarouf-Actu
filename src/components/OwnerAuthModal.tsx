import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  MailCheck,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  FIREBASE_PROJECT_ID,
  OWNER_EMAIL,
  resendVerification,
  sendOwnerPasswordReset,
  signInOwnerWithEmailPassword,
  signInOwnerWithGoogle,
  signOutOwner,
} from '../lib/firebase';

interface OwnerAuthModalProps {
  isOpen: boolean;
  currentUser: User | null;
  onClose: () => void;
}

export function OwnerAuthModal({
  isOpen,
  currentUser,
  onClose,
}: OwnerAuthModalProps) {
  const [email, setEmail] = useState(OWNER_EMAIL);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [needsConsoleSetupHint, setNeedsConsoleSetupHint] = useState(false);

  if (!isOpen) return null;

  const isWrongEmail =
    currentUser !== null && currentUser.email !== OWNER_EMAIL;
  const isUnverifiedOwner =
    currentUser !== null &&
    currentUser.email === OWNER_EMAIL &&
    !currentUser.emailVerified;

  const handleEmailPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setNeedsConsoleSetupHint(false);

    if (!email.trim() || !password) {
      setErrorMsg('Veuillez saisir votre e-mail et votre mot de passe.');
      return;
    }

    setLoading(true);
    try {
      await signInOwnerWithEmailPassword(email, password);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/operation-not-allowed') {
        setNeedsConsoleSetupHint(true);
        setErrorMsg(
          'La connexion par mot de passe n’est pas encore activée dans votre console Firebase. Utilisez le bouton Google ci-dessous ou activez « E-mail/Mot de passe » dans Firebase Console.'
        );
      } else if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        setErrorMsg(
          'Identifiants incorrects ou compte e-mail/mot de passe non encore créé dans Firebase Authentication. Vous pouvez utiliser la connexion Google ou créer ce compte dans Firebase Console.'
        );
        setNeedsConsoleSetupHint(true);
      } else if (code === 'auth/too-many-requests') {
        setErrorMsg(
          'Trop de tentatives. Patientez quelques instants ou réinitialisez votre mot de passe.'
        );
      } else {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Impossible de vous authentifier pour le moment.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setInfoMsg('');
    setLoading(true);
    try {
      await signInOwnerWithGoogle();
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user') {
        setErrorMsg('La fenêtre de connexion Google a été fermée.');
      } else {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Échec de la connexion Google.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    setErrorMsg('');
    setInfoMsg('');
    setLoading(true);
    try {
      await sendOwnerPasswordReset(email);
      setInfoMsg(
        `Un e-mail de réinitialisation du mot de passe a été envoyé à ${email}.`
      );
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Impossible d’envoyer l’e-mail de réinitialisation.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!currentUser) return;
    setErrorMsg('');
    setInfoMsg('');
    setLoading(true);
    try {
      await resendVerification(currentUser);
      setInfoMsg(
        'E-mail de vérification envoyé. Validez le lien reçu puis rechargez votre session.'
      );
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Impossible d’envoyer l’e-mail de vérification.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C1917]/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-auth-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[#FBF9F5] border border-[#E6E0D6] rounded-xl max-w-md w-full p-6 sm:p-8 shadow-xl">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-medium text-[#9A3412] mb-1">
              Accès Propriétaire
            </p>
            <h2
              id="owner-auth-title"
              className="font-serif text-2xl font-semibold text-[#1C1917]"
            >
              Espace Rédaction
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre d’authentification"
            className="w-9 h-9 rounded-md flex items-center justify-center text-[#57534E] hover:bg-[#EFEAE1] hover:text-[#1C1917] transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Wrong Account State */}
        {isWrongEmail && (
          <div className="bg-white border border-[#9A3412]/30 rounded-lg p-4 mb-5 space-y-3">
            <div className="flex items-start gap-2.5 text-sm text-[#9A3412]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                Vous êtes connecté avec <strong>{currentUser.email}</strong>. Seul le compte propriétaire (<strong>{OWNER_EMAIL}</strong>) est autorisé à rédiger et publier des articles.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void signOutOwner()}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#1C1917] bg-[#EFEAE1] hover:bg-[#E6E0D6] rounded-md transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Changer de compte</span>
            </button>
          </div>
        )}

        {/* Unverified Email State */}
        {isUnverifiedOwner && (
          <div className="bg-white border border-[#9A3412]/30 rounded-lg p-4 mb-5 space-y-3">
            <div className="flex items-start gap-2.5 text-sm text-[#9A3412]">
              <MailCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                Votre adresse e-mail propriétaire doit être vérifiée pour autoriser l’écriture dans la base de données.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleResendVerification}
                disabled={loading}
                className="px-3.5 py-2 text-xs font-semibold text-[#FBF9F5] bg-[#1C1917] rounded-md hover:bg-[#292524]"
              >
                Envoyer l’e-mail de vérification
              </button>
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="px-3.5 py-2 text-xs font-semibold text-[#1C1917] bg-[#EFEAE1] rounded-md hover:bg-[#E6E0D6]"
              >
                Utiliser Google (vérifié)
              </button>
            </div>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="mb-4 p-3.5 rounded-md bg-[#9A3412]/10 border border-[#9A3412]/25 text-xs text-[#9A3412] flex items-start gap-2.5 leading-relaxed"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        {infoMsg && (
          <div className="mb-4 p-3.5 rounded-md bg-[#14532D]/10 border border-[#14532D]/25 text-xs text-[#14532D] flex items-start gap-2.5 leading-relaxed">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{infoMsg}</span>
          </div>
        )}

        {!isWrongEmail && !isUnverifiedOwner && (
          <>
            {/* Password Authentication Form */}
            <form onSubmit={handleEmailPasswordSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="owner-email"
                  className="block text-xs font-medium text-[#44403C] mb-1.5"
                >
                  E-mail du propriétaire
                </label>
                <input
                  id="owner-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E6E0D6] rounded-md text-[#1C1917] focus:outline-none focus:border-[#1E3A8A] focus:ring-1 focus:ring-[#1E3A8A]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="owner-password"
                    className="block text-xs font-medium text-[#44403C]"
                  >
                    Mot de passe
                  </label>
                  <button
                    type="button"
                    onClick={handlePasswordReset}
                    disabled={loading}
                    className="text-xs text-[#1E3A8A] hover:underline"
                  >
                    Mot de passe oublié ?
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="owner-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Votre mot de passe propriétaire"
                    className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-white border border-[#E6E0D6] rounded-md text-[#1C1917] focus:outline-none focus:border-[#1E3A8A] focus:ring-1 focus:ring-[#1E3A8A]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword
                        ? 'Masquer le mot de passe'
                        : 'Afficher le mot de passe'
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#57534E] hover:text-[#1C1917]"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#FBF9F5] bg-[#1C1917] hover:bg-[#292524] disabled:opacity-60 rounded-md transition-colors min-h-[44px]"
              >
                <Lock className="w-4 h-4" aria-hidden="true" />
                <span>{loading ? 'Connexion en cours...' : 'Se connecter par mot de passe'}</span>
              </button>
            </form>

            <div className="relative my-5 flex items-center justify-center">
              <div className="border-t border-[#E6E0D6] w-full" />
              <span className="bg-[#FBF9F5] px-3 text-xs text-[#78716C] shrink-0">
                ou accès direct
              </span>
              <div className="border-t border-[#E6E0D6] w-full" />
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#1C1917] bg-white border border-[#D6CEBE] hover:bg-[#F5F2EB] disabled:opacity-60 rounded-md transition-colors min-h-[44px]"
            >
              <KeyRound className="w-4 h-4 text-[#1E3A8A]" aria-hidden="true" />
              <span>Continuer avec Google ({OWNER_EMAIL})</span>
            </button>

            {needsConsoleSetupHint && (
              <div className="mt-5 p-3.5 bg-white border border-[#E6E0D6] rounded-md text-xs text-[#44403C] leading-relaxed space-y-1.5">
                <p className="font-semibold text-[#1C1917]">
                  Activer la connexion par mot de passe :
                </p>
                <p>
                  1. Ouvrez la console Firebase du projet <code className="font-mono">{FIREBASE_PROJECT_ID}</code> → <strong>Authentication</strong> → <strong>Sign-in method</strong>.
                </p>
                <p>
                  2. Activez le fournisseur <strong>E-mail / Mot de passe</strong> puis créez l’utilisateur <code className="font-mono">{OWNER_EMAIL}</code> dans l’onglet <strong>Users</strong>.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
