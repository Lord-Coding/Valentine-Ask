/**
 * effects.js — Visual effects: confetti burst, floating particles, April Fools mode.
 * Chargé via <script> classique après audio.js.
 * Expose les globaux: spawnConfettiBurst, startParticles, stopParticles, initFoolsMode.
 */

let particleIntervalId = null;

/**
 * Spawns a one-shot burst of 20 heart-emoji spans inside #confetti-layer,
 * each with randomized trajectory via inline CSS custom properties. Each span
 * removes itself when its animation ends (no DOM leak).
 * @returns {void}
 */
function spawnConfettiBurst() {
  const layer = document.getElementById("confetti-layer");
  if (!layer) return;
  const emojis = ["❤️", "💕", "💖"];
  for (let i = 0; i < 20; i++) {
    const el = document.createElement("span");
    el.className = "confetti-heart";
    el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    const angle = Math.random() * Math.PI * 2;
    const distance = 120 + Math.random() * 160;
    el.style.setProperty("--confetti-x", Math.cos(angle) * distance + "px");
    el.style.setProperty("--confetti-y", (Math.sin(angle) * distance - 60) + "px");
    el.style.setProperty("--confetti-rotate", (Math.random() * 360) + "deg");
    el.style.setProperty("--confetti-size", (14 + Math.random() * 14) + "px");
    el.style.setProperty("--confetti-duration", (0.9 + Math.random() * 0.4) + "s");
    el.addEventListener("animationend", () => el.remove());
    layer.appendChild(el);
  }
}

/**
 * Starts spawning floating heart particles in #particles-layer at ~800ms
 * intervals. Each particle rises with a randomized size, position, speed,
 * and drift, then removes itself on animationend. Stores the interval id
 * in a module-level variable for cleanup via stopParticles().
 * @returns {void}
 */
function startParticles() {
  const layer = document.getElementById("particles-layer");
  if (!layer) return;

  function spawnParticle() {
    const el = document.createElement("span");
    el.className = "particle-heart";
    el.textContent = "♡";
    el.style.setProperty("--particle-size", (12 + Math.random() * 18) + "px");
    el.style.setProperty("--particle-left", (Math.random() * 100) + "%");
    el.style.setProperty("--particle-duration", (7 + Math.random() * 5) + "s");
    el.style.setProperty("--particle-drift", ((Math.random() - 0.5) * 80) + "px");
    el.addEventListener("animationend", () => el.remove());
    layer.appendChild(el);
  }

  spawnParticle(); // spawn one immediately
  particleIntervalId = setInterval(spawnParticle, 800);
}

/**
 * Stops the floating particles interval, preventing further spawns.
 * Already-spawned particles finish their own animation and self-remove.
 * @returns {void}
 */
function stopParticles() {
  if (particleIntervalId !== null) {
    clearInterval(particleIntervalId);
    particleIntervalId = null;
  }
}

/**
 * Checks URL parameters for ?mode=fools. If present, removes the `hidden`
 * attribute from #fools-buttons and attaches click handlers for the two
 * fools buttons ("maybe" and "cat") that show messages in #dodge-message
 * via textContent. If the parameter is absent, this function is a no-op:
 * no attribute is touched, no listener is attached (AC-79).
 * @returns {void}
 */
function initFoolsMode() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("mode") !== "fools") return;

  const foolsButtons = document.getElementById("fools-buttons");
  if (!foolsButtons) return;
  foolsButtons.removeAttribute("hidden");

  const dodgeMessageEl = document.getElementById("dodge-message");

  const maybBtn = foolsButtons.querySelector("[data-fools-id='maybe']");
  if (maybBtn) {
    maybBtn.addEventListener("click", () => {
      if (!dodgeMessageEl) return;
      const dict = TRANSLATIONS[getCurrentLang()];
      dodgeMessageEl.textContent = dict.foolsMaybeMessage;
    });
  }

  const catBtn = foolsButtons.querySelector("[data-fools-id='cat']");
  if (catBtn) {
    catBtn.addEventListener("click", () => {
      if (!dodgeMessageEl) return;
      const dict = TRANSLATIONS[getCurrentLang()];
      dodgeMessageEl.textContent = dict.foolsCatMessage;
    });
  }
}
