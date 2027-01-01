# Next.js template

This is a Next.js template with shadcn/ui.

## Adding components

To add components to your app, run the following command:

```bash
npx shadcn@latest add button
```

This will place the ui components in the `components` directory.

## Using components

To use the components in your app, import them as follows:

```tsx
import { Button } from "@/components/ui/button";
```

## Dictionary search

Run `npm run dev` and open `/dictionary?q=wheat`. Search results are server-rendered. The search service uses a provider adapter so the vocabulary source can change independently of the UI.

- [Jisho](https://jisho.org/about) provides vocabulary through its public, undocumented word-search endpoint. Shiori revalidates successful vocabulary responses every five minutes. The endpoint currently supplies pages of up to 20 results without a global total or a next-page flag. Shiori offers a next page after a full provider response. Category counts and common-word, JLPT, and part-of-speech filters apply to each returned page. Applying filters starts at page 1. JLPT levels are estimates.
- [KanjiAPI](https://kanjiapi.dev/) provides KANJIDIC2 data. Shiori deduplicates characters within a batch and revalidates successful responses daily. The [EDRDG license](https://www.edrdg.org/edrdg/licence.html) covers JMdict, JMnedict and KANJIDIC2.
- [JmdictFurigana](https://github.com/Doublevil/JmdictFurigana) provides split word readings. See the [furigana data notice](src/data/furigana/NOTICE.md) for the release, transformation, and license. Other entries use the full reading or the reading aligned to unambiguous kana anchors.
- [Tatoeba](https://api.tatoeba.org/) provides examples when expanded, with individual sentence and translation credits. Shiori uses approved examples with direct English translations and displays reviewed furigana when it reconstructs the original sentence.
- Pronunciation uses exact written-form and reading matches from the [Tofugu and WaniKani audio collection](https://github.com/tofugu/japanese-vocabulary-pronunciation-audio). A Japanese browser voice is offered when available and labeled synthesized. [Kanji Alive](https://github.com/kanjialive/kanji-data-media/tree/master/examples-audio) publishes licensed example-word recordings in archives and is a candidate for additional coverage. See the [recording notice](src/data/pronunciation/NOTICE.md) for attribution. Word links open the dedicated entry page. Account and bookmark controls are disabled.
- Pitch accent and corpus frequency fields are reserved for later integration. [Kanjium](https://github.com/mifunetoshiro/kanjium) is a pitch accent candidate with source-specific attribution. [TUBELEX](https://github.com/adno/tubelex) provides corpus-specific frequency data that would need a labeled matching method for dictionary entries.

The providers have no published numeric rates for the endpoints used here. The HTTP client bounds retries, honors short `Retry-After` delays, and reports rate limits and provider failures in context.

## Word details and kanji practice

Open a dictionary result and use the Word, Kanji and Sentences tabs. The tab is stored in the URL. The Kanji tab offers stroke playback and local handwriting practice for forms with verified KanjiVG paths. Available demonstrations are loaded on demand from the published Kanji Alive media catalog. Set `KANJI_ALIVE_API_KEY` on the server to also use the RapidAPI detail endpoint.

See the [KanjiVG notice](src/data/kanjivg/NOTICE.md) and [supplemental kanji data notice](src/data/kanji-reference/NOTICE.md) for dataset versions, attribution and import instructions. Tatoeba examples are filtered to forms that match Japanese word boundaries. Cursor pagination shows additional provider pages when available.
