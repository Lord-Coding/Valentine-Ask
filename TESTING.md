# TESTING.md — Checklist de tests manuels

> **Note** : Cette checklist est destinée à des tests manuels dans un navigateur réel. Elle n'est pas exécutée automatiquement. Cochez chaque case après vérification.

---

## 1. Ouverture de l'enveloppe

- [ ] Clic sur l'enveloppe → animation de flip 3D visible (rotation 600ms)
- [ ] Après le flip, l'enveloppe disparaît et la lettre apparaît avec une transition scale/fade
- [ ] Appui sur **Enter** sur l'enveloppe (focus clavier) → même comportement que le clic
- [ ] Appui sur **Espace** sur l'enveloppe → même comportement

---

## 2. Esquive du bouton Non

- [ ] Survol souris du bouton Non → le bouton se déplace aléatoirement à ~200px
- [ ] Appui **Enter**/**Espace** sur le bouton Non (focus clavier) → le bouton se déplace (puisqu'un utilisateur clavier ne peut pas déclencher mouseover)
- [ ] Après 1 esquive : message "S'il te plaît 🥺" (FR) visible
- [ ] Après 2 esquives : "Vraiment??" visible
- [ ] Après 3 esquives : "JE T'EN SUPPLIE" visible
- [ ] Après 4 esquives : "Allez, pour moi ? 🥹" visible
- [ ] Après 5+ esquives : "Je ne lâcherai jamais 😤" répété indéfiniment (pas d'erreur d'index)

---

## 3. Croissance du bouton Oui

- [ ] Chaque survol du bouton Non fait légèrement grossir le bouton Oui (+0.15 scale cumulatif)
- [ ] Clic sur le bouton Non → croissance dramatique (+2 scale), bouton Oui passe en position fixe centré
- [ ] Plusieurs clics sur Non → la taille s'additionne correctement (pas d'écrasement entre les deux mécanismes)

---

## 4. État final (clic sur Oui)

- [ ] Le titre change (ex: "Yippeeee!" ou "Yippeeee, Prénom! 🎉" si personnalisé)
- [ ] Le gif du chat passe à `cat_dance.gif`
- [ ] Les boutons Oui/Non disparaissent
- [ ] `#final-text` apparaît avec : "Valentine Date:", le corps du message, la ligne romantique, le champ date
- [ ] Une rafale de 20 confettis-cœurs explose et disparaît progressivement
- [ ] Le champ date est associé à son label (clic sur le label → focus sur l'input)
- [ ] Le bouton Partager est visible

---

## 5. Bouton Partager

- [ ] Sur un contexte HTTPS ou localhost : `navigator.share` s'ouvre (mobile/desktop si supporté)
- [ ] Si `navigator.share` non disponible : le lien est copié dans le presse-papiers
- [ ] Le message de confirmation apparaît pendant ~3 secondes puis disparaît

---

## 6. Responsive

- [ ] **375px** (mobile portrait) : lettre lisible, boutons accessibles, contrôles non chevauchants
- [ ] **768px** (tablette) : lettre plus grande, typographie agrandie, gap entre boutons plus large
- [ ] **1200px** (grand écran) : lettre encore plus grande, paddings adaptés
- [ ] **Paysage 667×375** (iPhone paysage) : aucun élément coupé, scroll raisonnable si nécessaire
- [ ] `#top-controls` ne chevauche pas le contenu principal

---

## 7. Audio

- [ ] Clic sur l'enveloppe → son carillon (deux notes montantes)
- [ ] Clic sur Oui → son triomphe (trois notes montantes)
- [ ] Clic sur le bouton mute 🔊 → son coupé 🔇, icône mise à jour
- [ ] Reload → état mute persisté (reste muet si muet avant reload)
- [ ] Bouton mute à nouveau → son réactivé

---

## 8. Changement de langue

- [ ] Clic sur **EN** → tous les textes visibles passent en anglais (enveloppe, lettre, contrôles)
- [ ] Clic sur **ES** → tous les textes passent en espagnol
- [ ] Retour sur **FR** → français rétabli
- [ ] Reload après sélection EN → langue EN persistée
- [ ] Changer de langue alors que l'état final est affiché → textes finaux mis à jour, état `.final` non réinitialisé
- [ ] Messages d'esquive mis à jour dans la nouvelle langue si déjà affichés

---

## 9. Thèmes

### Mode sombre / clair
- [ ] Clic sur 🌙 → mode sombre activé, fond assombri, textes clairs
- [ ] Clic sur ☀️ → retour en mode clair
- [ ] Reload → préférence persistée

### Thèmes de fond
- [ ] Clic sur 🎨 → fond passe de Classique → Pastel (couleurs désaturées/légères)
- [ ] Clic suivant → Nuit (fond très sombre)
- [ ] Clic suivant → Printemps (couleurs vives/vertes)
- [ ] Clic suivant → retour Classique
- [ ] Reload → thème persisté

---

## 10. Compte à rebours

- [ ] Valeur affichée en haut à droite sous les contrôles, format `XXj XXh XXm XXs`
- [ ] Décrémente chaque seconde en temps réel
- [ ] Unités en français par défaut, changent avec la langue (j/h/m/s → d/h/m/s en EN/ES)
- [ ] Aucune erreur console après plusieurs minutes d'inactivité

---

## 11. Easter egg Poisson d'Avril

- [ ] Sans `?mode=fools` dans l'URL : aucun bouton supplémentaire visible, aucune trace dans le DOM rendu
- [ ] Avec `?mode=fools` : deux boutons supplémentaires apparaissent dans la zone des boutons
- [ ] Clic sur "Peut-être" → message "Peut-être... demande-moi le 1er avril prochain 😹" dans `#dodge-message`
- [ ] Clic sur "Demander au chat" → message "Le chat a dit miaou, donc... oui ? 🐱"
- [ ] Ces boutons N'activent PAS l'état final (Oui/Non restent inchangés)

---

## 12. Personnalisation du prénom

- [ ] `?to=Léa` dans l'URL → le titre de la lettre inclut "Léa"
- [ ] Saisie manuelle dans le champ en haut à gauche, clic "Valider" → titre mis à jour immédiatement
- [ ] `?to=` a priorité sur la saisie manuelle si les deux sont présents
- [ ] `?to=` vide ou espaces uniquement → titre générique (pas de prénom vide affiché)
- [ ] Reload sans `?to=` mais avec prénom saisi → prénom persisté depuis localStorage

---

## 13. Accessibilité clavier

- [ ] **Tab** atteint tous les éléments interactifs dans un ordre logique : contrôles → enveloppe → (après ouverture) Oui → Non → champs/boutons finaux
- [ ] Focus toujours visible sur tous les éléments interactifs (outline coloré)
- [ ] Lecteur d'écran (VoiceOver/NVDA) annonce les zones `aria-live` : dodge-message, countdown, share-confirmation, final-text
- [ ] `aria-pressed` sur les boutons de langue reflète l'état actif

---

## Navigateurs cibles

Cochez après avoir exécuté l'ensemble de la checklist sur chaque navigateur :

- [ ] Chrome desktop (dernière version)
- [ ] Firefox desktop (dernière version)
- [ ] Safari desktop (dernière version)
- [ ] Safari iOS (iPhone, dernière version)
- [ ] Chrome Android (dernière version)

> Note : le favicon SVG peut ne pas s'afficher sur certaines anciennes versions de Safari — comportement cosmétique attendu et documenté, ne bloque pas la fonctionnalité.
