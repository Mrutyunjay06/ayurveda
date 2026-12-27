# Corpus Batch 1 Report — 25 Dec 2026

Branch: `data/corpus-batch-1` (local only — **not pushed, no PR, nothing on main**).

## What was added
- **`data/samhita/charaka/sutrasthana/chapter-03.json`** — Charaka Sutrasthana Ch. 3, Aragvadhiyadhyaya, **complete verse set CS.SU.3.1–3.30** (30/30, `is_sample_subset: false`, `total_expected_verses: 30`), Devanagari + IAST + pada_breaks (line-level), `verification_status: "draft"` throughout. No translations included.
- `data/manifest.json` regenerated with the repo's own `npm run manifest:update` (now 8 chapters, 51 shlokas; Charaka Sutrasthana available_chapters 2 → 3). Note: the script also reformats some compact JSON blocks in the manifest — that diff noise is the script's own output.
- `docs/pyq-tagging-proposal.md` + `docs/pyq-tagging-sample-draft.json` (6-question tagged sample, draft, not a live shard).

## Source provenance
- Sanskrit mula transcribed from **Charaka Samhita Online, "Aragvadhiya Adhyaya"**: https://www.carakasamhitaonline.com/index.php?title=Aragvadhiya_Adhyaya (retrieved 25 Dec 2026), cross-checked against the IAST at https://www.caraka.net/ch/1/3. Verse count 30 agrees with the SARIT TEI e-text of the NSP 1941 edition (per nighantu.ageayurveda.com chapter page).
- The classical text is public domain. **No modern translation/commentary was copied.** Caution for the owner: Charaka Samhita Online content is CC BY-NC-SA; the repo dataset is CC-BY-SA-4.0. The mula itself is ancient/public-domain, but before public release, ideally re-verify each verse against the NSP 1941 print edition (per `docs/edition-verification-checklist.md`) or the SARIT e-text (CC BY-SA 3.0), which also flips verses from draft toward verified.
- IAST normalized to existing corpus style (e/o without macron, ṃ anusvara). Meter marked `Gadya (Prose)` for vv.1–2 and generic `Padya` for vv.3–30 (mixed upajati-type metres; not individually scanned — refine at verification).

## Validation
- Before: `PASS: Corpus valid (7 chapters, 21 shlokas: 0 verified, 21 draft) · Q-Bank valid (3 shards, 21 questions: 0 verified, 21 draft, 2 ai_assisted).`
- After: `PASS: Corpus valid (8 chapters, 51 shlokas: 0 verified, 51 draft) · Q-Bank valid (3 shards, 21 questions: 0 verified, 21 draft, 2 ai_assisted).`
- Warnings (expected): all 51 shlokas draft pending manual edition verification.

## PYQ audit headline
21 questions total, only 3 typed `pyq`, 7 carry a year, provenance fields (`pyq_kind`, `source_ref`, reviewer…) unused on all 21, 0 verified. All 22 `shloka_refs` resolve to corpus verses — no dangling links. UI claims 1,200 questions vs 21 in corpus. Full audit + additive tagging scheme in `docs/pyq-tagging-proposal.md`.

## Known gaps
- Ch.1–2 of Charaka Sutrasthana are still sample subsets (6/140 and 3/36 verses); same for Sushruta/Ashtanga chapters.
- No translations, word-by-word, or exam_tags/high_yield_hooks on the new chapter yet.
- pada_breaks are line-level, not pada-level.
- Nothing is `verified` anywhere in the corpus — print-edition checking is the bottleneck, by design.

## Recommended next chapters (in order)
1. Charaka Sutrasthana 4 (Shadvirechanashatashritiya — 600 virechana yogas, very high exam yield) and 5 (Matrashitiya), continuing the Bheshaja Chatushka.
2. Complete Charaka Sutrasthana 2 (36 vv.) and 1 (140 vv.) so the opening tetrad is whole.
3. Ashtanga Hridaya Sutrasthana 3–4 (Ritucharya, Roganutpadaniya) — dinacharya/ritucharya PYQ density.
Same pipeline each time: source mula from an open e-text, cross-check IAST, draft status, manifest update, validate.

## Owner review / approval needed before push
1. Spot-check chapter-03.json verses against your print/PDF edition (esp. vv. 3–7 drug lists, v.23 `natotpalaṃ`, v.30 closing verse).
2. Decide the licensing path above (re-verify vs SARIT/NSP before public release).
3. Approve branch `data/corpus-batch-1` for push + PR (nothing pushed yet), or request changes.
4. Decide on PYQ proposal fields before any schema change (schema change = app-code-adjacent; not done here).
