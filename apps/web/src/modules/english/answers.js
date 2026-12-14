const gap = '___';

export function solution(task, answer = task.answers[0]) {
  return task.prompt.includes(gap) ? task.prompt.replace(gap, answer) : answer;
}

function normalize(value, verb) {
  return value.trim().toLowerCase()
    .replace(/[’‘ʼ]/g, "'")
    .replace(/\s*'\s*/g, "'")
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.?!])/g, '$1')
    .replace(/,\s*/g, ' ')
    .replace(/[.?!]+$/, '')
    .replace(/\b(have|has|had|was|were|do|does|did|could|should|would|must)n't\b/g, '$1 not')
    .replace(/\bwon't\b/g, 'will not')
    .replace(/\bcan't\b/g, 'cannot')
    .replace(/\bi'm\b/g, 'i am')
    .replace(/\b(i|we|they|you|he|she|it)'ll\b/g, '$1 will')
    .replace(/\b(i|you|we|they)'ve\b/g, '$1 have')
    .replace(/\b(he|she|it|that|there)'s\b/g, '$1 ' + verb)
    .replace(/\b(is|are)n't\b/g, '$1 not')
    .replace(/\b(we|you|they)'re\b/g, '$1 are')
    .replace(/^'ve\b/, 'have')
    .replace(/^'s\b/, verb);
}

export function isCorrect(task, input) {
  const subject = task.prompt.match(/\b(I|we|you|they|he|she|it) ___/i)?.[1];
  return ['has', 'is'].some(verb => {
    const value = normalize(input, verb);
    return value && task.answers.some(answer =>
      value === normalize(answer, verb) || value === normalize(solution(task, answer), verb)
      || (subject && value === normalize(subject + ' ' + answer, verb)));
  });
}
