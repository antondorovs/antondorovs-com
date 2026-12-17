export const sentencePauseMs = 200;
export const grammarGapMs = 360;
export const vocabularySpeechLocales = { en: 'en-US', fr: 'fr-FR', sr: 'sr-Latn', es: 'es-ES', de: 'de-DE', zh: 'zh-CN' };

const titleAbbreviations = /\b(?:Dr|Mr|Mrs|Ms|Prof|Sr|Sra|Mme)\.$/i;

export function grammarPromptParts(task) {
  return task.prompt.split('___').map(part => /\p{L}|\p{N}/u.test(part) ? part.trim() : '');
}

export function spokenSentences(text, language) {
  if (typeof Intl.Segmenter !== 'function') return [text];
  const segmenter = new Intl.Segmenter(language, { granularity: 'sentence' });
  const sentences = [];
  for (const { segment } of segmenter.segment(text)) {
    const sentence = segment.trim();
    if (!sentence) continue;
    const last = sentences.length - 1;
    if (last >= 0 && titleAbbreviations.test(sentences[last])) {
      sentences[last] += ' ' + sentence;
    } else {
      sentences.push(sentence);
    }
  }
  return sentences;
}
