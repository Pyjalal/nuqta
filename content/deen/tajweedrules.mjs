import { F, Q, T, U, fix } from './lib.mjs';

// Hafs from Asim, by way of al-Shatibiyyah (the usual teaching in the Madinah mushaf). Letters are shown singly; no Qur'an wording is typed.
const J = (key, tr, en, note, conf) => F(key, tr, en, note, { src: 'tw-jazari', conf });
const tf = (key, tr, en, chap, conf) => F(key, tr, en, `Tuhfat al-Atfal, on ${chap}.`, { src: 'tw-tuhfa:' + chap, conf });
const sh = (key, tr, en, chap, conf) => F(key, tr, en, `al-Shatibiyyah, on ${chap}.`, { src: 'tw-shatibi:' + chap, conf });
const mj = (key, tr, en, chap, conf) => F(key, tr, en, `al-Muqaddimah al-Jazariyyah, on ${chap}.`, { src: 'tw-jazari:' + chap, conf });

export const meta = {
  id: 'tajweedrules', title: 'Tajweed Rules', titleAr: '\u0623\u062D\u0643\u0627\u0645 \u0627\u0644\u062A\u062C\u0648\u064A\u062F', order: 33, icon: 'mic',
  track: 'Qur\u2019an', src: 'tw-jazari',
  desc: 'Noon sakinah and tanween, meem sakinah, madd, qalqalah, the points and qualities of the letters, and the signs for stopping, in the recitation of Hafs from Asim. Rules only: the Qur\u2019an itself is read from a teacher and the mushaf. Awaiting scholar review.'
};
export const sources = [
  { id: 'tw-jazari', title: 'Ibn al-Jazari, al-Muqaddimah fima yajibu \u2018ala qari\u2019i al-Qur\u2019an an ya\u2018lamahu (al-Muqaddimah al-Jazariyyah)', url: 'https://shamela.ws/book/12093', license: 'Classical text, public domain. Cited by chapter title for the rules only; Nuqta summaries and questions are original, CC0-1.0.' },
  { id: 'tw-tuhfa', title: 'Sulayman al-Jamzuri, Tuhfat al-Atfal wa-l-Ghilman fi tajwid al-Qur\u2019an (Tuhfat al-Atfal)', url: 'https://alitkaan.com/%D8%AA%D8%AD%D9%81%D8%A9-%D8%A7%D9%84%D8%A3%D8%B7%D9%81%D8%A7%D9%84/', license: 'Classical teaching poem. Cited by chapter title for the rules only; Nuqta summaries and questions are original, CC0-1.0.' },
  { id: 'tw-shatibi', title: 'al-Qasim al-Shatibi, Hirz al-Amani wa-Wajh al-Tahani (al-Shatibiyyah), the poem on the seven readings, for the special cases of Hafs from Asim', url: 'https://archive.org/search?query=shatibiyyah', license: 'Classical text, public domain. Cited by topic for the rules only; Nuqta summaries and questions are original, CC0-1.0.' },
  { id: 'tw-wiki', title: 'Tajwid, terminology and the Hafs from Asim transmission, as summarised in the English Wikipedia article', url: 'https://en.wikipedia.org/wiki/Tajwid', license: 'Terminology check only; CC BY-SA text not reproduced.' },
  { id: 'tw-tamhid', title: 'Ibn al-Jazari, al-Tamhid fi \u2018Ilm al-Tajwid, chapter 4 on lahn (OpenITI text)', url: 'https://shamela.ws/book/8194', license: 'Classical text or free documentation, used for facts only; Nuqta summaries are original, CC0-1.0.' },
  { id: 'tw-tanzil', title: 'Tanzil, Pause Marks: the six stopping signs of the Madinah mushaf, after the King Fahd Complex glossary', url: 'https://tanzil.net/docs/pause_marks', license: 'Classical text or free documentation, used for facts only; Nuqta summaries are original, CC0-1.0.' },
  { id: 'tw-quduri', title: 'al-Quduri, Mukhtasar al-Quduri, chapter on the prostration of recitation (OpenITI text)', url: 'https://raw.githubusercontent.com/OpenITI/0450AH/master/data/0428AbuHusaynQuduri/0428AbuHusaynQuduri.Mukhtasar/0428AbuHusaynQuduri.Mukhtasar.Sham19Y0124336-ara1', license: 'Classical text or free documentation, used for facts only; Nuqta summaries are original, CC0-1.0.' }
];
const NS = 'noon sakinah and tanween', MS = 'meem sakinah', MD = 'madd', MK = 'the points of exit of the letters', SF = 'the qualities of the letters', WQ = 'stopping and starting';

