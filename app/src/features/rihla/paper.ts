import type { Story } from './routes.ts';
const story: Record<string, Story> = {
  'p-samarkand': { src: ['bloom'],
    text: 'A story told in the eleventh century by al-Tha’alibi says that Chinese prisoners, taken at the battle of Talas in 751, taught Samarkand to make paper. It is a good story and may hold some truth. But in 1933 scholars dug a ruined mountain fort near Samarkand, and among the letters its last lord had left there, some were written on paper. He fled to that fort in 722. Paper had been moving along the merchant road before any battle.',
    ask: { k: 'pick', q: 'Letters on paper, hidden near Samarkand in 722. What do they do to the story of the prisoners of 751?', a: [
      ['They show that nobody was captured at Talas', 'They say nothing about the battle. There may well have been prisoners, and some may have known the craft.'],
      ['They show that paper was used here before the battle', 'The prisoners may have helped, but they cannot have brought the first sheets.', 1],
      ['Nothing: a written story outweighs a few scraps', 'Al-Tha’alibi wrote about 270 years later. The scraps were there at the time.']],
      learn: 'The first Arabic word for paper, kaghad, points the same way: it came from Sogdian, the language of the merchants of this region. When a neat story and an object disagree about a date, look hard at the object.' } },
  'p-baghdad': { src: ['bloom'],
    text: 'In the 790s the vizier’s family brought papermaking to Baghdad, and government offices changed over to it. Papyrus came only from Egypt, and parchment took a whole flock for one large book. Paper could be made anywhere there were rags and running water. Soon there was a Stationers’ Market with more than a hundred shops. The writer al-Jahiz is said to have rented such shops by the day, so that he could sit among the books and read whatever was in stock.',
    ask: { k: 'pick', q: 'You run the tax office. Someone could scrape a figure off a page and write a larger one. Which sheet protects you best?', a: [
      ['Parchment', 'Skin is tough and its surface can be scraped clean. That is why old parchments are often written on twice.'],
      ['Papyrus', 'Ink stays on the surface and can be washed or wiped away.'],
      ['Paper', 'Ink sinks into the fibres. Scrape it and the damage shows.', 1]],
      learn: 'Safety from forgery is one reason given for the change. It is a small physical fact with a large effect: a state could trust its own records, and send them everywhere cheaply.' } },
  'p-damascus': { src: ['bloom'],
    text: 'In the Vatican library is a Greek book on Arab paper, the oldest that survives, probably copied in Damascus about the year 800. It shows a craft already good enough for scholars of another faith to trust. In 952 a mathematician working in this city, al-Uqlidisi, wrote down a way of doing sums with ink on paper. Until then people had reckoned with a finger in a tray of dust, rubbing out each step as they went. On paper every step stayed where you put it.',
    ask: { k: 'pick', q: 'You multiply two long numbers in the dust tray, and the answer looks wrong. Why was paper better for this?', a: [
      ['Numbers written in ink are more exact', 'The digits are the same in dust or ink. Think about what is left when the sum is finished.'],
      ['You can go back over every step and find the slip', 'In dust each stage is rubbed out to make room for the next.', 1],
      ['Paper was cheaper than dust', 'Hardly. Dust costs nothing. The sheet had to earn its price some other way.']],
      learn: 'He rearranged the Indian methods so that no figure needed to be moved or rubbed out. The habit of keeping your working, which every mathematics teacher still asks for, needed a cheap sheet.' } },
  'p-cairo': { src: ['bloom'],
    text: 'Egypt had made papyrus for three thousand years. By the late tenth century the craft was gone. A Persian visitor, some time between 1035 and 1042, saw Cairo’s grocers hand over their goods already wrapped in paper, free of charge. In a storeroom of an old synagogue some 300,000 torn pages were found: letters, school exercises, shopping lists and marriage contracts, most of them paper. The oldest dated Arabic book on paper that is still kept, now in Leiden, was finished in Dhu al-Qa’da 252.',
    ask: { k: 'date', from: 'ah', year: 252, month: 11, tol: 3, q: 'Its copyist finished it in Dhu al-Qa’da 252. Find that year on the upper scale and read the common era.',
      learn: 'It was November or December 866. That book is a study of rare words in the sayings of the Prophet, peace be upon him. It is nearly six hundred years older than Gutenberg’s press.' } },
  'p-mahdia': { src: ['bloom'],
    text: 'Al-Mu’izz ibn Badis ruled from Kairouan and later withdrew to Mahdia, on the coast, where he died in 1062. A book under his name, The Support of Scribes, gives recipes for pens, inks, dyes, glue and paper. It is the only medieval book on these crafts to survive whole. A great Qur’an copied at Kairouan in 1020, early in his reign, was still on parchment: in the west people trusted skin for scripture long after they wrote their letters on paper.',
    ask: { k: 'order', q: 'Make a sheet of paper from rags. What comes first?', a: [
      ['Soak the rags and beat them to pulp', 'first'], ['Stir the pulp into a vat of water', 'second'], ['Lift a sheet out on a screen and let it drain', 'third'], ['Coat the dry sheet with starch and polish it', 'last']],
      learn: 'The starch coat, called sizing, stops ink from spreading. Ibn Badis gives rice starch, or chalk and starch in equal parts. A smooth polish then let the reed pen glide. His own recipe starts from raw flax, an old method: working papermakers had long since turned to rags and worn-out rope.' } },
  'p-fez': { src: ['bloom'],
    text: 'Fez sits where a fast river drops through the middle of the town, which suits any craft that needs a great deal of clean water. Paper was already made here in the eleventh century. By the end of the twelfth, one writer reports four hundred paper mills. The number is hard to check and may count every small workshop with a beating trough. Even so, it tells you what people thought of when they thought of Fez.',
    ask: { k: 'pick', q: 'A chronicle says a town of this size had 400 paper mills. How should you repeat it?', a: [
      ['Fez had 400 paper mills', 'It may have. But we have one report, and no list, tax roll or dig that confirms the count.'],
      ['A writer reports 400 mills; the count may include very small workshops', 'It keeps the evidence, says whose it is, and shows how sure we are.', 1],
      ['The figure is large, so leave it out', 'A doubtful number still carries news: papermaking here was famous.']],
      learn: 'Round numbers in old books are often a way of saying “very many”. Naming the source lets the next reader judge for themselves.' } },
  'p-xativa': { src: ['bloom', 'mela'],
    text: 'Across the strait, at Xàtiva near Valencia, stands the first papermaking town recorded in Europe. A document mentions it in 1056. The geographer al-Idrisi, writing a century later for a king in Sicily, said that its paper had no match anywhere and was sent both east and west. When the town passed to Christian rule in the thirteenth century its Muslim papermakers went on working, and sold to the new king’s offices.',
    ask: { k: 'pin', tol: 300, q: 'Mark Xàtiva on the chart. It lies near the Mediterranean coast of al-Andalus, a little south of Valencia and across the water from Algiers.',
      learn: 'It lies at 39° north, about 270 km across the sea from the African shore. English “ream” still remembers this passage: from French, from Spanish resma, from Arabic rizma, a bundle.' } },
  'p-tabriz': { src: ['bloom', 'rab-rashidi'],
    text: 'After the Mongol conquest, Iran made the finest paper yet seen. At Tabriz the vizier Rashid al-Din built a quarter with a mosque, hospital and workshops, and in 1309 signed the deed of its endowment. Later clauses paid for copies of his own books to be made every year in Arabic and in Persian and sent out to other towns. A Qur’an copied for the sultan between 1306 and 1309 has pages 72 by 50 centimetres, five lines to each.',
    ask: { k: 'pick', q: 'Those pages are 72 by 50 cm. A scribe folds one sheet once, down the middle, to give two leaves. How large was the sheet the papermaker lifted?', a: [
      ['72 by 50 cm', 'That is a single leaf. Folded once, a sheet gives two.'],
      ['Roughly 110 by 80 cm, with room to trim', 'Two leaves of 50 cm side by side, plus the edges cut away.', 1],
      ['About 220 by 150 cm', 'That would cut into eight leaves, not two. No one could lift such a frame full of wet pulp.']],
      learn: 'Its long side was about 110 cm. A screen that size, full of water, needs strong arms and a steady pair of hands at each end. More than two thousand leaves were needed for the whole set.' } },
  'p-fabriano': { src: ['bloom'],
    text: 'In the hills of central Italy, after about 1276, millers at Fabriano used the force of falling water to beat their rags. Their paper cost less. They also bent a little wire into a shape and fixed it to the screen, so that every sheet carried the maker’s mark inside it. By the middle of the next century their sheets were being sold back across the sea. In 1350 the sultan of Tunis wrote a letter on paper bearing an Italian griffin.',
    ask: { k: 'pick', q: 'A letter from the sultan of Tunis, in Arabic, dated 1350, on paper with a griffin inside it. What does the sheet prove?', a: [
      ['An Italian wrote the letter', 'The words and the seal are the sultan’s. The mark belongs to whoever made the blank sheet.'],
      ['Italian paper was already being sold in North Africa', 'The maker’s mark is fixed in the sheet before anyone writes on it.', 1],
      ['The letter is a forgery', 'A forger can copy a hand. But this mark fits its time and its trade.']],
      learn: 'The craft had gone round in a circle, and the pupil now undersold the teacher. Held to the light, a sheet of paper is a small document about itself.' } },
};
export default story;
