/**
 * translations.js — Dictionnaire FR/EN/ES + fonctions i18n
 * Chargé via <script> classique avant audio.js, effects.js, script.js.
 * Expose les globaux: TRANSLATIONS, getCurrentLang, applyTranslations.
 */

const TRANSLATIONS = {
  fr: {
    envelopeText: "♡une lettre pour toi♡",
    titleDefault: "Voudrais-tu bien être ma valentine?",
    titleWithName: "Voudrais-tu bien être ma valentine, {name}?",
    openEnvelopeAria: "Ouvrir la lettre",
    yesAria: "Répondre Oui",
    noAria: "Répondre Non",
    yippee: "Yippeeee!",
    yippeeWithName: "Yippeeee, {name}! 🎉",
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
    yippeeWithName: "Yippeeee, {name}! 🎉",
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
    yippeeWithName: "¡Yupiii, {name}! 🎉",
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
 * Returns the current active language code stored in localStorage,
 * defaulting to "fr" if unset or unavailable.
 * @returns {"fr"|"en"|"es"}
 */
function getCurrentLang() {
  try {
    const stored = localStorage.getItem("valentineAsk.lang");
    if (stored === "fr" || stored === "en" || stored === "es") return stored;
  } catch (_) { /* localStorage unavailable (private mode, etc.) */ }
  return "fr";
}

/**
 * Applies the given language to every translatable element in the DOM:
 * updates textContent/aria-label from TRANSLATIONS[lang], then resolves
 * and writes the recipient-aware title as its last step by delegating to
 * initRecipientName() (single owner of #letter-title, see design §12).
 * Never touches display/state classes (.open, .final), so switching language
 * never resets app progress.
 * @param {"fr"|"en"|"es"} lang
 * @returns {void}
 */
function applyTranslations(lang) {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS["fr"];

  // Update <html lang> attribute
  document.documentElement.lang = lang;

  // Envelope screen
  const envelopeTextEl = document.getElementById("envelope-text");
  if (envelopeTextEl) envelopeTextEl.textContent = dict.envelopeText;

  const envelopeContainer = document.getElementById("envelope-container");
  if (envelopeContainer) envelopeContainer.setAttribute("aria-label", dict.openEnvelopeAria);

  // Yes / No buttons aria-labels
  const yesBtn = document.querySelector(".yes-btn");
  if (yesBtn) yesBtn.setAttribute("aria-label", dict.yesAria);

  const noBtn = document.querySelector(".no-btn");
  if (noBtn) noBtn.setAttribute("aria-label", dict.noAria);

  // Fools buttons aria-labels
  const foolsMaybe = document.querySelector("[data-fools-id='maybe']");
  if (foolsMaybe) foolsMaybe.setAttribute("aria-label", dict.foolsMaybeAria);

  const foolsCat = document.querySelector("[data-fools-id='cat']");
  if (foolsCat) foolsCat.setAttribute("aria-label", dict.foolsCatAria);

  // Controls — mute toggle
  const muteToggle = document.getElementById("mute-toggle");
  if (muteToggle) {
    // Determine mute state from aria-label current value to keep aria consistent
    const isMutedNow = muteToggle.getAttribute("data-muted") === "true";
    muteToggle.setAttribute("aria-label", isMutedNow ? dict.muteAriaOff : dict.muteAriaOn);
  }

  // Controls — dark toggle
  const darkToggle = document.getElementById("dark-toggle");
  if (darkToggle) {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    darkToggle.setAttribute("aria-label", isDark ? dict.darkAriaOff : dict.darkAriaOn);
  }

  // Controls — bg theme toggle
  const bgToggle = document.getElementById("bg-theme-toggle");
  if (bgToggle) {
    const bgThemes = ["classic", "pastel", "night", "spring"];
    const currentBg = bgThemes.find(t => document.body.classList.contains("bg-" + t)) || "classic";
    const nextIdx = (bgThemes.indexOf(currentBg) + 1) % bgThemes.length;
    const nextTheme = dict.bgThemeNames[bgThemes[nextIdx]];
    bgToggle.setAttribute("aria-label", dict.bgThemeAria.replace("{theme}", nextTheme));
  }

  // Controls — lang switcher group
  const langSwitcher = document.getElementById("lang-switcher");
  if (langSwitcher) langSwitcher.setAttribute("aria-label", dict.langAria);

  // Countdown label
  const countdownLabelEl = document.getElementById("countdown-label");
  if (countdownLabelEl) countdownLabelEl.textContent = dict.countdownLabel;

  // Name capture
  const nameCaptureLabel = document.getElementById("name-capture-label");
  if (nameCaptureLabel) nameCaptureLabel.textContent = dict.nameCaptureLabel;

  const nameCaptureSubmit = document.getElementById("name-capture-submit");
  if (nameCaptureSubmit) nameCaptureSubmit.textContent = dict.nameCaptureSubmit;

  // Share button and date picker label
  const shareBtn = document.getElementById("share-btn");
  if (shareBtn) shareBtn.textContent = dict.shareBtn;

  const datePickerLabel = document.getElementById("date-picker-label");
  if (datePickerLabel) datePickerLabel.textContent = dict.datePickerLabel;

  // Dodge message — update if currently showing a message (dodgeCount is in script.js scope)
  const dodgeMessageEl = document.getElementById("dodge-message");
  if (dodgeMessageEl && typeof dodgeCount !== "undefined" && dodgeCount > 0) {
    dodgeMessageEl.textContent = dict.dodgeMessages[Math.min(dodgeCount - 1, dict.dodgeMessages.length - 1)];
  }

  // Final state texts — update if currently in final state
  const letterWindow = document.querySelector(".letter-window");
  if (letterWindow && letterWindow.classList.contains("final")) {
    const finalTextStrong = document.getElementById("final-text-strong");
    if (finalTextStrong) finalTextStrong.textContent = dict.finalLabel;

    const finalTextBody = document.getElementById("final-text-body");
    if (finalTextBody) finalTextBody.textContent = dict.finalBody;

    const finalRomanticLine = document.getElementById("final-romantic-line");
    if (finalRomanticLine) finalRomanticLine.textContent = dict.finalRomanticLine;
  }

  // Last step: delegate #letter-title ownership to initRecipientName()
  if (typeof initRecipientName === "function") {
    initRecipientName();
  }
}
