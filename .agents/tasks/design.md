# Design — Valentine Ask: Implémentation complète du TODO.md

## 1. Vue d'ensemble

Le projet est une page statique vanilla (HTML/CSS/JS, pas de build, pas de dépendance npm) composée de trois fichiers (`index.html`, `style.css`, `script.js`) plus un dossier `assets/` (images bitmap existantes : `envelope.png`, `window.png`, `yes.png`, `no.png`, `cat_heart.gif`, `cat_dance.gif`, `heart-bg.jpg`). L'implémentation des 28 points du `TODO.md` reste strictement dans ce même modèle : **aucun fichier `package.json`, aucune étape de build, aucune bibliothèque externe, aucune requête réseau à l'exécution** (seul le `<link>` Google Fonts déjà présent est conservé tel quel). Pour garder `script.js` lisible malgré l'ajout de ~10 fonctionnalités, le JS est éclaté en **4 fichiers chargés via des balises `<script>` classiques successives** (pas de modules ES, pas de bundler) : `translations.js` (dictionnaire + helpers i18n), `audio.js` (Web Audio), `effects.js` (confettis, particules, curseur n'a pas besoin de JS), `script.js` (logique existante + orchestration + toutes les nouvelles features comportementales). Le CSS reste dans un seul `style.css` (le fichier actuel n'est pas assez volumineux pour justifier un split, et un split casserait l'ordre de cascade existant sans bénéfice réel). Toute donnée persistée utilise `localStorage` avec des clés préfixées `valentineAsk.` pour éviter toute collision avec d'autres sites ouverts sur le même navigateur/domaine local. Toute entrée utilisateur (paramètre URL, champ texte) est non fiable et insérée uniquement via `textContent`/`setAttribute`, jamais `innerHTML`.

Stack technique verrouillée : HTML5, CSS3 (custom properties, `@keyframes`, `clamp()`, media queries existantes à 768px/1200px), JavaScript ES2017+ vanilla (pas de modules, pas de TypeScript, pas de framework), Web Audio API native, `navigator.share`/`navigator.clipboard` natifs, `localStorage` natif. Aucune nouvelle balise `<script type="module">`, aucun `fetch`, aucun CDN.

## 2. Fichiers modifiés / créés

| Fichier | Action |
|---|---|
| `index.html` | Modifié — nouveaux éléments, attributs ARIA, ordre des `<script>` |
| `style.css` | Modifié — variables CSS, thèmes, animations, media queries étendues |
| `script.js` | Modifié — refactor + orchestration de toutes les features comportementales |
| `translations.js` | Créé — dictionnaire FR/EN/ES + fonction `applyTranslations()` |
| `audio.js` | Créé — sons Web Audio (carillon, triomphe) + gestion mute |
| `effects.js` | Créé — confettis cœurs, particules flottantes, countdown |
| `README.md` | Créé — doc projet |
| `TESTING.md` | Créé — checklist manuelle |
| `assets/favicon.svg` | Créé — favicon cœur SVG |

Aucun fichier image bitmap n'est ajouté ou modifié.

## 3. `index.html` — structure DOM complète

Ordre final du document (du haut vers le bas) :

```html
<!doctype html>
<html lang="fr" data-theme="light">
  <head>
    <meta charset="UTF-8" />
    <link rel="stylesheet" href="style.css" />
    <title>Valentine Letter</title>
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="icon" href="assets/favicon.svg" type="image/svg+xml" />

    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Aldrich&family=Pixelify+Sans:wght@400..700&display=swap"
      rel="stylesheet"
    />
  </head>
  <body>
    <!-- Floating hearts particles layer (behind everything, non-interactive) -->
    <div id="particles-layer" aria-hidden="true"></div>

    <!-- Persistent top-right control bar: mute, theme light/dark, bg theme, language, countdown -->
    <div id="top-controls">
      <button id="mute-toggle" type="button" aria-label="Couper le son"><span aria-hidden="true">🔊</span></button>
      <button id="dark-toggle" type="button" aria-label="Activer le mode sombre"><span aria-hidden="true">🌙</span></button>
      <button id="bg-theme-toggle" type="button" aria-label="Changer le fond : Pastel"><span aria-hidden="true">🎨</span></button>
      <div id="lang-switcher" role="group" aria-label="Choisir la langue">
        <button type="button" class="lang-btn" data-lang="fr" aria-pressed="true">FR</button>
        <button type="button" class="lang-btn" data-lang="en" aria-pressed="false">EN</button>
        <button type="button" class="lang-btn" data-lang="es" aria-pressed="false">ES</button>
      </div>
    </div>

    <div id="countdown" aria-live="polite">
      <span id="countdown-label">Saint-Valentin dans :</span>
      <span id="countdown-value">--j --h --m --s</span>
    </div>

    <!-- Recipient name capture (item 28), shown above the envelope, discreet -->
    <div id="name-capture">
      <label for="recipient-name-input" id="name-capture-label">Pour qui est cette lettre ?</label>
      <input type="text" id="recipient-name-input" maxlength="40" autocomplete="off" />
      <button type="button" id="name-capture-submit">Valider</button>
    </div>

    <!-- Envelope Screen -->
    <div id="envelope-container" role="button" tabindex="0" aria-label="Ouvrir la lettre">
      <img src="assets/envelope.png" alt="Envelope" id="envelope" />
      <p id="envelope-text">♡une lettre pour toi♡</p>
    </div>

    <!-- Letter Screen -->
    <div id="letter-container">
      <div class="letter-window">
        <h1 id="letter-title">Voudrais-tu bien être ma valentine?</h1>

        <img src="assets/cat_heart.gif" alt="cat_heart" class="cat" id="letter-cat" />

        <div class="buttons" id="letter-buttons">
          <img src="assets/yes.png" class="btn yes-btn" alt="" role="button" tabindex="0" aria-label="Répondre Oui" />

          <div class="no-wrapper">
            <img src="assets/no.png" class="btn no-btn" alt="" role="button" tabindex="0" aria-label="Répondre Non" />
          </div>

          <!-- April Fools extra buttons: hidden unless ?mode=fools, see effects.js §9 -->
          <div id="fools-buttons" hidden>
            <img src="assets/no.png" class="btn fools-btn" data-fools-id="maybe" alt="" role="button" tabindex="0" aria-label="Répondre Peut-être" />
            <img src="assets/no.png" class="btn fools-btn" data-fools-id="cat" alt="" role="button" tabindex="0" aria-label="Demander au chat" />
          </div>
        </div>

        <p id="dodge-message" class="dodge-message" aria-live="polite"></p>

        <p id="final-text" class="final-text" style="display: none" aria-live="polite">
          <strong id="final-text-strong">Valentine Date:</strong> <span id="final-text-body">Meow 🥰😘😍!</span>
          <!--
            Design decision (item 10 / AC-34): we enrich this panel in place instead of
            redirecting to a separate page/URL. Rationale: this is a single static page with
            no server and no routing; a second page would need its own copy of all markup/CSS/
            translations and would violate the "no extra network request" constraint when
            hosted (an extra HTML fetch). Enriching in place keeps state (language, theme,
            mute, recipient name) trivially consistent.
          -->
          <span id="final-romantic-line"></span>
          <span class="date-picker-row">
            <label for="date-picker" id="date-picker-label">Choisis une date pour notre rendez-vous :</label>
            <input type="date" id="date-picker" />
          </span>
          <button type="button" id="share-btn">Partager</button>
          <span id="share-confirmation" role="status" aria-live="polite"></span>
        </p>

        <!-- Confetti burst layer, scoped to the letter window, non-interactive -->
        <div id="confetti-layer" aria-hidden="true"></div>
      </div>
    </div>

    <script src="translations.js"></script>
    <script src="audio.js"></script>
    <script src="effects.js"></script>
    <script src="script.js"></script>
  </body>
</html>
```

