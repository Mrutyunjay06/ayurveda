# Manual Verification & Pre-Publish Checklist

Run through both sections before tagging a public corpus release or recommending iOS Add-to-Home-Screen to readers.

---

## 1. Philological & Edition Verification Checklist

Every sample shloka currently ships with `"verification_status": "draft"`. Do **not** flip a verse to `"verified"` until checked by a qualified reader against a cited print edition.

- [ ] **Charaka Samhita (`CS`)**: Compare against Vaidya Jadavji Trikamji Acharya (ed.), *Nirnaya Sagar Press (1941)* with Chakrapanidatta's *Ayurveda Dipika*.
  - [ ] Confirm verse numbering (e.g., `CS.SU.2.15` vs `2.16` in reprints).
  - [ ] Verify avagrahas (`ऽ`), visargas (`ः`), anusvāras (`ं`), and half-consonant conjuncts (ligatures).
  - [ ] Verify `pada_breaks` align strictly with classical meter (Anushtubh / Gadya) without dropping sandhi letters.
- [ ] **Sushruta Samhita (`SS`)**: Compare against Jadavji Trikamji & Narayan Ram Acharya (ed.), *Nirnaya Sagar Press (1938)* with Dalhana's *Nibandhasangraha*.
  - [ ] Distinguish prose (*gadya*) vs verse (*padya*) sections accurately in `meter`.
  - [ ] Confirm `SS.SU.1.14` numbering matches your chosen edition.
- [ ] **Ashtanga Hridaya (`AH`)**: Compare against Pt. Hari Sadashiva Shastri Paradakara (ed.), *Nirnaya Sagar Press (1939)* with *Sarvangasundara* & *Ayurvedarasayana*.
  - [ ] Check `AH.SU.1.14` variant reading (`ते च` vs `ते तु`) and exact verse position.
  - [ ] Remove the Phase 2 demo entry in `AH.SU.1.1.translations.en` before publishing a strict zero-translation v1, or keep only vetted entries.
- [ ] **Ashtanga Sangraha (`AS`)**: Confirm clearly marked `Phase 2` stub stays isolated until full curated text is ready.
- [ ] Run strict validator:
  ```bash
  node scripts/update-manifest.mjs
  node scripts/validate-corpus.mjs
  # Optional release gate once all verses are verified:
  node scripts/validate-corpus.mjs --strict-verified
  ```

---

## 2. iOS Safari Add-to-Home-Screen & Offline Cache Checklist

Test on a physical iPhone (iOS Safari) served over **HTTPS** (e.g. GitHub Pages):

- [ ] **Manifest & Icon**:
  - Open the deployed HTTPS URL in Safari → Share → **Add to Home Screen**.
  - Verify the home-screen icon uses the opaque warm-paper (`#FAF8F5`) `apple-touch-icon.png` (no black background or awkward cropping).
  - Verify title reads **Ayurveda** and opens in `standalone` mode (no Safari address bar).
- [ ] **Notch / Dynamic Island & Home Indicator**:
  - Confirm top header clears the Dynamic Island / notch via `env(safe-area-inset-top)`.
  - Confirm bottom navigation clears the home indicator bar via `env(safe-area-inset-bottom)`.
  - Switch iOS between **Light** and **Dark** appearance and verify `#FAF8F5` ↔ `#121212` colors + status bar contrast.
- [ ] **Typography & Zoom Hardening**:
  - Rotate device portrait ↔ landscape and confirm Devanagari text does **not** jump or auto-inflate (`-webkit-text-size-adjust: 100%`).
  - Tap Search bar and Study Note textarea; confirm Safari does **not** auto-zoom (`font-size: 16px` minimum).
  - Adjust **Shloka Size** and **Line Height** sliders in `Aa` sheet and switch **Serif ↔ Sans** Devanagari; confirm crisp ligature rendering.
- [ ] **Offline Sthana Caching**:
  - Open Charaka → Sutrasthana → tap **Cache Sthana Offline** and wait for `Cached 2/2`.
  - Enable **Airplane Mode**, force-quit the standalone app, and relaunch from the Home Screen.
  - Confirm app shell opens immediately, the offline banner appears, and cached Charaka Sutrasthana Ch. 1–2 render cleanly.
  - Open an **uncached** chapter/route and confirm graceful offline messaging (no blank white screen).
- [ ] **Service Worker Version Busting**:
  - Bump `APP_VERSION` in `sw.js` (e.g. `1.0.0` → `1.0.1`), deploy, relaunch online, and verify the **Update** pill appears and reloads cleanly without losing IndexedDB notes/bookmarks.
- [ ] **IndexedDB Backup & Restore**:
  - Create a bookmark, study note, mnemonic, and local Phase 2 translation cache entry.
  - Go to **Data → Export JSON Backup** and confirm the `.json` file shares/downloads cleanly via Files app.
  - Wipe local data, import the saved backup (**Merge** or **Replace**), and verify every bookmark, note, mnemonic, `review_log` entry, and reading preference restores intact.

---

## 3. iOS Safari Upgrade Checklist (`1.0.0` / `1.1.0` → `1.3.0`)

- [ ] **Export before upgrading:** In both Safari and the standalone Home Screen app (their IndexedDB storage is **isolated**), export a JSON backup (`v1` or `v2` accepted).
- [ ] **Deploy & activate `APP_VERSION = '1.3.0'`:** Open online, tap the **Update** pill (or force-quit and reopen), and confirm `ayurveda-shell-v1.3.0` is active without touching sibling origin caches.
- [ ] **Legacy DB migration:** Confirm any prior `ayurveda_study_db` records copied safely into `ayurveda_db` (v3, 11 stores) before legacy deletion.
- [ ] **Verify all 11 store counters after reload:** On **Data**, confirm **Bookmarks**, **Study Notes**, **Recent Shlokas**, **Tracked Chapters**, **Local Translations**, **Settings**, **Attempts**, **Active Mistakes**, **SM-2 Due**, **Mnemonics**, and **Review Log** match pre-upgrade counts (excluding soft-deleted tombstones).
- [ ] **Offline Sthana + Airplane Mode check:** Tap **Cache Sthana Offline**, toggle **Airplane Mode**, force-quit the standalone app, reopen, and verify cached `?sha=` chapter JSONs render without errors.
- [ ] **Merge idempotency sanity check:** Re-import the exported `v3` backup using **Import (Merge)** twice and confirm **Review Log** count stays identical (zero duplicates).

