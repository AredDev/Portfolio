// src/data/defaultPortfolioData.js
// Source de vérité partagée pour l'import initial dans Firebase et le fallback public.

import siriusImg from "../images/sirius.webp";
import proImg from "../images/pro.jpg";
import tourImg from "../images/tour.jpg";
import ibiznaImg from "../images/ibizna.webp";
import ittImg from "../images/itt.jpg";
import hihaonaImg from "../images/hihaona.webp";
import placeholderImg from "../images/placeholder.png";
import portfolioImg from "../images/portfolio.jpg";
import devisImg from "../images/devis.jpg";
import dtCoverImg from "../images/dt-cover.png";

import paieDashboard from "../images/paie/dashboard.jpg";
import paieBienvenue from "../images/paie/Bienevenue.png";
import paieLogin from "../images/paie/Login.png";
import paieEmployes from "../images/paie/Employés.png";
import paiePeriodes from "../images/paie/Périodes.png";
import paieRubrique from "../images/paie/Rubrique.png";
import paieCotisation from "../images/paie/Cotisation.png";
import paieBareme from "../images/paie/Bareme.png";
import paieVariable from "../images/paie/Variable mensuel.png";
import paieBulletin from "../images/paie/Bulletin de paie.png";
import paieUser from "../images/paie/User.png";

import ihiraPhotos from "../images/ihira/photos.png";
import ihiraAccueil from "../images/ihira/Accueil 1.png";
import ihiraFandraisana from "../images/ihira/Fandraisana.png";
import ihiraLogo from "../images/ihira/Logo.png";
import ihiraTononkira from "../images/ihira/Tononkira.png";
import ihiraTononkira1 from "../images/ihira/Tononkira – 1.png";
import ihiraTononkira2 from "../images/ihira/Tononkira – 2.png";

export const LOCAL_IMAGE_MAP = {
  devis: devisImg,
  sirius: siriusImg,
  pro: proImg,
  tour: tourImg,
  ibizna: ibiznaImg,
  itt: ittImg,
  hihaona: hihaonaImg,
  placeholder: placeholderImg,
  portfolio: portfolioImg,
  dtCover: dtCoverImg,
  paieDashboard,
  paieBienvenue,
  paieLogin,
  paieEmployes,
  paiePeriodes,
  paieRubrique,
  paieCotisation,
  paieBareme,
  paieVariable,
  paieBulletin,
  paieUser,
  ihiraPhotos,
  ihiraAccueil,
  ihiraFandraisana,
  ihiraLogo,
  ihiraTononkira,
  ihiraTononkira1,
  ihiraTononkira2,
};

export function resolveLocalImage(key) {
  if (!key) return "";
  return LOCAL_IMAGE_MAP[key] || "";
}

export function resolveProjectImage(project) {
  if (project?.imageUrl && project.imageUrl.trim()) {
    return project.imageUrl.trim();
  }
  if (project?.localImageKey && LOCAL_IMAGE_MAP[project.localImageKey]) {
    return LOCAL_IMAGE_MAP[project.localImageKey];
  }
  const fallbackProject = DEFAULT_PROJECTS.find((p) => String(p.id) === String(project?.id));
  if (fallbackProject?.localImageKey) {
    return LOCAL_IMAGE_MAP[fallbackProject.localImageKey] || placeholderImg;
  }
  return placeholderImg;
}

export function resolveGalleryImage(item) {
  if (item?.url && item.url.trim()) return item.url.trim();
  if (item?.src && item.src.trim()) return item.src.trim();
  if (item?.localImageKey && LOCAL_IMAGE_MAP[item.localImageKey]) {
    return LOCAL_IMAGE_MAP[item.localImageKey];
  }
  return placeholderImg;
}

