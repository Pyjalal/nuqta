import { F, S, T, U } from './lib.mjs';

export default {
  id: 'geometry',
  title: 'Geometry: From Euclid to al-Kashi',
  titleAr: 'الهندسة',
  desc: 'How Euclid reached Baghdad, what the Banu Musa and Thabit did with him, and how al-Kashi pushed pi to sixteen decimals.',
  order: 40,
  icon: 'compass',
  track: 'Golden Age',
  sources: [
    ['gm-banu', 'MacTutor: The Banu Musa brothers', 'https://mathshistory.st-andrews.ac.uk/Biographies/Banu_Musa/'],
    ['gm-euclid', 'MacTutor: Euclid of Alexandria', 'https://mathshistory.st-andrews.ac.uk/Biographies/Euclid/'],
    ['gm-kashi', 'MacTutor: Ghiyath al-Din Jamshid Mas\'ud al-Kashi', 'https://mathshistory.st-andrews.ac.uk/Biographies/Al-Kashi/'],
    ['gm-pi', 'MacTutor: A history of Pi', 'https://mathshistory.st-andrews.ac.uk/HistTopics/Pi_through_the_ages/'],
    ['gm-thabit', 'MacTutor: Thabit ibn Qurra', 'https://mathshistory.st-andrews.ac.uk/Biographies/Thabit/'],
    ['gm-wafa', 'MacTutor: Abu\'l-Wafa al-Buzjani', 'https://mathshistory.st-andrews.ac.uk/Biographies/Abul-Wafa/'],
    ['gm-khayyam', 'MacTutor: Omar Khayyam', 'https://mathshistory.st-andrews.ac.uk/Biographies/Khayyam/'],
    ['gm-elem', 'Wikipedia: Euclid\'s Elements', 'https://en.wikipedia.org/wiki/Euclid%27s_Elements'],
  ],
  units: [
    U('Geometry reaches Baghdad', [
      F('Which Greek author of the Elements taught in Alexandria around 300 BC?', 'Euclid', [34, 26, 2], 'gm-euclid'),
      F('Which scholar made the first Arabic translation of the Elements, reported to be under Harun al-Rashid?', 'al-Hajjaj ibn Yusuf ibn Matar', [4, 12, 18], 'gm-elem'),
      F('Which city was the main centre for translating Greek geometry into Arabic in the 9th century?', 'Baghdad', [13, 19, 44], 'gm-banu'),
      F('Which English scholar made a Latin Elements from Arabic around 1120?', 'Adelard of Bath', [12, 2, 26], 'gm-elem'),
      F('Which Greek book in 13 parts became the standard geometry text for centuries?', 'Elements', [48, 49, 11], 'gm-elem'),
      F('How many books make up Euclid\'s Elements?', '13', [46, 7, 40], 'gm-elem'),
      F('How many postulates does Euclid list as the starting rules of the Elements?', '5', [6, 46, 40], 'gm-elem'),
      S('How the Elements travelled to Latin Europe', ['Euclid writes the Elements in Greek at Alexandria', 'Al-Hajjaj translates it into Arabic in Baghdad', 'Ishaq ibn Hunayn\'s Arabic version is revised by Thabit ibn Qurra', 'Adelard of Bath makes a Latin version from Arabic around 1120'], 'The Latin text of about 1120 came from Arabic, not directly from Greek.', 'gm-elem'),
      T('Why a translation is also a commentary', [
        'A translator of the Elements had to decide what each Greek term meant in Arabic. In doing so, many scholars noticed gaps and wrote notes of their own.',
        'Thabit ibn Qurra revised an existing Arabic Elements. Omar Khayyam later wrote a whole book on the difficulties in Euclid\'s postulates. Neither was only copying.',
      ], [
        ['What did Omar Khayyam write about Euclid?', 'A book on the difficulties in his postulates', ['A poem that replaced the Elements', 'A table of star positions'], 'His work examined the parallel postulate closely, which is why translation led to new mathematics.'],
        ['Why did translators often add notes?', 'They had to settle the meaning of every term and noticed gaps', ['They were paid for every extra page they wrote', 'They wanted to replace Euclid\'s proofs with stories'], 'Translating a proof forces you to check each step.'],
      ], 'gm-khayyam'),
    ]),
    U('The Banu Musa', [
      T('Three brothers and a guardian', [
        'Musa ibn Shakir died while his three sons were young. Al-Ma\'mun became their guardian and gave them the best education in Baghdad. They grew up to write on geometry, astronomy and machines.',
      ], [
        ['Why are the three brothers called the Banu Musa?', 'They are the sons of Musa', ['They were three unrelated scholars from one city', 'Musa was the title of their book'], 'Banu means sons of. Their names were Muhammad, Ahmad and al-Hasan.'],
      ], 'gm-banu'),
      F('Which work of the Banu Musa reached Latin readers as the geometry book of the three brothers?', 'Book on the Measurement of Plane and Spherical Figures', [49, 48, 5], 'gm-banu'),
      F('Which later translator put the Banu Musa\'s measurement book into Latin at Toledo?', 'Gerard of Cremona', [4, 2, 18], 'gm-banu'),
      F('In which Spanish city did Gerard of Cremona translate Arabic works into Latin?', 'Toledo', [3, 19, 44], 'gm-banu'),
      T('What they took from Archimedes', [
        'The Banu Musa studied the circle and the sphere, as Archimedes had. They used the method of exhaustion, which traps a curved figure between straight-sided ones.',
      ], [
        ['How does the method of exhaustion find the size of a curved figure?', 'It traps it between straight-sided figures', ['It cuts the figure out and weighs the pieces', 'It measures the edge with a piece of string'], 'The gap between the figures can be made smaller than any size you name.'],
      ], 'gm-banu'),
      T('Measuring a degree on the ground', [
        'Al-Ma\'mun asked the Banu Musa to measure one degree of latitude on the ground. They made their measurements in the desert of northern Mesopotamia.',
      ], [
        ['If you know the length of one degree, how do you get the whole way around the earth?', 'Multiply by 360', ['Multiply by 180', 'Multiply by 90'], 'A full circle has 360 degrees, so 360 equal steps go all the way around.'],
      ], 'gm-banu'),
      T('What the measurement book does', [
        'The Banu Musa\'s book on measurement gives rules for the area of a circle and the surface and volume of a sphere, with proofs in the style of Archimedes.',
        'It also contains a method for trisecting an angle and for finding two mean proportionals, a step toward doubling a cube.',
      ], [
        ['What is the book mainly about?', 'Measuring the area and volume of figures, with proofs', ['Predicting events from the positions of stars', 'Settling disputes over land and inheritance'], 'It is a geometry text that builds on Archimedes and was widely copied.'],
        ['Why does a proof matter more than a recipe?', 'A proof shows why the rule must hold for every case', ['A proof gives the answer with less arithmetic', 'A proof works without any starting rules'], 'Recipes work until they fail; proofs say when they cannot.'],
      ], 'gm-banu'),
      T('Patrons of translation', [
        'The Banu Musa did not only write. Reports say they paid translators and sent agents to look for Greek manuscripts, which helped bring Apollonius\'s Conics and other works into Arabic.',
        'Thabit ibn Qurra, from Harran, is said to have come to their notice and joined their circle in Baghdad. His birth year is given as 826 or 836.',
      ], [
        ['What did the brothers do besides write?', 'They paid for translations and searched for manuscripts', ['They designed the round walls of Baghdad', 'They ruled a province for the caliph'], 'Patronage moved books as well as ideas.'],
        ['Which scholar born in Harran joined their circle?', 'Thabit ibn Qurra', ['Omar Khayyam', 'Jamshid al-Kashi'], 'Thabit died in 901, long before Khayyam or al-Kashi.'],
      ], 'gm-thabit'),
    ]),
    U('Thabit and the problem of parallels', [
      F('Which scholar from Harran revised Ishaq ibn Hunayn\'s Arabic version of the Elements?', 'Thabit ibn Qurra', [2, 26, 43], 'gm-thabit'),
      F('In which town was Thabit ibn Qurra born?', 'Harran', [3, 13, 44], 'gm-thabit'),
      T('From Greek to Arabic to new work', [
        'Thabit ibn Qurra was skilled in languages. He corrected Arabic versions of Greek books, and he also proved results of his own. He died in 901.',
      ], [
        ['Why did knowing Greek help Thabit revise a translation?', 'He could compare the Arabic with the Greek and find mistakes', ['He could write new proofs in Euclid\'s name', 'He could skip the steps that were hard to follow'], 'A reviser needs both the languages and the mathematics.'],
      ], 'gm-thabit'),
      T('The postulate people tried to prove', [
        'Euclid begins with five postulates. Four are short. The fifth is long, and it settles when two lines must meet. Thabit and Khayyam both tried to support it with a proof.',
      ], [
        ['What does the fifth postulate decide?', 'When two lines crossed by a third must meet', ['How large a circle can be', 'Whether all right angles are equal'], 'It is called the parallel postulate, because lines that never meet are parallel.'],
      ], 'gm-khayyam'),
      T('Amicable numbers', [
        'Two numbers are amicable when the proper divisors of each add up to the other. The proper divisors of 220 add up to 284. Thabit gave a rule that finds such pairs.',
      ], [
        ['What must the proper divisors of 284 add up to?', '220', ['284', '504'], '1 + 2 + 4 + 71 + 142 = 220, so each number gives back the other.'],
      ], 'gm-thabit'),
      T('Beyond the right angle', [
        'Pythagoras\'s theorem works only when a triangle has a right angle. Thabit found a rule for squares on the sides that holds for any triangle.',
      ], [
        ['What does it mean to generalise a theorem?', 'To find a rule that covers more cases and still gives the old one', ['To give the same rule a new name', 'To test the rule on one more example'], 'In a right-angled triangle, Thabit\'s rule turns back into Pythagoras\'s theorem.'],
      ], 'gm-thabit'),
      S('Reading a proof the way Thabit might', ['State what you are given', 'List the earlier results you may use', 'Draw the construction step by step', 'Show each new line follows from earlier ones', 'Say what has been proved'], 'A proof is a chain in which each link is allowed.', 'gm-euclid'),
      T('Why the parallel postulate bothered people', [
        'Euclid\'s fifth postulate says that if a line crossing two lines makes inside angles on one side totalling less than two right angles, the two lines meet on that side. It reads more like a theorem than a starting rule.',
        'Thabit, Ibn al-Haytham and Omar Khayyam each tried to prove it from the other postulates or to replace it with a plainer statement. Their attempts contained a hidden assumption, but they helped later mathematicians see the question clearly.',
      ], [
        ['What troubled readers about the parallel postulate?', 'It looks like a theorem that ought to be proved', ['It was written in a different language', 'It disagreed with arithmetic'], 'That is why people tried to derive it from simpler rules.'],
        ['What was the weakness in the early attempts?', 'Each used a hidden assumption equivalent to the postulate', ['Each one relied on a drawing that was not exact', 'Each one proved a different postulate by mistake'], 'Assuming something equivalent only moves the problem.'],
      ], 'gm-khayyam'),
    ]),
    U('The artisan\'s compass', [
      F('Which Baghdad mathematician (940-998) wrote on geometric constructions for craftsmen?', 'Abu\'l-Wafa al-Buzjani', [18, 43, 2], 'gm-wafa'),
      T('Where proofs begin', [
        'Every proof uses earlier results. To avoid going back forever, Euclid begins with a few statements he does not prove.',
      ], [
        ['What does Euclid call these starting statements?', 'Postulates and common notions', ['Theorems and corollaries', 'Lemmas and proofs'], 'Theorems are proved. Postulates and common notions are what the proofs rest on.'],
      ], 'gm-euclid'),
      T('Passing al-Kashi', [
        'Al-Kashi\'s result of 1424 was correct to 16 decimal places. In 1596 Ludolph van Ceulen reached 20, using polygons again.',
      ], [
        ['For about how long was al-Kashi\'s result unbeaten?', '170 years', ['70 years', '370 years'], '1596 minus 1424 is 172.'],
      ], 'gm-pi'),
      T('Two simple tools', [
        'Euclid\'s constructions use a compass and a straightedge with no marks on it.',
      ], [
        ['Why does the straightedge carry no marks?', 'So lengths come from the construction, not from measuring', ['So that it can draw curves', 'So that it can measure angles'], 'A length is carried over with the compass. A ruler reading would only be approximate.'],
      ], 'gm-euclid'),
      T('The compass that never changes', [
        'Abu\'l-Wafa solved a group of problems with a compass kept at one opening.',
      ], [
        ['Why might a craftsman like this limit?', 'Changing the opening adds a small error each time', ['A fixed compass draws larger circles', 'A fixed compass needs no straightedge'], 'In practice a fixed opening can give more exact results.'],
      ], 'gm-wafa'),
      T('Why ornament needs geometry', [
        'Repeated tiles must meet at every corner. Around each corner, the angles must add up to exactly 360 degrees.',
      ], [
        ['Which regular polygon can cover a floor by itself with no gaps?', 'Hexagon', ['Pentagon', 'Octagon'], 'Three hexagon corners of 120 degrees make 360. Pentagon corners (108) and octagon corners (135) do not fit.'],
      ], 'gm-wafa'),
      S('Constructing an equilateral triangle on a line segment', ['Draw the segment AB', 'Set the compass to the length AB', 'Draw a circle centred on A through B', 'Draw a circle centred on B through A', 'Join A and B to a point where the circles cross'], 'This is the first proposition of Euclid\'s Elements.', 'gm-euclid'),
      T('Mathematicians talking with craftsmen', [
        'Abu\'l-Wafa\'s book collected constructions that builders and ornament makers needed: squares, hexagons, and ways to cut one shape into another.',
        'A compass with a fixed opening is easy to carry and does not slip, so a workshop can use the same setting again and again. That is a practical reason to study such constructions.',
      ], [
        ['Who was the book written for?', 'Craftsmen and artisans', ['Only astronomers', 'Only judges'], 'It joined theory to the tools of the workshop.'],
        ['Why use a compass with a fixed opening?', 'It does not slip and the same size repeats exactly', ['It can draw a circle of any size you need', 'It can draw straight lines without a ruler'], 'Repeatability matters when you must make many equal pieces.'],
      ], 'gm-wafa'),
    ]),
    U('Pi before al-Kashi', [
      F('Which Greek scholar gave 223/71 as a lower bound for pi?', 'Archimedes', [1, 43, 50], 'gm-pi'),
      T('Why start from a hexagon?', [
        'Archimedes began with a regular hexagon inside a circle. Each side is exactly as long as the radius, so nothing needs measuring.',
      ], [
        ['If the diameter of the circle is 1, what is the perimeter of the hexagon?', '3', ['6', '3.14'], 'Six sides of one half make 3. So pi must be a little more than 3.'],
      ], 'gm-pi'),
      T('Setting the accuracy first', [
        'In July 1424 al-Kashi finished his Treatise on the Circumference. He worked in base 60, to nine places, and then changed the result into decimals.',
      ], [
        ['Why carry so many places through a long calculation?', 'Rounding errors build up at every step', ['Base 60 cannot be rounded', 'More places make the polygon smaller'], 'Spare digits keep the last ones trustworthy.'],
      ], 'gm-kashi'),
      T('Just above pi', [
        'Archimedes showed that 22/7 is an upper bound for pi. We still use it for quick sums.',
      ], [
        ['What does "upper bound" tell you?', 'Pi is less than 22/7', ['Pi is exactly 22/7', 'Pi is more than 22/7'], '22/7 is about 3.1429, and pi is about 3.1416.'],
      ], 'gm-pi'),
      T('A closer fraction', [
        'In 5th-century China, Zu Chongzhi used 355/113, which is about 3.1415929.',
      ], [
        ['Which of these fractions is closest to pi, 3.1415927?', '355/113', ['22/7', '223/71'], '355/113 matches pi to six decimal places. The other two match only to two.'],
      ], 'gm-pi'),
      T('The lower side of the trap', [
        'With a 96-sided polygon inside the circle, Archimedes found that pi is greater than 223/71. A polygon outside gave the other limit.',
      ], [
        ['Between which two fractions did Archimedes trap pi?', '223/71 and 22/7', ['22/7 and 355/113', '3/1 and 223/71'], '223/71 is about 3.1408 and 22/7 is about 3.1429.'],
      ], 'gm-pi'),
      F('How many sides did the polygon Archimedes used to bound pi have?', '96', [6, 46, 7], 'gm-pi'),
      S('How a polygon traps pi', ['Draw a circle of diameter 1', 'Fit a regular polygon inside it and measure its perimeter', 'Fit a regular polygon outside it and measure its perimeter', 'Double the number of sides and measure again', 'Read pi between the two perimeters'], 'The inside perimeter is below the circumference and the outside one is above it, so pi lies between.', 'gm-pi'),
      T('Why more sides give a better answer', [
        'A polygon with few sides is clearly different from a circle. As sides multiply, each side hugs the arc more closely and the gap between the inner and outer perimeters shrinks.',
        'Archimedes began with a hexagon and doubled four times to reach 96 sides. The method does not change for al-Kashi. Only the patience and the arithmetic grow.',
      ], [
        ['What happens to the gap between inner and outer perimeters as sides double?', 'It shrinks', ['It grows', 'It stays the same'], 'Both perimeters close in on the circle.'],
        ['How many doublings take a hexagon to 96 sides?', 'Four', ['Two', 'Eight'], '6, 12, 24, 48, 96.'],
      ], 'gm-pi'),
    ]),
    U('Al-Kashi in Samarkand', [
      F('Which astronomer wrote the Treatise on the Circumference in 1424?', 'Jamshid al-Kashi', [26, 18, 50], 'gm-kashi'),
      F('In which city did al-Kashi write his Treatise on the Circumference?', 'Samarkand', [3, 13, 19], 'gm-kashi'),
      T('A prince who measured stars', [
        'Ulugh Beg governed Samarkand. He paid for a great observatory there and brought al-Kashi to work in it.',
      ], [
        ['What does this tell you about al-Kashi\'s work?', 'It had a ruler\'s support', ['It was done in secret', 'It was done in Baghdad'], 'Large tables and instruments cost money. Ulugh Beg was himself an astronomer.'],
      ], 'gm-kashi'),
      F('To how many decimal places did al-Kashi correctly work out 2 pi?', '16', [6, 40, 7], 'gm-kashi'),
      T('Counting the sides', [
        'Start with a triangle and double the number of sides again and again: 3, 6, 12, 24. After 28 doublings you have al-Kashi\'s polygon, with more than 800 million sides.',
      ], [
        ['Which expression gives the number of sides?', '3 times 2 to the power 28', ['3 times 2 times 28', '2 times 3 to the power 28'], 'Each doubling multiplies by 2. The result is 805,306,368.'],
      ], 'gm-kashi'),
      F('Which book of 1427 by al-Kashi covers arithmetic and decimal fractions?', 'Key to Arithmetic', [49, 5, 11], 'gm-kashi'),
      F('In which work of 1424 did al-Kashi set out his value of 2 pi?', 'Treatise on the Circumference', [48, 11, 5], 'gm-kashi'),
      F('Which mathematician beat al-Kashi\'s accuracy in 1596?', 'Ludolph van Ceulen', [26, 4, 12], 'gm-pi'),
      T('A record that stood for about 170 years', [
        'Al-Kashi used polygons with 3 times 2 to the power 28 sides, which is 805,306,368. He carried the arithmetic to nine sexagesimal places and gave 2 pi to sixteen decimal places.',
        'Ludolph van Ceulen passed that accuracy in 1596 with a similar polygon method. The gap is long because the method does not become easier: each doubling adds only a little accuracy and a lot of work.',
      ], [
        ['What method did al-Kashi use?', 'Polygons with doubled numbers of sides', ['Measuring a rope around a wheel', 'Adding fractions until they repeat'], 'It is Archimedes\'s method taken much further.'],
        ['Why did the record last so long?', 'Each doubling needs much more arithmetic for little gain', ['The method was kept secret from other scholars', 'Later scholars thought his value was wrong'], 'Better methods, such as infinite series, came later.'],
      ], 'gm-kashi'),
    ]),
  ],
};
