import type { Exercise, Item, Pack } from '../../engine';

export type TutorFeedback = { correct: boolean; chosen?: string; explanation?: string; due?: number };
export function answerText(ex: Exercise): string {
  if (ex.type === 'match') return ex.pairs?.map(p => p.join(' → ')).join('; ') || String(ex.answer);
  if (Array.isArray(ex.answer)) return ex.answer.map(i => ex.choices?.[i] || String(i + 1)).join(' → ');
  return typeof ex.answer === 'number' ? ex.choices?.[ex.answer] || String(ex.answer) : ex.answer;
}
export function tutorData(ex: Exercise, item?: Item, pack?: Pack) {
  const answer = answerText(ex);
  const citation = ex.src || item?.src;
  const source = pack?.sources.find(s => citation === s.id || citation?.startsWith(`${s.id}:`));
  const sourceText = [source?.title || citation, item?.reference].filter(Boolean).join(' · ');
  const explanation = ex.explain || item?.note;
  const subject = item?.tr || (ex.type === 'story' ? item?.en : undefined);
  const primer = ex.pretest ? 'Try this before studying it. An initial guess helps you notice what matters.'
    : ex.type === 'order' ? 'Find the starting step, then ask what must happen next.'
    : ex.type === 'match' ? 'Read one term, recall its meaning, then connect the pair.'
    : ex.type === 'story' ? 'Read for the reason behind each event; then test what you remember.'
    : ex.isNew ? 'Read the question, form your own answer, then compare the choices.'
    : 'Pause before looking at the choices. What can you bring back from memory?';
  const first = ex.type === 'order' && Array.isArray(ex.answer) ? ex.choices?.[ex.answer[0]] : ex.type === 'match' ? ex.pairs?.[0]?.[1] : answer;
  const letter = first?.match(/[A-Za-z]/)?.[0];
  const nudge = ex.hint || (ex.type === 'order' ? 'Which step makes the next step possible?'
    : ex.type === 'match' ? `Start with “${ex.pairs?.[0]?.[0] || ex.prompt}”. Recall its meaning before choosing.`
    : ex.type === 'story' ? 'Look for the sentence that gives a reason or a consequence.'
    : letter && !/[\u0600-\u06ff]/.test(first || '') ? `The answer begins with “${letter.toUpperCase()}”. Can you retrieve the rest?`
    : 'Study the complete word or phrase. Which meaning fits the question?');
  const correctIndex = typeof ex.answer === 'number' ? ex.answer : ex.choices?.indexOf(String(ex.answer)) ?? -1;
  const eliminated = correctIndex >= 0 && ex.type !== 'order' ? (ex.choices || []).map((_, i) => i).filter(i => i !== correctIndex).slice(0, Math.min(2, Math.max(0, (ex.choices?.length || 0) - 2))) : [];
  const narrowing = eliminated.length ? `Set aside ${eliminated.map(i => `“${ex.choices![i]}”`).join(' and ')}. Compare the remaining meanings.`
    : ex.type === 'order' ? `Begin with “${first}”. Now work out the next step.`
    : ex.type === 'match' ? `The first connection is ${ex.pairs?.[0]?.join(' → ') || answer}. Use that relationship for the others.`
    : 'Compare the exact wording of the question with each possible answer; a familiar phrase may answer a different question.';
  const near = sourceText ? `Consult ${sourceText}.${explanation ? ` ${explanation}` : ` Look for “${first || answer}”.`}`
    : explanation || `The key connection is “${first || answer}”. Read it, cover it, then recall it.`;
  const mnemonic = ex.type === 'order' ? `Memory cue: connect each step to the next: ${answer}.`
    : ex.type === 'match' ? `Memory cue: say the term and its meaning together: ${ex.pairs?.[0]?.join(' → ') || answer}.`
    : subject ? `Memory cue: pair “${subject}” with “${answer}”, then cover the answer and recall it.`
    : `A smaller step: read “${answer}”, look away, then explain how it answers the question.`;
  return { answer, subject, explanation, primer, nudge, narrowing, near, eliminated, correctIndex, source, sourceText, mnemonic };
}

export function reviewTiming(due?: number, now = Date.now() / 86_400_000): string {
  if (due === undefined || !Number.isFinite(due)) return 'Your next review will follow the saved schedule.';
  const minutes = Math.ceil((due - now) * 1440 - 1e-7);
  if (minutes <= 0) return 'It is ready to review again.';
  if (minutes < 60) return `It returns in ${minutes} minute${minutes === 1 ? '' : 's'}.`;
  if (minutes < 1440) { const hours = Math.round(minutes / 60); return `It returns in about ${hours} hour${hours === 1 ? '' : 's'}.`; }
  const days = Math.round(minutes / 1440);
  return `It returns in about ${days} day${days === 1 ? '' : 's'}.`;
}