export const DEFAULT_PROJECTS = [
  {
    id: 14,
    nameFr: "DT",
    nameEn: "DT",
    categoryFr: "Application Mobile Santé (Offline-First)",
    categoryEn: "Offline-First Healthcare Mobile App",
    roleFr: "Conception & Dev Fullstack (Mobile & Backend)",
    roleEn: "Design & Fullstack Dev (Mobile & Backend)",
    descriptionFr:
      "Application mobile 100 % Offline-First de gestion de kinésithérapie (patients, agenda Jour/Semaine/Mois, bilans, double rappel J-1 et alarme 30s H-1, GPS/Maps, biométrie) avec SQLite + synchro Outbox vers NestJS & PostgreSQL.",
    descriptionEn:
      "100% Offline-First physiotherapy management mobile app (patients, calendar, session reports, dual reminders & 30s alarm, GPS/Maps, biometrics) powered by SQLite + Outbox sync to NestJS & PostgreSQL.",
    technologies: ["React Native", "TypeScript", "NestJS", "PostgreSQL", "Prisma"],
    demoUrl: "/dt-presentation/index.html",
    githubUrl: "",
    imageUrl: "",
    imagePublicId: "",
    localImageKey: "dtCover",
    gallery: [],
    order: 0,
    visible: true,
    status: "",
  },
  {
    id: 11,
    nameFr: "Devis App",
    nameEn: "Devis App",
    categoryFr: "Demande de désinfection",
    categoryEn: "Disinfection Request",
    roleFr: "Designer & Développeur",
    roleEn: "Designer & Developer",
    descriptionFr: "Application web de demande de devis pour services de désinfection.",
    descriptionEn: "Web application for disinfection service quote requests.",
    technologies: ["Next.js", "Supabase"],
    demoUrl: "https://devis-app-eta.vercel.app/",
    githubUrl: "",
    imageUrl: "",
    imagePublicId: "",
    localImageKey: "devis",
    gallery: [],
    order: 0,
    visible: true,
    status: "",
  },
  {
    id: 12,
    nameFr: "Paie Pro",
    nameEn: "Paie Pro",
    categoryFr: "Logiciel de paie",
    categoryEn: "Payroll Software",
    roleFr: "Designer & Dev Frontend",
    roleEn: "Designer & Frontend Dev",
    descriptionFr: "Logiciel complet de gestion de paie (employés, périodes, cotisations, IRSA, bulletins).",
    descriptionEn: "Complete payroll management software (employees, periods, contributions, IRSA, payslips).",
    technologies: ["TypeScript", "Node.js"],
    demoUrl: "",
    githubUrl: "",
    imageUrl: "",
    imagePublicId: "",
    localImageKey: "paieDashboard",
    gallery: [
      { localImageKey: "paieDashboard", titleFr: "Tableau de bord", titleEn: "Dashboard" },
      { localImageKey: "paieBienvenue", titleFr: "Écran d'accueil", titleEn: "Welcome screen" },
      { localImageKey: "paieLogin", titleFr: "Page de connexion", titleEn: "Login page" },
      { localImageKey: "paieEmployes", titleFr: "Gestion des employés", titleEn: "Employee management" },
      { localImageKey: "paiePeriodes", titleFr: "Périodes de paie", titleEn: "Payroll periods" },
      { localImageKey: "paieRubrique", titleFr: "Configuration des rubriques", titleEn: "Payroll items config" },
      { localImageKey: "paieCotisation", titleFr: "Cotisations sociales", titleEn: "Social contributions" },
      { localImageKey: "paieBareme", titleFr: "Barème IRSA", titleEn: "IRSA tax scale" },
      { localImageKey: "paieVariable", titleFr: "Saisie des variables mensuelles", titleEn: "Monthly variables" },
      { localImageKey: "paieBulletin", titleFr: "Génération de bulletin de paie", titleEn: "Payslip generation" },
      { localImageKey: "paieUser", titleFr: "Profil administrateur", titleEn: "Admin profile" },
    ],
    order: 1,
    visible: true,
    status: "",
  },
  {
    id: 1,
    nameFr: "Sirius Expédition",
    nameEn: "Sirius Expédition",
    categoryFr: "Web Touristique",
    categoryEn: "Tourism Web App",
    roleFr: "Développeur Frontend",
    roleEn: "Frontend Developer",
    descriptionFr: "Site web touristique dédié aux circuits et expéditions.",
    descriptionEn: "Tourism website dedicated to tours and expeditions.",
    technologies: ["React", "Express", "TailwindCSS"],
    demoUrl: "https://surius.netlify.app",
    githubUrl: "",
    imageUrl: "",
    imagePublicId: "",
    localImageKey: "sirius",
    gallery: [],
    order: 2,
    visible: true,
    status: "",
  },
  {
    id: 2,
    nameFr: "Antsika Tour",
    nameEn: "Antsika Tour",
    categoryFr: "Web Touristique",
    categoryEn: "Tourism Web App",
    roleFr: "Frontend & Designer",
    roleEn: "Frontend Developer & Designer",
    descriptionFr: "Plateforme web touristique avec présentation des destinations.",
    descriptionEn: "Tourism web platform showcasing destinations.",
    technologies: ["Laravel", "React", "TailwindCSS"],
    demoUrl: "https://antsikatour.netlify.app",
    githubUrl: "",
    imageUrl: "",
    imagePublicId: "",
    localImageKey: "tour",
    gallery: [],
    order: 3,
    visible: true,
    status: "",
  },
  {
    id: 3,
    nameFr: "Ask'ibizna",
    nameEn: "Ask'ibizna",
    categoryFr: "Business Agricole",
    categoryEn: "Agricultural Business",
    roleFr: "Designer",
    roleEn: "Designer",
    descriptionFr: "Plateforme dédiée au business agricole et aux producteurs.",
    descriptionEn: "Platform dedicated to agricultural business and producers.",
    technologies: ["Symfony", "React", "TailwindCSS"],
    demoUrl: "https://ask-ibizna.netlify.app",
    githubUrl: "",
    imageUrl: "",
    imagePublicId: "",
    localImageKey: "ibizna",
    gallery: [],
    order: 4,
    visible: true,
    status: "",
  },
  {
    id: 4,
    nameFr: "Itt Mada",
    nameEn: "Itt Mada",
    categoryFr: "Agence Numérique",
    categoryEn: "Digital Agency",
    roleFr: "Développeur Frontend",
    roleEn: "Frontend Developer",
    descriptionFr: "Site vitrine d'une agence numérique.",
    descriptionEn: "Showcase website for a digital agency.",
    technologies: ["React", "Node.js"],
    demoUrl: "https://ittmada.netlify.app",
    githubUrl: "",
    imageUrl: "",
    imagePublicId: "",
    localImageKey: "itt",
    gallery: [],
    order: 5,
    visible: true,
    status: "",
  },
  {
    id: 5,
    nameFr: "Hihaona",
    nameEn: "Hihaona",
    categoryFr: "Plateforme de Rencontre",
    categoryEn: "Dating Platform",
    roleFr: "Designer & Frontend",
    roleEn: "Designer & Frontend",
    descriptionFr: "Application web de rencontre et de mise en relation.",
    descriptionEn: "Web dating and matchmaking platform.",
    technologies: ["NestJS", "React", "TailwindCSS"],
    demoUrl: "https://hihaonabizness.netlify.app",
    githubUrl: "",
    imageUrl: "",
    imagePublicId: "",
    localImageKey: "hihaona",
    gallery: [],
    order: 6,
    visible: true,
    status: "",
  },
  {
    id: 6,
    nameFr: "Ask'Pro",
    nameEn: "Ask'Pro",
    categoryFr: "Gestion de Rendez-vous",
    categoryEn: "Appointment Management",
    roleFr: "Développeur Frontend",
    roleEn: "Frontend Developer",
    descriptionFr: "Plateforme de gestion et de prise de rendez-vous professionnels.",
    descriptionEn: "Professional appointment scheduling and management platform.",
    technologies: ["Laravel", "TypeScript", "TailwindCSS"],
    demoUrl: "https://ask-pro.netlify.app",
    githubUrl: "",
    imageUrl: "",
    imagePublicId: "",
    localImageKey: "pro",
    gallery: [],
    order: 7,
    visible: true,
    status: "",
  },
  {
    id: 7,
    nameFr: "Gestion de contrôle d'accès",
    nameEn: "Access Control Management",
    categoryFr: "Application Mobile",
    categoryEn: "Mobile App",
    roleFr: "Designer, Frontend & Backend",
    roleEn: "Designer, Frontend & Backend Developer",
    descriptionFr: "Application de gestion et suivi des contrôles d'accès.",
    descriptionEn: "Access control tracking and management application.",
    technologies: ["Laravel", "React"],
    demoUrl: "",
    githubUrl: "",
    imageUrl: "",
    imagePublicId: "",
    localImageKey: "placeholder",
    gallery: [],
    order: 8,
    visible: true,
    status: "",
  },
  {
    id: 8,
    nameFr: "Portfolio",
    nameEn: "Portfolio",
    categoryFr: "Site Personnel",
    categoryEn: "Personal Website",
    roleFr: "Frontend & Designer",
    roleEn: "Frontend Developer & Designer",
    descriptionFr: "Portfolio personnel interactif avec animations et Firebase.",
    descriptionEn: "Interactive personal portfolio with animations and Firebase.",
    technologies: ["React", "TailwindCSS", "Firebase"],
    demoUrl: "",
    githubUrl: "",
    imageUrl: "",
    imagePublicId: "",
    localImageKey: "portfolio",
    gallery: [],
    order: 9,
    visible: true,
    status: "",
  },
  {
    id: 9,
    nameFr: "iSmart",
    nameEn: "iSmart",
    categoryFr: "Gestion d'emploi du temps",
    categoryEn: "Schedule Management",
    roleFr: "Fullstack Mobile (React Native & Nest)",
    roleEn: "Fullstack Mobile Developer (React Native & Nest)",
    descriptionFr: "Application mobile de gestion d'emploi du temps universitaire.",
    descriptionEn: "Mobile application for academic schedule management.",
    technologies: ["React", "NestJS"],
    demoUrl: "",
    githubUrl: "",
    imageUrl: "",
    imagePublicId: "",
    localImageKey: "placeholder",
    gallery: [],
    order: 10,
    visible: true,
    status: "En attente",
  },
  {
    id: 10,
    nameFr: "iHira",
    nameEn: "iHira",
    categoryFr: "Répartition chorale",
    categoryEn: "Choir Distribution",
    roleFr: "Développeur Mobile (Flutter)",
    roleEn: "Mobile Developer (Flutter)",
    descriptionFr: "Application mobile Flutter pour la gestion des chants et la répartition chorale.",
    descriptionEn: "Flutter mobile application for hymns and choir vocal distribution.",
    technologies: ["Flutter", "Dart"],
    demoUrl: "",
    githubUrl: "",
    imageUrl: "",
    imagePublicId: "",
    localImageKey: "ihiraPhotos",
    gallery: [
      { localImageKey: "ihiraPhotos", titleFr: "Aperçu des écrans iHira", titleEn: "iHira screens overview" },
      { localImageKey: "ihiraLogo", titleFr: "Logo de l'application", titleEn: "Application logo" },
      { localImageKey: "ihiraFandraisana", titleFr: "Écran de bienvenue (Fandraisana)", titleEn: "Welcome screen (Fandraisana)" },
      { localImageKey: "ihiraAccueil", titleFr: "Liste des chants (Accueil)", titleEn: "Songs list (Home)" },
      { localImageKey: "ihiraTononkira", titleFr: "Paroles & Accords (Tononkira)", titleEn: "Lyrics & Chords (Tononkira)" },
      { localImageKey: "ihiraTononkira1", titleFr: "Navigation des strophes", titleEn: "Verse navigation" },
      { localImageKey: "ihiraTononkira2", titleFr: "Détails & Répartition vocale", titleEn: "Details & Vocal distribution" },
    ],
    order: 11,
    visible: true,
    status: "",
  },
];

