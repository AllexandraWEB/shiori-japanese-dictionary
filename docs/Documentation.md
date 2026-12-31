# Japanese Dictionary App

> A modern Japanese–English dictionary and reference application with an integrated Anime Vocabulary Explorer.

**Document status:** Project planning / implementation specification  
**Version:** 1.1  
**Project name:** Japanese Dictionary App (working title)  
**Last updated:** 2026-12-16

This README is the central source of truth for the product requirements, design direction, technical architecture and development roadmap. It consolidates the agreed scope and proposed technical decisions from the project planning conversations. It is a specification, not a description of an already implemented application.

---

## Table of contents

- [1. Product vision](#1-product-vision)
- [2. Scope and priorities](#2-scope-and-priorities)
- [3. Technology stack](#3-technology-stack)
- [4. Application navigation](#4-application-navigation)
- [5. Dictionary search](#5-dictionary-search)
- [6. Word detail page](#6-word-detail-page)
- [7. Kanji reference](#7-kanji-reference)
- [8. Hiragana and katakana reference](#8-hiragana-and-katakana-reference)
- [9. Sentences and text analysis](#9-sentences-and-text-analysis)
- [10. Pronunciation and pitch accent](#10-pronunciation-and-pitch-accent)
- [11. Bookmarks and personal vocabulary](#11-bookmarks-and-personal-vocabulary)
- [12. Anime Vocabulary Explorer](#12-anime-vocabulary-explorer)
- [13. APIs, datasets and licensing](#13-apis-datasets-and-licensing)
- [14. System architecture](#14-system-architecture)
- [15. Project structure](#15-project-structure)
- [16. Database design](#16-database-design)
- [17. Application interfaces](#17-application-interfaces)
- [18. UI and UX design](#18-ui-and-ux-design)
- [19. Performance, security and reliability](#19-performance-security-and-reliability)
- [20. Testing and quality](#20-testing-and-quality)
- [21. Development roadmap](#21-development-roadmap)
- [22. Development and deployment](#22-development-and-deployment)
- [23. Open decisions and risks](#23-open-decisions-and-risks)
- [24. Implementation principles](#24-implementation-principles)

---

## 1. Product vision

Build a fast, comprehensive Japanese dictionary for English-speaking Japanese learners and readers. Users should be able to look up words, understand their readings and meanings, investigate constituent kanji, see examples in context and explore the language used in anime.

The app is a **reference tool**, not a Japanese language course.

It has two main pillars:

1. **Japanese Dictionary and References** — an accurate, interconnected collection of vocabulary, kanji, kana, sentences, pronunciation and linguistic information.
2. **Automated Anime Vocabulary Explorer** — search for an anime, obtain Japanese subtitles when available and authorized, extract vocabulary, explore frequency and chronological order, calculate personalized vocabulary coverage, and export useful words to Anki.

The two modules share vocabulary identities, linguistic data, bookmarks and optional known-word tracking.

### Product goals

- Make Japanese lookup quick and useful even without an account.
- Display rich word information directly in search results.
- Connect every word to its kanji, readings and relevant sentences.
- Support Japanese, English, kana and romaji search.
- Provide transparent language-data provenance and accurate attribution.
- Keep information dense but easy to scan, with a distinctive minimal, editorial visual identity.
- Reuse the same linguistic services across dictionary, sentence analysis and anime.
- Deliver the main dictionary before undertaking the more complex anime pipeline.

### Target audience

- Japanese learners looking up unfamiliar words.
- Readers of Japanese books, manga, articles and other material.
- Anime viewers who want to prepare vocabulary before watching.
- Users who already study with Anki and want a convenient vocabulary discovery and export tool.

### Success criteria

- A user can search for a word such as 小麦, こむぎ, komugi or wheat.
- Results show usable definitions, readings, grammar, available pronunciation and kanji information in a single view.
- A user can open a word and switch between Word, Kanji and Sentences.
- Kana and kanji information is accessible without completing lessons or quizzes.
- An example sentence can be opened and analyzed into dictionary-linked words.
- Once the anime feature is released, a user can explore processed episode vocabulary, filter known words and export study material.

## 2. Scope and priorities

### In scope

| Module | Purpose | Release priority |
| --- | --- | --- |
| Home | Search-first landing page and navigation | Dictionary MVP |
| Dictionary | Japanese–English word search, rich results and word details | Dictionary MVP |
| Hiragana | Informational character and sound reference | Dictionary MVP |
| Katakana | Informational character and sound reference | Dictionary MVP |
| Kanji | Searchable character encyclopedia and stroke information | Dictionary MVP |
| Sentences | Japanese example sentences, translations and word analysis | Dictionary MVP / enrichment |
| Pronunciation | Audio and pitch accent where data is available | Dictionary enrichment |
| Bookmarks | Save words, kanji and sentences | Personal features |
| Personal vocabulary | Known-word status, lightweight lists and export | Personal features / anime |
| Anime | Metadata search, subtitle processing and vocabulary exploration | Separate anime roadmap |
| Settings | Theme, reading display, preferences and account | Incremental |
| Credits | Data sources, licenses and acknowledgements | Every public release |

### Explicitly out of scope

Do not implement the following unless the product owner changes the scope:

- Hiragana or katakana learning courses.
- Kanji lessons, progression systems or mastery levels.
- Character recognition or typing quizzes.
- Writing exercises, handwriting assessment or practice-writing buttons.
- Streaks, daily learning goals, gamification or a dedicated learning dashboard.
- Built-in spaced repetition, flashcard review scheduling or FSRS.
- Streaming or downloading anime video.
- Hosting unauthorized subtitle scripts.
- AI-generated definitions or invented language examples presented as authoritative data.

Stroke-order animation is **informational** and remains in scope. Anki export and lightweight known-word tracking are explicitly retained for the anime experience.

### Future ideas (not committed)

Advanced deconjugation, radical search, handwriting-based lookup (not writing practice), OCR, offline dictionary support, browser lookup extension, grammar reference, and vocabulary extraction from other authorized text sources. These should not delay the core reference app.

## 3. Technology stack

The required stack is **Next.js, Tailwind CSS and shadcn/ui**. The remaining choices are recommendations to confirm during implementation.

| Technology | Role |
| --- | --- |
| Next.js App Router | Full-stack application, routing, server rendering and route handlers |
| TypeScript | Strict types for UI, services and data contracts |
| React | UI and client interactions |
| Tailwind CSS | Responsive styling and design tokens |
| shadcn/ui | Accessible component primitives and reusable UI |
| Lucide React | Interface icons |
| PostgreSQL / Supabase | Recommended database, authentication and private storage |
| Zod | Validate external responses, environment and user inputs |
| WanaKana | Kana/romaji conversion and search normalization |
| next-themes | Light, dark and system theme options |
| TanStack Query | Optional client fetching and caching for interactive views |
| Zustand | Optional small shared UI state; avoid unnecessary global state |
| pnpm | Recommended package manager |
| Vitest | Unit and service tests |
| Playwright | End-to-end and browser tests |
| Vercel | Proposed Next.js deployment platform |
| Trigger.dev or Inngest | Candidate background-job service for anime processing |
| Sudachi / MeCab / Kuromoji | Local parsing candidates if jpdb is unsuitable |

Select mutually compatible package versions at initialization, commit the lockfile, and consult the official documentation before relying on version-specific behavior. No particular framework major version or paid service is mandated by this document.

## 4. Application navigation

### Main routes

| Route | Responsibility |
| --- | --- |
| `/` | Search-focused homepage |
| `/dictionary?q=...` | Word lookup and paginated results |
| `/dictionary/[id]?tab=word` | Word information |
| `/dictionary/[id]?tab=kanji` | Full constituent-kanji information |
| `/dictionary/[id]?tab=sentences` | Example sentences for a word |
| `/kanji` | Kanji lookup and browsing |
| `/kanji/[character]` | Individual kanji reference |
| `/hiragana` | Hiragana reference chart |
| `/katakana` | Katakana reference chart |
| `/sentences?q=...` | Sentence search |
| `/sentences/[id]` | Sentence detail and analysis |
| `/anime` | Anime discovery |
| `/anime/[id]` | Anime details and processing status |
| `/anime/[id]/vocabulary` | Full vocabulary list and sorting |
| `/anime/[id]/episodes/[episode]` | Episode-specific vocabulary |
| `/bookmarks` | Saved words, kanji and sentences |
| `/vocabulary` | Personal word lists, known words and exports |
| `/settings` | Display, privacy and account preferences |
| `/credits` | Data licenses and attribution |
| `/login` | Optional account sign-in |
| `/register` | Optional account registration |
| `/forgot-password` | Password recovery when password authentication is enabled |
| `/vocabulary/[id]` | Personal vocabulary list detail |
| `/anime/[id]/episodes` | Browse available episode vocabulary |

Anime IDs in user-facing routes should be stable internal IDs or explicitly namespaced provider IDs. Dictionary URLs should reference stable IDs, not written words alone.

Use URL query parameters for search, pagination, filters, selected tabs and sort order. Browser back/forward and shared URLs should restore the correct view.

### Navigation experience

- Desktop: convenient main navigation for Dictionary, Kanji, Hiragana, Katakana, Sentences and Anime; global search, bookmarks and settings.
- Mobile: compact header with search and an accessible navigation menu; an optional bottom navigation may be evaluated.
- Keep primary navigation focused on reference and discovery, not learning courses.
- Public reference content must work without authentication.

## 5. Dictionary search

### Supported input

- Japanese written forms, e.g. 小麦.
- Hiragana readings, e.g. こむぎ.
- Katakana words, e.g. コーヒー.
- Romaji, e.g. komugi.
- English meanings, e.g. wheat.
- Conjugated words as an incremental enhancement (e.g. 食べました → 食べる).
- Optional filters for common words, estimated JLPT level, part of speech and frequency when sources support them.

### Search behavior

1. Trim whitespace, apply safe Unicode normalization and detect input script.
2. Preserve the original query and generate normalized variants where appropriate.
3. Match exact spelling, reading and dictionary forms first.
4. Rank relevant prefix, partial and English-gloss matches after exact results.
5. Offer kana conversion as an input aid; do not blindly convert English words into romaji-derived kana.
6. Apply available filters and paginate results.
7. Display exact matches prominently; show alternative forms and possible deconjugated matches with context.

Provide a helpful empty state, typo/alternate reading suggestions when supported, pending states, a retryable error state and an unambiguous indication when an optional enrichment is unavailable.

### Search result information (required product direction)

The user's word-search screenshot establishes the **information hierarchy**: large Japanese text with furigana, concise vocabulary metadata, definitions and accompanying kanji cards, plus reusable actions. Create an original visual treatment rather than reproducing another service's interface pixel for pixel.

| Field / feature | Requirement |
| --- | --- |
| Japanese word | Large, readable written form |
| Furigana | Aligned readings above kanji using ruby markup when available |
| Kana and romaji | Display based on preferences |
| Common indicator | Derived from dictionary priority metadata, not arbitrary popularity |
| JLPT level | Display an estimated level when licensed data exists |
| Global frequency | Optional source-labelled rank, e.g. Top 8,100 |
| Pronunciation | Audio play control and provider/source label when available |
| Parts of speech | Accurate grammar tags grouped with corresponding senses |
| Definitions | Numbered English meanings; preserve sense grouping and restrictions |
| Example sentences | Expand inline on demand; include Japanese and English |
| Kanji breakdown | Clickable constituent-character cards with concise meanings |
| Pitch accent | Compact diagram(s) when known |
| Sentences action | Open examples for the selected word |
| Bookmark | Save/remove word (personal features phase) |
| More actions | Copy word/reading, open detail, mark known, export, find in anime (where available) |

Do not render fake audio controls or misleading empty badges. If data is missing, omit the field or show a concise unavailable state. Rich results should not require visiting a detail page to read basic definitions.

### Example entry (illustrative, not a production data record)

**小麦** (こむぎ, komugi)

- Part of speech: noun.
- Meaning: wheat.
- Kanji: 小 (small), 麦 (wheat/barley).
- Example: パンは小麦から作られます。 — Bread is made from wheat.
- Optional metadata: common status, estimated JLPT level, global rank, audio and pitch accent must be sourced before display.

### Reusable components

`DictionarySearch`, `DictionaryResults`, `DictionaryEntry`, `WordHeader`, `Furigana`, `WordBadges`, `WordDefinitions`, `KanjiBreakdown`, `KanjiCard`, `ExampleSentences`, `AudioPlayer`, `PitchAccent`, `WordActions`, `Pagination`.

## 6. Word detail page

Dedicated word pages preserve the selected entry context and offer three tabs: **Word · Kanji · Sentences**. These correspond to the follow-up reference screenshots supplied during planning.

### Persistent word header

- Written form, correctly aligned furigana and reading.
- Optional romaji, common badge, estimated JLPT and source-labelled frequency.
- Pronunciation controls when available.
- Bookmark and more-actions menu.
- Optional short summary derived from verified dictionary data via a template, not generative text.

### Word tab

- All definitions, parts of speech and relevant usage labels.
- Multiple written forms and alternative readings, preserving reading restrictions.
- Sense-level glosses, examples, transitivity or grammatical information where supplied.
- Pitch accent patterns and pronunciation sources.
- Conjugation table for applicable words, as an incremental enhancement.
- Related words and compounds using explicit data links or clearly labelled search relationships.

### Kanji tab

Render the detailed reference cards for each distinct kanji in the selected spelling. For 小麦, show 小 and 麦. Link each card to its own kanji page.

Include readings, meanings, stroke count, grade, estimated JLPT, frequency, classification, radicals/components, compounds, stroke-order visualization and multilingual readings where available. Use the same kanji detail components as the standalone Kanji section.

For kana-only words, display a short message that the selected spelling has no kanji; do not fabricate kanji.

### Sentences tab

Show example sentences containing the selected vocabulary or a supported inflected form. Include furigana where verified, English translation, highlighted matching words, source attribution and actions to expand analysis or open the full sentence.

Sort by relevance, not merely substring matching. Paginate longer lists and fetch sentence data when the tab opens.

## 7. Kanji reference

### Browse and search

The Kanji section is an encyclopedia, not a study program.

Users can search by character, Japanese reading or English meaning and eventually filter by:

- Radical and components.
- Stroke count and school grade.
- Jōyō or other applicable classification.
- Estimated JLPT level and source-specific frequency.

### Kanji detail fields

| Information | Description |
| --- | --- |
| Character | Large glyph, suitable Japanese font |
| Meanings | English meanings from kanji data |
| On'yomi | Sino-Japanese readings, usually katakana |
| Kun'yomi | Japanese readings, usually hiragana |
| Nanori | Name readings, if available |
| Stroke count | Number of strokes |
| School grade | Official school grade where applicable |
| JLPT | Community-estimated classification, clearly identified |
| Frequency | Source-specific rank |
| Classification | Jōyō, jinmeiyō or other classification where supported |
| Radical | Radical identity and available metadata |
| Components | Constituent parts, distinct from the radical |
| Compounds | Searchable linked dictionary words containing the kanji |
| Chinese / Korean / Vietnamese readings | Optional, when available from suitable data |
| Stroke order | Static diagram, animated viewer and individual steps |
| Attribution | Source and applicable licensing information |

### Informational stroke-order viewer

Use licensed KanjiVG stroke paths or another validated source. Support play/pause, replay, speed, step forward/back, progress slider, stroke numbering and individual stroke previews. Highlight the current stroke.

No writing exercises, drawing canvas, grading, learning levels or practice button. Preserve the source's stroke geometry and ordering; do not approximate stroke paths from fonts.

## 8. Hiragana and katakana reference

Both sections share a `KanaReference` component and local, reviewed static character data.

- 46 basic characters per script displayed in an organized gojūon chart.
- Romaji and corresponding hiragana/katakana forms.
- Dakuten and handakuten.
- Yōon combinations; extended katakana combinations where relevant.
- Pronunciation with licensed audio or appropriately labelled TTS.
- Informational stroke-order diagrams where available.
- Example words sourced from the dictionary.
- Notes explaining small っ/ッ, long vowels, historical characters and special sounds as appropriate.

Selecting a character opens an informational panel or dialog with its reading, equivalent form, pronunciation and examples. No quizzes, lessons, progress, writing practice or mastery scoring.

Basic kana data does not require an external API. Use structured TypeScript or JSON data and keep resource attribution for audio and stroke assets.

## 9. Sentences and text analysis

### Standalone sentence search

The Sentences page searches Japanese text, readings where supported, and English translations. Every result should show:

- Original Japanese sentence.
- Furigana where accurately available.
- English translation(s).
- Highlighted search match.
- Source and attribution.
- Bookmark and copy actions.
- Expandable word analysis and a link to sentence details.

One Japanese sentence may have several English translations; preserve source IDs and attribution for each.

### Sentence detail and analyzer

When the user expands word analysis, segment the Japanese text into tokens, show the surface form, reading, base/dictionary form, part of speech and available definitions, and link recognized tokens to dictionary entries.

Example, for ここで小麦を作る。 — We grow wheat here.

| Surface | Reading | Dictionary meaning / function |
| --- | --- | --- |
| ここ | ここ | Here |
| で | で | Location particle |
| 小麦 | こむぎ | Wheat |
| を | を | Object marker |
| 作る | つくる | To make; to grow |

Retain token offsets, spacing/punctuation and unknown terms. Do not silently drop words the parser does not recognize. Distinguish ambiguous interpretations from verified dictionary matches. The analyzer is a lookup aid, not a guarantee of syntactic or contextual correctness.

An optional paste-your-own-text analyzer can be added after sentence search; use the same service that later parses anime subtitles. User text must remain private by default and must not be sent to a third party without appropriate disclosure and permission.

## 10. Pronunciation and pitch accent

### Audio pronunciation

Prefer licensed word recordings from a source whose terms permit the intended use. Keep the provider name and attribution visible. Candidate sources require evaluation; a provider appearing in the reference screenshot does not establish permission to reuse its recordings.

Fallback: Japanese text-to-speech (for example browser speech synthesis) labelled as synthesized audio, with unavailable-voice handling. Do not claim that TTS is equivalent to native recordings or that it reproduces regional pitch accents reliably.

- Audio must be loaded on demand, not autoplayed.
- Support play/pause, loading, failure and retry.
- Respect reading/spelling variants; do not play audio for a different homograph.

### Pitch accent

Create a reusable diagram using source-supplied Tokyo-style accent patterns (and explicit dialect labels for other sources). Support multiple accents for one reading and correct mora segmentation; small kana combinations, sokuon, moraic nasal and long vowels need appropriate handling.

Display high/low positions and downstep according to the source, with an optional following particle to distinguish flat from final-accent patterns. Include text alternatives and source attribution. Never infer a pitch pattern merely from spelling.

### Furigana

Use native HTML `ruby` / `rt` elements with accessible display preferences. Prefer verified spelling-to-reading segments such as JmdictFurigana. When alignment is uncertain, display the whole reading rather than incorrectly assigning individual kanji readings.

## 11. Bookmarks and personal vocabulary

Authentication is optional for general lookup and necessary only for synchronized private user data.

### Bookmarks

- Save and remove words, kanji and example sentences.
- Browse saved items by type, search and sort.
- Optionally organize saved vocabulary into lightweight lists.
- Allow users to export their saved vocabulary.

### Known-word tracking

Keep a simple per-user status for canonical vocabulary entries, initially unknown (default) or known. Additional lightweight labels such as "learning" may be useful but are not required and must not introduce review scheduling or gamification.

Track known status by dictionary identity, not written form alone. A word known in the dictionary is known in processed anime that use the same canonical entry. Users can reverse this status.

### Export

Generate UTF-8 CSV or TSV usable by Anki, including Japanese spelling, reading, definitions and source metadata. Escape delimiters, newlines and quotes safely and neutralize spreadsheet formula injection. Allow the user to preview fields and filter known words. APKG export is an optional later capability, subject to reliable tooling and media licenses.

No built-in spaced repetition. Users perform scheduled review in their preferred external application.

## 12. Anime Vocabulary Explorer

This feature has its own roadmap and should not block the dictionary release.

### 12.1. Objective

An automated workflow for discovering anime and generating Japanese vocabulary lists from available, authorized Japanese subtitles. Users can prepare episode vocabulary, prioritize frequently occurring words, estimate how much of the vocabulary they know and export unknown words to Anki.

**Important:** "Automatically generate the complete word list for any anime" is an aspiration, not a guarantee. Source availability, rights, correct episode mapping, subtitle completeness and tokenizer accuracy determine what can be processed. Show coverage of the available subtitle corpus, including missing episodes, rather than implying complete coverage of a show.

### 12.2. User journey

1. Search for an anime using AniList or Jikan metadata.
2. Select the correct series, season, movie or special.
3. See cover, titles, synopsis, format, episode count and processing availability.
4. If a valid cached vocabulary version exists, open it immediately.
5. Otherwise, request generation. Obtain suitable subtitles from an authorized source, or provide an authorized manual SRT/ASS upload.
6. See processing progress, warnings, failures and available episodes.
7. Explore the resulting vocabulary by chronological appearance, show frequency or global frequency.
8. Filter out known vocabulary, choose specific episodes or select words.
9. View vocabulary statistics and coverage estimates.
10. Save selected vocabulary or export an Anki-compatible file.

### 12.3. Anime search and metadata

Use one primary metadata provider behind an adapter to avoid coupling the rest of the app to its response format.

- Search Japanese, English and romanized anime titles.
- Display poster/cover with source metadata, format and season information.
- Store provider namespace and external ID separately from internal ID.
- Distinguish seasons, sequels, specials, films and remakes.
- Record known episode counts, available subtitle episodes and their mapping.
- Avoid bulk replication of third-party anime metadata; cache only what the provider terms permit.

Metadata alternatives: AniList GraphQL and Jikan REST (unofficial MyAnimeList API). Choose after evaluating availability, rate limits, permitted caching, branding and commercial-use terms.

### 12.4. Subtitle ingestion

Start with manual upload of Japanese subtitles that the user has permission to process. Automate subtitle discovery only for sources whose access, processing and redistribution rights have been verified.

A public GitHub mirror or subtitle archive (e.g. kitsunekko-related repositories, mentioned during planning) is a candidate for investigation, **not an approved production source**. Do not scrape, mirror, bypass access controls or distribute subtitle files without authorization.

Support .srt and .ass initially. Validate type, size, encoding, content and episode assignment.

Processing steps:

1. Parse subtitle file structure and timestamps; reject malformed inputs gracefully.
2. Extract Japanese dialogue lines while preserving order and optional timestamps.
3. Strip markup and formatting such as ASS override tags without corrupting text.
4. Normalize Unicode, handle line breaks and preserve meaningful kana and punctuation.
5. Identify duplicate overlapping captions, repeated opening/ending material and sound-effect annotations. Keep exclusions configurable and record the clean-up policy.
6. Assign a source identifier, rights/access scope, episode, checksum, revision and cleanup version.
7. Feed cleaned text to the tokenizer in bounded batches.

Raw subtitles and user uploads must remain private, stored only for the permitted purpose and retention period. Do not expose entire scripts through the UI or API. If terms do not allow shared generated data, keep it user-private.

Use the original subtitle text only as permitted. Export vocabulary and allowed metadata, not copied subtitle dialogue. For any context examples derived from subtitles, require a separate rights decision.

### 12.5. Parser and canonical vocabulary mapping

Preferred candidate: jpdb's parsing API, subject to a proof of concept and explicit verification of authentication, available fields, quotas, caching, redistribution and commercial-use permissions. Do not assume it can support whole-season commercial processing.

Adapter alternatives include Sudachi (potentially separate Python worker), MeCab or Kuromoji. Choose based on segmentation quality, inflection handling, resource requirements, license and stable identifiers.

The parser service should produce:

- Surface form and character offsets.
- Reading when available.
- Lemma/base form and grammatical category.
- Candidate dictionary entry identity.
- Frequency information and corpus source, if available.
- Optional normalized inflection information.
- Unknown or ambiguous tokens with a resolution status.

Map each recognized token to a canonical JMdict-backed entry using spelling, reading and sense/grammar evidence. Preserve external parser IDs in a mapping table. Do not merge unrelated homographs or treat a lemma string as a universal ID.

Retain unresolved entries separately for review and display. Define handling for particles, auxiliaries, punctuation, proper nouns, character names, compounds and opening/ending repetitions before publishing statistics.

Use deterministic parser and normalization versions. Reprocessing the same input with the same configuration should yield the same result and not create duplicate jobs or vocabulary rows.

### 12.6. Processing and caching architecture

```mermaid
flowchart TD
    A["Anime search and selection"] --> B["Check permitted cached vocabulary"]
    B -->|Available| H["Vocabulary explorer"]
    B -->|Not available| C["Create generation job"]
    C --> D["Authorized subtitle ingestion"]
    D --> E["Validate, map episodes, clean text"]
    E --> F["Batch tokenize and normalize"]
    F --> G["Map dictionary entries, aggregate and validate"]
    G --> I["Store versioned results in PostgreSQL"]
    I --> H
    D -->|Unavailable| J["Manual upload or honest unavailable state"]
    F -->|Retryable failure| K["Retry with backoff or resume"]
    K --> F
```

A Next.js route handler starts processing and returns an asynchronous job ID. A separate durable worker or managed job service performs long-running acquisition, parsing and aggregation outside the web request lifecycle.

Suggested job states:

- queued
- acquiring
- cleaning
- parsing
- aggregating
- complete
- partial
- failed
- canceled

A progress indicator should show real stages and counts, not fictitious percentages. Preserve completed episode results when a later episode fails; mark the aggregate partial. Retry bounded batches with backoff and jitter; respect provider quotas. Use an idempotency key combining anime, subtitle checksums, parser version, cleanup policy, configuration and access scope. Use database transaction boundaries to publish consistent results.

Cache processed vocabulary only if the underlying source and parser terms permit it. Do not share private upload caches across users.

### 12.7. Anime vocabulary views

| View | Order and usage |
| --- | --- |
| Chronological | First occurrence in episode and timestamp/token order; useful before watching an episode |
| Show frequency | Descending number of occurrences in the processed anime corpus |
| Global frequency | Ascending rank from a named external language corpus; useful for everyday vocabulary |
| Episode filter | Only vocabulary observed in the selected episode or range |
| Unknown only | Exclude entries the signed-in user marks known |
| Search & optional filters | Japanese, reading, English, grammar, names, global rank, estimated JLPT |

Display the selected sort order, filters, source coverage and current count. Unranked words sort last in global-frequency mode and are not given fabricated ranks. Chronological order must use the actual first appearance, not simply episode number.

Each vocabulary row includes word, furigana/reading, English definition, part of speech, show/episode occurrence count, first occurrence, source-labelled global rank if available, known status, selection and bookmark actions. Link to the normal word detail page. Provide optional furigana toggles.

Start with paginated server-side data. Client-side sorting/filtering is suitable for bounded loaded lists; full-season sorting must cover the entire selected dataset, not just one page.

### 12.8. Difficulty and coverage

Report the scope explicitly: selected episode, season or available processed episodes.

| Metric | Definition |
| --- | --- |
| Total tokens | Count of tokens under the documented inclusion policy |
| Unique vocabulary | Number of distinct canonical entries and separately identified unresolved groups under the policy |
| Known unique words | Number of recognized distinct entries the user marks known |
| Unknown / unresolved tokens | Tokens without a reliable dictionary mapping or known status |
| Vocabulary coverage | Share of in-scope token occurrences associated with known canonical vocabulary |
| Top-N coverage | Share of occurrences represented by the N most frequent vocabulary entries under the same policy |

Coverage formula:

```text
Known vocabulary coverage (%) = 100 × known eligible token occurrences / all eligible token occurrences
Projected coverage (%) = 100 × (known occurrences + occurrences of selected additional unknown entries) / all eligible token occurrences
```

If no eligible tokens exist, show N/A. Keep unknown mappings in the eligible denominator when applicable and report the excluded categories separately. Do not silently improve the percentage by discarding unresolved tokens. Avoid double-counting known and newly selected entries.

A coverage simulator may let users select the next N most frequent unknown words and preview the additional coverage using actual counts. The frequently discussed "top 300 words cover 75%" is an illustrative scenario, not a guaranteed result.

Call the metric **Vocabulary Coverage**, not comprehension: grammar, idioms, context, speed and listening skills also affect comprehension. Difficulty estimates based on rare words and known coverage are optional, methodology-labelled aids, not objective proficiency scores.

### 12.9. Study views and export

- Select an episode, whole processed show or filtered word subset.
- Hide known words or exclude proper nouns where the user chooses.
- Preview selected word count and export fields.
- Export UTF-8 CSV/TSV for Anki; use stable IDs or a dedicated ID column to help avoid duplicates.
- Include Japanese, reading/furigana representation, definitions, show and episode references, occurrence count and optional frequency.
- Consider .apkg only after testing cross-platform Anki import and licensing any included media.
- Optionally save the selection to a personal vocabulary list. No built-in flashcard review engine.

### 12.10. Anime implementation roadmap

| Phase | Goal | Deliverables and exit criteria |
| --- | --- | --- |
| A1 — Search & metadata | Find and identify shows | Provider adapter, search and detail pages; season/episode disambiguation; rate-limit handling |
| A2 — Subtitle ingestion | Obtain and clean permitted Japanese text | Validated SRT/ASS upload, correct episode mapping, provenance, deterministic cleaning; only authorized automatic sources |
| A3 — Parser & caching | Generate repeatable vocabulary | Asynchronous job, parser POC, dictionary mapping, occurrence aggregation, versioned data, retries; no duplicate jobs |
| A4 — Study & export UI | Browse and use the vocabulary | Three full-dataset sorts, episode view, known-word filtering, furigana toggle, selection, CSV/TSV |
| A5 — Coverage & intelligence | Understand vocabulary composition | Reproducible statistics, actual-count coverage simulator, partial-corpus warnings, optional difficulty ranking |

Begin A2–A3 with a small authorized sample and manually check its output. Do not enable automatic full-show generation until rights, parser costs and operational limits have been validated.

## 13. APIs, datasets and licensing

### Proposed sources

The following sources are candidates, not a claim that they are currently available, licensed for our distribution model, or sufficient alone. Verify current documentation, terms, attribution, request limits and data formats before implementation.

| Source | Intended use | Integration strategy / caution |
| --- | --- | --- |
| [Jisho](https://jisho.org/) | Initial word-search prototype | Public-facing search endpoint may be unofficial or limited; do not make a lasting dependency without approval |
| [JMdict / EDICT](https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project) | Canonical vocabulary, senses, reading restrictions, priority tags | Import licensed data locally; preserve IDs and original metadata |
| [jmdict-simplified](https://github.com/scriptin/jmdict-simplified) | Convenient structured dictionary import | Check release/schema and upstream obligations |
| [Jitendex](https://jitendex.org/) | Enriched dictionary candidate | Evaluate whether format and mixed-source licensing fit our app |
| [JmdictFurigana](https://github.com/Doublevil/JmdictFurigana) | Word-level furigana alignment | Join carefully by entry spelling/reading; track version |
| [KANJIDIC2](https://www.edrdg.org/wiki/index.php/KANJIDIC_Project) | Kanji readings, meanings, grades, frequency, names | Import locally for structured filters and links |
| [KanjiAPI](https://kanjiapi.dev/) | Quick API-based kanji metadata | Prototype/fallback with permitted caching |
| [KanjiVG](https://kanjivg.tagaini.net/) | Authentic stroke paths and component information | Host licensed assets and attribution; sanitize SVG |
| [KRADFILE](https://www.edrdg.org/krad/kradinf.html) | Kanji decomposition / component search | Import versioned component data |
| [Unicode Unihan](https://www.unicode.org/charts/unihan.html) | Supplemental multilingual readings | Use relevant fields, preserve language and provenance |
| [Tatoeba](https://tatoeba.org/) | Example sentences and translation links | Import or API where suitable; retain individual attribution and licenses |
| [Kanjium](https://github.com/mifunetoshiro/kanjium) | Pitch accent candidate | Check original sources and allowed uses |
| [Kanji Alive](https://kanjialive.com/) | Reference data and potential media sources | Verify specific API/data/audio scope; no assumption of audio rights |
| [WanaKana](https://wanakana.com/) | Romaji/kana conversion | Local library |
| Community JLPT datasets | Estimated vocabulary/kanji levels | Validate quality; explicitly label estimates and legacy levels |
| Frequency corpora / datasets | Global vocabulary ranks | Select a licensed corpus, define its unit and version |
| [jpdb](https://jpdb.io/) | Anime/sentence tokenization and possible frequency data | Prototype and review current API terms and capacity |
| [AniList API](https://docs.anilist.co/) | Anime metadata | Review storage, caching, branding and usage restrictions |
| [Jikan](https://jikan.moe/) | Alternative anime metadata | Unofficial API; review reliability and terms |

### Preferred data approach

**Hybrid architecture:** use public APIs for a rapid prototype, then move core high-traffic lexical/reference data into owned, licensed, versioned database imports as needed. Kana reference data is static. Use third-party calls selectively for allowed dynamic metadata and optional enrichment.

A prototype API that supplies meanings may lack stable JMdict IDs or complete sense restrictions. Do not attach canonical user status to guessed mappings. Migrate to stable dictionary IDs before persistent vocabulary/deck/anime integration.

Avoid independent third-party calls for every search result. Join local/indexed data, batch lookups and lazy-load expensive optional information.

### Data-source registry

Maintain a registry with source name, upstream URL, version/date, license identifier, attribution text, permitted use, caching policy, retention restrictions, commercial status and what fields it supplies. Record per-field provenance where multiple datasets are merged. Publish a credits page with required notices, links and license text.

API accessibility is not equivalent to permission to cache or redistribute. If a source is incompatible with the intended use, replace it, limit its role or omit the affected optional feature. Do not assume one dataset's license applies to all aggregated data.

## 14. System architecture

### Modular monolith

One Next.js codebase with route-colocated page UI, grouped routes and a shared Japanese-language domain. Page-specific components and hooks live with their route; shared services, repositories and API adapters live outside the routing tree. Introduce a separate job worker only for long-running anime or import tasks that require it.

```mermaid
flowchart TB
    UI["Next.js pages and client interactions"]
    UI --> D["Dictionary, kanji and kana"]
    UI --> S["Sentences and analysis"]
    UI --> A["Anime explorer"]
    UI --> P["Bookmarks and personal vocabulary"]
    D --> L["Shared lexical services"]
    S --> L
    A --> L
    P --> L
    A --> J["Durable background jobs"]
    J --> T["Authorized subtitle adapters and tokenizer"]
    T --> L
    L --> DB["PostgreSQL / Supabase"]
    L --> X["Source adapters and licensed datasets"]
    P --> AUTH["Supabase Auth + RLS"]
```

### Application layers

- **Presentation:** App Router route groups, page-local private folders, nested layouts, shared shadcn components and accessible UI. Server Components by default; Client Components for interactions such as tabs, audio, filters, stroke playback and expandable analysis.
- **Domain/services:** Shared dictionary lookup, kanji reference, kana, sentences, pronunciation, bookmarks, known vocabulary, text analysis and anime rules, independent of routes.
- **Adapters and repositories:** External providers, parsers, database access, search indexing, cache, storage and data imports. Normalize provider responses into app-owned types.
- **Persistence:** PostgreSQL, static kana data, permitted assets and job storage. Supabase recommended for auth and private storage.
- **Workers:** Import and anime processing with explicit state, retries, quotas and versioning.

Use server-only modules for secrets and privileged I/O. Server Components can call services directly instead of making unnecessary HTTP calls to their own application. Use route handlers for browser-driven requests, uploads and exports; use server mutations/actions for appropriate authenticated form operations.

### Shared Japanese-language services

- Search normalization and optional deconjugation.
- Canonical vocabulary lookup and ID mapping.
- Kana/romaji conversion.
- Furigana segmentation and rendering.
- Kanji lookup and linking.
- Sentence/token analysis.
- Frequency and pitch accent lookup.
- Audio source resolution.
- User vocabulary status and export.

These services should remain independent of anime-specific metadata, so text analysis can be reused without importing the anime module.

## 15. Project structure

### 15.1. Approved route-colocated architecture

Use Next.js App Router with route groups and page-owned implementation folders, rather than a separate top-level `features/` directory. Each page owns its route-specific components and hooks. Shared components, services, repositories and integrations remain independent of pages.

- Route groups `(group)` organize related pages and optionally provide nested layouts without adding URL segments.
- Private folders `_components`, `_hooks`, etc. are implementation details excluded from routing.
- The root layout provides the global providers; `(main)/layout.tsx` provides the application shell. Authentication can have a separate nested layout. Keep a single root layout.
- `(anime)` owns the entire Anime Vocabulary Explorer, with a nested layout for anime navigation if needed.
- Create folders, hooks, pages and special files as the relevant features are implemented. The following tree is the target architecture, not a requirement to scaffold empty folders or unimplemented pages.

References: [Next.js Route Groups](https://nextjs.org/docs/app/api-reference/file-conventions/route-groups), [Next.js Project Structure](https://nextjs.org/docs/app/getting-started/project-structure).

```text
japanese-dictionary/
├── public/
│   ├── fonts/
│   ├── images/
│   ├── icons/
│   └── strokes/
├── src/
│   ├── app/
│   │   ├── (main)/
│   │   │   ├── layout.tsx
│   │   │   ├── (home)/
│   │   │   │   ├── _components/
│   │   │   │   ├── _hooks/
│   │   │   │   └── page.tsx
│   │   │   ├── (dictionary)/
│   │   │   │   └── dictionary/
│   │   │   │       ├── _components/
│   │   │   │       ├── _hooks/
│   │   │   │       ├── [id]/
│   │   │   │       │   ├── _components/
│   │   │   │       │   ├── _hooks/
│   │   │   │       │   ├── loading.tsx
│   │   │   │       │   ├── not-found.tsx
│   │   │   │       │   └── page.tsx
│   │   │   │       ├── loading.tsx
│   │   │   │       ├── error.tsx
│   │   │   │       └── page.tsx
│   │   │   ├── (reference)/
│   │   │   │   ├── kanji/
│   │   │   │   │   ├── _components/
│   │   │   │   │   ├── _hooks/
│   │   │   │   │   ├── [character]/
│   │   │   │   │   │   ├── _components/
│   │   │   │   │   │   ├── _hooks/
│   │   │   │   │   │   └── page.tsx
│   │   │   │   │   ├── loading.tsx
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── hiragana/
│   │   │   │   │   ├── _components/
│   │   │   │   │   ├── _hooks/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── katakana/
│   │   │   │       ├── _components/
│   │   │   │       ├── _hooks/
│   │   │   │       └── page.tsx
│   │   │   ├── (sentences)/
│   │   │   │   └── sentences/
│   │   │   │       ├── _components/
│   │   │   │       ├── _hooks/
│   │   │   │       ├── [id]/
│   │   │   │       │   ├── _components/
│   │   │   │       │   ├── _hooks/
│   │   │   │       │   └── page.tsx
│   │   │   │       ├── loading.tsx
│   │   │   │       └── page.tsx
│   │   │   ├── (anime)/
│   │   │   │   ├── layout.tsx
│   │   │   │   └── anime/
│   │   │   │       ├── _components/
│   │   │   │       ├── _hooks/
│   │   │   │       ├── [id]/
│   │   │   │       │   ├── _components/
│   │   │   │       │   ├── _hooks/
│   │   │   │       │   ├── vocabulary/
│   │   │   │       │   │   ├── _components/
│   │   │   │       │   │   ├── _hooks/
│   │   │   │       │   │   └── page.tsx
│   │   │   │       │   ├── episodes/
│   │   │   │       │   │   ├── _components/
│   │   │   │       │   │   ├── _hooks/
│   │   │   │       │   │   ├── [episode]/
│   │   │   │       │   │   │   ├── _components/
│   │   │   │       │   │   │   ├── _hooks/
│   │   │   │       │   │   │   └── page.tsx
│   │   │   │       │   │   └── page.tsx
│   │   │   │       │   ├── layout.tsx
│   │   │   │       │   ├── loading.tsx
│   │   │   │       │   ├── not-found.tsx
│   │   │   │       │   └── page.tsx
│   │   │   │       ├── loading.tsx
│   │   │   │       ├── error.tsx
│   │   │   │       └── page.tsx
│   │   │   ├── (personal)/
│   │   │   │   ├── bookmarks/
│   │   │   │   │   ├── _components/
│   │   │   │   │   ├── _hooks/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── vocabulary/
│   │   │   │       ├── _components/
│   │   │   │       ├── _hooks/
│   │   │   │       ├── [id]/
│   │   │   │       │   ├── _components/
│   │   │   │       │   ├── _hooks/
│   │   │   │       │   └── page.tsx
│   │   │   │       └── page.tsx
│   │   │   └── (misc)/
│   │   │       ├── settings/
│   │   │       │   ├── _components/
│   │   │       │   ├── _hooks/
│   │   │       │   └── page.tsx
│   │   │       └── credits/
│   │   │           └── page.tsx
│   │   ├── (auth)/
│   │   │   ├── layout.tsx
│   │   │   ├── login/
│   │   │   │   ├── _components/
│   │   │   │   ├── _hooks/
│   │   │   │   └── page.tsx
│   │   │   ├── register/
│   │   │   │   ├── _components/
│   │   │   │   ├── _hooks/
│   │   │   │   └── page.tsx
│   │   │   └── forgot-password/
│   │   │       ├── _components/
│   │   │       ├── _hooks/
│   │   │       └── page.tsx
│   │   ├── api/
│   │   ├── layout.tsx
│   │   ├── globals.css
│   │   ├── not-found.tsx
│   │   ├── global-error.tsx
│   │   ├── sitemap.ts
│   │   └── robots.ts
│   ├── components/
│   ├── hooks/
│   ├── services/
│   ├── repositories/
│   ├── providers/
│   ├── schemas/
│   ├── types/
│   ├── constants/
│   ├── config/
│   ├── data/
│   └── lib/
├── jobs/
├── scripts/
├── supabase/
├── tests/
├── .env.example
├── .gitignore
├── components.json
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── pnpm-lock.yaml
├── postcss.config.mjs
├── tsconfig.json
└── README.md
```

| Route group | Responsibility |
| --- | --- |
| `(main)` | Common application layout |
| `(home)` | Search-first landing page |
| `(dictionary)` | Dictionary search and word details |
| `(reference)` | Kanji, hiragana and katakana |
| `(sentences)` | Sentence search and analysis |
| `(anime)` | Anime discovery, detail, vocabulary and episodes |
| `(personal)` | Bookmarks and personal vocabulary |
| `(misc)` | Settings and credits |
| `(auth)` | Authentication with a separate nested layout |

For example, `src/app/(main)/(anime)/anime/[id]/page.tsx` maps to `/anime/123`, not `/main/anime/anime/123`. The route groups do not alter paths. Avoid defining two pages resolving to the same URL.

### 15.2. Page-level conventions

```text
route-name/
├── _components/
├── _hooks/
├── _actions/
├── _utils/
├── _types/
├── _schemas/
├── _constants/
├── page.tsx
├── layout.tsx
├── loading.tsx
├── error.tsx
└── not-found.tsx
```

| Folder | Responsibility |
| --- | --- |
| `_components` | Route-specific UI |
| `_hooks` | Route-specific hooks |
| `_actions` | Route-specific Server Actions |
| `_utils` | Local helpers |
| `_types` | Page-specific types |
| `_schemas` | Local validation schemas |
| `_constants` | Local configuration |

Use only the folders and special files that are needed. Keep `page.tsx` focused on routing, metadata, service calls and component composition.

### 15.3. Dictionary search page

```text
dictionary/
├── _components/
│   ├── dictionary-search.tsx
│   ├── dictionary-results.tsx
│   ├── dictionary-result.tsx
│   ├── dictionary-filters.tsx
│   ├── dictionary-pagination.tsx
│   ├── dictionary-suggestions.tsx
│   ├── dictionary-empty-state.tsx
│   └── dictionary-skeleton.tsx
├── _hooks/
│   ├── use-dictionary-search.ts
│   ├── use-dictionary-filters.ts
│   └── use-search-suggestions.ts
├── _utils/
│   └── search-params.ts
├── [id]/
├── page.tsx
├── loading.tsx
└── error.tsx
```

### 15.4. Word detail page

Keep the three tab panels colocated in the word detail route, with shared language components imported from the global component directory.

```text
dictionary/[id]/
├── _components/
│   ├── word-header.tsx
│   ├── word-tabs.tsx
│   ├── word-actions.tsx
│   ├── word-tab/
│   │   ├── word-tab.tsx
│   │   ├── word-summary.tsx
│   │   ├── word-meanings.tsx
│   │   ├── alternative-spellings.tsx
│   │   └── conjugation-table.tsx
│   ├── kanji-tab/
│   │   ├── kanji-tab.tsx
│   │   ├── word-kanji-list.tsx
│   │   └── kanji-compounds-list.tsx
│   └── sentences-tab/
│       ├── sentences-tab.tsx
│       ├── word-sentence-list.tsx
│       └── sentence-filters.tsx
├── _hooks/
│   ├── use-word-details.ts
│   ├── use-word-tab.ts
│   └── use-word-sentences.ts
├── page.tsx
├── loading.tsx
└── not-found.tsx
```

### 15.5. Anime vocabulary page

```text
anime/[id]/vocabulary/
├── _components/
│   ├── vocabulary-header.tsx
│   ├── vocabulary-table.tsx
│   ├── vocabulary-row.tsx
│   ├── vocabulary-toolbar.tsx
│   ├── vocabulary-pagination.tsx
│   ├── filters/
│   │   ├── episode-filter.tsx
│   │   ├── frequency-filter.tsx
│   │   ├── sort-select.tsx
│   │   └── hide-known-toggle.tsx
│   ├── statistics/
│   │   ├── vocabulary-statistics.tsx
│   │   ├── frequency-chart.tsx
│   │   ├── coverage-meter.tsx
│   │   └── coverage-calculator.tsx
│   └── export/
│       ├── export-dialog.tsx
│       ├── export-format-select.tsx
│       └── export-preview.tsx
├── _hooks/
│   ├── use-anime-vocabulary.ts
│   ├── use-vocabulary-filters.ts
│   ├── use-vocabulary-selection.ts
│   ├── use-vocabulary-coverage.ts
│   └── use-vocabulary-export.ts
├── _utils/
│   └── vocabulary-search-params.ts
├── page.tsx
├── loading.tsx
└── error.tsx
```

### 15.6. Shared components

Only components used across routes or feature groups belong here. Keep shadcn primitives distinct from domain UI.

```text
src/components/
├── ui/
│   ├── button.tsx
│   ├── input.tsx
│   ├── card.tsx
│   ├── badge.tsx
│   ├── tabs.tsx
│   ├── dialog.tsx
│   └── dropdown-menu.tsx
├── layout/
│   ├── header.tsx
│   ├── footer.tsx
│   ├── navigation.tsx
│   ├── mobile-navigation.tsx
│   └── page-container.tsx
├── dictionary/
│   ├── word-badges.tsx
│   ├── word-definitions.tsx
│   └── word-link.tsx
├── japanese/
│   ├── furigana.tsx
│   ├── japanese-text.tsx
│   ├── audio-player.tsx
│   ├── pitch-accent.tsx
│   └── frequency-badge.tsx
├── kanji/
│   ├── kanji-card.tsx
│   ├── kanji-details.tsx
│   ├── kanji-readings.tsx
│   ├── kanji-stroke-player.tsx
│   ├── kanji-stroke-grid.tsx
│   └── kanji-components.tsx
├── kana/
│   ├── kana-chart.tsx
│   ├── kana-character.tsx
│   └── kana-details-dialog.tsx
├── sentences/
│   ├── sentence-card.tsx
│   ├── sentence-analysis.tsx
│   └── sentence-token.tsx
└── shared/
    ├── search-input.tsx
    ├── bookmark-button.tsx
    ├── known-word-button.tsx
    ├── copy-button.tsx
    ├── theme-toggle.tsx
    ├── empty-state.tsx
    ├── error-state.tsx
    └── loading-state.tsx
```

For example, furigana is shared by dictionary, sentences and anime vocabulary; the anime export dialog remains local unless reused elsewhere.

### 15.7. Services and repositories

```text
src/
├── services/
│   ├── dictionary/
│   │   ├── dictionary.service.ts
│   │   ├── dictionary-search.service.ts
│   │   └── dictionary-mapper.ts
│   ├── kanji/
│   │   ├── kanji.service.ts
│   │   └── kanji-mapper.ts
│   ├── sentences/
│   │   └── sentences.service.ts
│   ├── pronunciation/
│   │   ├── audio.service.ts
│   │   └── pitch-accent.service.ts
│   ├── text-analysis/
│   │   ├── tokenizer.service.ts
│   │   └── token-mapper.ts
│   ├── anime/
│   │   ├── anime.service.ts
│   │   ├── subtitles.service.ts
│   │   ├── vocabulary-generator.service.ts
│   │   ├── vocabulary-aggregation.service.ts
│   │   ├── coverage.service.ts
│   │   └── generation.service.ts
│   ├── bookmarks/
│   │   └── bookmarks.service.ts
│   ├── vocabulary/
│   │   └── user-vocabulary.service.ts
│   └── export/
│       ├── csv.service.ts
│       └── anki.service.ts
└── repositories/
    ├── dictionary.repository.ts
    ├── kanji.repository.ts
    ├── sentences.repository.ts
    ├── anime.repository.ts
    ├── anime-vocabulary.repository.ts
    ├── bookmarks.repository.ts
    ├── user-vocabulary.repository.ts
    └── generation-jobs.repository.ts
```

| Layer | Responsibility |
| --- | --- |
| Components | Display information |
| Hooks | Manage interactive UI state and fetching |
| Services | Application and domain logic, authorization-aware operations |
| Repositories | Database reads/writes behind stable interfaces |
| External API clients | Third-party communication, validation and normalization |

Services, repositories and API clients must not import pages or route-private components. Keep privileged server modules out of client bundles. Do not create a repository for static data unless there is a concrete need.

### 15.8. Third-party integrations and utilities

```text
src/lib/
├── api/
│   ├── dictionary/
│   │   ├── jisho.client.ts
│   │   └── dictionary.adapter.ts
│   ├── kanji/
│   │   ├── kanji-api.client.ts
│   │   └── kanji.adapter.ts
│   ├── sentences/
│   │   └── tatoeba.client.ts
│   ├── anime/
│   │   ├── anilist.client.ts
│   │   └── jikan.client.ts
│   ├── parsing/
│   │   ├── jpdb.client.ts
│   │   └── tokenizer.adapter.ts
│   ├── subtitles/
│   │   └── subtitle-provider.adapter.ts
│   └── http-client.ts
├── supabase/
│   ├── client.ts
│   ├── server.ts
│   └── admin.ts
├── japanese/
│   ├── kana.ts
│   ├── romaji.ts
│   ├── furigana.ts
│   ├── mora.ts
│   ├── normalize.ts
│   └── pitch-accent.ts
├── auth/
│   └── require-user.ts
├── cache/
│   ├── cache-keys.ts
│   └── cache-tags.ts
├── errors/
│   ├── application-error.ts
│   └── api-error.ts
└── utils.ts
```

Named provider clients are illustrative until the respective API and its permissible use are validated; implement only chosen providers. Never expose admin credentials through the browser client.

### 15.9. Shared hooks, providers, types and configuration

```text
src/
├── hooks/
│   ├── use-debounce.ts
│   ├── use-search-params.ts
│   ├── use-bookmarks.ts
│   ├── use-known-words.ts
│   ├── use-copy-to-clipboard.ts
│   └── use-media-query.ts
├── providers/
│   ├── app-providers.tsx
│   ├── theme-provider.tsx
│   ├── query-provider.tsx
│   └── auth-provider.tsx
├── types/
│   ├── dictionary.types.ts
│   ├── kanji.types.ts
│   ├── kana.types.ts
│   ├── sentence.types.ts
│   ├── anime.types.ts
│   ├── vocabulary.types.ts
│   ├── database.types.ts
│   └── api.types.ts
├── schemas/
│   ├── dictionary.schema.ts
│   ├── kanji.schema.ts
│   ├── sentence.schema.ts
│   ├── anime.schema.ts
│   └── vocabulary.schema.ts
├── constants/
│   ├── routes.ts
│   ├── navigation.ts
│   ├── parts-of-speech.ts
│   └── jlpt-levels.ts
├── config/
│   ├── site.config.ts
│   ├── api.config.ts
│   └── env.ts
└── data/
    ├── hiragana.ts
    ├── katakana.ts
    └── sources.ts
```

### 15.10. API route handlers

```text
src/app/api/
├── dictionary/
│   ├── route.ts
│   └── [id]/
│       ├── route.ts
│       └── sentences/
│           └── route.ts
├── kanji/
│   ├── route.ts
│   └── [character]/
│       └── route.ts
├── sentences/
│   ├── route.ts
│   └── [id]/
│       └── route.ts
├── analyze/
│   └── route.ts
├── bookmarks/
│   └── route.ts
├── vocabulary/
│   ├── [id]/
│   │   └── route.ts
│   └── export/
│       └── route.ts
├── anime/
│   ├── route.ts
│   └── [id]/
│       ├── route.ts
│       ├── subtitles/
│       │   └── route.ts
│       ├── generate/
│       │   └── route.ts
│       ├── vocabulary/
│       │   └── route.ts
│       ├── coverage/
│       │   └── route.ts
│       └── export/
│           └── route.ts
└── jobs/
    └── [id]/
        └── route.ts
```

Route handlers call service functions, validate input, verify authorization where required and translate errors into HTTP responses. Server-rendered pages can call those same service functions directly, without calling their own API endpoints.

### 15.11. Jobs, data imports and tests

```text
japanese-dictionary/
├── jobs/
│   └── anime/
│       ├── generate-vocabulary.job.ts
│       ├── ingest-subtitles.job.ts
│       ├── parse-subtitles.job.ts
│       └── aggregate-vocabulary.job.ts
├── scripts/
│   ├── import-dictionary.ts
│   ├── import-kanji.ts
│   ├── import-sentences.ts
│   ├── import-pitch-accent.ts
│   └── import-frequency.ts
├── supabase/
│   ├── migrations/
│   ├── config.toml
│   └── seed.sql
└── tests/
    ├── unit/
    │   ├── dictionary/
    │   ├── japanese/
    │   ├── sentences/
    │   └── anime/
    ├── integration/
    ├── e2e/
    └── fixtures/
```

Introduce background jobs only during the anime implementation phase.

### 15.12. Architecture rules

1. **Colocation first:** put route-specific components and hooks in their page's private folders.
2. **Promote when reused:** move genuinely shared components/hooks into global directories. Avoid imports between sibling routes' private folders.
3. **Keep pages clean:** page.tsx handles composition, route parameters, server data loading and metadata.
4. **Separate domain logic:** use shared services and repositories rather than embedding business logic in UI.
5. **Server Components by default:** use Client Components for actual interactivity.
6. **Isolate providers:** use adapters and normalized types; never couple UI directly to third-party responses.
7. **Separate anime functionality:** retain a dedicated route group, scoped services and later background jobs, while reusing lexical services.
8. **Consistent naming:** kebab-case filenames, PascalCase component names and camelCase hooks and functions. Use Next.js special filenames exactly.
9. **Do not create empty abstractions:** implement folders, providers, hooks and repositories only as required for the current phase.
10. **Protect secrets and privacy:** server-only dependencies and authenticated writes must stay behind appropriate permission boundaries.


## 16. Database design

### Core principle: one canonical vocabulary identity

Use the JMdict entry identity, or an internal stable ID mapped to JMdict and other source IDs, rather than written text as the unique identity. Preserve spelling/reading/sense restrictions, source revisions and ambiguous parser matches.

### Proposed core tables

| Table | Responsibility and representative fields |
| --- | --- |
| `data_sources` | id, name, version, URL, license, attribution, policy |
| `dictionary_entries` | id, source identity, source revision |
| `word_spellings` | id, entry_id, text, priority tags |
| `word_readings` | id, entry_id, reading, priority and spelling restrictions |
| `word_senses` | id, entry_id, ordinal, glosses, grammar, usage and restrictions |
| `word_kanji` | entry/spelling ID, kanji ID |
| `kanji` | character ID, meanings, readings, grade, strokes, classification |
| `kanji_components` | character, component and radical relationships |
| `word_furigana` | spelling/reading pair, aligned segments, source |
| `word_pitch_accents` | entry/reading, downstep, mora metadata, source |
| `word_frequencies` | entry/form mapping, rank, corpus, version |
| `word_audio` | entry/reading, provider, allowed asset reference, source |
| `sentences` | source sentence ID, language, text, attribution |
| `sentence_translations` | source and target sentence IDs, translation provenance |
| `sentence_tokens` | sentence ID, offsets, surface, reading, resolved entry, parser version |
| `profiles` | auth user ID, display and theme preferences |
| `word_bookmarks` | user ID, entry ID, created_at |
| `kanji_bookmarks` | user ID, character, created_at |
| `sentence_bookmarks` | user ID, sentence ID, created_at |
| `user_vocabulary` | user ID, entry ID, known status, updated_at |
| `vocabulary_lists` | id, owner ID, name |
| `vocabulary_list_words` | list ID, entry ID, added_at |

Represent sense and reading restrictions explicitly, either normalized into junction tables or in a carefully validated source-preserving format. Use database foreign keys for canonical mappings and bookmark/list membership. No character learning progress tables or review scheduling tables.

### Anime tables (later phase)

| Table | Responsibility and representative fields |
| --- | --- |
| `anime` | internal ID, external provider/ID, permitted metadata |
| `anime_episodes` | anime ID, episode key, display number, episode mapping |
| `subtitle_sources` | episode, uploader/access scope, provenance, checksum, status, permitted retention |
| `generation_jobs` | job ID, owner/access scope, state, idempotency key, progress, error, attempts |
| `vocabulary_generations` | version ID, source set, parser/cleanup version, inclusion policy, completion state |
| `parser_entry_mappings` | external dictionary identity, canonical entry, mapping status |
| `episode_vocabulary` | generation, episode, canonical entry/unresolved token ID, occurrence count, first position |
| `anime_vocabulary` | generation, canonical entry/unresolved token ID, summed count, first appearance |
| `word_occurrences` | optional per-token positions/timestamps where permitted; avoid storing raw dialogue unnecessarily |

Unresolved token groups need their own deterministic identity. A database constraint should ensure a vocabulary row references either a canonical entry or unresolved group, not both. Publish a generation only after validating its aggregates and scope.

### Conceptual relationships

```mermaid
erDiagram
    DICTIONARY_ENTRIES ||--o{ WORD_SPELLINGS : has
    DICTIONARY_ENTRIES ||--o{ WORD_READINGS : has
    DICTIONARY_ENTRIES ||--o{ WORD_SENSES : has
    DICTIONARY_ENTRIES ||--o{ WORD_KANJI : contains
    KANJI ||--o{ WORD_KANJI : referenced_by
    DICTIONARY_ENTRIES ||--o{ SENTENCE_TOKENS : may_resolve
    SENTENCES ||--o{ SENTENCE_TOKENS : contains
    PROFILES ||--o{ USER_VOCABULARY : owns
    DICTIONARY_ENTRIES ||--o{ USER_VOCABULARY : status_for
    PROFILES ||--o{ VOCABULARY_LISTS : owns
    VOCABULARY_LISTS ||--o{ VOCABULARY_LIST_WORDS : contains
    DICTIONARY_ENTRIES ||--o{ VOCABULARY_LIST_WORDS : referenced_by
    ANIME ||--o{ ANIME_EPISODES : contains
    ANIME ||--o{ VOCABULARY_GENERATIONS : processed_as
    VOCABULARY_GENERATIONS ||--o{ ANIME_VOCABULARY : aggregates
    ANIME_EPISODES ||--o{ EPISODE_VOCABULARY : contains
    VOCABULARY_GENERATIONS ||--o{ EPISODE_VOCABULARY : versions
    DICTIONARY_ENTRIES o|--o{ ANIME_VOCABULARY : may_resolve
    DICTIONARY_ENTRIES o|--o{ EPISODE_VOCABULARY : may_resolve
```

### Indexing and integrity

- Unique source namespace and source ID constraints on imported entities.
- Indexed normalized spellings and readings; test Japanese search behavior on real data rather than relying solely on English text-search configuration.
- Appropriate indexes for English glosses, kanji components/attributes and sentence lookup. Evaluate trigram or specialized search indexing when needed.
- Composite unique indexes on user/entry pairs, list/entry pairs, job idempotency and generation/episode/vocabulary identity.
- Versioned import staging and atomic publication so failed updates do not corrupt the live dictionary.
- Row Level Security for all private user vocabulary, lists, uploads and jobs.

## 17. Application interfaces

### Unified frontend types (illustrative)

Define app-owned TypeScript types and Zod schemas rather than returning raw provider data to UI components. A suggested dictionary result model:

```ts
type SourceRef = {
  sourceId: string;
  version?: string;
  attribution?: string;
};

type FuriganaSegment = {
  text: string;
  reading?: string;
};

type WordSense = {
  id: string;
  definitions: string[];
  partsOfSpeech: string[];
  tags: string[];
  applicableSpellings?: string[];
  applicableReadings?: string[];
};

type DictionaryEntry = {
  id: string;                  // stable canonical vocabulary identity
  word: string;                // selected written form
  reading: string;             // selected reading
  furigana?: FuriganaSegment[];
  alternativeSpellings: string[];
  alternativeReadings: string[];
  isCommon: boolean | null;
  jlpt?: { level: 1 | 2 | 3 | 4 | 5; estimated: true; source: SourceRef };
  frequency?: { rank: number; corpus: string; source: SourceRef };
  senses: WordSense[];
  kanji: KanjiSummary[];
  pitchAccents?: PitchAccent[];
  audio?: AudioSource[];
  sources: SourceRef[];
};

type KanjiSummary = {
  character: string;
  meanings: string[];
  strokeCount?: number;
};

type PitchAccent = {
  reading: string;
  downstep: number;
  dialect?: string;
  source: SourceRef;
};

type AudioSource = {
  provider: string;
  url?: string;
  kind: "recording" | "tts";
  source: SourceRef;
};

type ExampleSentence = {
  id: string;
  japanese: string;
  translations: { text: string; source: SourceRef }[];
  furigana?: FuriganaSegment[];
  source: SourceRef;
};

type ParsedToken = {
  surface: string;
  start: number;
  end: number;
  reading?: string;
  lemma?: string;
  partsOfSpeech?: string[];
  dictionaryEntryId?: string;
  status: "resolved" | "ambiguous" | "unresolved";
};
```

Define offset units (for example UTF-16 code units within the normalized text) and keep them consistent throughout the application. Validate offsets so the highlighted text exactly matches the token. These types are preliminary and should be refined during schema implementation.

### Proposed API endpoints

Public read endpoints can be implemented as route handlers where client-side data fetching requires them. Server-rendered pages may call the same service functions directly.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/dictionary?q=&page=` | Search vocabulary |
| GET | `/api/dictionary/[id]` | Entry plus permitted enrichment |
| GET | `/api/dictionary/[id]/sentences` | Paginated relevant examples |
| GET | `/api/kanji?q=&radical=&strokes=` | Kanji browse/filter |
| GET | `/api/kanji/[character]` | Kanji data and stroke metadata |
| GET | `/api/sentences?q=&page=` | Example sentence search |
| GET | `/api/sentences/[id]` | Sentence and permitted analysis |
| POST | `/api/analyze` | Tokenize bounded user text |
| GET/POST/DELETE | `/api/bookmarks` | Authenticated saved-item operations |
| PATCH | `/api/vocabulary/[id]` | Set known status |
| POST | `/api/vocabulary/export` | Export permitted selected words |
| GET | `/api/anime?q=` | Anime discovery |
| GET | `/api/anime/[id]` | Metadata and processing availability |
| POST | `/api/anime/[id]/subtitles` | Validated authorized subtitle upload |
| POST | `/api/anime/[id]/generate` | Create or reuse generation job; return job ID |
| GET | `/api/jobs/[id]` | Authorized status and progress |
| GET | `/api/anime/[id]/vocabulary` | Paginated sorted/filtered vocabulary |
| GET | `/api/anime/[id]/coverage` | Personalized corpus-scope metrics |
| POST | `/api/anime/[id]/export` | Export selected words |

Use consistent error structures, bounded parameters, clear HTTP statuses, typed schemas and permission checks. Return partial enrichment with clear availability flags rather than failing the main search if an optional provider fails.

## 18. UI and UX design

### Design direction

The desired visual identity is **minimalistic, modern, editorial and Awwwards-inspired**: confident Japanese typography, carefully composed whitespace, strong contrast and distinctive but restrained art direction.

Prior design exploration included grainy mesh gradients, pixel-art accents, irregular monochrome pixel shapes and contemporary Japanese lettering. Use these as possible brand/landing-page elements, not as visual noise behind dictionary content. Prioritize readable information and fast lookup over decorative animation.

The user's attached search, kanji and sentences screenshots define the required information and interaction concepts. They are references, not a mandate to clone a proprietary interface or adopt its branding or artwork.

### Homepage

- One prominent Japanese/English/romaji search control.
- Concise editorial headline, e.g. "What word comes next?" (placeholder; branding not finalized).
- Easy access to Kanji, Kana, Sentences and Anime.
- Optional recent searches and saved items if useful and privacy-conscious.
- An optional sourced word-of-the-day feature only if it adds value.
- Use branding visuals selectively; avoid unnecessary dashboards or course prompts.

### Dictionary information layout

- Large Japanese word and aligned furigana as the principal entry hierarchy.
- Compact metadata and grammatical labels, not excessive badges.
- Numbered definitions and expandable examples on the main reading column.
- Kanji breakdown/summary adjacent on wider screens; stacked on smaller screens.
- Clearly visible audio, bookmark and overflow actions.
- Three accessible tabs on the detail page: Word, Kanji, Sentences.
- Separate entries with subtle dividers/spacing instead of dense nested cards.
- Search must remain accessible while navigating results.
- Long translations, multiple definitions and kanji readings must wrap naturally.

### Proposed design tokens (not locked)

| Token | Candidate |
| --- | --- |
| Primary background | Warm rice paper #FAF9F6 or neutral white |
| Text / ink | #18181B |
| Accent option | Sakura #E85D75 |
| Secondary semantic accent | Matcha #32957B |
| Additional accent | Indigo #526AC7 |
| Muted neutral | #A1A1AA (adjust contrast on each surface) |
| English UI font | Geist |
| Japanese UI font | Noto Sans JP |
| Optional display serif | Noto Serif JP |
| Icons | Lucide |
| Theme | Light, dark and system |

Use CSS variables and shadcn semantic tokens. Validate contrast rather than assuming these sample colors work for small text. Keep a visually cohesive original design; exact palette, typography, logo and layout are open design decisions.

### shadcn components

| Component | Purpose |
| --- | --- |
| Input / Command | Search and suggestions |
| Button / Tooltip | Audio, bookmark and action feedback |
| Badge | Relevant metadata |
| Tabs | Word/Kanji/Sentences |
| Collapsible / Accordion | Examples, compounds and analysis |
| DropdownMenu | Word and sentence actions |
| Card / Separator | Information grouping |
| Dialog / Sheet | Detail overlays, filters and list selection |
| Slider / Progress | Stroke viewer and anime generation/coverage |
| Table / Pagination | Vocabulary and result lists |
| Skeleton / Alert | Loading and error states |
| Toggle / Select / Checkbox | Display settings and filters |

### Accessibility and responsive behavior

- Keyboard navigable search, tabs, menus and modal controls; visible focus.
- Label icon-only actions and announce asynchronous state changes.
- Use semantic headings, list/table markup and accessible form labels.
- Mark Japanese text with the appropriate language attribute for screen readers.
- Support reduced motion, theme preference, readable type sizes and touch targets.
- Avoid relying on color alone for pitch, known status, matching text or errors.
- Test long Japanese/English mixed text and small screens; avoid horizontal overflow except deliberate scrollable tables.
- Furigana/audio preferences must not remove access to essential word information.

## 19. Performance, security and reliability

### Performance and caching

- Return core dictionary matches first; enrich with local indexed data or batched lookups.
- Lazy-load example sentences, optional audio, detailed kanji and pitch data where appropriate.
- Use pagination and bounded result sizes. For large anime lists, evaluate virtualization only after testing.
- Debounce live suggestions, cancel stale client requests and preserve the submitted query in the URL.
- Cache public data only according to source permissions, with version-aware invalidation.
- Never put per-user known words, private uploads or bookmarks into shared cache entries.
- Use explicit per-source TTLs, timeouts, retry limits and circuit-breaker behavior.
- Optimize fonts and permitted imagery; loading decorative visuals must not block search.
- Measure latency with representative data before setting numerical service-level objectives.

### Security and privacy

- Keep API keys, database service credentials and worker secrets server-side. Never place secrets in NEXT_PUBLIC_* variables or commit private .env files.
- Validate API inputs, route IDs, upload sizes, content types and parser responses with schemas.
- Authorize every mutation and private read. Apply Supabase RLS to profiles, bookmarks, lists, user vocabulary, uploaded subtitles and private jobs.
- For automatic subtitle acquisition, use a strict provider allowlist, validate redirects and prevent server-side request forgery. Do not fetch arbitrary user-supplied URLs.
- Sanitize external SVG and text annotations. Treat subtitle text and API content as untrusted; do not inject executable markup.
- Rate-limit expensive parsing and generation, cap per-request text, per-user file sizes, concurrent jobs and daily usage; determine initial thresholds during testing.
- Use private storage and expiring authorized access when necessary. Implement deletion, retention and logging policies.
- Validate data export and neutralize spreadsheet formulas; do not leak other users' content or unauthorized media.
- Log operational metadata, not unnecessary private search text, full uploaded scripts or credentials.
- Offer account deletion and user-data removal before any public account-based release.

### Reliability

- Core dictionary remains usable if optional audio, pitch, example or anime services fail.
- Distinguish no results from unavailable provider data, network failures and permission problems.
- Use retryable errors, bounded retries, structured job failure reasons and actionable UI.
- Preserve partial anime results with visible missing-episode information.
- Monitor request latency, provider errors, import status, generation failures, queue length and processing costs without unnecessary personal data.
- Prefer deterministic/versioned transformations over loosely documented heuristics.

## 20. Testing and quality

### Unit tests

- Japanese input normalization, kana/romaji conversion and search ranking.
- Dictionary provider response validation and stable ID mapping.
- Reading/spelling/sense restrictions, furigana fallback and kana-only entries.
- Mora parsing and pitch downstep rendering, including alternate patterns.
- Kanji component/compound link construction and stroke path handling.
- Sentence offsets, unknown token handling and inflection normalization.
- SRT/ASS parsing, encoding, markup removal, deduplication and episode mapping.
- Frequency aggregation, chronology and coverage with zero tokens, unresolved terms and known-word overlap.
- CSV/TSV escaping, Unicode and malicious formula-like cells.

### Integration tests

- Dictionary query and detail lookup against a small licensed fixture set.
- Import consistency, idempotency, index behavior and source attribution.
- Provider timeout, malformed response, rate-limit and partial enrichment behaviors.
- Authentication and row-level access isolation between two test accounts.
- Bookmark and known-status round trips.
- Anime private upload, job creation, retry, duplicate request and partial publication.
- Export selection matches filter state and permitted dataset scope.

### End-to-end tests

1. Search 小麦, こむぎ, komugi and wheat; verify relevant results and lexical fields from fixtures.
2. Open a word, navigate all three tabs and verify browser back/forward.
3. Open constituent kanji, show readings/meanings and operate the stroke step viewer.
4. Browse both kana reference pages, including modified sounds.
5. Search an example sentence, expand analysis and follow a token to the dictionary.
6. Save a word, mark it known, refresh and verify persistence.
7. Test responsive layout, keyboard access, reduced motion and themes.
8. With a permitted anime fixture, generate vocabulary, check job status, sort all three ways, filter episode and hide known words.
9. Verify counts/coverage against manually calculated sample data.
10. Export the selected vocabulary and import it into Anki during release validation.

### Quality gates

Before each release:

- Lint, typecheck, unit/integration tests and production build pass.
- Manually inspect desktop and mobile layouts with long entries.
- Verify language facts against source data; never populate real-looking fixtures without clear labels.
- Confirm provenance and license/attribution obligations for the sources actually used.
- Check privacy isolation, abuse limits and no leaked credentials.
- Do not ship placeholder buttons that imply functional audio, export or generation when those features are not implemented.

## 21. Development roadmap

The roadmap below represents dependencies and priorities, not a calendar commitment. Deliver vertical slices whenever possible (data → service → UI → tests). Work on the dictionary first; perform limited anime feasibility research in parallel only when useful, without expanding the initial scope.

### Release 1 — Core Japanese Dictionary

#### Phase 1 — Foundation

- [ ] Initialize Next.js App Router with strict TypeScript.
- [ ] Set up Tailwind CSS, shadcn/ui, linting, formatting and lockfile.
- [ ] Create route groups, route-local private folders, shared-layer structure, env template and validation as needed.
- [ ] Set up fonts, semantic design tokens, theme and responsive navigation.
- [ ] Build search-first homepage and basic route shells.
- [ ] Establish provider/source registry and credits page.
- [ ] Add basic test/build commands and CI.

**Exit:** Application builds, main routes render, navigation works on desktop/mobile and no secrets are committed.

#### Phase 2 — Word search foundation

- [ ] Evaluate word API/dataset and legal use; select initial provider.
- [ ] Implement service adapter, normalized result types and search normalization.
- [ ] Support Japanese, kana, romaji and English lookup.
- [ ] Implement relevance, pagination, URL state, loading, no-results and failure states.
- [ ] Build rich result component: word, reading, grammatical tags, numbered definitions, available metadata.
- [ ] Add basic stable word detail navigation.

**Exit:** Reliable search works with representative terms, core data is accurate and provider failure is recoverable.

#### Phase 3 — Word details and data enrichment

- [ ] Build persistent word header and Word/Kanji/Sentences tabs.
- [ ] Preserve alternate forms, readings, sense restrictions and stable IDs.
- [ ] Add native ruby furigana with correct fallback.
- [ ] Add available common, estimated JLPT and frequency metadata with provenance.
- [ ] Add relevant action controls only as functionality becomes available.
- [ ] Start local JMdict import/search if not already done.

**Exit:** Word pages work via stable shared URLs, show core lexical information and distinguish unavailable data.

#### Phase 4 — Kanji reference

- [ ] Select/import kanji data and create `/kanji` search.
- [ ] Add detailed individual kanji pages.
- [ ] Add clickable kanji cards to word results and full reference cards to the Kanji tab.
- [ ] Implement grade, radical, stroke count and other supported filters.
- [ ] Add related compounds, readings and components.
- [ ] Integrate licensed stroke source and informational player.

**Exit:** Each constituent character can be opened from word results or tabs and displays accurate reference information. No learning or writing practice.

#### Phase 5 — Kana reference

- [ ] Create validated local hiragana/katakana and modified-sound data.
- [ ] Build reusable reference chart and character information panel.
- [ ] Show romaji, matching-script form and dictionary-linked examples.
- [ ] Integrate available pronunciation and stroke references.

**Exit:** Both reference pages contain complete basic charts and relevant sound combinations, with no course mechanics.

#### Phase 6 — Pronunciation and pitch accent

- [ ] Validate an audio source or clearly labelled TTS fallback.
- [ ] Build reusable audio player with failure states.
- [ ] Integrate licensed pitch dataset and render correct mora/downstep patterns.
- [ ] Add pronunciation and pitch data to search, word and kana reference where relevant.

**Exit:** Supported word variants play the correct available audio and display source-backed pitch patterns; unavailable data is not fabricated.

#### Phase 7 — Sentences and analysis

- [ ] Integrate licensed bilingual example corpus.
- [ ] Implement standalone sentence search and detail pages.
- [ ] Add relevant inline examples and Word → Sentences tab.
- [ ] Prototype tokenizer, canonical ID mapping and unresolved-token behavior.
- [ ] Add expandable analysis, furigana and dictionary links.
- [ ] Add source attribution for each sentence and translation.

**Exit:** Users can search sentences and inspect their component vocabulary; reused text-analysis service is validated for the anime POC.

### Release 2 — Personal vocabulary

#### Phase 8 — Accounts and bookmarks

- [ ] Configure Supabase Auth and PostgreSQL migrations.
- [ ] Implement RLS and test access with separate accounts.
- [ ] Add word, kanji and sentence bookmarks.
- [ ] Implement simple known-word tracking and lightweight lists.
- [ ] Create Anki-compatible CSV/TSV export for personal words.
- [ ] Add profile preferences and privacy/deletion controls.

**Exit:** Guest lookups remain available, authenticated users can synchronize their own saved content and no user can access another user's private data.

### Release 3 — Anime Vocabulary Explorer

#### Phase 9 — Follow A1–A5 from section 12

- [ ] A1: Anime search and identity mapping.
- [ ] A2: Rights-verified subtitle ingestion with initial manual-upload fallback.
- [ ] A3: Parser POC, versioned job infrastructure and vocabulary aggregation.
- [ ] A4: Study views, filters, known words and export.
- [ ] A5: Coverage statistics and optional difficulty estimates.
- [ ] Test partial availability, duplicate requests, rights scopes, limits and failure recovery.

**Exit:** At least one rights-cleared anime/episode corpus is processed end-to-end with verified counts, reliable status and working export. Unsupported shows are identified honestly.

### Phase 10 — Polish and release hardening

- [ ] Refine original visual design, accessibility and responsiveness.
- [ ] Audit source attribution and licensing, check account controls and upload privacy.
- [ ] Profile search and anime job costs; optimize indexes and caching.
- [ ] Complete automated testing and manual validation.
- [ ] Configure deployment, monitoring and backup/restore procedures.
- [ ] Document operational limits and known issues.

**Exit:** Production build and quality gates pass, release scope is clearly documented, and all advertised features are functional.

### Recommended immediate next step

Start Phase 1 only: initialize the framework, implement the visual shell and prove a word search through one approved data adapter. Then build a reusable result component for 小麦 before expanding the reference pages. Do not build the anime queue, account dashboard or speculative extras in the first implementation pass.

## 22. Development and deployment

The following is a planned workflow for the future repository. Commands are examples and are not currently runnable in a completed project; initialization, scripts and environment values must be added first.

### Prerequisites

- A supported Node.js LTS release compatible with the selected Next.js version.
- pnpm and Git.
- Supabase project or local PostgreSQL setup when persistence begins.
- Optional provider credentials after choosing and validating sources.
- Background-job runtime only when anime processing begins.

### Planned local commands

```bash
pnpm install
pnpm dev
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
pnpm start
```

Define the corresponding package scripts during project setup. Database migrations, imports and licensed fixtures should be added with documented commands in the implementation phase.

### Environment template (illustrative)

```dotenv
# Public application URL and Supabase client configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=

# Server-only credentials (only if required by selected integrations)
SUPABASE_SERVICE_ROLE_KEY=
DATABASE_URL=
JPDB_API_KEY=
ANIME_API_PROVIDER=
# Background-job credentials depend on the chosen service
```

Use the selected SDK's current credential naming and deployment instructions. Do not require optional anime variables for a dictionary-only build. Validate environment values at runtime and keep real .env.local files out of Git.

### Deployment plan

- Deploy Next.js using Vercel or an equivalent supported platform.
- Configure managed Postgres/Supabase separately.
- Use preview environments with non-production data and keys.
- Deploy long-running jobs independently of web request duration limits.
- Use reviewed migrations and versioned data imports.
- Configure source quotas, job spend limits, metrics and error alerts.
- Back up user data and rehearse restore procedures.

## 23. Open decisions and risks

### Confirmed product requirements

- Next.js, Tailwind CSS and shadcn/ui.
- Route-colocated architecture with page-local `_components` and `_hooks`, dedicated route groups including `(anime)`, and reusable shared services.
- Rich dictionary result information based on supplied visual references.
- Word detail with information about words, constituent kanji and sentences.
- Informational kanji, hiragana and katakana references — no writing-system courses or exercises.
- Sentences section and contextual word information.
- Separate anime roadmap with metadata, subtitle parsing, sorting, statistics, known-word filtering and export.

### Proposed decisions still to confirm

| Decision | Recommendation / next action |
| --- | --- |
| Brand name, logo, exact design | Keep a working title; develop an original editorial visual identity and test light/dark layouts |
| Language | English UI and English dictionary glosses initially; localization later if needed |
| Persistence | Supabase/PostgreSQL; validate cost, schema and hosting |
| Core vocabulary source | Import JMdict for long-term identity; start with an approved prototype adapter if useful |
| Furigana | JmdictFurigana or suitable alternative after a coverage test |
| Sentences | Licensed Tatoeba-compatible corpus; confirm individual attribution and search relevance |
| Pitch and audio | Validate available source rights and accuracy; show unavailable states or labelled TTS |
| Global ranking and JLPT | Pick versioned sources and document methodology; JLPT labels are estimates |
| Anime metadata | Choose AniList or Jikan after reviewing permitted use and identity mapping |
| Subtitle automation | Verify authorized source access; manual authorized upload is the initial fallback |
| Anime tokenizer | Test jpdb API vs a local alternative for language accuracy, cost and permitted caching |
| Background jobs | Select worker/job service based on runtime, throughput and budget |
| APKG | Defer until CSV/TSV exports function reliably |
| Corpus statistics | Finalize inclusion/exclusion policy before publishing anime coverage |
| User vocabulary | Keep lightweight known status; decide whether lists need additional labels |
| Deployment | Confirm Vercel/Supabase or equivalent before public release |

### Main risks and mitigation

| Risk | Mitigation |
| --- | --- |
| Too many APIs per lookup | Local imports, batched enrichment and lazy secondary data |
| External API changes | Provider adapters, validated schemas, source monitoring and replaceable integrations |
| Poor Japanese search / segmentation | Representative tests, source-aware normalization, exact-match ranking and unresolved-token handling |
| Misleading JLPT or frequency | Label corpus and estimates; never fabricate unavailable metadata |
| Incorrect kanji/furigana/audio | Preserve source spelling and reading restrictions; use trustworthy assets and clearly signal uncertainty |
| Subtitle rights or missing files | Authorized sourcing only, honest unavailable states, private upload fallback and rights-aware caching |
| Parser cost or limits | POC before scaling, quotas, asynchronous batches, retry policy, local fallback |
| Duplicate anime seasons/jobs | Namespaced identity, explicit episode mapping and deterministic generation keys |
| Misleading coverage | Define denominator, disclose partial corpora and distinguish word coverage from comprehension |
| Scope creep | Keep courses, quizzes, handwriting practice and review scheduling out of scope |
| Inaccessible visual effects | Reserve textures and animation for branding; prioritize contrast, legibility, keyboard and reduced motion |

## 24. Implementation principles

Use this README as the project specification when requesting code, design or architecture work.

1. Implement only the agreed feature or current phase; ask before materially expanding scope.
2. Preserve the requested stack and approved route-colocated architecture (section 15). Use page-local private folders, route groups and shared services; explain substantial deviations.
3. Treat the dictionary as a reference tool. Do not reintroduce courses, quizzes, writing exercises, mastery tracking or a spaced-repetition dashboard.
4. Use original, consistent UI design and the screenshots' information requirements, not an exact clone of a different application's proprietary presentation.
5. Prefer real, attributed Japanese data. Never invent dictionary definitions, audio providers, pitch patterns, JLPT levels, frequency ranks or anime statistics to make an unfinished UI look complete.
6. Keep guest reference lookup fast, accessible and fully functional.
7. Share canonical vocabulary identity, tokenization and presentation components across relevant features.
8. Verify actual provider behavior, rights, schemas and limits before integration. Keep unverified candidates replaceable.
9. Protect private user data and never expose secrets in frontend code.
10. Include loading, empty, unavailable and error states; test changes against representative examples.
11. Keep anime processing asynchronous and rights-aware. Do not promise universal subtitle availability.
12. Update this document when the product owner approves a scope/architecture change. Label new suggestions as proposals rather than quietly converting them into requirements.

---

**Current project status:** Planning complete for the initial product scope. No implementation is assumed. The first development milestone is the Next.js foundation and a functioning dictionary search/result vertical slice. The anime explorer remains a separately scheduled feature that builds on the same canonical language data.
