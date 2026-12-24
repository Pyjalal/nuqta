import type { Act, Beat } from '../../art/Finale';

export type Outcome = {
  xp: number; streak: number; levelUp?: string; newAchievements: { title: string; desc: string }[];
  review?: boolean; course?: string; asked: number; missed: number; seconds: number;
  firstToday: boolean; level: number; unit?: string; next?: string;
};
const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;

/** What Nuqta celebrates, in order: the lesson, then the day, then anything the lesson opened. */
export function finishBeats(o: Outcome): Beat[] {
  const perfect = o.asked >= 4 && o.missed === 0;
  const act: Act = perfect ? 'tiles' : (['leap', 'write', 'spin'] as const)[(o.xp + o.asked + o.missed) % 3];
  const where = o.course ? ` in ${o.course}` : '';
  const beats: Beat[] = [{
    act,
    title: perfect ? 'Not one missed' : o.review ? 'Review complete' : 'Lesson complete',
    text: perfect ? `${plural(o.asked, 'question')} answered${where}, all right the first time.`
      : o.missed ? `${plural(o.asked, 'question')}${where}. The ${o.missed === 1 ? 'one' : o.missed} you missed will come back soon.` : `${plural(o.asked, 'question')} answered${where}.`,
    stats: [{ label: 'XP', value: o.xp, before: '+' }, ...(o.asked ? [{ label: 'First try', value: Math.round(100 * Math.max(0, o.asked - o.missed) / o.asked), after: '%' }] : []),
      o.seconds < 60 ? { label: 'Seconds', value: Math.max(1, o.seconds) } : { label: o.seconds < 90 ? 'Minute' : 'Minutes', value: Math.round(o.seconds / 60) }],
  }];
  if (o.firstToday && o.streak > 0) {
    const week = (o.streak - 1) % 7 + 1, left = 7 - week;
    beats.push({ act: 'lamp', week, title: o.streak === 1 ? 'Your first lamp is lit' : `${o.streak} days of learning`,
      text: left ? `${plural(left, 'more day')} in a row for a full week.` : 'Seven lamps in a row. A full week.' });
  }
  if (o.unit) beats.push({ act: 'gate', title: 'Unit complete', text: o.next ? `“${o.unit}” is done. Next: “${o.next}”.` : `“${o.unit}” is done. That was the last unit of the course.` });
  if (o.levelUp) beats.push({ act: 'seal', mark: String(o.level), title: `Level ${o.level}`, text: `Your title is ${o.levelUp}.` });
  if (o.newAchievements.length) {
    const [first, ...rest] = o.newAchievements;
    beats.push({ act: 'seal', title: first.title, text: rest.length ? `Also earned: ${rest.map(a => a.title).join(', ')}.` : first.desc });
  }
  return beats;
}
