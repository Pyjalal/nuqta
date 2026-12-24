import { F, Q, T, U, fix } from './lib.mjs';

// From Madinah to the Ottomans. Years are CE (Hijri year in the note where it helps). Map points are approximate (to about 0.01 degree).
// Items marked 'ih-wiki' have dates or coordinates read in the English Wikipedia article summaries during the build; the others
// follow the standard dating found in general histories and are marked 'ih-std'. Awaiting scholar review either way.
const P = '\uFDFA';
const E = (key, cue, year, place, lat, lon, note, o = {}) => F(key, cue, `${year} CE, ${place}`, note, { src: o.src ?? 'ih-std', meta: { year, place: place.split(',')[0], lat, lon }, conf: o.conf });
const C = (key, cue, city, lat, lon, note, o = {}) => F(key, cue, city, note, { src: o.src ?? 'ih-std', meta: { place: city, lat, lon }, conf: o.conf });
const S = (key, title, body, qs, src, meta) => T(key, title, body, qs, { src, meta });
const W = { src: 'ih-wiki' };

export const meta = {
  id: 'islamichistory', title: 'Islamic History: Madinah to the Ottomans', titleAr: '\u062A\u0627\u0631\u064A\u062E \u0627\u0644\u0625\u0633\u0644\u0627\u0645', order: 38, icon: 'map',
  track: 'Prophets and history', src: 'ih-std',
  desc: 'Places and dates from the Hijrah to the end of the Ottoman caliphate, with a map point for every place. Years are CE, with the Hijri year given where it helps. Map points are approximate. Awaiting scholar review.'
};
export const sources = [
  { id: 'ih-wiki', title: 'Dates, map points or both read in the summaries of the English Wikipedia articles: Hijrah, Medina, Battle of Badr, Conquest of Mecca, Ridda wars, Yarmouk, al-Qadisiyyah, Siege of Jerusalem (637), Fustat, Kufa, Basra, Nahavand, Battle of Karbala, Dome of the Rock, Umayyad Mosque, Battle of Tours, Gibraltar, Abbasid Caliphate, Battle of Talas, Round City of Baghdad, Samarra, Al-Azhar University, Cairo, Suleymaniye Mosque, Topkapi Palace, Osman I, Selim I', url: 'https://en.wikipedia.org/wiki/Early_Muslim_conquests', license: 'Facts and coordinates only; CC BY-SA article text is not reproduced. Nuqta summaries and questions are original, CC0-1.0.' },
  { id: 'ih-std', title: 'Standard dating found in general histories of the Islamic world (for example the Encyclopaedia of Islam, Third Edition). Not re-read line by line for this pack, so every date in this group should be checked by a reviewer', url: 'https://referenceworks.brill.com/display/db/EI3O', license: 'Dates and places only. Nuqta summaries and questions are original, CC0-1.0.' }
];

