# Rihla: sources, corrections and doubts

Content lives in `app/src/features/rihla/`: one file per road, `sources.ts` for the links shown under "Where this comes from", and `rihla.test.mjs` for the checks. All prose is original.

## How it was checked

Each stop was compared with the sources in the tables below. UNESCO, Encyclopaedia Iranica and some Wikipedia pages refused automated reading, so those were checked through search results quoting them, not by reading the full page. A person should read them before the text is relied on for teaching. Several stops rest on Wikipedia or a news agency alone; the tables show which.

## Corrections to the first draft

- Al-Rabadha was abandoned in 319 AH. That year ran from 24 January 931 to about 12 January 932, so the draft's 932 is right only for its last days. The stop now teaches this.
- Al-Jahiz rented booksellers' shops to read in them. He did not own or work in one.
- The story that prisoners from Talas (751) brought paper to Samarkand is told as a story: paper letters of about 722 from Mount Mug are older than the battle.
- The Basra road was given as 1,200 km, which is shorter than the straight line (about 1,270 km). It is now a measuring question.
- Kollam's dues are given as 1,000 dirhams for Chinese ships and at most 10 dinars for others.
- Ibn Battuta's line on this chart is about 74,000 km. Yule's estimate, 75,000 miles or more, is quoted as his estimate.
- Paper was sized with starch from rice, or chalk with starch.
- The yearly copies ordered at Tabriz come from later clauses of the endowment deed. No claim is made there for 60,000 books or for a mill.
- "Baghdadi" is described as a size of sheet.

## Marked as debated

- The dates of Ibn Battuta's visits to Kilwa and Constantinople, and parts of his China account.
- The founder and founding date of al-Qarawiyyin: a later book and an inscription of 877 disagree.
- The destruction of Aydhab in 1426, known from later reports.
- Four hundred paper mills in Fez, and the 400,000 books of Cordoba: reported figures, given as such.

## Worked out in the app

- **Coast, lakes and rivers**: Natural Earth 1:50m data, public domain, simplified by `coast.build.mjs`. Roads are drawn by hand through known halts. They are not surveyed lines.
- **Hijri dates**: tabular calendar, which can differ from a sighted month by a day or two.
- **Winds**: a simple model of the monsoon, tested against the sailing seasons in the sources. It does not describe any one day.
- **Pole star**: distance from the pole computed from precession, 4.4 degrees in 1325.
- **Distances**: great circles between the coordinates in `routes.ts`. Measuring allows 15 percent either way, the star 1.6 degrees, the date three or four years, the map mark 300 to 420 km.
- **Wells of the Kufa road**: straight distances between surveyed station coordinates. The carrying limit of 190 km between fills is a teaching figure for a caravan with loaded camels.

## Sources by stop

### With Ibn Battuta

