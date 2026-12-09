// src/services/portfolioService.js
import {
  ref,
  get,
  onValue,
  set,
  update,
  remove,
  push,
  runTransaction,
} from "firebase/database";
import { auth, database } from "../firebase";

export const DB_PATHS = {
  PROFILE: "portfolio/profile",
  SKILLS: "portfolio/skills",
  ACADEMIC: "portfolio/academic",
  PROJECTS: "projects",
  VISITS: "visits",
  VISITS_DAILY: "visitsDaily",
  LIKES: "likes",
};

// ============================================================================
// SÉCURITÉ / GARDE D'AUTHENTIFICATION (en complément des règles Firebase)
// ============================================================================

export function requireAdminAuth() {
  const user = auth.currentUser;
  if (!user) {
    throw new Error("Action refusée : vous devez être connecté en tant qu'administrateur.");
  }

  const configuredAdminUid = import.meta.env.VITE_ADMIN_UID?.trim();
  if (configuredAdminUid && user.uid !== configuredAdminUid) {
    throw new Error("Action refusée : ce compte n'est pas autorisé à modifier le portfolio.");
  }

  return user;
}

// ============================================================================
// UTILITAIRES GÉNÉRIQUES REALTIME DATABASE
// ============================================================================

export async function readNode(path) {
  try {
    const snapshot = await get(ref(database, path));
    return snapshot.exists() ? snapshot.val() : null;
  } catch (error) {
    throw new Error(`Erreur de lecture Firebase (${path}) : ${error.message}`);
  }
}

export function subscribeNode(path, onData, onError) {
  const nodeRef = ref(database, path);
  const unsubscribe = onValue(
    nodeRef,
    (snapshot) => {
      onData(snapshot.exists() ? snapshot.val() : null);
    },
    (error) => {
      if (typeof onError === "function") {
        onError(error);
      } else {
        console.error(`Erreur d'écoute Firebase (${path}) :`, error);
      }
    }
  );

  return unsubscribe;
}

export async function writeNode(path, data) {
  requireAdminAuth();
  try {
    await set(ref(database, path), data);
  } catch (error) {
    throw new Error(`Erreur d'écriture Firebase (${path}) : ${error.message}`);
  }
}

export async function updateNode(path, partialData) {
  requireAdminAuth();
  try {
    await update(ref(database, path), partialData);
  } catch (error) {
    throw new Error(`Erreur de mise à jour Firebase (${path}) : ${error.message}`);
  }
}

export async function removeNode(path) {
  requireAdminAuth();
  try {
    await remove(ref(database, path));
  } catch (error) {
    throw new Error(`Erreur de suppression Firebase (${path}) : ${error.message}`);
  }
}

export async function pushNode(path, data) {
  requireAdminAuth();
  try {
    const newRef = push(ref(database, path));
    await set(newRef, { ...data, id: data?.id ?? newRef.key });
    return newRef.key;
  } catch (error) {
    throw new Error(`Erreur d'ajout Firebase (${path}) : ${error.message}`);
  }
}

// ============================================================================
// MODÈLES & NORMALISATION DES DONNÉES
// ============================================================================

export const PROFILE_DEFAULTS = {
  phone: "",
  email: "",
  calendly: "",
  github: "",
  facebook: "",
  linkedin: "",
  bioFr: "",
  bioEn: "",
  sloganFr: "",
  sloganEn: "",
  copyrightText: "portfolio dera",
  dynamicCopyrightYear: true,
  cvUrl: "",
  cvPublicId: "",
  cvJobTitle: "Ingénieur en Informatique — Développeur Web & Mobile",
  cvHobbies: "Basket, Ping-pong, Jeux vidéo",
};

export function normalizeProfile(raw) {
  if (!raw || typeof raw !== "object") return null;
  return {
    ...PROFILE_DEFAULTS,
    ...raw,
    dynamicCopyrightYear:
      typeof raw.dynamicCopyrightYear === "boolean" ? raw.dynamicCopyrightYear : true,
  };
}

export function normalizeSkillCategory(raw, fallbackId) {
  if (!raw || typeof raw !== "object") return null;
  const id = String(raw.id ?? fallbackId ?? "");
  return {
    id,
    badgeLetter: raw.badgeLetter || (raw.categoryFr || id || "?").charAt(0).toUpperCase(),
    categoryFr: raw.categoryFr || "",
    categoryEn: raw.categoryEn || raw.categoryFr || "",
    skills: Array.isArray(raw.skills) ? raw.skills.filter(Boolean) : [],
    order: typeof raw.order === "number" ? raw.order : 0,
  };
}

export function normalizeAcademicItem(raw, fallbackId) {
  if (!raw || typeof raw !== "object") return null;
  const id = String(raw.id ?? fallbackId ?? "");
  return {
    id,
    year: raw.year || "",
    degreeFr: raw.degreeFr || "",
    degreeEn: raw.degreeEn || raw.degreeFr || "",
    institutionFr: raw.institutionFr || "",
    institutionEn: raw.institutionEn || raw.institutionFr || "",
    descriptionFr: raw.descriptionFr || "",
    descriptionEn: raw.descriptionEn || raw.descriptionFr || "",
    order: typeof raw.order === "number" ? raw.order : 0,
  };
}

