/**
 * script.js — Main orchestration: init, event listeners, all UI logic.
 * Loaded last of the four scripts (translations.js → audio.js → effects.js → script.js).
 * Depends on globals: TRANSLATIONS, getCurrentLang, applyTranslations (translations.js),
 * playChime, playTriumph, setMuted (audio.js),
 * spawnConfettiBurst, startParticles, initFoolsMode (effects.js).
 */

// ─── DOM References ───────────────────────────────────────────────────────────

const envelope        = document.getElementById("envelope-container");
const envelopeImg     = document.getElementById("envelope");
const envelopeTextEl  = document.getElementById("envelope-text");
const letter          = document.getElementById("letter-container");
const yesBtn          = document.querySelector(".yes-btn");
const noBtn           = document.querySelector(".no-btn");
const dodgeMessageEl  = document.getElementById("dodge-message");
const finalTextEl     = document.getElementById("final-text");
const finalRomanticLineEl = document.getElementById("final-romantic-line");
const letterCat       = document.getElementById("letter-cat");
const letterTitle     = document.getElementById("letter-title");
const shareBtn        = document.getElementById("share-btn");
const shareConfirmationEl = document.getElementById("share-confirmation");
const countdownValueEl    = document.getElementById("countdown-value");
const countdownLabelEl    = document.getElementById("countdown-label");
const muteToggle      = document.getElementById("mute-toggle");
const darkToggle      = document.getElementById("dark-toggle");
const bgThemeToggle   = document.getElementById("bg-theme-toggle");
const nameCaptureInput    = document.getElementById("recipient-name-input");
const nameCaptureSubmitBtn = document.getElementById("name-capture-submit");
const nameCaptureLabel = document.getElementById("name-capture-label");
const datePicker      = document.getElementById("date-picker");
const datePickerLabel = document.getElementById("date-picker-label");

// ─── Module-level state ───────────────────────────────────────────────────────

let dodgeCount = 0;
let yesScale   = 1;
let countdownIntervalId = null;

// ─── localStorage helpers ─────────────────────────────────────────────────────

/**
 * Safely reads a value from localStorage, returning a fallback on any error
 * (e.g. private-mode Safari where localStorage throws on access).
 * @param {string} key - the localStorage key to read
 * @param {*} fallback - value to return if key is absent or an error occurs
 * @returns {string|null|*}
 */
function safeLocalStorageGet(key, fallback) {
  try {
    const val = localStorage.getItem(key);
    return val !== null ? val : fallback;
  } catch (_) {
    return fallback;
  }
}

/**
 * Safely writes a value to localStorage, silently ignoring any error
 * (e.g. private-mode Safari, storage quota exceeded).
 * @param {string} key - the localStorage key to write
 * @param {string} value - the value to store
 * @returns {void}
 */
function safeLocalStorageSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (_) { /* silently ignore */ }
}

// ─── Theme initialisation ─────────────────────────────────────────────────────

/**
 * Reads the persisted dark-mode preference and applies data-theme on <html>
 * before any user interaction, avoiding a dark-mode flash.
 * @returns {void}
 */
function initTheme() {
  const dark = safeLocalStorageGet("valentineAsk.darkMode", "false") === "true";
  document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  if (darkToggle) {
    const dict = TRANSLATIONS[getCurrentLang()];
    if (dark) {
      darkToggle.querySelector("span").textContent = "☀️";
      darkToggle.setAttribute("aria-label", dict.darkAriaOff);
    } else {
      darkToggle.querySelector("span").textContent = "🌙";
      darkToggle.setAttribute("aria-label", dict.darkAriaOn);
    }
  }
}

/**
 * Reads the persisted background theme and applies the matching bg-* class
 * on <body>. Defaults to bg-classic if nothing is stored.
 * @returns {void}
 */