Points clés de structure :
- `lang="fr"` et `data-theme="light"` sont statiques dans le HTML servi ; `data-theme` et `lang` sont réécrits en JS **avant le premier paint utile et avant toute interaction possible**, via `initTheme()` puis `initLang()`, les deux premiers appels de la séquence `bootstrap()` exécutée en haut de `script.js` (le dernier des quatre scripts chargés, donc après `translations.js`/`audio.js`/`effects.js` qui ne touchent pas au DOM visuel) — voir §6.1ter pour la séquence exacte et la justification de l'ordre, qui couvre à la fois le flash de thème sombre et le flash de langue (répond aux Findings 2 et 9).
- Le `<title>` reste statique ("Valentine Letter"), conformément à AC-4.
- `#dodge-message` remplace le besoin d'un nouvel élément : c'est l'élément unique affichant les messages de taquinerie (item 8), placé sous les boutons, à l'intérieur de `.letter-window`.
- `#fools-buttons` existe toujours dans le DOM avec `hidden` ; il n'est rendu visible (retrait de l'attribut `hidden`) que si `?mode=fools` est présent — répondant à AC-79 (aucune trace visible/active par défaut : `hidden` empêche le rendu et les boutons ne reçoivent jamais de listener si le mode n'est pas actif, voir §9).
- `#name-capture` est positionné avant `#envelope-container` dans le flux DOM mais stylé pour rester petit (voir §12).
- **`alt=""` sur `.yes-btn`, `.no-btn`, et les deux `.fools-btn` (répond aux Findings 7 et 8)** : ces quatre `<img>` portent `role="button"` et un `aria-label` non vide et localisé ; `alt` est donc rendu décoratif (`alt=""`) plutôt que de garder un texte anglais (`"Yes"`/`"No"`/`"Maybe"`/`"Ask the cat"`) figé qui ne serait jamais mis à jour par `applyTranslations()` et entrerait en conflit (annonce redondante ou incohérente selon le lecteur d'écran) avec l'`aria-label` localisé. `aria-label` est la seule source du nom accessible pour ces quatre éléments, dans les trois langues, et `applyTranslations()` n'a donc jamais besoin de toucher à `alt`.

## 4. `style.css` — variables, thèmes, animations

### 4.1 Variables CSS (mode clair/sombre — item 19)

En haut de `style.css`, on introduit un bloc `:root` et un bloc `[data-theme="dark"]` :

```css
:root {
    --color-bg-overlay: transparent;
    --color-text: #3a2a2a;
    --color-window-tint: rgba(255, 240, 240, 0.5);
    --color-accent: #e0607a;
    --color-controls-bg: rgba(255, 255, 255, 0.75);
    --color-controls-text: #3a2a2a;
    --cursor-heart: auto;
}

[data-theme="dark"] {
    --color-bg-overlay: rgba(10, 8, 20, 0.55);
    --color-text: #f3e9f3;
    --color-window-tint: rgba(40, 20, 35, 0.65);
    --color-accent: #ff8fab;
    --color-controls-bg: rgba(20, 15, 30, 0.75);
    --color-controls-text: #f3e9f3;
}
```

`body` reçoit un pseudo-overlay pour le mode sombre sans toucher à `background-image` (qui reste `heart-bg.jpg`, inchangé) :

```css
body::before {
    content: "";
    position: fixed;
    inset: 0;
    background: var(--color-bg-overlay);
    pointer-events: none;
    z-index: 0;
    transition: background 0.3s ease;
}
```

`.letter-window` utilise `var(--color-window-tint)` pour `.final-text` et `#dodge-message` (remplace la couleur fixe `rgba(255, 240, 240, 0.5)` actuelle de `.final-text`). `#top-controls` boutons utilisent `var(--color-controls-bg)`/`var(--color-controls-text)`.

Choix retenu : variables CSS + attribut `data-theme` sur `<html>` plutôt que classes `.dark` sur `body`, car cela permet de cibler aussi `::before`/`::after` globaux et de rester cohérent avec le choix déjà fait pour `data-theme` dans l'implémentation.

### 4.2 Thèmes de fond (item 15) — 4 thèmes retenus

Mécanique retenue (tranche la question ouverte 3) : **un bouton unique qui cycle** parmi les thèmes au clic (`#bg-theme-toggle`, déjà dans le DOM), plutôt qu'un menu déroulant — cohérent avec le style minimaliste des autres toggles (mute, dark). Chaque thème est une classe sur `<body>` qui ajuste `filter` et un gradient superposé via `background-blend-mode`, sans changer `background-image` (toujours `heart-bg.jpg`, aucune nouvelle image) :

```css
body.bg-classic { filter: none; }

body.bg-pastel {
    filter: saturate(0.75) brightness(1.08) hue-rotate(-8deg);
}

body.bg-night {
    filter: brightness(0.45) saturate(0.9) hue-rotate(200deg);
}

body.bg-spring {
    filter: saturate(1.25) hue-rotate(25deg) brightness(1.03);
}
```

Liste exacte et ordre de cycle : `classic` → `pastel` → `night` → `spring` → (retour à `classic`). Noms de classe : `bg-classic`, `bg-pastel`, `bg-night`, `bg-spring`. `body` démarre sans classe de thème dans le HTML statique ; `classic` est appliqué par défaut en JS si aucune préférence stockée (équivalent visuel à l'absence de classe, mais la classe est ajoutée explicitement pour cohérence de logique de cycle).

### 4.3 Particules de cœurs flottants (item 16)

```css
#particles-layer {
    position: fixed;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    overflow: hidden;
}

.particle-heart {
    position: absolute;
    bottom: -40px;
    font-size: var(--particle-size, 18px);
    left: var(--particle-left, 50%);
    opacity: 0.75;
    animation: particle-rise var(--particle-duration, 9s) linear forwards;
    will-change: transform, opacity;
}

@keyframes particle-rise {
    0%   { transform: translateY(0) translateX(0) rotate(0deg); opacity: 0; }
    10%  { opacity: 0.75; }
    90%  { opacity: 0.5; }
    100% { transform: translateY(-110vh) translateX(var(--particle-drift, 20px)) rotate(360deg); opacity: 0; }
}
```

`z-index: 1` place la couche au-dessus de `body::before` (z-index 0, overlay sombre) mais sous `#envelope-container`/`#letter-container` (voir §4.6, z-index ≥ 2). `pointer-events: none` garantit AC-52.

### 4.4 Confettis / rafale de cœurs (item 7)

```css
#confetti-layer {
    position: absolute;
    inset: 0;
    z-index: 5;
    pointer-events: none;
    overflow: visible;
}

.confetti-heart {
    position: absolute;
    top: 50%;
    left: 50%;
    font-size: var(--confetti-size, 20px);
    animation: confetti-burst var(--confetti-duration, 1.1s) ease-out forwards;
    will-change: transform, opacity;
}

@keyframes confetti-burst {
    0%   { transform: translate(-50%, -50%) rotate(0deg) scale(0.6); opacity: 1; }
    100% {
        transform: translate(
            calc(-50% + var(--confetti-x, 0px)),
            calc(-50% + var(--confetti-y, -200px))
        ) rotate(var(--confetti-rotate, 180deg)) scale(1);
        opacity: 0;
    }
}
```

`.letter-window` reçoit `position: relative` (ajout, elle n'avait pas de `position` explicite) pour que `#confetti-layer` (absolute) se superpose correctement à la fenêtre sans couvrir tout le viewport ; `z-index: 5` reste sous les contrôles persistants (`#top-controls`, z-index 10, voir §4.6) mais au-dessus du contenu de la lettre. Note (répond à la Finding 11) : cet ordre relatif à `.yes-btn`(z-index 2)/`.no-btn`(z-index 1) est en pratique sans effet, puisque `handleYesActivate()` passe déjà `buttons.style.display = "none"` avant que `spawnConfettiBurst()` ne soit appelée (voir §10) — les boutons sont masqués, donc aucun chevauchement visuel réel ne se produit entre confettis et boutons.

### 4.5 Curseur cœur (item 17)

```css
body {
    cursor: var(--cursor-heart);
}
```

Avec dans le JS/HTML (voir §4.6, défini directement en CSS statique, pas besoin de JS) :

```css
:root {
    --cursor-heart: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="%23e0607a" d="M12 21s-7.5-4.6-10-9.3C.5 8.6 2 5 5.5 5c2 0 3.3 1.1 4 2.1C10.2 6.1 11.5 5 13.5 5 17 5 18.5 8.6 17 11.7 14.5 16.4 12 21 12 21z"/></svg>') 12 12, auto;
}
```

Le mot-clé de repli `auto` après la data URI (syntaxe standard `cursor: url(...) x y, fallback;`) satisfait AC-54.

### 4.6 Contrôles persistants, z-index, media queries

```css
#top-controls {
    position: fixed;
    top: 12px;
    right: 12px;
    z-index: 10;
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    align-items: center;
}

#top-controls button {
    background: var(--color-controls-bg);
    color: var(--color-controls-text);
    border: 1px solid var(--color-accent);
    border-radius: 8px;
    padding: 6px 10px;
    font-family: inherit;
    cursor: pointer;
    font-size: clamp(14px, 2vw, 18px);
}

#lang-switcher { display: flex; gap: 4px; }
.lang-btn[aria-pressed="true"] { background: var(--color-accent); color: #fff; }

#countdown {
    position: fixed;
    top: 56px;
    right: 12px;
    z-index: 10;
    background: var(--color-controls-bg);
    color: var(--color-controls-text);
    border-radius: 8px;
    padding: 6px 10px;
    font-size: clamp(11px, 1.8vw, 14px);
    text-align: right;
}

#name-capture {
    position: absolute;
    top: 12px;
    left: 12px;
    z-index: 10;
    display: flex;
    gap: 6px;
    align-items: center;
    font-size: clamp(11px, 1.6vw, 13px);
    background: var(--color-controls-bg);
    padding: 6px 8px;
    border-radius: 8px;
}

#name-capture-label { color: var(--color-controls-text); }
#name-capture input { width: 110px; font-family: inherit; }

@media (max-width: 480px) {
    #top-controls { top: 6px; right: 6px; gap: 4px; }
    #countdown { top: auto; bottom: 6px; right: 6px; }
    #name-capture { position: static; margin: 6px auto 0; width: fit-content; }
}
```

Ces blocs sont ajoutés **en plus** des media queries existantes (768px/1200px) sans les modifier, pour ne pas régresser le responsive déjà validé. Une règle `@media (max-width: 480px)` supplémentaire replie `#countdown` en bas et `#name-capture` dans le flux normal pour éviter le chevauchement avec `#top-controls` sur petit mobile — ceci répond à AC-76 (non intrusif, ne gêne pas le responsive existant).

### 4.7 Flip 3D de l'enveloppe (item 14)

```css
#envelope-container {
    perspective: 800px;
}

#envelope {
    transition: transform 0.3s ease; /* overridden by animation on click */
}

#envelope.flipping {
    animation: envelope-flip 0.6s ease-in-out forwards;
}

@keyframes envelope-flip {
    0%   { transform: rotateY(0deg) scale(1); }
    50%  { transform: rotateY(90deg) scale(1.05); }
    100% { transform: rotateY(180deg) scale(1); }
}
```

Durée retenue : 600ms (tranche la question ouverte 6). Le `setTimeout` existant qui ajoute `.open` à `.letter-window` passe de 50ms à **620ms** (600ms de flip + 20ms de marge) pour que l'ouverture de la lettre commence juste après la fin du flip (voir §6.2 pour la séquence JS exacte).

### 4.8 Texte enveloppe stylisé (item 13) et texte final stylisé (item 18)

```css
#envelope-text {
    font-family: "Aldrich", sans-serif;
    color: var(--color-accent);
    letter-spacing: 2px;
    animation: envelope-text-glow 2.5s ease-in-out infinite;
}

@keyframes envelope-text-glow {
    0%, 100% { opacity: 0.85; }
    50% { opacity: 1; }
}

.final-text {
    animation: final-pulse 2.4s ease-in-out infinite;
}

@keyframes final-pulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.03); }
}

.date-picker-row { display: block; margin-top: 10px; }
/* Note (répond à la Finding 10) : #envelope-text cible l'id déjà présent sur le
   <p> de #envelope-container (voir §3), cohérent avec la convention ID-based
   déjà utilisée ailleurs dans style.css (#countdown, #dodge-message), plutôt
   que l'ancien sélecteur descendant #envelope-container p. */
#share-btn { margin-top: 10px; font-family: inherit; cursor: pointer; }
#share-confirmation { display: block; margin-top: 6px; font-size: 0.85em; }
```

`.final-text` existant garde ses règles actuelles (`font-size`, `padding`, `background-color` → remplacé par `var(--color-window-tint)`) ; `final-pulse` est ajouté en complément, pas en remplacement, répondant à AC-55.

### 4.9 Focus visible (accessibilité, AC-15)

Aucun `outline: none` n'est ajouté. On ajoute une règle explicite pour renforcer la visibilité sur les nouveaux éléments interactifs sans la supprimer ailleurs :

```css
#envelope-container:focus-visible,
.yes-btn:focus-visible,
.no-btn:focus-visible,
#top-controls button:focus-visible,
.lang-btn:focus-visible,
#share-btn:focus-visible,
.fools-btn:focus-visible {
    outline: 3px solid var(--color-accent);
    outline-offset: 3px;
}
```

## 5. `translations.js` — dictionnaire et rendu (item 25)

### 5.1 Forme du dictionnaire

Choix retenu (tranche la question ouverte 4) : **objet imbriqué par section**, clé plate à l'intérieur de chaque section, pour rester lisible à ~40+ chaînes. Chargé via `<script>` classique, expose un global `window.TRANSLATIONS` et `window.applyTranslations`.

```js
// translations.js
const TRANSLATIONS = {
  fr: {
    envelopeText: "♡une lettre pour toi♡",
    titleDefault: "Voudrais-tu bien être ma valentine?",
    titleWithName: "Voudrais-tu bien être ma valentine, {name}?",
    openEnvelopeAria: "Ouvrir la lettre",
    yesAria: "Répondre Oui",
    noAria: "Répondre Non",
    yippee: "Yippeeee!",
    finalLabel: "Valentine Date:",
    finalBody: "Meow 🥰😘😍!",
    finalRomanticLine: "Chaque jour avec toi est une Saint-Valentin ♡",
    datePickerLabel: "Choisis une date pour notre rendez-vous :",
    shareBtn: "Partager",
    shareCopied: "Lien copié !",
    shareTitle: "Veux-tu être ma valentine ?",
    dodgeMessages: [
      "S'il te plaît 🥺",
      "Vraiment??",
      "JE T'EN SUPPLIE",
      "Allez, pour moi ? 🥹",
      "Je ne lâcherai jamais 😤"
    ],
    muteAriaOn: "Couper le son",
    muteAriaOff: "Activer le son",
    darkAriaOn: "Activer le mode sombre",
    darkAriaOff: "Activer le mode clair",
    bgThemeAria: "Changer le fond : {theme}",
    bgThemeNames: { classic: "Classique", pastel: "Pastel", night: "Nuit", spring: "Printemps" },
    langAria: "Choisir la langue",
    countdownLabel: "Saint-Valentin dans :",
    countdownUnit: { d: "j", h: "h", m: "m", s: "s" },
    nameCaptureLabel: "Pour qui est cette lettre ?",
    nameCaptureSubmit: "Valider",
    foolsMaybeAria: "Répondre Peut-être",
    foolsCatAria: "Demander au chat",
    foolsMaybeMessage: "Peut-être... demande-moi le 1er avril prochain 😹",
    foolsCatMessage: "Le chat a dit miaou, donc... oui ? 🐱"
  },
  en: {
    envelopeText: "♡a letter for you♡",
    titleDefault: "Will you be my valentine?",
    titleWithName: "Will you be my valentine, {name}?",
    openEnvelopeAria: "Open the letter",
    yesAria: "Answer Yes",
    noAria: "Answer No",
    yippee: "Yippeeee!",
    finalLabel: "Valentine Date:",
    finalBody: "Meow 🥰😘😍!",
    finalRomanticLine: "Every day with you feels like Valentine's Day ♡",
    datePickerLabel: "Pick a date for our date:",
    shareBtn: "Share",
    shareCopied: "Link copied!",
    shareTitle: "Will you be my valentine?",
    dodgeMessages: [
      "Please 🥺",
      "Really??",
      "I'M BEGGING YOU",
      "Come on, for me? 🥹",
      "I will never give up 😤"
    ],
    muteAriaOn: "Mute sound",
    muteAriaOff: "Unmute sound",
    darkAriaOn: "Switch to dark mode",
    darkAriaOff: "Switch to light mode",
    bgThemeAria: "Change background: {theme}",
    bgThemeNames: { classic: "Classic", pastel: "Pastel", night: "Night", spring: "Spring" },
    langAria: "Choose language",
    countdownLabel: "Valentine's Day in:",
    countdownUnit: { d: "d", h: "h", m: "m", s: "s" },
    nameCaptureLabel: "Who is this letter for?",
    nameCaptureSubmit: "Submit",
    foolsMaybeAria: "Answer Maybe",
    foolsCatAria: "Ask the cat",
    foolsMaybeMessage: "Maybe... ask me again next April 1st 😹",
    foolsCatMessage: "The cat said meow, so... yes? 🐱"
  },
  es: {
    envelopeText: "♡una carta para ti♡",
    titleDefault: "¿Quieres ser mi San Valentín?",
    titleWithName: "¿Quieres ser mi San Valentín, {name}?",
    openEnvelopeAria: "Abrir la carta",
    yesAria: "Responder Sí",
    noAria: "Responder No",
    yippee: "¡Yupiii!",
    finalLabel: "Cita de San Valentín:",
    finalBody: "¡Miau 🥰😘😍!",
    finalRomanticLine: "Cada día contigo es San Valentín ♡",
    datePickerLabel: "Elige una fecha para nuestra cita:",
    shareBtn: "Compartir",
    shareCopied: "¡Enlace copiado!",
    shareTitle: "¿Quieres ser mi San Valentín?",
    dodgeMessages: [
      "Por favor 🥺",
      "¿¿En serio??",
      "TE LO RUEGO",
      "Vamos, ¿por mí? 🥹",
      "Nunca me rendiré 😤"
    ],
    muteAriaOn: "Silenciar sonido",
    muteAriaOff: "Activar sonido",
    darkAriaOn: "Activar modo oscuro",
    darkAriaOff: "Activar modo claro",
    bgThemeAria: "Cambiar fondo: {theme}",
    bgThemeNames: { classic: "Clásico", pastel: "Pastel", night: "Noche", spring: "Primavera" },
    langAria: "Elegir idioma",
    countdownLabel: "San Valentín en:",
    countdownUnit: { d: "d", h: "h", m: "m", s: "s" },
    nameCaptureLabel: "¿Para quién es esta carta?",
    nameCaptureSubmit: "Confirmar",
    foolsMaybeAria: "Responder Quizás",
    foolsCatAria: "Preguntarle al gato",
    foolsMaybeMessage: "Quizás... pregúntame de nuevo el 1 de abril 😹",
    foolsCatMessage: "El gato dijo miau, así que... ¿sí? 🐱"
  }
};

/**
 * Returns the current active language code, defaulting to "fr".
 * @returns {"fr"|"en"|"es"}
 */
function getCurrentLang() { /* reads localStorage key valentineAsk.lang, falls back to "fr" */ }

// applyTranslations(lang): signature only here, see §5.2 for the full
// implementation (this file only hosts data + getCurrentLang(); the
// rendering function itself is defined further down in translations.js,
// shown in full in §5.2 to keep this section focused on data shape).
```

Emplacement : fichier séparé `translations.js` (tranche la question ouverte 4), pour isoler ~120 lignes de données du reste de la logique.

### 5.2 Mécanisme de re-rendu

Choix retenu : **pas d'attributs `data-i18n` génériques** (sur-ingénierie pour ~15 éléments distincts avec des interpolations variées comme `{name}`/`{theme}`) mais une fonction `applyTranslations(lang)` qui référence directement chaque élément par `id`/`class` et met à jour `textContent`/`aria-label` un par un. Cette fonction est appelée : (1) au chargement, via `initLang()`, avec la langue résolue depuis `localStorage` ou `fr` par défaut ; (2) à chaque clic sur un bouton `.lang-btn`, via `handleLangSwitch()`. Elle ne touche jamais à `display`/classes d'état (`.open`, `.final`), donc ne régresse jamais la progression (AC-72).

**Propriété explicite de `#letter-title` (répond à la Finding 3) :** `applyTranslations(lang)` est l'**unique** fonction qui orchestre la mise à jour du titre, et elle le fait en appelant `initRecipientName()` comme toute dernière étape de son corps — elle ne duplique pas la logique de résolution du prénom elle-même. `initRecipientName()` reste une fonction nommée séparée (pour la lisibilité et le JSDoc dédié, voir §6.1/§12) mais n'est jamais invoquée de façon autonome pendant le bootstrap ; les deux seuls appelants sont `applyTranslations()` (donc indirectement `initLang()` et `handleLangSwitch()`) et `handleNameCaptureSubmit()` (pour un retour visuel immédiat après saisie, sans attendre un changement de langue — à cet instant la langue n'a pas changé donc rappeler `initRecipientName()` seule, sans repasser par tout `applyTranslations()`, est correct et moins coûteux). Squelette :

```js
/**
 * Applies the given language to every translatable element in the DOM:
 * updates textContent/aria-label from TRANSLATIONS[lang], then resolves
 * and writes the recipient-aware title as its last step by delegating to
 * initRecipientName() (single owner of #letter-title, see §12). Never
 * touches display/state classes (.open, .final), so switching language
 * never resets app progress (AC-72).
 * @param {"fr"|"en"|"es"} lang
 * @returns {void}
 */
function applyTranslations(lang) {
    const dict = TRANSLATIONS[lang];
    document.documentElement.lang = lang;
    envelopeTextEl.textContent = dict.envelopeText;
    envelope.setAttribute("aria-label", dict.openEnvelopeAria);
    yesBtn.setAttribute("aria-label", dict.yesAria);
    noBtn.setAttribute("aria-label", dict.noAria);
    // ...one line per static element (mute/dark/bg-theme/lang/countdown/
    // name-capture/share/fools aria-labels and text), all via textContent/
    // setAttribute, never innerHTML...
    dodgeMessageEl.textContent = dict.dodgeMessages[Math.min(dodgeCount, dict.dodgeMessages.length - 1)];
    if (document.querySelector(".letter-window").classList.contains("final")) {
        finalRomanticLineEl.textContent = dict.finalRomanticLine;
    }
    initRecipientName(); // last step: single owner of #letter-title (closes Finding 3)
}
```

Le titre avec prénom utilise le gabarit `titleWithName` avec remplacement de `{name}` fait en JS via `.replace("{name}", resolvedName)` puis assigné via `textContent` (jamais via interpolation HTML) — la valeur `resolvedName` provient elle-même de `textContent`-safe sources (voir §12).

**Garantie anti-flash étendue à la langue (répond à la Finding 9) :** le même raisonnement que pour `data-theme` (mode sombre, voir §3) s'applique à la langue. `initLang()` s'exécute en deuxième position dans `bootstrap()` (voir §6.1ter), immédiatement après `initTheme()` et avant toute possibilité d'interaction ou de focus utilisateur. Les `aria-label` français codés en dur dans le HTML statique (`#mute-toggle`, `#dark-toggle`, `#bg-theme-toggle`, `#name-capture-label`, etc.) ne sont donc jamais exposés à un lecteur d'écran plus longtemps que la fenêtre d'exécution synchrone entre le parsing du HTML et la ligne `initLang()` du script — la même garantie, pour la même raison, que celle déjà établie pour le flash de thème sombre.

## 6. `script.js` — refactor et orchestration

### 6.1 Liste exacte des fonctions (nom, responsabilité)

| Fonction | Responsabilité |
|---|---|
| `initTheme()` | Lit `localStorage` (clé `valentineAsk.darkMode`), applique `data-theme` sur `<html>` avant toute interaction. Appelée en première ligne du script. |
| `initBgTheme()` | Lit `valentineAsk.bgTheme`, applique la classe `bg-*` correspondante sur `body` (défaut `bg-classic`). |
| `initLang()` | Lit `valentineAsk.lang` (défaut `fr`), appelle `applyTranslations(lang)`. **Unique point d'entrée qui déclenche la résolution du titre** : `applyTranslations(lang)` appelle `initRecipientName()` en interne comme dernière étape (voir ci-dessous et §5.2) — `initRecipientName()` n'est jamais appelée de façon indépendante dans la séquence de bootstrap. |
| `initRecipientName()` | Résout le prénom selon la priorité `?to=` > `localStorage` (`valentineAsk.recipientName`) > générique (AC-82/83), met à jour `#letter-title` via `textContent`, en utilisant la langue courante (`getCurrentLang()`). **N'est jamais appelée directement au bootstrap** : elle est appelée uniquement (1) en interne par `applyTranslations()` (donc indirectement par `initLang()` et par `handleLangSwitch()`), et (2) directement par `handleNameCaptureSubmit()` après écriture dans `localStorage`, pour un retour visuel immédiat sans attendre un changement de langue. `#letter-title` n'a donc qu'un seul chemin d'écriture possible à tout instant : via `initRecipientName()`, elle-même toujours invoquée depuis l'un de ces deux points d'entrée connus — ceci résout l'ambiguïté sur la propriété de `#letter-title` (Finding 3). |
| `initMute()` | Lit `valentineAsk.muted`, met à jour l'icône/aria-label de `#mute-toggle`, informe `audio.js` de l'état initial. |
| `initFoolsMode()` | Lit `URLSearchParams`, si `mode=fools` présent retire `hidden` de `#fools-buttons` et attache les listeners dédiés ; sinon ne touche à rien (AC-79). Appelée **après** `initLang()` dans la séquence de bootstrap (voir bloc ci-dessous), afin que si les boutons factices deviennent visibles, leurs `aria-label`/`alt` reflètent déjà la langue persistée au lieu du français par défaut codé dans le HTML statique. |
| `initCountdown()` | Calcule la prochaine Saint-Valentin, démarre `setInterval`, stocke l'id d'intervalle dans une variable de module pour nettoyage. |
| `clearCountdownInterval()` | Appelle `clearInterval` sur l'id stocké ; appelée sur l'event `pagehide`/`beforeunload`. |
| `openEnvelope()` | Déclenche le flip CSS (`#envelope.classList.add("flipping")`), joue le son carillon (`playChime()`), programme le `setTimeout` (620ms) qui bascule l'affichage enveloppe→lettre et ajoute `.open`. Appelée par le `click` et le `keydown` (Enter/Espace) sur `#envelope-container`. |
| `handleNoDodge()` | Logique regroupée (item 20) : déplace `.no-btn` aléatoirement, incrémente le compteur de refus, met à jour `#dodge-message` via le dictionnaire courant, applique la croissance incrémentale légère du bouton Oui (+0.15 d'échelle). Appelée par `mouseover` et par `keydown` (Enter/Espace) sur `.no-btn`. |
| `handleNoClick()` | Logique existante de croissance dramatique du bouton Oui (+2 d'échelle, passage en `position: fixed`) — extraite de l'ancien listener inline anonyme, inchangée fonctionnellement. |
| `handleYesActivate()` | Logique existante de passage à l'état final (titre, gif, `.final`, masquage boutons, affichage `#final-text`) + nouveaux ajouts : joue le son triomphe, lance `spawnConfettiBurst()`, remplit `#final-romantic-line` depuis le dictionnaire. Appelée par `click` et `keydown` (Enter/Espace) sur `.yes-btn`. |
| `handleShareClick()` | Logique du bouton Partager : tente `navigator.share`, sinon `navigator.clipboard.writeText`, affiche/efface `#share-confirmation`. |
| `handleLangSwitch(lang)` | Met à jour `localStorage`, met à jour `aria-pressed` sur les `.lang-btn`, appelle `applyTranslations(lang)`. |
| `handleBgThemeToggle()` | Cycle vers le thème de fond suivant, met à jour `body` class + `localStorage` + `aria-label` du bouton. |
| `handleDarkToggle()` | Bascule `data-theme` sur `<html>`, met à jour `localStorage` + icône/aria-label. |
| `handleMuteToggle()` | Bascule l'état mute, met à jour `localStorage` + icône/aria-label, informe `audio.js`. |
| `handleNameCaptureSubmit()` | Lit `#recipient-name-input.value`, l'écrit dans `localStorage` (si non vide), ré-exécute `initRecipientName()` pour mettre à jour le titre immédiatement. |
| `safeLocalStorageGet(key, fallback)` | Wrapper try/catch autour de `localStorage.getItem` (NFR-6). |
| `safeLocalStorageSet(key, value)` | Wrapper try/catch autour de `localStorage.setItem` (NFR-6). |
| `getNextValentineDate()` | Calcule et retourne l'objet `Date` de la prochaine Saint-Valentin (14 février, année courante ou suivante selon si déjà passée). |

Fonctions définies dans `audio.js` : `playChime()`, `playTriumph()`, `setMuted(bool)` — détaillées en §7.
Fonctions définies dans `effects.js` : `spawnConfettiBurst()`, `startParticles()`, `stopParticles()` (si besoin de nettoyage), `tickCountdown()` — détaillées en §9/§10.

### 6.1bis Code exact de `handleNoDodge()` / `handleNoClick()` et partage de `yesScale` (répond à la Finding 4)

Les deux fonctions mutent la **même** variable de module `yesScale` (déclarée une seule fois, au même endroit que dans le code actuel) et branchent toutes les deux sur `yesBtn.style.position`, exactement comme le fait déjà le handler de clic existant, pour que l'échelle cumulée reste cohérente que le premier déclencheur soit un survol ou un clic :

```js
let yesScale = 1;

/**
 * Applies the current yesScale value to #letter-buttons .yes-btn, using
 * the correct transform string depending on whether the button has
 * already switched to position:fixed (post dramatic-growth) or is still
 * in its original relative flow position (pre dramatic-growth). Shared by
 * handleNoDodge() and handleNoClick() so both growth mechanisms always
 * sum into the same yesScale instead of overwriting each other (AC-32).
 * @returns {void}
 */
function applyYesScale() {
    if (yesBtn.style.position === "fixed") {
        yesBtn.style.transform = `translate(-50%, -50%) scale(${yesScale})`;
    } else {
        yesBtn.style.transform = `scale(${yesScale})`;
    }
}

/**
 * Groups the "no" button dodge logic (item 20): randomly repositions
 * .no-btn within the existing fixed 200px radius (unchanged from current
 * behavior), increments the dodge counter, writes the matching escalating
 * message into #dodge-message via textContent, and grows .yes-btn by a
 * small cumulative increment (+0.15 scale) via the shared applyYesScale().
 * Called from both the mouseover handler and the keydown (Enter/Space)
 * handler on .no-btn, since a keyboard user cannot trigger mouseover
 * (AC-14).
 * @returns {void}
 */
function handleNoDodge() {
    const min = 200;
    const max = 200;
    const distance = Math.random() * (max - min) + min;
    const angle = Math.random() * Math.PI * 2;
    const moveX = Math.cos(angle) * distance;
    const moveY = Math.sin(angle) * distance;

    noBtn.style.transition = "transform 0.3s ease";
    noBtn.style.transform = `translate(${moveX}px, ${moveY}px)`;

    dodgeCount += 1;
    const dict = TRANSLATIONS[getCurrentLang()];
    dodgeMessageEl.textContent = dict.dodgeMessages[Math.min(dodgeCount - 1, dict.dodgeMessages.length - 1)];

    yesScale += 0.15;
    applyYesScale();
}

/**
 * Groups the existing dramatic "yes" button growth triggered by a click on
 * .no-btn (extracted from the previous inline anonymous listener, item 20).
 * Behavior unchanged from the current implementation: +2 scale per click,
 * switches .yes-btn to position:fixed and centers it on first click.
 * @returns {void}
 */
function handleNoClick() {
    yesScale += 2;
    if (yesBtn.style.position !== "fixed") {
        yesBtn.style.position = "fixed";
        yesBtn.style.top = "50%";
        yesBtn.style.left = "50%";
    }
    applyYesScale();
}

noBtn.addEventListener("mouseover", handleNoDodge);
noBtn.addEventListener("click", handleNoClick);
noBtn.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
        e.preventDefault();
        handleNoDodge();
    }
});
```

`applyYesScale()` est le seul endroit qui écrit `yesBtn.style.transform`, donc les deux mécanismes de croissance s'additionnent toujours dans `yesScale` avant de produire une seule chaîne de transform cohérente — aucun risque qu'un chemin écrase l'autre (AC-32 respecté explicitement, pas seulement par construction implicite).

### 6.1ter Séquence de bootstrap explicite (répond aux Findings 2, 3, 9)

Tout le bootstrap tient dans un seul bloc exécuté en haut de `script.js` (chargé en dernier des 4 scripts, donc après `translations.js`/`audio.js`/`effects.js` qui ne font que définir des fonctions/données sans toucher au DOM visuel) :

```js
/**
 * Runs the full page bootstrap, in this exact order. Order matters:
 * - initTheme() first, to avoid a dark-mode flash (unchanged guarantee).
 * - initLang() second, immediately after, so no aria-label/text is ever
 *   read or announced in the wrong (default French, hardcoded in the
 *   static HTML) language before this line executes — this extends the
 *   same flash-avoidance guarantee that initTheme() provides for
 *   data-theme to the language dimension too (closes Finding 9).
 *   initLang() internally calls applyTranslations(lang), which itself
 *   calls initRecipientName() as its last step (see §5.2) — this makes
 *   applyTranslations() the single owner of writing #letter-title at
 *   bootstrap time (closes Finding 3).
 * - initBgTheme() and initMute() have no ordering dependency on the
 *   above or on each other; placed after for readability.
 * - initFoolsMode() runs after initLang(), so if ?mode=fools is present,
 *   #fools-buttons is unhidden only after its aria-label (and, per
 *   Finding 7/8, its alt="") have already been localized by
 *   applyTranslations() — never shown in the wrong language, even for a
 *   single frame (closes Finding 2).
 * - initCountdown() runs last since it only reads TRANSLATIONS (already
 *   loaded, module-level) via getCurrentLang() and starts a timer with no
 *   DOM dependency on the earlier steps.
 * @returns {void}
 */
function bootstrap() {
    initTheme();
    initBgTheme();
    initLang();         // calls applyTranslations(lang) -> initRecipientName()
    initMute();
    initFoolsMode();    // after initLang(): fools buttons get correct lang when unhidden
    initCountdown();
}

bootstrap();
```

Cette séquence est la réponse définitive aux Findings 2/3/9 : `initRecipientName()` n'est jamais appelée indépendamment au bootstrap (seulement via `applyTranslations()`, elle-même déclenchée uniquement par `initLang()` ou par `handleLangSwitch()` plus tard dans la session), et `initFoolsMode()` s'exécute toujours après que la langue a été appliquée.

### 6.2 Séquence exacte `openEnvelope()` (remplace le listener existant)

```js
/**
 * Handles the envelope click/keyboard activation: triggers the 3D flip
 * animation, plays the chime sound, then reveals the letter screen once
 * the flip animation has visually completed.
 * @returns {void}
 */
function openEnvelope() {
    playChime();
    envelopeImg.classList.add("flipping");

    setTimeout(() => {
        envelope.style.display = "none";
        letter.style.display = "flex";

        setTimeout(() => {
            document.querySelector(".letter-window").classList.add("open");
        }, 50);
    }, 620);
}

envelope.addEventListener("click", openEnvelope);
envelope.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
        e.preventDefault();
        openEnvelope();
    }
});
```

Le `setTimeout` interne de 50ms (ajout de `.open`) est conservé inchangé après le nouveau `setTimeout` de 620ms (durée du flip), donc le comportement fade/scale existant n'est pas altéré, seulement retardé par le flip qui le précède (répond à AC-48).

### 6.3 JSDoc (item 21, AC-61)

Convention retenue : bloc JSDoc standard au-dessus de chaque fonction nommée, avec au minimum une ligne de description, `@param {type} name - description` pour chaque paramètre, `@returns {type}` systématique (`{void}` si rien n'est retourné), et une ligne `@sideeffects` (tag informel, JSDoc ne l'impose pas nativement mais c'est accepté comme texte libre) listant les effets de bord DOM/localStorage/réseau le cas échéant. Exemple déjà montré en §6.2 et §5.1. Toutes les fonctions listées en §6.1 reçoivent ce traitement, y compris celles refactorées depuis du code inline existant (`handleNoClick`, `handleYesActivate`).

## 7. `audio.js` — Web Audio API (item 6)

```js
let audioCtx = null;
let isMuted = false;

/**
 * Lazily creates (or resumes) the shared AudioContext. Must only be called
 * from within a user gesture handler (click/keydown), per browser autoplay
 * policy.
 * @returns {AudioContext|null} null if Web Audio is unsupported.
 */
function getAudioContext() {
    if (!window.AudioContext && !window.webkitAudioContext) return null;
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
}

/**
 * Plays a short romantic chime (two ascending sine notes) using OscillatorNode.
 * No-op if muted or Web Audio unsupported.
 * @returns {void}
 */
function playChime() {
    if (isMuted) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    playTone(ctx, 523.25, ctx.currentTime, 0.18);       // C5
    playTone(ctx, 659.25, ctx.currentTime + 0.15, 0.22); // E5
}

/**
 * Plays a short triumphant arpeggio (three ascending notes) using OscillatorNode.
 * No-op if muted or Web Audio unsupported.
 * @returns {void}
 */
function playTriumph() {
    if (isMuted) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    playTone(ctx, 523.25, ctx.currentTime, 0.15);
    playTone(ctx, 659.25, ctx.currentTime + 0.12, 0.15);
    playTone(ctx, 783.99, ctx.currentTime + 0.24, 0.3);
}

/**
 * Schedules a single sine-wave tone with a short attack/decay envelope to
 * avoid clicks, then disconnects the nodes once finished (no node leak).
 * @param {AudioContext} ctx
 * @param {number} freq - frequency in Hz
 * @param {number} startTime - ctx.currentTime-relative start
 * @param {number} duration - seconds
 * @returns {void}
 */
function playTone(ctx, freq, startTime, duration) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(0.2, startTime + 0.02);
    gain.gain.linearRampToValueAtTime(0, startTime + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
    osc.onended = () => { osc.disconnect(); gain.disconnect(); };
}

/**
 * Sets the module-level mute flag used by playChime/playTriumph.
 * @param {boolean} muted
 * @returns {void}
 */
function setMuted(muted) { isMuted = muted; }
```

`getAudioContext()` n'est appelée que depuis `playChime()`/`playTriumph()`, elles-mêmes appelées uniquement depuis `openEnvelope()` et `handleYesActivate()` (gestes utilisateur directs), satisfaisant AC-19. `setMuted()` est appelée par `initMute()` et `handleMuteToggle()` dans `script.js`.

## 8. localStorage — clés exactes (évite toute collision)

| Clé | Valeurs possibles | Écrite par |
|---|---|---|
| `valentineAsk.muted` | `"true"` \| `"false"` | `handleMuteToggle()` |
| `valentineAsk.darkMode` | `"true"` \| `"false"` | `handleDarkToggle()` |
| `valentineAsk.bgTheme` | `"classic"` \| `"pastel"` \| `"night"` \| `"spring"` | `handleBgThemeToggle()` |
| `valentineAsk.lang` | `"fr"` \| `"en"` \| `"es"` | `handleLangSwitch()` |
| `valentineAsk.recipientName` | chaîne libre (max 40 car., tronquée par `maxlength`) | `handleNameCaptureSubmit()` |

Toutes les lectures/écritures passent par `safeLocalStorageGet`/`safeLocalStorageSet` (try/catch), satisfaisant NFR-6 : en mode privé Safari ou navigateur sans support, l'app continue de fonctionner avec les valeurs par défaut en mémoire, silencieusement.

## 9. Easter egg Poisson d'Avril (item 27)

Gating : `new URLSearchParams(window.location.search).get("mode") === "fools"`, vérifié uniquement dans `initFoolsMode()`, appelée une fois au chargement. Si absent : `#fools-buttons` garde `hidden`, aucun listener n'est attaché aux deux `.fools-btn`, aucun autre code ne s'exécute — comportement par défaut strictement identique (AC-79).

Si présent : `hidden` est retiré, et deux boutons factices (réutilisant visuellement l'asset `no.png` existant, pas de nouvelle image bitmap) sont actifs :
- `data-fools-id="maybe"` → au clic, affiche dans `#dodge-message` le texte `foolsMaybeMessage` ("Peut-être... demande-moi le 1er avril prochain 😹") sans toucher à `.letter-window` ni aux boutons Oui/Non.
- `data-fools-id="cat"` → au clic, affiche `foolsCatMessage` ("Le chat a dit miaou, donc... oui ? 🐱") de la même façon.

Ni l'un ni l'autre ne déclenche `handleYesActivate()` ou l'état final — ce sont des messages alternatifs purement cosmétiques, sans affecter la logique Oui/Non existante (AC-78).

## 10. Confettis / rafale de cœurs — mécanique exacte (item 7)

Choix retenus (tranche la question ouverte 1) : **20 éléments `<span>` texte** (emoji `❤️`/`💕`/`💖` choisis aléatoirement parmi 3 emojis) par rafale, durée d'animation **1.1s**, trajectoire randomisée via **custom properties CSS générées en JS** (`--confetti-x`, `--confetti-y`, `--confetti-rotate`, `--confetti-size`, `--confetti-duration`) plutôt que des classes prédéfinies, pour une variation continue plus naturelle avec moins de code CSS.

```js
/**
 * Spawns a one-shot burst of 20 heart-emoji spans inside #confetti-layer,
 * each with randomized trajectory via inline CSS custom properties, then
 * removes every spawned element once its animation ends (no DOM leak).
 * @returns {void}
 */
function spawnConfettiBurst() {
    const layer = document.getElementById("confetti-layer");
    const emojis = ["❤️", "💕", "💖"];
    for (let i = 0; i < 20; i++) {
        const el = document.createElement("span");
        el.className = "confetti-heart";
        el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        const angle = Math.random() * Math.PI * 2;
        const distance = 120 + Math.random() * 160;
        el.style.setProperty("--confetti-x", `${Math.cos(angle) * distance}px`);
        el.style.setProperty("--confetti-y", `${Math.sin(angle) * distance - 60}px`);
        el.style.setProperty("--confetti-rotate", `${Math.random() * 360}deg`);
        el.style.setProperty("--confetti-size", `${14 + Math.random() * 14}px`);
        el.style.setProperty("--confetti-duration", `${0.9 + Math.random() * 0.4}s`);
        el.addEventListener("animationend", () => el.remove());
        layer.appendChild(el);
    }
}
```

`animationend` déclenche la suppression individuelle de chaque `<span>` (pas de `setTimeout` global approximatif), garantissant AC-24 même si `handleYesActivate()` n'est appelée qu'une fois dans le flux normal (le bouton Oui disparaît après activation, donc pas de ré-déclenchement multiple à gérer, mais le code reste correct si jamais rappelé).

## 11. Countdown Saint-Valentin (item 26)

Placement retenu (tranche la question ouverte 2) : **widget flottant global** `#countdown`, visible sur les deux écrans (enveloppe et lettre), positionné sous `#top-controls` (voir §4.6) — plutôt que confiné à un seul écran, pour rester visible pendant toute la session sans dupliquer le markup.

```js
let countdownIntervalId = null;

/**
 * Returns the Date of the next upcoming February 14 (this year if not yet
 * passed, otherwise next year), at local midnight.
 * @returns {Date}
 */
function getNextValentineDate() {
    const now = new Date();
    let candidate = new Date(now.getFullYear(), 1, 14, 0, 0, 0);
    if (candidate <= now) {
        candidate = new Date(now.getFullYear() + 1, 1, 14, 0, 0, 0);
    }
    return candidate;
}

/**
 * Starts the 1-second countdown interval updating #countdown-value until
 * the next Valentine's Day. Stores the interval id for later cleanup.
 * @returns {void}
 */
function initCountdown() {
    tickCountdown();
    countdownIntervalId = setInterval(tickCountdown, 1000);
}

/**
 * Computes remaining days/hours/minutes/seconds until the next Valentine's
 * Day and writes the formatted string into #countdown-value via textContent.
 * @returns {void}
 */
function tickCountdown() {
    const target = getNextValentineDate();
    const diff = Math.max(0, target - new Date());
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    const unit = TRANSLATIONS[getCurrentLang()].countdownUnit;
    document.getElementById("countdown-value").textContent =
        `${d}${unit.d} ${h}${unit.h} ${m}${unit.m} ${s}${unit.s}`;
}

/**
 * Clears the countdown interval to prevent leaks when the page unloads.
 * @returns {void}
 */
function clearCountdownInterval() {
    if (countdownIntervalId !== null) clearInterval(countdownIntervalId);
}

window.addEventListener("pagehide", clearCountdownInterval);
```

L'intervalle est nettoyé sur `pagehide` (plus fiable que `beforeunload` sur mobile/Safari), satisfaisant AC-75.

`getNextValentineDate()` ci-dessus est la version simplifiée retenue (répond à la Finding 6) : une seule candidate calculée à partir de l'année courante, repoussée à l'année suivante si elle est déjà passée (le `<=` couvre aussi le cas précis du 14 février après minuit, sans double vérification de mois/jour). Correcte et vérifiable à l'inspection, contrairement à la double ternaire envisagée initialement qui n'était correcte que par effet de bord d'un second filet de sécurité.

## 12. Prénom destinataire et paramètre `to` (items 12 et 28)

Résolution dans `initRecipientName()`, respectant strictement la priorité AC-82 :

```js
/**
 * Resolves the recipient name using the priority: URL "to" param > stored
 * localStorage value > no name (generic title). Updates #letter-title via
 * textContent only, never innerHTML. Re-run after name capture submit and
 * after language switches (via applyTranslations re-reading this value).
 * @returns {void}
 */
function initRecipientName() {
    const fromUrl = new URLSearchParams(window.location.search).get("to");
    const fromStorage = safeLocalStorageGet("valentineAsk.recipientName", null);
    const resolvedName = (fromUrl && fromUrl.trim()) || fromStorage || null;
    const lang = getCurrentLang();
    const dict = TRANSLATIONS[lang];
    title.textContent = resolvedName
        ? dict.titleWithName.replace("{name}", resolvedName)
        : dict.titleDefault;
}
```

Le champ `#recipient-name-input` a `maxlength="40"` (limite imposée côté HTML) ; aucune validation de format n'est appliquée au-delà (c'est un prénom libre, pas de regex restrictive nécessaire) — une chaîne vide après `.trim()` n'est pas stockée (pas d'écrasement par une valeur vide). La valeur n'est jamais injectée via `innerHTML`, uniquement `textContent` (AC-84, AC-44).

## 13. Favicon (item 3)

Choix retenu (tranche AC-5) : fichier séparé `assets/favicon.svg` plutôt que data URI inline dans le `<head>`, pour garder le `<head>` lisible et permettre la mise en cache navigateur normale du favicon.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
  <path fill="#e0607a" d="M12 21s-7.5-4.6-10-9.3C.5 8.6 2 5 5.5 5c2 0 3.3 1.1 4 2.1C10.2 6.1 11.5 5 13.5 5 17 5 18.5 8.6 17 11.7 14.5 16.4 12 21 12 21z"/>
</svg>
```

Référencé via `<link rel="icon" href="assets/favicon.svg" type="image/svg+xml" />`.

**Risque cross-browser accepté explicitement (répond à la Finding 5) :** certaines versions anciennes de Safari ont un support incohérent des favicons SVG. Ce risque est **accepté sans fallback `.ico`/PNG** : le favicon est purement cosmétique (identité d'onglet), son absence de rendu sur un navigateur ancien n'affecte en rien le fonctionnement de la page (aucune logique n'en dépend), et ajouter un second favicon nécessiterait soit un nouvel asset bitmap (hors scope, voir Out of Scope du requirements.md : "aucune modification/ajout d'image bitmap"), soit une data URI base64 redondante avec le fichier SVG déjà choisi. `TESTING.md` (§19) note ce point : la case de test Safari vérifie le fonctionnement de la page, pas le rendu exact du favicon.

## 14. Accessibilité clavier — résumé des handlers ajoutés

- `#envelope-container` : `click` (existant) + nouveau `keydown` (Enter/Espace) → `openEnvelope()`.
- `.yes-btn` : `click` (existant, enrichi) + nouveau `keydown` (Enter/Espace) → `handleYesActivate()`.
- `.no-btn` : `mouseover` (existant) + `click` (existant) + nouveau `keydown` (Enter/Espace) → `handleNoDodge()` (répond à AC-14, puisqu'un utilisateur clavier ne peut pas déclencher `mouseover`).
- Tous les boutons de contrôle (`#mute-toggle`, `#dark-toggle`, `#bg-theme-toggle`, `.lang-btn`, `#share-btn`, `.fools-btn`, `#name-capture-submit`) sont des `<button>` natifs : focusables et activables au clavier (Enter/Espace) nativement, sans JS additionnel requis pour l'activation (seul le `click` listener standard suffit).
- `aria-live="polite"` posé sur `#final-text`, `#dodge-message`, `#countdown`, `#share-confirmation`.

## 15. Edge cases traités

- **`localStorage` indisponible/exception** (mode privé) : chaque accès passe par `safeLocalStorageGet`/`Set`, retombe sur les valeurs par défaut en mémoire sans jamais lever d'exception non capturée (NFR-6).
- **`navigator.share` absent** : `handleShareClick()` détecte `typeof navigator.share === "function"` avant d'appeler, sinon utilise `navigator.clipboard.writeText` ; si celui-ci est aussi absent (très ancien navigateur), l'erreur de `writeText` rejetée est capturée par `.catch()` et ignorée silencieusement (AC-40), sans affichage de confirmation erronée.
- **Paramètre `to` vide ou composé uniquement d'espaces** (`?to=%20%20`) : après `.trim()`, traité comme absent, retombe sur `fromStorage` puis sur le titre générique.
- **Dodge count au-delà du dernier message défini** : `handleNoDodge()` utilise `dodgeMessages[Math.min(dodgeCount, dodgeMessages.length - 1)]`, jamais d'accès hors limites (AC-30).
- **Changement de langue alors que l'état final est déjà affiché** : `applyTranslations()` ne touche pas à `display`/aux classes d'état, met seulement à jour les textes visibles actuels, y compris `#final-romantic-line` si l'état final est actif (AC-72).
- **`mode=fools` combiné à un `to` personnalisé** : les deux mécanismes sont indépendants (lecture de paramètres différents), aucun conflit : le titre personnalisé s'affiche normalement et les boutons factices apparaissent en plus.
- **Rafale de confettis déclenchée alors qu'une précédente rafale est encore en cours d'animation** (cas improbable car le bouton Oui disparaît après le premier clic, mais couvert par robustesse) : chaque `<span>` se retire indépendamment via son propre `animationend`, donc des rafales qui se chevaucheraient ne s'accumuleraient pas indéfiniment.
- **Resize / changement d'orientation pendant que `.no-btn` est déplacé par `translate()`** : le déplacement est relatif à la position de layout d'origine (comme le code actuel), donc un resize peut amener le bouton hors écran dans un cas extrême ; ce comportement existe déjà dans le code actuel et n'est pas dans le scope de cette implémentation (non-régression, pas d'amélioration demandée sur ce point précis).

## 16. Testabilité

- **Unitairement testable (en isolant les fonctions pures)** : `getNextValentineDate()`, `safeLocalStorageGet/Set` (avec mock de `localStorage`), la logique de résolution de priorité dans `initRecipientName()` (en mockant `URLSearchParams`/`localStorage`), l'indexation des `dodgeMessages` avec `Math.min(...)`. Comme le projet n'a et ne doit avoir aucune dépendance (NFR-2), aucun framework de test (Jest, Vitest) n'est installé ; `TESTING.md` documente des tests manuels uniquement, conformément au scope (tests automatisés explicitement hors scope).
- **Nécessite un test d'intégration manuel (interaction DOM/navigateur réelle)** : flip 3D, confettis, Web Audio (politique autoplay), `navigator.share`/`clipboard` (dépendent du contexte sécurisé HTTPS/localhost et du support navigateur), countdown en temps réel, responsive à chaque breakpoint, focus clavier et lecteurs d'écran.
- `TESTING.md` (§17) couvre exclusivement cette seconde catégorie, comme demandé par les items 4/22/23.

## 17. Contenu de `README.md`

Sections : 1) Titre + description courte du projet (page de demande de Saint-Valentin interactive). 2) Fonctionnalités principales (liste synthétique : enveloppe interactive, esquive du bouton Non avec messages escaladants, son Web Audio, confettis, thèmes clair/sombre et thèmes de fond, multilingue FR/EN/ES, countdown, partage, personnalisation par URL/prénom, easter egg Poisson d'Avril). 3) Lancer le projet localement (ouverture directe de `index.html`, ou `npx serve .` / extension "Live Server" en alternative pour éviter les restrictions de certains navigateurs sur `file://`). 4) Déploiement (mention de haut niveau GitHub Pages / Netlify comme options documentaires, pas d'action réelle — AC-66). 5) Section "Pourquoi pas de bundler (Vite) ?" reprenant le contenu de l'item 22 (voir §18). 6) Structure des fichiers (arborescence courte). 7) Licence/crédits (optionnel, laissé simple).

## 18. Contenu de la section Vite / bundler (item 22)

Dans `README.md`, section dédiée listant : avantages d'une migration (HMR en dev, minification/tree-shaking en prod, support TypeScript/JSX si besoin futur, gestion de dépendances npm si des libs sont ajoutées plus tard) ; inconvénients pour ce projet précis (ajoute un `package.json`, une étape de build, une dépendance à Node.js pour contribuer, alors que le site actuel tient en 4 fichiers statiques ouvrables directement) ; conclusion explicite : **non adopté actuellement** parce que le projet reste simple, sans dépendance, et que l'ouverture directe du fichier (ou un serveur statique basique) suffit à tous les cas d'usage prévus (AC-63).

## 19. Contenu de `TESTING.md`

Checklist à cocher manuellement (cases `- [ ]`), structurée par section, couvrant au minimum : ouverture enveloppe (clic + Enter/Espace clavier, flip visible), esquive bouton Non (survol souris + clavier, messages escaladants jusqu'au dernier répété), croissance bouton Oui (survol léger + clic dramatique, cumulatifs), état final (titre, gif, confettis visibles et disparaissant, champ date associé à son label, bouton partager avec et sans `navigator.share`), responsive (375px mobile, 768px, 1200px, et un recadrage orientation paysage), audio (son enveloppe, son oui, mute persistant après reload), langue (bascule FR/EN/ES, persistance après reload, pas de reset d'état sur l'écran final), thèmes (clair/sombre, 4 thèmes de fond en cycle, persistance), countdown (valeur plausible, mise à jour chaque seconde, pas d'erreur console après plusieurs minutes), easter egg Poisson d'Avril (absence totale sans `?mode=fools`, présence avec), personnalisation (`?to=Prénom`, saisie manuelle, priorité correcte entre les deux), accessibilité clavier (Tab atteint tous les contrôles dans un ordre logique, focus toujours visible, lecteur d'écran annonce les zones `aria-live`). Section finale listant les navigateurs cibles à cocher par ligne de test : Chrome desktop, Firefox desktop, Safari desktop, Safari iOS, Chrome mobile Android (AC-8). Une note en tête du document précise explicitement que c'est une checklist manuelle, non exécutée automatiquement par cette implémentation (AC-9).

## 20. Confirmation des contraintes transverses

- **Aucun build step** : les 4 fichiers JS et 1 CSS sont chargés par balises `<script>`/`<link>` classiques, aucun `import`/`export` ES module, aucun `package.json` créé.
- **Aucune bibliothèque externe** : confettis, particules, countdown, flip 3D, curseur, audio sont tous implémentés en CSS/JS natif. Seul le `<link>` Google Fonts déjà présent est conservé à l'identique (pas de nouvelle police, pas de nouveau domaine externe).
- **Aucune requête réseau runtime nouvelle** : aucun `fetch`, aucun nouvel appel CDN, aucune image distante.
- **Comportement existant préservé** : ouverture enveloppe (fade/scale `.open`), esquive souris du bouton Non (rayon 200px inchangé), croissance dramatique du bouton Oui au clic (+2 scale, passage `fixed`, centré), transition vers l'état final (titre "Yippeeee!", `cat_dance.gif`, classe `.final`, masquage des boutons, affichage de `#final-text`) — tous repris à l'identique dans les fonctions refactorées (`handleNoClick`, `handleYesActivate`), uniquement enrichis en complément (sons, confettis, texte additionnel), jamais remplacés.

## 21. Résumé des décisions sur les questions ouvertes du requirements.md

1. Confettis : 20 `<span>` emoji, 1.1s, custom properties CSS générées en JS (§10).
2. Countdown : widget flottant global visible sur les deux écrans, repli en bas d'écran sous 480px (§4.6, §11).
3. Thèmes de fond : bouton unique cyclique, 4 thèmes (`classic`/`pastel`/`night`/`spring`) via `filter` CSS (§4.2).
4. Dictionnaire : objet imbriqué par section dans `translations.js` séparé, re-rendu par référencement direct des éléments (pas d'attributs `data-i18n` génériques) (§5).
5. Poisson d'Avril : 2 boutons factices réutilisant `no.png`, messages alternatifs affichés dans `#dodge-message`, aucun impact sur la logique Oui/Non (§9).
6. Flip 3D : 600ms, `perspective: 800px` sur le conteneur, `setTimeout` d'ouverture repoussé à 620ms (§4.7, §6.2).

## 22. Réponses aux findings de la revue (`.agents/tasks/design-review.json`/`.md`)

Verdict précédent : `CHANGES_REQUESTED` (4 HIGH, 5 MEDIUM, 2 NIT). Toutes les findings sont traitées par une modification directe du design (aucune n'est reportée/ignorée) :

| # | Sévérité | Titre | Traitement |
|---|---|---|---|
| 1 | HIGH | Dictionnaires EN/ES placeholders | **Adressée.** §5.1 contient désormais les objets `en`/`es` complets, mêmes clés que `fr`, toutes les chaînes (5 `dodgeMessages`, `bgThemeNames`, `countdownUnit`, messages/aria Poisson d'Avril) traduites avec un contenu réel. |
| 2 | HIGH | Ordre de bootstrap jamais spécifié | **Adressée.** Nouvelle §6.1ter avec un bloc `bootstrap()` explicite et ordonné (`initTheme → initBgTheme → initLang → initMute → initFoolsMode → initCountdown`), avec justification de chaque position dans le JSDoc du bloc. |
| 3 | HIGH | Contradiction sur le propriétaire de `#letter-title` | **Adressée.** §5.2 précise explicitement qu'`applyTranslations(lang)` est l'unique orchestrateur et appelle `initRecipientName()` comme dernière étape de son propre corps (code fourni) ; §6.1 et §6.1ter répètent la même règle de propriété unique de façon cohérente. |
| 4 | HIGH | Maths de scale cumulatif non spécifiées pour `handleNoDodge()` | **Adressée.** Nouvelle §6.1bis avec le code exact de `handleNoDodge()`/`handleNoClick()`/`applyYesScale()` partageant la même variable `yesScale` et la même logique de branchement sur `yesBtn.style.position`. |
| 5 | MEDIUM | Pas de fallback cross-browser pour le favicon SVG | **Adressée.** §13 ajoute un paragraphe acceptant explicitement l'absence de fallback `.ico`/PNG, avec justification (cosmétique, aucune logique n'en dépend, pas de nouvel asset bitmap). |
| 6 | MEDIUM | `getNextValentineDate()` convolué | **Adressée.** §11 remplace la double ternaire par la version à une seule candidate + rollover conditionnel, avec note explicative. |
| 7 | MEDIUM | `alt` Poisson d'Avril en anglais, non traduit | **Adressée.** §3 passe `alt=""` sur les deux `.fools-btn` ; note explicite ajoutée dans les "Points clés de structure". |
| 8 | MEDIUM | `alt`/`aria-label` redondants ou incohérents sur yes/no/fools | **Adressée.** Même traitement que la finding 7, étendu à `.yes-btn`/`.no-btn` : `alt=""` partout, `aria-label` seule source du nom accessible, jamais touché par `applyTranslations()`. |
| 9 | MEDIUM | Flash de langue non couvert par la même garantie que le flash de thème | **Adressée.** §3 et §5.2 étendent explicitement la garantie anti-flash à `initLang()`, qui s'exécute en deuxième position dans `bootstrap()` immédiatement après `initTheme()`. |
| 10 | NIT | Sélecteur `#envelope-container p` au lieu de `#envelope-text` | **Adressée.** §4.8 utilise désormais `#envelope-text` avec une note de cohérence. |
| 11 | NIT | Note z-index confettis vs boutons déjà masqués | **Adressée.** §4.4 ajoute la note confirmant que l'ordre est sans effet puisque les boutons sont déjà `display:none` avant l'appel de `spawnConfettiBurst()`. |

Aucune finding n'a été mise en backlog ni ignorée : les 4 HIGH et 5 MEDIUM nécessitaient toutes une clarification concrète du design (pas un changement de requirements), et les 2 NIT étaient des corrections triviales et sans risque. Ces changements n'introduisent aucune déviation par rapport aux exigences du `requirements.md` d'origine — ils rendent uniquement les mécaniques déjà actées plus concrètes et non ambiguës, conformément à l'objectif de cette phase de conception.
