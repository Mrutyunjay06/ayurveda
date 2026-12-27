# Corpus Batch 81 — Minimal UI, Locked Brand Identity & CS.SU.2.15 Migration Guard

Date: 2026-12-25. Branch: `fix/v2.7-minimal-ui-and-guard` (from `main` `b1eefc5` after merging PR #18 & PR #19).
`APP_VERSION` bumped `2.7.0` → **`2.7.1`** (lazy 287-chapter caching preserved).
No corpus or Q-Bank files modified; all 19,382 shlokas and 21 Q-Bank items remain `draft`.

## 1. Prior Merges Completed
- **PR #18** (`de8348a`): v2.6.1 QA bug fixes (diacritic-insensitive search, cold-load guards, summary/scroll/read-counter, SW hardening).
- **PR #19** (`b1eefc5`): Sushruta Sutrasthana 19–46 complete (46/46, 287 chapters / 19,382 draft shlokas), single `sw.js` `APP_VERSION` conflict resolved by keeping `'2.7.0'`.

## 2. Changes in v2.7.1
1. **Locked Brand & Launch Identity** (`index.html`, `assets/js/app.js`, `assets/css/app.css`)
   - Topbar simplified to pure **`Ayurveda`** wordmark (removed `Samhita & Exam` pill); `<title>Ayurveda</title>`.
   - Opening Library header now renders **`Ayurveda`** + **`आयुर्वेदोऽमृतानाम्`** in muted **Lora** serif directly beneath it — no eyebrow blurb, no subtitle paragraph, no "PWA"/"corpus reader" text, and no corpus counts in the opening header.
2. **Minimal, Quiet UI** (`assets/js/app.js`, `assets/js/practice-ui.js`, `assets/css/app.css`)
   - Library: moved `About & planned texts` (Phase 2 optional note & tier list) into a collapsible `<details>`; changed `Schema ready` / `Drop JSON to enable` to `Coming soon` / `Not yet added`.
   - Reader: moved per-verse `source_edition` + philological `notes` into a compact collapsible `<details class="verse-info-details"><summary>Source</summary>…</details>`; collapsed `chapter.summary_note` + `chapter.source_edition` into `Chapter info & source`; simplified labels (`Draft` / `Verified`, `Translation`, `Chapter Quiz`).
   - Practice: quiet `Practice` heading (removed `AyurQuest Engine · Offline-First · Zero Trackers` and `strictly stored in local IndexedDB`); tucked exam rule source, Exam Date, and AI-assisted filter inside `Exam rules & filters` `<details>`; simplified primary cards (`Chapter Quiz`, `Topic Drill`, `Past Papers`, `Daily Sprint`, `Timed Mock`, `Review & Mistakes`) and `Offline question pack`.
   - Kept internal engineering metadata (`APP_VERSION`, `review_log`, backups, storage persistence) inside **Data & Backup**.
3. **Guarded `CS.SU.2.15 → CS.SU.2.16` Migration** (`assets/js/db.js`)
   - Added `compareSemver()`, `isLegacyPre240Backup()`, `VERSE_ID_MIGRATIONS`, `migrateVerseId()`, `migrateStoreRecord()`, and guarded `migrateVerseIdsInDb(targetDb, { sourceAppVersion })`.
   - `exportBackup()` now stamps `app_version: '2.7.1'`.
   - `importBackup()` applies `CS.SU.2.15 → CS.SU.2.16` **only** when `app_version` is absent or `< 2.4.0`; `v2.4.0+`/`v2.5.0+`/`v2.7.1` backups and live DB calls preserve real `CS.SU.2.15` (*pañcakarmāṇi*) records untouched.

## 3. Verification
- Per-file `node --check`: **OK**
- `node scripts/validate-corpus.mjs`: **PASS** (287 chapters, 19,382 shlokas: 0 verified, 19,382 draft · Q-Bank 3 shards, 21 questions: 0 verified, 21 draft, 2 ai_assisted)
- `node tests/run-tests.mjs`: **30/30 passed** (including `v2.7.1` locked header, minimal UI drawers, and `CS.SU.2.15` guard test)
- Real-browser Chromium smoke check: verified locked header, quiet Reader `Source` drawer, quiet Practice hub, diacritic search (`dirgha` → `dīrgha`), and `CS.SU.2.15` guard (0 page/console errors).
