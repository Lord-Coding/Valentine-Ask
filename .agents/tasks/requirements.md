# Requirements — Valentine Ask: Implémentation complète du TODO.md

## Summary

Ce document spécifie les exigences pour implémenter les 28 points du `TODO.md` du projet "Valentine Ask", une page statique vanilla HTML/CSS/JS. Le projet actuel est fonctionnel : écran enveloppe cliquable, lettre avec bouton Non qui esquive, bouton Oui qui grossit au clic, état final avec gif de chat dansant. Les corrections de liens d'images (`assets/`) et la première passe de responsive PC sont déjà faites et doivent être préservées.

Toutes les nouvelles fonctionnalités doivent rester 100% vanilla, sans bibliothèque externe, sans requête réseau à l'exécution (hormis le lien Google Fonts déjà présent), et sans build step. L'identité visuelle pixel/mignonne actuelle (polices Aldrich/Pixelify Sans, heart-bg, fenêtre-lettre, gifs de chat, boutons yes/no en PNG) doit être conservée — il s'agit d'améliorations, pas d'une refonte.

Contraintes transverses qui s'appliquent à tous les items concernés :
- Toutes les chaînes visibles par l'utilisateur (nouvelles et existantes) doivent exister dans le dictionnaire de traduction FR/EN/ES (item 25) dès leur introduction. Aucune nouvelle chaîne française codée en dur hors du dictionnaire.
- Le français est la langue par défaut/de repli.
- `localStorage` est le mécanisme de persistance pour : mute, thème clair/sombre, thème de fond, langue, prénom destinataire saisi.
- Les paramètres d'URL et les saisies utilisateur sont non fiables : insertion via `textContent` ou API DOM sûres, jamais `innerHTML`.
- Le comportement actuellement fonctionnel (listé dans Current State ci-dessous) ne doit pas régresser.
- Le design doit documenter précisément quels fichiers sont modifiés/créés ; des fichiers JS/CSS additionnels sont acceptables pour garder l'organisation, mais ne sont pas obligatoires.

## Current State (baseline — ne pas refaire, ne pas régresser)

- `index.html` référence déjà les images via le préfixe `assets/`.
- `style.css` a déjà des tailles basées sur `clamp()` et des media queries à 768px/1200px pour la fenêtre-lettre, les boutons, l'image du chat, le texte.
- `script.js` :
  - clic sur l'enveloppe → révèle la lettre (transition fade/scale via la classe `.open`, appliquée après un `setTimeout` de 50ms).
  - `mouseover` sur le bouton Non → déplacement aléatoire dans un rayon fixe (200px).
  - clic sur le bouton Non → le bouton Oui grossit (passe en `position: fixed`, centré, `scale` incrémental de +2).
  - clic sur le bouton Oui → titre devient "Yippeeee!", le gif du chat devient `assets/cat_dance.gif`, `.letter-window` reçoit la classe `.final`, les boutons sont masqués, `#final-text` est affiché.
- Structure DOM : `#envelope-container` (contient `#envelope` img + un paragraphe), `#letter-container > .letter-window` contenant `#letter-title` (h1), `#letter-cat` (img), `#letter-buttons` (`.yes-btn` img + `.no-wrapper > .no-btn` img), `#final-text` (p, `display:none` initialement).

---

## Functional Requirements & Acceptance Criteria

Chaque item ci-dessous correspond à une case du `TODO.md`. Les critères d'acceptation sont numérotés en continu (AC-1 à AC-N) pour être référençables individuellement par le design et le code.

### Corrections / Améliorations techniques