export const units = [
  U('What tajweed is', [
    mj('tj-def', 'Tajweed (tajwid)', 'Giving every letter its right in sound and quality when reciting', 'what tajweed is', ['tj-lahn', 'tj-tartil']),
    fix(mj('tj-lahn', 'Lahn (mistake in recitation)', 'Departing from the correct sound, either clearly or subtly', 'what tajweed is', ['tj-def', 'tj-tartil']), { note: 'Ibn al-Jazari, al-Tamhid, chapter 4, on lahn.', src: 'tw-tamhid:the meaning and kinds of lahn' }),
    fix(mj('tj-jali', 'Lahn jali', 'The clear mistake, such as changing a letter or a vowel', 'what tajweed is', ['tj-khafi']), { note: 'Ibn al-Jazari, al-Tamhid, chapter 4, on lahn.', src: 'tw-tamhid:the meaning and kinds of lahn' }),
    fix(mj('tj-khafi', 'Lahn khafi', 'The subtle mistake, such as missing a ghunnah or lengthening too little', 'what tajweed is', ['tj-jali']), { note: 'Ibn al-Jazari, al-Tamhid, chapter 4, on lahn.', src: 'tw-tamhid:the meaning and kinds of lahn' }),
    fix(mj('tj-tartil', 'Tartil', 'Reciting slowly and clearly, with tajweed and with reflection', 'what tajweed is', ['tj-def', 'tj-lahn']), { note: 'Tartil is commanded in Qur\u2019an 73:4.', src: 'tw-wiki:tartil' }),
    fix(mj('tj-hafs', 'Hafs from Asim', 'The reading that most of the Muslim world uses today', 'what tajweed is', ['tj-def']), { note: 'The reading of Hafs from Asim is one of the well-known transmissions and the most widely printed today.', src: 'tw-wiki:Hafs from Asim' }),
    fix(mj('tj-isti', 'Isti\u2018adhah', 'Seeking refuge in Allah from the cursed Shaytan before reciting', 'what tajweed is', ['tj-tartil']), { note: 'al-Shatibiyyah, chapter on the isti\u2018adhah. See Qur\u2019an 16:98.', src: 'tw-shatibi:the isti\u2018adhah' }),
    Q('tj-ladder', 'Put these in order of learning, from first to last', ['Learn each letter\u2019s point of exit', 'Learn the qualities of the letters', 'Learn the rules that apply when letters meet', 'Recite to a qualified teacher and be corrected'], 'The Qur\u2019an is learned by hearing and repeating before a teacher, which no book replaces.', { src: 'tw-jazari:what tajweed is' }),
    T('tj-story', 'Why tajweed matters', [
      'Tajweed means giving each letter its due in sound and quality. A mistake in recitation is called lahn. A clear lahn, such as changing a letter or a vowel, is lahn jali. A subtle one, such as shortening a madd or missing a ghunnah, is lahn khafi.',
      'The reading taught in most places today is Hafs from Asim. The rules in this pack describe it. They support, and never replace, learning from a teacher who has heard the recitation from others.'
    ], [
      ['What is a lahn jali?', 'A clear mistake', 'A subtle mistake', 'A style of reading', 'Lahn jali is the clear mistake, such as changing a letter or a vowel.'],
      ['Which reading do these rules describe?', 'Hafs from Asim', 'Warsh from Nafi', 'Qalun from Nafi', 'The pack describes Hafs from Asim.']
    ], { src: 'tw-jazari:what tajweed is' })
  ]),

  U('Noon sakinah and tanween: the four rules', [
    tf('ns-izhar', 'Izhar (clear pronunciation)', 'Say the noon clearly, with no added ghunnah or blending, before the six throat letters', NS, ['ns-idgham', 'ns-iqlab', 'ns-ikhfa']),
    tf('ns-idgham', 'Idgham (merging)', 'Merge the noon into the following letter, before the six letters of yarmaloon', NS, ['ns-izhar', 'ns-iqlab', 'ns-ikhfa']),
    tf('ns-iqlab', 'Iqlab (changing)', 'Turn the noon into a meem sound with ghunnah when a ba follows', NS, ['ns-izhar', 'ns-idgham', 'ns-ikhfa']),
    tf('ns-ikhfa', 'Ikhfa (hiding)', 'Say the noon in a hidden way, with ghunnah, before fifteen letters', NS, ['ns-izhar', 'ns-idgham', 'ns-iqlab']),
    tf('ns-tanween', 'Tanween', 'An extra noon sound at the end of a noun, shown by a doubled vowel mark and not written as a letter', NS, ['ns-izhar']),
    tf('ns-count', 'Number of rules for noon sakinah and tanween', 'Four: izhar, idgham, iqlab and ikhfa', NS, ['ns-izhar']),
    tf('ns-ghunnah', 'Ghunnah in the noon rules', 'A nasal sound lasting about two counts', NS, ['ns-izhar']),
    T('ns-story', 'What follows the noon decides the rule', [
      'A noon with sukun, or a tanween, changes depending on the letter that comes next. If it is one of the six throat letters, the noon is said clearly (izhar). If it is one of the six letters of yarmaloon, it merges (idgham). If it is ba, it becomes a meem sound (iqlab). Before the other fifteen letters it is hidden (ikhfa).',
      'Add these up: six, six, one and fifteen make twenty-eight, the letters of the Arabic alphabet, counting the hamzah and not the silent alif. Every letter that can follow falls under one of the four rules. The next unit gives the one exception, inside a single word.'
    ], [
      ['How many letters follow the rule of ikhfa?', 'Fifteen', 'Six', 'Eleven', 'Fifteen letters, which with six, six and one make twenty-eight.'],
      ['Which letter brings iqlab?', 'Ba', 'Meem', 'Noon', 'Iqlab happens before the letter ba.']
    ], { src: 'tw-tuhfa:' + NS })
  ]),

  U('Letters of the noon rules', [
    tf('nl-izhar', 'The six letters of izhar', 'Hamzah (\u0621), ha (\u0647), ayn (\u0639), haa (\u062D), ghayn (\u063A), khaa (\u062E)', NS, ['nl-idgham', 'nl-ghunnah']),
    tf('nl-idgham', 'The six letters of idgham', 'Ya, ra, meem, lam, waw, noon, remembered as yarmaloon', NS, ['nl-izhar', 'nl-ghunnah']),
    tf('nl-ghunnah', 'Idgham with ghunnah', 'Before ya, noon, meem and waw', NS, ['nl-bila']),
    tf('nl-bila', 'Idgham without ghunnah', 'Before lam and ra', NS, ['nl-ghunnah']),
    tf('nl-iqlab', 'The one letter of iqlab', 'Ba (\u0628)', NS, ['nl-izhar']),
    tf('nl-ikhfa-count', 'The number of letters of ikhfa', 'Fifteen', NS, ['nl-izhar']),
    tf('nl-same-word', 'Noon and a letter of yarmaloon in one word', 'Izhar, because idgham of the noon only happens across two words', NS, ['nl-ghunnah']),
    tf('nl-throat', 'Why the throat letters give izhar', 'Their points of exit are far from the noon, which comes from the tongue tip', NS, ['nl-izhar']),
    tf('nl-ghunnah-lost', 'Idgham bila ghunnah: what happens to the noon', 'It merges fully into the lam or ra, with no nasal sound', NS, ['nl-bila']),
    T('nl-story', 'Reading the letters after a noon', [
      'Yarmaloon is a word built to remember the six idgham letters: ya, ra, meem, lam, waw, noon. Four of them give idgham with ghunnah (ya, noon, meem, waw, remembered as yanmu) and two give idgham without ghunnah (lam and ra).',
      'There is one exception. When the noon and a yarmaloon letter fall within one word, as in the word dunya, the noon is said clearly. Teachers call this izhar mutlaq.'
    ], [
      ['Which of these letters gives idgham without ghunnah?', 'Ra', 'Ya', 'Noon', 'Only lam and ra give idgham without ghunnah.'],
      ['How is the noon said in a word like dunya?', 'Clearly', 'Merged', 'Changed to meem', 'When both letters are in one word the noon is clear.']
    ], { src: 'tw-tuhfa:' + NS })
  ]),

  U('Meem sakinah, ghunnah and lam', [
    tf('ms-ikhfa', 'Ikhfa shafawi', 'A meem sakinah is hidden with ghunnah before ba', MS, ['ms-idgham', 'ms-izhar']),
    tf('ms-idgham', 'Idgham shafawi', 'A meem sakinah merges into a following meem, with ghunnah', MS, ['ms-ikhfa', 'ms-izhar']),
    tf('ms-izhar', 'Izhar shafawi', 'A meem sakinah is said clearly before all other letters', MS, ['ms-ikhfa', 'ms-idgham']),
    tf('ms-care', 'Care in izhar shafawi', 'Do not blur the meem before waw and fa', MS, ['ms-izhar']),
    tf('ms-count', 'Number of rules of meem sakinah', 'Three', MS, ['ns-count']),
    tf('ms-mushaddad', 'Ghunnah mushaddadah', 'A noon or meem with a shaddah, held with ghunnah for about two counts', MS, ['ns-ghunnah']),
    fix(mj('lam-shams', 'Lam shamsiyyah', 'The lam of al- is not said and the next letter is doubled', 'the lam of the definite article', ['lam-qamar']), { note: 'Tuhfat al-Atfal, on the lam of the definite article.', src: 'tw-tuhfa:the lam of the definite article' }),
    fix(mj('lam-qamar', 'Lam qamariyyah', 'The lam of al- is said clearly', 'the lam of the definite article', ['lam-shams']), { note: 'Tuhfat al-Atfal, on the lam of the definite article.', src: 'tw-tuhfa:the lam of the definite article' }),
    fix(mj('lam-count', 'Letters of lam shamsiyyah and qamariyyah', 'Fourteen each', 'the lam of the definite article', ['ns-count']), { note: 'Tuhfat al-Atfal, on the lam of the definite article.', src: 'tw-tuhfa:the lam of the definite article' }),
    T('ms-story', 'Meem and lam', [
      'The meem sakinah has three rules. Before ba it is hidden with ghunnah (ikhfa shafawi). Before another meem it merges with ghunnah (idgham shafawi). Before every other letter it is clear (izhar shafawi), and one takes care not to blur it before waw or fa.',
      'The lam of the definite article is either said or not said. Before fourteen letters, the sun letters, it is not said and the next letter is doubled. Before the other fourteen, the moon letters, it is clear.'
    ], [
      ['What happens to a meem sakinah before ba?', 'It is hidden with ghunnah', 'It becomes noon', 'It is dropped', 'This is ikhfa shafawi.'],
      ['How many sun letters are there?', 'Fourteen', 'Seven', 'Twenty-eight', 'Fourteen sun letters and fourteen moon letters.']
    ], { src: 'tw-tuhfa:' + MS })
  ]),

  U('Madd: lengthening', [
    tf('md-natural', 'Madd tabii (natural)', 'Two counts, the base length of the madd letters', MD, ['md-muttasil', 'md-lazim']),
    tf('md-muttasil', 'Madd muttasil (connected)', 'A madd letter and a hamzah in the same word, lengthened four or five counts', MD, ['md-natural', 'md-munfasil']),
    tf('md-munfasil', 'Madd munfasil (separated)', 'A madd letter at the end of one word and a hamzah at the start of the next, lengthened four or five counts', MD, ['md-muttasil', 'md-natural']),
    tf('md-lazim', 'Madd lazim (necessary)', 'A madd letter followed by a letter with sukun or shaddah that stays, lengthened six counts', MD, ['md-natural', 'md-muttasil']),
    tf('md-arid', 'Madd arid lil-sukun', 'A madd before a letter that takes sukun only because one stops, two, four or six counts', MD, ['md-lazim']),
    tf('md-leen', 'Madd leen', 'A waw or ya with sukun after a fatha, when stopping at the end of a word: two, four or six counts', MD, ['md-arid']),
    tf('md-letters', 'The three madd letters', 'Alif after fatha, waw after damma, ya after kasra, each with sukun', MD, ['md-natural']),
    tf('md-count', 'What a count means in madd', 'About the time of one finger movement or of a short vowel', MD, ['md-natural']),
    T('md-story', 'Why one counts in madd', [
      'A madd letter is one of three: an alif after a fatha, a waw with sukun after a damma, or a ya with sukun after a kasra. Without a hamzah or sukun after it, the madd is natural and lasts two counts.',
      'If a hamzah follows in the same word, the madd is connected (muttasil) and is lengthened more. If the hamzah is in the next word, it is separated (munfasil). If a sukun or shaddah follows and stays, the madd is necessary (lazim) and reaches six counts.'
    ], [
      ['How long is the natural madd?', 'Two counts', 'Six counts', 'One count', 'The natural madd lasts two counts.'],
      ['Which madd is always six counts in Hafs?', 'Madd lazim', 'Madd tabii', 'Madd leen', 'The necessary madd is always six. Madd leen may be two, four or six at a stop.']
    ], { src: 'tw-tuhfa:' + MD })
  ]),

  U('Qalqalah and the heavy letters', [
    mj('qq-letters', 'Letters of qalqalah', 'Qaf (\u0642), ta (\u0637), ba (\u0628), jim (\u062C), dal (\u062F)', 'qalqalah', ['qq-mnemonic']),
    mj('qq-mnemonic', 'The memory phrase for qalqalah', 'Qutb jad', 'qalqalah', ['qq-letters']),
    mj('qq-meaning', 'Qalqalah (echoing)', 'A slight bounce of sound when a qalqalah letter has sukun', 'qalqalah', ['qq-letters']),
    mj('qq-big', 'Qalqalah kubra (greater)', 'On a qalqalah letter when one stops on it, the strongest echo', 'qalqalah', ['qq-small']),
    mj('qq-small', 'Qalqalah sughra (smaller)', 'On a qalqalah letter with sukun in the middle of a word, or when reading on without stopping', 'qalqalah', ['qq-big']),
    mj('hv-letters', 'The seven heavy letters (isti\u2018la)', 'Khaa (\u062E), sad (\u0635), dad (\u0636), ghayn (\u063A), heavy taa (\u0637), qaf (\u0642), zaa (\u0638)', 'heavy and light letters', ['qq-letters']),
    mj('hv-mnemonic', 'The memory phrase for the heavy letters', 'Khussa daghtin qizh', 'heavy and light letters', ['qq-mnemonic']),
    mj('hv-lam', 'Lam in the name Allah', 'Heavy after fatha or damma, light after kasra', 'heavy and light letters', ['hv-letters']),
    T('qq-story', 'Echo and weight', [
      'Five letters echo when they carry sukun: qaf, the heavy taa (\u0637), ba, jim and dal. The phrase qutb jad helps to remember them. The echo is strongest when the letter comes at a stop, and lighter in the middle of a word.',
      'Seven letters are said with a full, heavy sound because the back of the tongue rises toward the palate: khaa, sad, dad, ghayn, the heavy taa (\u0637), qaf and zaa (\u0638). The lam in the name Allah is heavy after a fatha or damma and light after a kasra.'
    ], [
      ['How many letters have qalqalah?', 'Five', 'Seven', 'Three', 'Qaf, the heavy taa (\u0637), ba, jim and dal.'],
      ['When is the lam of Allah light?', 'After a kasra', 'After a fatha', 'After a damma', 'It is heavy after fatha or damma and light after kasra.']
    ], { src: 'tw-jazari:qalqalah' })
  ]),

  U('Makharij: where letters come from', [
    fix(tf('mk-count', 'The number of general areas of exit', 'Five: the empty space, the throat, the tongue, the lips and the nasal passage', MK, ['mk-specific']), { note: 'al-Muqaddimah al-Jazariyyah, on the points of exit of the letters.', src: 'tw-jazari:the points of exit of the letters' }),
    fix(tf('mk-specific', 'The number of specific points of exit most teachers count', 'Seventeen', MK, ['mk-count']), { note: 'al-Muqaddimah al-Jazariyyah, on the points of exit of the letters.', src: 'tw-jazari:the points of exit of the letters' }),
    fix(tf('mk-jawf', 'The jawf (empty space)', 'The place of the three madd letters', MK, ['mk-halq']), { note: 'al-Muqaddimah al-Jazariyyah, on the points of exit of the letters.', src: 'tw-jazari:the points of exit of the letters' }),
    fix(tf('mk-halq', 'The throat (halq)', 'Hamzah, ha, ayn, haa, ghayn and khaa, in three parts', MK, ['mk-jawf']), { note: 'al-Muqaddimah al-Jazariyyah, on the points of exit of the letters.', src: 'tw-jazari:the points of exit of the letters' }),
    fix(tf('mk-deep', 'The deepest part of the throat', 'Hamzah (\u0621) and ha (\u0647)', MK, ['mk-halq']), { note: 'al-Muqaddimah al-Jazariyyah, on the points of exit of the letters.', src: 'tw-jazari:the points of exit of the letters' }),
    fix(tf('mk-lips', 'The lips (shafatayn)', 'Ba, meem and waw, and fa from the lower lip with the teeth', MK, ['mk-jawf']), { note: 'al-Muqaddimah al-Jazariyyah, on the points of exit of the letters.', src: 'tw-jazari:the points of exit of the letters' }),
    fix(tf('mk-khayshum', 'The khayshum (nasal passage)', 'The place of the ghunnah', MK, ['mk-jawf']), { note: 'al-Muqaddimah al-Jazariyyah, on the points of exit of the letters.', src: 'tw-jazari:the points of exit of the letters' }),
    fix(tf('mk-tongue', 'How many letters come from the tongue', 'Eighteen', MK, ['mk-count']), { note: 'al-Muqaddimah al-Jazariyyah, on the points of exit of the letters.', src: 'tw-jazari:the points of exit of the letters' }),
    fix(tf('mk-dad', 'The dad', 'Said from the side of the tongue against the upper molars', MK, ['mk-tongue']), { note: 'al-Muqaddimah al-Jazariyyah, on the points of exit of the letters.', src: 'tw-jazari:the points of exit of the letters' }),
    fix(T('mk-story', 'Five areas of exit', [
      'The letters have five general areas of exit: the jawf, the empty space of the mouth and throat from which the three madd letters flow; the throat; the tongue; the lips; and the khayshum, the nasal passage that gives ghunnah.',
      'Most teachers divide these into seventeen specific points. Three are in the throat, ten in the tongue, which gives eighteen letters, two at the lips, one in the jawf and one in the khayshum. The best way to learn a point of exit is to say the letter with sukun after a hamzah and listen to where it stops.'
    ], [
      ['Which area gives the three madd letters?', 'The jawf', 'The lips', 'The tongue', 'The three madd letters flow from the jawf.'],
      ['How many letters come from the tongue?', 'Eighteen', 'Six', 'Twelve', 'Eighteen letters come from the tongue.']
    ], { src: 'tw-tuhfa:' + MK }), { src: 'tw-jazari:the points of exit of the letters' })
  ]),

  U('Sifat: qualities of the letters', [
    mj('sf-def', 'Sifat', 'The qualities a letter has as it is said, such as strength, softness or lift of the tongue', SF, ['sf-hams']),
    mj('sf-hams', 'Hams (whisper)', 'The airflow continues as the letter is said; ten letters', SF, ['sf-jahr']),
    mj('sf-jahr', 'Jahr (loudness)', 'The airflow is held back as the letter is said; all the letters not in hams', SF, ['sf-hams']),
    mj('sf-shiddah', 'Shiddah (strength)', 'The sound stops fully at the point of exit; eight letters', SF, ['sf-rakhawah']),
    mj('sf-rakhawah', 'Rakhawah (softness)', 'The sound flows on as the letter is said; five letters are between this and shiddah', SF, ['sf-shiddah']),
    mj('sf-istila', 'Isti\u2018la (rising)', 'The back of the tongue rises toward the palate; seven letters', SF, ['sf-istifal']),
    mj('sf-istifal', 'Istifal (lowering)', 'The tongue stays low; all the letters not in isti\u2018la', SF, ['sf-istila']),
    mj('sf-itbaq', 'Itbaq (covering)', 'The tongue is pressed to the palate; four letters: sad (\u0635), dad (\u0636), taa (\u0637), zaa (\u0638)', SF, ['sf-infitah']),
    mj('sf-infitah', 'Infitah (opening)', 'The tongue stays open from the palate and is not pressed to it; all other letters', SF, ['sf-itbaq']),
    T('sf-story', 'Qualities come in opposites', [
      'Most qualities of the letters come in pairs: hams and jahr, shiddah and rakhawah, isti\u2018la and istifal, itbaq and infitah. A letter has one from each pair, except that five letters stand between shiddah and rakhawah.',
      'Learning them lets a student compare letters that sound close, such as sin and sad. They differ in isti\u2018la and itbaq: the sad is heavy and covers, the sin is light.'
    ], [
      ['What is the opposite of istifal?', 'Isti\u2018la', 'Hams', 'Infitah', 'Isti\u2018la (rising) is the opposite of istifal (lowering).'],
      ['How many letters have itbaq?', 'Four', 'Seven', 'Ten', 'Sad (\u0635), dad (\u0636), taa (\u0637) and zaa (\u0638).']
    ], { src: 'tw-jazari:' + SF })
  ]),

  U('Stopping and starting', [
    mj('wq-def', 'Waqf', 'Stopping on a word with a breath, with intent to continue', WQ, ['wq-qat']),
    mj('wq-qat', 'Qat\u2018', 'Ending the recitation altogether', WQ, ['wq-def']),
    mj('wq-sakt', 'Sakt', 'A short pause without a breath, then continuing', WQ, ['wq-def']),
    mj('wq-tamm', 'Waqf tamm', 'Stopping where the meaning is complete and does not depend on what follows', WQ, ['wq-kafi']),
    mj('wq-kafi', 'Waqf kafi', 'Stopping where the sentence is complete but the meaning still connects to what follows', WQ, ['wq-tamm']),
    mj('wq-qabih', 'Waqf qabih', 'Stopping where the meaning breaks or is distorted; one should not stop here', WQ, ['wq-tamm']),
    fix(mj('wq-lazim', 'The sign for waqf lazim in the mushaf', 'A small meem: stop here, so that the meaning is not confused', WQ, ['wq-la']), { note: 'Tanzil, Pause Marks, after the King Fahd Complex glossary for the Madinah mushaf.', src: 'tw-tanzil:pause marks' }),
    fix(mj('wq-la', 'The sign for la in the mushaf', 'Do not stop here; if breath fails, begin again from a few words earlier', WQ, ['wq-lazim']), { note: 'Tanzil, Pause Marks, after the King Fahd Complex glossary for the Madinah mushaf.', src: 'tw-tanzil:pause marks' }),
    mj('wq-ibtida', 'Ibtida\u2019', 'Starting again after a stop, which also needs a place where the meaning is sound', WQ, ['wq-def']),
    T('wq-story', 'Where to stop', [
      'Reciters need to breathe, so they stop. A stop is waqf, a short pause without breath is sakt, and ending the recitation is qat\u2018. Stops are graded by how much the meaning stands alone: tamm (complete), kafi (sufficient), hasan (fine) and qabih (bad).',
      'The Madinah mushaf marks stops with small signs: a meem for a stop that should be kept so the meaning is not confused, la for no stop, and others for stops that are better, or allowed. The aim is that the listener never hears a meaning that the ayah does not give.'
    ], [
      ['What is a sakt?', 'A short pause without a breath', 'A long stop with a breath', 'A way of ending a surah', 'Sakt is a short pause without a breath.'],
      ['What is waqf qabih?', 'A bad place to stop', 'A stop with ghunnah', 'A required stop', 'Qabih means the meaning is broken or distorted.']
    ], { src: 'tw-jazari:' + WQ })
  ]),

  U('Special places in Hafs from Asim', [
    sh('sp-sakt', 'Where Hafs makes a sakt', 'In four places in the usual list: Surah 18:1 to 18:2, 36:52, 75:27 and 83:14', 'the special cases of Hafs', ['sp-imalah']),
    sh('sp-imalah', 'Imalah in Hafs', 'Only in one word, in Surah 11:41', 'the special cases of Hafs', ['sp-sakt']),
    sh('sp-ishmam', 'Ishmam in Hafs', 'Rounding the lips without a sound during the doubled noon of one word, Surah 12:11', 'the special cases of Hafs', ['sp-sakt']),
    sh('sp-tashil', 'Tashil in Hafs', 'Easing the second hamzah, required in one word, Surah 41:44', 'the special cases of Hafs', ['sp-sakt']),
    sh('sp-ref', 'Where to check these places', 'In a mushaf of Hafs from Asim, with a teacher, since they are recited by hearing', 'the special cases of Hafs', ['sp-sakt']),
    fix(sh('sp-sajdah', 'Sajdat al-tilawah in the Hanafi school', 'Wajib on the reciter and the listener, at fourteen places in the Qur\u2019an', 'the special cases of Hafs', ['sp-sakt']), { note: 'Mukhtasar al-Quduri, chapter on the prostration of recitation. The fourteen include Surah Sad (38:24) and the first place in Surah al-Hajj (22:18). Many mushafs also mark 22:77, which is not a place of prostration of recitation for Hanafis.', src: 'tw-quduri:the prostration of recitation' }),
    sh('sp-muqattaat', 'Opening letters of surahs', 'Pronounced by their letter names, not as words, with their own madd', 'the special cases of Hafs', ['sp-sakt']),
    fix(sh('sp-basmalah', 'Between two surahs', 'Hafs always says the basmalah, except between Surah 8 and Surah 9', 'the special cases of Hafs', ['sp-sakt']), { note: 'al-Shatibiyyah, chapter on the basmalah: Asim says it between every two surahs. A sakt, or joining without basmalah, belongs to other readings such as Warsh. Between al-Anfal and at-Tawbah one stops, makes a sakt or joins, with no basmalah.', src: 'tw-shatibi:the basmalah' }),
    sh('sp-tawbah', 'The start of Surah 9', 'No basmalah is said at the start of Surah at-Tawbah', 'the special cases of Hafs', ['sp-sakt']),
    T('sp-story', 'A few cases to learn from a teacher', [
      'Hafs from Asim has a few special cases that one learns by listening: sakt in four places (Surah 18:1-2, 36:52, 75:27, 83:14), imalah in one word (Surah 11:41), ishmam (Surah 12:11) and tashil (Surah 41:44).',
      'The pack lists the references, not the words. Open the mushaf at each place and listen to a teacher, because these rules cannot be learned from a description alone.'
    ], [
      ['How many places have sakt in Hafs?', 'Four', 'One', 'Nine', 'Four places: 18:1-2, 36:52, 75:27 and 83:14.'],
      ['Where is imalah in Hafs?', 'Surah 11:41', 'Surah 2:1', 'Surah 112:1', 'Imalah is found only in Surah 11:41.']
    ], { src: 'tw-shatibi:the special cases of Hafs' })
  ])
];
