# Vocabulary

Ankenning vocabulary by Phil Filippak, https://github.com/xenohunter/ankenning.
Source revision: b6d991cc3b35e4d1752d9f4c37940001c3887fff.
The five adapted JSON decks are licensed [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

`partsOfSpeech.json` is a separate adaptation of the Ankenning concept tags (`data/concepts/*.json`, field `pos`, revision above). Each ID maps to a shared tag or a per-course object where the target forms differ, e.g. French *avoir faim* and Serbian *gladan*. Missing entries and null values omit the hint. Review these annotations separately after importing new senses or changing target forms.

The import preserves the source order of frequency bands and themes. It joins each target language to Russian by concept ID, omits the adult module and duplicated pairs, adds definite articles where supplied or inferred, removes Russian stress marks and transliterates Serbian to Latin. Chinese readings are preserved from the source. The source vocabulary was initially machine drafted and is being reviewed by its maintainers.

To regenerate, run `node apps/web/scripts/import-ankenning.mjs PATH_TO_ANKENNING_CHECKOUT` from the repository root.

The adapted decks include definitions, usage examples, Russian example translations where the source pairs align, and French IPA. Original word pronunciation is repacked into byte-addressable MP3 files. The optional context tracks are synthesized from the lesson text with eSpeak NG (Spellophone 0.2.1) and LAME through FFmpeg, using the Windows `@ffmpeg-installer/win32-x64` binary. Run `node apps/web/scripts/generate-language-context.mjs PATH_TO_TOOL_NODE_MODULES` after changing a vocabulary deck to rebuild the fallback audio and the indexes for the separate definition and example clips. The speech tools are needed only to regenerate these assets.

## Local voice preview

From `apps/web`, run `npm run voices:setup`, then start `npm run dev:voices`. The word, definition and example clips are synthesized locally for all six languages. Setup downloads the models and runtime into the ignored `node_modules/.trainer-voices` directory.

English uses [Piper Joe](https://huggingface.co/csukuangfj/vits-piper-en_US-joe-medium) for American English. French uses [Piper SIWIS](https://huggingface.co/csukuangfj/vits-piper-fr_FR-siwis-medium), based on the [SIWIS French Speech Synthesis Database](https://datashare.ed.ac.uk/handle/10283/2353) under CC BY 4.0. Serbian uses [Piper Marko by phantom9623](https://huggingface.co/phantom9623/piper-serbian-tts) under the MIT license.

Spanish uses [Piper DaveFX](https://huggingface.co/csukuangfj/vits-piper-es_ES-davefx-medium) for Spanish as spoken in Spain. German uses [Piper Thorsten](https://huggingface.co/csukuangfj/vits-piper-de_DE-thorsten-medium), and Mandarin uses [Piper Huayan](https://huggingface.co/csukuangfj/vits-piper-zh_CN-huayan-medium). The Huayan model card lists the training dataset license as unknown.

Setup adds the model metadata and phoneme IDs required by sherpa-onnx for Marko. The preview inserts a 200 ms pause between sentences and between the word, definition and example during autoplay. The Marko and DaveFX profiles attenuate the resonant bands measured in each voice. Marko's processing also suppresses noise in quiet gaps and matches the level of active speech to the other voices.

The second voice in each language is [Amy](https://huggingface.co/csukuangfj/vits-piper-en_US-amy-medium) for English, [Pierre](https://huggingface.co/csukuangfj/vits-piper-fr_FR-upmc-medium) for French, [Dragana](https://huggingface.co/wozymandias/vidim-voice-sr-dragana) for Serbian, [the female Sharvard speaker](https://huggingface.co/csukuangfj/vits-piper-es_ES-sharvard-medium) for Spanish, [Dii](https://huggingface.co/csukuangfj/vits-piper-de_DE-dii-high) for German and [Fanchen](https://huggingface.co/csukuangfj/vits-zh-hf-fanchen-wnj) for Mandarin. Combo mode changes the voice as the learner advances. Grammar audio uses the same preference and replaces each unanswered blank with a pause.

On the Timeweb Dev site, install a Node 22 runtime under `.trainer-runtime/node` and stage the worker's repository under `.trainer-voice-release`, alongside `public_html`. Run `npm run voices:setup --prefix .trainer-voice-release/apps/web` with that Node runtime on PATH. The Dev build sets `VITE_DEV_TRAINER_VOICES=1`. Its PHP endpoint runs the worker on demand and caches completed clips privately under `.trainer-audio-cache`. Apply account migration `013_language_course_preferences.sql` and `014_course_autoplay.sql` before publishing the account API.

Both Dev and production builds use static recordings. Only Dev uses the PHP renderer as a fallback. Production falls back to existing clips or browser speech if necessary. Apply migration `013_language_course_preferences.sql` and `014_course_autoplay.sql` on each site before publishing the updated account API.

Build grammar recordings before deploying grammar changes. From `apps/web`, run `node scripts/build-grammar-audio.mjs LANGUAGE VOICE OUTPUT_DIR` for each of the six courses and both voices. FFmpeg with libmp3lame must be on PATH or set through `TRAINER_FFMPEG`. The generator accepts optional 1-based shard number and shard count arguments. Publish the generated language directories under `public_html/grammar-audio/v1` before switching the frontend. If existing exercise text or voice processing changes, publish the recordings under a new revision and update the frontend URL to avoid cached copies.

Build vocabulary recordings from `apps/web` with `node scripts/build-vocabulary-audio.mjs LANGUAGE VOICE OUTPUT_DIR [SHARD SHARD_COUNT]` using the same encoder and voice setup. Run it for each course and both voices. Each `LANGUAGE/VOICE/CARD_ID.bin` file contains a VOC1 header, two little-endian 32-bit offsets to the definition and example, then three independently decodable MP3s in word, definition and example order. The browser preloads the current card and the next card, reuses decoded audio for each speaker button and schedules autoplay on the audio clock. Publish the complete tree under `public_html/vocabulary-audio/v1` on each site before activating the build. Bump the URL revision if existing recordings change. Keep the runtime, private cache and database configuration outside the public tree.