function initBgTheme() {
  const bgThemes = ["classic", "pastel", "night", "spring"];
  const stored = safeLocalStorageGet("valentineAsk.bgTheme", "classic");
  const theme = bgThemes.includes(stored) ? stored : "classic";
  bgThemes.forEach(t => document.body.classList.remove("bg-" + t));
  document.body.classList.add("bg-" + theme);
  // Update aria-label on toggle to show what the NEXT theme will be
  if (bgThemeToggle) {
    const lang = getCurrentLang();
    const dict = TRANSLATIONS[lang];
    const nextIdx = (bgThemes.indexOf(theme) + 1) % bgThemes.length;
    const nextThemeName = dict.bgThemeNames[bgThemes[nextIdx]];
    bgThemeToggle.setAttribute("aria-label", dict.bgThemeAria.replace("{theme}", nextThemeName));
  }
}

/**
 * Reads the persisted language and calls applyTranslations() with it.
 * This is the single bootstrap entry-point for language, which indirectly
 * calls initRecipientName() via applyTranslations() as its final step.
 * @returns {void}
 */
function initLang() {
  const lang = getCurrentLang();
  // Update aria-pressed state on language buttons
  document.querySelectorAll(".lang-btn").forEach(btn => {
    btn.setAttribute("aria-pressed", btn.dataset.lang === lang ? "true" : "false");
  });
  applyTranslations(lang);
}

/**
 * Reads the persisted mute state, calls setMuted() in audio.js, and updates
 * the mute toggle button icon and aria-label accordingly.
 * @returns {void}
 */
function initMute() {
  const muted = safeLocalStorageGet("valentineAsk.muted", "false") === "true";
  setMuted(muted);
  if (muteToggle) {
    muteToggle.setAttribute("data-muted", muted ? "true" : "false");
    const dict = TRANSLATIONS[getCurrentLang()];
    muteToggle.querySelector("span").textContent = muted ? "🔇" : "🔊";
    muteToggle.setAttribute("aria-label", muted ? dict.muteAriaOff : dict.muteAriaOn);
  }
}

/**
 * Resolves the recipient name using the priority:
 *   1. URL ?to= parameter
 *   2. Stored valentineAsk.recipientName in localStorage
 *   3. No name → generic title
 * Updates #letter-title via textContent only, never innerHTML.
 * This is the single owner of #letter-title writes.
 * NEVER called directly at bootstrap — only called by applyTranslations()
 * (and therefore indirectly by initLang/handleLangSwitch) and by
 * handleNameCaptureSubmit() for immediate post-submit feedback.
 * @returns {void}
 */
function initRecipientName() {
  const fromUrl = new URLSearchParams(window.location.search).get("to");
  const fromStorage = safeLocalStorageGet("valentineAsk.recipientName", null);
  const resolvedName = (fromUrl && fromUrl.trim()) || fromStorage || null;
  const lang = getCurrentLang();
  const dict = TRANSLATIONS[lang];
  if (letterTitle) {
    letterTitle.textContent = resolvedName
      ? dict.titleWithName.replace("{name}", resolvedName)
      : dict.titleDefault;
  }
}

// ─── Countdown ────────────────────────────────────────────────────────────────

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
  if (countdownValueEl) {
    countdownValueEl.textContent = d + unit.d + " " + h + unit.h + " " + m + unit.m + " " + s + unit.s;
  }
}

/**
 * Clears the countdown interval to prevent leaks when the page unloads.
 * @returns {void}
 */
function clearCountdownInterval() {
  if (countdownIntervalId !== null) {
    clearInterval(countdownIntervalId);
    countdownIntervalId = null;
  }
}

// ─── Envelope ─────────────────────────────────────────────────────────────────

/**
 * Handles the envelope click/keyboard activation: plays the chime, triggers
 * the 3D flip CSS animation on #envelope, then reveals the letter screen
 * once the flip has visually completed (620ms), adding .open after a further
 * 50ms for the scale/fade transition.
 * @returns {void}
 */
