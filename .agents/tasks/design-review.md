# Design Review — Valentine Ask: Implémentation complète du TODO.md

Reviewed: `.agents/tasks/design.md` against `.agents/tasks/requirements.md`, `TODO.md`, and current `index.html`/`style.css`/`script.js`.

## Findings

### 1. [HIGH] EN/ES translation dictionaries are placeholders, not content
`design.md` §5.1 writes out the full FR dictionary object but for the other two languages uses:
```js
en: { /* same keys, English values */ },
es: { /* same keys, Spanish values */ }
```
This is exactly the kind of "TBD" the brief calls out. AC-67/AC-27 require every string (including all 5+ dodge messages, both April Fools messages, all aria-labels, bg theme names, countdown units, etc.) to exist in all three languages. "Same keys, English values" is not a design decision, it's a placeholder — a translator/implementer has no concrete text to use, and nothing stops them from inventing values that may be inconsistent with tone/length assumptions made elsewhere (e.g. countdown unit abbreviations, which must still fit the `clamp(11px, 1.8vw, 14px)` box in §4.6).
**Fix:** Spell out the full `en` and `es` objects with the same keys as `fr`, including all `dodgeMessages` entries, `bgThemeNames`, `countdownUnit` (e.g. EN `{d:"d",h:"h",m:"m",s:"s"}`, ES `{d:"d",h:"h",m:"m",s:"s"}`), and the two `fools*Message`/`fools*Aria` strings.

### 2. [HIGH] Bootstrap/init call order is never specified
§6.1 lists `initTheme()`, `initBgTheme()`, `initLang()`, `initRecipientName()`, `initMute()`, `initFoolsMode()`, `initCountdown()` in a table with responsibilities, and §3 states in prose that theme init "s'exécute en premier" to avoid a flash, but there is no concrete bootstrap block (no `DOMContentLoaded` listener, no explicit ordered list of calls) showing in what order these seven functions actually run. This matters concretely:
- `initLang()` calls `applyTranslations(lang)`, which per §5.2 updates `.fools-btn` aria-labels/text (they're listed in the FR dictionary with `foolsMaybeAria`/`foolsCatAria`). But `initFoolsMode()` is what un-hides `#fools-buttons`. If `initLang()` runs before `initFoolsMode()`, does `applyTranslations` touch elements that are still `hidden`/not yet listener-bound? If `initFoolsMode()` runs first and the user is on `en`/`es` via stored preference, are the fools buttons rendered in French until `initLang()` catches up (same frame, so arguably fine, but the design doesn't say so)?
- `initRecipientName()` reads `getCurrentLang()`/`TRANSLATIONS[lang]` (§12 code) — this requires `translations.js` to be loaded and `initLang()`'s persisted language to already be resolvable, but doesn't require `applyTranslations()` to have run first. The design doesn't state whether `initRecipientName()` runs before or after `initLang()`, yet both write into `#letter-title`'s `textContent` — whichever runs last wins, and if `initRecipientName()` runs first using a stale/default lang assumption and `initLang()` doesn't re-resolve the name afterward, the title could end up in the wrong language or reset to the generic title.
**Fix:** Add an explicit bootstrap sequence, e.g.:
```js
initTheme();
initBgTheme();
initLang();          // calls applyTranslations(lang), which re-resolves recipient name too
initMute();
initFoolsMode();      // after initLang, so applyTranslations already ran; fools buttons get correct lang when unhidden
initCountdown();
```
and state explicitly that `applyTranslations()` (not a separate `initRecipientName()` call after `initLang()`) is the single source that (re)renders the title, or that `initRecipientName()` is called internally by `applyTranslations()` — §5.2 claims `applyTranslations` "relit... le prénom résolu" but §6.1 separately lists `initRecipientName()` as its own init function, which is a direct contradiction about who owns writing `#letter-title`.

