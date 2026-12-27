# Corpus Batch 83 — Sushruta Chikitsasthana (40/40) & Kalpasthana (8/8)

Date: 2026-12-25. Branch: `feat/sushruta-chikitsa-kalpa` (from `main` `ebffce4`).
Brihat Trayi only. `APP_VERSION` bumped `2.8.0` → **`2.9.0`**.

## Sources & Licensing
- **Sole mula source:** SARIT TEI `susrutasamhita.xml` (Yamashita & Muroya, Acharya NSP 1931/1938, **CC BY-SA 3.0**).
- **NO Sushruta Project eTexts mula copied.** Zero translations invented. All `verification_status: "draft"`.

## Counts Delivered (48 chapters, 2,587 records)
- **Chikitsasthana (`SS.CI.1..40`)**: **40/40 chapters, 2,032 records** (0 stray Latin/digits).
  - Honest SARIT gap preserved: `CI.1` omits `Su.4.1.46` (jumps `45 → 47`; never fabricated, flagged in `summary_note`).
  - Minor SARIT trailer sic spellings retained in audit (`sadyocraṇa`, `cikitsitasthāne`, `ślīpaḥ`, `saptaviṃśo` for 37).
- **Kalpasthana (`SS.KA.1..8`)**: **8/8 chapters, 555 records** (0 gaps).
  - Only `(1)`–`(5)` inline enumeration digits appear in `SS.KA.4.34` (serpent taxonomy prose); 0 other stray Latin/digits.
  - Inline `[†…]` / TEI `<note>` variant notes extracted to per-verse `notes`; dagger (`†`) loci flagged without emending text.

## Validation
- Per-file `node --check`: **OK**
- `npm run manifest:update` → **361 chapter files, 22,938 shlokas indexed** (20,351 + 2,587); Q-Bank 3 shards, 21 questions.
- `node scripts/validate-corpus.mjs` → **PASS** (0 verified, 22,938 draft).
- `node tests/run-tests.mjs` → **30/30 passed**.
- Sushruta progress: **120/186 chapters** (SU 46/46, NI 16/16, SA 10/10, CI 40/40, KA 8/8). Next: **Uttaratantra (66/66)**.
