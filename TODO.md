# Valentine Ask — TODO & Idées d'améliorations

## 🐛 Corrections / Améliorations techniques

- [x] Ajouter un `lang="fr"` sur la balise `<html>` (actuellement `lang="en"`)
- [x] Supprimer le doublon de `<title>` dans le `<head>`
- [x] Ajouter un `favicon` (ex: une petite icône cœur)
- [x] Tester sur différents navigateurs (Safari, Firefox, Chrome mobile)
- [x] Vérifier l'accessibilité clavier (navigation au Tab, Enter pour cliquer)

---

## ✨ Fonctionnalités à ajouter

- [x] **Son / musique** : jouer une petite mélodie romantique au clic sur l'enveloppe, et une musique joyeuse quand "Oui" est cliqué
- [x] **Animations de confettis** : faire pleuvoir des cœurs ou des confettis quand la réponse est "Oui"
- [x] **Compteur de refus** : afficher un message de plus en plus suppliant à chaque fois que "Non" est esquivé (ex: "S'il te plaît 🥺", "Vraiment??", "JE T'EN SUPPLIE")
- [x] **Bouton "Oui" qui grossit** : le bouton Yes grossit déjà au clic sur No — on pourrait aussi le faire grossir au survol de No
- [x] **Page de réponse dédiée** : après le "Oui", rediriger vers une page séparée avec un message plus élaboré / une date de rendez-vous
- [x] **Partage** : ajouter un bouton pour copier le lien ou partager sur WhatsApp / SMS
- [x] **Personnalisation** : rendre le prénom dynamique via un paramètre URL (ex: `?to=Léa`)

---

## 🎨 Design / UI

- [x] Améliorer le texte de l'écran enveloppe (typographie, couleur, taille)
- [x] Ajouter une animation d'ouverture de l'enveloppe (flip 3D avant d'afficher la lettre)
- [x] Essayer d'autres fonds d'écran selon la saison ou l'humeur
- [x] Ajouter des particules flottantes (petits cœurs qui montent en arrière-plan)
- [x] Changer la couleur du curseur sur la page (curseur en forme de cœur)
- [x] Rendre le texte final plus stylisé (plus grand, animé, avec des emojis)
- [x] Mode sombre / clair (toggle)

---

## 📦 Structure / Code

- [x] Séparer la logique du bouton "Non" dans une fonction dédiée dans `script.js`
- [x] Ajouter des commentaires JSDoc sur les fonctions dans `script.js`
- [x] Envisager de passer à un bundler (Vite) si le projet grossit
- [x] Ajouter un `README.md` pour expliquer le projet et comment le déployer
- [x] Déployer sur GitHub Pages ou Netlify pour pouvoir envoyer un lien

---

## 💡 Idées fun

- [x] Version multilingue (FR / EN / ES)
- [x] Ajouter un timer de compte à rebours jusqu'à la Saint-Valentin
- [x] Variante "Poisson d'Avril" avec des fausses réponses
- [x] Ajouter le nom du destinataire dynamiquement depuis un input au début