export const units = [
  U('Madinah and the Prophet\u2019s ' + P + ' lifetime', [
    E('hijrah', 'The Hijrah of the Prophet ' + P + ' from Makkah to Madinah', 622, 'Madinah', 24.47, 39.61, 'The first year of the Hijri calendar (1 AH).', { ...W, conf: ['badr', 'makkah', 'farewell'] }),
    fix(E('quba', 'The mosque at Quba, built on his arrival', 622, 'Quba, near Madinah', 24.44, 39.62, 'Traditionally the first mosque of Islam; the year is that of the Hijrah.', { conf: ['hijrah', 'badr'] }), { conf: ['badr', 'makkah', 'farewell'] }),
    fix(E('nabawi', 'The founding of the Prophet\u2019s Mosque', 622, 'Madinah (Masjid al-Nabawi)', 24.47, 39.61, 'Built in the first year after the Hijrah.', { conf: ['quba', 'hijrah'] }), { conf: ['badr', 'makkah', 'farewell'] }),
    E('badr', 'The battle of Badr', 624, 'Badr, southwest of Madinah', 23.73, 38.77, 'Fought on 13 March 624 (2 AH).', { ...W, conf: ['hijrah', 'makkah'] }),
    E('makkah', 'The opening (conquest) of Makkah', 630, 'Makkah', 21.42, 39.82, 'In 8 AH, late 629 or early 630 by the Gregorian count.', { ...W, conf: ['hijrah', 'badr'] }),
    E('farewell', 'The Farewell Pilgrimage', 632, 'Arafah, near Makkah', 21.35, 39.98, 'In 10 AH, in the last year of his life.', { conf: ['makkah', 'death'] }),
    E('death', 'The passing of the Prophet ' + P, 632, 'Madinah', 24.47, 39.61, 'In Rabi al-Awwal, 11 AH; Abu Bakr (RA) became the first caliph.', { ...W, conf: ['farewell', 'makkah'] }),
    S('madinah-story', 'Madinah, the first city', [
      'In 622 CE, the Prophet ' + P + ' reached Madinah. This year begins the Hijri calendar. He built a mosque there, and the first mosque of Islam is traditionally the one at Quba.',
      'In 624 the Muslims met the Quraysh at Badr, and in 630 Makkah was opened. The Prophet ' + P + ' performed the Farewell Pilgrimage in 632 and passed away in Madinah the same year.'
    ], [
      ['Which year marks the Hijrah and the start of the Hijri calendar?', '622 CE', '610 CE', '632 CE', 'The Hijrah is dated 622 CE.'],
      ['Where was the Prophet ' + P + ' when he passed away in 632?', 'Madinah', 'Makkah', 'Taif', 'He passed away in Madinah.']
    ], 'ih-std', { year: 622, place: 'Madinah', lat: 24.47, lon: 39.61 })
  ], { meta: { year: 622, place: 'Madinah', lat: 24.47, lon: 39.61 } }),

  U('The Rightly Guided Caliphs: lands and cities', [
    E('ridda', 'The Ridda wars under Abu Bakr (RA)', 632, 'Arabia', 24.0, 45.0, 'They ran from 632 to 633 CE (11 to 12 AH).', { ...W, conf: ['yarmuk'] }),
    E('yarmuk', 'The battle of the Yarmuk', 636, 'Yarmuk River, Syria', 32.81, 35.96, 'A decisive victory that ended Byzantine rule in Syria (15 AH).', { ...W, conf: ['qadisiyyah', 'jerusalem'] }),
    E('qadisiyyah', 'The battle of al-Qadisiyyah', 636, 'al-Qadisiyyah, Iraq', 31.58, 44.5, 'Fought in November 636 against the Sasanian army (15 AH).', { ...W, conf: ['yarmuk', 'nahavand'] }),
    E('jerusalem', 'The surrender of Jerusalem to Umar (RA)', 637, 'Jerusalem', 31.78, 35.22, 'The siege began in November 636; the Patriarch Sophronius surrendered the city.', { ...W, conf: ['yarmuk', 'fustat'] }),
    E('kufa', 'The founding of Kufa as a garrison city', 638, 'Kufa, Iraq', 32.03, 44.4, 'Later the capital of Ali (RA).', { conf: ['qadisiyyah', 'nahavand'] }),
    E('fustat', 'The founding of Fustat, the first Muslim capital of Egypt', 641, 'Fustat, now part of Cairo', 30.0, 31.24, 'Built by Amr ibn al-As (RA) after the conquest of Egypt.', { ...W, conf: ['jerusalem', 'nahavand'] }),
    E('nahavand', 'The battle of Nahavand', 642, 'Nahavand, Iran', 34.19, 48.37, 'It broke the Sasanian army (21 AH).', { ...W, conf: ['qadisiyyah', 'fustat'] }),
    E('basra', 'The founding of Basra, in the time of Umar (RA)', 636, 'Basra, Iraq', 30.52, 47.81, 'A city in the south of Iraq on the Shatt al-Arab; the date is approximate.', { conf: ['kufa', 'yarmuk'] }),
    S('rashidun-story', 'Three battles and a new city', [
      'Within about ten years of the Prophet\u2019s ' + P + ' passing, the caliphate had changed the map. In 636 CE, the Muslim armies won the Yarmuk, which ended Byzantine rule in Syria, and al-Qadisiyyah, against the Sasanian army in Iraq.',
      'Jerusalem surrendered in 637, with the Patriarch asking to submit to Umar (RA) himself. In 641 Amr ibn al-As (RA) built Fustat in Egypt, and in 642 the battle of Nahavand broke the Sasanian army.'
    ], [
      ['Which battle ended Byzantine rule in Syria?', 'The Yarmuk', 'Nahavand', 'Badr', 'The Yarmuk (636) ended it.'],
      ['Who built Fustat in 641?', 'Amr ibn al-As (RA)', 'Khalid ibn al-Walid (RA)', 'Ali (RA)', 'Fustat was built by Amr ibn al-As after the conquest of Egypt.']
    ], 'ih-std', { year: 636, place: 'Yarmuk', lat: 32.81, lon: 35.96 })
  ], { meta: { year: 636, place: 'Yarmuk', lat: 32.81, lon: 35.96 } }),

  U('The Umayyads (661 to 750)', [
    C('damascus', 'Capital of the Umayyad caliphate', 'Damascus', 33.51, 36.31, 'Mu\u2019awiyah (RA) made it the seat of the caliphate in 661.', { conf: ['baghdad-cap', 'cordoba-cap'] }),
    E('kairouan', 'The founding of Kairouan in North Africa', 670, 'Kairouan, Tunisia', 35.68, 10.1, 'Founded by Uqba ibn Nafi; its Great Mosque is also called the Mosque of Uqba.', { conf: ['gibraltar', 'tours'] }),
    E('karbala', 'The battle of Karbala', 680, 'Karbala, Iraq', 32.62, 44.03, 'On 10 October 680 (10 Muharram, 61 AH), Husayn ibn Ali (RA) was martyred.', { ...W, conf: ['dome'] }),
    E('dome', 'The Dome of the Rock', 691, 'Jerusalem', 31.78, 35.24, 'Built under Abd al-Malik, 691 to 692 CE (72 AH); the oldest surviving work of Islamic architecture.', { conf: ['karbala', 'damascus-mosque'] }),
    fix(E('damascus-mosque', 'The Great Mosque of Damascus (Umayyad Mosque)', 705, 'Damascus', 33.51, 36.31, 'Built under al-Walid I, about 706 to 715; the year given is the start.', { conf: ['dome'] }), { en: '706 CE, Damascus', meta: { year: 706, place: 'Damascus', lat: 33.51, lon: 36.31 } }),
    E('gibraltar', 'The Muslim army crosses into Iberia, led by Tariq ibn Ziyad', 711, 'Gibraltar, at the Strait', 36.14, -5.35, 'The start of al-Andalus (92 AH).', { conf: ['tours', 'kairouan'] }),
    E('tours', 'The battle of Tours (Poitiers)', 732, 'Tours, France', 46.78, 0.54, 'Fought on 10 October 732; the Umayyad advance in Gaul was halted.', { ...W, conf: ['gibraltar'] }),
    E('zab', 'The fall of the Umayyad caliphate to the Abbasids', 750, 'Iraq and Syria', 33.0, 40.0, 'The Abbasid revolution brought a new dynasty to power.', { ...W, conf: ['tours', 'talas'] }),
    S('umayyad-story', 'From Damascus to the Atlantic', [
      'In 661 CE, Mu\u2019awiyah (RA) made Damascus the seat of the caliphate. Under the Umayyads the lands of Islam reached from the Strait of Gibraltar to the borders of China. In 691 the Dome of the Rock was completed in Jerusalem, and in 711 Tariq ibn Ziyad crossed into Iberia.',
      'The Muslim advance in France was halted at Tours in 732. In 750 the Umayyad caliphate gave way to the Abbasids.'
    ], [
      ['Which city was the Umayyad capital?', 'Damascus', 'Baghdad', 'Cairo', 'Damascus was the seat of the Umayyads.'],
      ['Who crossed into Iberia in 711?', 'Tariq ibn Ziyad', 'Uqba ibn Nafi', 'Abd al-Malik', 'Tariq ibn Ziyad led the army across the Strait.']
    ], 'ih-std', { year: 661, place: 'Damascus', lat: 33.51, lon: 36.31 })
  ], { meta: { year: 661, place: 'Damascus', lat: 33.51, lon: 36.31 } }),

  U('The Abbasids and Baghdad', [
    E('abbasid', 'The Abbasid revolution brings the dynasty to power', 750, 'Iraq', 33.0, 44.0, 'The dynasty descended from the Prophet\u2019s ' + P + ' uncle al-Abbas ibn Abd al-Muttalib (RA).', { ...W, conf: ['talas'] }),
    E('talas', 'The battle of Talas', 751, 'Talas River, Central Asia', 42.53, 72.23, 'The Abbasids and the Tang dynasty met in July 751.', { ...W, conf: ['abbasid', 'baghdad'] }),
    E('baghdad', 'The founding of Baghdad, the Round City', 762, 'Baghdad', 33.35, 44.34, 'Built by al-Mansur as the Abbasid capital between 762 and 766.', { ...W, conf: ['samarra', 'talas'] }),
    E('samarra', 'Samarra becomes the Abbasid capital', 836, 'Samarra, Iraq', 34.2, 43.87, 'It was the seat of the caliphs until 892. It stands on the Tigris, about 125 km north of Baghdad.', { conf: ['baghdad', 'minaret'] }),
    E('minaret', 'The spiral minaret of the Great Mosque of Samarra', 850, 'Samarra', 34.2, 43.87, 'The mosque was built from about 848 to 851 under al-Mutawakkil.', { conf: ['samarra', 'baghdad'] }),
    E('tulun', 'The mosque of Ahmad ibn Tulun', 876, 'Cairo', 30.03, 31.25, 'Begun in 876 and finished in 879; it is one of the oldest in Egypt.', { conf: ['fatimid', 'azhar'] }),
    C('baghdad-cap', 'Capital of the Abbasid caliphate in its first centuries', 'Baghdad', 33.31, 44.37, 'The House of Wisdom and its translations belong to this city\u2019s Abbasid age.', { conf: ['damascus', 'cordoba-cap'] }),
    S('abbasid-story', 'The City of Peace', [
      'The Abbasids came to power in 750 CE. In 762, al-Mansur began the Round City of Baghdad, which its builders called the City of Peace. It stands by the Tigris in what is now Iraq.',
      'Baghdad was the Abbasid capital until Samarra took over in 836. The court returned to Baghdad in 892. The Abbasid age is remembered for scholarship, with libraries and translation in the House of Wisdom.'
    ], [
      ['Who founded Baghdad?', 'Al-Mansur', 'Mu\u2019awiyah', 'Tariq ibn Ziyad', 'Al-Mansur built the Round City.'],
      ['In which year did the Abbasid dynasty come to power?', '750 CE', '622 CE', '1258 CE', 'The Abbasid revolution is dated 750.']
    ], 'ih-std', { year: 762, place: 'Baghdad', lat: 33.35, lon: 44.34 })
  ], { meta: { year: 762, place: 'Baghdad', lat: 33.35, lon: 44.34 } }),

  U('Cairo, Cordoba and Granada', [
    E('fatimid', 'The founding of Cairo by the Fatimids', 969, 'Cairo', 30.04, 31.24, 'The Fatimid dynasty built the new city next to Fustat.', { conf: ['azhar', 'cordoba-mosque'] }),
    E('azhar', 'The founding of al-Azhar', 970, 'Cairo', 30.05, 31.26, 'Work began in 970 and the first Friday prayer was held in 972. It became a university, among the oldest in the world.', { ...W, conf: ['fatimid', 'citadel'] }),
    E('cordoba-mosque', 'Work begins on the Great Mosque of Cordoba', 785, 'Cordoba, Spain', 37.88, -4.78, 'Begun under Abd al-Rahman I; the date is approximate.', { conf: ['caliphate929', 'azhar'] }),
    E('caliphate929', 'Abd al-Rahman III takes the title of caliph in Cordoba', 929, 'Cordoba, Spain', 37.88, -4.78, 'The Umayyad caliphate of Cordoba.', { conf: ['cordoba-mosque', 'granada1238'] }),
    E('granada1238', 'The Nasrid dynasty establishes Granada', 1238, 'Granada, Spain', 37.18, -3.59, 'Muhammad I ibn al-Ahmar, emir since 1232, settled in Granada in 1238. The Alhambra was built by the Nasrids over the following centuries.', { conf: ['granada1492', 'caliphate929'] }),
    E('citadel', 'Saladin begins the Cairo Citadel', 1176, 'Cairo', 30.03, 31.26, 'It later became the seat of government in Egypt.', { conf: ['azhar', 'fatimid'] }),
    E('granada1492', 'The fall of Granada', 1492, 'Granada, Spain', 37.18, -3.6, 'The end of Muslim rule in the Iberian Peninsula.', { conf: ['granada1238'] }),
    C('cordoba-cap', 'Capital of the Umayyad caliphate in al-Andalus', 'Cordoba', 37.88, -4.78, 'It was one of the largest cities of its age.', { conf: ['damascus', 'baghdad-cap'] }),
    S('andalus-story', 'Two caliphates beyond Baghdad', [
      'In North Africa and Egypt, the Fatimids founded Cairo in 969 and al-Azhar in 970. In al-Andalus, Abd al-Rahman I began the Great Mosque of Cordoba around 785, and Abd al-Rahman III took the title of caliph in 929.',
      'The Nasrid dynasty ruled from Granada from 1238, and built the Alhambra. Granada fell in 1492, which ended Muslim rule in Iberia.'
    ], [
      ['In which year was Granada lost?', '1492 CE', '1238 CE', '929 CE', 'Granada fell in 1492.'],
      ['Who founded Cairo in 969?', 'The Fatimids', 'The Umayyads', 'The Seljuks', 'The Fatimids founded Cairo.']
    ], 'ih-std', { year: 929, place: 'Cordoba', lat: 37.88, lon: -4.78 })
  ], { meta: { year: 969, place: 'Cairo', lat: 30.04, lon: 31.24 } }),

  U('Seljuks, Crusaders and Mongols', [
    E('nizamiyya', 'The Nizamiyya madrasa of Baghdad is founded', 1065, 'Baghdad', 33.32, 44.37, 'Founded by the Seljuk vizier Nizam al-Mulk.', { conf: ['manzikert', 'baghdad1258'] }),
    E('manzikert', 'The battle of Manzikert', 1071, 'Manzikert, Anatolia', 39.14, 42.54, 'The Seljuks defeated the Byzantine army and Anatolia opened to the Turks.', { conf: ['hattin', 'nizamiyya'] }),
    E('hattin', 'The battle of Hattin', 1187, 'Hattin, near Tiberias', 32.8, 35.45, 'Saladin\u2019s victory over the Crusader army.', { conf: ['jerusalem1187', 'manzikert'] }),
    E('jerusalem1187', 'Saladin retakes Jerusalem', 1187, 'Jerusalem', 31.78, 35.23, 'In October 1187, a few months after Hattin.', { conf: ['hattin', 'aynjalut'] }),
    E('baghdad1258', 'The Mongols take Baghdad', 1258, 'Baghdad', 33.31, 44.37, 'The end of the Abbasid caliphate in Baghdad.', { conf: ['aynjalut', 'nizamiyya'] }),
    E('mamluk', 'The Mamluk Sultanate begins in Cairo', 1250, 'Cairo', 30.04, 31.24, 'It ruled Egypt, the Levant and the Hijaz from the mid-13th century.', { conf: ['baghdad1258', 'aynjalut'] }),
    E('aynjalut', 'The battle of Ayn Jalut', 1260, 'Ayn Jalut, Palestine', 32.55, 35.38, 'The Mamluks defeated a Mongol army.', { conf: ['baghdad1258', 'mamluk'] }),
    S('seljuk-story', 'Turks, Franks and Mongols', [
      'In 1065, Nizam al-Mulk founded the Nizamiyya madrasa in Baghdad. In 1071, the Seljuk Turks won at Manzikert, and Anatolia opened to them.',
      'Saladin won at Hattin in 1187 and retook Jerusalem the same year. In 1258, the Mongols took Baghdad, which ended the Abbasid caliphate in the city. The Mamluks of Egypt halted them at Ayn Jalut in 1260.'
    ], [
      ['What year did the Mongols take Baghdad?', '1258 CE', '1187 CE', '1071 CE', 'Baghdad fell in 1258.'],
      ['Which battle halted the Mongols in 1260?', 'Ayn Jalut', 'Hattin', 'Manzikert', 'The Mamluks won at Ayn Jalut.']
    ], 'ih-std', { year: 1187, place: 'Hattin', lat: 32.8, lon: 35.45 })
  ], { meta: { year: 1187, place: 'Hattin', lat: 32.8, lon: 35.45 } }),

  U('The rise of the Ottomans', [
    E('osman', 'Osman I founds the Ottoman beylik', 1299, 'Sogut, Anatolia', 40.02, 30.18, 'The traditional date, about 1299; the Ottoman state lasted into the 20th century.', { conf: ['bursa', 'kosovo'] }),
    E('bursa', 'The Ottomans take Bursa and make it their capital', 1326, 'Bursa, Anatolia', 40.19, 29.06, 'The first major Ottoman capital.', { conf: ['osman', 'kosovo'] }),
    E('kosovo', 'The battle of Kosovo', 1389, 'Kosovo Polje, the Balkans', 42.66, 21.1, 'Losses were heavy and both rulers, Murad I and Prince Lazar, were killed. It is usually counted as an Ottoman victory.', { conf: ['bursa', 'constantinople'] }),
    E('constantinople', 'Mehmed II conquers Constantinople', 1453, 'Constantinople (Istanbul)', 41.01, 28.98, 'Fulfilling the long-standing hope of the Muslims; the city became the Ottoman capital.', { conf: ['kosovo', 'selim'] }),
    E('topkapi', 'Topkapi Palace becomes the seat of the sultans', 1460, 'Istanbul', 41.01, 28.98, 'It served as the main palace from the 1460s until 1853; the year given is approximate.', { ...W, conf: ['constantinople', 'suleymaniye'] }),
    E('selim', 'Selim I takes Egypt from the Mamluks', 1517, 'Cairo', 30.04, 31.24, 'He conquered the Mamluk Sultanate between 1516 and 1517.', { ...W, conf: ['constantinople', 'mohacs'] }),
    C('istanbul-cap', 'Capital of the Ottoman state after 1453', 'Istanbul', 41.01, 28.98, 'The city was Constantinople before the conquest.', { conf: ['baghdad-cap', 'damascus', 'cordoba-cap'] }),
    S('ottoman-story', 'From Sogut to the Golden Horn', [
      'The Ottoman beylik was founded by Osman I in about 1299 CE. Bursa fell in 1326 and became the first great capital. In 1389, the Ottomans fought the Serbian prince Lazar at Kosovo.',
      'In 1453, Mehmed II conquered Constantinople, which became Istanbul. In 1517, his grandson Selim I took Egypt from the Mamluks, and the Ottomans gained Makkah and Madinah.'
    ], [
      ['In which year did Constantinople fall to Mehmed II?', '1453 CE', '1299 CE', '1517 CE', 'The conquest is dated 1453.'],
      ['Which city was the first great Ottoman capital?', 'Bursa', 'Cairo', 'Granada', 'The Ottomans made Bursa their capital after 1326.']
    ], 'ih-std', { year: 1453, place: 'Istanbul', lat: 41.01, lon: 28.98 })
  ], { meta: { year: 1453, place: 'Istanbul', lat: 41.01, lon: 28.98 } }),

  U('The Ottoman empire at its height and its end', [
    E('mohacs', 'The battle of Mohacs', 1526, 'Mohacs, Hungary', 45.99, 18.68, 'An Ottoman victory under Suleyman I.', { conf: ['vienna1529', 'karlowitz'] }),
    E('vienna1529', 'The first Ottoman siege of Vienna', 1529, 'Vienna', 48.21, 16.37, 'It did not take the city.', { conf: ['mohacs', 'vienna1683'] }),
    E('suleymaniye', 'The Suleymaniye Mosque is finished', 1557, 'Istanbul', 41.02, 28.96, 'Designed by Sinan; its foundation date is 1550.', { ...W, conf: ['selimiye', 'topkapi'] }),
    E('selimiye', 'The Selimiye Mosque is completed in Edirne', 1575, 'Edirne', 41.68, 26.56, 'Another work of Sinan.', { conf: ['suleymaniye', 'topkapi'] }),
    E('vienna1683', 'The second Ottoman siege of Vienna', 1683, 'Vienna', 48.21, 16.37, 'It failed and marked a turn in the Ottoman advance.', { conf: ['vienna1529', 'karlowitz'] }),
    E('karlowitz', 'The treaty of Karlowitz', 1699, 'Karlowitz (Sremski Karlovci)', 45.2, 19.93, 'Ottoman territory was ceded in Europe.', { conf: ['vienna1683', 'mohacs'] }),
    E('sultanate', 'The Ottoman sultanate is abolished', 1922, 'Ankara', 39.93, 32.86, 'The caliphate remained for another year and a half.', { ...W, conf: ['caliphate'] }),
    E('caliphate', 'The Ottoman caliphate is abolished', 1924, 'Ankara', 39.93, 32.86, 'On 3 March 1924 (1342 AH), by the Grand National Assembly of Turkey.', { conf: ['sultanate', 'karlowitz'] }),
    S('height-story', 'Sinan\u2019s mosques and the long decline', [
      'Under Suleyman I, the Ottomans won at Mohacs in 1526 and besieged Vienna in 1529. The architect Sinan designed the Suleymaniye Mosque, finished in 1557, and the Selimiye in Edirne, completed in 1575.',
      'The second siege of Vienna in 1683 failed, and in 1699 the Treaty of Karlowitz ceded land in Europe. The sultanate was abolished in 1922 and the caliphate in 1924.'
    ], [
      ['Which architect designed the Suleymaniye?', 'Sinan', 'Tariq', 'Nizam al-Mulk', 'The Suleymaniye is a work of Sinan.'],
      ['In which year was the Ottoman caliphate abolished?', '1924 CE', '1517 CE', '1699 CE', 'The caliphate was abolished in 1924, two years after the sultanate.']
    ], 'ih-std', { year: 1557, place: 'Istanbul', lat: 41.02, lon: 28.96 })
  ], { meta: { year: 1557, place: 'Istanbul', lat: 41.02, lon: 28.96 } }),

  U('Seats of the caliphate through the centuries', [
    C('cap1', 'Seat of the Prophet ' + P + ' and the first three caliphs', 'Madinah', 24.47, 39.61, 'The first three caliphs ruled from Madinah; Ali (RA) moved to Kufa.', { conf: ['damascus', 'baghdad-cap'] }),
    C('cap2', 'Seat of the Fatimid caliphate from 969', 'Cairo', 30.04, 31.24, 'Founded by the Fatimids beside Fustat.', { conf: ['istanbul-cap'] }),
    C('cap3', 'Seat of the Ottoman sultan-caliph, to 1924', 'Istanbul', 41.01, 28.98, 'The Topkapi Palace and later palaces stand here.', { conf: ['cap2'] }),
    Q('dyn-seq', 'Put these seats of power in the order they were founded or taken', ['Madinah (622 CE)', 'Damascus (661 CE)', 'Baghdad (762 CE)', 'Cairo (969 CE)', 'Constantinople (1453 CE)'], 'Ordered by year: 622, 661, 762, 969, 1453.', { meta: { year: 622, place: 'Madinah', lat: 24.47, lon: 39.61 } }),
    Q('time-seq', 'Put these events in order', ['The Hijrah (622)', 'The battle of Yarmuk (636)', 'The battle of Tours (732)', 'The founding of Baghdad (762)', 'The battle of Hattin (1187)', 'The fall of Constantinople (1453)'], 'Ordered by year.', { meta: { year: 622, place: 'Madinah', lat: 24.47, lon: 39.61 } }),
    E('r-ghaz', 'The year the Dome of the Rock was built, in review', 691, 'Jerusalem', 31.78, 35.24, 'It is also in the Umayyad unit.', { conf: ['gibraltar', 'dome'] }),
    E('r-cairo', 'The year al-Azhar was founded, in review', 970, 'Cairo', 30.05, 31.26, 'It is also in the Cairo unit.', { ...W, conf: ['fatimid', 'citadel'] }),
    S('seats-story', 'A map of capitals', [
      'Over a thousand years, the centre of Muslim rule moved. Madinah was the first seat, then Kufa under Ali (RA), then Damascus under the Umayyads from 661 CE. Baghdad followed under the Abbasids from 762, and Cairo under the Fatimids from 969.',
      'In 1453, Constantinople became the Ottoman capital, and the Ottoman caliphate was abolished in 1924. Each of these cities stands on the map of this pack.'
    ], [
      ['Which city became the Umayyad seat in 661?', 'Damascus', 'Baghdad', 'Cairo', 'Damascus became the seat in 661.'],
      ['Which city did the Abbasids found in 762 as their capital?', 'Baghdad', 'Istanbul', 'Cordoba', 'Al-Mansur founded Baghdad in 762.']
    ], 'ih-std', { year: 661, place: 'Damascus', lat: 33.51, lon: 36.31 })
  ], { meta: { year: 969, place: 'Cairo', lat: 30.04, lon: 31.24 } })
];
