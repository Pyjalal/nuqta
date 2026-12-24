// Authoring helpers for the nine deen packs. Data files in this folder export
// { meta, sources, units } and build.mjs turns them into app/src/content/packs/<id>.json.
// Qur'an Arabic is never typed here: items carry a reference (surah:ayah) and an English paraphrase.

/** fact: cue (shown as the term) -> en (the answer). note holds detail, reference and context. */
export const F = (key, tr, en, note, x = {}) => ({ t: 'fact', key, tr, en, note, ...x });
/** sequence: ordered steps */
export const Q = (key, title, steps, note, x = {}) => ({ t: 'sequence', key, en: title, steps, note, ...x });
/** story: body paragraphs, then questions [question, right, wrong1, wrong2, explanation]. The right answer is
 *  moved to a position derived from the ids so answer indexes vary. */
export const T = (key, title, body, qs, x = {}) => ({ t: 'story', key, en: title, body, qs, ...x });
export const U = (title, items, x = {}) => ({ title, items, ...x });
/** a reviewed correction to one item, for fields its short helper would otherwise fill in (note, src, conf, meta ...). See docs/deen-review.md */
export const fix = (item, changes) => ({ ...item, ...changes });

/** "2:30" -> { surah:2, ayah:30, quranRef:"2:30" }; "21:83-84" keeps the range in quranRef only */
export const ref = r => {
  const m = /^(\d+):(\d+)(?:-(\d+))?$/.exec(r);
  if (!m) throw new Error('bad ref ' + r);
  return m[3] ? { quranRef: r } : { surah: +m[1], ayah: +m[2], quranRef: r };
};

function hash(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

export function assemble({ meta, sources, units }) {
  const pid = meta.id;
  const unitIds = units.map((_, i) => `${pid}.u${i + 1}`);
  const keys = new Set();
  let qn = 0; const used = [0, 0, 0, 0];
  const out = {
    id: pid, title: meta.title, titleAr: meta.titleAr, desc: meta.desc, order: meta.order, icon: meta.icon,
    domain: 'islam', track: meta.track, sources,
    units: units.map((u, i) => ({
      id: unitIds[i], title: u.title, requires: i ? [unitIds[i - 1]] : [],
      ...(u.meta ? { meta: u.meta } : {}),
      items: u.items.map(it => {
        if (keys.has(it.key)) throw new Error('duplicate key ' + it.key);
        keys.add(it.key);
        const id = `${pid}.${it.key}`;
        const src = it.src ?? u.src ?? meta.src;
        const base = { id, kind: it.t, ...(it.tr ? { tr: it.tr } : {}), en: it.en };
        const tail = {
          ...(it.note ? { note: it.note } : {}), src, reviewed: false,
          ...(it.conf ? { confusable: it.conf.map(k => `${pid}.${k}`) } : {}),
          ...(it.meta ? { meta: it.meta } : {}), ...(it.reference ? { reference: it.reference } : {}), ...(it.q ? ref(it.q) : {}),
        };
        if (it.t === 'fact') return { ...base, ...tail };
        if (it.t === 'sequence') return { ...base, steps: it.steps, ...tail };
        const questions = it.qs.map(([q, right, ...rest], qi) => {
          const explain = rest.pop();
          const choices = [...rest];
          let pos = 0; for (let p = 1; p <= choices.length; p++) if (used[p] < used[pos]) pos = p; used[pos]++; qn++;
          choices.splice(pos, 0, right);
          return { q, choices, answer: pos, explain };
        });
        return { ...base, body: it.body, questions, ...tail };
      }),
    })),
  };
  return out;
}