### 3. [HIGH] Contradiction: who writes `#letter-title` — `applyTranslations()` or `initRecipientName()`?
§5.2 states: *"applyTranslations(lang) ... en relisant l'état courant (prénom résolu, ...) pour reconstruire le texte correctement"* — implying `applyTranslations` itself resolves and writes the name-aware title. §6.1 and §12 define `initRecipientName()` as a separate function that itself reads `TRANSLATIONS[lang]` and writes `title.textContent`. Both are described as responsible for the same DOM write, with no stated relationship (does one call the other? are both called independently on every language switch and risk a double-write/race?). `handleLangSwitch()` in §6.1 only calls `applyTranslations(lang)`, not `initRecipientName()` — so if the "name resolution" logic actually lives only in `initRecipientName()` (per §12's concrete code sample), then switching language would NOT re-run name resolution, contradicting the §5.2 claim and AC-72 (state must survive language switch, including the personalized title).
**Fix:** Pick one owner. Concretely: have `applyTranslations(lang)` call `initRecipientName()` internally as its last step (or inline the same 4 lines), and remove the claim that `applyTranslations` independently "reconstructs" the title. State this explicitly in both §5.2 and §6.1's table entry for `initRecipientName()`.

### 4. [HIGH] `.yes-btn` cumulative scale math is unspecified for the dodge-growth path
AC-31/32 require the hover-dodge growth (+0.15) and the click growth (+2) to be cumulative and consistent. The existing code (`script.js`) only sets `position: fixed` / computes `transform: translate(-50%, -50%) scale(yesScale)` inside the **click** handler; before any click, `yesBtn` is `position: relative` with no translate component. The design's `handleNoDodge()` description (§6.1 table row) says it "applique la croissance incrémentale légère du bouton Oui (+0.15 d'échelle)" but never shows the actual transform string used while `position` is still `relative` (pre-first-click) versus after it has flipped to `fixed` (post-first-click). Since the `fixed` transform hardcodes `translate(-50%, -50%)` and the `relative` state has no such centering, applying a plain `scale(yesScale)` in one state and `translate(-50%,-50%) scale(yesScale)` in the other requires the dodge-growth code to branch on `yesBtn.style.position`, exactly mirroring the click handler's existing `if (yesBtn.style.position !== "fixed")` branch — but this is never shown or mentioned for `handleNoDodge()`. Without this, an implementer could easily write code where hover-growth before the first click produces no visible centering offset while click-growth does, creating a visual jump, or where the two code paths fight over `transform` and overwrite each other instead of summing.
**Fix:** Show the actual `handleNoDodge()` scale-update code, e.g.:
```js
yesScale += 0.15;
if (yesBtn.style.position === "fixed") {
    yesBtn.style.transform = `translate(-50%, -50%) scale(${yesScale})`;
} else {
    yesBtn.style.transform = `scale(${yesScale})`;
}
```
and confirm `yesScale` is the single shared module-level variable mutated by both `handleNoDodge()` and `handleNoClick()`.

### 5. [MEDIUM] Favicon `type="image/svg+xml"` vs. cross-browser fallback not addressed, contradicts "no build" claim risk
AC-5 explicitly allows either a data URI SVG inline or a separate `assets/favicon.svg` file — design picks the file approach (§13), which is a valid, unambiguous choice. However NFR-5 requires Chromium/Gecko/WebKit support; older Safari versions have inconsistent SVG favicon support, and the design doesn't mention a `.ico`/PNG fallback or state that SVG-only is an accepted risk. This isn't blocking the "no build/no library" constraint, but it's an unaddressed cross-browser gap directly relevant to AC-8's Safari test requirement.
**Fix:** Either add one sentence explicitly accepting "SVG-only favicon, no `.ico` fallback, acceptable because favicon rendering is cosmetic and Safari still loads the page correctly without it" (closes the ambiguity), or specify a fallback `<link rel="icon" href="data:image/x-icon;base64,...">`. A one-line explicit acceptance is sufficient to remove the ambiguity.

### 6. [MEDIUM] `getNextValentineDate()` logic is convoluted and likely has an off-by-one for Feb 14 itself after midnight
```js
function getNextValentineDate() {
    const now = new Date();
    const year = now.getMonth() === 1 && now.getDate() <= 14 ? now.getFullYear() : (now.getMonth() < 1 ? now.getFullYear() : now.getFullYear() + 1);
    const candidate = new Date(year, 1, 14, 0, 0, 0);
    return candidate >= now ? candidate : new Date(year + 1, 1, 14, 0, 0, 0);
}
```
Walk through Feb 14, 14:00 (afternoon, same day): `now.getMonth() === 1 && now.getDate() <= 14` → true → `year = currentYear`. `candidate = Feb 14 00:00 currentYear`, which is now in the **past** relative to `now` (14:00). The function falls through to `return ... : new Date(year + 1, 1, 14, ...)`, i.e. jumps to **next year's** Feb 14 — correct in effect, but only because of the second ternary's fallback, not because the first expression intended it. The logic is right by accident of the double-check, but it's unnecessarily convoluted (two separate month/date checks computing almost the same thing) and not obviously correct on inspection — exactly the kind of thing that should be simplified before implementation, since AC-73 requires correct day-level accuracy and this is the only sanity check the design offers.
**Fix:** Simplify to a single unambiguous computation:
```js
function getNextValentineDate() {
    const now = new Date();
    let candidate = new Date(now.getFullYear(), 1, 14, 0, 0, 0);
    if (candidate <= now) {
        candidate = new Date(now.getFullYear() + 1, 1, 14, 0, 0, 0);
    }
    return candidate;
}
```
This is simpler, correct for the Feb 14 same-day-after-midnight edge case, and verifiable at a glance.

