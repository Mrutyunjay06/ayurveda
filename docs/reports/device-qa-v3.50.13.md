# Real-Device QA & Backup Verification Sheet (`v3.50.13`)

Copy-paste checklist for manual QA on **physical Android (Chrome / installed PWA)** and **iOS (Safari + Home Screen PWA)** against `https://mrutyunjay06.github.io/ayurveda/` (`APP_VERSION` = `3.50.13`).

> **QA Status Update (2026-12-30):** **Track A real-device QA (`v3.50.13`) reported as PASSED** by the repository owner (no runtime app code changes made). Per-device hardware/OS metadata and platform-specific sign-off checkboxes below remain unmarked until individual device logs are recorded.

---

## Test Metadata (fill in per device)

- **Device / OS / Browser:** `______________________`
- **Install mode:** `[ ] Browser tab` · `[ ] Installed Home Screen / WebAPK`
- **Previous cached version (if upgrading):** `__________`
- **Tester / Date:** `______________________`

---

## 1. Service Worker Upgrade (`v3.50.13`)

- [ ] Open `https://mrutyunjay06.github.io/ayurveda/` while online.
- [ ] Confirm **You → Backup & Data** (technical drawer) / DevTools shows `APP_VERSION` = `3.50.13`.
- [ ] On Android (`chrome://inspect`) or desktop-tethered iOS Safari Web Inspector, verify active caches use only the strict allowlist:
  - `ayurveda-shell-v3.50.13` (older `ayurveda-shell-v*` evicted after activation)
  - `ayurveda-corpus-v1`
  - `ayurveda-commentary-v1`
  - `ayurveda-qbank-v1`
  - `ayurveda-fonts-v1`
- [ ] Confirm **zero** external Google Fonts network requests (bundled `Lora`, `JetBrains Mono`, and base64 `Hind` WOFF2 in `assets/css/fonts.css`).
- [ ] Confirm bottom navigation shows **3 tabs** (`Library`, `Practice`, `You`) and **You** shows **5 sub-tabs** (`Saved Study`, `Offline Packs`, `Defaults`, `Research`, `Backup & Data`).
- [ ] Result: `[ ] PASS` · `[ ] FAIL` · Notes: `__________________`

## 2. Airplane Mode Reopen on a Cached *Sthāna*

- [ ] While online, open **You → Offline Packs** and tap **Cache Sthana** on a small *sthāna* (e.g. `charaka::nidanasthana`).
- [ ] Wait until the button changes to **Refresh** and **Remove Cache** becomes enabled.
- [ ] Open one chapter from that *sthāna* (confirm verses load cleanly) and optionally toggle `IAST: On` then back to `Off`.
- [ ] Enable **Airplane Mode** (Wi-Fi + mobile data off), fully force-close the PWA/browser tab, and **reopen** it.
- [ ] Navigate directly to the cached *sthāna* and open a chapter.
- [ ] Verify:
  - [ ] App shell opens immediately (no blank screen / no offline error page on cached chapters).
  - [ ] Cached *sthāna* chapters render full Sanskrit *mūla* text offline.
  - [ ] Uncached chapter fails gracefully without wiping cached packs or crashing the Reader.
- [ ] Disable Airplane Mode once done.
- [ ] Result: `[ ] PASS` · `[ ] FAIL` · Notes: `__________________`

## 3. Cache Eviction & Persistent Storage Check

- [ ] Open **You → Offline Packs** and inspect the storage persistence badge (`Persistent` vs `Best-effort`).
- [ ] Tap **Request Persistent Storage** (note: Android Chrome may grant automatically; iOS Safari may remain `Best-effort`).
- [ ] Note approximate MB shown for `charaka::nidanasthana`.
- [ ] Tap **Remove Cache** on `charaka::nidanasthana`.
- [ ] Confirm only `charaka::nidanasthana` is removed (**`Remove Cache`** disables again, other cached *sthānas* remain untouched, and `Saved Study` bookmarks/notes remain intact).
- [ ] Optional stress check: confirm storage quota banner / eviction warning remains readable on small screens (`<= 390px` width).
- [ ] Result: `[ ] PASS` · `[ ] FAIL` · Notes: `__________________`

## 4. Reader Context Drawer Scroll (Mobile Sheet & Desktop Split)

- [ ] Open a chapter with commentary and linked PYQs (e.g. `AH.SU.1` or `CS.SU.1`).
- [ ] Open the collapsible **Context Drawer** on a verse and switch across all 4 tabs:
  - [ ] **Commentary** (*ṭīkā* scrolls smoothly without locking page scroll behind the sheet)
  - [ ] **Linked PYQs** (`draft` badge visible; 1-tap `Open <verse>` / quiz link works)
  - [ ] **Word Gloss** (tapping a Charaka word shows its `word_by_word` gloss; missing words show explicit `Draft / Unlisted gloss`)
  - [ ] **Recall** (tap-to-reveal cloze masking works; rating saves to `sr_queue` and survives reload)
