# Portfolio Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refondre le design du site public du portfolio en glassmorphism sombre animé (GSAP), bilingue FR/EN, sans toucher au serveur.

**Architecture:** Réécriture des trois fichiers front (`index.html`, `style.css`, `main.js`) en suivant la maquette validée `docs/superpowers/specs/assets/design-preview.html` ; migration de `portfolio.json` vers des champs `{fr, en}` avec fallback rétrocompatible ; adaptation minimale de l'admin. `server.js` intouché.

**Tech Stack:** Vanilla JS, CSS custom properties, GSAP 3 + ScrollTrigger (servis en local), Google Fonts (Space Grotesk / Inter / JetBrains Mono).

**Spec:** `docs/superpowers/specs/2026-06-10-portfolio-redesign-design.md`
**Maquette de référence (canonique pour couleurs/espacements/composants):** `docs/superpowers/specs/assets/design-preview.html`

**Pas de test runner dans ce projet** : chaque tâche se vérifie par commandes (`node --check`, `python3 -m json.tool`, `curl`) et contrôle navigateur. Le serveur local se lance avec `npm start` (port 3000).

---

### Task 1: Vendor GSAP en local

**Files:**
- Create: `public/js/vendor/gsap.min.js`
- Create: `public/js/vendor/ScrollTrigger.min.js`

- [ ] **Step 1: Télécharger les fichiers**

```bash
mkdir -p public/js/vendor
curl -fsSL https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js -o public/js/vendor/gsap.min.js
curl -fsSL https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js -o public/js/vendor/ScrollTrigger.min.js
```

- [ ] **Step 2: Vérifier**

Run: `wc -c public/js/vendor/*.js` — attendu : deux fichiers > 30 000 octets chacun.
Run: `node --check` n'est pas applicable (minifié UMD) ; vérifier la première ligne contient `gsap`.

- [ ] **Step 3: Commit**

```bash
git add public/js/vendor && git commit -m "Add GSAP + ScrollTrigger vendored locally"
```

---

### Task 2: Migrer portfolio.json au format bilingue

**Files:**
- Modify: `public/data/portfolio.json`

**Règles de migration :**
- Champs localisés → `{ "fr": "…", "en": "…" }` : `personal.title`, `personal.bio`, `personal.taglines` (tableau d'objets ou objet de tableaux — retenir **objet de tableaux** `{"fr": [...], "en": [...]}`), `experience[].title`, `experience[].description`, `experience[].achievements` (objet de tableaux), `experience[].duration` (« 2023 - Present » → fr « 2023 - Aujourd'hui »), `education[].degree`, `education[].description`, `projects[].description`, `projects[].features` (objet de tableaux).
- Inchangés : noms, `company`, `location`, `technologies`, dates, stats, `skills` (noms de technos + `soft` traduits → `soft` devient objet de tableaux FR/EN), certifications (noms officiels EN conservés).
- Exemple complet (expérience) :

```json
{
  "id": 1,
  "title": { "en": "DevOps Engineer", "fr": "Ingénieur DevOps" },
  "company": "Northeastern University",
  "location": "Oakland campus",
  "duration": { "en": "2023 - Present", "fr": "2023 - Aujourd'hui" },
  "description": {
    "en": "Spearheaded cloud infrastructure projects…",
    "fr": "Pilotage des projets d'infrastructure cloud…"
  },
  "technologies": ["Azure", "Terraform", "Ansible", "Python", "Git", "VMware", "RHEL"],
  "achievements": {
    "en": ["Reduced deployment time by 75%", "…"],
    "fr": ["Temps de déploiement réduit de 75%", "…"]
  }
}
```

