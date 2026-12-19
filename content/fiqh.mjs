// Original educational summaries of public-domain Hanafi texts. Rebuild through fiqhPacks().
const NUR = 'https://damas-original.nur.nu/00_DATA/Kutub/Arabic/Nur-al-Idah.html';
const QUDURI = 'https://usul.ai/ar/t/mukhtasar-4';
const licence = (book) => `${book}: classical Arabic text in the public domain; the author died ${book === 'Nur al-Idah' ? '1659' : '1037'}. Original English summaries written for Nuqta; no modern translation, notes, typography or edition reproduced. The linked host does not grant a separate reuse licence for its site.`;
const citation = (book, chapter) => `${book}, ${chapter}`;
const makeSource = (book, chapter) => ({ id: citation(book, chapter), title: citation(book, chapter), url: book === 'Nur al-Idah' ? NUR : QUDURI, license: licence(book) });
const f = (id, tr, en, note, book, chapter) => ({ id, kind: 'fact', tr, en, note, src: citation(book, chapter), reviewed: false });
const n = (id, tr, en, note, chapter) => f(id, tr, en, note, 'Nur al-Idah', chapter);
const q = (id, tr, en, note, chapter) => f(id, tr, en, note, 'Mukhtasar al-Quduri', chapter);
const unit = (id, title, items, requires = []) => ({ id, title, requires, items });
const pack = (id, title, titleAr, desc, order, icon, units) => {
  const sources = [];
  const seen = new Set();
  for (const item of units.flatMap(u => u.items)) {
    if (seen.has(item.src)) continue;
    seen.add(item.src);
    const comma = item.src.indexOf(', ');
    sources.push(makeSource(item.src.slice(0, comma), item.src.slice(comma + 2)));
  }
  return { id, title, titleAr, desc, order, icon, domain: 'islam', sources, units };
};