- [ ] Confirm bottom sheet does not clip behind **iOS Home Indicator / Android gesture bar** (`env(safe-area-inset-bottom)`).
- [ ] Confirm closing the drawer (close button, backdrop tap, or `Escape` on keyboard) restores Reader scroll position cleanly.
- [ ] Result: `[ ] PASS` · `[ ] FAIL` · Notes: `__________________`

## 5. `AH.SU.4.2` `Hind` Devanagari Rendering (`0` `U+25CC`)

- [ ] Navigate to **Aṣṭāṅga Hṛdaya → Sūtrasthāna → Chapter 4**, verse **`AH.SU.4.2`**.
- [ ] Check in **both Light Mode and Dark Mode** (portrait `~360–430px` and landscape / tablet if available):
  - [ ] Font renders in **`Hind`** (clean modern shirorekha, not fallback system serif).
  - [ ] **Zero dotted circles (`◌`, `U+25CC`)** before `ः` (visarga) or any vowel sign.
  - [ ] Compound thin spaces (`\u2009`) visually separate sub-words cleanly (`अधो वातस्य रोधेन गुल्मोदावर्त रुक् क्लमाः ।` / `वात मूत्र शकृत् सङ्ग दृष्ट्यग्नि वध हृद् गदाः ॥`) without altering copied/stored JSON text.
  - [ ] Single danda (`।`) and double danda (`॥`) have **no** background highlight, **no** top border/bar, and **never** wrap alone onto an orphan line.
  - [ ] Tapping the final word segment (`गदाः`) highlights only that word (no bleed onto `॥`).
  - [ ] Zero horizontal overflow/clipping on the verse card.
- [ ] Result: `[ ] PASS` · `[ ] FAIL` · Notes: `__________________`

## 6. `v1`–`v3` JSON Backup / Restore Round-Trip (`ayurveda_db` v3)

> **iOS reminder:** Safari and the installed Home Screen icon maintain **separate** IndexedDB storage. Always run **Export JSON Backup** inside Safari *before* adding to Home Screen or upgrading.

- [ ] Seed at least 1 item across key stores (`bookmarks`, `notes`, `mnemonics`, `recents`, plus 1 Recall / Practice rating writing `sr_queue` and `review_log`).
- [ ] Open **You → Backup & Data** and record counts across all **11** `ayurveda_db` stores (`bookmarks`, `notes`, `recents`, `progress`, `translations_cache`, `settings`, `attempt_history`, `mistake_bank`, `sr_queue`, `mnemonics`, `review_log`).
- [ ] Tap **Export JSON Backup** (confirm Share Sheet / file download works and JSON contains `"backup_version": 3`).
- [ ] **Merge test (`Import (Merge)`):**
  - [ ] Import the exported `v3` file → confirm counts remain identical (idempotent UUID `review_log`, zero duplicate SM-2 entries).
  - [ ] Import an older `v1` or `v2` backup fixture (if available) → confirm LWW timestamps do **not** overwrite newer local edits and legacy imports succeed without error.
- [ ] **Wipe & Replace test:**
  - [ ] Tap **Wipe Local Study Data** → confirm an **in-app confirmation sheet** opens (zero native browser `confirm()` popup).
  - [ ] Tap **Confirm Wipe** → verify store counters drop to `0`.
  - [ ] Tap **Import (Replace)** and choose the exported `v3` JSON → reload the app and verify **all 11 store counters** and the `AH.SU.1.1` / `sr_queue` state match the pre-wipe snapshot.
- [ ] Result: `[ ] PASS` · `[ ] FAIL` · Notes: `__________________`

---

## Sign-Off

| Check | Android | iOS Safari | iOS Home Screen PWA | Blocker? |
| :--- | :---: | :---: | :---: | :---: |
| 1. `v3.50.13` SW upgrade & zero external fonts | `[ ]` | `[ ]` | `[ ]` | No / Yes |
| 2. Airplane Mode reopen on cached *sthāna* | `[ ]` | `[ ]` | `[ ]` | No / Yes |
| 3. Cache eviction & persistent storage | `[ ]` | `[ ]` | `[ ]` | No / Yes |
| 4. Reader Context Drawer scroll & safe-area | `[ ]` | `[ ]` | `[ ]` | No / Yes |
| 5. `AH.SU.4.2` `Hind` rendering (`0` `U+25CC`) | `[ ]` | `[ ]` | `[ ]` | No / Yes |
| 6. `v1`–`v3` JSON backup/restore round-trip | `[ ]` | `[ ]` | `[ ]` | No / Yes |