function openEnvelope() {
  playChime();
  if (envelopeImg) envelopeImg.classList.add("flipping");

  setTimeout(() => {
    if (envelope) envelope.style.display = "none";
    if (letter) letter.style.display = "flex";

    setTimeout(() => {
      const win = document.querySelector(".letter-window");
      if (win) win.classList.add("open");
    }, 50);
  }, 620);
}

// ─── Yes / No button logic ────────────────────────────────────────────────────

/**
 * Applies the current yesScale value to .yes-btn, using the correct
 * transform string depending on whether the button has already switched to
 * position:fixed (post-dramatic-growth) or is still in its original flow
 * position. Shared by handleNoDodge() and handleNoClick() so both growth
 * mechanisms always sum into the same yesScale (AC-32).
 * @returns {void}
 */
function applyYesScale() {
  if (!yesBtn) return;
  if (yesBtn.style.position === "fixed") {
    yesBtn.style.transform = "translate(-50%, -50%) scale(" + yesScale + ")";
  } else {
    yesBtn.style.transform = "scale(" + yesScale + ")";
  }
}

/**
 * Groups the "no" button dodge logic: randomly repositions .no-btn within a
 * fixed 200px radius (unchanged from original behavior), increments the dodge
 * counter, writes the matching escalating message into #dodge-message via
 * textContent, and grows .yes-btn by a small cumulative increment (+0.15 scale).
 * Called from both mouseover and keydown (Enter/Space) on .no-btn.
 * @returns {void}
 */
function handleNoDodge() {
  if (!noBtn) return;
  const distance = 200;
  const angle = Math.random() * Math.PI * 2;
  const moveX = Math.cos(angle) * distance;
  const moveY = Math.sin(angle) * distance;

  noBtn.style.transition = "transform 0.3s ease";
  noBtn.style.transform = "translate(" + moveX + "px, " + moveY + "px)";

  dodgeCount += 1;
  const dict = TRANSLATIONS[getCurrentLang()];
  if (dodgeMessageEl) {
    dodgeMessageEl.textContent = dict.dodgeMessages[Math.min(dodgeCount - 1, dict.dodgeMessages.length - 1)];
  }

  yesScale += 0.15;
  applyYesScale();
}

/**
 * Handles a direct click on .no-btn: dramatic growth of .yes-btn (+2 scale),
 * switching it to position:fixed and centering it on the first click.
 * Behavior unchanged from the original implementation (extracted from the
 * previous inline anonymous listener).
 * @returns {void}
 */
function handleNoClick() {
  yesScale += 2;
  if (yesBtn && yesBtn.style.position !== "fixed") {
    yesBtn.style.position = "fixed";
    yesBtn.style.top = "50%";
    yesBtn.style.left = "50%";
  }
  applyYesScale();
}

/**
 * Handles the "yes" activation: transitions the letter to its final state,
 * swaps the cat gif, hides the buttons, shows #final-text, plays the triumph
 * sound, and spawns a confetti burst.
 * @returns {void}
 */
function handleYesActivate() {
  const dict = TRANSLATIONS[getCurrentLang()];
  const fromUrl = new URLSearchParams(window.location.search).get("to");
  const fromStorage = safeLocalStorageGet("valentineAsk.recipientName", null);
  const resolvedName = (fromUrl && fromUrl.trim()) || fromStorage || null;

  if (letterTitle) {
    if (resolvedName) {
      letterTitle.textContent = dict.yippeeWithName
        ? dict.yippeeWithName.replace("{name}", resolvedName)
        : dict.yippee;
    } else {
      letterTitle.textContent = dict.yippee;
    }
  }

  if (letterCat) letterCat.src = "assets/cat_dance.gif";

  const letterWindow = document.querySelector(".letter-window");
  if (letterWindow) letterWindow.classList.add("final");

  const letterButtons = document.getElementById("letter-buttons");
  if (letterButtons) letterButtons.style.display = "none";

  if (finalTextEl) finalTextEl.style.display = "block";

  const finalTextStrong = document.getElementById("final-text-strong");
  if (finalTextStrong) finalTextStrong.textContent = dict.finalLabel;

  const finalTextBody = document.getElementById("final-text-body");
  if (finalTextBody) finalTextBody.textContent = dict.finalBody;

  if (finalRomanticLineEl) finalRomanticLineEl.textContent = dict.finalRomanticLine;

  if (datePickerLabel) datePickerLabel.textContent = dict.datePickerLabel;
  if (shareBtn) shareBtn.textContent = dict.shareBtn;

  playTriumph();
  spawnConfettiBurst();
}

