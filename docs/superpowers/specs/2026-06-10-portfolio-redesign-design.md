# Refonte design du portfolio — Spécification

**Date** : 2026-06-10
**Statut** : validé par Xavier (maquette interactive + architecture approuvées)

## Objectif

Refondre entièrement le design du site public du portfolio (Express + vanilla JS) pour obtenir un rendu moderne, dynamique et professionnel, tout en restant lisible. Le stack, le serveur et le déploiement (git pull + restart container) ne changent pas.

## Décisions validées

| Sujet | Décision |
|---|---|
| Direction visuelle | Glassmorphism sombre raffiné (fond `#0a0a14`, verre dépoli, dégradé cyan `#22d3ee` → violet `#a78bfa`) |
| Structure | One-page vertical fluide, nav flottante sticky en verre |
| Hero | Faux terminal avec animation de frappe des taglines (`xavier@cloud:~`), badge disponibilité, 4 stats en cartes de verre |
| Animations | Niveau « spectaculaire » : GSAP + ScrollTrigger, curseur custom modernisé, particules connectées, orbes en parallaxe — coupé sur mobile/tablette et `prefers-reduced-motion` |
| Compétences | Barres de progression modernisées (dégradé + lueur, remplissage au scroll) |
| Langue | Bilingue FR/EN, toggle dans la nav, détection navigateur + `localStorage` |
| Admin | Champs FR/EN pour les textes, apparence inchangée |
| Typographies | Space Grotesk (titres), Inter (texte), JetBrains Mono (accents terminal) |
| Maquette de référence | `.superpowers/brainstorm/83674-1781129173/content/design-preview.html` |

## Architecture

### Fichiers

- `public/index.html` — réécrit (structure sémantique, sections : hero, expérience, compétences, éducation, certifications, projets, contact)
- `public/css/style.css` — réécrit (design system en variables CSS, glassmorphism, responsive)
- `public/js/main.js` — réécrit (rendu data-driven, i18n, animations GSAP, curseur, particules)
- `public/js/complete-admin-panel.js` — adapté (champs FR/EN sur les textes localisables)
- `public/data/portfolio.json` — migré au format bilingue, contenus FR rédigés
- `public/js/vendor/gsap.min.js`, `public/js/vendor/ScrollTrigger.min.js` — GSAP servi en local (pas de CDN)
- `server.js` — **non modifié**

### Données bilingues

- Champs localisables (bio, descriptions, achievements, libellés de diplômes, features de projets…) : `"texte"` → `{ "fr": "…", "en": "…" }`.
- Noms propres, technos, dates, chiffres : inchangés.
- Le rendu accepte les deux formats (`typeof v === 'string' ? v : v[lang] ?? v.en`) — compatible avec les anciens backups.
- Libellés du site (titres de sections, boutons, placeholders du formulaire) : dictionnaire `translations` dans `main.js`.
- Langue initiale : `localStorage.lang` sinon `navigator.language` (fr → FR, sinon EN). Le toggle met à jour `localStorage`, `<html lang>`, et re-rend les textes.

### Sections du site (ordre)

1. **Hero** — badge disponibilité, H1 nom + rôle en dégradé, terminal animé, bio, CTA « Me contacter » + « Voir mes projets », grille de 4 stats (compteurs animés au scroll).
2. **Expérience** — timeline verticale (ligne en dégradé, points lumineux), cartes verre : période (mono), titre, employeur + lieu, réalisations (puces `▸`), chips technos.
3. **Compétences** — grille unique de cartes par domaine (Cloud, DevOps & IaC, Programmation, Outils, IA) avec barres animées ; les onglets actuels (Hard/Soft/Tools) sont supprimés ; soft skills en chips dans une carte dédiée en bas de section.
4. **Éducation** — cartes verre.
5. **Certifications** — cartes verre (nom, émetteur, validité, ID).
6. **Projets** — filtres par catégorie conservés, cartes verre avec visuel faux chemin terminal `~/projects/…`, technos en chips, features, liens.
7. **Contact** — formulaire existant restylé (labels flottants), liens sociaux. Le POST `/api/contact` ne change pas.

### Animations (GSAP + ScrollTrigger)

- Apparitions au scroll : fade + translateY par section, stagger sur les cartes.
- Compteurs de stats : montée animée au premier affichage.
- Barres de compétences : remplissage déclenché au scroll.
- Orbes d'arrière-plan : dérive lente + parallaxe légère au scroll.
- Particules connectées : canvas `requestAnimationFrame`, ~55 particules desktop.
- Curseur custom : point + anneau traînant (lerp), grossit sur les éléments interactifs.
- Barre de progression de lecture en haut de page.
- **Garde-fous** : sur écran ≤ 1024px et si `prefers-reduced-motion: reduce` → pas de curseur custom, pas de particules, animations réduites à des transitions simples ; le contenu est entièrement visible sans JS d'animation.

### Admin

- Les champs textuels localisables affichent deux inputs côte à côte (FR / EN).
- Lecture/écriture au format `{fr, en}` ; si une valeur ancienne est une chaîne, elle est traitée comme EN.
- Aucune modification visuelle au-delà de l'ajout de ces champs.

### Gestion d'erreurs

- Échec de chargement `/api/portfolio` → données par défaut (comportement existant conservé).
- Champ bilingue manquant → fallback EN, sinon chaîne brute.
- GSAP absent (fichier vendor manquant) → le site reste fonctionnel : les éléments sont visibles par défaut, seules les animations manquent.

### SEO / Accessibilité

- HTML sémantique (`header`, `main`, `section`, `nav`), hiérarchie de titres correcte.
- `<html lang>` synchronisé avec la langue active ; meta description ; title pertinent.
- Contrastes suffisants sur le texte (texte secondaire ≥ 4.5:1 sur fond sombre).
- Navigation clavier fonctionnelle (focus visibles), formulaire labellisé.

## Tests (manuels)

1. `npm start` puis vérification desktop : rendu de chaque section, animations, curseur, particules.
2. Mobile (responsive ≤ 768px) : pas de curseur/particules, layout 1 colonne, nav utilisable.
3. Bascule FR/EN : tous les textes changent, choix persistant après rechargement.
4. `prefers-reduced-motion` : contenu complet sans animations.
5. Admin : édition d'un champ FR et EN, sauvegarde, rechargement, vérification sur le site public.
6. Formulaire de contact : envoi et réponse serveur inchangés.

## Hors périmètre

- `server.js`, API, emails.
- Refonte visuelle de l'admin.
- Nouveau contenu (textes FR = traduction des contenus existants).
