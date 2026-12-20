export function readingQuestions(titles, number) {
  const idx = number - 1;
  const choices = [7, 17, 29].map(offset => titles[(idx + offset) % titles.length]);
  const answer = (number * 7 + Math.floor(number / 4)) % 4;
  choices.splice(answer, 0, titles[idx]);
  if (new Set(choices).size !== 4 || choices.some(title => !title)) throw new Error('Check hadith titles at ' + number);
  return [{ q: 'Which study heading matches the narration you just read?', choices, answer }];
}