// ─── Share ────────────────────────────────────────────────────────────────────

/**
 * Handles the share button click: tries navigator.share (if supported),
 * falls back to clipboard.writeText, then shows #share-confirmation for 3s.
 * @returns {void}
 */
function handleShareClick() {
  const dict = TRANSLATIONS[getCurrentLang()];
  const url = location.href;

  const showConfirmation = () => {
    if (shareConfirmationEl) {
      shareConfirmationEl.textContent = dict.shareCopied;
      setTimeout(() => {
        if (shareConfirmationEl) shareConfirmationEl.textContent = "";
      }, 3000);
    }
  };

  if (typeof navigator.share === "function") {
    navigator.share({ title: dict.shareTitle, url }).then(showConfirmation).catch(() => {});
  } else if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    navigator.clipboard.writeText(url).then(showConfirmation).catch(() => {});
  }
}

// ─── Language / theme controls ────────────────────────────────────────────────

/**
 * Handles a language switch: persists the choice, updates aria-pressed on
 * all .lang-btn elements, and calls applyTranslations() to re-render the page.
 * @param {"fr"|"en"|"es"} lang - the language code to activate
 * @returns {void}
 */
function handleLangSwitch(lang) {
  safeLocalStorageSet("valentineAsk.lang", lang);
  document.querySelectorAll(".lang-btn").forEach(btn => {
    btn.setAttribute("aria-pressed", btn.dataset.lang === lang ? "true" : "false");
  });
  applyTranslations(lang);
}

/**
 * Cycles the background theme on <body> through classic→pastel→night→spring
 * →classic, persists the choice, and updates the toggle aria-label to show
 * the name of the NEXT theme in the cycle.
 * @returns {void}
 */
function handleBgThemeToggle() {
  const bgThemes = ["classic", "pastel", "night", "spring"];
  const current = bgThemes.find(t => document.body.classList.contains("bg-" + t)) || "classic";
  const nextIdx = (bgThemes.indexOf(current) + 1) % bgThemes.length;
  const next = bgThemes[nextIdx];

  bgThemes.forEach(t => document.body.classList.remove("bg-" + t));
  document.body.classList.add("bg-" + next);
  safeLocalStorageSet("valentineAsk.bgTheme", next);

  if (bgThemeToggle) {
    const dict = TRANSLATIONS[getCurrentLang()];
    const afterNextIdx = (nextIdx + 1) % bgThemes.length;
    const afterNextName = dict.bgThemeNames[bgThemes[afterNextIdx]];
    bgThemeToggle.setAttribute("aria-label", dict.bgThemeAria.replace("{theme}", afterNextName));
  }
}

/**
 * Toggles dark/light mode on <html data-theme>, persists the choice, and
 * updates the toggle button icon and aria-label.
 * @returns {void}
 */
function handleDarkToggle() {
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const newTheme = isDark ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", newTheme);
  safeLocalStorageSet("valentineAsk.darkMode", newTheme === "dark" ? "true" : "false");

  if (darkToggle) {
    const dict = TRANSLATIONS[getCurrentLang()];
    if (newTheme === "dark") {
      darkToggle.querySelector("span").textContent = "☀️";
      darkToggle.setAttribute("aria-label", dict.darkAriaOff);
    } else {
      darkToggle.querySelector("span").textContent = "🌙";
      darkToggle.setAttribute("aria-label", dict.darkAriaOn);
    }
  }
}