export function fiqhPacks() {
  const wf = 'Book of Purification: Obligatory acts of wudu';
  const ws = 'Book of Purification: Sunnahs of wudu';
  const wn = 'Book of Purification: Nullifiers of wudu';
  const wg = 'Book of Purification: Ghusl';
  const wt = 'Book of Purification: Tayammum';
  const wc = 'Book of Purification: Conditions of valid wudu';
  const wudu = pack('wudu', 'Purification', 'الطهارة', 'Learn the Hanafi essentials of wudu, ghusl and tayammum, one clear step at a time. Original summaries of Nur al-Idah and Mukhtasar al-Quduri; not yet reviewed by a scholar.', 3, 'drop', [
    unit('wudu.fard', 'The four obligations', [
      n('wudu.face', 'Wudu: washing the face', 'Washing the face once is fard.', 'Wash the face from the usual hairline to the bottom of the chin, and from one ear to the other. Beard details are deferred to a teacher. This is one of the four obligatory acts of wudu.', wf),
      n('wudu.arms', 'Wudu: washing the arms', 'Washing both arms, including the elbows, once is fard.', 'The elbows belong to the area that must be washed. Water must reach the skin.', wf),
      n('wudu.head', 'Wudu: wiping the head', 'Wiping at least one quarter of the head is fard.', 'The Hanafi minimum is one quarter. Wiping the whole head once fulfils the sunnah as well.', wf),
      n('wudu.feet', 'Wudu: washing the feet', 'Washing both feet, including the ankles, once is fard.', 'Include the heels and the spaces between the toes so that the required area is washed.', wf),
      n('wudu.barriers', 'Water reaching the skin', 'Remove a barrier that prevents water from reaching a required area.', 'A coating such as wax can block water. A tight ring must be moved if water would otherwise not reach beneath it; a loose ring that lets water pass need not be.', wc),
      q('wudu.water', 'Water for purification', 'Use purifying water for wudu and ghusl.', 'Rain, river, spring, well and sea water are among the waters described by al-Quduri. This lesson assumes clean water whose nature has not been changed into another liquid.', 'Book of Purification: Water'),
    ]),
    unit('wudu.sunnah', 'A complete wudu', [
      n('wudu.intention', 'Intention for wudu', 'Intending purification is a sunnah of wudu.', 'Make the intention in the heart. In Hanafi law it is not one of the four fard acts of wudu.', ws),
      n('wudu.begin', 'Beginning wudu', 'Begin by mentioning Allah and washing the hands to the wrists.', 'These are sunnah acts before washing the face and arms.', ws),
      n('wudu.siwak', 'Cleaning the teeth', 'Using a siwak is a sunnah of wudu.', 'Cleaning the mouth is part of preparing carefully for worship.', ws),
      n('wudu.mouth', 'Rinsing the mouth in wudu', 'Rinsing the mouth three times is sunnah in wudu.', 'This is a sunnah in wudu, while washing the mouth is obligatory in ghusl.', ws),
      n('wudu.nose', 'Rinsing the nose in wudu', 'Rinsing the nose three times is sunnah in wudu.', 'Draw water gently into the nose. A fasting person avoids taking water deeply into the mouth and nose.', ws),
      n('wudu.three', 'Repeating the washing', 'Washing the washed parts three times is sunnah.', 'One complete wash fulfils the obligation. The sunnah repetition concerns washing; the whole head is wiped once.', ws),
      n('wudu.whole-head', 'The sunnah wiping', 'Wipe the whole head once and wipe the ears.', 'The obligatory minimum of the head is one quarter; the complete sunnah includes the whole head and the ears.', ws),
      n('wudu.fingers', 'Between the fingers', 'Passing wet fingers between the fingers is sunnah.', 'Take care that water reaches all required areas; do not confuse the sunnah manner with permission to leave skin dry.', ws),
      n('wudu.right', 'Beginning with the right', 'Begin with the right arm and right foot before the left.', 'Beginning on the right is a recommended etiquette (mustahabb/adab) of wudu. Its exact classification is deferred to a scholar; do not treat it as one of the four fard acts.', ws),
      n('wudu.order', 'Keeping the wudu order', 'Following the taught order is sunnah in Hanafi wudu.', 'Wash the face, wash the arms, wipe the head, then wash the feet. The order is not a fifth fard act.', ws),
      { id: 'wudu.seq', kind: 'sequence', en: 'Order the acts of a complete wudu', tr: 'The sunnah order of wudu', steps: [
        'Intend purification, mention Allah, and wash both hands to the wrists.',
        'Clean the teeth, rinse the mouth, and rinse the nose.',
        'Wash the face.',
        'Wash the right arm and then the left, including both elbows.',
        'Wipe the whole head once and wipe the ears.',
        'Wash the right foot and then the left, including both ankles.',
      ], note: 'This sequence teaches a complete sunnah wudu. The sunnah is to wash the face, arms and feet three times; do not waste water. The four fard areas remain the face, arms, a quarter of the head, and feet.', src: citation('Nur al-Idah', ws), reviewed: false },
    ], ['wudu.fard']),
    unit('wudu.nullifiers', 'When wudu must be renewed', [
      q('wudu.toilet', 'Urine, stool and wind', 'In the Hanafi school, anything that exits the two passages, such as urine, stool or wind, breaks wudu.', 'These familiar examples fall under what exits through the two passages. Renew purification before praying.', wn),
      q('wudu.blood', 'Flowing blood', 'In the Hanafi school, blood or pus that flows to a place that must be purified breaks wudu.', 'A trace of blood that remains at the wound without flowing is not the same case.', wn),
      q('wudu.vomit', 'Vomiting', 'In the Hanafi school, vomiting a mouthful breaks wudu.', 'A mouthful is an amount that cannot be held back without effort; a small amount is different. Ask a qualified teacher about unusual cases.', wn),
      n('wudu.sleep', 'Sleep and wudu', 'In the Hanafi school, sleep with the seat no longer firmly settled breaks wudu.', 'Sleep in a prayer posture, or leaning on something whose removal would make the sleeper fall, has conditions that need a teacher. For example, lying down to sleep breaks wudu. Not every brief doze has the same ruling; the position matters.', wn),
      q('wudu.faint', 'Loss of consciousness', 'Fainting or loss of reason breaks wudu.', 'This differs from simply being distracted. Renew wudu when awareness returns before praying.', wn),
      n('wudu.laugh', 'Loud laughter during salah', 'An awake adult laughing aloud (heard by others) in a prayer with bowing and prostration breaks wudu.', 'Nur al-Idah names this particular case. This is not a rule that ordinary laughter outside prayer breaks wudu.', wn),
      n('wudu.touch', 'Touching and wudu', 'Merely touching another person does not itself break Hanafi wudu.', 'This concerns touch alone. A separate nullifier, such as a discharge, retains its own ruling.', 'Book of Purification: What does not nullify wudu'),
    ], ['wudu.sunnah']),
    unit('wudu.ghusl', 'Ghusl: washing completely', [
      q('wudu.ghusl-mouth', 'Ghusl: the mouth', 'Washing the mouth is fard in ghusl.', 'Unlike wudu, ghusl requires water to reach the mouth as well as the rest of the required area.', wg),
      q('wudu.ghusl-nose', 'Ghusl: the nose', 'Washing inside the nose is fard in ghusl.', 'Wash gently; the lesson does not require inhaling water painfully or deeply.', wg),
      q('wudu.ghusl-body', 'Ghusl: the whole body', 'Washing the whole body once is fard in ghusl.', 'Water must reach the skin and hair roots. Take care with places water can miss, such as the navel and beneath a tight ring.', wg),
      q('wudu.ghusl-required', 'When ghusl is required', 'Ghusl is required after janabah and after menstrual or postnatal bleeding ends.', 'The texts also include a wet dream (finding the discharge after waking). They include sexual intercourse, even without ejaculation, and ejaculation with desire among the causes of janabah. Personal bleeding questions need a qualified Hanafi teacher.', wg),
      q('wudu.ghusl-sunnah', 'A complete ghusl', 'Begin with washing the hands and removing impurity, make wudu, then wash the whole body.', 'The sunnah manner includes pouring water over the head and body three times. If water collects at the feet, wash the feet after moving to a clean place.', wg),
    ], ['wudu.nullifiers']),
    unit('wudu.tayammum', 'When water cannot be used', [
      q('wudu.tayammum-need', 'Reason for tayammum', 'Tayammum is allowed when water is unavailable or its use would cause a recognised harm.', 'The texts discuss lack of accessible water (about a mile away), severe cold and illness that water would worsen; whether to delay when water is expected is deferred to a teacher. Convenience alone is not the stated reason.', wt),
      q('wudu.tayammum-intent', 'Intention in tayammum', 'Intention is fard for tayammum.', 'Intend purification or permission to perform an act such as salah that requires purification. This differs from the Hanafi classification of intention in wudu.', wt),
      q('wudu.tayammum-material', 'Material for tayammum', 'Use a clean material of the earth, such as soil, sand or stone.', 'Al-Quduri records the Hanafi position allowing substances of the earth. The material must be pure. Wood, metals, grain and ash are not of the earth; the full list is deferred to a scholar.', wt),
      q('wudu.tayammum-method', 'How tayammum is performed', 'With two contacts on clean earth, wipe the whole face, then both arms including the elbows.', 'The first contact is for the face and the second for the arms. The required areas must be covered by the wiping.', wt),
      q('wudu.tayammum-end', 'What ends tayammum', 'A wudu nullifier, or becoming able to use sufficient water, ends tayammum.', 'Gaining water while already praying also ends it; ask a teacher about that case. Tayammum does not remain a substitute once sufficient water can safely be used.', wt),
      q('wudu.tayammum-both', 'Tayammum and major impurity', 'The same tayammum method can substitute for wudu or ghusl when its conditions apply.', 'Al-Quduri explicitly gives the same method for major and minor ritual impurity.', wt),
    ], ['wudu.ghusl']),
  ]);

  const sc = 'Book of Prayer: Conditions and pillars of prayer';
  const sf = 'Book of Prayer: Description of prayer';
  const sw = 'Book of Prayer: Wajib acts of prayer';
  const ss = 'Book of Prayer: Sunnahs of prayer';
  const sb = 'Book of Prayer: What invalidates prayer';
  const sr = 'Book of Prayer: Witr';
  const salah = pack('salah', 'Salah, step by step', 'الصلاة', 'Prepare for prayer and learn its Hanafi essentials: conditions, fard, wajib, sunnah and the daily rakats. These original source-based lessons are not yet reviewed by a scholar.', 4, 'mihrab', [
    unit('salah.prepare', 'Before beginning', [
      n('salah.purification', 'Salah: ritual purification', 'Be in a state of ritual purification before starting salah.', 'Use wudu, ghusl or a valid tayammum as your situation requires. Ritual purification is a condition of prayer.', sc),
      n('salah.clean', 'Salah: a clean place', 'The body, clothing and prayer place must be free of legally unexcused impurity.', 'Cleanliness includes the places where the body rests during prayer. Detailed allowances for unavoidable impurity are outside this introductory lesson.', sc),
      n('salah.cover', 'Salah: covering', 'Cover the awrah with suitable clothing before starting prayer.', 'The required covering is a condition of salah. Learn the detailed boundaries and clothing requirements with a qualified Hanafi teacher.', sc),
      n('salah.qibla', 'Salah: direction', 'Face the qibla when able.', 'A person who can see the Kaabah faces the Kaabah itself; a person away from it faces its direction. The texts explain concessions for someone genuinely unable to do so.', sc),
      n('salah.time', 'Salah: the prayer time', 'The prayer time must have entered.', 'Have a sound basis for knowing that the time has begun before performing that obligatory prayer.', sc),
      q('salah.intention', 'Salah: intention', 'Intend the prayer in the heart when beginning it.', 'Identify the obligatory prayer being performed. A voluntary prayer needs only a general intention. When following an imam, also intend to follow that imam.', 'Book of Prayer: Conditions preceding prayer'),
    ]),
    unit('salah.fard', 'The essential acts', [
      q('salah.takbir', 'Opening the prayer', 'The opening takbir is required to enter salah.', 'Al-Quduri lists the opening consecration among six essentials. Later Hanafi works classify it as a condition (shart) of the prayer rather than one of its internal pillars; the wording is deferred to a scholar. Begin the prayer with Allahu akbar.', sf),
      q('salah.stand', 'Standing in fard salah', 'Standing is fard in obligatory prayer for someone able to stand.', 'A person with a genuine inability has concessions. This lesson describes the ordinary prayer of someone able to perform its postures.', sf),
      q('salah.recite', 'Recitation as an essential', 'Some Quran recitation is a fard element for the imam and the person praying alone, in two rakats of a fard prayer.', 'In Hanafi practice, a follower does not recite behind the imam. The wajib details of al-Fatihah and additional recitation are taught separately.', sf),
      q('salah.bow', 'Ruku', 'Bowing is a fard act of salah.', 'The bow is a distinct act before the prostrations. Perform it carefully, with the required calmness.', sf),
      q('salah.prostrate', 'Sujud', 'Prostration is a fard act of salah.', 'Each rakat has two prostrations, with a sitting between them. Placing the forehead on the ground is the fard element of sujud. Placing the nose with it is a separate wajib act, taught below.', sf),
      q('salah.final-sit', 'The final sitting', 'Sitting at the end for the duration of the tashahhud is fard.', 'The final sitting is distinct from the earlier sitting in a three- or four-rakat prayer. Reciting the tashahhud has its own wajib classification.', sf),
    ], ['salah.prepare']),
    unit('salah.wajib', 'The wajib acts', [
      n('salah.fatihah', 'Al-Fatihah', 'Reciting al-Fatihah is wajib in the required recitation.', 'For an imam or someone praying alone, recite it in the first two rakats of a fard prayer and every rakat of witr and voluntary prayer.', sw),
      n('salah.extra', 'Additional recitation', 'Add a short surah, three short ayahs or their equivalent after al-Fatihah.', 'This is wajib in the first two rakats of a fard prayer and every rakat of witr and voluntary prayer, for the imam or person praying alone.', sw),
      n('salah.first-two', 'Where recitation belongs', 'Assign the required recitation to the first two rakats of a fard prayer.', 'Nur al-Idah distinguishes this wajib arrangement from the basic obligation of recitation.', sw),
      n('salah.fatihah-first', 'Order of recitation', 'Al-Fatihah comes before the additional recitation.', 'Keeping this order is one of the wajib acts listed by Nur al-Idah.', sw),
      n('salah.calm', 'Calmness in prayer', 'Perform the essential postures with settled calmness.', 'Do not rush through bowing and prostration. Nur al-Idah lists calmness in the pillars among the wajib acts. Abu Hanifa and Muhammad hold it wajib; Abu Yusuf held it fard. Scholar review: which position the app should teach.', sw),
      n('salah.first-sit', 'The first sitting', 'The first sitting is wajib in a three- or four-rakat prayer.', 'Sit after the second rakat and recite the tashahhud before standing for the third.', sw),
      n('salah.tashahhud', 'Reciting the tashahhud', 'Reciting the tashahhud in the first and final sittings is wajib.', 'This differs from the fard duration of the final sitting itself.', sw),
      n('salah.salam', 'Ending with salam', 'Ending the prayer with salam is wajib.', 'The taught manner is to give salam to the right and then to the left.', sw),
      n('salah.qunut', 'Witr qunut', 'Qunut in witr is wajib.', 'It is recited while standing in the third rakat, after the Quran recitation and before bowing.', sw),
      n('salah.nose', 'Forehead and nose', 'Placing the nose with the forehead in prostration is wajib.', 'Nur al-Idah lists joining the nose to the forehead in prostration among the wajib acts, in the ordinary case without an excuse. The forehead alone is the fard element. Scholar review: the early Hanafi difference on forehead and nose.', sw),
    ], ['salah.fard']),
    unit('salah.sunnah', 'The sunnah manner', [
      n('salah.raise', 'Raising the hands', 'Raise the hands for the opening takbir.', 'This is part of the sunnah manner of beginning prayer; the opening takbir itself is essential. The height differs for men and women in the Hanafi books; ask a teacher.', ss),
      n('salah.opening-praise', 'Opening praise', 'Recite the opening praise at the beginning of prayer.', 'Nur al-Idah includes the opening praise and seeking refuge before recitation among the sunnahs.', ss),
      n('salah.bismillah', 'Before al-Fatihah', 'Say Bismillah quietly before al-Fatihah at the start of recitation.', 'The sunnah list also includes saying Amin quietly after al-Fatihah. Whether Bismillah is repeated before al-Fatihah in every rakat or only the first is deferred to a scholar; the Hanafi books record a difference, and this lesson does not decide it.', ss),
      n('salah.bowing-praise', 'Praise in bowing', 'Say Subhana rabbiyal-azim three times in ruku.', 'This is the sunnah praise in bowing. It accompanies the bowing posture rather than replacing it.', ss),
      n('salah.prostration-praise', 'Praise in prostration', 'Say Subhana rabbiyal-ala three times in sujud.', 'This is the sunnah praise in each prostration.', ss),
      n('salah.transitions', 'Moving between postures', 'Say the taught transition takbirs when moving into bowing and prostration.', 'The sunnah manner includes the takbirs of bowing, prostration and rising from prostration. On rising from bowing, the imam and the person praying alone say sami\'a Allahu liman hamidah, and the one praying alone also says rabbana lakal-hamd; ask a teacher about the follower.', ss),
      n('salah.later-fatiha', 'Later rakats of fard prayer', 'Reciting al-Fatihah in later rakats of a fard prayer is sunnah.', 'The books allow a choice in these rakats among reciting al-Fatihah, silence or tasbih, with reciting preferred. This concerns the imam or person praying alone in the third and fourth rakats. It does not remove the wajib recitation rules for the first two.', ss),
      n('salah.salawat', 'The final sitting after tashahhud', 'Send blessings on the Prophet ﷺ in the final sitting.', 'Then make a supplication in the taught manner before ending with salam.', ss),
    ], ['salah.wajib']),
    unit('salah.invalidators', 'Protecting the prayer', [
      q('salah.speech', 'Ordinary speech', 'In the Hanafi school, ordinary human speech invalidates salah, even if spoken forgetfully.', 'Al-Quduri distinguishes prayer recitation and remembrance from speaking during the prayer. Sounds of pain and replies to a greeting or sneeze are treated as speech in the books; ask a teacher about cases.', sf),
      n('salah.eat-drink', 'Eating and drinking', 'Eating outside food or drinking invalidates salah.', 'Details about a tiny remnant already between the teeth are a separate issue; this lesson concerns eating food brought into the mouth.', sb),
      n('salah.turn', 'Turning away', 'Deliberately turning the chest away from the qibla invalidates salah.', 'This is different from a glance. An unintended turn corrected at once is treated differently; ask a teacher. Remain facing the qibla throughout prayer when able.', sb),
      n('salah.excess-move', 'Excessive unrelated movement', 'Excessive action unrelated to prayer invalidates salah.', 'Avoid unnecessary activity. Small necessary movements and emergency situations have details best learned with a teacher.', sb),
      q('salah.laugh', 'Laughter in salah', 'Loud laughter, heard by others, by an awake adult in a prayer with bowing and prostration, invalidates salah.', 'Al-Quduri states that in this case both purification and prayer must be renewed. A smile is a different case, and laughter heard only by oneself breaks the prayer but not wudu. The funeral prayer and the prostration of recitation are outside this rule. Ask a teacher about cases.', sf),
      n('salah.deliberate-hadath', 'Deliberately breaking purification', 'Deliberately causing a ritual impurity during salah invalidates it.', 'Purification must be preserved during prayer. Accidental loss of wudu has additional classical details; renewing purification and starting again avoids teaching those exceptions here.', sb),
    ], ['salah.sunnah']),
    unit('salah.rakats', 'The daily prayers', [
      n('salah.fajr-count', 'Fajr: fard rakats', 'Fajr has 2 fard rakats.', 'The regular sunnah before Fajr is 2 rakats. These are separate from the 2 fard rakats.', 'Book of Prayer: Voluntary prayers and regular sunnahs'),
      n('salah.dhuhr-count', 'Dhuhr: fard rakats', 'Dhuhr has 4 fard rakats for a resident.', 'The regular emphasised sunnahs are 4 rakats before Dhuhr and 2 after it. The resident count is distinct from travel concessions.', 'Book of Prayer: Voluntary prayers and regular sunnahs'),
      n('salah.asr-count', 'Asr: fard rakats', 'Asr has 4 fard rakats for a resident.', 'Optional prayer before Asr is separate from these fard rakats. Travel has its own conditions and rulings.', 'Book of Prayer: Voluntary prayers and regular sunnahs'),
      n('salah.maghrib-count', 'Maghrib: fard rakats', 'Maghrib has 3 fard rakats.', 'The regular emphasised sunnah after Maghrib is 2 rakats. Maghrib is not shortened to 2 during travel.', 'Book of Prayer: Voluntary prayers and regular sunnahs'),
      n('salah.isha-count', 'Isha: fard rakats', 'Isha has 4 fard rakats for a resident.', 'The regular emphasised sunnah after Isha is 2 rakats. Witr is a separate wajib prayer.', 'Book of Prayer: Voluntary prayers and regular sunnahs'),
      n('salah.witr-count', 'Witr in the Hanafi school', 'Witr is wajib and consists of 3 rakats with one concluding salam.', 'Sit for tashahhud after the second rakat, stand for the third, and recite qunut before bowing in the third rakat.', sr),
      n('salah.witr-time', 'The time for witr', 'Pray witr after praying Isha and before true dawn.', 'A person confident of waking may delay witr until later in the night; otherwise praying it before sleeping is the safer taught practice.', 'Book of Prayer: Prayer times'),
    ], ['salah.invalidators']),
    unit('salah.sequence', 'A two-rakat prayer', [
      { id: 'salah.seq', kind: 'sequence', tr: 'Two rakats prayed alone', en: 'Order a two-rakat prayer prayed alone', steps: [
        'With the conditions fulfilled, intend the prayer and begin standing with the opening takbir.',
        'Recite the opening praise, seek refuge, then recite al-Fatihah and additional Quran.',
        'Bow for the first ruku and recite its praise.',
        'Rise from bowing and stand upright.',
        'Make the first prostration and recite its praise.',
        'Sit between the two prostrations.',
        'Make the second prostration of the first rakat.',
        'Stand for the second rakat and recite al-Fatihah and additional Quran.',
        'Bow for the second ruku, then rise and stand upright.',
        'Make the first prostration of the second rakat, sit, then make its second prostration.',
        'Sit for tashahhud, send blessings on the Prophet ﷺ, and make the taught supplication.',
        'End with salam to the right and then to the left.',
      ], note: 'This is the ordinary sequence for a person praying a two-rakat prayer alone. It contains fard, wajib and sunnah acts; it does not classify every step as equally obligatory. A follower follows the imam and does not recite Quran behind the imam in Hanafi practice.', src: citation('Mukhtasar al-Quduri', sf), reviewed: false },
    ], ['salah.rakats']),
  ]);
  return [wudu, salah];
}
