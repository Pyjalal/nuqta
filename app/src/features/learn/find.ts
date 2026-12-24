import type { Pack } from '../../engine';

const plain = (value: string) => value.normalize('NFKD').replace(/\p{M}+/gu, '').toLowerCase();
const texts = new WeakMap<Pack, string>();
/** Courses whose title, description or unit names hold the query, whatever its accents or case. */
export function findCourses(packs: Pack[], query: string): Pack[] {
  const needle = plain(query.trim());
  return needle ? packs.filter(p => {
    if (!texts.has(p)) texts.set(p, plain(`${p.title} ${p.titleAr ?? ''} ${p.desc} ${p.units.map(u => u.title).join(' ')}`));
    return texts.get(p)!.includes(needle);
  }) : packs;
}
