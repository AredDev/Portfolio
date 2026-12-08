// src/pages/admin/components/ProjectsManager.jsx
import { useMemo, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Copy,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Heart,
  Upload,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ExternalLink,
  Image as ImageIcon,
  Download,
  Search,
  Layers,
} from "lucide-react";
import {
  saveProject,
  updateProject,
  deleteProject,
  importInitialProjects,
} from "../../../services/portfolioService";
import { uploadImageToCloudinary } from "../../../utils/cloudinary";
import {
  DEFAULT_PROJECTS,
  resolveProjectImage,
  resolveGalleryImage,
} from "../../../data/defaultPortfolioData";

const SUGGESTED_TECHS = [
  "React",
  "Next.js",
  "Vue.js",
  "TypeScript",
  "TailwindCSS",
  "Node.js",
  "Express",
  "NestJS",
  "Laravel",
  "Symfony",
  "Flutter",
  "Dart",
  "Firebase",
  "Supabase",
  "PostgreSQL",
  "MongoDB",
  "MySQL",
];

const EMPTY_FORM = {
  id: null,
  nameFr: "",
  nameEn: "",
  roleFr: "",
  roleEn: "",
  categoryFr: "",
  categoryEn: "",
  descriptionFr: "",
  descriptionEn: "",
  technologies: [],
  demoUrl: "",
  githubUrl: "",
  imageUrl: "",
  imagePublicId: "",
  localImageKey: "",
  gallery: [],
  order: 0,
  visible: true,
  status: "",
};

