import { F, S, T, U } from './lib.mjs';

export default {
  id: 'geography',
  title: 'Geography: Maps, Travellers and Seas',
  titleAr: 'الجغرافيا',
  desc: 'How scholars measured the earth, how al-Idrisi drew it for a king, where Ibn Battuta went, and what Piri Reis put on his map.',
  order: 42,
  icon: 'map',
  track: 'Golden Age',
  sources: [
    ['ge-idrisi', 'Wikipedia: Al-Idrisi', 'https://en.wikipedia.org/wiki/Al-Idrisi'],
    ['ge-tabula', 'Wikipedia: Tabula Rogeriana', 'https://en.wikipedia.org/wiki/Tabula_Rogeriana'],
    ['ge-battuta', 'Wikipedia: Ibn Battuta', 'https://en.wikipedia.org/wiki/Ibn_Battuta'],
    ['ge-piri', 'Wikipedia: Piri Reis map', 'https://en.wikipedia.org/wiki/Piri_Reis_map'],
    ['ge-piriman', 'Wikipedia: Piri Reis', 'https://en.wikipedia.org/wiki/Piri_Reis'],
    ['ge-khw', 'MacTutor: Al-Khwarizmi', 'https://mathshistory.st-andrews.ac.uk/Biographies/Al-Khwarizmi/'],
    ['ge-biruni', 'Wikipedia: Al-Biruni', 'https://en.wikipedia.org/wiki/Al-Biruni'],
    ['ge-carto', 'Wikipedia: Geography and cartography in the medieval Islamic world', 'https://en.wikipedia.org/wiki/Geography_and_cartography_in_the_medieval_Islamic_world'],
    ['ge-lat', 'Wikipedia: Latitude', 'https://en.wikipedia.org/wiki/Latitude'],
    ['ge-lon', 'Wikipedia: Longitude', 'https://en.wikipedia.org/wiki/Longitude'],
    ['ge-majid', 'Wikipedia: Ahmad ibn Majid', 'https://en.wikipedia.org/wiki/Ahmad_ibn_Majid'],
    ['ge-kamal', 'Wikipedia: Kamal (navigation)', 'https://en.wikipedia.org/wiki/Kamal_(navigation)'],
    ['ge-monsoon', 'Wikipedia: Indian Ocean trade', 'https://en.wikipedia.org/wiki/Indian_Ocean_trade'],
    ['ge-jeddah', 'Wikipedia: Jeddah', 'https://en.wikipedia.org/wiki/Jeddah'],
  ],
  units: [
    U('Measuring the earth', [
      F('Which scholar wrote the Picture of the Earth (Surat al-ard) around 833?', 'al-Khwarizmi', [4, 2, 10], 'ge-khw'),
      F('Which Persian scholar estimated the earth\'s radius from a mountain and the dip of the horizon?', 'al-Biruni', [1, 10, 31], 'ge-biruni'),
      F('Which ruler sent teams to measure a degree of the meridian?', 'al-Ma\'mun', [11, 47, 1], 'ge-carto'),
      F('Whose Geography was the base of al-Khwarizmi\'s Picture of the Earth?', 'Ptolemy', [2, 10, 31], 'ge-khw'),
      T('North or south?', [
        'Every place on a map has two numbers. One counts degrees north or south of the equator. The other counts degrees east or west.',
      ], [
        ['Which number changes if you travel straight north?', 'Latitude', ['Longitude', 'Both of them'], 'Going straight north keeps you on the same line of longitude.'],
      ], 'ge-lat'),
      T('East or west?', [
        'The earth turns 360 degrees in 24 hours. Noon comes later for places farther west.',
      ], [
        ['What can you work out by comparing the local times of two places?', 'Their difference in longitude', ['Their difference in latitude', 'Their height above the sea'], 'One hour of difference means 15 degrees of longitude.'],
      ], 'ge-lon'),
      T('A star that hardly moves', [
        'In the northern hemisphere most stars circle around one star that stays nearly still, almost above the North Pole.',
      ], [
        ['You measure the pole star 35 degrees above the horizon. About where are you?', '35 degrees north', ['55 degrees north', '35 degrees east'], 'The height of the pole star is about equal to your latitude.'],
      ], 'ge-lat'),
      S('Finding latitude at night in the north', ['Wait for a clear night', 'Face north and find the pole star', 'Measure its height above the horizon with an instrument', 'Read that angle as your latitude, approximately'], 'The height of the pole star above the horizon is about equal to your latitude.', 'ge-lat'),
      T('Why longitude was harder', [
        'Latitude can be read from the sky at one place. Longitude needs two places to compare the same event, because the sun reaches each place at a different clock time.',
        'Al-Biruni described comparing the local times at which a lunar eclipse was seen in different cities. The difference in hours gives the difference in longitude, fifteen degrees per hour.',
      ], [
        ['Why does longitude need two places?', 'It depends on the local time difference for the same event', ['It depends on the height of the same star seen twice', 'It depends on how far each place is from the equator'], 'The earth turns fifteen degrees each hour, so one hour of difference means fifteen degrees.'],
        ['What event could both places see at the same moment?', 'A lunar eclipse', ['A sunrise', 'A rain shower'], 'An eclipse begins at one moment for everyone who can see it, though clocks read differently.'],
      ], 'ge-lon'),
    ]),
    U('Al-Idrisi and the King of Sicily', [
      F('Which geographer, born in Ceuta, worked for Roger II of Sicily?', 'al-Idrisi', [31, 1, 37], 'ge-idrisi'),
      F('Which ruler asked al-Idrisi to make a description of the world?', 'Roger II', [47, 3, 28], 'ge-idrisi'),
      F('In which city did al-Idrisi complete his work in 1154?', 'Palermo', [45, 25, 19], 'ge-idrisi', { place: 'Palermo', lat: 38.12, lon: 13.36, year: 1154 }),
      F('Which Latin name is given to al-Idrisi\'s map and book for Roger II?', 'Tabula Rogeriana', [49, 29, 14], 'ge-tabula'),
      F('Which Arabic title, of al-Idrisi\'s book, means "the pleasure of him who longs to cross the horizons"?', 'Nuzhat al-mushtaq', [49, 29, 13], 'ge-idrisi'),
      T('Which way is up?', [
        'On al-Idrisi\'s map, North Africa lies above the Mediterranean and Europe lies below it.',
      ], [
        ['Which direction is at the top?', 'South', ['North', 'East'], 'Africa is south of the sea, and it is drawn above, so south is up.'],
      ], 'ge-tabula'),
      T('Seven climates', [
        'Greek geographers divided the inhabited world into bands, going north from the equator. Al-Idrisi kept this scheme and used seven bands.',
      ], [
        ['What does "climate" mean in this scheme?', 'A band of latitude', ['A type of weather', 'A kingdom'], 'The longest day of the year grows as you move north from one band to the next.'],
      ], 'ge-tabula'),
      T('A grid for the world', [
        'Al-Idrisi cut each climate into ten sections from west to east. Each section had its own map and text.',
      ], [
        ['Why divide the world into sections?', 'Each page can show more detail', ['Each page can use a different language', 'Each page can leave out the sea'], 'It works like an atlas. Neighbouring sheets fit together.'],
      ], 'ge-tabula'),
      T('Why south was at the top', [
        'Modern maps put north at the top by convention. In many medieval Arabic maps, south was at the top. Al-Idrisi followed that custom.',
        'Rotate the page and his coasts become recognisable. A map\'s orientation is a choice, not a fact about the world.',
      ], [
        ['What does the orientation of a map tell us?', 'It is a convention that can differ', ['That the map is wrong', 'That the earth is upside down'], 'Both orientations show the same land.'],
        ['How many sectional maps does the climate scheme give?', '70', ['17', '49'], 'Seven zones times ten sections.'],
      ], 'ge-tabula'),
    ]),
    U('Ibn Battuta: the route', [
      F('From which city did Ibn Battuta set out in 1325?', 'Tangier', [25, 12, 21], 'ge-battuta', { place: 'Tangier', lat: 35.77, lon: -5.8, year: 1325 }),
      F('Which city did Ibn Battuta reach in 1326 for his first pilgrimage?', 'Mecca', [39, 21, 40], 'ge-battuta', { place: 'Mecca', lat: 21.42, lon: 39.83, year: 1326 }),
      F('Which city on the Tigris did Ibn Battuta visit in 1327?', 'Baghdad', [20, 22, 39], 'ge-battuta', { place: 'Baghdad', lat: 33.31, lon: 44.36, year: 1327 }),
      F('In which Indian city did Ibn Battuta serve as a judge, from around 1334?', 'Delhi', [23, 21, 24], 'ge-battuta', { place: 'Delhi', lat: 28.61, lon: 77.21, year: 1334 }),
      F('Which port on the Malabar coast of India did Ibn Battuta reach around 1342?', 'Calicut', [40, 22, 26], 'ge-battuta', { place: 'Calicut', lat: 11.25, lon: 75.78, year: 1342 }),
      F('Which Chinese port, which Ibn Battuta calls Zaytun, did he reach around 1345?', 'Quanzhou', [23, 41, 22], 'ge-battuta', { place: 'Quanzhou', lat: 24.87, lon: 118.67, year: 1345 }),
      F('Which city of al-Andalus did Ibn Battuta visit around 1350?', 'Granada', [19, 12, 45], 'ge-battuta', { place: 'Granada', lat: 37.18, lon: -3.6, year: 1350 }),
      F('Which island town, off what is now Tanzania, did Ibn Battuta visit around 1331?', 'Kilwa', [40, 23, 39], 'ge-battuta', { place: 'Kilwa Kisiwani', lat: -8.96, lon: 39.51, year: 1331 }),
      S('Ibn Battuta\'s route in order', ['Tangier, 1325', 'Mecca, 1326', 'Delhi, around 1334', 'Quanzhou, around 1345', 'The Mali region, 1352 to 1353'], 'These dates follow the traveller\'s own account, and some of them are debated.', 'ge-battuta'),
    ]),
    U('Ibn Battuta: how to read him', [
      F('To whom did Ibn Battuta dictate his account in 1355?', 'Ibn Juzayy', [31, 10, 37], 'ge-battuta'),
      F('What is the usual short name of Ibn Battuta\'s travel book?', 'The Rihla', [14, 49, 13], 'ge-battuta'),
      T('Written down later', [
        'Ibn Battuta set out in 1325. His account was put into writing in 1355.',
      ], [
        ['What does this gap mean for a reader?', 'Some dates and details may be misremembered', ['The whole book must be invented', 'Every date must be exact'], 'He was recalling up to thirty years of travel.'],
      ], 'ge-battuta'),
      F('Which earlier traveller from Valencia also wrote a Rihla of pilgrimage in the 1180s?', 'Ibn Jubayr', [28, 10, 37], 'ge-battuta'),
      T('Three decades on the road', [
        'Ibn Battuta left home in 1325 to make the pilgrimage. He had studied law. His travels ended around 1354.',
      ], [
        ['Why could his training help him travel so far?', 'Rulers in many Muslim lands needed judges', ['Lawyers were not allowed to stay at home', 'Ships carried only judges'], 'He served as a judge in Delhi and in the Maldives.'],
      ], 'ge-battuta'),
      T('South across the desert', [
        'In February 1352 Ibn Battuta joined a caravan across the Sahara. It passed the salt mines of Taghaza on the way to a great West African empire.',
      ], [
        ['Which empire did he visit?', 'Mali', ['Songhay', 'Aksum'], 'Songhay became an empire in the next century. Aksum was in East Africa, many centuries earlier.'],
      ], 'ge-battuta', { place: 'Timbuktu region', lat: 16.77, lon: -3.01, year: 1352 }),
      T('A book dictated from memory', [
        'Ibn Battuta returned to Morocco about 1349. At the request of the Sultan of Fez, a scholar named Ibn Juzayy wrote down his account in 1355. Some passages borrow from earlier writers such as Ibn Jubayr.',
        'The result is a valuable source for towns, customs, prices and roads, but a careful reader checks dates, and some journeys are debated, for example parts of his route in the east.',
      ], [
        ['What should a careful reader do with the Rihla?', 'Compare it with other sources and check dates', ['Accept every date, since he was there', 'Set it aside, since some dates are doubtful'], 'It is a rich source that was written from memory and edited by another person.'],
        ['Who put the account into written form?', 'Ibn Juzayy', ['Ibn Jubayr', 'Roger II'], 'Ibn Juzayy edited and wrote it in a polished prose.'],
      ], 'ge-battuta'),
      T('What a travel book teaches', [
        'Ibn Battuta describes the lodges, markets and laws of every place, and what he found strange. A traveller\'s surprise records what the traveller expected, as well as what was there.',
        'Reading such a book well means asking two questions about each sentence: what did he see, and why did he notice it?',
      ], [
        ['Why does a traveller\'s surprise matter to a historian?', 'It shows what he expected as well as what he saw', ['It shows that the thing he saw was unique', 'It shows that his report cannot be trusted'], 'Notes of surprise reveal assumptions.'],
      ], 'ge-battuta'),
    ]),
    U('The Indian Ocean', [
      T('Winds that turn round', [
        'On the Indian Ocean, the wind blows one way for part of the year and the other way for the rest.',
      ], [
        ['What is this seasonal wind called?', 'The monsoon', ['The sirocco', 'The mistral'], 'The word comes from Arabic mawsim, a season. The other two are Mediterranean winds.'],
      ], 'ge-monsoon'),
      F('Which navigator of the 15th century wrote the Kitab al-fawa\'id on sea routes?', 'Ibn Majid', [44, 46, 31], 'ge-majid'),
      T('A card and a knotted string', [
        'A sailor holds a small wooden card, with its knotted string between his teeth. He fits the card between the horizon and the pole star and counts the knots.',
      ], [
        ['What is he measuring?', 'The height of the star, which gives his latitude', ['The speed of the ship', 'The depth of the water'], 'The tool is called a kamal.'],
      ], 'ge-kamal'),
      F('Which city on the Red Sea coast of Arabia lies on the way to Mecca by sea?', 'Jeddah', [40, 20, 45], 'ge-jeddah', { place: 'Jeddah', lat: 21.54, lon: 39.17 }),
      F('Which Yemeni port did Ibn Battuta visit on his way to East Africa?', 'Aden', [39, 23, 41], 'ge-battuta', { place: 'Aden', lat: 12.78, lon: 45.04 }),
      F('Which city on the Somali coast did Ibn Battuta visit on the same voyage?', 'Mogadishu', [40, 39, 23], 'ge-battuta', { place: 'Mogadishu', lat: 2.05, lon: 45.32, year: 1331 }),
      T('Winds with a calendar', [
        'In the Indian Ocean the wind blows from the southwest in summer and from the northeast in winter. Sailors from Arabia, East Africa, India and further east planned voyages by this calendar.',
        'This shared pattern made the ocean a trading region with regular contact. A voyage out and back needed both halves of the year.',
      ], [
        ['Why could ships keep a regular schedule?', 'The monsoon winds change direction by season', ['The currents stop at the same time each year', 'The nights are calm in every season'], 'Steady seasonal winds make travel predictable.'],
        ['What does a round trip need?', 'Both the outbound and the returning season', ['Two seasons with the same wind', 'A single season of steady wind'], 'The two monsoons are the two halves of the cycle.'],
      ], 'ge-monsoon'),
      T('A famous story, checked', [
        'Later reports say that Ibn Majid guided the Portuguese captain Vasco da Gama across the ocean in 1498. Modern research rejects this. Ibn Majid called himself too old to sail by then, and the pilot from Malindi seems to have been a Gujarati.',
        'When a sentence begins "it is said that", the right question is who said it, and when.',
      ], [
        ['How should the report about Ibn Majid and da Gama be handled?', 'As a later story that the evidence does not support', ['As a fact recorded by men on board', 'As a question that nobody has studied'], 'Dates and letters from the time point to another pilot.'],
      ], 'ge-majid'),
    ]),
    U('Piri Reis and his map', [
      F('Which Ottoman admiral drew a famous world map in 1513?', 'Piri Reis', [46, 37, 10], 'ge-piriman'),
      F('In which port town did Piri Reis draw his 1513 map?', 'Gallipoli', [12, 39, 40], 'ge-piri', { place: 'Gallipoli', lat: 40.41, lon: 26.67, year: 1513 }),
      F('Which famous Ottoman admiral was Piri Reis\'s uncle?', 'Kemal Reis', [37, 47, 10], 'ge-piriman'),
      F('To which ruler did Piri Reis present the map, around the conquest of Egypt in 1517?', 'Selim I', [11, 3, 46], 'ge-piri'),
      T('Found in a palace', [
        'Piri Reis drew his map in 1513. The surviving piece was found in the Topkapi Palace in 1929, while it was being turned into a museum.',
      ], [
        ['How much of the map do we have today?', 'About one third of it', ['All of it', 'Only a written description of it'], 'Most of the map is lost, so claims about the whole must be careful.'],
      ], 'ge-piri'),
      F('Which book of sailing directions did Piri Reis complete in 1521?', 'Kitab-i Bahriye', [29, 13, 14], 'ge-piriman'),
      T('What the fragment shows', [
        'The surviving piece of the map has the west coasts of Europe and Africa on one side and the coast of South America on the other.',
      ], [
        ['Which ocean lies in the middle?', 'The Atlantic', ['The Indian Ocean', 'The Pacific'], 'The part that would show the Indian Ocean is lost.'],
      ], 'ge-piri'),
      T('What the map is and is not', [
        'Piri Reis wrote notes on the map that say he drew it from many source maps, among them an Arabic one, Portuguese ones and one by Columbus. It is a skilled compilation of the best charts of his day.',
        'Some popular claims say the map shows Antarctica, which was not seen until 1820. Scholars read the southern land as the then common belief in a large southern continent. The claim is not supported.',
      ], [
        ['What is the best description of the map?', 'A compilation from many earlier charts', ['A new survey made on one long voyage', 'A plan of a single harbour'], 'His notes name that method.'],
        ['What does the southern coast most likely show?', 'The common belief in a southern continent', ['An accurate survey of Antarctica', 'The coast of North Africa'], 'The Antarctica claim has no support.'],
      ], 'ge-piri'),
      T('Compilation as a craft', [
        'A chart maker in 1513 had no satellite or survey. He put together coasts from other charts, reconciled their scales and wrote down which maps he had used.',
        'Piri Reis\'s habit of naming sources is exactly what a reader needs to judge accuracy.',
      ], [
        ['Why is naming sources useful?', 'The reader can judge how far to trust each part', ['It proves that the map has no mistakes', 'It lets the maker copy without checking'], 'Accountability allows checking.'],
      ], 'ge-piriman'),
    ]),
  ],
};
