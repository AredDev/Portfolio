# DT – Dera & Tafita
## Application Mobile de Gestion de Kinésithérapie (Offline-First)

---

## 1. Présentation générale

**DT (Dera & Tafita)** est une application mobile professionnelle conçue sur mesure pour **Tafita**, kinésithérapeute à Antananarivo.  
Elle permet d'organiser son activité quotidienne (visites à domicile et séances au cabinet) avec une approche **100 % Offline-First** : l'application fonctionne intégralement **sans connexion Internet**, puis synchronise ses données vers le cloud dès qu'une connexion est disponible.

---

## 2. Problèmes résolus

- **Fiabilité hors ligne** : toutes les données (patients, rendez-vous, notes, coordonnées GPS, alertes) sont stockées localement dans **SQLite** sur le téléphone.
- **Zéro oubli de séance** : double système de rappel local programmé directement sur le téléphone :
  1. **1 jour avant** → notification normale discrète pour préparer le lendemain.
  2. **1 heure avant** → **alarme type réveil (sonnerie 30 secondes + vibration)** pour ne jamais manquer un rendez-vous.
- **Gain de temps sur le terrain** : appel direct, SMS, ouverture de l'itinéraire Google Maps en 1 clic, détection des chevauchements d'horaires et bilan rapide en fin de séance.
- **Sauvegarde & pérennité** : synchronisation automatique via un moteur **Outbox** vers un serveur **NestJS + PostgreSQL** (avec gestion de conflits et sauvegardes).

---

## 3. Fonctionnalités principales

| Module | Fonctionnalités |
|---|---|
| **Accueil (Dashboard)** | Compteurs du jour (Total, Terminés, À venir), carte mise en avant du prochain rendez-vous, accès rapide patients, état réseau/synchro. |
| **Agenda (Calendrier)** | Vues **Jour / Semaine / Mois**, navigation fluide, indicateurs visuels des jours avec séances. |
| **Patients** | Création/édition/suppression douce, recherche instantanée, avatar par initiale, appel/SMS en 1 clic, notes et **historique complet avec bilans de fin de séance**. |
| **Rendez-vous** | Sélecteur visuel Date & Heure, avertissement de chevauchement d'horaire, statuts (*À venir, Terminée, Reportée, Annulée*), bilan post-séance, localisation GPS & Google Maps. |
| **Alertes & Réveil** | Double rappel automatique (1j avant + alarme 30s 1h avant), compteur dynamique de notifications non lues, reprogrammation/annulation automatique. |
| **Sécurité & Profil** | Authentification JWT + Argon2, mode hors ligne natif, déverrouillage local **Biométrie / Code PIN**, modification photo/email/profil, réinitialisation mot de passe par code 6 chiffres (Resend), mise à jour OTA directe dans Paramètres. |

---

## 4. Architecture technique

- **Mobile** : React Native + Expo SDK 58 + TypeScript strict + Expo Router
- **Stockage local** : SQLite (`expo-sqlite`) avec migrations versionnées, UUIDs v4, transactions et file d'attente Outbox
- **État & Formulaires** : Zustand, TanStack Query, React Hook Form + Zod
- **Notifications & Sécurité** : `expo-notifications` (canaux Android dédiés), `expo-audio`, `expo-secure-store`, `expo-local-authentication`
- **Backend** : NestJS + TypeScript + Prisma ORM + PostgreSQL (hébergé sur Render en HTTPS) + Resend (emails)
- **Mises à jour** : `expo-updates` (EAS Update) pour mettre à jour l'app sans désinstaller

---

## 5. Liste des 15 écrans design inclus (`ecrans_design/`)

1. `01_Splash_Screen.html` — Écran d'accueil & identité DT
2. `02_Login.html` — Connexion (en ligne & mode hors ligne)
3. `03_Forgot_Password.html` — Récupération de mot de passe par code email
4. `04_Main_Dashboard__Home_.html` — Tableau de bord principal (Accueil)
5. `05_Calendar.html` — Agenda (Jour / Semaine / Mois)
6. `06_Appointment_List.html` — Liste globale & filtres des rendez-vous
7. `07_Create_Appointment.html` — Création / modification d'une séance
8. `08_Appointment_Details.html` — Détails d'une séance & bilan
9. `09_Patient_Management.html` — Liste & recherche des patients
10. `10_Patient_Details.html` — Fiche patient & historique des séances
11. `11_Location___Map.html` — Localisation & itinéraire Maps
12. `12_Notifications.html` — Centre d'alertes & test sonnerie
13. `13_User_Profile.html` — Profil praticienne & statistiques
14. `14_Settings.html` — Paramètres, sécurité, synchro & mises à jour
15. `15_Empty___Error_States.html` — États vides, hors ligne et erreurs

---

## 6. Identité visuelle (Design System Stitch)

- **Surface principale** : `#F3F0EC` (beige chaud apaisant)
- **Couleur primaire** : `#6D1ED4` (violet DT) & conteneur `#EDE3F9`
- **Surface sombre (Navigation & Logo)** : `#1D1924` (Obsidian)
- **Accents** : Menthe `#9EE69E`, Lavande `#F5E2F1`, Periwinkle `#9BA5FA`
- **Typographies** : *Plus Jakarta Sans* (titres), *Instrument Sans* (corps), *Source Code Pro* (horaires & coordonnées)
