# Android Corpus Contract (Kotlin + Jetpack Compose + Room)

This document defines the exact shared data contract so a parallel **Android** app (Kotlin, Jetpack Compose, Room/SQLite) can consume the exact same repository-first corpus under `/data/` with **zero schema drift** and full backup compatibility with the PWA.

---

## 1. Shared Repository Assets

Copy (or Gradle-link) the following directory directly into the Android module's assets during build:

```text
app/src/main/assets/data/
├── manifest.json
├── schema/
│   ├── manifest.schema.json
│   ├── chapter.schema.json
│   └── backup.schema.json
└── samhita/
    ├── charaka/sutrasthana/chapter-01.json
    ├── sushruta/sutrasthana/chapter-01.json
    ├── ashtanga-hridaya/sutrasthana/chapter-01.json
    └── ashtanga-sangraha/sutrasthana/chapter-01.json
```

### Recommended Gradle `build.gradle.kts` Asset Sync Task
```kotlin
tasks.register<Copy>("syncAyurvedaCorpus") {
    from(rootProject.file("../ayurveda/data"))
    into(layout.projectDirectory.dir("src/main/assets/data"))
    exclude("schema/**") // optional: keep schemas for instrumentation tests
}

tasks.named("preBuild") {
    dependsOn("syncAyurvedaCorpus")
}
```

---

## 2. Canonical Reference ID Format

Every shloka across both PWA and Android uses a globally unique, immutable key:

```text
<GRANTHA_CODE>.<STHANA_CODE>.<ADHYAYA>.<VERSE_NUMBER>
```

Examples:
- `CS.SU.1.1` — Charaka Samhita, Sutrasthana, Adhyaya 1, Verse 1
- `SS.SU.1.14` — Sushruta Samhita, Sutrasthana, Adhyaya 1, Verse 14
- `AH.SU.1.1` — Ashtanga Hridaya, Sutrasthana, Adhyaya 1, Verse 1
- `AS.SU.1.1` — Ashtanga Sangraha, Sutrasthana, Adhyaya 1, Verse 1 (Phase 2)

> `verse_number` is stored as `TEXT` (not `INTEGER`) to support traditional prose compounds and merged ranges (e.g. `"6-7"` or `"14a"`). Use `sort_order: Int` for deterministic vertical ordering.

---

## 3. Room / SQLite Table Mapping

### 3.1 `granthas`
```kotlin
@Entity(tableName = "granthas")
data class GranthaEntity(
    @PrimaryKey val id: String,                 // "charaka" | "sushruta" | "ashtanga-hridaya" | "ashtanga-sangraha"
    val code: String,                           // "CS" | "SS" | "AH" | "AS"
    @ColumnInfo(name = "title_en") val titleEn: String,
    @ColumnInfo(name = "title_sanskrit") val titleSanskrit: String,
    val author: String,
    val phase: Int,                             // 1 = Brihat Trayi, 2 = optional
    @ColumnInfo(name = "is_brihat_trayi") val isBrihatTrayi: Boolean,
    val description: String?,
    @ColumnInfo(name = "total_chapters") val totalChapters: Int,
    @ColumnInfo(name = "primary_edition") val primaryEdition: String,
    @ColumnInfo(name = "edition_year") val editionYear: String?,
    val publisher: String?,
    @ColumnInfo(name = "verification_note") val verificationNote: String
)
```

### 3.2 `sthanas`
```kotlin
@Entity(
    tableName = "sthanas",
    primaryKeys = ["grantha_id", "id"],
    foreignKeys = [
        ForeignKey(
            entity = GranthaEntity::class,
            parentColumns = ["id"],
            childColumns = ["grantha_id"],
            onDelete = ForeignKey.CASCADE
        )
    ]
)
data class SthanaEntity(
    @ColumnInfo(name = "grantha_id") val granthaId: String,
    val id: String,                             // e.g. "sutrasthana"
    val code: String,                           // e.g. "SU"
    @ColumnInfo(name = "display_order") val order: Int,
    @ColumnInfo(name = "title_en") val titleEn: String,
    @ColumnInfo(name = "title_sanskrit") val titleSanskrit: String,
    val description: String?,
    @ColumnInfo(name = "chapter_count") val chapterCount: Int,
    @ColumnInfo(name = "available_chapters") val availableChapters: Int
)
```