### 7. [MEDIUM] April Fools translation ordering/visibility interacts with HIGH finding #2 but also has its own unaddressed gap: `#fools-buttons` default `alt` text is in French-only HTML, never updated
The static HTML in §3 hardcodes `alt="Maybe"` / `alt="Ask the cat"` (English, inconsistently mixed with French `aria-label`s on the same elements) and these `alt` attributes are never listed as translation targets in §5 (only `foolsMaybeAria`/`foolsCatAria` for `aria-label`, and `foolsMaybeMessage`/`foolsCatMessage` for the dodge-message text). Since `alt` text on an `<img role="button">` is also exposed to assistive tech in some browsers (redundantly with `aria-label`, but inconsistently suppressed), having it hardcoded in English while the rest of the page is French-default is a loose end — minor but a real inconsistency the design introduces and doesn't resolve.
**Fix:** Either set `alt=""` on the fools `<img>` elements (since `aria-label` already provides the accessible name and `role="button"` + non-empty `aria-label` makes `alt` redundant — same pattern already implicitly needed for `.yes-btn`/`.no-btn`, see finding 8), or add `foolsMaybeAlt`/`foolsCatAlt` keys to the dictionary and wire them through `applyTranslations()`.

### 8. [MEDIUM] `.yes-btn`/`.no-btn`/fools images keep non-empty `alt` plus `aria-label`, creating redundant/conflicting accessible names, and `alt` is never updated by `applyTranslations()`
Across §3, `.yes-btn` keeps `alt="Yes"` and gets `aria-label="Répondre Oui"` (and later `yesAria` from the dictionary). `.no-btn` keeps `alt="No"`. When `role="button"` and `aria-label` are both present, most screen readers prioritize `aria-label` over `alt`, but this is not 100% consistent across AT/browser combinations, and the design never states whether `alt` is intentionally kept as English dead weight or should be localized too. Since AC-69 requires `applyTranslations` to update "aria-label selon le dictionnaire" but says nothing about `alt`, there's a latent inconsistency: an English `alt="Yes"` sitting underneath a French `aria-label="Répondre Oui"` on the default `fr` load.
**Fix:** State explicitly: "`alt` attributes on `.yes-btn`/`.no-btn`/`.fools-btn` are set to `alt=""` (decorative, accessible name fully provided by `aria-label`) to avoid redundant/conflicting announcements, consistent across all languages since `applyTranslations()` never needs to touch them."

