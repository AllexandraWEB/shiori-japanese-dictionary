# Shiori Japanese Dictionary

Shiori is a Japanese–English dictionary. Search for a word to see its reading, definitions, and the kanji it contains. You can play available pronunciation and expand example sentences on a result. The app uses Next.js 16 App Router, React, TypeScript, Tailwind CSS, and shadcn/ui.

This guide describes the app as implemented. The [product specification](Documentation.md) covers the broader roadmap, including the Anime Vocabulary Explorer, kana reference pages, and personal vocabulary features.

## Run locally

Use Node.js 20.9 or later and npm. From the repository root:

```bash
npm ci
npm run dev
```

Open [Shiori](http://localhost:3000) or go straight to [a search for 小麦](http://localhost:3000/dictionary?q=%E5%B0%8F%E9%BA%A6). The current dictionary needs no API keys, database setup, or environment file. Live lookups need internet access from the Next.js server. Recorded pronunciation also needs internet access from the browser.

Run `npm run lint` and `npm run typecheck` to check changes. Use `npm run build` for a production build and `npm start` to serve that build.

## Follow one search from start to finish

1. **Find the word.** When you submit `小麦` (wheat), the browser navigates to `/dictionary?q=小麦`. The Next.js server asks Jisho for matching vocabulary and renders the result page. Jisho supplies the spelling, reading, English meanings, and grammatical labels. For a convertible rōmaji query such as `komugi`, Shiori tries the original text first and falls back to kana if that search returns no entries.
2. **Show the reading above the word.** Jisho supplies the reading as a whole, such as `こむぎ`. Shiori checks its bundled JmdictFurigana table for a split reading for multi-kanji words. If an alignment is unavailable, the app uses a grouped reading or aligns it where the written kana give clear boundaries.
3. **Explain the individual kanji.** Shiori pulls out `小` and `麦` and asks KanjiAPI about each distinct character. The same response can feed several cards on a results page. Vocabulary can appear while the character details load. Select a character to open its preview with meanings, Japanese readings, and stroke count.
4. **Play pronunciation.** The server looks for the full spelling and reading together in a bundled catalog. A match adds a Tofugu / WaniKani play button. Clicking it plays the original MP3 from the collection’s pinned GitHub revision directly in the browser. The browser also offers a separate **Synthesized** button if it has a Japanese speech synthesis voice. Availability can vary by device. See the [pronunciation notice](../src/data/pronunciation/NOTICE.md).
5. **See the word in a sentence.** When you expand the examples, the browser asks Shiori’s sentence endpoint. The server queries Tatoeba and keeps up to three approved Japanese sentences containing the written word, each with a direct, approved English translation and supported licenses. The UI shows credits for both sentences and displays reviewed furigana when it can reconstruct the original Japanese text.

## API and data reference

| Feature | Request or data source | Fetch revalidation |
| --- | --- | --- |
| Vocabulary and suggestions | Next.js server → `GET https://jisho.org/api/v1/search/words?keyword=…`. Subsequent pages add `page`. | 5 minutes |
| Kanji cards and previews | Next.js server → `GET https://kanjiapi.dev/v1/kanji/{character}` for KANJIDIC2 data. | 24 hours |
| Example sentences | Next.js server → `GET https://api.tatoeba.org/v1/sentences`, with Japanese search, English translations, and transcriptions. | 1 hour |
| Word furigana | Server reads a bundled gzip-compressed [JmdictFurigana lookup table](../src/data/furigana/NOTICE.md). | Bundled with app |
| Recorded pronunciation | Server reads a bundled catalog. Browser fetches the matching MP3 on playback. | Catalog bundled with app |
| Synthesized pronunciation | Browser Web Speech API uses an available Japanese voice. | Browser-managed |

The revalidation intervals are the values configured on the server’s provider fetches. Zod schemas validate upstream JSON before the app uses it. The shared HTTP client sets a 3.5-second fetch timeout per attempt and allows at most one retry for eligible failures. Kanji enrichment runs up to five lookups at once within a shared six-second deadline. If a character lookup fails, its card can still show the character. Failed sentence lookups show an error in the example panel.

### Shiori’s browser-facing JSON endpoints

| Route | Used by | Response |
| --- | --- | --- |
| `GET /api/dictionary/suggestions?q=…` | Search box while typing | `{ suggestions: [{ id, word, reading, gloss }] }` with up to six items. An empty or oversized query returns an empty list. If all provider lookups fail, the route returns 503 with an empty list. |
| `GET /api/dictionary/sentences?word=…` | Expanded examples | `{ sentences: [...] }` with text, translation, and credits. An invalid query returns 400. Provider rate limits return 429 and other failures return 503. |

Both endpoints cap normalized input at 100 characters. The sentence endpoint requires at least one Han, hiragana, or katakana character.

### Pages

| Route | Purpose |
| --- | --- |
| `/` | Search-focused homepage |
| `/dictionary?q=…` | Server-rendered word, phrase, and kanji results with page-level filters |
| `/dictionary/[id]` | Compact word preview for a `jisho:<slug>` ID. The server searches Jisho and matches the entry ID. Add `?tab=sentences` to open examples. |
| `/kanji/[character]` | Preview for a single kanji |

Jisho pagination has no global total in the response used by Shiori. The app offers **Next** after a provider page with at least 20 items. Category counts and common-word, estimated JLPT, and part-of-speech filters apply to the current page.

## Where to find the code

| Location | Responsibility |
| --- | --- |
| [`src/app`](../src/app) | App Router pages, page-specific components, and JSON route handlers |
| [`src/services`](../src/services) | Dictionary search and mapping, kanji enrichment, sentence selection |
| [`src/lib/api`](../src/lib/api) | Provider clients and shared HTTP behavior |
| [`src/schemas`](../src/schemas) and [`src/types`](../src/types) | Provider response validation and app data models |
| [`src/lib/japanese`](../src/lib/japanese) | Query normalization, kana conversion, furigana, and pronunciation lookup |
| [`src/components`](../src/components) | Shared UI, including search, furigana, kanji cards, and the audio player |
| [`src/data`](../src/data) | Bundled lookup tables and their source and license notices |

For a quick manual check, search for [wheat](http://localhost:3000/dictionary?q=wheat), open the `小麦` result, click a kanji card, and expand examples. Try the audio controls if available. This walkthrough exercises the external vocabulary, kanji, and sentence providers as well as the browser-side features.