### 3.3 `chapters`
```kotlin
@Entity(
    tableName = "chapters",
    primaryKeys = ["grantha_id", "sthana_id", "adhyaya"],
    indices = [Index(value = ["asset_path"], unique = true)]
)
data class ChapterEntity(
    @ColumnInfo(name = "grantha_id") val granthaId: String,
    @ColumnInfo(name = "sthana_id") val sthanaId: String,
    val adhyaya: Int,
    @ColumnInfo(name = "title_en") val titleEn: String,
    @ColumnInfo(name = "title_sanskrit") val titleSanskrit: String,
    @ColumnInfo(name = "summary_note") val summaryNote: String?,
    @ColumnInfo(name = "source_edition") val sourceEdition: String,
    @ColumnInfo(name = "verification_status") val verificationStatus: String, // "verified" | "draft" | "mixed"
    @ColumnInfo(name = "total_expected_verses") val totalExpectedVerses: Int?,
    @ColumnInfo(name = "is_sample_subset") val isSampleSubset: Boolean,
    @ColumnInfo(name = "verse_count") val verseCount: Int,
    @ColumnInfo(name = "asset_path") val assetPath: String,   // "samhita/charaka/sutrasthana/chapter-01.json"
    val sha256: String,
    @ColumnInfo(name = "updated_at") val updatedAt: String?
)
```

### 3.4 `shlokas`
```kotlin
@Entity(
    tableName = "shlokas",
    indices = [
        Index(value = ["grantha_id", "sthana_id", "adhyaya", "sort_order"]),
        Index(value = ["verification_status"])
    ]
)
data class ShlokaEntity(
    @PrimaryKey val id: String,                 // e.g. "CS.SU.1.1"
    @ColumnInfo(name = "grantha_id") val granthaId: String,
    @ColumnInfo(name = "sthana_id") val sthanaId: String,
    val adhyaya: Int,
    @ColumnInfo(name = "verse_number") val verseNumber: String,
    @ColumnInfo(name = "sort_order") val sortOrder: Int,
    val meter: String?,
    @ColumnInfo(name = "sanskrit_devanagari") val sanskritDevanagari: String,
    val transliteration: String?,
    @ColumnInfo(name = "pada_breaks_json") val padaBreaksJson: String?, // JSON array of strings
    @ColumnInfo(name = "source_edition") val sourceEdition: String,
    @ColumnInfo(name = "verification_status") val verificationStatus: String, // "verified" | "draft"
    val notes: String?
)
```

### 3.5 `shloka_translations` (Phase 2 & Bring-Your-Own-Cache)
Normalized table mapping directly to the JSON `translations: { [langCode]: { text, source, updated_at } }` object:

```kotlin
@Entity(
    tableName = "shloka_translations",
    primaryKeys = ["shloka_id", "lang_code"],
    foreignKeys = [
        ForeignKey(
            entity = ShlokaEntity::class,
            parentColumns = ["id"],
            childColumns = ["shloka_id"],
            onDelete = ForeignKey.CASCADE
        )
    ]
)
data class ShlokaTranslationEntity(
    @ColumnInfo(name = "shloka_id") val shlokaId: String,
    @ColumnInfo(name = "lang_code") val langCode: String,       // "en", "hi", "sa"
    val text: String,
    val source: String,
    @ColumnInfo(name = "updated_at") val updatedAt: String,
    @ColumnInfo(name = "verification_status") val verificationStatus: String // "verified" | "draft" | "machine_cached"
)
```

### 3.6 Local User Study Tables (Mirrors PWA IndexedDB Stores)

| PWA IndexedDB Store | Room Table | Primary Key | Key Columns |
|---|---|---|---|
| `bookmarks` | `user_bookmarks` | `id` (`shloka_id`) | `grantha_id`, `sthana_id`, `adhyaya`, `verse_number`, `excerpt`, `created_at`, `updated_at`, `deleted` |
| `notes` | `user_notes` | `id` (`shloka_id`) | `body`, `updated_at`, `deleted`, `excerpt`, `grantha_id`, `sthana_id`, `adhyaya` |
| `recents` | `user_recents` | `id` (`shloka_id`) | `viewed_at`, `grantha_id`, `sthana_id`, `adhyaya`, `excerpt` |
| `progress` | `chapter_progress` | `chapter_key` (`"<g>/<s>/<a>"`) | `read_ids_json`, `total_verses`, `completed`, `updated_at` |
| `translations_cache` | `shloka_translations` | `(shloka_id, lang_code)` | `text`, `source`, `updated_at`, `verification_status` |
| `review_log` | `review_log` | `event_id` (UUID v4) | `question_id`, `answer_key_sig`, `quality`, `confidence`, `is_correct`, `exam_track`, `exam_mode`, `marks_delta`, `scoring_rule_json`, `reviewed_at`, `updated_at`, `deleted` |
| `settings` | DataStore Preferences | `key` | `theme`, `devaFont`, `shlokaSize`, `lineHeight`, `showTransliteration`, `showPadaBreaks`, `readerMode`, `examTrack`, `examRulesOverrides`, `excludeAiAssisted`, `examDate`, `lastBackupAt` |