export const DEFAULT_SKILLS = [
  {
    id: "skill_langages",
    badgeLetter: "L",
    categoryFr: "LANGAGE DE PROGRAMMATION",
    categoryEn: "PROGRAMMING LANGUAGES",
    skills: ["JavaScript", "TypeScript", "Python", "PHP"],
    order: 0,
  },
  {
    id: "skill_frontend",
    badgeLetter: "F",
    categoryFr: "FRONTEND",
    categoryEn: "FRONTEND",
    skills: ["ReactJS", "VueJS", "NextJS", "TailwindCSS", "React Native"],
    order: 1,
  },
  {
    id: "skill_design",
    badgeLetter: "U",
    categoryFr: "UI/UX DESIGN",
    categoryEn: "UI/UX DESIGN",
    skills: ["Adobe XD", "Figma"],
    order: 2,
  },
  {
    id: "skill_backend",
    badgeLetter: "B",
    categoryFr: "BACKEND",
    categoryEn: "BACKEND",
    skills: ["NodeJS", "Laravel", "ExpressJS"],
    order: 3,
  },
  {
    id: "skill_db",
    badgeLetter: "D",
    categoryFr: "BASE DE DONNÉES",
    categoryEn: "DATABASES",
    skills: ["MySQL", "PostgreSQL", "MS Access", "MongoDB", "Firebase", "Supabase"],
    order: 4,
  },
  {
    id: "skill_versioning",
    badgeLetter: "O",
    categoryFr: "OUTILS DE VERSIONNING",
    categoryEn: "VERSION CONTROL",
    skills: ["GitHub", "GitLab"],
    order: 5,
  },
];

