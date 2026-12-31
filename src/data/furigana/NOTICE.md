# Word furigana data

The compressed lookup table derives from [JmdictFurigana 2.3.1+2026-11-25](https://github.com/Doublevil/JmdictFurigana/releases/tag/2.3.1%2B2026-11-25) by Doublevil and contributors. JmdictFurigana aligns readings from JMdict, the property of the Electronic Dictionary Research and Development Group. The derived lookup table is available under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) in accordance with the [EDRDG license](https://www.edrdg.org/edrdg/licence.html).

Shiori reformats the release JSON as a gzip-compressed JSON object keyed by written form, a tab, and reading. Each value contains ordered pairs of surface text and reading, with null for unannotated text. It retains entries with at least two annotated segments and excludes ambiguous duplicate pairs and entries whose segments fail to reconstruct the written form.
