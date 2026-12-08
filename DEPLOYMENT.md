# Guide de Déploiement Production — Portfolio Dera + Admin

Ce guide récapitule les opérations manuelles à effectuer pour déployer le portfolio et son espace d'administration `/admin` en production (Vercel + Firebase Plan Spark + Cloudinary Free).

---

## 1. Variables d'environnement à configurer sur Vercel

Dans votre projet Vercel (**Settings → Environment Variables**), ajoutez les variables suivantes (sans jamais y mettre de secret Cloudinary) :

| Variable | Valeur / Description |
| :--- | :--- |
| `VITE_FIREBASE_API_KEY` | Clé API Web Firebase (`portfolio-b1509`) |
| `VITE_FIREBASE_AUTH_DOMAIN` | `portfolio-b1509.firebaseapp.com` |
| `VITE_FIREBASE_DATABASE_URL` | `https://portfolio-b1509-default-rtdb.firebaseio.com` |
| `VITE_FIREBASE_PROJECT_ID` | `portfolio-b1509` |
| `VITE_FIREBASE_STORAGE_BUCKET` | `portfolio-b1509.appspot.com` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | `810882699073` |
| `VITE_FIREBASE_APP_ID` | `1:810882699073:web:9fa7159208654f07145bc0` |
| `VITE_FIREBASE_MEASUREMENT_ID` | `G-4X9B0K910J` |
| `VITE_ADMIN_UID` | `dIBzBE5jsSPebkpkYCNxetPwIa43` |
| `VITE_CLOUDINARY_CLOUD_NAME` | `pejtsz18` |
| `VITE_CLOUDINARY_UPLOAD_PRESET` | `portfolio_unsigned` |

> **Sécurité :** Ne renseignez jamais `CLOUDINARY_API_SECRET` ou `CLOUDINARY_API_KEY` dans Vercel pour le frontend React.

---

## 2. Configuration Firebase

### A. Firebase Authentication
1. Console Firebase → **Security → Authentication → Sign-in method** :
   - Vérifiez que **Email/Password** est activé et qu'aucune inscription publique n'est exposée dans l'application.
2. **Authentication → Settings → Authorized domains** :
   - Ajoutez votre domaine de production Vercel (ex : `votre-portfolio.vercel.app` et votre domaine personnalisé si applicable).

### B. Firebase Realtime Database Rules
Les règles de référence se trouvent dans `database.rules.json`. Vérifiez qu'elles sont bien publiées dans **Realtime Database → Rules** :
- `projects` et `portfolio` : lecture publique, écriture **strictement réservée** à `auth.uid === 'dIBzBE5jsSPebkpkYCNxetPwIa43'`.
- `visits`, `visitsDaily/$date`, `likes/$projectId` : lecture publique, incrémentation validée par `+1` (`newData.val() === data.val() + 1`).

### C. Limites connues et recommandation App Check
Un compteur de visites ou de likes incrémenté directement depuis un navigateur public reste théoriquement exposé au spam automatisé (même avec `runTransaction`, `localStorage` et validation `+1`). Pour renforcer la protection sans backend payant, vous pouvez activer **Firebase App Check** (reCAPTCHA v3) dans la Console Firebase.

---

## 3. Configuration Cloudinary

- Cloud Name : `pejtsz18`
- Upload Preset : `portfolio_unsigned` (mode **Unsigned**).
- Conseil : si votre `CLOUDINARY_API_SECRET` a déjà été partagé dans un échange, pensez à le régénérer dans **Cloudinary → Settings → Access Keys**.

---

## 4. Routage SPA sur Vercel

Le fichier `vercel.json` à la racine redirige toutes les routes (`/about`, `/admin`, `/admin/login`) vers `/index.html` afin d'éviter toute erreur `404` lors d'un rechargement direct de page.

---

## 5. Checklist avant mise en ligne

- [ ] Variables d'environnement ajoutées dans Vercel
- [ ] Domaine Vercel ajouté dans Firebase Authentication → Authorized domains
- [ ] Règles `database.rules.json` publiées dans Firebase Realtime Database
- [ ] Vérification locale réussie : `/`, `/about`, `/admin/login`, `/admin`
- [ ] Projets initiaux, compétences, parcours et profil initialisés dans `/admin`
- [ ] `npm run build` validé sans erreur