### 9. [MEDIUM] `#top-controls` button `aria-label`s are hardcoded in French in the static HTML, but `data-theme`/`lang` default state assumes JS reconciliation that's never fully traced
Related to findings 2/3: the static HTML (§3) ships `aria-label="Couper le son"`, `aria-label="Activer le mode sombre"`, `aria-label="Changer le fond : Pastel"` baked into the initial markup. If a returning user has `valentineAsk.lang = "en"` stored, between first paint and `initLang()`/`applyTranslations()` running, screen readers that announce on focus during that window would read French labels even though the user chose English previously. This is likely a sub-100ms window in practice (same synchronous script execution per §3's own reasoning about the dark-mode flash), but the design explicitly worries about exactly this class of flash for `data-theme` (dark mode) and does not extend the same reasoning/guarantee to language-dependent `aria-label`s and `textContent` (envelope paragraph, `#name-capture-label`, countdown label, etc). Given the design already proves it's aware of the risk category, this is a gap in applying its own standard consistently.
**Fix:** Add one sentence to §3 or §5.2 extending the existing "runs synchronously before interaction" guarantee explicitly to `applyTranslations()`/`initLang()`, not just `initTheme()`: e.g. "`initLang()` is called immediately after `initTheme()`, before any paint the user can interact with, for the same reason."

### 10. [NIT] `#envelope-container p` selector in §4.8 will also match `#envelope-text` by id-less tag selector — fine today, but fragile
§4.8's CSS targets `#envelope-container p`, and §3's HTML gives that paragraph `id="envelope-text"`. Functionally equivalent today (only one `<p>` child), but since the id already exists, using the id selector (`#envelope-text`) would be more robust against future structural changes and matches the project's existing convention of ID-based styling seen elsewhere (`#countdown`, `#dodge-message`).
**Fix:** Use `#envelope-text { ... }` instead of `#envelope-container p { ... }` for consistency with the rest of the stylesheet's ID-based conventions. Not blocking.

### 11. [NIT] `#confetti-layer` z-index (5) vs `.letter-window.open`/`.final` elements not cross-checked against existing `.yes-btn`/`.no-btn` z-index (2) and `.no-btn` (1)
§4.4 states confetti z-index 5 sits "sous les contrôles persistants... mais au-dessus du contenu de la lettre" — true relative to existing `.yes-btn`(2)/`.no-btn`(1), but since confetti only fires in `handleYesActivate()` after buttons are hidden (`buttons.style.display = "none"`, confirmed in current `script.js`), the ordering relative to the (now-hidden) buttons is moot. Worth a one-line note confirming this is intentional/non-issue rather than leaving the reader to work it out, but doesn't block implementation.
**Fix:** Add a one-line note: "buttons are already `display:none` by the time confetti fires, so z-index ordering versus `.yes-btn`/`.no-btn` is moot in practice."

## Verified Assumptions

- **CURRENT STATE accuracy**: Verified by reading `index.html`, `style.css`, `script.js` directly. The requirements' "Current State" section accurately describes: envelope click → `.open` via 50ms `setTimeout`; `.no-btn` `mouseover` → random translate within a fixed 200px radius (`min`/`max` both 200 in current code, confirmed); `.no-btn` click → `.yes-btn` grows by `+= 2` scale and switches to `position: fixed`; `.yes-btn` click → title becomes "Yippeeee!", cat image swaps to `cat_dance.gif`, `.letter-window` gets `.final`, buttons hidden, `#final-text` shown. All confirmed against actual file contents.
- **`index.html` currently has `lang="en"` and only one `<title>`** (no actual duplicate found in the current file) — confirmed by reading the file. The design's handling of AC-1/AC-3 (set `lang="fr"`, keep single `<title>`) is consistent with what's actually there (TODO item 2's "duplicate title" premise appears to already not exist, but removing a non-existent duplicate is a no-op, not a design flaw).
- **No build step / no external library**: confirmed no `package.json`, no bundler config exists in the project; design's `<script>` tag approach (4 plain scripts, no `type="module"`) is consistent with NFR-1/NFR-2 and introduces no new network requests beyond the already-present Google Fonts `<link>`.
- **localStorage keys**: all 5 keys (`valentineAsk.muted`, `.darkMode`, `.bgTheme`, `.lang`, `.recipientName`) are distinct, consistently prefixed, and match the single writer function stated per key — no collisions found.
- **`playTone` node cleanup**: `osc.onended` disconnects both nodes, consistent with avoiding node accumulation across repeated plays.
- **Confetti DOM cleanup**: `animationend` per-element removal is correctly specified and avoids the "no leak" requirement (AC-24) without relying on an approximate global `setTimeout`.
- **April Fools gating code** (`new URLSearchParams(window.location.search).get("mode") === "fools"`) is a correct, unambiguous, inert-by-default check — confirmed logically sound against AC-77/79: without the exact query param, `hidden` stays, no listeners attach, nothing else executes.

## Unverified / Wrong Assumptions

- **§5.2 claim that `applyTranslations()` "relit l'état courant (prénom résolu...)"** is contradicted by §6.1/§12's concrete code, where name resolution lives in a separate `initRecipientName()` function not shown to be called by `applyTranslations()` or by `handleLangSwitch()`. This is Finding 3 (HIGH) — the design's own sections disagree with each other on which function owns `#letter-title`.
- **"same keys, English/Spanish values" is asserted as if it were a completed translation**, but it is not — no actual EN/ES content is verifiable because none exists in the document. This is Finding 1 (HIGH).
- **Design claims "aucune trace du mode [Poisson d'Avril] visible... si le mode n'est pas actif"** (AC-79) is logically sound in isolation, but relies on an unstated init order (Finding 2) to also guarantee the fools buttons are correctly localized the one time they are shown — not wrong, but under-specified enough that an implementer could satisfy AC-79 while still breaking AC-69 (full translation coverage) for that element.

## Verdict rationale

11 findings: 4 HIGH, 5 MEDIUM, 2 NIT. HIGH + MEDIUM = 9 > 0 → **CHANGES_REQUESTED**.
