// src/pages/admin/AdminLogin.jsx
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { auth } from "../../firebase";

const ADMIN_UID = import.meta.env.VITE_ADMIN_UID?.trim();

function mapFirebaseAuthError(code) {
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Email ou mot de passe incorrect.";
    case "auth/invalid-email":
      return "Format d'adresse email invalide.";
    case "auth/too-many-requests":
      return "Trop de tentatives échouées. Veuillez patienter quelques minutes avant de réessayer.";
    case "auth/user-disabled":
      return "Ce compte administrateur a été désactivé.";
    case "auth/network-request-failed":
      return "Erreur réseau. Vérifiez votre connexion internet et réessayez.";
    case "auth/unauthorized-domain":
      return "Domaine non autorisé dans Firebase. Ajoutez ce domaine dans Firebase Authentication → Settings → Authorized domains.";
    case "auth/operation-not-allowed":
      return "La connexion par Email/Mot de passe n'est pas activée dans Firebase Authentication.";
    case "auth/invalid-api-key":
    case "auth/api-key-not-valid.-please-pass-a-valid-api-key.":
      return "Clé API Firebase invalide. Vérifiez VITE_FIREBASE_API_KEY dans les variables d'environnement Netlify.";
    default:
      return code
        ? `Impossible de vous connecter (${code}).`
        : "Impossible de vous connecter pour le moment. Veuillez réessayer.";
  }
}

const AdminLogin = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user && (!ADMIN_UID || user.uid === ADMIN_UID)) {
        navigate("/admin", { replace: true });
        return;
      }
      setCheckingSession(false);
    });

    return () => unsubscribe();
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Veuillez renseigner votre email et votre mot de passe.");
      return;
    }

    setLoading(true);
    try {
      const credential = await signInWithEmailAndPassword(auth, trimmedEmail, password);

      if (ADMIN_UID && credential.user.uid !== ADMIN_UID) {
        await signOut(auth);
        setError("Accès refusé : ce compte n'est pas autorisé pour l'administration.");
        setLoading(false);
        return;
      }

      navigate("/admin", { replace: true });
    } catch (err) {
      setError(mapFirebaseAuthError(err?.code));
    } finally {
      setLoading(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-[#040404] text-white flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-[#FF4E00]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#040404] text-white relative overflow-hidden flex flex-col justify-between px-4 py-8 sm:px-6">
      {/* Halo subtil inspiré de l'identité visuelle du portfolio */}
      <div
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[560px] h-[560px] rounded-full opacity-15 blur-[140px]"
        style={{ background: "radial-gradient(circle, #FF4E00 0%, transparent 70%)" }}
      />

      {/* Top bar */}
      <header className="relative z-10 w-full max-w-5xl mx-auto flex items-center justify-between">
        <Link
          to="/"
          className="text-2xl sm:text-3xl font-bold tracking-tight text-white hover:opacity-90 transition-opacity"
        >
          dera<span className="text-[#FF4E00]">.</span>
        </Link>

        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs sm:text-sm text-neutral-300 hover:text-white border border-white/15 hover:border-white/40 rounded-full px-4 py-2 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour au portfolio</span>
        </Link>
      </header>

      {/* Main Card */}
      <main className="relative z-10 w-full max-w-md mx-auto my-10">
        <div className="bg-[#0d0d0d] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 border border-white/15 bg-white/[0.03] rounded-full px-4 py-1.5 mb-6">
            <ShieldCheck className="w-4 h-4 text-[#FF4E00]" />
            <span className="text-xs font-medium tracking-wider uppercase text-neutral-300">
              Espace Administrateur
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">
            Connexion<span className="text-[#FF4E00]">.</span>
          </h1>
          <p className="text-sm text-neutral-400 mb-7">
            Connectez-vous pour gérer vos projets, vos compétences, votre parcours et vos statistiques.
          </p>

          {error && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
            >
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {/* Email */}
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2"
              >
                Adresse email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-neutral-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@exemple.com"
                  disabled={loading}
                  className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] focus:ring-1 focus:ring-[#FF4E00] rounded-2xl pl-11 pr-4 py-3.5 text-sm text-white placeholder:text-neutral-600 outline-none transition-colors disabled:opacity-60"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2"
              >
                Mot de passe
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-neutral-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  disabled={loading}
                  className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] focus:ring-1 focus:ring-[#FF4E00] rounded-2xl pl-11 pr-12 py-3.5 text-sm text-white placeholder:text-neutral-600 outline-none transition-colors disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-neutral-400 hover:text-white transition-colors"
                  aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#FF4E00] hover:bg-[#e04400] text-white font-semibold text-sm rounded-full py-3.5 px-6 transition-all duration-200 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed shadow-lg shadow-[#FF4E00]/20"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Connexion en cours...</span>
                </>
              ) : (
                <>
                  <span>Accéder au tableau de bord</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </main>

      {/* Footer discret */}
      <footer className="relative z-10 text-center text-xs text-neutral-600">
        Accès restreint — Portfolio Dera Administration
      </footer>
    </div>
  );
};

export default AdminLogin;
