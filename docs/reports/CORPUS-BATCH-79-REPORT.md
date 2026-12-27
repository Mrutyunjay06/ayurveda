# Corpus Batch 79 — Live Deploy Check & v2.6.1 QA Bug-Fix Pass

Date: 2026-12-25. Branch: `fix/v2.6-qa-and-deploy` (from `origin/main` `74ba928`).
No corpus or Q-Bank data modified; all 17,817 shlokas and 21 starter Q-Bank items remain `draft`.

## 1. Live GitHub Pages Verification

Verified `https://mrutyunjay06.github.io/ayurveda/data/manifest.json` and `https://mrutyunjay06.github.io/ayurveda/sw.js`:
- Live `APP_VERSION`: `2.6.0`
- Live manifest matches `origin/main`: **259 chapters**
  - `CS`: SU:30, NI:8, VI:8, SA:8, IN:12, CI:30, KA:12, SI:12 (120/120)
  - `AH`: SU:30, SA:6, NI:16, CI:22, KS:6, UT:40 (120/120)
  - `SS`: SU:18 (NI:0, SA:0, CI:0, KA:0, UT:0)
  - `AS`: SU:1 (SA:0, NI:0, CI:0, KA:0, UT:0)

## 2. QA Fixes (`APP_VERSION` `2.6.0` → `2.6.1`)

1. **Diacritic-insensitive search** (`assets/js/search.js`)
   - Added `foldDiacritics()` (strips Latin combining marks U+0300–U+036F while leaving Devanagari matras/virama untouched).
   - Indexed folded ID, transliteration, English chapter title, and notes fields so plain ASCII queries (e.g., `dirgha`, `susruta`, `ayurveda`) match `dīrgha`, `suśruta`, `āyurveda`.
   - Upgraded `highlightMatch()` to map folded ranges back to original characters and HTML-escape each slice (XSS-safe).
2. **Cold-load search & chapter click guards** (`assets/js/app.js`)
   - Serialized sthana search indexing behind a single shared `indexPromise` (concurrent `input` events await it instead of searching an empty index).
   - Displayed `Loading X chapter(s) for search…` / `Indexing done/count chapter(s)…` with `aria-busy` and guarded stale async updates via `activeRenderToken` and `searchSeq`.
   - Disabled chapter/search-result buttons during click navigation and rendered an immediate loading state inside `renderReader()` for uncached chapters.
3. **Practice summary, read counter & scroll reset** (`assets/js/practice-ui.js`, `assets/js/db.js`, `assets/js/app.js`)
   - Replaced the contradictory `Net Mark Impact` label with **`Marked Guess Impact`** (shows `—` when 0 items are marked for review) and added the explicit score formula (`correct×+4 + wrong×−1 + skipped×0`) in the breakdown card.
   - Added `window.scrollTo({ top: 0, behavior: 'instant' })` on `q-prev`, `q-next`, and palette jumps.
   - Synced in-memory `state.progress` inside scroll-mode `IntersectionObserver`; added optional `forceCompleted` in `markChapterProgress()` so toggling **Mark Chapter Read** off works deterministically; displayed `readCount/verse_count` on chapter rows and `active` counts on Sthana cards.
4. **Service Worker caching & update UX** (`sw.js`, `assets/js/sw-register.js`, `assets/js/app.js`)
   - Bumped `APP_VERSION` to `'2.6.1'`.
   - Bypassed browser HTTP cache on SW install (`cache: 'reload'`) and manifest fetches (`cache: 'no-store'`) so new HTML never pairs with stale JS/CSS or stale `?sha=` hashes.
   - Kept the 259-chapter corpus **lazy/on-demand** (no bulk precache on install) and added `pruneSupersededVersionedEntries()` to delete only superseded `?sha=` entries for the same pathname.
   - Scoped static asset lookups to `SHELL_CACHE`.
   - Guarded `controllerchange` reload with `hadController` (prevents surprise reload on first install), checked `reg.update()` on `visibilitychange`/`online`, and refreshed `manifest.json` on reconnect without clobbering active practice quiz sessions.

## 3. Flags & Open Notes

- **Local unpushed branch note:** Earlier Phase 1–5 hardening commit `e1df6c8` is preserved locally on `backup/phase-1-5-v2.5` (not merged into `origin/main` v2.6.0 yet) so zero prior work is lost.
- **Q-Bank UI claim check:** Verified no `1,200` claim exists in current `origin/main` `assets/`/`index.html`/`README.md` (currently displays actual `21 starter items` / `${availPoolCount} starter Qs`).
- **Schema approvals still held:** PYQ `grantha/sthana/adhyaya` nullability + `pyq_occurrences` changes remain untouched pending explicit owner approval.

## 4. Verification

- Per-file `node --check`: run on landing (see PR description).
- `node scripts/validate-corpus.mjs`: 259 chapters, 17,817 shlokas (0 verified, 17,817 draft) · Q-Bank 3 shards, 21 questions (0 verified, 21 draft, 2 ai_assisted).
- `node tests/run-tests.mjs`: 29/29 passed (including new `v2.6.1 QA` regression test).
