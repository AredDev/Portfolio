// src/pages/admin/AdminDashboard.jsx
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { ref, onValue } from "firebase/database";
import {
  LayoutDashboard,
  FolderKanban,
  GraduationCap,
  Settings,
  ExternalLink,
  LogOut,
  Users,
  CalendarDays,
  Heart,
  Layers,
  Menu,
  X,
  Wifi,
  WifiOff,
  AlertCircle,
  Loader2,
  Eye,
  EyeOff,
  BarChart3,
  Clock,
  CheckCircle2,
  ArrowUpRight,
} from "lucide-react";
import { auth, database } from "../../firebase";
import {
  subscribeVisits,
  subscribeDailyVisits,
  subscribeLikes,
  subscribeProjects,
  subscribeSkills,
  subscribeAcademic,
  subscribeProfile,
  getLocalDateKey,
} from "../../services/portfolioService";
import { resolveProjectImage } from "../../data/defaultPortfolioData";
import ProjectsManager from "./components/ProjectsManager";
import SkillsAcademicManager from "./components/SkillsAcademicManager";
import ProfileSettingsManager from "./components/ProfileSettingsManager";

const NAV_ITEMS = [
  { id: "stats", label: "Statistiques", icon: LayoutDashboard, number: "01" },
  { id: "projects", label: "Projets", icon: FolderKanban, number: "02" },
  { id: "skills-academic", label: "Compétences & Parcours", icon: GraduationCap, number: "03" },
  { id: "profile", label: "Paramètres & Contact", icon: Settings, number: "04" },
];

