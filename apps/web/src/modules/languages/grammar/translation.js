import glosses from './choiceGlosses.json' with { type: 'json' };

export function grammarTranslation(course, topic, task, translations) {
  const original = translations?.[task.id];
  const dictionary = glosses[course];
  return {
    prompt: original?.[0] ?? task.translation,
    // Match by the original choice, never by the shuffled position on screen.
    translate(choice) {
      if (original) {
        // Some corrections express the same idea in different grammatical forms.
        if (original.length <= 2) return original[1] ?? original[0];
        return original[task.choices.indexOf(choice) + 1];
      }
      return dictionary[topic + ':' + choice] ?? dictionary[choice];
    },
  };
}
