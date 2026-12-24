import type { ElementType, Hit, OpticalElement, Subject, TraceResult } from './rays';

export const names: Record<ElementType, string> = { point: 'Point lamp', beam: 'Beam lamp', pinhole: 'Pierced screen', mirror: 'Flat mirror', concave: 'Concave mirror', convex: 'Convex mirror', glass: 'Glass block', prism: 'Prism', converging: 'Converging lens', diverging: 'Diverging lens', screen: 'Receiving screen' };
export type Measurement = { number: number; element: string; incidence: number | null; outgoing: number | null; kind: string; hits: number; ratio?: number | null };
export type Mission = {
  id: string; unit: string; label: string; title: string; brief: string; hint: string; explanation: string;
  history: string; sourceTitle: string; sourceUrl: string; subject?: Subject;
  setup: () => OpticalElement[];
  solved: (elements: OpticalElement[], result: TraceResult, ledger: Measurement[]) => boolean;
};

const el = (id: string, type: ElementType, x: number, y: number, angle: number, size: number): OpticalElement => ({ id, type, x, y, angle, size });
const typeOf = (elements: OpticalElement[], id: string) => elements.find(e => e.id === id)?.type;
const viaType = (h: Hit, elements: OpticalElement[], kind: string, type: ElementType) => h.via.some(v => { const [k, id] = v.split(':'); return k === kind && typeOf(elements, id) === type; });
const rms = (v: number[]) => { const m = v.reduce((s, x) => s + x, 0) / v.length; return Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / v.length); };
const byScreen = (hits: Hit[]) => { const m = new Map<string, Hit[]>(); for (const h of hits) m.set(h.screenId, [...(m.get(h.screenId) ?? []), h]); return [...m]; };

const SABRA = { sourceTitle: 'A. I. Sabra (trans.), The Optics of Ibn al-Haytham, Books I-III', sourceUrl: 'https://www.warburg.sas.ac.uk/' };
const MACTUTOR = { sourceTitle: 'MacTutor: Abu Ali al-Hasan ibn al-Haytham', sourceUrl: 'https://mathshistory.st-andrews.ac.uk/Biographies/Al-Haytham/' };
const FARISI = { sourceTitle: 'MacTutor: Kamal al-Din al-Farisi', sourceUrl: 'https://mathshistory.st-andrews.ac.uk/Biographies/Al-Farisi/' };
const RASHED = { sourceTitle: 'R. Rashed, A pioneer in anaclastics: Ibn Sahl on burning mirrors and lenses, Isis 81 (1990)', sourceUrl: 'https://doi.org/10.1086/355456' };