/**
 * Toggles the mute state, persists the choice, updates the toggle button
 * icon and aria-label, and informs audio.js via setMuted().
 * @returns {void}
 */
function handleMuteToggle() {
  const isMutedNow = muteToggle && muteToggle.getAttribute("data-muted") === "true";
  const next = !isMutedNow;
  setMuted(next);
  safeLocalStorageSet("valentineAsk.muted", next ? "true" : "false");

  if (muteToggle) {
    muteToggle.setAttribute("data-muted", next ? "true" : "false");
    const dict = TRANSLATIONS[getCurrentLang()];
    muteToggle.querySelector("span").textContent = next ? "🔇" : "🔊";
    muteToggle.setAttribute("aria-label", next ? dict.muteAriaOff : dict.muteAriaOn);
  }
}

/**
 * Handles the name capture form submission: reads and trims the input value,
 * persists it if non-empty, and calls initRecipientName() for immediate
 * visual feedback without waiting for a language switch.
 * @returns {void}
 */
function handleNameCaptureSubmit() {
  if (!nameCaptureInput) return;
  const value = nameCaptureInput.value.trim();
  if (value) {
    safeLocalStorageSet("valentineAsk.recipientName", value);
  }
  initRecipientName();
}

// ─── Bootstrap ────────────────────────────────────────────────────────────────

/**
 * Runs the full page bootstrap in this exact order:
 * - initTheme() first, to avoid a dark-mode flash.
 * - initBgTheme() second, applies bg-* class to body.
 * - initLang() third, calls applyTranslations() → initRecipientName()
 *   (single path for #letter-title at bootstrap, avoids language flash).
 * - initMute() applies persisted mute state.
 * - initFoolsMode() (from effects.js) runs after initLang() so fools
 *   buttons get the correct language if shown.
 * - startParticles() (from effects.js) begins floating heart particles.
 * - initCountdown() starts the countdown timer.
 * @returns {void}
 */
function bootstrap() {
  initTheme();
  initBgTheme();
  initLang();         // calls applyTranslations(lang) → initRecipientName()
  initMute();
  initFoolsMode();    // after initLang: fools buttons get correct language
  startParticles();
  initCountdown();
}

// ─── Event listeners ──────────────────────────────────────────────────────────

// Envelope
if (envelope) {
  envelope.addEventListener("click", openEnvelope);
  envelope.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
      e.preventDefault();
      openEnvelope();
    }
  });
}

// Yes button
if (yesBtn) {
  yesBtn.addEventListener("click", handleYesActivate);
  yesBtn.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
      e.preventDefault();
      handleYesActivate();
    }
  });
}

// No button
if (noBtn) {
  noBtn.addEventListener("mouseover", handleNoDodge);
  noBtn.addEventListener("click", handleNoClick);
  noBtn.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
      e.preventDefault();
      handleNoDodge();
    }
  });
}

// Controls
if (muteToggle) muteToggle.addEventListener("click", handleMuteToggle);
if (darkToggle) darkToggle.addEventListener("click", handleDarkToggle);
if (bgThemeToggle) bgThemeToggle.addEventListener("click", handleBgThemeToggle);

// Language switcher
document.querySelectorAll(".lang-btn").forEach(btn => {
  btn.addEventListener("click", () => handleLangSwitch(btn.dataset.lang));
});

// Share button
if (shareBtn) shareBtn.addEventListener("click", handleShareClick);

// Name capture submit
if (nameCaptureSubmitBtn) nameCaptureSubmitBtn.addEventListener("click", handleNameCaptureSubmit);

// Cleanup on page unload
window.addEventListener("pagehide", clearCountdownInterval);

// ─── Run ──────────────────────────────────────────────────────────────────────

bootstrap();