**1. `lang="fr"` sur `<html>`**
- AC-1: L'attribut `lang` de l'élément `<html>` a la valeur `fr` par défaut au chargement initial (avant tout changement de langue utilisateur).
- AC-2 (lié à l'item 25): quand l'utilisateur change de langue via le sélecteur, l'attribut `lang` de `<html>` est mis à jour en conséquence (`fr`, `en`, ou `es`).

**2. Suppression du doublon `<title>`**
- AC-3: Le `<head>` ne contient qu'un seul élément `<title>`.
- AC-4: Le contenu du `<title>` reste cohérent avec le thème de la page (ex. "Valentine Letter" ou équivalent traduit — voir item 25 pour savoir si le titre d'onglet doit aussi être traduit ; si oui, il suit le dictionnaire, sinon il reste statique). *Décision : le titre d'onglet (`<title>`) reste statique en français, car il n'est pas listé explicitement parmi les éléments à traduire dans le brief (item 25 énumère titre affiché, texte enveloppe, texte final, messages de taquinerie, confirmation de partage, label de date, labels thème/mute) — le `<title>` HTML n'y figure pas.*

**3. Favicon cœur**
- AC-5: Un favicon est déclaré via `<link rel="icon">` dans le `<head>`, soit en data URI SVG inline, soit en référençant un nouveau fichier `assets/favicon.svg`. Aucun téléchargement externe.
- AC-6: Le favicon représente un cœur simple cohérent avec la palette de couleurs du thème (rose/rouge).

**4. Tests cross-browser**
- AC-7: Un nouveau fichier `TESTING.md` est créé à la racine du projet, contenant une checklist manuelle de test couvrant au minimum : clic enveloppe, esquive du bouton non, croissance du bouton oui, état final, breakpoints responsive (mobile/768px/1200px), audio (son enveloppe + son oui + mute), confettis, bascule de langue, countdown Saint-Valentin, thème clair/sombre, thème de fond, partage, easter egg Poisson d'Avril, accessibilité clavier.
- AC-8: La checklist précise les navigateurs cibles : Safari (desktop + iOS si possible), Firefox, Chrome mobile, et au moins un navigateur desktop additionnel (Chrome desktop).
- AC-9: Le document ne doit prétendre à aucune exécution réelle des tests ; c'est une checklist à cocher manuellement par l'utilisateur.

**5. Accessibilité clavier**
- AC-10: `#envelope-container` a `role="button"`, `tabindex="0"`, et un `aria-label` décrivant l'action ("Ouvrir la lettre" ou équivalent traduit).
- AC-11: Le bouton Oui (`.yes-btn` img) a `role="button"`, `tabindex="0"`, et un `aria-label` approprié ("Répondre Oui" ou équivalent).
- AC-12: Le bouton Non (`.no-btn` img) a `role="button"`, `tabindex="0"`, et un `aria-label` approprié ("Répondre Non" ou équivalent).
- AC-13: `script.js` ajoute des gestionnaires `keydown` sur ces trois éléments qui déclenchent la même logique que le clic/mouseover-dodge lorsque la touche est `Enter` ou `Space` (` `/`Spacebar`), en plus (pas en remplacement) des gestionnaires de clic/survol existants.
- AC-14: Pour le bouton Non spécifiquement, l'activation clavier (Enter/Espace) déclenche la même logique d'esquive que le survol souris (changement de position + incrément du compteur de refus + message suppliant), puisqu'un utilisateur clavier ne peut pas "survoler".
- AC-15: Les contours `focus-visible` ne sont pas supprimés (pas de `outline: none` global sans alternative visible). Si un style personnalisé de focus est ajouté, il doit rester clairement visible (contraste suffisant).
- AC-16: Les zones de texte dynamique suivantes ont `aria-live="polite"` : `#final-text`, l'élément affichant le message de taquinerie/refus, et l'élément affichant le countdown.

### Fonctionnalités à ajouter

**6. Son via Web Audio API**
- AC-17: Un son bref de type "carillon romantique" est joué à l'ouverture de l'enveloppe (clic), généré via `OscillatorNode`(s) de la Web Audio API — aucun fichier audio, aucune requête réseau.
- AC-18: Un son bref "joyeux/triomphant" est joué au clic sur le bouton Oui, généré de la même manière.
- AC-19: L'`AudioContext` est créé ou repris (`resume()`) uniquement lors d'un geste utilisateur (clic enveloppe ou clic Oui), conformément aux politiques navigateur sur l'autoplay.
- AC-20: Un bouton bascule mute/unmute est présent et visible dès l'écran enveloppe (ou dans un coin persistant), avec un `aria-label` traduit reflétant l'état courant.
- AC-21: L'état mute/unmute est persisté dans `localStorage` et respecté dès le chargement de la page (aucun son ne joue si l'utilisateur avait choisi mute, y compris pour les sons des items 6).

**7. Confettis/cœurs sur "Oui"**
- AC-22: Au clic sur Oui, une animation de rafale de cœurs (divs ou emojis) apparaît, avec des trajectoires randomisées via des `@keyframes` CSS.
- AC-23: L'animation est superposée (z-index supérieur) à l'état final mais ne bloque pas les interactions avec les éléments du panneau final (`pointer-events: none` sur la couche de confettis).
- AC-24: Les éléments de confettis sont retirés du DOM après la fin de leur animation (pas de fuite mémoire / accumulation d'éléments à chaque déclenchement).
- AC-25: Aucune bibliothèque externe n'est utilisée.

**8. Compteur de refus avec messages suppliants escaladant**
- AC-26: Un tableau ordonné de messages français est défini, reprenant au minimum la séquence donnée : "S'il te plaît 🥺" → "Vraiment??" → "JE T'EN SUPPLIE", complété par au moins 2 messages supplémentaires d'escalade au-delà du 3e refus.
- AC-27: Chaque message existe dans les 3 langues (FR/EN/ES) du dictionnaire de l'item 25.
- AC-28: Un compteur de refus est incrémenté à chaque esquive du bouton Non (déclenchée par `mouseover` ou par activation clavier — voir AC-14).
- AC-29: Un élément DOM situé près des boutons affiche le message correspondant à l'index courant du compteur (texte mis à jour via `textContent`).
- AC-30: Au-delà du dernier message défini dans le tableau, le dernier message est répété indéfiniment (pas d'erreur, pas d'`undefined`).

**9. Bouton Oui qui grossit aussi au survol de Non**
- AC-31: Un `mouseover` sur le bouton Non déclenche, en plus du déplacement du bouton Non (comportement existant), une croissance incrémentale plus petite du bouton Oui (ex. +0.1 à +0.2 d'échelle par survol), distincte de la croissance "dramatique" déclenchée par le clic (qui reste inchangée, +2 d'échelle).
- AC-32: Les deux mécanismes de croissance (survol et clic) sont cumulatifs et cohérents (pas de reset de l'un par l'autre) : l'échelle totale du bouton Oui reflète la somme des interactions.

**10. Panneau final enrichi (pas de page séparée)**
- AC-33: `#final-text` est enrichi en place (pas de navigation vers une nouvelle page/URL) avec : un message plus élaboré, un `<label>` associé à un `<input type="date">` pour proposer une "date de rendez-vous", et un message romantique statique additionnel.
- AC-34: Un commentaire dans le code (HTML ou JS) documente explicitement le choix de rester sur une page unique plutôt que de rediriger, avec la justification (simplicité, pas de serveur, cohérence avec contrainte "aucune requête réseau").
- AC-35: Le `<label>` est correctement associé à l'`<input type="date">` via `for`/`id` pour l'accessibilité.

**11. Bouton "Partager"**
- AC-36: Un bouton "Partager" est visible dans l'état final.
- AC-37: Si `navigator.share` est disponible, le clic déclenche `navigator.share()` avec au minimum l'URL de la page (`window.location.href`) et un titre/texte approprié.
- AC-38: Si `navigator.share` n'est pas disponible, le clic utilise `navigator.clipboard.writeText(window.location.href)` et affiche une confirmation brève "Lien copié !" (traduite selon l'item 25), qui disparaît automatiquement après un délai court (ex. 2-3s) ou au prochain clic.
- AC-39: Aucun lien profond WhatsApp/SMS n'est implémenté (hors scope explicite).
- AC-40: Si `navigator.clipboard.writeText` échoue (promesse rejetée, ex. permissions), l'erreur est capturée et n'interrompt pas l'exécution ; un message d'échec silencieux ou neutre est acceptable (pas de crash, pas d'exception non gérée dans la console en usage normal).

**12. Personnalisation via paramètre URL `to`**
- AC-41: Au chargement de la page, `URLSearchParams` est utilisé pour lire le paramètre `to`.
- AC-42: Si présent, sa valeur est interpolée dans le titre via `textContent` (jamais `innerHTML`) selon le gabarit "Voudrais-tu bien être ma valentine, {name}?" (ou équivalent traduit selon la langue active).
- AC-43: Si absent, le titre par défaut existant est conservé inchangé.
- AC-44: Aucune transformation dangereuse n'est appliquée à la valeur (pas d'évaluation, pas d'insertion HTML) — la valeur brute du paramètre est utilisée telle quelle comme texte.

### Design / UI

**13. Style du texte de l'écran enveloppe**
- AC-45: Le paragraphe de `#envelope-container` reçoit un style affiné (police parmi celles déjà chargées — Aldrich ou Pixelify Sans —, couleur, `letter-spacing`) cohérent avec le thème pixel/mignon.
- AC-46: Une animation subtile optionnelle (ex. variation d'opacité ou de couleur douce) peut être ajoutée mais ne doit pas nuire à la lisibilité ni nécessiter de nouvelle police externe.

**14. Flip 3D de l'enveloppe**
- AC-47: Un clic sur l'enveloppe déclenche une animation de transformation 3D CSS (`rotateY` ou similaire via `transform-style: preserve-3d`/`perspective`) avant ou pendant la transition d'ouverture de la lettre existante.
- AC-48: Cette animation est séquencée avec le `setTimeout` existant qui ajoute la classe `.open` à `.letter-window`, sans casser la transition fade/scale actuelle (le timing du `setTimeout` peut être ajusté pour laisser le flip se terminer).

**15. Thèmes de fond sélectionnables (3-4)**
- AC-49: Au moins 3 thèmes de fond sont définis par CSS (variations de dégradé/filtre sur `heart-bg.jpg`, ex. classique, pastel doux, nuit, printemps), sans nouvelle image.
- AC-50: Un bouton bascule permet de parcourir/choisir les thèmes.
- AC-51: Le thème choisi est persisté dans `localStorage` et réappliqué au chargement.

**16. Particules de cœurs flottants**
- AC-52: Un effet de particules (cœurs légers) montant en arrière-plan est implémenté en CSS/JS pur, avec `z-index` bas (sous le contenu principal) et `pointer-events: none` pour ne jamais intercepter les clics.
- AC-53: L'effet reste visible en continu sur les deux écrans (enveloppe et lettre) sans dégrader la lisibilité du texte.

**17. Curseur en forme de cœur**
- AC-54: Le curseur de la page utilise un SVG inline encodé en data URI via la propriété CSS `cursor`, avec un mot-clé de repli (ex. `auto` ou `pointer`) en cas d'échec de rendu du SVG.

**18. Texte final plus stylisé**
- AC-55: Le texte final existant (`.final-text`) est enrichi (taille augmentée, animation douce de pulsation ou de teinte, emojis) en complément des styles `.final-text` déjà présents, sans les remplacer intégralement.

**19. Mode clair/sombre**
- AC-56: Un bouton bascule active/désactive `data-theme="dark"` sur `<html>` (ou `<body>`).
- AC-57: Des variables CSS (ou règles `[data-theme="dark"]`) définissent les couleurs de fond, texte, et apparence de la fenêtre-lettre pour le mode sombre.
- AC-58: Le choix est persisté dans `localStorage` et appliqué dès le chargement de la page (avant peinture visible si possible, pour éviter un flash).

### Structure / Code

**20. Fonction dédiée pour la logique du bouton Non**
- AC-59: La logique d'esquive (déplacement + incrément de compteur + mise à jour du message + croissance incrémentale du bouton Oui) est regroupée dans une fonction nommée (ex. `handleNoDodge()`), appelée depuis les gestionnaires `mouseover` et `keydown`.
- AC-60: Le code existant inline (arrow function anonyme) est remplacé par cet appel, sans changement de comportement observable pour les fonctionnalités déjà présentes.

**21. Commentaires JSDoc**
- AC-61: Chaque fonction nommée de `script.js` (nouvelles et existantes refactorées) a un bloc JSDoc décrivant son objectif, ses paramètres (`@param`), sa valeur de retour (`@returns` si applicable), et ses effets de bord significatifs (ex. modification du DOM, écriture `localStorage`).

**22. Note sur migration bundler (Vite)**
- AC-62: `README.md` (ou un fichier séparé) contient une section documentant les avantages/inconvénients d'une migration vers Vite (ou bundler équivalent), sans config Vite, sans `package.json`, sans changement de structure réel.
- AC-63: La section conclut explicitement que ce n'est pas fait par défaut dans ce projet et pourquoi (projet simple, pas de build nécessaire actuellement).

**23. README.md**
- AC-64: Un `README.md` est créé à la racine, incluant : description du projet, instructions pour exécuter localement (ouverture directe de `index.html`, ou via un serveur statique simple), et une mention de haut niveau de GitHub Pages/Netlify comme options de déploiement documentaires uniquement.
- AC-65: Le README liste les fonctionnalités principales implémentées (son, confettis, thèmes, langues, countdown, etc.) de façon synthétique.

**24. Déploiement hors scope**
- AC-66: Aucune action de déploiement réelle n'est effectuée (pas de push vers un service d'hébergement, pas de configuration CI/CD). Seule la documentation (item 23) en parle.

### Idées fun

**25. Bascule multilingue FR/EN/ES**
- AC-67: Un objet dictionnaire de traduction est défini dans `script.js` (ou un fichier séparé type `translations.js` chargé via `<script>` classique sans module bundler), couvrant toutes les chaînes utilisateur : titre (avec/sans prénom), texte enveloppe, texte final enrichi, messages de taquinerie/refus (item 8), confirmation de partage (item 11), label de date (item 10), labels/aria-labels des boutons mute (item 6), thème clair/sombre (item 19), thème de fond (item 15), partage (item 11), sélecteur de langue lui-même, et tout texte additionnel du mode Poisson d'Avril (item 27).
- AC-68: Un sélecteur de langue (3 boutons ou un `<select>`) est visible et permet de choisir FR, EN, ou ES.
- AC-69: Une fonction de rendu/mise à jour applique la langue choisie à tous les éléments concernés en remplaçant leur contenu textuel (via `textContent`) et leurs `aria-label` selon le dictionnaire.
- AC-70: La langue par défaut est le français si aucune préférence n'est trouvée.
- AC-71: La langue choisie est persistée dans `localStorage` et réappliquée au chargement de la page suivante.
- AC-72: Le changement de langue ne casse pas l'état courant de l'application (ex. si on est déjà sur l'écran final, changer de langue met à jour le texte affiché sans réinitialiser la progression).

**26. Countdown jusqu'au 14 février**
- AC-73: Un countdown affiche jours/heures/minutes/secondes restants jusqu'au prochain 14 février (calculé par rapport à la date courante : si le 14 février de l'année en cours est déjà passé, utiliser celui de l'année suivante).
- AC-74: Le countdown est mis à jour chaque seconde via `setInterval`.
- AC-75: L'intervalle est nettoyé (`clearInterval`) de façon appropriée (ex. si l'élément est retiré du DOM ou si la page le nécessite) pour éviter toute fuite.
- AC-76: Le countdown est affiché de façon non intrusive (ex. petit widget en coin ou sur l'écran enveloppe), sans gêner la mise en page responsive existante.

**27. Easter egg "Poisson d'Avril"**
- AC-77: Le mode est activé uniquement si le paramètre d'URL `mode=fools` est présent (lu via `URLSearchParams`).
- AC-78: Quand actif, des boutons de réponse supplémentaires factices/humoristiques apparaissent à côté de Oui/Non, menant à des messages de fin alternatifs (sans affecter la logique Oui/Non existante).
- AC-79: En l'absence de ce paramètre, aucune trace du mode (boutons, scripts actifs) n'est visible ou exécutée — comportement par défaut strictement inchangé.

**28. Saisie du prénom destinataire avant l'enveloppe**
- AC-80: Un champ de saisie texte (optionnel) et un bouton "Valider" sont présents avant ou sur l'écran enveloppe, de façon visuellement discrète (ne doit pas dominer l'écran enveloppe existant).
- AC-81: La valeur saisie est stockée dans `localStorage` lors de la validation.
- AC-82: La priorité de résolution du prénom est : paramètre URL `to` (item 12) > prénom stocké en `localStorage` > titre générique par défaut.
- AC-83: Si ni le paramètre URL ni une valeur stockée ne sont présents, le titre par défaut (non personnalisé) est utilisé, dans la langue active.
- AC-84: La valeur saisie est insérée dans le DOM via `textContent` uniquement (jamais `innerHTML`), conformément à la contrainte XSS transverse.

---

## Non-Functional Requirements

- **NFR-1 (Pas de dépendances réseau)** : aucune nouvelle requête réseau au runtime hormis le chargement initial de Google Fonts déjà présent. Aucune bibliothèque tierce via CDN ou npm.
- **NFR-2 (Pas de build step)** : tous les fichiers doivent fonctionner par simple ouverture/serving statique, sans étape de compilation, sans `package.json`.
- **NFR-3 (Accessibilité)** : tous les contrôles interactifs doivent être opérables au clavier (Tab + Enter/Espace) et annoncés correctement par un lecteur d'écran (rôles, labels, `aria-live`).
- **NFR-4 (Performance perçue)** : les animations (confettis, particules, flip 3D) doivent rester fluides sur mobile bas de gamme — privilégier `transform`/`opacity` pour les animations CSS plutôt que des propriétés déclenchant un reflow coûteux.
- **NFR-5 (Compatibilité navigateurs)** : le code doit fonctionner sur les moteurs Chromium, Gecko (Firefox) et WebKit (Safari) récents ; usage de `navigator.share`/`navigator.clipboard` avec détection de disponibilité et repli (voir item 11).
- **NFR-6 (Robustesse localStorage)** : toute lecture/écriture `localStorage` doit être protégée contre l'absence de support ou un mode privé qui lève une exception (try/catch), sans bloquer le reste de l'application.
- **NFR-7 (Sécurité des entrées)** : toute donnée provenant de l'URL ou d'une saisie utilisateur est traitée comme non fiable et insérée uniquement via `textContent` ou équivalent sûr.
- **NFR-8 (Cohérence visuelle)** : toute nouvelle UI (boutons, widgets) doit respecter la palette et les polices existantes (Aldrich, Pixelify Sans) et ne pas casser le responsive déjà en place (768px/1200px).

## Out of Scope

- Déploiement réel sur GitHub Pages, Netlify, ou tout autre hébergeur (item 24) — documentation uniquement.
- Introduction effective d'un bundler (Vite) ou d'un `package.json` (item 22) — recommandation documentée uniquement.
- Exécution réelle de tests cross-browser automatisés ou manuels (item 4) — livraison d'une checklist uniquement.
- Liens de partage profonds WhatsApp/SMS (item 11).
- Toute bibliothèque de confettis, d'animation, ou de framework JS/CSS externe.
- Toute modification des assets images existants ou ajout de nouvelles images bitmap (les nouveaux visuels doivent être du CSS ou du SVG inline).
- Système de compte utilisateur, backend, ou base de données.
- Tests automatisés (unitaires/E2E) — non demandés par le brief ; peuvent être proposés comme amélioration future mais ne font pas partie de cette implémentation.

## Open Design Questions (à trancher en phase de conception)

Ces points ont des critères d'acceptation fonctionnels clairs ci-dessus, mais leur **mécanique technique précise** doit être choisie par le design :

1. **Confettis (item 7)** : nombre d'éléments par rafale, durée de l'animation, forme exacte (emoji texte vs div stylé en CSS), méthode de génération des trajectoires aléatoires (valeurs CSS custom properties générées en JS vs classes prédéfinies).
2. **Placement du countdown (item 26)** : écran enveloppe vs widget flottant global vs écran lettre ; comportement en layout mobile étroit.
3. **Mécanique de bascule des thèmes de fond (item 15)** : cycle au clic (bouton unique qui tourne) vs menu déroulant/liste de boutons ; nombre exact retenu (3 ou 4) et nom/valeurs CSS de chaque thème.
4. **Forme du dictionnaire de langues (item 25)** : structure de l'objet (clé plate vs imbriquée par section), nommage des clés, emplacement (dans `script.js` existant vs nouveau fichier `translations.js`), et mécanisme exact de re-rendu (sélecteurs DOM à parcourir vs attributs `data-i18n` sur les éléments).
5. **Spécificités du gating Poisson d'Avril (item 27)** : contenu exact des boutons/messages factices, nombre de boutons additionnels, et interaction visuelle avec la mise en page existante des boutons Oui/Non.
6. **Séquencement exact du flip 3D (item 14)** : durée du flip, valeur de `perspective`, et nouveau délai du `setTimeout` existant pour que l'ouverture de la lettre ne commence qu'après (ou pendant la fin de) la rotation.

Le design devra répondre à ces questions explicitement et consigner les choix retenus avant l'implémentation.