export const missions: Mission[] = [
  {
    id: 'straight', unit: 'u1', label: 'Light goes straight', title: 'Line up the two holes',
    brief: 'A small lamp shines at two pierced screens. Move the second screen until light passes through both holes and lands on the receiving screen.',
    hint: 'Light only gets through when the lamp and both holes sit on one straight line. Drag the second pierced screen to the height of the first hole.',
    explanation: 'Every ray on the screen passed through both holes, so lamp, holes and bright patch lie on one line. Move either hole off it and the patch goes dark.',
    history: 'In Book I of his Optics, translated by A. I. Sabra, Ibn al-Haytham builds his account of light on experiments rather than on theory alone.',
    ...SABRA,
    setup: () => [el('lamp', 'point', 110, 260, 0, 24), el('hole-a', 'pinhole', 330, 260, 0, 200), el('hole-b', 'pinhole', 550, 170, 0, 260), el('screen', 'screen', 780, 260, 0, 220)],
    solved: (_e, r) => r.hits.some(h => new Set(h.via.filter(v => v.startsWith('pass:'))).size >= 2),
  },
  {
    id: 'camera', unit: 'u3', subject: 'arch', label: 'The dark chamber', title: 'Catch a picture through a hole',
    brief: 'Move the pierced screen until the lit shape appears on the receiving screen, then see which way up it is.',
    hint: 'The hole has to face the lamp. Drag the pierced screen down until its hole is level with the middle of the shape.',
    explanation: 'Rays from the top of the shape leave the hole heading down, rays from the bottom head up. They cross at the hole, so the picture arrives upside down.',
    history: 'MacTutor\'s biography says Ibn al-Haytham\'s studies of optics led him to propose the use of a camera obscura, a dark chamber with a small opening, and calls him the first person to mention it.',
    ...MACTUTOR,
    setup: () => [el('lamp', 'point', 150, 260, 0, 140), el('hole', 'pinhole', 420, 120, 0, 300), el('screen', 'screen', 600, 260, 0, 240)],
    solved: (_e, r) => Object.values(r.screens).some(s => {
      return !!s.image && s.image.route.some(v => v.startsWith('pass:')) && s.image.sources >= 4 && s.image.magnification <= -.3;
    }),
  },
  {
    id: 'angles', unit: 'u2', label: 'Equal angles', title: 'Steer a beam with a mirror',
    brief: 'Turn the flat mirror so the reflected beam lands on the screen above. Record a reading at two different mirror angles and compare the angles in each.',
    hint: 'A turn of about 24 degrees sends the beam up and to the left. Press Record reading after each turn.',
    explanation: 'In every reading the angle of reflection matched the angle of incidence, both measured from the normal. Turning the mirror turns the reflected beam by twice as much.',
    history: 'MacTutor describes Book IV of the Optics as giving a complete formulation of the laws of reflection, with a copper instrument for measuring reflections from plane, spherical, cylindrical and conical mirrors, convex or concave.',
    ...MACTUTOR,
    setup: () => [el('lamp', 'beam', 110, 400, 0, 24), el('mirror', 'mirror', 560, 400, 0, 140), el('screen', 'screen', 300, 110, 90, 200)],
    solved: (e, r, ledger) => {
      const reflect = ledger.filter(m => m.kind === 'reflect' && m.incidence !== null).map(m => m.incidence!);
      return r.hits.filter(h => viaType(h, e, 'reflect', 'mirror')).length >= 3 && reflect.length >= 2 && Math.max(...reflect) - Math.min(...reflect) >= 5;
    },
  },
  {
    id: 'focus', unit: 'u2', label: 'Gather to a point', title: 'Find the focus of a concave mirror',
    brief: 'Parallel light falls on a concave mirror. Slide the small screen until the reflected light gathers into a spot with a spread under 2.5 units.',
    hint: 'This mirror has a radius of 240 units, so the focus lies about half of that, 120 units, in front of the mirror. Watch the spread in the screen panel shrink.',
    explanation: 'Each part of the curved mirror tilts a little differently, so parallel rays reflect towards one place. A spherical mirror focuses only approximately: the outer rays cross slightly closer to it.',
    history: 'Roshdi Rashed\'s study of Ibn Sahl\'s treatise On Burning Mirrors and Lenses, written around 984, follows how Ibn Sahl worked out mirrors and lenses that bring light to a point so that it can burn.',
    ...RASHED,
    setup: () => [el('lamp', 'beam', 100, 260, 0, 120), el('mirror', 'concave', 760, 260, 0, 160), el('screen', 'screen', 420, 260, 0, 30)],
    solved: (e, r) => byScreen(r.hits).some(([, hits]) => { const f = hits.filter(h => viaType(h, e, 'reflect', 'concave')); return f.length >= 12 && rms(f.map(h => h.position)) <= 2.5; }),
  },
  {
    id: 'sahl', unit: 'u2', label: 'Ibn Sahl\'s ratio', title: 'Measure how glass bends light',
    brief: 'A narrow beam enters a glass block. Record readings at two angles of incidence at least 10 degrees apart and compare sin i / sin r.',
    hint: 'Select the glass block so the readings show its surface, then turn the beam lamp between readings.',
    explanation: 'The angles change, but sin i divided by sin r stays the same, about 1.52 for this crown glass. That constant is the refractive index.',
    history: 'Around 984 Ibn Sahl wrote On Burning Mirrors and Lenses, which contains a rule for refraction equivalent to the one later named after Snell. Rashed\'s study shows he used it to design lenses that focus light.',
    ...RASHED,
    setup: () => [el('lamp', 'beam', 110, 180, 25, 12), el('block', 'glass', 450, 330, 0, 220)],
    solved: (_e, _r, ledger) => {
      const i = ledger.filter(m => m.kind === 'refract' && typeof m.ratio === 'number' && m.incidence !== null && m.incidence >= 10).map(m => m.incidence!);
      return i.length >= 2 && Math.max(...i) - Math.min(...i) >= 10;
    },
  },
  {
    id: 'trap', unit: 'u2', label: 'Trap the light', title: 'Make glass act as a perfect mirror',
    brief: 'Turn the dense flint prism until the beam, once inside, meets the far face so steeply that none of it can leave.',
    hint: 'From this glass into air, light cannot leave a face it meets at more than about 34 degrees from the normal. Turn the prism back towards 0 degrees and watch the second angle.',
    explanation: 'Leaving glass, light bends away from the normal. Past the critical angle, about 34 degrees for this flint glass, no outgoing ray is possible, so all the light reflects back inside.',
    history: 'MacTutor notes that Book VII of the Optics examines refraction and explains it with light as a movement that is slower in denser bodies. Total internal reflection follows from the law of refraction; we do not claim it for his text.',
    ...MACTUTOR,
    setup: () => [el('lamp', 'beam', 110, 280, 0, 10), el('prism', 'prism', 470, 260, 30, 160), el('screen', 'screen', 800, 260, 0, 300)],
    solved: (_e, r) => r.events.some(v => v.kind === 'tir'),
  },
  {
    id: 'split', unit: 'u4', label: 'Split white light', title: 'Spread white light into colours',
    brief: 'Aim the white beam into the prism so that the blue and red parts land at least 6 units apart on the screen.',
    hint: 'Lower the lamp to about 400, then tilt it upwards by around 35 degrees so the beam enters the left face of the prism. If the light gets trapped inside, change the tilt a little.',
    explanation: 'The prism glass has a slightly higher refractive index for blue light than for red, so blue bends more at each face.',
    history: 'Isaac Newton explained the colours of the prism much later, in the 1660s and 1670s. Centuries before him, Kamal al-Din al-Farisi used a water-filled glass sphere as a model raindrop, and explained the rainbow by light bending twice as it enters and leaves, with a reflection between.',
    ...FARISI,
    setup: () => [el('lamp', 'beam', 110, 440, 0, 8), el('prism', 'prism', 430, 260, 0, 160), el('screen', 'screen', 780, 260, 0, 340)],
    solved: (_e, r) => Object.values(r.screens).some(s => {
      const b = s.colours.find(c => c.wavelength < 500), red = s.colours.find(c => c.wavelength > 600);
      return !!b && !!red && b.count >= 3 && red.count >= 3 && Math.abs(b.mean - red.mean) >= 6;
    }),
  },
  {
    id: 'lens', unit: 'u2', subject: 'arch', label: 'A sharp image', title: 'Focus a picture with a lens',
    brief: 'The lens already gathers light from the lit shape. Move the screen until its image is sharp, with a blur under 2 units.',
    hint: 'This lens has a focal length close to 150 units. With the shape 270 units in front of it, the sharp image forms roughly 330 units behind it.',
    explanation: 'The rays from each point of the shape that pass through the lens meet again at one point of the image. Nearer or farther, they have not met yet or have already crossed, so the picture blurs.',
    history: 'MacTutor notes that Ibn al-Haytham\'s account of the structure of the eye went wrong in places because he lacked the idea of a lens forming an image, the idea this experiment shows.',
    ...MACTUTOR,
    setup: () => [el('lamp', 'point', 150, 260, 0, 60), el('lens', 'converging', 420, 260, 0, 80), el('screen', 'screen', 560, 260, 0, 260)],
    solved: (e, r) => Object.values(r.screens).some(s => {
      return !!s.image && s.image.route.some(v => v.startsWith('refract:') && typeOf(e, v.slice(8)) === 'converging') && s.image.sources >= 4 && s.image.magnification <= -.4 && s.image.blur < 2;
    }),
  },
];
