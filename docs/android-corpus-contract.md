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
| `bookmarks` | `user_bookmarks` | `id` (`shloka_id`) | `grantha_id`, `sthana_id`, `adhyaya`, `verse_number`, `excerpt`, `created_at` |
| `notes` | `user_notes` | `id` (`shloka_id`) | `body`, `updated_at`, `excerpt`, `grantha_id`, `sthana_id`, `adhyaya` |
| `recents` | `user_recents` | `id` (`shloka_id`) | `viewed_at`, `grantha_id`, `sthana_id`, `adhyaya`, `excerpt` |
| `progress` | `chapter_progress` | `chapter_key` (`"<g>/<s>/<a>"`) | `read_ids_json`, `total_verses`, `completed`, `updated_at` |
| `translations_cache` | `shloka_translations` | `(shloka_id, lang_code)` | `text`, `source`, `updated_at`, `verification_status` |
| `settings` | DataStore Preferences | `key` | `theme`, `devaFont`, `shlokaSize`, `lineHeight`, `showTransliteration`, `showPadaBreaks`, `readerMode` |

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

## 5. Cross-Platform Backup Format (v2, Backward-Compatible with v1)

Both the PWA and Android app read/write the exact same JSON format defined in `data/schema/backup.schema.json`:

```json
{
  "app": "ayurveda-pwa",
  "backup_version": 2,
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
    "mnemonics": []
  }
}
```
Users can export from iOS Safari PWA and restore directly into the Android Jetpack Compose app (and vice versa) with zero cloud account required. Older `backup_version: 1` exports import cleanly with the 4 exam stores defaulting to `[]`.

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
        Index(value = ["verification_status"])
    ]
)
data class QuestionEntity(
    @PrimaryKey val id: String,                     // "Q.AIAPGET.CS.SU.1.001"
    @ColumnInfo(name = "exam_tracks_json") val examTracksJson: String, // ["AIAPGET","UPSC","STATE_PSC"]
    @ColumnInfo(name = "grantha_id") val granthaId: String,
    @ColumnInfo(name = "sthana_id") val sthanaId: String,
    val adhyaya: Int,
    val subject: String,
    @ColumnInfo(name = "question_type") val questionType: String, // direct_ref | assertion_reason | match_pairs | clinical_case | pyq
    val year: Int? = null,
    @ColumnInfo(name = "state_psc_tag") val statePscTag: String? = null,
    val prompt: String,
    @ColumnInfo(name = "options_json") val optionsJson: String,   // JSON array of 4 strings
    @ColumnInfo(name = "correct_index") val correctIndex: Int,    // 0..3
    val explanation: String,
    @ColumnInfo(name = "tika_note") val tikaNote: String? = null,
    @ColumnInfo(name = "verification_status") val verificationStatus: String // verified | draft | ai_assisted
)
```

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
    @PrimaryKey @ColumnInfo(name = "attempt_id") val attemptId: String,
    @ColumnInfo(name = "question_id") val questionId: String,
    @ColumnInfo(name = "exam_mode") val examMode: String,         // micro | drill | pyq | sprint | mock | mistakes | sr
    @ColumnInfo(name = "exam_track") val examTrack: String,       // AIAPGET | UPSC | STATE_PSC
    @ColumnInfo(name = "grantha_id") val granthaId: String,
    @ColumnInfo(name = "sthana_id") val sthanaId: String,
    val adhyaya: Int,
    @ColumnInfo(name = "selected_index") val selectedIndex: Int?, // null if skipped
    @ColumnInfo(name = "correct_index") val correctIndex: Int,
    @ColumnInfo(name = "is_correct") val isCorrect: Boolean,
    @ColumnInfo(name = "is_skipped") val isSkipped: Boolean,
    @ColumnInfo(name = "marks_delta") val marksDelta: Int,        // +4 | -1 | 0
    @ColumnInfo(name = "marked_for_review") val markedForReview: Boolean,
    @ColumnInfo(name = "time_ms") val timeMs: Long,
    @ColumnInfo(name = "attempted_at") val attemptedAt: String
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
    @ColumnInfo(name = "last_attempted_at") val lastAttemptedAt: String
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
    @ColumnInfo(name = "last_quality") val lastQuality: Int,      // 0..5
    @ColumnInfo(name = "last_reviewed_at") val lastReviewedAt: String,
    @ColumnInfo(name = "due_at") val dueAt: String
)
```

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
    @ColumnInfo(name = "updated_at") val updatedAt: String
)
```