export function normalizeProject(raw, fallbackId) {
  if (!raw || typeof raw !== "object") return null;
  const rawId = raw.id ?? fallbackId;
  const numericId = Number(rawId);
  const id = Number.isInteger(numericId) && String(numericId) === String(rawId) ? numericId : String(rawId);

  return {
    id,
    nameFr: raw.nameFr || raw.name || "",
    nameEn: raw.nameEn || raw.nameFr || raw.name || "",
    roleFr: raw.roleFr || raw.role || "",
    roleEn: raw.roleEn || raw.roleFr || raw.role || "",
    categoryFr: raw.categoryFr || raw.category || "",
    categoryEn: raw.categoryEn || raw.categoryFr || raw.category || "",
    descriptionFr: raw.descriptionFr || "",
    descriptionEn: raw.descriptionEn || raw.descriptionFr || "",
    technologies: Array.isArray(raw.technologies) ? raw.technologies.filter(Boolean) : [],
    demoUrl: raw.demoUrl ?? raw.link ?? "",
    githubUrl: raw.githubUrl ?? "",
    imageUrl: raw.imageUrl ?? "",
    imagePublicId: raw.imagePublicId ?? "",
    localImageKey: raw.localImageKey ?? "",
    gallery: Array.isArray(raw.gallery) ? raw.gallery : [],
    order: typeof raw.order === "number" ? raw.order : 0,
    visible: raw.visible !== false,
    status: raw.status ?? "",
    updatedAt: raw.updatedAt ?? null,
  };
}

