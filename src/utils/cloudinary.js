// src/utils/cloudinary.js

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
];

const DEFAULT_MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 Mo

/**
 * Valide un fichier image avant son envoi vers Cloudinary.
 * @param {File} file
 * @param {number} [maxSizeBytes]
 */
export function validateImageFile(file, maxSizeBytes = DEFAULT_MAX_FILE_SIZE_BYTES) {
  if (!file || !(file instanceof File)) {
    throw new Error("Aucun fichier valide n'a été sélectionné.");
  }

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error(
      `Format d'image non autorisé (${file.type || "inconnu"}). Formats acceptés : JPG, PNG, WEBP, GIF, AVIF.`
    );
  }

  if (file.size <= 0) {
    throw new Error("Le fichier sélectionné est vide.");
  }

  if (file.size > maxSizeBytes) {
    const maxMb = (maxSizeBytes / (1024 * 1024)).toFixed(1);
    throw new Error(`L'image dépasse la taille maximale autorisée (${maxMb} Mo).`);
  }
}

/**
 * Envoie une image vers Cloudinary via un Upload Preset non signé (sans secret côté frontend).
 *
 * @param {File} file - Fichier image à uploader.
 * @param {Object} [options]
 * @param {string} [options.folder] - Dossier cible optionnel sur Cloudinary.
 * @param {number} [options.maxSizeBytes] - Taille maximale en octets (5 Mo par défaut).
 * @returns {Promise<{secure_url: string, public_id: string, width: number, height: number, format: string}>}
 */
export async function uploadImageToCloudinary(file, options = {}) {
  const { folder, maxSizeBytes = DEFAULT_MAX_FILE_SIZE_BYTES } = options;

  validateImageFile(file, maxSizeBytes);

  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME?.trim();
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET?.trim();

  if (!cloudName || !uploadPreset) {
    throw new Error(
      "Configuration Cloudinary manquante. Vérifiez VITE_CLOUDINARY_CLOUD_NAME et VITE_CLOUDINARY_UPLOAD_PRESET dans votre fichier .env.local."
    );
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);

  if (folder) {
    formData.append("folder", folder);
  }

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`;

  let response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      body: formData,
    });
  } catch (networkError) {
    throw new Error(
      `Impossible de contacter Cloudinary. Vérifiez votre connexion internet (${networkError.message}).`
    );
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error(
      `Réponse invalide reçue de Cloudinary (HTTP ${response.status}).`
    );
  }

  if (!response.ok) {
    const apiMessage = data?.error?.message || `Erreur HTTP ${response.status}`;
    throw new Error(`Échec de l'upload Cloudinary : ${apiMessage}`);
  }

  if (!data?.secure_url || !data?.public_id) {
    throw new Error("La réponse Cloudinary ne contient pas les informations attendues (secure_url / public_id).");
  }

  return {
    secure_url: data.secure_url,
    public_id: data.public_id,
    width: data.width ?? null,
    height: data.height ?? null,
    format: data.format ?? "",
  };
}

const DEFAULT_MAX_PDF_SIZE_BYTES = 10 * 1024 * 1024; // 10 Mo

/**
 * Envoie un fichier CV (PDF) vers Cloudinary via le même Upload Preset non signé.
 * Utilise l'endpoint /raw/upload afin de préserver le téléchargement PDF direct.
 */
export async function uploadPdfToCloudinary(file, options = {}) {
  const { folder = "portfolio/cv", maxSizeBytes = DEFAULT_MAX_PDF_SIZE_BYTES } = options;

  if (!file || !(file instanceof File)) {
    throw new Error("Aucun fichier PDF valide n'a été sélectionné.");
  }

  const isPdf =
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) {
    throw new Error("Seuls les fichiers PDF (.pdf) sont autorisés pour le CV.");
  }

  if (file.size <= 0) {
    throw new Error("Le fichier PDF sélectionné est vide.");
  }

  if (file.size > maxSizeBytes) {
    const maxMb = (maxSizeBytes / (1024 * 1024)).toFixed(0);
    throw new Error(`Le CV PDF dépasse la taille maximale autorisée (${maxMb} Mo).`);
  }

  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME?.trim();
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET?.trim();

  if (!cloudName || !uploadPreset) {
    throw new Error(
      "Configuration Cloudinary manquante. Vérifiez VITE_CLOUDINARY_CLOUD_NAME et VITE_CLOUDINARY_UPLOAD_PRESET."
    );
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);
  if (folder) {
    formData.append("folder", folder);
  }

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/raw/upload`;

  let response;
  try {
    response = await fetch(endpoint, { method: "POST", body: formData });
  } catch (networkError) {
    throw new Error(`Impossible de contacter Cloudinary (${networkError.message}).`);
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error(`Réponse invalide reçue de Cloudinary (HTTP ${response.status}).`);
  }

  if (!response.ok || !data?.secure_url) {
    const apiMessage = data?.error?.message || `Erreur HTTP ${response.status}`;
    throw new Error(`Échec de l'upload du CV sur Cloudinary : ${apiMessage}`);
  }

  return {
    secure_url: data.secure_url,
    public_id: data.public_id || "",
    bytes: data.bytes ?? file.size,
  };
}