### 3.7 Full-Text Search (Room FTS4)
```kotlin
@Fts4(contentEntity = ShlokaEntity::class)
@Entity(tableName = "shlokas_fts")
data class ShlokaFts(
    @ColumnInfo(name = "id") val id: String,
    @ColumnInfo(name = "sanskrit_devanagari") val sanskritDevanagari: String,
    val transliteration: String?
)
```
> For reliable Devanagari substring search on Android SQLite (since default tokenizers treat combining vowel signs *matras* differently across OEM builds), prefer `WHERE sanskrit_devanagari LIKE '%' || :query || '%'` scoped to `grantha_id` + `sthana_id` for small-to-medium sthanas, and normalize strings with `Normalizer.normalize(input, Normalizer.Form.NFC)` before both ingestion and querying.

---

## 4. Incremental Ingestion & Integrity Verification

1. Read `assets/data/manifest.json` on app startup (or on background sync from GitHub Pages).
2. Compare each chapter's `sha256` against `chapters.sha256` in Room.
3. Only re-parse and upsert chapters whose SHA-256 differs (or are missing locally) inside a single `@Transaction`.
4. **Never touch user tables** (`user_bookmarks`, `user_notes`, `user_recents`, `chapter_progress`) during corpus upgrades — all links use immutable `shloka.id` strings.

---

## 5. Cross-Platform Backup Format (v3, Backward-Compatible with v1/v2)

Both the PWA and Android app read/write the exact same JSON format defined in `data/schema/backup.schema.json`:

```json
{
  "app": "ayurveda-pwa",
  "backup_version": 3,
  "exported_at": "2026-12-25T00:00:00.000Z",
  "data": {
    "bookmarks": [],
    "notes": [],
    "recents": [],
    "progress": [],
    "translations_cache": [],
    "settings": [],
    "attempt_history": [],
    "mistake_bank": [],
    "sr_queue": [],
    "mnemonics": [],
    "review_log": []
  }
}
```
Users can export from iOS Safari PWA and restore directly into the Android Jetpack Compose app (and vice versa) with zero cloud account required.

### 5.1 v3 Merge, Tombstone & Backward-Compatibility Rules
- **Accepted versions:** `backup_version` `1`, `2`, or `3`. Missing v2/v3 arrays default to `[]`.
- **Idempotent merge (`mode = "merge"`):**
  - For `bookmarks`, `notes`, `mnemonics`, and `review_log`, compare rows by primary key using `updated_at` (fallback `reviewed_at` / `last_attempted_at` / `created_at` / `viewed_at`).
  - **Last-write-wins:** newer timestamp wins; on an equal-timestamp tie, a soft-delete **tombstone (`deleted = true`) beats an active record** so deleted items never resurrect.
  - Repeating the exact same `merge` import must produce zero duplicates and identical store contents.
