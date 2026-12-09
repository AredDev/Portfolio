// src/utils/cvGenerator.js
// Génère une vue A4 fidèle au design du CV à partir des données dynamiques Firebase
// (profil, projets, compétences, parcours académique) et ouvre l'export PDF natif.

import {
  DEFAULT_ACADEMIC,
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
  DEFAULT_SKILLS,
} from "../data/defaultPortfolioData";

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildDynamicCvHtml({ profile, projects, skills, academic }) {
  const p = { ...DEFAULT_PROFILE, ...(profile || {}) };
  const activeProjects = (
    Array.isArray(projects) && projects.length > 0 ? projects : DEFAULT_PROJECTS
  )
    .filter((proj) => proj && proj.visible !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .slice(0, 10);

  const activeSkills = (
    Array.isArray(skills) && skills.length > 0 ? skills : DEFAULT_SKILLS
  ).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const activeAcademic = (
    Array.isArray(academic) && academic.length > 0 ? academic : DEFAULT_ACADEMIC
  ).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const hobbies = (p.cvHobbies || DEFAULT_PROFILE.cvHobbies)
    .split(",")
    .map((h) => h.trim())
    .filter(Boolean);

  const githubHandle = p.github
    ? p.github.replace(/^https?:\/\/(www\.)?github\.com\//i, "").replace(/\/$/, "")
    : "AredDev";

  const academicHtml = activeAcademic
    .map(
      (item) => `
      <div class="edu-item">
        <div class="edu-year">${escapeHtml(item.year)}</div>
        <div class="edu-deg">${escapeHtml(item.degreeFr)}</div>
        ${
          item.institutionFr
            ? `<div class="edu-inst">${escapeHtml(item.institutionFr)}</div>`
            : ""
        }
      </div>`
    )
    .join("");

  const projectsHtml = activeProjects
    .map((proj) => {
      const techs =
        Array.isArray(proj.technologies) && proj.technologies.length > 0
          ? `(${proj.technologies.join(", ")})`
          : "";
      return `
      <div class="exp-item">
        <div class="exp-title">
          ${escapeHtml(proj.roleFr || "Développeur FullStack")}
          <span class="sep">|</span>
          ${escapeHtml(proj.nameFr || proj.name)}
        </div>
        <div class="exp-desc">
          ${escapeHtml(proj.descriptionFr || proj.categoryFr || "")}
          ${techs ? `<span class="exp-tech">${escapeHtml(techs)}</span>` : ""}
        </div>
      </div>`;
    })
    .join("");

  const skillsHtml = activeSkills
    .map(
      (cat) => `
      <div class="skill-row">
        <span class="skill-cat">${escapeHtml(cat.categoryFr)} :</span>
        <span class="skill-list">${escapeHtml((cat.skills || []).join(", "))}</span>
      </div>`
    )
    .join("");

  const hobbiesHtml = hobbies
    .map((h) => `<div class="hobby-item">• ${escapeHtml(h)}</div>`)
    .join("");

  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <title>CV — ANDRIAMIDERA Mandefimanantsoa</title>
  <style>
    @page { size: A4 portrait; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      background: #e5e7eb;
      color: #1f2937;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .toolbar {
      position: sticky;
      top: 0;
      z-index: 20;
      background: #0d0d0d;
      color: #fff;
      padding: 12px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid rgba(255,255,255,0.12);
    }
    .toolbar button {
      background: #FF4E00;
      color: #fff;
      border: none;
      border-radius: 999px;
      padding: 9px 20px;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
    }
    .page {
      width: 210mm;
      min-height: 297mm;
      margin: 20px auto;
      background: #ffffff;
      box-shadow: 0 20px 50px rgba(0,0,0,0.15);
      display: flex;
      flex-direction: column;
    }
    .header {
      background: #323B4C;
      color: #ffffff;
      padding: 28px 36px;
    }
    .header h1 {
      font-size: 24px;
      font-weight: 800;
      letter-spacing: 0.02em;
    }
    .header p {
      margin-top: 6px;
      font-size: 14px;
      color: #d1d5db;
    }
    .intro {
      padding: 18px 36px 14px;
      font-size: 11.5px;
      line-height: 1.55;
      color: #374151;
      border-bottom: 1px solid #e5e7eb;
    }
    .body {
      display: grid;
      grid-template-columns: 32% 68%;
      flex: 1;
    }
    .left {
      padding: 20px 24px 24px 36px;
      border-right: 1px solid #d1d5db;
    }
    .right {
      padding: 20px 36px 24px 24px;
    }
    h2 {
      font-size: 16px;
      font-weight: 800;
      color: #1e3a5f;
      margin-bottom: 10px;
      margin-top: 18px;
    }
    .left h2:first-child, .right h2:first-child { margin-top: 0; }
    .label { font-size: 11px; font-weight: 700; color: #111827; margin-top: 8px; }
    .val { font-size: 11px; color: #374151; word-break: break-word; }
    .edu-item { margin-bottom: 10px; }
    .edu-year { font-size: 11px; font-weight: 700; color: #111827; }
    .edu-deg { font-size: 10.5px; color: #374151; }
    .edu-inst { font-size: 9.5px; color: #6b7280; }
    .hobby-item { font-size: 11px; color: #374151; margin-bottom: 4px; }
    .exp-item { margin-bottom: 11px; }
    .exp-title { font-size: 11.5px; font-weight: 700; color: #111827; }
    .exp-title .sep { color: #9ca3af; margin: 0 6px; }
    .exp-desc { font-size: 10.5px; color: #374151; line-height: 1.45; margin-top: 2px; }
    .exp-tech { display: block; color: #4b5563; font-weight: 600; margin-top: 2px; }
    .skill-row { font-size: 10.5px; margin-bottom: 6px; line-height: 1.45; }
    .skill-cat { font-weight: 700; color: #111827; }
    .skill-list { color: #374151; }
    @media print {
      body { background: #ffffff; }
      .toolbar { display: none; }
      .page { margin: 0; box-shadow: none; width: 100%; min-height: auto; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <span>Aperçu du CV généré dynamiquement depuis Firebase</span>
    <button onclick="window.print()">Enregistrer en PDF / Imprimer</button>
  </div>
  <div class="page">
    <div class="header">
      <h1>ANDRIAMIDERA Mandefimanantsoa</h1>
      <p>${escapeHtml(p.cvJobTitle || DEFAULT_PROFILE.cvJobTitle)}</p>
    </div>
    <div class="intro">
      ${escapeHtml(p.bioFr || DEFAULT_PROFILE.bioFr)}
    </div>
    <div class="body">
      <div class="left">
        <h2>Contact</h2>
        <div class="label">Téléphone</div>
        <div class="val">${escapeHtml(p.phone)}</div>
        <div class="label">Adresse Email</div>
        <div class="val">${escapeHtml(p.email)}</div>

        <h2>Éducation</h2>
        ${academicHtml}

        <h2>Langues</h2>
        <div class="val"><strong>Français :</strong> Intermédiaire</div>
        <div class="val" style="margin-top:4px;"><strong>Anglais :</strong> Amateur</div>

        <h2>Loisirs</h2>
        ${hobbiesHtml}

        <h2>Portfolio &amp; Git</h2>
        <div class="val">andriamidera.netlify.app</div>
        <div class="val">${escapeHtml(githubHandle)}</div>
      </div>

      <div class="right">
        <h2>Expériences &amp; Projets</h2>
        ${projectsHtml}

        <h2>Compétences techniques</h2>
        ${skillsHtml}
      </div>
    </div>
  </div>
</body>
</html>`;
}

export function openGeneratedCvPreview({ profile, projects, skills, academic }) {
  const html = buildDynamicCvHtml({ profile, projects, skills, academic });
  const previewWindow = window.open("", "_blank");
  if (!previewWindow) {
    throw new Error(
      "Le navigateur a bloqué la fenêtre d'aperçu du CV. Autorisez les pop-ups pour ce site."
    );
  }
  previewWindow.document.open();
  previewWindow.document.write(html);
  previewWindow.document.close();
}