function formatDateTime(timestamp) {
  if (!timestamp) return "Date inconnue";
  try {
    return new Intl.DateTimeFormat("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(timestamp));
  } catch {
    return "Date inconnue";
  }
}

function formatShortDay(dateKey) {
  try {
    const [year, month, day] = dateKey.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short" }).format(date);
  } catch {
    return dateKey;
  }
}

const AdminDashboard = () => {
  const navigate = useNavigate();
  const user = auth.currentUser;

  const [activeTab, setActiveTab] = useState("stats");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [chartRange, setChartRange] = useState(7); // 7 | 14 jours

  // Firebase realtime states
  const [isConnected, setIsConnected] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [visitsState, setVisitsState] = useState({ total: 0, nestedDaily: null });
  const [dailyVisitsMap, setDailyVisitsMap] = useState({});
  const [likesMap, setLikesMap] = useState({});
  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [academic, setAcademic] = useState([]);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    let active = true;
    const loadedFlags = {
      visits: false,
      daily: false,
      likes: false,
      projects: false,
    };

    const markLoaded = (key) => {
      loadedFlags[key] = true;
      if (
        active &&
        loadedFlags.visits &&
        loadedFlags.daily &&
        loadedFlags.likes &&
        loadedFlags.projects
      ) {
        setLoading(false);
      }
    };

    const handleErr = (nodeLabel) => (err) => {
      if (!active) return;
      console.error(`Erreur Firebase Dashboard (${nodeLabel}) :`, err);
      const isPermissionDenied =
        err?.code === "PERMISSION_DENIED" ||
        String(err?.message || "").toLowerCase().includes("permission_denied");
      setError(
        isPermissionDenied
          ? `Accès refusé par les règles Firebase Realtime Database (nœud "${nodeLabel}"). Mettez à jour vos règles Firebase pour autoriser la lecture/écriture.`
          : `Certaines données Firebase (${nodeLabel}) n'ont pas pu être chargées. Vérifiez votre connexion.`
      );
      setLoading(false);
    };

    // Indicateur de connexion temps réel Firebase
    const connectedRef = ref(database, ".info/connected");
    const unsubConnected = onValue(connectedRef, (snap) => {
      if (active) setIsConnected(Boolean(snap.val()));
    });

    const unsubVisits = subscribeVisits(
      (data) => {
        if (!active) return;
        setVisitsState(data);
        markLoaded("visits");
      },
      handleErr("visits")
    );

    const unsubDaily = subscribeDailyVisits(
      (data) => {
        if (!active) return;
        setDailyVisitsMap(data);
        markLoaded("daily");
      },
      handleErr("visitsDaily")
    );

    const unsubLikes = subscribeLikes(
      (data) => {
        if (!active) return;
        setLikesMap(data);
        markLoaded("likes");
      },
      handleErr("likes")
    );

    const unsubProjects = subscribeProjects(
      (data) => {
        if (!active) return;
        setProjects(data);
        markLoaded("projects");
      },
      handleErr("projects")
    );

    const unsubSkills = subscribeSkills(
      (data) => {
        if (active) setSkills(data);
      },
      () => {}
    );

    const unsubAcademic = subscribeAcademic(
      (data) => {
        if (active) setAcademic(data);
      },
      () => {}
    );

    const unsubProfile = subscribeProfile(
      (data) => {
        if (active) setProfile(data);
      },
      () => {}
    );

    return () => {
      active = false;
      unsubConnected();
      unsubVisits();
      unsubDaily();
      unsubLikes();
      unsubProjects();
      unsubSkills();
      unsubAcademic();
      unsubProfile();
    };
  }, []);

  // Fusion des visites quotidiennes (supporte visitsDaily/YYYY-MM-DD et visits/daily/YYYY-MM-DD)
  const mergedDailyVisits = useMemo(() => {
    const merged = { ...(visitsState.nestedDaily || {}), ...(dailyVisitsMap || {}) };
    return merged;
  }, [visitsState.nestedDaily, dailyVisitsMap]);

  const todayKey = getLocalDateKey();
  const todayVisitsRaw = mergedDailyVisits[todayKey];
  const hasTodayData = typeof todayVisitsRaw === "number";
  const todayVisits = hasTodayData ? todayVisitsRaw : 0;

  const totalLikes = useMemo(() => {
    return Object.values(likesMap).reduce((sum, val) => {
      return sum + (typeof val === "number" && Number.isFinite(val) ? val : 0);
    }, 0);
  }, [likesMap]);

  const publishedProjectsCount = useMemo(
    () => projects.filter((p) => p.visible !== false).length,
    [projects]
  );

  const hiddenProjectsCount = projects.length - publishedProjectsCount;

  // Données continues des N derniers jours (7j ou 14j) pour un graphique équilibré
  const dailyChartData = useMemo(() => {
    const days = [];
    const today = new Date();
    for (let i = chartRange - 1; i >= 0; i -= 1) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      const key = getLocalDateKey(d);
      const val =
        typeof mergedDailyVisits[key] === "number" && Number.isFinite(mergedDailyVisits[key])
          ? mergedDailyVisits[key]
          : 0;
      days.push([key, val]);
    }

    const totalPeriod = days.reduce((sum, [, val]) => sum + val, 0);
    const maxVal = days.reduce((max, [, val]) => Math.max(max, val), 0);
    const avgVal = days.length > 0 ? (totalPeriod / days.length).toFixed(1) : "0";
    const hasAnyData = totalPeriod > 0;
    const scaleMax = Math.max(4, Math.ceil(maxVal / 2) * 2);

    return { entries: days, maxVal, scaleMax, totalPeriod, avgVal, hasAnyData };
  }, [mergedDailyVisits, chartRange]);

  // Projets récemment modifiés
  const recentProjects = useMemo(() => {
    return [...projects]
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
      .slice(0, 5);
  }, [projects]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await signOut(auth);
      navigate("/admin/login", { replace: true });
    } catch (err) {
      console.error("Erreur lors de la déconnexion :", err);
      setError("Impossible de vous déconnecter pour le moment.");
      setLoggingOut(false);
    }
  };

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  const currentNav = NAV_ITEMS.find((item) => item.id === activeTab) || NAV_ITEMS[0];

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="px-6 py-6 border-b border-white/10 flex items-center justify-between">
        <div>
          <div className="text-3xl font-bold tracking-tight leading-none">
            dera<span className="text-[#FF4E00]">.</span>
          </div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-neutral-500 mt-1.5">
            Administration
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-2 rounded-full border border-white/10 text-neutral-400 hover:text-white"
          aria-label="Fermer le menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectTab(item.id)}
              className={`w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-[#FF4E00] text-white shadow-lg shadow-[#FF4E00]/20"
                  : "text-neutral-400 hover:text-white hover:bg-white/[0.05]"
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              <span
                className={`text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-full ${
                  isActive ? "bg-black/25 text-white" : "bg-white/5 text-neutral-500"
                }`}
              >
                {item.number}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Account + Bottom Actions */}
      <div className="p-4 border-t border-white/10 space-y-3">
        {/* Account info */}
        <div className="rounded-2xl bg-white/[0.03] border border-white/10 px-4 py-3">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[10px] uppercase tracking-wider font-semibold text-[#FF4E00]">
              Administrateur
            </span>
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-medium ${
                isConnected ? "text-emerald-400" : "text-amber-400"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isConnected ? "bg-emerald-400" : "bg-amber-400"
                }`}
              />
              {isConnected ? "En ligne" : "Hors ligne"}
            </span>
          </div>
          <p className="text-xs text-neutral-200 font-medium truncate" title={user?.email || ""}>
            {user?.email || "Compte administrateur"}
          </p>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-neutral-200 hover:text-white border border-white/15 hover:border-white/40 rounded-full py-2.5 px-3 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Voir le site</span>
          </a>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-neutral-200 hover:text-white bg-white/10 hover:bg-red-600/80 rounded-full py-2.5 px-3 transition-colors disabled:opacity-50"
          >
            {loggingOut ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <LogOut className="w-3.5 h-3.5" />
            )}
            <span>Quitter</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#040404] text-white flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-72 lg:fixed lg:inset-y-0 bg-[#0a0a0a] border-r border-white/10 z-30">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#0a0a0a] border-r border-white/10 h-full z-10">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-72 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 bg-[#040404]/90 backdrop-blur-md border-b border-white/10 px-4 sm:px-6 lg:px-10 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-white/15 text-neutral-300 hover:text-white"
              aria-label="Ouvrir le menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#FF4E00]">{currentNav.number}</span>
                <h1 className="text-lg sm:text-xl font-bold tracking-tight truncate">
                  {currentNav.label}
                </h1>
              </div>
              <p className="text-xs text-neutral-500 hidden sm:block">
                Gestion en temps réel du portfolio dera.
              </p>
            </div>
          </div>

          {/* Firebase Connection Pill */}
          <div
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-medium shrink-0 ${
              isConnected
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                : "border-amber-500/30 bg-amber-500/10 text-amber-300"
            }`}
          >
            {isConnected ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">
              {isConnected ? "Firebase connecté" : "Connexion interrompue"}
            </span>
          </div>
        </header>

        {/* Main View */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 w-full">
          {error && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3.5 text-sm text-red-200"
            >
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <div className="flex-1">{error}</div>
              <button
                type="button"
                onClick={() => setError("")}
                className="text-red-300 hover:text-white"
                aria-label="Fermer l'alerte"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* ONGLET 1 : STATISTIQUES */}
          {activeTab === "stats" && (
            <div className="space-y-8">
              {/* KPI Grid */}
              <section aria-label="Indicateurs clés">
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
                  {/* KPI 1 : Total Visiteurs */}
                  <div className="bg-[#0d0d0d] border border-white/10 rounded-3xl p-6 hover:border-white/20 transition-colors">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                        Total visiteurs
                      </span>
                      <div className="w-10 h-10 rounded-2xl bg-[#FF4E00]/15 border border-[#FF4E00]/30 text-[#FF4E00] flex items-center justify-center">
                        <Users className="w-5 h-5" />
                      </div>
                    </div>
                    <div className="text-3xl sm:text-4xl font-bold tracking-tight">
                      {loading ? (
                        <Loader2 className="w-6 h-6 animate-spin text-neutral-500" />
                      ) : (
                        visitsState.total.toLocaleString("fr-FR")
                      )}
                    </div>
                    <p className="text-xs text-neutral-500 mt-2">
                      Compteur cumulé Firebase (visits)
                    </p>
                  </div>

                  {/* KPI 2 : Visites du jour */}
                  <div className="bg-[#0d0d0d] border border-white/10 rounded-3xl p-6 hover:border-white/20 transition-colors">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                        Visites du jour
                      </span>
                      <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 text-white flex items-center justify-center">
                        <CalendarDays className="w-5 h-5" />
                      </div>
                    </div>
                    <div className="text-3xl sm:text-4xl font-bold tracking-tight">
                      {loading ? (
                        <Loader2 className="w-6 h-6 animate-spin text-neutral-500" />
                      ) : (
                        todayVisits.toLocaleString("fr-FR")
                      )}
                    </div>
                    <p className="text-xs text-neutral-500 mt-2">
                      {hasTodayData
                        ? `Date locale : ${todayKey}`
                        : `Aucune visite enregistrée (${todayKey})`}
                    </p>
                  </div>

                  {/* KPI 3 : Total Likes */}
                  <div className="bg-[#0d0d0d] border border-white/10 rounded-3xl p-6 hover:border-white/20 transition-colors">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                        Total des likes
                      </span>
                      <div className="w-10 h-10 rounded-2xl bg-[#FF4E00]/15 border border-[#FF4E00]/30 text-[#FF4E00] flex items-center justify-center">
                        <Heart className="w-5 h-5" />
                      </div>
                    </div>
                    <div className="text-3xl sm:text-4xl font-bold tracking-tight">
                      {loading ? (
                        <Loader2 className="w-6 h-6 animate-spin text-neutral-500" />
                      ) : (
                        totalLikes.toLocaleString("fr-FR")
                      )}
                    </div>
                    <p className="text-xs text-neutral-500 mt-2">
                      Cumul sur {Object.keys(likesMap).length} projet(s) liké(s)
                    </p>
                  </div>

                  {/* KPI 4 : Projets publiés */}
                  <div className="bg-[#0d0d0d] border border-white/10 rounded-3xl p-6 hover:border-white/20 transition-colors">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                        Projets publiés
                      </span>
                      <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 text-white flex items-center justify-center">
                        <Layers className="w-5 h-5" />
                      </div>
                    </div>
                    <div className="text-3xl sm:text-4xl font-bold tracking-tight">
                      {loading ? (
                        <Loader2 className="w-6 h-6 animate-spin text-neutral-500" />
                      ) : (
                        publishedProjectsCount
                      )}
                    </div>
                    <p className="text-xs text-neutral-500 mt-2">
                      {projects.length === 0
                        ? "Aucun projet encore importé"
                        : `${hiddenProjectsCount} masqué(s) sur ${projects.length} au total`}
                    </p>
                  </div>
                </div>
              </section>

              {/* Charts & Publication Status */}
              <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Graphique des visites quotidiennes */}
                <div className="lg:col-span-2 bg-[#0d0d0d] border border-white/10 rounded-3xl p-6 flex flex-col justify-between">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div>
                      <h2 className="text-base font-bold flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-[#FF4E00]" />
                        <span>Visites quotidiennes</span>
                      </h2>
                      <p className="text-xs text-neutral-500 mt-1">
                        1 visite comptabilisée par appareil toutes les 24h
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 bg-black/70 border border-white/10 rounded-full p-1 self-start sm:self-auto">
                      {[7, 14].map((daysCount) => (
                        <button
                          key={daysCount}
                          type="button"
                          onClick={() => setChartRange(daysCount)}
                          className={`text-xs font-semibold px-3.5 py-1 rounded-full transition-colors ${
                            chartRange === daysCount
                              ? "bg-[#FF4E00] text-white"
                              : "text-neutral-400 hover:text-white"
                          }`}
                        >
                          {daysCount} jours
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Mini KPIs de la période */}
                  <div className="grid grid-cols-3 gap-3 mb-6">
                    <div className="rounded-2xl bg-black/50 border border-white/10 px-4 py-2.5">
                      <span className="text-[10px] uppercase tracking-wider text-neutral-500 block">
                        Total ({chartRange}j)
                      </span>
                      <span className="text-lg font-bold text-white">
                        {dailyChartData.totalPeriod}
                      </span>
                    </div>
                    <div className="rounded-2xl bg-black/50 border border-white/10 px-4 py-2.5">
                      <span className="text-[10px] uppercase tracking-wider text-neutral-500 block">
                        Moyenne / jour
                      </span>
                      <span className="text-lg font-bold text-white">
                        {dailyChartData.avgVal}
                      </span>
                    </div>
                    <div className="rounded-2xl bg-black/50 border border-white/10 px-4 py-2.5">
                      <span className="text-[10px] uppercase tracking-wider text-neutral-500 block">
                        Pic journalier
                      </span>
                      <span className="text-lg font-bold text-[#FF4E00]">
                        {dailyChartData.maxVal}
                      </span>
                    </div>
                  </div>

                  {!dailyChartData.hasAnyData ? (
                    <div className="h-56 rounded-2xl border border-dashed border-white/10 bg-black/40 flex flex-col items-center justify-center text-center px-6">
                      <BarChart3 className="w-8 h-8 text-neutral-600 mb-3" />
                      <p className="text-sm font-medium text-neutral-300">
                        Aucune visite enregistrée sur les {chartRange} derniers jours
                      </p>
                      <p className="text-xs text-neutral-500 mt-1 max-w-md">
                        Les barres apparaîtront automatiquement dès les prochaines visites sur le portfolio public.
                      </p>
                    </div>
                  ) : (
                    <div className="relative h-60 flex flex-col justify-end pt-6">
                      {/* Grille horizontale + échelle Y */}
                      <div className="pointer-events-none absolute inset-x-0 top-6 bottom-7 flex flex-col justify-between">
                        {[dailyChartData.scaleMax, Math.round(dailyChartData.scaleMax / 2), 0].map(
                          (tick, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                              <span className="w-6 text-right text-[10px] text-neutral-600 font-medium">
                                {tick}
                              </span>
                              <div className="flex-1 border-t border-dashed border-white/10" />
                            </div>
                          )
                        )}
                      </div>

                      {/* Colonnes de barres */}
                      <div className="relative z-10 pl-8 h-full flex items-end gap-1.5 sm:gap-2.5">
                        {dailyChartData.entries.map(([dateKey, count]) => {
                          const heightPct =
                            count > 0
                              ? Math.max(8, Math.round((count / dailyChartData.scaleMax) * 100))
                              : 3;
                          const isToday = dateKey === todayKey;

                          return (
                            <div
                              key={dateKey}
                              className="flex-1 min-w-0 h-full flex flex-col items-center justify-end group"
                            >
                              <div className="relative w-full flex-1 flex flex-col items-center justify-end pb-1">
                                {/* Valeur au-dessus de la barre */}
                                <span
                                  className={`text-[11px] font-bold mb-1.5 transition-opacity ${
                                    count > 0
                                      ? isToday
                                        ? "text-[#FF4E00]"
                                        : "text-neutral-200"
                                      : "text-neutral-700 opacity-0 group-hover:opacity-100"
                                  }`}
                                >
                                  {count}
                                </span>

                                {/* Barre */}
                                <div className="w-full max-w-[34px] h-full flex items-end">
                                  <div
                                    className={`w-full rounded-t-xl transition-all duration-300 ${
                                      count === 0
                                        ? "bg-white/[0.06] group-hover:bg-white/15"
                                        : isToday
                                        ? "bg-gradient-to-t from-[#c93d00] via-[#FF4E00] to-[#ff7a3d] shadow-[0_0_20px_rgba(255,78,0,0.35)]"
                                        : "bg-gradient-to-t from-[#7c2500] to-[#FF4E00]/80 group-hover:to-[#FF4E00]"
                                    }`}
                                    style={{ height: `${heightPct}%` }}
                                    title={`${dateKey} : ${count} visite(s)`}
                                  />
                                </div>
                              </div>

                              {/* Date */}
                              <span
                                className={`text-[10px] mt-1.5 truncate max-w-full ${
                                  isToday ? "text-white font-semibold" : "text-neutral-500"
                                }`}
                              >
                                {formatShortDay(dateKey)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* État de publication */}
                <div className="bg-[#0d0d0d] border border-white/10 rounded-3xl p-6 flex flex-col justify-between">
                  <div>
                    <h2 className="text-base font-bold mb-1">État de publication</h2>
                    <p className="text-xs text-neutral-500 mb-6">
                      Synchronisation des nœuds Firebase Realtime Database
                    </p>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3.5 rounded-2xl bg-black/50 border border-white/10">
                        <span className="text-xs text-neutral-300">Projets Firebase</span>
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                            projects.length > 0 ? "text-emerald-400" : "text-neutral-500"
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {projects.length > 0 ? `${publishedProjectsCount} publiés` : "Vide"}
                        </span>
                      </div>

                      <div className="flex items-center justify-between p-3.5 rounded-2xl bg-black/50 border border-white/10">
                        <span className="text-xs text-neutral-300">Compétences</span>
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                            skills.length > 0 ? "text-emerald-400" : "text-neutral-500"
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {skills.length > 0 ? `${skills.length} catégories` : "Vide"}
                        </span>
                      </div>

                      <div className="flex items-center justify-between p-3.5 rounded-2xl bg-black/50 border border-white/10">
                        <span className="text-xs text-neutral-300">Parcours académique</span>
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                            academic.length > 0 ? "text-emerald-400" : "text-neutral-500"
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {academic.length > 0 ? `${academic.length} étapes` : "Vide"}
                        </span>
                      </div>

                      <div className="flex items-center justify-between p-3.5 rounded-2xl bg-black/50 border border-white/10">
                        <span className="text-xs text-neutral-300">Profil & Contact</span>
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                            profile ? "text-emerald-400" : "text-neutral-500"
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {profile ? "Configuré" : "Non initialisé"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectTab("projects")}
                    className="mt-6 w-full inline-flex items-center justify-center gap-2 text-xs font-semibold border border-white/15 hover:border-[#FF4E00] hover:text-[#FF4E00] rounded-full py-2.5 px-4 transition-colors"
                  >
                    <span>Gérer les projets</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </section>

              {/* Projets récemment modifiés */}
              <section className="bg-[#0d0d0d] border border-white/10 rounded-3xl p-6">
                <div className="flex items-center justify-between gap-4 mb-5">
                  <div>
                    <h2 className="text-base font-bold flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#FF4E00]" />
                      <span>Projets récemment modifiés</span>
                    </h2>
                    <p className="text-xs text-neutral-500 mt-1">
                      Dernières mises à jour enregistrées dans le nœud Firebase projects
                    </p>
                  </div>
                </div>

                {recentProjects.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-white/10 bg-black/40 py-10 px-6 text-center">
                    <FolderKanban className="w-8 h-8 text-neutral-600 mx-auto mb-3" />
                    <p className="text-sm font-medium text-neutral-300">
                      Aucun projet enregistré dans Firebase pour l&apos;instant
                    </p>
                    <p className="text-xs text-neutral-500 mt-1">
                      Vous pourrez importer vos 12 projets existants en un clic depuis le gestionnaire de projets (Étape 4).
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-white/10">
                    {recentProjects.map((project) => (
                      <div
                        key={project.id}
                        className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 overflow-hidden shrink-0 flex items-center justify-center">
                            <img
                              src={resolveProjectImage(project)}
                              alt={project.nameFr}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-white truncate">
                              {project.nameFr || `Projet #${project.id}`}
                            </p>
                            <p className="text-xs text-neutral-500 truncate">
                              {project.categoryFr || "Sans catégorie"} • Modifié le{" "}
                              {formatDateTime(project.updatedAt)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <span className="inline-flex items-center gap-1 text-xs text-neutral-400">
                            <Heart className="w-3.5 h-3.5 text-[#FF4E00]" />
                            {likesMap[project.id] || 0}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full border ${
                              project.visible !== false
                                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                                : "border-white/10 bg-white/5 text-neutral-400"
                            }`}
                          >
                            {project.visible !== false ? (
                              <>
                                <Eye className="w-3 h-3" />
                                Visible
                              </>
                            ) : (
                              <>
                                <EyeOff className="w-3 h-3" />
                                Masqué
                              </>
                            )}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* ONGLET 2 : PROJETS (Étape 4) */}
          {activeTab === "projects" && (
            <ProjectsManager projects={projects} likesMap={likesMap} />
          )}

          {/* ONGLET 3 : COMPÉTENCES & PARCOURS (Étape 5) */}
          {activeTab === "skills-academic" && (
            <SkillsAcademicManager skills={skills} academic={academic} />
          )}

          {/* ONGLET 4 : PARAMÈTRES & CONTACT (Étape 6) */}
          {activeTab === "profile" && (
            <ProfileSettingsManager
              profile={profile}
              projects={projects}
              skills={skills}
              academic={academic}
            />
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