| Stop | When | Checked against |
|---|---|---|
| Tangier | 1325 | [Ibn Battuta, Travels in Asia and Africa, tr. H. A. R. Gibb (1929)](https://archive.org/details/in.ernet.dli.2015.62617); [UC Berkeley: Across North Africa, 1325](https://orias.berkeley.edu/resources-teachers/travels-ibn-battuta/journey/across-north-africa-cairo-1325) |
| Cairo | 1326 | [Ibn Battuta, Travels in Asia and Africa, tr. H. A. R. Gibb (1929)](https://archive.org/details/in.ernet.dli.2015.62617); [UC Berkeley: Cairo to Makkah, 1326](https://orias.berkeley.edu/resources-teachers/travels-ibn-battuta/journey/cairo-jerusalem-damascus-medina-and-mecca-1326) |
| Damascus | 1326 | [Ibn Battuta, Travels in Asia and Africa, tr. H. A. R. Gibb (1929)](https://archive.org/details/in.ernet.dli.2015.62617); [UC Berkeley: Cairo to Makkah, 1326](https://orias.berkeley.edu/resources-teachers/travels-ibn-battuta/journey/cairo-jerusalem-damascus-medina-and-mecca-1326) |
| Makkah | 1326 | [Ibn Battuta, Travels in Asia and Africa, tr. H. A. R. Gibb (1929)](https://archive.org/details/in.ernet.dli.2015.62617); [UC Berkeley: Cairo to Makkah, 1326](https://orias.berkeley.edu/resources-teachers/travels-ibn-battuta/journey/cairo-jerusalem-damascus-medina-and-mecca-1326); [UC Berkeley: Iraq and Persia, 1326 to 1327](https://orias.berkeley.edu/resources-teachers/travels-ibn-battuta/journey/iraq-and-persia-1326-1327) |
| Baghdad | 1327 | [Ibn Battuta, Travels in Asia and Africa, tr. H. A. R. Gibb (1929)](https://archive.org/details/in.ernet.dli.2015.62617); [UC Berkeley: Iraq and Persia, 1326 to 1327](https://orias.berkeley.edu/resources-teachers/travels-ibn-battuta/journey/iraq-and-persia-1326-1327) |
| Kilwa | 1331 | [Ibn Battuta, Travels in Asia and Africa, tr. H. A. R. Gibb (1929)](https://archive.org/details/in.ernet.dli.2015.62617); [UC Berkeley: Red Sea and East Africa](https://orias.berkeley.edu/resources-teachers/travels-ibn-battuta/journey/red-sea-east-africa-and-arabian-sea-1328-1330); [Library of Congress: Winds of Exchange](https://blogs.loc.gov/maps/2022/04/winds-of-exchange-in-the-indian-ocean/) |
| Constantinople | about 1332 | [Ibn Battuta, Travels in Asia and Africa, tr. H. A. R. Gibb (1929)](https://archive.org/details/in.ernet.dli.2015.62617); [UC Berkeley: The Golden Horde and the Chagatai lands](https://orias.berkeley.edu/resources-teachers/travels-ibn-battuta/journey/lands-golden-horde-chagatai-1332-1333); [The Travels of Ibn Battuta, after Ross Dunn (UC Berkeley)](https://orias.berkeley.edu/resources-teachers/travels-ibn-battuta) |
| Hindu Kush | 1333 | [Ibn Battuta, Travels in Asia and Africa, tr. H. A. R. Gibb (1929)](https://archive.org/details/in.ernet.dli.2015.62617); [UC Berkeley: The Golden Horde and the Chagatai lands](https://orias.berkeley.edu/resources-teachers/travels-ibn-battuta/journey/lands-golden-horde-chagatai-1332-1333) |
| Delhi | 1334 | [Ibn Battuta, Travels in Asia and Africa, tr. H. A. R. Gibb (1929)](https://archive.org/details/in.ernet.dli.2015.62617); [UC Berkeley: Delhi, 1334 to 1341](https://orias.berkeley.edu/resources-teachers/travels-ibn-battuta/journey/delhi-capital-muslim-india-1334-1341) |
| Calicut | 1342 | [Ibn Battuta, Travels in Asia and Africa, tr. H. A. R. Gibb (1929)](https://archive.org/details/in.ernet.dli.2015.62617); [UC Berkeley: From Delhi to the Maldives](https://orias.berkeley.edu/resources-teachers/travels-ibn-battuta/journey/escape-delhi-maldive-islands-and-sri-lanka-1341-1344) |
| Maldives | 1343 | [Ibn Battuta, Travels in Asia and Africa, tr. H. A. R. Gibb (1929)](https://archive.org/details/in.ernet.dli.2015.62617); [UC Berkeley: From Delhi to the Maldives](https://orias.berkeley.edu/resources-teachers/travels-ibn-battuta/journey/escape-delhi-maldive-islands-and-sri-lanka-1341-1344) |
| Quanzhou | about 1346 | [Ibn Battuta, Travels in Asia and Africa, tr. H. A. R. Gibb (1929)](https://archive.org/details/in.ernet.dli.2015.62617); [UC Berkeley: The Straits and China](https://orias.berkeley.edu/resources-teachers/travels-ibn-battuta/journey/through-strait-malacca-china-1345-1346) |
| Taghaza | 1352 | [Ibn Battuta, Travels in Asia and Africa, tr. H. A. R. Gibb (1929)](https://archive.org/details/in.ernet.dli.2015.62617); [UC Berkeley: Mali, 1350 to 1351](https://orias.berkeley.edu/resources-teachers/travels-ibn-battuta/journey/journey-mali-1350-1351) |
| Fez | 1353 | [Ibn Battuta, Travels in Asia and Africa, tr. H. A. R. Gibb (1929)](https://archive.org/details/in.ernet.dli.2015.62617); [UC Berkeley: Mali, 1350 to 1351](https://orias.berkeley.edu/resources-teachers/travels-ibn-battuta/journey/journey-mali-1350-1351) |

### Roads to Makkah

| Stop | When | Checked against |
|---|---|---|
| Kufa | after 750 | [UNESCO: Darb Zubaydah, Iraq](https://whc.unesco.org/en/tentativelists/6576/); [Zubaydah Trail, with surveyed coordinates](https://en.wikipedia.org/wiki/Zubaydah_Trail) |
| Fayd | after 780 | [Ibn Battuta, Travels in Asia and Africa, tr. H. A. R. Gibb (1929)](https://archive.org/details/in.ernet.dli.2015.62617); [UNESCO: Darb Zubaydah, Saudi Arabia](https://whc.unesco.org/en/tentativelists/6577/); [Zubaydah Trail, with surveyed coordinates](https://en.wikipedia.org/wiki/Zubaydah_Trail) |
| al-Rabadha | 931 | [Al-Rabadha](https://en.wikipedia.org/wiki/Al-Rabadha); [UNESCO: Darb Zubaydah, Saudi Arabia](https://whc.unesco.org/en/tentativelists/6577/); [Zubaydah Trail, with surveyed coordinates](https://en.wikipedia.org/wiki/Zubaydah_Trail) |
| Basra | 9th century | [Saudi Press Agency: the ancient Hajj routes](https://www.spa.gov.sa/en/N2101532); [Saudipedia: Stations of the Basra road in Qassim](https://saudipedia.com/en/article/1257/history/landmarks-and-monuments/stations-of-the-basra-makkah-route-in-qassim) |
| Damascus | 1326 | [Ibn Battuta, Travels in Asia and Africa, tr. H. A. R. Gibb (1929)](https://archive.org/details/in.ernet.dli.2015.62617); [UNESCO: Syrian Hajj Road](https://whc.unesco.org/en/tentativelists/6027/) |
| Tabuk | 1326 | [Ibn Battuta, Travels in Asia and Africa, tr. H. A. R. Gibb (1929)](https://archive.org/details/in.ernet.dli.2015.62617); [Sahih al-Bukhari 3378 and 3379](https://sunnah.com/bukhari:3378); [UNESCO: Syrian Hajj Road](https://whc.unesco.org/en/tentativelists/6027/) |
| al-Ula | 1326 | [Ibn Battuta, Travels in Asia and Africa, tr. H. A. R. Gibb (1929)](https://archive.org/details/in.ernet.dli.2015.62617); [UNESCO: Syrian Hajj Road](https://whc.unesco.org/en/tentativelists/6027/) |
| Madinah | every year | [Ibn Battuta, Travels in Asia and Africa, tr. H. A. R. Gibb (1929)](https://archive.org/details/in.ernet.dli.2015.62617); [Paul Lunde, The Navigator: Ahmad Ibn Majid (2005)](https://archive.aramcoworld.com/issue/200504/the.navigator.ahmad.ibn.majid.htm) |
| Cairo | 1183 | [Arab News: the Egyptian Hajj road](https://www.arabnews.com/node/2603437/amp); [Aydhab](https://en.wikipedia.org/wiki/%CA%BFAydhab); [Vostok (Oriens): Hajj routes through Aydhab](https://vostokoriens.jes.su/s086919080000112-0-1/?sl=en) |
| Aydhab | 1183 | [Ibn Jubayr on Aydhab, translated extracts](http://www.medievalnubia.info/dev/index.php/Ibn_Jubayr); [Aydhab](https://en.wikipedia.org/wiki/%CA%BFAydhab); [Peacock and Peacock on Aydhab, IJNA 37 (2008)](https://www.ancientportsantiques.com/wp-content/uploads/Documents/PLACES/RedSea/Aydhab-Peacock2008.pdf) |
| Aqaba | 1267 | [UNESCO: Nakhl fortress on the Egyptian road](https://whc.unesco.org/en/tentativelists/1829/); [Vostok (Oriens): Hajj routes through Aydhab](https://vostokoriens.jes.su/s086919080000112-0-1/?sl=en); [Aydhab](https://en.wikipedia.org/wiki/%CA%BFAydhab); [Saudi Aramco World: Journeys of Faith, Roads of Civilization](https://archive.aramcoworld.com/issue/200401/journeys.of.faith.roads.of.civilization.htm) |
| Makkah | the 9th of Dhu al-Hijja | [Ibn Battuta, Travels in Asia and Africa, tr. H. A. R. Gibb (1929)](https://archive.org/details/in.ernet.dli.2015.62617); [UNESCO: Darb Zubaydah, Saudi Arabia](https://whc.unesco.org/en/tentativelists/6577/); Worked out here from the tabular Hijri calendar |

### The paper road

| Stop | When | Checked against |
|---|---|---|
| Samarkand | 751 and before | [Jonathan Bloom, Revolution by the Ream (1999)](https://archive.aramcoworld.com/issue/199903/revolution.by.the.ream-a.history.of.paper.htm) |
| Baghdad | 790s | [Jonathan Bloom, Revolution by the Ream (1999)](https://archive.aramcoworld.com/issue/199903/revolution.by.the.ream-a.history.of.paper.htm) |
| Damascus | about 800 | [Jonathan Bloom, Revolution by the Ream (1999)](https://archive.aramcoworld.com/issue/199903/revolution.by.the.ream-a.history.of.paper.htm) |
| Cairo | 866 to 1040 | [Jonathan Bloom, Revolution by the Ream (1999)](https://archive.aramcoworld.com/issue/199903/revolution.by.the.ream-a.history.of.paper.htm) |
| Mahdia | about 1050 | [Jonathan Bloom, Revolution by the Ream (1999)](https://archive.aramcoworld.com/issue/199903/revolution.by.the.ream-a.history.of.paper.htm) |
| Fez | 1190s | [Jonathan Bloom, Revolution by the Ream (1999)](https://archive.aramcoworld.com/issue/199903/revolution.by.the.ream-a.history.of.paper.htm) |
| Xàtiva | 1056 | [Jonathan Bloom, Revolution by the Ream (1999)](https://archive.aramcoworld.com/issue/199903/revolution.by.the.ream-a.history.of.paper.htm); [MELA Notes 85 (2012), on al-Idrisi and Xàtiva paper](http://mela.us/wp-content/uploads/2016/05/MELA-Notes-85-2012.pdf) |
| Tabriz | 1309 | [Jonathan Bloom, Revolution by the Ream (1999)](https://archive.aramcoworld.com/issue/199903/revolution.by.the.ream-a.history.of.paper.htm); [Encyclopaedia Iranica: Rab‘-e Rashidi](https://www.iranicaonline.org/articles/rab-e-rashidi/) |
| Fabriano | after 1276 | [Jonathan Bloom, Revolution by the Ream (1999)](https://archive.aramcoworld.com/issue/199903/revolution.by.the.ream-a.history.of.paper.htm) |

### The monsoon sea

| Stop | When | Checked against |
|---|---|---|
| Siraf | 851 to 977 | [Encyclopaedia Iranica: Commerce before the Mongols](https://www.iranicaonline.org/articles/commerce-iv/); [Geoarchaeology of the harbour of Siraf (HAL)](https://amu.hal.science/hal-02937277/document); [Accounts of China and India (851), tr. T. Mackintosh-Smith](https://www.scribd.com/document/826149769/Dokumen-pub-Accounts-of-China-and-India-9781479862054) |
| Muscat | 851 | [Accounts of China and India (851), tr. T. Mackintosh-Smith](https://www.scribd.com/document/826149769/Dokumen-pub-Accounts-of-China-and-India-9781479862054); [Sohar](https://en.wikipedia.org/wiki/Sohar); [Library of Congress: Winds of Exchange](https://blogs.loc.gov/maps/2022/04/winds-of-exchange-in-the-indian-ocean/) |
| Kollam | 851 | [Accounts of China and India (851), tr. T. Mackintosh-Smith](https://www.scribd.com/document/826149769/Dokumen-pub-Accounts-of-China-and-India-9781479862054); [Ibn Battuta, Travels in Asia and Africa, tr. H. A. R. Gibb (1929)](https://archive.org/details/in.ernet.dli.2015.62617) |
| Guangzhou | 851 | [Accounts of China and India (851), tr. T. Mackintosh-Smith](https://www.scribd.com/document/826149769/Dokumen-pub-Accounts-of-China-and-India-9781479862054); [John Chaffee, The Muslim Merchants of Premodern China, ch. 1](https://www.cambridge.org/core/books/muslim-merchants-of-premodern-china/merchants-of-an-imperial-trade/2736CF75BA700D965FAA934381F261EC); [Library of Congress: Winds of Exchange](https://blogs.loc.gov/maps/2022/04/winds-of-exchange-in-the-indian-ocean/) |
| Belitung | about 830 | [Smithsonian: Shipwrecked, introduction](https://asia.si.edu/wp-content/uploads/2023/06/shipwrecked-01-intro.pdf); [Singapore National Heritage Board: the ninth-century shipwreck](https://www.roots.gov.sg/en/stories-landing/stories/sunken-treasure-a-ninth-century-shipwreck/story) |
| Malacca | 15th century | [Malacca Sultanate](https://en.wikipedia.org/wiki/Malacca_Sultanate); [Paul Lunde, The Navigator: Ahmad Ibn Majid (2005)](https://archive.aramcoworld.com/issue/200504/the.navigator.ahmad.ibn.majid.htm) |
| Cambay | 1342 | [Ibn Battuta, Travels in Asia and Africa, tr. H. A. R. Gibb (1929)](https://archive.org/details/in.ernet.dli.2015.62617); [Paul Lunde, The Navigator: Ahmad Ibn Majid (2005)](https://archive.aramcoworld.com/issue/200504/the.navigator.ahmad.ibn.majid.htm) |
| Mangalore | 1132 to 1149 | [Abraham ben Yiju](https://en.wikipedia.org/wiki/Abraham_Ben_Yiju); [Library of Congress: Winds of Exchange](https://blogs.loc.gov/maps/2022/04/winds-of-exchange-in-the-indian-ocean/) |
| Aden | 1271 | [Paul Lunde, The Navigator: Ahmad Ibn Majid (2005)](https://archive.aramcoworld.com/issue/200504/the.navigator.ahmad.ibn.majid.htm); [Library of Congress: Winds of Exchange](https://blogs.loc.gov/maps/2022/04/winds-of-exchange-in-the-indian-ocean/) |
| Kilwa | 1300s | [Kilwa Kisiwani](https://en.wikipedia.org/wiki/Kilwa_Kisiwani); [Paul Lunde, The Navigator: Ahmad Ibn Majid (2005)](https://archive.aramcoworld.com/issue/200504/the.navigator.ahmad.ibn.majid.htm); [Ibn Battuta, Travels in Asia and Africa, tr. H. A. R. Gibb (1929)](https://archive.org/details/in.ernet.dli.2015.62617) |

### Houses of books

| Stop | When | Checked against |
|---|---|---|
| Baghdad | 813 to 833 | [House of Wisdom](https://en.wikipedia.org/wiki/House_of_Wisdom) |
| Córdoba | before 976 | [Library of al-Hakam II](https://en.wikipedia.org/wiki/Al-Hakam_II) |
| Bukhara | 990s | [Encyclopaedia Iranica: Avicenna, biography](https://www.iranicaonline.org/articles/avicenna-ii/) |
| Cairo | 1005 | [AramcoWorld: Cairo’s House of Knowledge (2019)](https://www.islamicity.org/covers/cairo-house-of-knowledge/); [Al-Azhar Mosque](https://en.wikipedia.org/wiki/Al-Azhar_Mosque) |
| Toledo | 1175 | [Gerard of Cremona](https://en.wikipedia.org/wiki/Gerard_of_Cremona) |
| Merv | 1219 | [Yaqut al-Hamawi](https://en.wikipedia.org/wiki/Yaqut_al-Hamawi) |
| Maragha | 1259 | [Maragheh observatory](https://en.wikipedia.org/wiki/Maragheh_observatory) |
| Fez | 1349 | [University of al-Qarawiyyin, with the 877 inscription](https://en.wikipedia.org/wiki/University_of_al-Qarawiyyin) |
| Samarkand | 1437 | [Zij-i Sultani](https://en.wikipedia.org/wiki/Zij-i_Sultani) |
| Timbuktu | 1593 | [Tombouctou Manuscripts Project: history](https://www.tombouctoumanuscripts.org/about/history/); [Ibn Battuta, Travels in Asia and Africa, tr. H. A. R. Gibb (1929)](https://archive.org/details/in.ernet.dli.2015.62617) |

## Second reading, 24 December 2026

- The two plain cloths of ihram are the men's dress; the Makkah stop now says so.
- The account of 851 dates from the years when the caliphs lived at Samarra, so the Guangzhou stop says Iraq, not Baghdad.
- The Kairouan Qur'an of 1020 is described by place and reign, without saying who owned it.