export const DEFAULT_ACADEMIC = [
  {
    id: "academic_2025_2026",
    year: "2025 - 2026",
    degreeFr: "DEUXIÈME ANNÉE DE MASTER",
    degreeEn: "SECOND YEAR OF MASTER'S DEGREE",
    institutionFr: "ÉCOLE NATIONALE D'INFORMATIQUE",
    institutionEn: "NATIONAL SCHOOL OF COMPUTER SCIENCE (ENI)",
    descriptionFr: "",
    descriptionEn: "",
    order: 0,
  },
  {
    id: "academic_2024_2025",
    year: "2024 - 2025",
    degreeFr: "PREMIÈRE ANNÉE DE MASTER",
    degreeEn: "FIRST YEAR OF MASTER'S DEGREE",
    institutionFr: "ÉCOLE NATIONALE D'INFORMATIQUE",
    institutionEn: "NATIONAL SCHOOL OF COMPUTER SCIENCE (ENI)",
    descriptionFr: "",
    descriptionEn: "",
    order: 1,
  },
  {
    id: "academic_2023_2024",
    year: "2023 - 2024",
    degreeFr: "TROISIÈME ANNÉE DE LICENCE",
    degreeEn: "THIRD YEAR OF BACHELOR'S DEGREE",
    institutionFr: "ÉCOLE NATIONALE D'INFORMATIQUE",
    institutionEn: "NATIONAL SCHOOL OF COMPUTER SCIENCE (ENI)",
    descriptionFr: "",
    descriptionEn: "",
    order: 2,
  },
  {
    id: "academic_2022_2023",
    year: "2022 - 2023",
    degreeFr: "DEUXIÈME ANNÉE DE LICENCE",
    degreeEn: "SECOND YEAR OF BACHELOR'S DEGREE",
    institutionFr: "ÉCOLE NATIONALE D'INFORMATIQUE",
    institutionEn: "NATIONAL SCHOOL OF COMPUTER SCIENCE (ENI)",
    descriptionFr: "",
    descriptionEn: "",
    order: 3,
  },
  {
    id: "academic_2021_2022",
    year: "2021 - 2022",
    degreeFr: "PREMIÈRE ANNÉE DE LICENCE",
    degreeEn: "FIRST YEAR OF BACHELOR'S DEGREE",
    institutionFr: "ÉCOLE NATIONALE D'INFORMATIQUE",
    institutionEn: "NATIONAL SCHOOL OF COMPUTER SCIENCE (ENI)",
    descriptionFr: "",
    descriptionEn: "",
    order: 4,
  },
];

export const DEFAULT_PROFILE = {
  phone: "+261 34 17 127 42",
  email: "derasosialy@gmail.com",
  calendly: "https://calendly.com/derasosialy/new-meeting",
  github: "https://github.com/Areddev",
  facebook: "https://www.facebook.com/dera.andriamidera",
  linkedin: "",
  bioFr:
    "J'ai créé mon portfolio pour vous montrer mes compétences et vous faire gagner du temps dans vos projets !",
  bioEn:
    "I created my portfolio to show you my skills and save you time in your projects!",
  sloganFr:
    "Développeur passionné, je transforme vos idées en solutions digitales modernes et performantes.",
  sloganEn:
    "Passionate developer, I turn your ideas into modern and high-performing digital solutions.",
  copyrightText: "portfolio dera",
  dynamicCopyrightYear: true,
  cvUrl: "",
  cvPublicId: "",
  cvJobTitle: "Ingénieur en Informatique — Développeur Web & Mobile",
  cvHobbies: "Basket, Ping-pong, Jeux vidéo",
};
