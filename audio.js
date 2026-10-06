/**
 * audio.js — Web Audio API helpers (chime, triumph, mute management).
 * Chargé via <script> classique après translations.js.
 * Expose les globaux: playChime, playTriumph, setMuted.
 */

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
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Plays a short romantic chime (two ascending sine notes C5 + E5).
 * No-op if muted or Web Audio is unsupported.
 * @returns {void}
 */
function playChime() {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 523.25, ctx.currentTime, 0.18);        // C5
  playTone(ctx, 659.25, ctx.currentTime + 0.15, 0.22); // E5
}

/**
 * Plays a short triumphant arpeggio (three ascending notes C5 + E5 + G5).
 * No-op if muted or Web Audio is unsupported.
 * @returns {void}
 */
function playTriumph() {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 523.25, ctx.currentTime, 0.15);        // C5
  playTone(ctx, 659.25, ctx.currentTime + 0.12, 0.15); // E5
  playTone(ctx, 783.99, ctx.currentTime + 0.24, 0.3);  // G5
}

/**
 * Schedules a single sine-wave tone with a short attack/decay envelope to
 * avoid clicks, then disconnects the nodes once finished (no node leak).
 * @param {AudioContext} ctx - the shared AudioContext
 * @param {number} freq - frequency in Hz
 * @param {number} startTime - ctx.currentTime-relative start in seconds
 * @param {number} duration - note duration in seconds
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
  osc.onended = () => {
    osc.disconnect();
    gain.disconnect();
  };
}

/**
 * Sets the module-level mute flag used by playChime() and playTriumph().
 * @param {boolean} muted - true to silence all audio output
 * @returns {void}
 */
function setMuted(muted) {
  isMuted = muted;
}
