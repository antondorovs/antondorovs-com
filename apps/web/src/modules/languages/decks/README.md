# Vocabulary

Ankenning vocabulary by Phil Filippak, https://github.com/xenohunter/ankenning.
Source revision: b6d991cc3b35e4d1752d9f4c37940001c3887fff.
The five adapted JSON decks are licensed [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

The import preserves the source order of frequency bands and themes. It joins each target language to Russian by concept ID, omits the adult module and duplicated pairs, adds definite articles where supplied or inferred, removes Russian stress marks and transliterates Serbian to Latin. Chinese readings are preserved from the source. The source vocabulary was initially machine drafted and is being reviewed by its maintainers.

To regenerate, run `node apps/web/scripts/import-ankenning.mjs PATH_TO_ANKENNING_CHECKOUT` from the repository root.
