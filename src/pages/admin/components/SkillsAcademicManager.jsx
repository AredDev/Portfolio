// src/pages/admin/components/SkillsAcademicManager.jsx
import { useMemo, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Download,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Code2,
  GraduationCap,
  Check,
} from "lucide-react";
import {
  saveSkillCategory,
  deleteSkillCategory,
  saveAllSkills,
  saveAcademicItem,
  deleteAcademicItem,
  saveAllAcademic,
} from "../../../services/portfolioService";
import { DEFAULT_SKILLS, DEFAULT_ACADEMIC } from "../../../data/defaultPortfolioData";

const EMPTY_SKILL_FORM = {
  id: "",
  badgeLetter: "",
  categoryFr: "",
  categoryEn: "",
  skills: [],
  order: 0,
};

const EMPTY_ACADEMIC_FORM = {
  id: "",
  year: "",
  degreeFr: "",
  degreeEn: "",
  institutionFr: "ÉCOLE NATIONALE D'INFORMATIQUE",
  institutionEn: "NATIONAL SCHOOL OF COMPUTER SCIENCE (ENI)",
  descriptionFr: "",
  descriptionEn: "",
  order: 0,
};

const SkillsAcademicManager = ({ skills = [], academic = [] }) => {
  const [section, setSection] = useState("skills"); // "skills" | "academic"
  const [previewLang, setPreviewLang] = useState("FR");
  const [toast, setToast] = useState(null);
  const [busyId, setBusyId] = useState(null);

  // --- SKILLS STATE ---
  const [skillModalOpen, setSkillModalOpen] = useState(false);
  const [skillEditing, setSkillEditing] = useState(false);
  const [skillForm, setSkillForm] = useState(EMPTY_SKILL_FORM);
  const [skillFormError, setSkillFormError] = useState("");
  const [skillSaving, setSkillSaving] = useState(false);
  const [newSkillText, setNewSkillText] = useState("");
  const [editingSkillIdx, setEditingSkillIdx] = useState(null);
  const [quickAddMap, setQuickAddMap] = useState({});
  const [skillToDelete, setSkillToDelete] = useState(null);
  const [showInitSkillsModal, setShowInitSkillsModal] = useState(false);

  // --- ACADEMIC STATE ---
  const [academicModalOpen, setAcademicModalOpen] = useState(false);
  const [academicEditing, setAcademicEditing] = useState(false);
  const [academicForm, setAcademicForm] = useState(EMPTY_ACADEMIC_FORM);
  const [academicFormError, setAcademicFormError] = useState("");
  const [academicSaving, setAcademicSaving] = useState(false);
  const [academicToDelete, setAcademicToDelete] = useState(null);
  const [showInitAcademicModal, setShowInitAcademicModal] = useState(false);

  const [deleting, setDeleting] = useState(false);
  const [initializing, setInitializing] = useState(false);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  };

  const sortedSkills = useMemo(
    () => [...skills].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [skills]
  );

  const sortedAcademic = useMemo(
    () => [...academic].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [academic]
  );

  // ==========================================================================
  // HANDLERS COMPÉTENCES
  // ==========================================================================

  const openCreateSkillModal = () => {
    setSkillEditing(false);
    setSkillFormError("");
    setNewSkillText("");
    setEditingSkillIdx(null);
    setSkillForm({
      ...EMPTY_SKILL_FORM,
      order: sortedSkills.length,
    });
    setSkillModalOpen(true);
  };

  const openEditSkillModal = (category) => {
    setSkillEditing(true);
    setSkillFormError("");
    setNewSkillText("");
    setEditingSkillIdx(null);
    setSkillForm({
      id: category.id,
      badgeLetter: category.badgeLetter || "",
      categoryFr: category.categoryFr || "",
      categoryEn: category.categoryEn || "",
      skills: Array.isArray(category.skills) ? [...category.skills] : [],
      order: typeof category.order === "number" ? category.order : 0,
    });
    setSkillModalOpen(true);
  };

  const handleAddOrUpdateSkillItemInForm = () => {
    const val = newSkillText.trim();
    if (!val) return;
    if (editingSkillIdx !== null) {
      setSkillForm((prev) => {
        const next = [...prev.skills];
        next[editingSkillIdx] = val;
        return { ...prev, skills: next };
      });
      setEditingSkillIdx(null);
      setNewSkillText("");
      return;
    }
    if (skillForm.skills.some((s) => s.toLowerCase() === val.toLowerCase())) {
      setNewSkillText("");
      return;
    }
    setSkillForm((prev) => ({ ...prev, skills: [...prev.skills, val] }));
    setNewSkillText("");
  };

  const moveSkillInForm = (idx, dir) => {
    setSkillForm((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.skills.length) return prev;
      const next = [...prev.skills];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, skills: next };
    });
  };

  const removeSkillInForm = (idx) => {
    setSkillForm((prev) => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== idx),
    }));
    if (editingSkillIdx === idx) {
      setEditingSkillIdx(null);
      setNewSkillText("");
    }
  };

  const handleSaveSkillCategory = async (e) => {
    e.preventDefault();
    if (skillSaving) return;
    setSkillFormError("");

    if (!skillForm.categoryFr.trim()) {
      setSkillFormError("Le nom français de la catégorie est obligatoire.");
      return;
    }

    setSkillSaving(true);
    try {
      const id = skillEditing ? skillForm.id : `skill_${Date.now()}`;
      const letter = (skillForm.badgeLetter || skillForm.categoryFr.trim().charAt(0)).toUpperCase().slice(0, 2);
      await saveSkillCategory({
        ...skillForm,
        id,
        badgeLetter: letter,
        categoryFr: skillForm.categoryFr.trim(),
        categoryEn: (skillForm.categoryEn || skillForm.categoryFr).trim(),
        order: Number.isFinite(Number(skillForm.order)) ? Number(skillForm.order) : 0,
      });
      setSkillModalOpen(false);
      showToast(
        "success",
        skillEditing ? "Catégorie mise à jour." : "Nouvelle catégorie ajoutée."
      );
    } catch (err) {
      setSkillFormError(err.message);
    } finally {
      setSkillSaving(false);
    }
  };

  const handleQuickAddSkill = async (category) => {
    const val = (quickAddMap[category.id] || "").trim();
    if (!val) return;
    if ((category.skills || []).some((s) => s.toLowerCase() === val.toLowerCase())) {
      setQuickAddMap((prev) => ({ ...prev, [category.id]: "" }));
      return;
    }
    setBusyId(category.id);
    try {
      await saveSkillCategory({
        ...category,
        skills: [...(category.skills || []), val],
      });
      setQuickAddMap((prev) => ({ ...prev, [category.id]: "" }));
    } catch (err) {
      showToast("error", err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleQuickRemoveSkill = async (category, skillIndex) => {
    setBusyId(category.id);
    try {
      await saveSkillCategory({
        ...category,
        skills: (category.skills || []).filter((_, i) => i !== skillIndex),
      });
    } catch (err) {
      showToast("error", err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleMoveSkillCategory = async (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= sortedSkills.length) return;
    const reordered = [...sortedSkills];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    setBusyId(sortedSkills[index].id);
    try {
      await saveAllSkills(reordered.map((cat, idx) => ({ ...cat, order: idx })));
    } catch (err) {
      showToast("error", err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDeleteSkillCategory = async () => {
    if (!skillToDelete || deleting) return;
    setDeleting(true);
    try {
      await deleteSkillCategory(skillToDelete.id);
      showToast("success", `Catégorie « ${skillToDelete.categoryFr} » supprimée.`);
      setSkillToDelete(null);
    } catch (err) {
      showToast("error", err.message);
    } finally {
      setDeleting(false);
    }
  };

  const handleConfirmInitSkills = async () => {
    if (initializing) return;
    if (skills.length > 0) {
      setShowInitSkillsModal(false);
      showToast("error", "Des compétences existent déjà dans Firebase. Initialisation annulée.");
      return;
    }
    setInitializing(true);
    try {
      await saveAllSkills(DEFAULT_SKILLS);
      setShowInitSkillsModal(false);
      showToast("success", "6 catégories de compétences initiales importées dans Firebase.");
    } catch (err) {
      showToast("error", err.message);
    } finally {
      setInitializing(false);
    }
  };

  // ==========================================================================
  // HANDLERS PARCOURS ACADÉMIQUE
  // ==========================================================================

  const openCreateAcademicModal = () => {
    setAcademicEditing(false);
    setAcademicFormError("");
    setAcademicForm({
      ...EMPTY_ACADEMIC_FORM,
      order: sortedAcademic.length,
    });
    setAcademicModalOpen(true);
  };

  const openEditAcademicModal = (item) => {
    setAcademicEditing(true);
    setAcademicFormError("");
    setAcademicForm({
      id: item.id,
      year: item.year || "",
      degreeFr: item.degreeFr || "",
      degreeEn: item.degreeEn || "",
      institutionFr: item.institutionFr || "",
      institutionEn: item.institutionEn || "",
      descriptionFr: item.descriptionFr || "",
      descriptionEn: item.descriptionEn || "",
      order: typeof item.order === "number" ? item.order : 0,
    });
    setAcademicModalOpen(true);
  };

  const handleSaveAcademic = async (e) => {
    e.preventDefault();
    if (academicSaving) return;
    setAcademicFormError("");

    if (!academicForm.year.trim() || !academicForm.degreeFr.trim()) {
      setAcademicFormError("L'année et le diplôme français sont obligatoires.");
      return;
    }

    setAcademicSaving(true);
    try {
      const id = academicEditing ? academicForm.id : `academic_${Date.now()}`;
      await saveAcademicItem({
        ...academicForm,
        id,
        year: academicForm.year.trim(),
        degreeFr: academicForm.degreeFr.trim(),
        degreeEn: (academicForm.degreeEn || academicForm.degreeFr).trim(),
        institutionFr: academicForm.institutionFr.trim(),
        institutionEn: (academicForm.institutionEn || academicForm.institutionFr).trim(),
        descriptionFr: academicForm.descriptionFr.trim(),
        descriptionEn: (academicForm.descriptionEn || academicForm.descriptionFr).trim(),
        order: Number.isFinite(Number(academicForm.order)) ? Number(academicForm.order) : 0,
      });
      setAcademicModalOpen(false);
      showToast(
        "success",
        academicEditing ? "Étape académique mise à jour." : "Nouvelle étape académique ajoutée."
      );
    } catch (err) {
      setAcademicFormError(err.message);
    } finally {
      setAcademicSaving(false);
    }
  };

  const handleMoveAcademic = async (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= sortedAcademic.length) return;
    const reordered = [...sortedAcademic];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    setBusyId(sortedAcademic[index].id);
    try {
      await saveAllAcademic(reordered.map((item, idx) => ({ ...item, order: idx })));
    } catch (err) {
      showToast("error", err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDeleteAcademic = async () => {
    if (!academicToDelete || deleting) return;
    setDeleting(true);
    try {
      await deleteAcademicItem(academicToDelete.id);
      showToast("success", `Étape « ${academicToDelete.year} » supprimée.`);
      setAcademicToDelete(null);
    } catch (err) {
      showToast("error", err.message);
    } finally {
      setDeleting(false);
    }
  };

  const handleConfirmInitAcademic = async () => {
    if (initializing) return;
    if (academic.length > 0) {
      setShowInitAcademicModal(false);
      showToast("error", "Un parcours existe déjà dans Firebase. Initialisation annulée.");
      return;
    }
    setInitializing(true);
    try {
      await saveAllAcademic(DEFAULT_ACADEMIC);
      setShowInitAcademicModal(false);
      showToast("success", "5 étapes du parcours académique importées dans Firebase.");
    } catch (err) {
      showToast("error", err.message);
    } finally {
      setInitializing(false);
    }
  };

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

      {/* Section Switcher */}
      <div className="bg-[#0d0d0d] border border-white/10 rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSection("skills")}
            className={`inline-flex items-center gap-2 text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-full transition-colors ${
              section === "skills"
                ? "bg-[#FF4E00] text-white"
                : "bg-white/5 text-neutral-400 hover:text-white"
            }`}
          >
            <Code2 className="w-4 h-4" />
            <span>Compétences ({skills.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setSection("academic")}
            className={`inline-flex items-center gap-2 text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-full transition-colors ${
              section === "academic"
                ? "bg-[#FF4E00] text-white"
                : "bg-white/5 text-neutral-400 hover:text-white"
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Parcours académique ({academic.length})</span>
          </button>
        </div>

        {/* Lang preview toggle */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-neutral-500">Aperçu :</span>
          {["FR", "EN"].map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setPreviewLang(lang)}
              className={`px-3 py-1 rounded-full font-semibold border transition-colors ${
                previewLang === lang
                  ? "bg-white text-black border-white"
                  : "border-white/15 text-neutral-400 hover:text-white"
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>

      {/* =====================================================================
          SECTION A : COMPÉTENCES
      ===================================================================== */}
      {section === "skills" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-bold">Catégories de compétences</h2>
              <p className="text-xs text-neutral-500">
                Nœud Firebase : <code className="text-neutral-300">portfolio/skills</code>
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {skills.length === 0 && (
                <button
                  type="button"
                  onClick={() => setShowInitSkillsModal(true)}
                  className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold border border-[#FF4E00]/50 bg-[#FF4E00]/10 hover:bg-[#FF4E00]/20 text-[#FF4E00] rounded-full px-4 py-2.5 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Initialiser les compétences actuelles</span>
                </button>
              )}
              <button
                type="button"
                onClick={openCreateSkillModal}
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold bg-[#FF4E00] hover:bg-[#e04400] text-white rounded-full px-5 py-2.5 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Ajouter une catégorie</span>
              </button>
            </div>
          </div>

          {sortedSkills.length === 0 ? (
            <div className="bg-[#0d0d0d] border border-dashed border-white/15 rounded-3xl p-10 text-center">
              <Code2 className="w-9 h-9 text-neutral-600 mx-auto mb-3" />
              <p className="text-sm font-semibold text-white mb-1">
                Aucune compétence enregistrée dans Firebase
              </p>
              <p className="text-xs text-neutral-400 max-w-md mx-auto mb-5">
                Importez vos 6 catégories actuelles (Langages, Frontend, UI/UX, Backend, BDD, Versionning) en un clic.
              </p>
              <button
                type="button"
                onClick={() => setShowInitSkillsModal(true)}
                className="inline-flex items-center gap-2 text-sm font-semibold bg-[#FF4E00] hover:bg-[#e04400] text-white rounded-full px-6 py-2.5"
              >
                <Download className="w-4 h-4" />
                <span>Initialiser les compétences</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {sortedSkills.map((category, index) => {
                const isBusy = busyId === category.id;
                return (
                  <div
                    key={category.id}
                    className="bg-[#0d0d0d] border border-white/10 hover:border-white/20 rounded-3xl p-5 flex flex-col justify-between gap-4 transition-colors"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl border-2 border-[#FF4E00] text-[#FF4E00] font-bold flex items-center justify-center shrink-0">
                            {category.badgeLetter || category.categoryFr?.charAt(0) || "?"}
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-sm font-bold text-white truncate">
                              {previewLang === "FR" ? category.categoryFr : category.categoryEn}
                            </h3>
                            <p className="text-[11px] text-neutral-500 truncate">
                              {previewLang === "FR" ? category.categoryEn : category.categoryFr}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleMoveSkillCategory(index, -1)}
                            disabled={index === 0 || isBusy}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white disabled:opacity-30"
                            title="Monter"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveSkillCategory(index, 1)}
                            disabled={index === sortedSkills.length - 1 || isBusy}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white disabled:opacity-30"
                            title="Descendre"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditSkillModal(category)}
                            disabled={isBusy}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-[#FF4E00] text-neutral-300 hover:text-white"
                            title="Modifier la catégorie"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setSkillToDelete(category)}
                            disabled={isBusy}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-red-600/80 text-neutral-300 hover:text-white"
                            title="Supprimer la catégorie"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Badges compétences */}
                      <div className="flex flex-wrap gap-2">
                        {(category.skills || []).map((skill, sIdx) => (
                          <span
                            key={sIdx}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/70 border border-[#FF4E00]/40 text-xs text-neutral-200"
                          >
                            <span>{skill}</span>
                            <button
                              type="button"
                              onClick={() => handleQuickRemoveSkill(category, sIdx)}
                              disabled={isBusy}
                              className="text-neutral-500 hover:text-red-400"
                              aria-label={`Supprimer ${skill}`}
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Ajout rapide d'une compétence */}
                    <div className="flex gap-2 pt-3 border-t border-white/10">
                      <input
                        type="text"
                        value={quickAddMap[category.id] || ""}
                        onChange={(e) =>
                          setQuickAddMap((prev) => ({ ...prev, [category.id]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleQuickAddSkill(category);
                          }
                        }}
                        placeholder="Ajout rapide (ex: Docker)..."
                        className="flex-1 bg-black/70 border border-white/10 focus:border-[#FF4E00] rounded-full px-3.5 py-1.5 text-xs text-white outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleQuickAddSkill(category)}
                        disabled={isBusy}
                        className="p-2 rounded-full bg-white/10 hover:bg-[#FF4E00] text-white transition-colors"
                        title="Ajouter"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          SECTION B : PARCOURS ACADÉMIQUE
      ===================================================================== */}
      {section === "academic" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-bold">Parcours académique</h2>
              <p className="text-xs text-neutral-500">
                Nœud Firebase : <code className="text-neutral-300">portfolio/academic</code>
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {academic.length === 0 && (
                <button
                  type="button"
                  onClick={() => setShowInitAcademicModal(true)}
                  className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold border border-[#FF4E00]/50 bg-[#FF4E00]/10 hover:bg-[#FF4E00]/20 text-[#FF4E00] rounded-full px-4 py-2.5 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Initialiser le parcours actuel</span>
                </button>
              )}
              <button
                type="button"
                onClick={openCreateAcademicModal}
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold bg-[#FF4E00] hover:bg-[#e04400] text-white rounded-full px-5 py-2.5 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Ajouter une étape</span>
              </button>
            </div>
          </div>

          {sortedAcademic.length === 0 ? (
            <div className="bg-[#0d0d0d] border border-dashed border-white/15 rounded-3xl p-10 text-center">
              <GraduationCap className="w-9 h-9 text-neutral-600 mx-auto mb-3" />
              <p className="text-sm font-semibold text-white mb-1">
                Aucune étape académique enregistrée dans Firebase
              </p>
              <p className="text-xs text-neutral-400 max-w-md mx-auto mb-5">
                Importez vos 5 années à l&apos;ENI (2021-2022 à 2025-2026) en un clic.
              </p>
              <button
                type="button"
                onClick={() => setShowInitAcademicModal(true)}
                className="inline-flex items-center gap-2 text-sm font-semibold bg-[#FF4E00] hover:bg-[#e04400] text-white rounded-full px-6 py-2.5"
              >
                <Download className="w-4 h-4" />
                <span>Initialiser le parcours académique</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {sortedAcademic.map((item, index) => {
                const isBusy = busyId === item.id;
                return (
                  <div
                    key={item.id}
                    className="bg-[#0d0d0d] border border-white/10 hover:border-white/20 rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-[#FF4E00] bg-[#FF4E00]/10 border border-[#FF4E00]/30 px-3 py-0.5 rounded-full">
                          {item.year}
                        </span>
                        <span className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-0.5 rounded-full">
                          {previewLang === "FR" ? item.institutionFr : item.institutionEn}
                        </span>
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-white">
                        {previewLang === "FR" ? item.degreeFr : item.degreeEn}
                      </h3>
                      {(previewLang === "FR" ? item.descriptionFr : item.descriptionEn) && (
                        <p className="text-xs text-neutral-400">
                          {previewLang === "FR" ? item.descriptionFr : item.descriptionEn}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleMoveAcademic(index, -1)}
                        disabled={index === 0 || isBusy}
                        className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white disabled:opacity-30"
                        title="Monter"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveAcademic(index, 1)}
                        disabled={index === sortedAcademic.length - 1 || isBusy}
                        className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white disabled:opacity-30"
                        title="Descendre"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditAcademicModal(item)}
                        disabled={isBusy}
                        className="p-2 rounded-xl bg-white/5 hover:bg-[#FF4E00] text-neutral-200 hover:text-white"
                        title="Modifier"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setAcademicToDelete(item)}
                        disabled={isBusy}
                        className="p-2 rounded-xl bg-white/5 hover:bg-red-600/80 text-neutral-300 hover:text-white"
                        title="Supprimer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          MODAL CATÉGORIE COMPÉTENCE
      ===================================================================== */}
      {skillModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => !skillSaving && setSkillModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-xl max-h-[90vh] bg-[#0d0d0d] border border-white/15 rounded-3xl shadow-2xl flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-base font-bold">
                {skillEditing ? "Modifier la catégorie" : "Nouvelle catégorie de compétences"}
              </h3>
              <button
                type="button"
                onClick={() => !skillSaving && setSkillModalOpen(false)}
                className="p-1.5 text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSkillCategory} className="p-6 overflow-y-auto space-y-4">
              {skillFormError && (
                <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">
                  {skillFormError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-neutral-400 mb-1.5">Lettre badge</label>
                  <input
                    type="text"
                    maxLength={2}
                    value={skillForm.badgeLetter}
                    onChange={(e) => setSkillForm({ ...skillForm, badgeLetter: e.target.value })}
                    placeholder="Ex: F"
                    className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2.5 text-sm text-white uppercase outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-neutral-400 mb-1.5">Nom français *</label>
                  <input
                    type="text"
                    required
                    value={skillForm.categoryFr}
                    onChange={(e) => setSkillForm({ ...skillForm, categoryFr: e.target.value })}
                    placeholder="Ex: FRONTEND"
                    className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2.5 text-sm text-white outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-neutral-400 mb-1.5">Nom anglais</label>
                <input
                  type="text"
                  value={skillForm.categoryEn}
                  onChange={(e) => setSkillForm({ ...skillForm, categoryEn: e.target.value })}
                  placeholder="Ex: FRONTEND"
                  className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>

              {/* Compétences dans la catégorie */}
              <div className="space-y-2.5">
                <label className="block text-xs text-neutral-400">Compétences</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newSkillText}
                    onChange={(e) => setNewSkillText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddOrUpdateSkillItemInForm();
                      }
                    }}
                    placeholder="Ex: ReactJS, TailwindCSS..."
                    className="flex-1 bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2 text-sm text-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddOrUpdateSkillItemInForm}
                    className="px-4 py-2 rounded-2xl bg-white/10 hover:bg-[#FF4E00] text-xs font-semibold"
                  >
                    {editingSkillIdx !== null ? <Check className="w-4 h-4" /> : "Ajouter"}
                  </button>
                </div>

                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {skillForm.skills.map((sk, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-black/60 border border-white/10 text-xs"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSkillIdx(idx);
                          setNewSkillText(sk);
                        }}
                        className="text-left text-neutral-200 hover:text-white flex-1"
                        title="Cliquer pour modifier"
                      >
                        {sk}
                      </button>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveSkillInForm(idx, -1)}
                          disabled={idx === 0}
                          className="p-1 text-neutral-400 hover:text-white disabled:opacity-30"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSkillInForm(idx, 1)}
                          disabled={idx === skillForm.skills.length - 1}
                          className="p-1 text-neutral-400 hover:text-white disabled:opacity-30"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeSkillInForm(idx)}
                          className="p-1 text-neutral-400 hover:text-red-400"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setSkillModalOpen(false)}
                  disabled={skillSaving}
                  className="text-xs font-medium text-neutral-300 border border-white/15 rounded-full px-5 py-2.5"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={skillSaving}
                  className="inline-flex items-center gap-2 text-xs font-semibold bg-[#FF4E00] hover:bg-[#e04400] text-white rounded-full px-6 py-2.5 disabled:opacity-50"
                >
                  {skillSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Enregistrer</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL ÉTAPE ACADÉMIQUE
      ===================================================================== */}
      {academicModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => !academicSaving && setAcademicModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-2xl max-h-[90vh] bg-[#0d0d0d] border border-white/15 rounded-3xl shadow-2xl flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-base font-bold">
                {academicEditing ? "Modifier l'étape académique" : "Ajouter une étape académique"}
              </h3>
              <button
                type="button"
                onClick={() => !academicSaving && setAcademicModalOpen(false)}
                className="p-1.5 text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAcademic} className="p-6 overflow-y-auto space-y-4">
              {academicFormError && (
                <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">
                  {academicFormError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-neutral-400 mb-1.5">Année *</label>
                  <input
                    type="text"
                    required
                    value={academicForm.year}
                    onChange={(e) => setAcademicForm({ ...academicForm, year: e.target.value })}
                    placeholder="Ex: 2025 - 2026"
                    className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2.5 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-neutral-400 mb-1.5">Ordre</label>
                  <input
                    type="number"
                    value={academicForm.order}
                    onChange={(e) =>
                      setAcademicForm({ ...academicForm, order: Number(e.target.value) })
                    }
                    className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2.5 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-neutral-400 mb-1.5">Diplôme FR *</label>
                  <input
                    type="text"
                    required
                    value={academicForm.degreeFr}
                    onChange={(e) => setAcademicForm({ ...academicForm, degreeFr: e.target.value })}
                    placeholder="DEUXIÈME ANNÉE DE MASTER"
                    className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2.5 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-neutral-400 mb-1.5">Diplôme EN</label>
                  <input
                    type="text"
                    value={academicForm.degreeEn}
                    onChange={(e) => setAcademicForm({ ...academicForm, degreeEn: e.target.value })}
                    placeholder="SECOND YEAR OF MASTER'S DEGREE"
                    className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2.5 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-neutral-400 mb-1.5">Établissement FR</label>
                  <input
                    type="text"
                    value={academicForm.institutionFr}
                    onChange={(e) =>
                      setAcademicForm({ ...academicForm, institutionFr: e.target.value })
                    }
                    className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2.5 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-neutral-400 mb-1.5">Établissement EN</label>
                  <input
                    type="text"
                    value={academicForm.institutionEn}
                    onChange={(e) =>
                      setAcademicForm({ ...academicForm, institutionEn: e.target.value })
                    }
                    className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2.5 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-neutral-400 mb-1.5">
                    Description FR (optionnel)
                  </label>
                  <textarea
                    rows={2}
                    value={academicForm.descriptionFr}
                    onChange={(e) =>
                      setAcademicForm({ ...academicForm, descriptionFr: e.target.value })
                    }
                    className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-neutral-400 mb-1.5">
                    Description EN (optionnel)
                  </label>
                  <textarea
                    rows={2}
                    value={academicForm.descriptionEn}
                    onChange={(e) =>
                      setAcademicForm({ ...academicForm, descriptionEn: e.target.value })
                    }
                    className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2 text-sm text-white outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setAcademicModalOpen(false)}
                  disabled={academicSaving}
                  className="text-xs font-medium text-neutral-300 border border-white/15 rounded-full px-5 py-2.5"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={academicSaving}
                  className="inline-flex items-center gap-2 text-xs font-semibold bg-[#FF4E00] hover:bg-[#e04400] text-white rounded-full px-6 py-2.5 disabled:opacity-50"
                >
                  {academicSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Enregistrer</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODALS CONFIRMATIONS */}
      {skillToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => !deleting && setSkillToDelete(null)}
          />
          <div className="relative z-10 max-w-md w-full bg-[#0d0d0d] border border-white/15 rounded-3xl p-6">
            <h3 className="text-base font-bold mb-2">Supprimer cette catégorie ?</h3>
            <p className="text-sm text-neutral-400 mb-6">
              La catégorie <strong className="text-white">{skillToDelete.categoryFr}</strong> et ses compétences seront supprimées de Firebase.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setSkillToDelete(null)}
                disabled={deleting}
                className="text-xs font-medium text-neutral-300 border border-white/15 rounded-full px-5 py-2.5"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteSkillCategory}
                disabled={deleting}
                className="inline-flex items-center gap-2 text-xs font-semibold bg-red-600 hover:bg-red-700 text-white rounded-full px-5 py-2.5"
              >
                {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Supprimer</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {academicToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => !deleting && setAcademicToDelete(null)}
          />
          <div className="relative z-10 max-w-md w-full bg-[#0d0d0d] border border-white/15 rounded-3xl p-6">
            <h3 className="text-base font-bold mb-2">Supprimer cette étape académique ?</h3>
            <p className="text-sm text-neutral-400 mb-6">
              L&apos;étape <strong className="text-white">{academicToDelete.year} — {academicToDelete.degreeFr}</strong> sera supprimée de Firebase.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setAcademicToDelete(null)}
                disabled={deleting}
                className="text-xs font-medium text-neutral-300 border border-white/15 rounded-full px-5 py-2.5"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteAcademic}
                disabled={deleting}
                className="inline-flex items-center gap-2 text-xs font-semibold bg-red-600 hover:bg-red-700 text-white rounded-full px-5 py-2.5"
              >
                {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Supprimer</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {showInitSkillsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => !initializing && setShowInitSkillsModal(false)}
          />
          <div className="relative z-10 max-w-md w-full bg-[#0d0d0d] border border-white/15 rounded-3xl p-6">
            <h3 className="text-base font-bold mb-2">Initialiser les compétences ?</h3>
            <p className="text-sm text-neutral-400 mb-6">
              Vos 6 catégories actuelles (Langages, Frontend, UI/UX Design, Backend, Base de données, Outils de versionning) seront importées dans Firebase.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowInitSkillsModal(false)}
                disabled={initializing}
                className="text-xs font-medium text-neutral-300 border border-white/15 rounded-full px-5 py-2.5"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleConfirmInitSkills}
                disabled={initializing}
                className="inline-flex items-center gap-2 text-xs font-semibold bg-[#FF4E00] hover:bg-[#e04400] text-white rounded-full px-5 py-2.5"
              >
                {initializing && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Importer</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {showInitAcademicModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => !initializing && setShowInitAcademicModal(false)}
          />
          <div className="relative z-10 max-w-md w-full bg-[#0d0d0d] border border-white/15 rounded-3xl p-6">
            <h3 className="text-base font-bold mb-2">Initialiser le parcours académique ?</h3>
            <p className="text-sm text-neutral-400 mb-6">
              Vos 5 années universitaires à l&apos;ENI (2021-2022 à 2025-2026) avec leurs traductions FR/EN seront importées dans Firebase.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowInitAcademicModal(false)}
                disabled={initializing}
                className="text-xs font-medium text-neutral-300 border border-white/15 rounded-full px-5 py-2.5"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleConfirmInitAcademic}
                disabled={initializing}
                className="inline-flex items-center gap-2 text-xs font-semibold bg-[#FF4E00] hover:bg-[#e04400] text-white rounded-full px-5 py-2.5"
              >
                {initializing && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Importer</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SkillsAcademicManager;