- **Deterministic SM-2 rebuild on import:**
  - After merging `review_log`, deduplicate by `event_id`, exclude `deleted == true`, group by `question_id`, sort chronologically by `(reviewed_at, event_id)`, and replay SM-2 using each event's `quality` and `answer_key_sig` (capped at `settings.examDate` if set).
  - **Legacy & pre-log preservation (PR #64 parity):** Any `sr_queue` row from a `v1`/`v2` backup (or imported snapshot) whose `question_id` has **no** events in `review_log` MUST be preserved verbatim. When later `review_log` events exist, preserve the card's pre-log SM-2 state (`pre_log_state` / `initialStates`) as the seed state before replaying later events chronologically so cards never reset from e.g. `156` days to `1` day on re-import or re-rating.
- **UI filtering:** Reader/study queries must filter `WHERE deleted = 0` for `user_bookmarks`, `user_notes`, `mnemonics`, and active `review_log` counters while retaining tombstones inside the database and exported backups.

---

## 6. Exam Prep & Q-Bank Room Entities (AyurQuest Engine)

### 6.1 Shloka Metadata Extensions (Non-Breaking)
Add two optional JSON-serialized columns to `ShlokaEntity`:
```kotlin
@ColumnInfo(name = "exam_tags_json") val examTagsJson: String? = null,        // ["AIAPGET","UPSC_MO","STATE_PSC"]
@ColumnInfo(name = "high_yield_hooks_json") val highYieldHooksJson: String? = null
```

### 6.2 `questions`
```kotlin
@Entity(
    tableName = "questions",
    indices = [
        Index(value = ["grantha_id", "sthana_id", "adhyaya"]),
        Index(value = ["subject"]),
        Index(value = ["question_type"]),
        Index(value = ["verification_status"]),
        Index(value = ["status"])
    ]
)
data class QuestionEntity(
    @PrimaryKey val id: String,                     // "Q.AIAPGET.CS.SU.1.001"
    @ColumnInfo(name = "exam_tracks_json") val examTracksJson: String, // ["AIAPGET","UPSC","STATE_PSC"]
    @ColumnInfo(name = "grantha_id") val granthaId: String? = null,    // nullable or "modern" for non-Samhita items (PYQ schema v2)
    @ColumnInfo(name = "sthana_id") val sthanaId: String? = null,      // nullable when granthaId is null or "modern"
    val adhyaya: Int? = null,                                          // nullable when granthaId is null or "modern"
    val subject: String,
    @ColumnInfo(name = "question_type") val questionType: String, // direct_ref | assertion_reason | match_pairs | clinical_case | pyq
    val year: Int? = null,
    @ColumnInfo(name = "pyq_kind") val pyqKind: String? = null,   // "official" | "recalled" | null
    @ColumnInfo(name = "pyq_occurrences_json") val pyqOccurrencesJson: String? = null, // [{ exam, year, paper?, q_no?, kind, source_ref? }]
    @ColumnInfo(name = "state_psc_tag") val statePscTag: String? = null,
    val prompt: String,
    @ColumnInfo(name = "options_json") val optionsJson: String,   // JSON array of 4 strings
    @ColumnInfo(name = "correct_index") val correctIndex: Int,    // 0..3
    val explanation: String,
    @ColumnInfo(name = "tika_note") val tikaNote: String? = null,
    @ColumnInfo(name = "source_ref") val sourceRef: String? = null,
    val language: String = "en",                                  // "en" | "hi"
    val revision: Int = 1,
    val origin: String = "human",                                 // "human" | "ai_assisted"
    val status: String = "draft",                                 // "draft" | "reviewed" | "verified" | "disputed" | "retired"
    val reviewer: String? = null,
    @ColumnInfo(name = "reviewed_at") val reviewedAt: String? = null,
    @ColumnInfo(name = "verification_status") val verificationStatus: String // legacy: verified | draft | ai_assisted
)
```
> **PYQ Schema v2 & Governance Parity (PWA v3.50.3):**
> - **Current corpus snapshot:** `22` texts, `1,401` chapters, `86,640` draft *mūla* shlokas (`0` verified), separate commentary layer (`494` files, `15,324` draft *ṭīkā* records: `14,866` mapped, `458` unmapped, `0` verified, cached independently in `ayurveda-commentary-v1`), `4,217` Charaka AI-draft `en` translations (`29` retained `major_drift` hidden in Reader UI pending recheck after `47` of `76` cleared), and `139` Q-Bank shards (`14,991` questions: `0` verified, `13,476` draft, `129` disputed, `1,386` retired, `14,972` `ai_assisted`, `19` `human` schema placeholder, `1,275` unique linked to `shloka_refs`, plus `heat-map.json`).
> - **Classical vs. modern/non-Samhita items:** `grantha_id` accepts any of the `22` bundled classical treatise IDs (incl. `"kashyapa"`, `"harita"`, `"ashtanga-nighantu"`), `"modern"`, or `null`. Whenever `grantha_id` is a classical treatise, `sthana_id` and `adhyaya` MUST be non-null; for `"modern"` or `null`, both are nullable.
> - **Repeat appearances (`pyq_occurrences[]`):** Stored as JSON in `pyq_occurrences_json` so exam-track and year filters match repeat occurrences across exams/years without duplicating question rows.
> - **Governance normalization & mocks:** Legacy records without `status`/`origin` map `verification_status == "ai_assisted"` to `origin = "ai_assisted", status = "draft"`. All active drills and timed mocks MUST exclude `disputed` and `retired` by default, prefer `verified → reviewed → draft`, and display an **"unverified practice"** label whenever any selected question has `status != "verified"`.
> - **PWA v3.50.3 client behavior parity:** Shuffled answer options MUST preserve `original_correct_index` when computing SM-2 `answer_key_sig` (`k:<origIdx>:r<rev>`) so option shuffling never triggers false card resets. Post-answer SM-2 rating updates replace the attempt's single `review_log` event in place (`event_id` preserved, newer `updated_at`) and revert `mistake_bank.status` to `"active"` on quality `<= 3` (inserting an `"active"` row on quality `<= 2` when missing). Mock submissions MUST persist all `attempt_history` rows (idempotently keyed by `<session_id>::<question_id>`) **before** clearing active mock state. Corpus translation entries carrying `drift_status == "major_drift"` MUST be preserved in storage and hidden in default Reader UI pending recheck (local user cache overrides remain visible). IAST transliteration defaults off with a persistent toggle.
> - **UX & offline pack parity:** 3-tab primary navigation (`Library`, `Practice`, `You`; side menu on `>= 1024px`), 5-tab `You` hub (`Saved Study` with tombstone-safe deletes, selective per-*sthana* `Offline Packs` sized from manifest `bytes`, `Defaults`, `Research`, and `Backup & Data` with LWW merge across **all 11 stores**), and always-visible per-verse detail buttons (`Translation`, `Tika`, `Linked questions`) with desktop split-pane (`>= 1024px`).

### 6.3 `question_shloka_refs` (Join Table)
```kotlin
@Entity(
    tableName = "question_shloka_refs",
    primaryKeys = ["question_id", "shloka_id"],
    foreignKeys = [
        ForeignKey(
            entity = QuestionEntity::class,
            parentColumns = ["id"],
            childColumns = ["question_id"],
            onDelete = ForeignKey.CASCADE
        )
    ],
    indices = [Index(value = ["shloka_id"])]
)
data class QuestionShlokaRefEntity(
    @ColumnInfo(name = "question_id") val questionId: String,
    @ColumnInfo(name = "shloka_id") val shlokaId: String
)
```

### 6.4 `attempt_history`
```kotlin
@Entity(
    tableName = "attempt_history",
    indices = [Index(value = ["question_id"]), Index(value = ["attempted_at"])]
)
data class AttemptHistoryEntity(
    @PrimaryKey @ColumnInfo(name = "attempt_id") val attemptId: String, // UUID v4
    @ColumnInfo(name = "question_id") val questionId: String,
    @ColumnInfo(name = "exam_mode") val examMode: String,         // micro | drill | pyq | sprint | mock | mistakes | sr
    @ColumnInfo(name = "exam_track") val examTrack: String,       // AIAPGET | UPSC | STATE_PSC
    @ColumnInfo(name = "scoring_rule_json") val scoringRuleJson: String? = null, // snapshot: {id,label,correctMarks,wrongMarks,skipMarks,defaultCount,durationMin,source,year,confirmed}
    @ColumnInfo(name = "grantha_id") val granthaId: String,
    @ColumnInfo(name = "sthana_id") val sthanaId: String,
    val adhyaya: Int,
    @ColumnInfo(name = "selected_index") val selectedIndex: Int?, // null if skipped
    @ColumnInfo(name = "correct_index") val correctIndex: Int,
    @ColumnInfo(name = "is_correct") val isCorrect: Boolean,
    @ColumnInfo(name = "is_skipped") val isSkipped: Boolean,
    @ColumnInfo(name = "marks_delta") val marksDelta: Double,     // e.g. +4.0, -1.0, -0.33 (UPSC 1/3), 0.0
    @ColumnInfo(name = "marked_for_review") val markedForReview: Boolean,
    @ColumnInfo(name = "time_ms") val timeMs: Long,
    @ColumnInfo(name = "attempted_at") val attemptedAt: String,
    @ColumnInfo(name = "updated_at") val updatedAt: String
)
```

### 6.5 `mistake_bank`
```kotlin
@Entity(tableName = "mistake_bank")
data class MistakeBankEntity(
    @PrimaryKey @ColumnInfo(name = "question_id") val questionId: String,
    @ColumnInfo(name = "grantha_id") val granthaId: String,
    @ColumnInfo(name = "sthana_id") val sthanaId: String,
    val adhyaya: Int,
    val subject: String,
    @ColumnInfo(name = "shloka_refs_json") val shlokaRefsJson: String,
    val status: String,                                           // active | mastered
    @ColumnInfo(name = "retry_count") val retryCount: Int,
    @ColumnInfo(name = "wrong_count") val wrongCount: Int,
    @ColumnInfo(name = "last_selected_index") val lastSelectedIndex: Int?,
    @ColumnInfo(name = "last_attempted_at") val lastAttemptedAt: String,
    @ColumnInfo(name = "updated_at") val updatedAt: String
)
```

### 6.6 `sr_queue` (SM-2 Scheduler)
```kotlin
@Entity(
    tableName = "sr_queue",
    indices = [Index(value = ["due_at"])]
)
data class SrQueueEntity(
    @PrimaryKey @ColumnInfo(name = "question_id") val questionId: String,
    val reps: Int,
    @ColumnInfo(name = "interval_days") val intervalDays: Int,
    @ColumnInfo(name = "ease_factor") val easeFactor: Double,
    val lapses: Int,
    @ColumnInfo(name = "last_quality") val lastQuality: Int,      // 2=wrong, 3=guess, 4=correct, 5=fast_sure
    @ColumnInfo(name = "last_rep_day") val lastRepDay: String,    // local calendar day "YYYY-MM-DD"
    @ColumnInfo(name = "answer_key_sig") val answerKeySig: String? = null, // "k:<correct_index>:r<revision>"
    @ColumnInfo(name = "key_reset") val keyReset: Boolean = false,
    @ColumnInfo(name = "capped_to_exam_date") val cappedToExamDate: Boolean = false,
    @ColumnInfo(name = "last_reviewed_at") val lastReviewedAt: String,
    @ColumnInfo(name = "due_at") val dueAt: String
)
```
> **Scheduler parity rules:** Same-day retries (`last_rep_day == localToday`) update `ease_factor` gently without incrementing `reps`. A changed `answer_key_sig` resets `reps = 0, interval_days = 0, lapses = 0, ease_factor = 2.5` before applying the review. When `settings.examDate` (`YYYY-MM-DD`) is in the future, clamp `due_at` to local `23:59:59.999` on that date and set `capped_to_exam_date = true`.

### 6.7 `mnemonics`
```kotlin
@Entity(
    tableName = "mnemonics",
    indices = [Index(value = ["target_type", "target_id"])]
)
data class MnemonicEntity(
    @PrimaryKey val id: String,                                   // "<target_type>::<target_id>"
    @ColumnInfo(name = "target_type") val targetType: String,     // "shloka" | "question"
    @ColumnInfo(name = "target_id") val targetId: String,
    val body: String,
    @ColumnInfo(name = "comparative_note") val comparativeNote: String,
    @ColumnInfo(name = "updated_at") val updatedAt: String,
    val deleted: Boolean = false                                  // soft-delete tombstone for v3 merge
)
```

### 6.8 `review_log` (v3 Append-Only Sync & Rebuild Log)
```kotlin
@Entity(
    tableName = "review_log",
    indices = [
        Index(value = ["question_id", "reviewed_at"]),
        Index(value = ["deleted"])
    ]
)
data class ReviewLogEntity(
    @PrimaryKey @ColumnInfo(name = "event_id") val eventId: String, // UUID v4
    @ColumnInfo(name = "question_id") val questionId: String,
    @ColumnInfo(name = "answer_key_sig") val answerKeySig: String? = null,
    val quality: Int,                                               // 0..5 (UI emits 2/3/4/5)
    val confidence: String,                                         // "wrong" | "guess" | "normal" | "fast_sure"
    @ColumnInfo(name = "is_correct") val isCorrect: Boolean? = null,
    @ColumnInfo(name = "exam_track") val examTrack: String? = null, // AIAPGET | UPSC | STATE_PSC
    @ColumnInfo(name = "exam_mode") val examMode: String,           // micro | drill | pyq | sprint | mock | manual
    @ColumnInfo(name = "marks_delta") val marksDelta: Double? = null,
    @ColumnInfo(name = "scoring_rule_json") val scoringRuleJson: String? = null,
    @ColumnInfo(name = "reviewed_at") val reviewedAt: String,
    @ColumnInfo(name = "updated_at") val updatedAt: String,
    val deleted: Boolean = false
)
```
> **Sync parity:** Both PWA and Android append one immutable `review_log` row per answered question or manual SM-2 confidence rating. Never hard-delete rows; mark `deleted = true` and bump `updated_at`. On backup import, run the deterministic `rebuildSrQueueFromReviewLog` algorithm (Section 5.1) so Android and PWA converge on identical `sr_queue` states.

