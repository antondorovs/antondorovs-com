# Vocabulary

Ankenning vocabulary by Phil Filippak, https://github.com/xenohunter/ankenning.
Source revision: b6d991cc3b35e4d1752d9f4c37940001c3887fff.
The five adapted JSON decks are licensed [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

The import preserves the source order of frequency bands and themes. It joins each target language to Russian by concept ID, omits the adult module and duplicated pairs, adds definite articles where supplied or inferred, removes Russian stress marks and transliterates Serbian to Latin. Chinese readings are preserved from the source. The source vocabulary was initially machine drafted and is being reviewed by its maintainers.

To regenerate, run `node apps/web/scripts/import-ankenning.mjs PATH_TO_ANKENNING_CHECKOUT` from the repository root.

The adapted decks include definitions, usage examples, Russian example translations where the source pairs align, and French IPA. Original word pronunciation is repacked into byte-addressable MP3 files. The optional context tracks are synthesized from the lesson text with eSpeak NG (Spellophone 0.2.1) and LAME through FFmpeg, using the Windows `@ffmpeg-installer/win32-x64` binary. Run `node apps/web/scripts/generate-language-context.mjs PATH_TO_TOOL_NODE_MODULES` after changing a vocabulary deck to rebuild the fallback audio and the indexes for the separate definition and example clips. The speech tools are needed only to regenerate these assets.