- [ ] **Step 1: Réécrire `public/data/portfolio.json`** avec toutes les entrées migrées et les traductions FR rédigées (contenu EN existant conservé à l'identique).
- [ ] **Step 2: Valider le JSON**

Run: `python3 -m json.tool public/data/portfolio.json > /dev/null && echo OK` — attendu : `OK`.

- [ ] **Step 3: Commit**

```bash
git add public/data/portfolio.json && git commit -m "Migrate portfolio data to bilingual FR/EN format"
```

---

### Task 3: Réécrire index.html

**Files:**
- Modify: `public/index.html` (réécriture complète)

**Structure (ordre des sections, ids conservés pour l'admin et les ancres) :**
- `<head>` : meta description, title « Xavier Pierre — DevOps & Cloud Engineer », Google Fonts (Space Grotesk 400/600/700, Inter 400/500/600/800, JetBrains Mono 400/600), `style.css`.
- Curseur custom (`.cursor`, `.cursor-follower`), canvas `#particles-bg`, orbes `.orb.orb1/.orb2`, barre de progression `.scroll-progress`.
- `<nav id="navbar">` flottante : logo `XP.`, liens `#home #experience #skills #education #certifications #projects #contact` (textes via `data-i18n`), toggle `.lang-switch` (boutons FR/EN).
- Sections avec mêmes ids qu'aujourd'hui ; conteneurs dynamiques conservés : `.timeline`, `.hard-skills-grid`, `.education-cards`, `.cert-carousel`, `.projects-grid`, `.social-links`, formulaire `#contactForm` inchangé côté names (`name,email,subject,message`).
- Hero : badge dispo, `h1`, terminal (`.term` avec `#typingText`), bio `#heroBio`, CTA, stats `#statsGrid`.
- Tous les libellés statiques portent `data-i18n="clé"` (remplis par `main.js`).
- Panneau admin : bloc HTML existant conservé tel quel (lignes 180-304 de l'ancien fichier), scripts `vendor/gsap.min.js`, `vendor/ScrollTrigger.min.js`, `main.js`, `complete-admin-panel.js`.

- [ ] **Step 1: Réécrire le fichier** selon la maquette (`design-preview.html`) et la structure ci-dessus.
- [ ] **Step 2: Vérifier** — `npm start` puis `curl -s localhost:3000 | grep -c data-i18n` ≥ 15 ; la page se charge sans 404 (vérifier la console réseau).
- [ ] **Step 3: Commit** — `git add public/index.html && git commit -m "Rewrite index.html for new design"`

---

### Task 4: Réécrire style.css

**Files:**
- Modify: `public/css/style.css` (réécriture complète)

**Design system (extrait canonique de la maquette) :**

```css
:root {
  --bg: #0a0a14;
  --glass: rgba(255,255,255,.045);
  --glass-border: rgba(255,255,255,.12);
  --txt: #f1f5f9;
  --txt-2: #94a3b8;
  --cyan: #22d3ee;
  --violet: #a78bfa;
  --grad: linear-gradient(90deg, #22d3ee, #a78bfa);
  --font-display: 'Space Grotesk', sans-serif;
  --font-body: 'Inter', sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
}
```

**Composants à styler (reprendre les valeurs de la maquette) :** nav flottante verre, hero + terminal + stats, timeline (ligne dégradée, points lumineux, hover translateX), cartes compétences + barres `.bar > i` (remplissage piloté par GSAP, pas par animation CSS), cartes éducation/certifications, cartes projets (visuel faux chemin terminal), formulaire contact (labels flottants existants restylés), admin (styles existants conservés — copier le bloc admin de l'ancien CSS), responsive ≤ 880px (1 colonne, nav burger simple ou liens masqués + ancres), `@media (prefers-reduced-motion: reduce)` et ≤ 1024px : curseur/particules masqués, `cursor: auto`.

- [ ] **Step 1: Réécrire le fichier** (conserver à l'identique le bloc des styles `.admin-panel`/`.admin-*` de l'ancien CSS).
- [ ] **Step 2: Vérifier** — rechargement navigateur : rendu conforme à la maquette, admin ouvrable sans casse visuelle.
- [ ] **Step 3: Commit** — `git add public/css/style.css && git commit -m "Rewrite stylesheet with glassmorphism design system"`

---

### Task 5: Réécrire main.js (i18n + rendu + animations)

**Files:**
- Modify: `public/js/main.js` (réécriture complète)

**Mécanismes clés :**

```js
// Langue
function detectLang() {
  return localStorage.getItem('lang')
    || (navigator.language || 'en').toLowerCase().startsWith('fr') ? 'fr' : 'en';
} // ATTENTION précédence: parenthéser correctement le ternaire

let lang = detectLang();

// Accès champ localisé, rétrocompatible
function loc(v) {
  if (v == null) return '';
  if (typeof v === 'string' || Array.isArray(v)) return v;
  return v[lang] ?? v.en ?? Object.values(v)[0] ?? '';
}

// Libellés UI
const translations = {
  fr: { 'nav.home': 'Accueil', 'nav.experience': 'Expérience', /* … toutes les clés data-i18n */ },
  en: { 'nav.home': 'Home', /* … */ }
};
function applyI18n() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = translations[lang][el.dataset.i18n] ?? el.dataset.i18n;
  });
}

function setLang(l) { lang = l; localStorage.setItem('lang', l); applyI18n(); renderPortfolio(); }
```

- Rendu : conserver l'architecture existante (`loadPortfolioData` → `renderPortfolio` → render par section), en enveloppant chaque champ localisable avec `loc()`.
- Skills : grille de cartes par domaine (cloud → « Cloud », devops → « DevOps & IaC », programming → « Programmation »/« Programming », tools → « Outils »/« Tools », ai → « IA »/« AI ») ; `soft` rendu en chips dans une carte dédiée.
- Animations (toutes derrière `const motionOK = window.matchMedia('(prefers-reduced-motion: no-preference)').matches && innerWidth > 1024 && typeof gsap !== 'undefined'`) :
  - reveals ScrollTrigger par section (fade + y, stagger cartes) ;
  - compteurs stats (`gsap.to` sur un objet, `snap: 1`, suffixes conservés : « 11+ », « 99.9% ») ;
  - barres compétences : `gsap.fromTo(bar, {width:0}, {width: level+'%'})` au scroll ;
  - parallaxe orbes ; barre de progression scroll ;
  - curseur custom (lerp via rAF) et particules connectées (~55, lignes < 110px) — repris de la maquette.
- Sans GSAP/motion : tout le contenu visible par défaut (pas d'`opacity:0` initial en CSS ; les états initiaux sont posés par `gsap.set` uniquement).
- Typing effect : conservé, cible `#typingText` dans le terminal.
- Formulaire contact : logique d'envoi existante conservée (POST `/api/contact`), messages de statut traduits.

- [ ] **Step 1: Réécrire le fichier.**
- [ ] **Step 2: Vérifier la syntaxe** — Run: `node --check public/js/main.js` → exit 0.
- [ ] **Step 3: Vérifier au navigateur** — sections rendues avec données, toggle FR/EN opérationnel et persistant, animations actives desktop.
- [ ] **Step 4: Commit** — `git add public/js/main.js && git commit -m "Rewrite main.js: i18n, rendering, GSAP animations"`

---

### Task 6: Adapter l'admin au bilingue

**Files:**
- Modify: `public/js/complete-admin-panel.js`
- Modify: `public/index.html` (champs FR/EN du profil si nécessaires)

**Principe :** pour chaque champ localisé, deux inputs (suffixes `…Fr` / `…En`). Helpers :

```js
function readLoc(v) { // valeur JSON -> {fr, en}
  if (v == null) return { fr: '', en: '' };
  if (typeof v === 'string') return { fr: '', en: v };
  if (Array.isArray(v)) return { fr: '', en: v.join('\n') };
  const norm = x => Array.isArray(x) ? x.join('\n') : (x ?? '');
  return { fr: norm(v.fr), en: norm(v.en) };
}
function writeLoc(frVal, enVal, asArray = false) {
  const split = s => s.split('\n').map(x => x.trim()).filter(Boolean);
  return asArray ? { fr: split(frVal), en: split(enVal) } : { fr: frVal, en: enVal };
}
```

- Champs concernés : profil (title, bio, taglines), expériences (title, duration, description, achievements), éducation (degree, description), projets (description, features), soft skills.
- Apparence : mêmes classes/structure que l'existant, juste deux champs là où il y en avait un (libellés « (FR) » / « (EN) »).

- [ ] **Step 1: Adapter le fichier.**
- [ ] **Step 2: Vérifier la syntaxe** — Run: `node --check public/js/complete-admin-panel.js` → exit 0.
- [ ] **Step 3: Vérifier au navigateur** — ouvrir l'admin, éditer bio FR + EN, sauvegarder, recharger : les deux langues reflètent l'édition.
- [ ] **Step 4: Commit** — `git add public/js/complete-admin-panel.js public/index.html && git commit -m "Adapt admin panel to bilingual fields"`

---

### Task 7: Passe de vérification finale

- [ ] **Step 1: Desktop** — toutes les sections, animations, curseur, particules, filtres projets, ancres nav.
- [ ] **Step 2: Mobile (≤768px, devtools)** — 1 colonne, pas de curseur/particules, nav utilisable.
- [ ] **Step 3: FR/EN** — bascule complète, persistance après rechargement, `<html lang>` correct.
- [ ] **Step 4: Reduced motion** — émuler `prefers-reduced-motion` : contenu complet sans animations.
- [ ] **Step 5: Contact** — soumission du formulaire : réponse serveur OK (ou fallback local si SMTP non configuré).
- [ ] **Step 6: Admin roundtrip** — édition, sauvegarde, rechargement.
- [ ] **Step 7: Commit final éventuel** (corrections de la passe) puis récapitulatif à l'utilisateur.
