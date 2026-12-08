// src/pages/admin/components/ProfileSettingsManager.jsx
import { useEffect, useMemo, useState } from "react";
import {
  Phone,
  Mail,
  Calendar,
  Github,
  Facebook,
  Linkedin,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Eye,
  Sparkles,
  Copyright,
} from "lucide-react";
import { saveProfile } from "../../../services/portfolioService";
import { DEFAULT_PROFILE } from "../../../data/defaultPortfolioData";

function isValidEmail(val) {
  if (!val || !val.trim()) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
}

function isValidUrl(val) {
  if (!val || !val.trim()) return true;
  try {
    const parsed = new URL(val.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function isValidPhone(val) {
  if (!val || !val.trim()) return true;
  return /^[+\d\s().-]{6,25}$/.test(val.trim());
}

function buildInitialState(profile) {
  if (!profile) return { ...DEFAULT_PROFILE };
  return {
    ...DEFAULT_PROFILE,
    ...profile,
    dynamicCopyrightYear:
      typeof profile.dynamicCopyrightYear === "boolean"
        ? profile.dynamicCopyrightYear
        : DEFAULT_PROFILE.dynamicCopyrightYear,
  };
}

const ProfileSettingsManager = ({ profile }) => {
  const [form, setForm] = useState(() => buildInitialState(profile));
  const [baseline, setBaseline] = useState(() => buildInitialState(profile));
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [validationError, setValidationError] = useState("");
  const [previewLang, setPreviewLang] = useState("FR");

  // Synchronise quand Firebase renvoie une nouvelle version (si aucune modif locale non sauvegardée)
  const isDirty = useMemo(() => {
    return JSON.stringify(form) !== JSON.stringify(baseline);
  }, [form, baseline]);

  useEffect(() => {
    if (!isDirty) {
      const next = buildInitialState(profile);
      setForm(next);
      setBaseline(next);
    }
  }, [profile, isDirty]);

  // Avertit avant fermeture onglet si modifications non sauvegardées
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (!isDirty) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  };

  const handleChange = (field, value) => {
    setValidationError("");
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleReset = () => {
    setForm(baseline);
    setValidationError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    setValidationError("");

    if (!isValidPhone(form.phone)) {
      setValidationError("Le format du numéro de téléphone est invalide.");
      return;
    }
    if (!isValidEmail(form.email)) {
      setValidationError("Le format de l'adresse email est invalide.");
      return;
    }
    if (!isValidUrl(form.calendly)) {
      setValidationError("Le lien Calendly doit être une URL valide (http:// ou https://).");
      return;
    }
    if (!isValidUrl(form.github)) {
      setValidationError("Le lien GitHub doit être une URL valide (http:// ou https://).");
      return;
    }
    if (!isValidUrl(form.facebook)) {
      setValidationError("Le lien Facebook doit être une URL valide (http:// ou https://).");
      return;
    }
    if (!isValidUrl(form.linkedin)) {
      setValidationError("Le lien LinkedIn doit être une URL valide (http:// ou https://).");
      return;
    }

    setSaving(true);
    try {
      const cleaned = {
        phone: form.phone.trim(),
        email: form.email.trim(),
        calendly: form.calendly.trim(),
        github: form.github.trim(),
        facebook: form.facebook.trim(),
        linkedin: form.linkedin.trim(),
        bioFr: form.bioFr.trim(),
        bioEn: form.bioEn.trim(),
        sloganFr: form.sloganFr.trim(),
        sloganEn: form.sloganEn.trim(),
        copyrightText: (form.copyrightText || "portfolio dera").trim(),
        dynamicCopyrightYear: Boolean(form.dynamicCopyrightYear),
      };

      await saveProfile(cleaned);
      setForm(cleaned);
      setBaseline(cleaned);
      showToast("success", "Paramètres du profil sauvegardés dans Firebase.");
    } catch (err) {
      setValidationError(err.message);
      showToast("error", err.message);
    } finally {
      setSaving(false);
    }
  };

  const currentYear = new Date().getFullYear();
  const copyrightPreview = form.dynamicCopyrightYear
    ? `© ${form.copyrightText || "portfolio dera"} ${currentYear}`
    : `© ${form.copyrightText || "portfolio dera"}`;

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm ${
            toast.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
              : "border-red-500/30 bg-red-500/10 text-red-200"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {toast.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
          <button type="button" onClick={() => setToast(null)} aria-label="Fermer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header bar */}
      <div className="bg-[#0d0d0d] border border-white/10 rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-lg sm:text-xl font-bold">Paramètres, Contact & Textes</h2>
            {isDirty && (
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300">
                Modifications non sauvegardées
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Modifiez vos coordonnées, réseaux sociaux, bios, slogans FR/EN et copyright sans toucher au code.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {isDirty && (
            <button
              type="button"
              onClick={handleReset}
              disabled={saving}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-neutral-300 hover:text-white border border-white/15 rounded-full px-4 py-2.5 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Annuler</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold bg-[#FF4E00] hover:bg-[#e04400] text-white rounded-full px-6 py-2.5 transition-colors disabled:opacity-50 shadow-lg shadow-[#FF4E00]/20"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{profile ? "Sauvegarder" : "Initialiser & Sauvegarder"}</span>
          </button>
        </div>
      </div>

      {validationError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
        >
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <span>{validationError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        {/* Form Columns */}
        <form onSubmit={handleSubmit} className="xl:col-span-2 space-y-6">
          {/* 1. Coordonnées */}
          <section className="bg-[#0d0d0d] border border-white/10 rounded-3xl p-6 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#FF4E00]">
              01 • Coordonnées
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-neutral-400 mb-1.5">
                  Numéro de téléphone
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-neutral-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => handleChange("phone", e.target.value)}
                    placeholder="+261 34 17 127 42"
                    className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl pl-11 pr-4 py-2.5 text-sm text-white outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-neutral-400 mb-1.5">Email de contact</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-neutral-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    placeholder="derasosialy@gmail.com"
                    className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl pl-11 pr-4 py-2.5 text-sm text-white outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs text-neutral-400 mb-1.5">Lien Calendly</label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-neutral-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="url"
                  value={form.calendly}
                  onChange={(e) => handleChange("calendly", e.target.value)}
                  placeholder="https://calendly.com/derasosialy/new-meeting"
                  className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl pl-11 pr-4 py-2.5 text-sm text-white outline-none"
                />
              </div>
            </div>
          </section>

          {/* 2. Réseaux sociaux */}
          <section className="bg-[#0d0d0d] border border-white/10 rounded-3xl p-6 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#FF4E00]">
              02 • Réseaux sociaux
            </h3>
            <p className="text-xs text-neutral-500">
              Laissez un champ vide si vous ne souhaitez pas afficher ce réseau sur le portfolio.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-neutral-400 mb-1.5">GitHub</label>
                <div className="relative">
                  <Github className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="url"
                    value={form.github}
                    onChange={(e) => handleChange("github", e.target.value)}
                    placeholder="https://github.com/..."
                    className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl pl-10 pr-3 py-2.5 text-xs text-white outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-neutral-400 mb-1.5">Facebook</label>
                <div className="relative">
                  <Facebook className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="url"
                    value={form.facebook}
                    onChange={(e) => handleChange("facebook", e.target.value)}
                    placeholder="https://facebook.com/..."
                    className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl pl-10 pr-3 py-2.5 text-xs text-white outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-neutral-400 mb-1.5">LinkedIn</label>
                <div className="relative">
                  <Linkedin className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="url"
                    value={form.linkedin}
                    onChange={(e) => handleChange("linkedin", e.target.value)}
                    placeholder="https://linkedin.com/in/..."
                    className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl pl-10 pr-3 py-2.5 text-xs text-white outline-none"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 3. Présentation (Bios & Slogans FR/EN) */}
          <section className="bg-[#0d0d0d] border border-white/10 rounded-3xl p-6 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#FF4E00]">
              03 • Présentation & Slogans (FR / EN)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-neutral-400 mb-1.5">Bio française</label>
                <textarea
                  rows={3}
                  value={form.bioFr}
                  onChange={(e) => handleChange("bioFr", e.target.value)}
                  className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2.5 text-sm text-white outline-none resize-y"
                />
              </div>

              <div>
                <label className="block text-xs text-neutral-400 mb-1.5">Bio anglaise</label>
                <textarea
                  rows={3}
                  value={form.bioEn}
                  onChange={(e) => handleChange("bioEn", e.target.value)}
                  className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2.5 text-sm text-white outline-none resize-y"
                />
              </div>

              <div>
                <label className="block text-xs text-neutral-400 mb-1.5">
                  Slogan français (Footer)
                </label>
                <textarea
                  rows={3}
                  value={form.sloganFr}
                  onChange={(e) => handleChange("sloganFr", e.target.value)}
                  className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2.5 text-sm text-white outline-none resize-y"
                />
              </div>

              <div>
                <label className="block text-xs text-neutral-400 mb-1.5">
                  Slogan anglais (Footer)
                </label>
                <textarea
                  rows={3}
                  value={form.sloganEn}
                  onChange={(e) => handleChange("sloganEn", e.target.value)}
                  className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2.5 text-sm text-white outline-none resize-y"
                />
              </div>
            </div>
          </section>

          {/* 4. Copyright */}
          <section className="bg-[#0d0d0d] border border-white/10 rounded-3xl p-6 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#FF4E00] flex items-center gap-2">
              <Copyright className="w-3.5 h-3.5" />
              <span>04 • Copyright</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div>
                <label className="block text-xs text-neutral-400 mb-1.5">
                  Texte du copyright (sans le symbole ©)
                </label>
                <input
                  type="text"
                  value={form.copyrightText}
                  onChange={(e) => handleChange("copyrightText", e.target.value)}
                  placeholder="portfolio dera"
                  className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>

              <label className="flex items-center gap-3 p-3.5 rounded-2xl bg-black/60 border border-white/10 cursor-pointer sm:mt-5">
                <input
                  type="checkbox"
                  checked={form.dynamicCopyrightYear}
                  onChange={(e) => handleChange("dynamicCopyrightYear", e.target.checked)}
                  className="w-4 h-4 accent-[#FF4E00]"
                />
                <div>
                  <span className="text-sm font-medium text-white block">
                    Année dynamique automatique
                  </span>
                  <span className="text-[11px] text-neutral-500">
                    Ajoute automatiquement {currentYear}
                  </span>
                </div>
              </label>
            </div>
          </section>
        </form>

        {/* Live Preview Panel */}
        <aside className="bg-[#0d0d0d] border border-white/10 rounded-3xl p-6 space-y-5 xl:sticky xl:top-24">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold flex items-center gap-2">
              <Eye className="w-4 h-4 text-[#FF4E00]" />
              <span>Prévisualisation</span>
            </h3>
            <div className="flex gap-1.5">
              {["FR", "EN"].map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setPreviewLang(lang)}
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                    previewLang === lang
                      ? "bg-white text-black border-white"
                      : "border-white/15 text-neutral-400"
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-black border border-white/10 p-5 space-y-4">
            <div className="flex items-center gap-2 text-xs text-[#FF4E00] font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Slogan ({previewLang})</span>
            </div>
            <p className="text-base font-bold leading-snug text-white">
              {previewLang === "FR" ? form.sloganFr : form.sloganEn}
            </p>

            <div className="pt-3 border-t border-white/10">
              <span className="text-[11px] uppercase tracking-wider text-neutral-500 block mb-1">
                Bio ({previewLang})
              </span>
              <p className="text-xs text-neutral-300 leading-relaxed">
                {previewLang === "FR" ? form.bioFr : form.bioEn}
              </p>
            </div>

            <div className="pt-3 border-t border-white/10 space-y-2">
              {form.phone && (
                <div className="text-xs text-neutral-200 border border-white/20 rounded-full px-3.5 py-1.5 inline-flex items-center gap-2 mr-2">
                  <span>•</span>
                  <span>{form.phone}</span>
                </div>
              )}
              {form.email && (
                <div className="text-xs text-neutral-200 border border-white/20 rounded-full px-3.5 py-1.5 inline-flex items-center gap-2">
                  <span>•</span>
                  <span>{form.email.toUpperCase()}</span>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-neutral-400">
              <div className="flex items-center gap-2">
                {form.github && <Github className="w-4 h-4 text-white" />}
                {form.facebook && <Facebook className="w-4 h-4 text-white" />}
                {form.linkedin && <Linkedin className="w-4 h-4 text-white" />}
              </div>
              <span>{copyrightPreview}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default ProfileSettingsManager;
