// Authoring helpers for the Nuqta wisdom packs. Each <pack>.mjs exports a definition built with these
// helpers; build.mjs turns it into app/src/content/packs/<pack>.json in the exact engine schema.
//
//   F(question, answer, group, srcId, meta?)  fact. group is a list of item numbers in the pack (counted from 1) whose
//                                             answers serve as the distractors: pick ones that are the same kind of thing
//                                             and clearly wrong here. A group name also works: facts that share it are used.
//   S(title, steps, note, srcId)              sequence (steps in correct order).
//   T(title, paragraphs, questions, srcId, meta?)  story. A question is [q, correct, [wrong, wrong], explanation].
//   U(title, items)                           unit; each unit requires the one before it.

export const LICENSE = 'Original Nuqta summaries and questions: CC0-1.0. Cited works remain under their own terms; none is reproduced.';

export const F = (q, a, g, src, meta) => ({ kind: 'fact', q, a, g, src, meta });
export const S = (title, steps, note, src) => ({ kind: 'sequence', title, steps, note, src });
export const T = (title, body, qs, src, meta) => ({ kind: 'story', title, body, qs, src, meta });
export const U = (title, items, meta) => ({ title, items, meta });

export function build(def) {
  let n = 0;
  let spin = def.spin ?? 0;
  const facts = [];
  const units = def.units.map((u, ui) => {
    const items = u.items.map(it => {
      n += 1;
      const id = `${def.id}.${n}`;
      if (it.kind === 'fact') {
        const item = { id, kind: 'fact', en: it.a, note: it.q, src: it.src, reviewed: false };
        if (it.meta) item.meta = it.meta;
        facts.push({ item, g: it.g });
        return item;
      }
      if (it.kind === 'sequence') {
        return { id, kind: 'sequence', en: it.title, steps: it.steps, note: it.note, src: it.src, reviewed: false };
      }
      const questions = it.qs.map(([q, right, wrong, explain]) => {
        const at = spin % (wrong.length + 1);
        spin += 1;
        const choices = [...wrong];
        choices.splice(at, 0, right);
        return { q, choices, answer: at, explain };
      });
      const story = { id, kind: 'story', en: it.title, body: it.body, questions, src: it.src, reviewed: false };
      if (it.meta) story.meta = it.meta;
      return story;
    });
    const unit = { id: `u${ui + 1}`, title: u.title, requires: ui ? [`u${ui}`] : [], items };
    if (u.meta) unit.meta = u.meta;
    return unit;
  });
  // Distractors: other facts of the same group, with different answers.
  const byId = new Map(facts.map(f => [f.item.id, f.item]));
  for (const { item, g } of facts) {
    if (Array.isArray(g)) {
      const picks = g.map(k => byId.get(`${def.id}.${k}`));
      if (picks.length < 3 || picks.some(x => !x) || new Set([item.en, ...picks.map(x => x.en)]).size !== picks.length + 1) {
        throw new Error(`${item.id}: distractors [${g}] must be at least 3 facts with different answers`);
      }
      item.confusable = picks.map(x => x.id);
      continue;
    }
    const peers = facts.filter(o => o.item !== item && o.g === g && o.item.en !== item.en);
    const seen = new Set();
    const ids = [];
    // spread the picks so every fact does not share the same three distractors
    const start = peers.length ? facts.indexOf(facts.find(f => f.item === item)) % peers.length : 0;
    for (let k = 0; k < peers.length && ids.length < 3; k += 1) {
      const p = peers[(start + k) % peers.length];
      if (seen.has(p.item.en)) continue;
      seen.add(p.item.en);
      ids.push(p.item.id);
    }
    if (ids.length < 3) throw new Error(`${item.id} (${g}) has fewer than 3 distractors`);
    item.confusable = ids;
  }
  return {
    id: def.id,
    title: def.title,
    titleAr: def.titleAr,
    desc: def.desc,
    order: def.order,
    icon: def.icon,
    domain: 'science',
    track: def.track,
    sources: def.sources.map(([id, title, url]) => ({ id, title, url, license: LICENSE })),
    units,
  };
}