function isValidUrlOrEmpty(value) {
  if (!value || !value.trim()) return true;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function formatDate(ts) {
  if (!ts) return "—";
  try {
    return new Intl.DateTimeFormat("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(ts));
  } catch {
    return "—";
  }
}

const ProjectsManager = ({ projects = [], likesMap = {} }) => {
  const [search, setSearch] = useState("");
  const [visibilityFilter, setVisibilityFilter] = useState("all"); // all | visible | hidden
  const [toast, setToast] = useState(null); // { type: 'success' | 'error', message: string }

  // Modal Form state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  // Tech input state
  const [techInput, setTechInput] = useState("");
  const [editingTechIndex, setEditingTechIndex] = useState(null);

  // Upload states
  const [uploadingMain, setUploadingMain] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [galleryUrlInput, setGalleryUrlInput] = useState("");

  // Custom Confirm Modals
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [showImportConfirm, setShowImportConfirm] = useState(false);
  const [importing, setImporting] = useState(false);

  // Row action loading
  const [busyId, setBusyId] = useState(null);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  };

  const sortedProjects = useMemo(() => {
    return [...projects].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sortedProjects.filter((p) => {
      if (visibilityFilter === "visible" && p.visible === false) return false;
      if (visibilityFilter === "hidden" && p.visible !== false) return false;
      if (!q) return true;
      return (
        (p.nameFr || "").toLowerCase().includes(q) ||
        (p.nameEn || "").toLowerCase().includes(q) ||
        (p.categoryFr || "").toLowerCase().includes(q) ||
        (p.roleFr || "").toLowerCase().includes(q) ||
        (p.technologies || []).some((tech) => tech.toLowerCase().includes(q))
      );
    });
  }, [sortedProjects, search, visibilityFilter]);

  const getNextNumericId = () => {
    const numericIds = projects
      .map((p) => Number(p.id))
      .filter((n) => Number.isInteger(n) && n > 0);
    return numericIds.length > 0 ? Math.max(...numericIds) + 1 : 1;
  };

  const openCreateModal = () => {
    setIsEditing(false);
    setFormError("");
    setTechInput("");
    setEditingTechIndex(null);
    setGalleryUrlInput("");
    setForm({
      ...EMPTY_FORM,
      order: projects.length,
    });
    setIsFormOpen(true);
  };

  const openEditModal = (project) => {
    setIsEditing(true);
    setFormError("");
    setTechInput("");
    setEditingTechIndex(null);
    setGalleryUrlInput("");
    setForm({
      id: project.id,
      nameFr: project.nameFr || "",
      nameEn: project.nameEn || "",
      roleFr: project.roleFr || "",
      roleEn: project.roleEn || "",
      categoryFr: project.categoryFr || "",
      categoryEn: project.categoryEn || "",
      descriptionFr: project.descriptionFr || "",
      descriptionEn: project.descriptionEn || "",
      technologies: Array.isArray(project.technologies) ? [...project.technologies] : [],
      demoUrl: project.demoUrl || "",
      githubUrl: project.githubUrl || "",
      imageUrl: project.imageUrl || "",
      imagePublicId: project.imagePublicId || "",
      localImageKey: project.localImageKey || "",
      gallery: Array.isArray(project.gallery)
        ? project.gallery.map((g) => ({
            url: g.url || "",
            publicId: g.publicId || "",
            localImageKey: g.localImageKey || "",
            titleFr: g.titleFr || g.title || "",
            titleEn: g.titleEn || g.titleFr || g.title || "",
          }))
        : [],
      order: typeof project.order === "number" ? project.order : 0,
      visible: project.visible !== false,
      status: project.status || "",
    });
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    if (saving || uploadingMain || uploadingGallery) return;
    setIsFormOpen(false);
  };

  // --- Technologies ---
  const handleAddOrUpdateTech = (valueOverride) => {
    const val = (valueOverride ?? techInput).trim();
    if (!val) return;

    if (editingTechIndex !== null) {
      setForm((prev) => {
        const next = [...prev.technologies];
        next[editingTechIndex] = val;
        return { ...prev, technologies: next };
      });
      setEditingTechIndex(null);
      setTechInput("");
      return;
    }

    if (form.technologies.some((t) => t.toLowerCase() === val.toLowerCase())) {
      setTechInput("");
      return;
    }

    setForm((prev) => ({
      ...prev,
      technologies: [...prev.technologies, val],
    }));
    setTechInput("");
  };

  const handleRemoveTech = (index) => {
    setForm((prev) => ({
      ...prev,
      technologies: prev.technologies.filter((_, i) => i !== index),
    }));
    if (editingTechIndex === index) {
      setEditingTechIndex(null);
      setTechInput("");
    }
  };

  // --- Cloudinary Main Image ---
  const handleMainImageUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setFormError("");
    setUploadingMain(true);
    try {
      const result = await uploadImageToCloudinary(file, { folder: "portfolio/projects" });
      setForm((prev) => ({
        ...prev,
        imageUrl: result.secure_url,
        imagePublicId: result.public_id,
      }));
      showToast("success", "Image principale uploadée sur Cloudinary.");
    } catch (err) {
      setFormError(err.message);
    } finally {
      setUploadingMain(false);
    }
  };

  // --- Cloudinary Gallery Upload (multiple) ---
  const handleGalleryFilesUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;

    setFormError("");
    setUploadingGallery(true);
    try {
      const uploadedItems = [];
      for (const file of files) {
        const result = await uploadImageToCloudinary(file, {
          folder: "portfolio/projects/gallery",
        });
        const baseName = file.name.replace(/\.[^/.]+$/, "");
        uploadedItems.push({
          url: result.secure_url,
          publicId: result.public_id,
          localImageKey: "",
          titleFr: baseName,
          titleEn: baseName,
        });
      }
      setForm((prev) => ({
        ...prev,
        gallery: [...prev.gallery, ...uploadedItems],
      }));
      showToast("success", `${uploadedItems.length} image(s) ajoutée(s) à la galerie.`);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setUploadingGallery(false);
    }
  };

  const handleAddGalleryUrl = () => {
    const url = galleryUrlInput.trim();
    if (!url) return;
    if (!isValidUrlOrEmpty(url)) {
      setFormError("L'URL d'image de galerie saisie est invalide.");
      return;
    }
    setFormError("");
    setForm((prev) => ({
      ...prev,
      gallery: [
        ...prev.gallery,
        { url, publicId: "", localImageKey: "", titleFr: "", titleEn: "" },
      ],
    }));
    setGalleryUrlInput("");
  };

  const updateGalleryItem = (index, field, value) => {
    setForm((prev) => {
      const next = [...prev.gallery];
      next[index] = { ...next[index], [field]: value };
      return { ...prev, gallery: next };
    });
  };

  const moveGalleryItem = (index, direction) => {
    setForm((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.gallery.length) return prev;
      const next = [...prev.gallery];
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, gallery: next };
    });
  };

  const removeGalleryItem = (index) => {
    setForm((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((_, i) => i !== index),
    }));
  };

  // --- Save Form ---
  const handleSaveForm = async (e) => {
    e.preventDefault();
    if (saving) return;
    setFormError("");

    if (!form.nameFr.trim()) {
      setFormError("Le nom français du projet est obligatoire.");
      return;
    }
    if (!isValidUrlOrEmpty(form.demoUrl)) {
      setFormError("Le lien de démonstration doit être une URL valide (http:// ou https://).");
      return;
    }
    if (!isValidUrlOrEmpty(form.githubUrl)) {
      setFormError("Le lien GitHub doit être une URL valide (http:// ou https://).");
      return;
    }
    if (!isValidUrlOrEmpty(form.imageUrl)) {
      setFormError("L'URL de l'image principale doit être valide (http:// ou https://).");
      return;
    }

    setSaving(true);
    try {
      const projectId = isEditing ? form.id : getNextNumericId();
      await saveProject({
        ...form,
        id: projectId,
        nameFr: form.nameFr.trim(),
        nameEn: (form.nameEn || form.nameFr).trim(),
        roleFr: form.roleFr.trim(),
        roleEn: (form.roleEn || form.roleFr).trim(),
        categoryFr: form.categoryFr.trim(),
        categoryEn: (form.categoryEn || form.categoryFr).trim(),
        descriptionFr: form.descriptionFr.trim(),
        descriptionEn: (form.descriptionEn || form.descriptionFr).trim(),
        demoUrl: form.demoUrl.trim(),
        githubUrl: form.githubUrl.trim(),
        imageUrl: form.imageUrl.trim(),
        order: Number.isFinite(Number(form.order)) ? Number(form.order) : 0,
        status: form.status.trim(),
      });

      setIsFormOpen(false);
      showToast(
        "success",
        isEditing
          ? `Le projet « ${form.nameFr.trim()} » a été mis à jour.`
          : `Le projet « ${form.nameFr.trim()} » a été ajouté.`
      );
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // --- Row Actions ---
  const handleToggleVisible = async (project) => {
    setBusyId(project.id);
    try {
      await updateProject(project.id, { visible: project.visible === false });
      showToast(
        "success",
        project.visible === false
          ? `« ${project.nameFr} » est maintenant visible sur le portfolio.`
          : `« ${project.nameFr} » a été masqué du portfolio.`
      );
    } catch (err) {
      showToast("error", err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleDuplicate = async (project) => {
    setBusyId(project.id);
    try {
      const newId = getNextNumericId();
      await saveProject({
        ...project,
        id: newId,
        nameFr: `${project.nameFr} (Copie)`,
        nameEn: `${project.nameEn || project.nameFr} (Copy)`,
        order: sortedProjects.length,
        visible: false,
      });
      showToast("success", `Copie créée (masquée par défaut) avec l'ID #${newId}.`);
    } catch (err) {
      showToast("error", err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleMoveOrder = async (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= sortedProjects.length) return;

    const current = sortedProjects[index];
    const target = sortedProjects[targetIndex];
    setBusyId(current.id);
    try {
      const currentOrder = typeof current.order === "number" ? current.order : index;
      const targetOrder = typeof target.order === "number" ? target.order : targetIndex;
      const resolvedCurrentOrder = currentOrder === targetOrder ? index : currentOrder;
      const resolvedTargetOrder = currentOrder === targetOrder ? targetIndex : targetOrder;

      await Promise.all([
        updateProject(current.id, { order: resolvedTargetOrder }),
        updateProject(target.id, { order: resolvedCurrentOrder }),
      ]);
    } catch (err) {
      showToast("error", err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleDirectOrderChange = async (project, rawValue) => {
    const parsed = parseInt(rawValue, 10);
    if (Number.isNaN(parsed) || parsed === project.order) return;
    setBusyId(project.id);
    try {
      await updateProject(project.id, { order: parsed });
    } catch (err) {
      showToast("error", err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!projectToDelete || deleting) return;
    setDeleting(true);
    try {
      await deleteProject(projectToDelete.id);
      showToast("success", `Le projet « ${projectToDelete.nameFr} » a été supprimé de Firebase.`);
      setProjectToDelete(null);
    } catch (err) {
      showToast("error", err.message);
    } finally {
      setDeleting(false);
    }
  };

  const handleConfirmImport = async () => {
    if (importing) return;
    setImporting(true);
    try {
      const imported = await importInitialProjects(DEFAULT_PROJECTS);
      setShowImportConfirm(false);
      showToast(
        "success",
        `${imported.length} projets initiaux importés avec leurs IDs d'origine et images locales en fallback.`
      );
    } catch (err) {
      setShowImportConfirm(false);
      showToast("error", err.message);
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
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
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-current opacity-70 hover:opacity-100"
            aria-label="Fermer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header + Actions */}
      <div className="bg-[#0d0d0d] border border-white/10 rounded-3xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-bold flex items-center gap-2.5">
            <Layers className="w-5 h-5 text-[#FF4E00]" />
            <span>Gestion des Projets ({projects.length})</span>
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Ajoutez, modifiez, réordonnez ou masquez vos projets et suivez leurs likes en temps réel.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {projects.length === 0 && (
            <button
              type="button"
              onClick={() => setShowImportConfirm(true)}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold border border-[#FF4E00]/50 bg-[#FF4E00]/10 hover:bg-[#FF4E00]/20 text-[#FF4E00] rounded-full px-5 py-2.5 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Importer les 12 projets initiaux</span>
            </button>
          )}

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold bg-[#FF4E00] hover:bg-[#e04400] text-white rounded-full px-5 py-2.5 transition-colors shadow-lg shadow-[#FF4E00]/20"
          >
            <Plus className="w-4 h-4" />
            <span>Nouveau projet</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      {projects.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-neutral-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher par nom, catégorie, rôle, technologie..."
              className="w-full bg-[#0d0d0d] border border-white/10 focus:border-[#FF4E00] rounded-full pl-11 pr-4 py-2.5 text-sm text-white placeholder:text-neutral-500 outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            {[
              { id: "all", label: `Tous (${projects.length})` },
              {
                id: "visible",
                label: `Visibles (${projects.filter((p) => p.visible !== false).length})`,
              },
              {
                id: "hidden",
                label: `Masqués (${projects.filter((p) => p.visible === false).length})`,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setVisibilityFilter(tab.id)}
                className={`text-xs font-medium px-3.5 py-2 rounded-full border transition-colors ${
                  visibilityFilter === tab.id
                    ? "bg-white text-black border-white"
                    : "bg-[#0d0d0d] text-neutral-400 border-white/10 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {projects.length === 0 ? (
        <div className="bg-[#0d0d0d] border border-dashed border-white/15 rounded-3xl p-10 text-center">
          <Layers className="w-10 h-10 text-neutral-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white mb-1">
            Aucun projet encore enregistré dans Firebase
          </h3>
          <p className="text-xs sm:text-sm text-neutral-400 max-w-lg mx-auto mb-6">
            Importez en un clic vos 12 projets actuels (en conservant leurs IDs 1 à 12 pour préserver tous vos likes et leurs images locales en secours), ou créez un nouveau projet.
          </p>
          <button
            type="button"
            onClick={() => setShowImportConfirm(true)}
            className="inline-flex items-center gap-2 text-sm font-semibold bg-[#FF4E00] hover:bg-[#e04400] text-white rounded-full px-6 py-3 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Importer les projets initiaux</span>
          </button>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="bg-[#0d0d0d] border border-white/10 rounded-3xl p-10 text-center text-sm text-neutral-400">
          Aucun projet ne correspond à votre filtre.
        </div>
      ) : (
        /* Projects List */
        <div className="space-y-3">
          {filteredProjects.map((project) => {
            const globalIndex = sortedProjects.findIndex((p) => String(p.id) === String(project.id));
            const thumbSrc = resolveProjectImage(project);
            const likesCount = likesMap[project.id] || 0;
            const isBusy = busyId === project.id;

            return (
              <div
                key={project.id}
                className={`bg-[#0d0d0d] border rounded-3xl p-4 sm:p-5 transition-colors ${
                  project.visible === false
                    ? "border-white/5 opacity-70"
                    : "border-white/10 hover:border-white/20"
                }`}
              >
                <div className="flex flex-col xl:flex-row xl:items-center gap-4">
                  {/* Thumbnail + Identity */}
                  <div className="flex items-start sm:items-center gap-4 flex-1 min-w-0">
                    <div className="w-20 h-16 sm:w-28 sm:h-20 rounded-2xl bg-black border border-white/10 overflow-hidden shrink-0 relative">
                      <img
                        src={thumbSrc}
                        alt={project.nameFr}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-1.5 left-1.5 bg-black/80 text-[10px] font-bold text-white px-2 py-0.5 rounded-full">
                        #{project.id}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="text-sm sm:text-base font-bold text-white truncate">
                          {project.nameFr}
                        </h3>
                        {project.nameEn && project.nameEn !== project.nameFr && (
                          <span className="text-xs text-neutral-500 truncate">
                            ({project.nameEn})
                          </span>
                        )}
                        {project.status && (
                          <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FF4E00]/15 text-[#FF4E00] border border-[#FF4E00]/30">
                            {project.status}
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-neutral-400 truncate">
                        <span className="text-[#FF4E00] font-medium">
                          {project.categoryFr || "Sans catégorie"}
                        </span>{" "}
                        • {project.roleFr || "Sans rôle"}
                        {project.gallery?.length > 0 && (
                          <span className="text-neutral-500">
                            {" "}
                            • {project.gallery.length} image(s) en galerie
                          </span>
                        )}
                      </p>

                      {/* Tech badges */}
                      <div className="flex flex-wrap items-center gap-1.5 mt-2">
                        {(project.technologies || []).map((tech, idx) => (
                          <span
                            key={idx}
                            className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-neutral-300"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Stats + Order + Actions */}
                  <div className="flex flex-wrap items-center justify-between xl:justify-end gap-3 pt-3 xl:pt-0 border-t xl:border-t-0 border-white/10">
                    {/* Likes + Date */}
                    <div className="flex items-center gap-3">
                      <div
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FF4E00]/10 border border-[#FF4E00]/25 text-xs font-bold text-white"
                        title="Nombre de likes sur ce projet"
                      >
                        <Heart className="w-3.5 h-3.5 text-[#FF4E00] fill-[#FF4E00]" />
                        <span>{likesCount}</span>
                      </div>

                      <div className="text-[11px] text-neutral-500 hidden sm:block">
                        Modifié : {formatDate(project.updatedAt)}
                      </div>
                    </div>

                    {/* Direct Order Input + Up/Down */}
                    <div className="flex items-center gap-1 bg-black/60 border border-white/10 rounded-full px-2 py-1">
                      <span className="text-[10px] text-neutral-500 pl-1.5">Ordre</span>
                      <input
                        type="number"
                        defaultValue={project.order ?? globalIndex}
                        key={`${project.id}-${project.order}`}
                        onBlur={(e) => handleDirectOrderChange(project, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.currentTarget.blur();
                          }
                        }}
                        className="w-11 bg-transparent text-center text-xs font-semibold text-white outline-none"
                        aria-label={`Ordre du projet ${project.nameFr}`}
                      />
                      <button
                        type="button"
                        onClick={() => handleMoveOrder(globalIndex, -1)}
                        disabled={globalIndex <= 0 || isBusy}
                        className="p-1 text-neutral-400 hover:text-white disabled:opacity-30"
                        title="Monter"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveOrder(globalIndex, 1)}
                        disabled={globalIndex >= sortedProjects.length - 1 || isBusy}
                        className="p-1 text-neutral-400 hover:text-white disabled:opacity-30"
                        title="Descendre"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-1.5">
                      {project.demoUrl && (
                        <a
                          href={project.demoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white transition-colors"
                          title="Ouvrir le lien de démo"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => handleToggleVisible(project)}
                        disabled={isBusy}
                        className={`p-2 rounded-xl border transition-colors ${
                          project.visible !== false
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                            : "border-white/10 bg-white/5 text-neutral-400 hover:text-white"
                        }`}
                        title={project.visible !== false ? "Masquer du portfolio" : "Afficher sur le portfolio"}
                      >
                        {project.visible !== false ? (
                          <Eye className="w-4 h-4" />
                        ) : (
                          <EyeOff className="w-4 h-4" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDuplicate(project)}
                        disabled={isBusy}
                        className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white transition-colors"
                        title="Dupliquer"
                      >
                        <Copy className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditModal(project)}
                        disabled={isBusy}
                        className="p-2 rounded-xl bg-white/5 hover:bg-[#FF4E00] text-neutral-200 hover:text-white transition-colors"
                        title="Modifier"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setProjectToDelete(project)}
                        disabled={isBusy}
                        className="p-2 rounded-xl bg-white/5 hover:bg-red-600/80 text-neutral-300 hover:text-white transition-colors"
                        title="Supprimer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* =====================================================================
          MODAL AJOUT / MODIFICATION DE PROJET
      ===================================================================== */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={closeFormModal}
          />
          <div className="relative z-10 w-full max-w-4xl max-h-[92vh] bg-[#0d0d0d] border border-white/15 rounded-3xl shadow-2xl flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-lg font-bold text-white">
                  {isEditing ? `Modifier le projet #${form.id}` : "Ajouter un nouveau projet"}
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Renseignez les informations FR/EN, technologies, liens et visuels Cloudinary.
                </p>
              </div>
              <button
                type="button"
                onClick={closeFormModal}
                className="p-2 rounded-full border border-white/10 text-neutral-400 hover:text-white"
                aria-label="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSaveForm} className="flex-1 overflow-y-auto p-6 space-y-6">
              {formError && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              {/* IDENTITÉ */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#FF4E00]">
                  01 • Identité (FR / EN)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-neutral-400 mb-1.5">
                      Nom français *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.nameFr}
                      onChange={(e) => setForm({ ...form, nameFr: e.target.value })}
                      placeholder="Ex: Sirius Expédition"
                      className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2.5 text-sm text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-neutral-400 mb-1.5">Nom anglais</label>
                    <input
                      type="text"
                      value={form.nameEn}
                      onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                      placeholder="Ex: Sirius Expedition"
                      className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2.5 text-sm text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-neutral-400 mb-1.5">
                      Catégorie française
                    </label>
                    <input
                      type="text"
                      value={form.categoryFr}
                      onChange={(e) => setForm({ ...form, categoryFr: e.target.value })}
                      placeholder="Ex: Web Touristique"
                      className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2.5 text-sm text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-neutral-400 mb-1.5">
                      Catégorie anglaise
                    </label>
                    <input
                      type="text"
                      value={form.categoryEn}
                      onChange={(e) => setForm({ ...form, categoryEn: e.target.value })}
                      placeholder="Ex: Tourism Web App"
                      className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2.5 text-sm text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-neutral-400 mb-1.5">Rôle français</label>
                    <input
                      type="text"
                      value={form.roleFr}
                      onChange={(e) => setForm({ ...form, roleFr: e.target.value })}
                      placeholder="Ex: Développeur Frontend"
                      className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2.5 text-sm text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-neutral-400 mb-1.5">Rôle anglais</label>
                    <input
                      type="text"
                      value={form.roleEn}
                      onChange={(e) => setForm({ ...form, roleEn: e.target.value })}
                      placeholder="Ex: Frontend Developer"
                      className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2.5 text-sm text-white outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* DESCRIPTION */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#FF4E00]">
                  02 • Description
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-neutral-400 mb-1.5">
                      Description française
                    </label>
                    <textarea
                      rows={3}
                      value={form.descriptionFr}
                      onChange={(e) => setForm({ ...form, descriptionFr: e.target.value })}
                      placeholder="Décrivez le projet en français..."
                      className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2.5 text-sm text-white outline-none resize-y"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-neutral-400 mb-1.5">
                      Description anglaise
                    </label>
                    <textarea
                      rows={3}
                      value={form.descriptionEn}
                      onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })}
                      placeholder="Describe the project in English..."
                      className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2.5 text-sm text-white outline-none resize-y"
                    />
                  </div>
                </div>
              </div>

              {/* TECHNOLOGIES */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#FF4E00]">
                  03 • Technologies
                </h4>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={techInput}
                    onChange={(e) => setTechInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddOrUpdateTech();
                      }
                    }}
                    placeholder="Ajouter une technologie (ex: React, Laravel, Flutter)..."
                    className="flex-1 bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2.5 text-sm text-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddOrUpdateTech()}
                    className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-[#FF4E00] text-sm font-medium transition-colors"
                  >
                    {editingTechIndex !== null ? "Mettre à jour" : "Ajouter"}
                  </button>
                </div>

                {/* Badges sélectionnés */}
                {form.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {form.technologies.map((tech, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF4E00]/15 border border-[#FF4E00]/30 text-xs font-medium text-white"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setEditingTechIndex(idx);
                            setTechInput(tech);
                          }}
                          className="hover:underline"
                          title="Cliquer pour modifier"
                        >
                          {tech}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveTech(idx)}
                          className="text-neutral-300 hover:text-white"
                          aria-label={`Retirer ${tech}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                {/* Suggestions rapides */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {SUGGESTED_TECHS.filter(
                    (s) => !form.technologies.some((t) => t.toLowerCase() === s.toLowerCase())
                  ).map((tech) => (
                    <button
                      key={tech}
                      type="button"
                      onClick={() => handleAddOrUpdateTech(tech)}
                      className="text-[11px] px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-400 hover:text-white transition-colors"
                    >
                      + {tech}
                    </button>
                  ))}
                </div>
              </div>

              {/* LIENS */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#FF4E00]">
                  04 • Liens
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-neutral-400 mb-1.5">
                      Lien de démonstration (URL)
                    </label>
                    <input
                      type="url"
                      value={form.demoUrl}
                      onChange={(e) => setForm({ ...form, demoUrl: e.target.value })}
                      placeholder="https://mon-projet.vercel.app"
                      className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2.5 text-sm text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-neutral-400 mb-1.5">
                      Lien GitHub (optionnel)
                    </label>
                    <input
                      type="url"
                      value={form.githubUrl}
                      onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                      placeholder="https://github.com/Areddev/..."
                      className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2.5 text-sm text-white outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* IMAGE PRINCIPALE */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#FF4E00]">
                  05 • Image principale (Cloudinary ou URL)
                </h4>
                <div className="flex flex-col sm:flex-row gap-4 items-start">
                  <div className="w-full sm:w-44 h-28 rounded-2xl bg-black border border-white/15 overflow-hidden shrink-0 flex items-center justify-center">
                    {form.imageUrl || form.localImageKey ? (
                      <img
                        src={resolveProjectImage(form)}
                        alt="Aperçu"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="w-8 h-8 text-neutral-600" />
                    )}
                  </div>

                  <div className="flex-1 w-full space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex items-center gap-2 text-xs font-semibold bg-white/10 hover:bg-[#FF4E00] text-white rounded-full px-4 py-2.5 transition-colors cursor-pointer">
                        {uploadingMain ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Upload className="w-4 h-4" />
                        )}
                        <span>
                          {uploadingMain ? "Upload en cours..." : "Uploader via Cloudinary"}
                        </span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                          onChange={handleMainImageUpload}
                          disabled={uploadingMain}
                          className="hidden"
                        />
                      </label>

                      {form.imagePublicId && (
                        <span className="text-[11px] text-neutral-500 truncate max-w-xs">
                          public_id : {form.imagePublicId}
                        </span>
                      )}
                    </div>

                    <input
                      type="url"
                      value={form.imageUrl}
                      onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                      placeholder="Ou coller directement une URL d'image (https://...)"
                      className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2.5 text-sm text-white outline-none"
                    />
                    {formError && (
                      <p className="text-xs text-red-400 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{formError}</span>
                      </p>
                    )}
                    {form.localImageKey && !form.imageUrl && (
                      <p className="text-[11px] text-neutral-500">
                        Fallback local actif : <code className="text-neutral-300">{form.localImageKey}</code>
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* GALERIE */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#FF4E00]">
                    06 • Galerie d&apos;images ({form.gallery.length})
                  </h4>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold bg-white/10 hover:bg-[#FF4E00] text-white rounded-full px-4 py-2 transition-colors cursor-pointer">
                    {uploadingGallery ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {uploadingGallery ? "Upload multiple..." : "Uploader plusieurs images"}
                    </span>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                      onChange={handleGalleryFilesUpload}
                      disabled={uploadingGallery}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    type="url"
                    value={galleryUrlInput}
                    onChange={(e) => setGalleryUrlInput(e.target.value)}
                    placeholder="Ou ajouter une image de galerie par URL..."
                    className="flex-1 bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2 text-xs text-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddGalleryUrl}
                    className="px-4 py-2 rounded-2xl bg-white/10 hover:bg-white/20 text-xs font-medium"
                  >
                    Ajouter URL
                  </button>
                </div>

                {form.gallery.length > 0 && (
                  <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                    {form.gallery.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-3 rounded-2xl bg-black/60 border border-white/10"
                      >
                        <img
                          src={resolveGalleryImage(item)}
                          alt={item.titleFr || `Image ${idx + 1}`}
                          className="w-16 h-12 rounded-xl object-cover border border-white/10 shrink-0"
                        />
                        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2 w-full">
                          <input
                            type="text"
                            value={item.titleFr || ""}
                            onChange={(e) => updateGalleryItem(idx, "titleFr", e.target.value)}
                            placeholder="Légende FR"
                            className="bg-black/80 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white outline-none"
                          />
                          <input
                            type="text"
                            value={item.titleEn || ""}
                            onChange={(e) => updateGalleryItem(idx, "titleEn", e.target.value)}
                            placeholder="Caption EN"
                            className="bg-black/80 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white outline-none"
                          />
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => moveGalleryItem(idx, -1)}
                            disabled={idx === 0}
                            className="p-1.5 text-neutral-400 hover:text-white disabled:opacity-30"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveGalleryItem(idx, 1)}
                            disabled={idx === form.gallery.length - 1}
                            className="p-1.5 text-neutral-400 hover:text-white disabled:opacity-30"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeGalleryItem(idx)}
                            className="p-1.5 text-neutral-400 hover:text-red-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* PUBLICATION */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#FF4E00]">
                  07 • Publication
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                  <label className="flex items-center gap-3 p-3.5 rounded-2xl bg-black/60 border border-white/10 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.visible}
                      onChange={(e) => setForm({ ...form, visible: e.target.checked })}
                      className="w-4 h-4 accent-[#FF4E00]"
                    />
                    <span className="text-sm font-medium text-white">Visible sur le site</span>
                  </label>

                  <div>
                    <label className="block text-xs text-neutral-400 mb-1.5">
                      Ordre d&apos;affichage
                    </label>
                    <input
                      type="number"
                      value={form.order}
                      onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                      className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2.5 text-sm text-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-neutral-400 mb-1.5">
                      Statut (optionnel)
                    </label>
                    <input
                      type="text"
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                      placeholder="Ex: En attente"
                      className="w-full bg-black/70 border border-white/15 focus:border-[#FF4E00] rounded-2xl px-4 py-2.5 text-sm text-white outline-none"
                    />
                  </div>
                </div>
              </div>
            </form>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-white/10 flex items-center justify-end gap-3 shrink-0 bg-[#0a0a0a]">
              <button
                type="button"
                onClick={closeFormModal}
                disabled={saving}
                className="text-xs sm:text-sm font-medium text-neutral-300 hover:text-white border border-white/15 rounded-full px-5 py-2.5 transition-colors"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleSaveForm}
                disabled={saving || uploadingMain || uploadingGallery}
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold bg-[#FF4E00] hover:bg-[#e04400] text-white rounded-full px-6 py-2.5 transition-colors disabled:opacity-50"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{isEditing ? "Enregistrer les modifications" : "Créer le projet"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL CONFIRMATION SUPPRESSION
      ===================================================================== */}
      {projectToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => !deleting && setProjectToDelete(null)}
          />
          <div className="relative z-10 max-w-md w-full bg-[#0d0d0d] border border-white/15 rounded-3xl p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2">Supprimer ce projet ?</h3>
            <p className="text-sm text-neutral-400 mb-6">
              Le projet <strong className="text-white">« {projectToDelete.nameFr} »</strong> (ID #
              {projectToDelete.id}) sera supprimé de Firebase Realtime Database. Les images éventuellement hébergées sur Cloudinary ne seront pas supprimées automatiquement.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setProjectToDelete(null)}
                disabled={deleting}
                className="text-xs sm:text-sm font-medium text-neutral-300 border border-white/15 rounded-full px-5 py-2.5 hover:text-white"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold bg-red-600 hover:bg-red-700 text-white rounded-full px-5 py-2.5 disabled:opacity-50"
              >
                {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Supprimer</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL CONFIRMATION IMPORT INITIAL
      ===================================================================== */}
      {showImportConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => !importing && setShowImportConfirm(false)}
          />
          <div className="relative z-10 max-w-md w-full bg-[#0d0d0d] border border-white/15 rounded-3xl p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2">
              Importer les 12 projets initiaux ?
            </h3>
            <p className="text-sm text-neutral-400 mb-6">
              Vos 12 projets actuels (IDs 1 à 12, liens, technologies, galeries et références d&apos;images locales en secours) vont être enregistrés dans Firebase. Les likes existants ne seront pas modifiés.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowImportConfirm(false)}
                disabled={importing}
                className="text-xs sm:text-sm font-medium text-neutral-300 border border-white/15 rounded-full px-5 py-2.5 hover:text-white"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleConfirmImport}
                disabled={importing}
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold bg-[#FF4E00] hover:bg-[#e04400] text-white rounded-full px-5 py-2.5 disabled:opacity-50"
              >
                {importing && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Confirmer l&apos;import</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectsManager;
