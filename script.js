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
const shareBtn            = document.getElementById("share-btn");
const shareConfirmationEl = document.getElementById("share-confirmation");
const countdownValueEl    = document.getElementById("countdown-value");
const countdownLabelEl    = document.getElementById("countdown-label");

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

// ─── Theme / Lang init (minimal — no UI toggles) ─────────────────────────────

/** Applique le thème persisté sans bouton UI. */
function initTheme() {
  // keep data-theme="light" — dark mode toggle removed
}

/** Applique le thème de fond (bg-classic par défaut). */
function initBgTheme() {
  document.body.classList.add("bg-classic");
}

/**
 * Reads the persisted language and calls applyTranslations() with it.
 * @returns {void}
 */
function initLang() {
  const lang = getCurrentLang();
  applyTranslations(lang);
}

/**
 * Reads the persisted mute state and applies it silently (no UI button).
 * @returns {void}
 */
function initMute() {
  const muted = safeLocalStorageGet("valentineAsk.muted", "false") === "true";
  setMuted(muted);
}

/**
 * Resolves the recipient name from the URL ?to= parameter only.
 * Updates #letter-title via textContent only, never innerHTML.
 * Called by applyTranslations() as its final step.
 * @returns {void}
 */
function initRecipientName() {
  const fromUrl = new URLSearchParams(window.location.search).get("to");
  const resolvedName = (fromUrl && fromUrl.trim()) || null;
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
 * Groups the "no" button dodge logic: repositions .no-btn to a random spot
 * guaranteed to stay fully within the viewport, increments the dodge counter,
 * writes the matching escalating message, and slightly grows .yes-btn.
 * @returns {void}
 */
function handleNoDodge() {
  if (!noBtn) return;

  const btnW = noBtn.offsetWidth  || 100;
  const btnH = noBtn.offsetHeight || 50;
  const margin = 16; // breathing room from viewport edges

  // Pick a random position anywhere in the viewport (fixed coords)
  const maxX = window.innerWidth  - btnW - margin;
  const maxY = window.innerHeight - btnH - margin;
  const targetX = margin + Math.random() * maxX;
  const targetY = margin + Math.random() * maxY;

  // Switch to fixed positioning on first dodge so it escapes the card
  noBtn.style.position   = "fixed";
  noBtn.style.left       = targetX + "px";
  noBtn.style.top        = targetY + "px";
  noBtn.style.transition = "left 0.3s ease, top 0.3s ease";
  noBtn.style.transform  = "none";
  noBtn.style.zIndex     = "30";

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
  const resolvedName = (fromUrl && fromUrl.trim()) || null;

  if (letterTitle) {
    if (resolvedName && dict.yippeeWithName) {
      letterTitle.textContent = dict.yippeeWithName.replace("{name}", resolvedName);
    } else {
      letterTitle.textContent = dict.yippee;
    }
  }

  if (letterCat) letterCat.src = "assets/cat_dance.gif";

  const letterWindow = document.querySelector(".letter-window");
  if (letterWindow) letterWindow.classList.add("final");

  const letterButtons = document.getElementById("letter-buttons");
  if (letterButtons) letterButtons.style.display = "none";

  if (finalTextEl) finalTextEl.style.display = "flex";

  const finalTextBody = document.getElementById("final-text-body");
  if (finalTextBody) finalTextBody.textContent = dict.finalBody;

  if (finalRomanticLineEl) finalRomanticLineEl.textContent = dict.finalRomanticLine;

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

// ─── Language / theme controls (retained for URL ?to= personalization) ────────

/**
 * Handles a language switch: persists the choice and re-renders the page.
 * @param {"fr"|"en"|"es"} lang
 * @returns {void}
 */
function handleLangSwitch(lang) {
  safeLocalStorageSet("valentineAsk.lang", lang);
  applyTranslations(lang);
}

// ─── Bootstrap ────────────────────────────────────────────────────────────────

/**
 * Runs the full page bootstrap in this exact order:
 * - initTheme() first, to avoid a dark-mode flash.
 * - initBgTheme() applies bg-* class to body.
 * - initLang() calls applyTranslations() → initRecipientName().
 * - initMute() applies persisted mute state.
 * - startParticles() begins floating heart particles.
 * - initCountdown() starts the countdown timer.
 * @returns {void}
 */
function bootstrap() {
  initTheme();
  initBgTheme();
  initLang();
  initMute();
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

// Share button
if (shareBtn) shareBtn.addEventListener("click", handleShareClick);

// Cleanup on page unload
window.addEventListener("pagehide", clearCountdownInterval);

// ─── Run ──────────────────────────────────────────────────────────────────────

bootstrap();
