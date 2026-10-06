# Valentine Ask 💌

Une page de demande de Saint-Valentin interactive, entièrement en vanilla HTML/CSS/JS — pas de build, pas de dépendances.

## Fonctionnalités

- **Enveloppe interactive** : animation de flip 3D avant d'afficher la lettre, son carillon Web Audio
- **Esquive du bouton Non** : le bouton s'échappe à chaque survol ou touche clavier, avec des messages de plus en plus suppliants
- **Bouton Oui qui grossit** : croissance incrémentale au survol de Non, croissance dramatique au clic
- **Son Web Audio** : carillon à l'ouverture de l'enveloppe, triomphe au Oui (sans fichiers audio, 100% Web Audio API)
- **Confettis cœurs** : rafale animée de 20 cœurs-emojis au moment du Oui
- **Particules flottantes** : petits cœurs qui montent en arrière-plan en continu
- **Mode sombre / clair** : toggle persistant via localStorage
- **4 thèmes de fond** : Classique, Pastel, Nuit, Printemps (cycle via un bouton, filtre CSS uniquement)
- **Multilingue FR / EN / ES** : bascule instantanée, persistante, sans rechargement de page
- **Compte à rebours** : jours/heures/minutes/secondes jusqu'à la prochaine Saint-Valentin
- **Partage** : navigator.share ou copie dans le presse-papiers avec fallback
- **Personnalisation** : prénom via `?to=Prénom` dans l'URL ou saisie manuelle dans le champ en haut à gauche
- **Accessibilité clavier** : Tab, Enter, Espace sur tous les éléments interactifs, aria-live, focus-visible
- **Easter egg Poisson d'Avril** : ajoutez `?mode=fools` à l'URL pour activer deux faux boutons

## Lancer le projet localement

### Option 1 — Ouverture directe (la plus simple)

Double-cliquez sur `index.html`. Fonctionne dans la plupart des navigateurs modernes.

> Note : certains navigateurs bloquent des API (Web Audio, clipboard, navigator.share) sur `file://`. Si vous rencontrez des problèmes, utilisez l'une des options ci-dessous.

### Option 2 — Serveur statique npx (recommandé si Node.js est installé)

```bash
npx serve .
```

Ouvrez ensuite `http://localhost:3000`.

### Option 3 — Extension Live Server (VS Code)

Installez l'extension **Live Server** dans VS Code, faites un clic droit sur `index.html` → *Open with Live Server*.

## Déploiement

### GitHub Pages

1. Poussez le dossier sur un dépôt GitHub public.
2. Dans Settings → Pages, choisissez la branche `main` et le dossier racine `/`.
3. GitHub Pages publie automatiquement le site à `https://votre-pseudo.github.io/nom-du-repo/`.

### Netlify

1. Glissez-déposez le dossier sur [netlify.com/drop](https://www.netlify.com/drop) pour un déploiement instantané.
2. Ou connectez votre dépôt GitHub pour des déploiements automatiques à chaque push.

## Pourquoi pas de bundler (Vite) ?

**Avantages d'une migration vers Vite** : Hot Module Replacement en développement, minification et tree-shaking en production, support TypeScript/JSX si le projet grossit, gestion de dépendances npm si des bibliothèques sont ajoutées plus tard.

**Inconvénients pour ce projet** : ajoute un `package.json`, une étape de build obligatoire, et une dépendance à Node.js pour contribuer — alors que le site actuel tient en 4 fichiers statiques ouvrables directement dans n'importe quel navigateur.

**Conclusion** : Vite n'est pas adopté actuellement. Le projet est suffisamment simple, sans dépendance externe, et l'ouverture directe du fichier (ou un serveur statique basique) couvre tous les cas d'usage prévus.

## Structure des fichiers

```
Valentine-Ask/
├── index.html          Page principale
├── style.css           Styles (variables CSS, thèmes, animations, responsive)
├── script.js           Logique principale + orchestration
├── translations.js     Dictionnaire FR/EN/ES + helpers i18n
├── audio.js            Sons Web Audio (carillon, triomphe, mute)
├── effects.js          Confettis, particules flottantes, mode Poisson d'Avril
├── README.md           Ce fichier
├── TESTING.md          Checklist de tests manuels
└── assets/
    ├── envelope.png    Image de l'enveloppe
    ├── window.png      Fond de la lettre
    ├── yes.png         Bouton Oui
    ├── no.png          Bouton Non
    ├── cat_heart.gif   Animation chat cœur
    ├── cat_dance.gif   Animation chat qui danse (état final)
    ├── heart-bg.jpg    Fond d'écran
    └── favicon.svg     Icône onglet (cœur SVG)
```

## Crédits

Projet valentinesque en vanilla JS. Aucune bibliothèque externe. Images et gifs dans `assets/` par l'auteur du projet.