function objectOrArrayToList(value, normalizer) {
  if (!value) return [];
  const entries = Array.isArray(value)
    ? value.map((item, idx) => [String(idx), item]).filter(([, item]) => item != null)
    : Object.entries(value).filter(([, item]) => item != null);

  return entries
    .map(([key, item]) => normalizer(item, key))
    .filter(Boolean)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

// ============================================================================
// SERVICES PROFIL
// ============================================================================

export async function getProfile() {
  const raw = await readNode(DB_PATHS.PROFILE);
  return normalizeProfile(raw);
}

export function subscribeProfile(onData, onError) {
  return subscribeNode(
    DB_PATHS.PROFILE,
    (raw) => onData(normalizeProfile(raw)),
    onError
  );
}

export async function saveProfile(profileData) {
  const payload = {
    ...profileData,
    updatedAt: Date.now(),
  };
  await updateNode(DB_PATHS.PROFILE, payload);
  return payload;
}

// ============================================================================
// SERVICES COMPÉTENCES (SKILLS)
// ============================================================================

export async function getSkills() {
  const raw = await readNode(DB_PATHS.SKILLS);
  return objectOrArrayToList(raw, normalizeSkillCategory);
}

export function subscribeSkills(onData, onError) {
  return subscribeNode(
    DB_PATHS.SKILLS,
    (raw) => onData(objectOrArrayToList(raw, normalizeSkillCategory)),
    onError
  );
}

export async function saveSkillCategory(category) {
  const id = category.id || `skill_${Date.now()}`;
  const payload = {
    ...normalizeSkillCategory(category, id),
    id,
    updatedAt: Date.now(),
  };
  await writeNode(`${DB_PATHS.SKILLS}/${id}`, payload);
  return payload;
}

export async function deleteSkillCategory(categoryId) {
  await removeNode(`${DB_PATHS.SKILLS}/${categoryId}`);
}

export async function saveAllSkills(categories) {
  const map = {};
  categories.forEach((cat, index) => {
    const id = cat.id || `skill_${Date.now()}_${index}`;
    map[id] = {
      ...normalizeSkillCategory(cat, id),
      id,
      order: typeof cat.order === "number" ? cat.order : index,
      updatedAt: Date.now(),
    };
  });
  await writeNode(DB_PATHS.SKILLS, map);
}

// ============================================================================
// SERVICES PARCOURS ACADÉMIQUE
// ============================================================================

export async function getAcademic() {
  const raw = await readNode(DB_PATHS.ACADEMIC);
  return objectOrArrayToList(raw, normalizeAcademicItem);
}

export function subscribeAcademic(onData, onError) {
  return subscribeNode(
    DB_PATHS.ACADEMIC,
    (raw) => onData(objectOrArrayToList(raw, normalizeAcademicItem)),
    onError
  );
}

export async function saveAcademicItem(item) {
  const id = item.id || `academic_${Date.now()}`;
  const payload = {
    ...normalizeAcademicItem(item, id),
    id,
    updatedAt: Date.now(),
  };
  await writeNode(`${DB_PATHS.ACADEMIC}/${id}`, payload);
  return payload;
}

export async function deleteAcademicItem(itemId) {
  await removeNode(`${DB_PATHS.ACADEMIC}/${itemId}`);
}

export async function saveAllAcademic(items) {
  const map = {};
  items.forEach((item, index) => {
    const id = item.id || `academic_${Date.now()}_${index}`;
    map[id] = {
      ...normalizeAcademicItem(item, id),
      id,
      order: typeof item.order === "number" ? item.order : index,
      updatedAt: Date.now(),
    };
  });
  await writeNode(DB_PATHS.ACADEMIC, map);
}

// ============================================================================
// SERVICES PROJETS
// ============================================================================

export async function getProjects() {
  const raw = await readNode(DB_PATHS.PROJECTS);
  return objectOrArrayToList(raw, normalizeProject);
}

export function subscribeProjects(onData, onError) {
  return subscribeNode(
    DB_PATHS.PROJECTS,
    (raw) => onData(objectOrArrayToList(raw, normalizeProject)),
    onError
  );
}

export async function saveProject(project) {
  requireAdminAuth();
  const hasExplicitId = project.id !== undefined && project.id !== null && String(project.id).trim() !== "";
  const id = hasExplicitId ? project.id : `proj_${Date.now()}`;

  const payload = {
    ...normalizeProject(project, id),
    id,
    updatedAt: Date.now(),
  };

  await writeNode(`${DB_PATHS.PROJECTS}/${id}`, payload);
  return payload;
}

export async function updateProject(projectId, partialData) {
  await updateNode(`${DB_PATHS.PROJECTS}/${projectId}`, {
    ...partialData,
    updatedAt: Date.now(),
  });
}

export async function deleteProject(projectId) {
  await removeNode(`${DB_PATHS.PROJECTS}/${projectId}`);
}

/**
 * Importe les projets initiaux de façon idempotente :
 * refuse d'écraser si le nœud projects contient déjà des entrées.
 */
export async function importInitialProjects(initialProjects) {
  requireAdminAuth();
  const existing = await readNode(DB_PATHS.PROJECTS);
  if (existing && Object.keys(existing).length > 0) {
    throw new Error("Des projets existent déjà dans Firebase. Importation annulée pour éviter tout écrasement.");
  }

  const map = {};
  initialProjects.forEach((proj, index) => {
    const id = proj.id ?? index + 1;
    map[String(id)] = {
      ...normalizeProject(proj, id),
      id,
      order: typeof proj.order === "number" ? proj.order : index,
      updatedAt: Date.now(),
    };
  });

  await writeNode(DB_PATHS.PROJECTS, map);
  return Object.values(map);
}

// ============================================================================
// SERVICES VISITES & LIKES (COMPATIBLES AVEC LE SCHÉMA EXISTANT)
// ============================================================================

export function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Lit de façon rétrocompatible le total des visites :
 * - ancien format numérique : visits = 142
 * - nouveau format objet    : visits = { total: 142, daily: { ... } }
 */
export function extractTotalVisits(rawVisits) {
  if (typeof rawVisits === "number") return rawVisits;
  if (rawVisits && typeof rawVisits === "object" && typeof rawVisits.total === "number") {
    return rawVisits.total;
  }
  return 0;
}

export function subscribeVisits(onData, onError) {
  return subscribeNode(
    DB_PATHS.VISITS,
    (raw) => {
      const total = extractTotalVisits(raw);
      const nestedDaily =
        raw && typeof raw === "object" && raw.daily && typeof raw.daily === "object"
          ? raw.daily
          : null;
      onData({ total, nestedDaily, raw });
    },
    onError
  );
}

export function subscribeDailyVisits(onData, onError) {
  return subscribeNode(
    DB_PATHS.VISITS_DAILY,
    (raw) => {
      onData(raw && typeof raw === "object" ? raw : {});
    },
    onError
  );
}

/**
 * Incrémente le compteur de visites sans jamais convertir silencieusement
 * l'ancien nœud numérique `visits` en objet.
 */
export async function incrementVisit() {
  const todayKey = getLocalDateKey();
  const visitsRef = ref(database, DB_PATHS.VISITS);
  const dailyRef = ref(database, `${DB_PATHS.VISITS_DAILY}/${todayKey}`);

  await runTransaction(visitsRef, (current) => {
    if (current === null || typeof current === "number") {
      return (current || 0) + 1;
    }
    if (typeof current === "object") {
      return {
        ...current,
        total: (typeof current.total === "number" ? current.total : 0) + 1,
      };
    }
    return 1;
  });

  try {
    await runTransaction(dailyRef, (current) => (current || 0) + 1);
  } catch (error) {
    // Ne bloque pas le compteur principal si les règles de visitsDaily ne sont pas encore déployées
    console.warn("Impossible de mettre à jour les visites quotidiennes :", error.message);
  }
}

export async function getLikes() {
  const raw = await readNode(DB_PATHS.LIKES);
  return raw && typeof raw === "object" ? raw : {};
}

export function subscribeLikes(onData, onError) {
  return subscribeNode(
    DB_PATHS.LIKES,
    (raw) => onData(raw && typeof raw === "object" ? raw : {}),
    onError
  );
}

export async function incrementProjectLike(projectId) {
  const projectLikeRef = ref(database, `${DB_PATHS.LIKES}/${projectId}`);
  const result = await runTransaction(projectLikeRef, (currentValue) => {
    return (currentValue || 0) + 1;
  });
  return result.snapshot.val();
}
