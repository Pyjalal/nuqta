import { F, S, T, U } from './lib.mjs';

export default {
  id: 'calligraphy',
  title: 'Calligraphy: The Nuqta as a Unit',
  titleAr: 'الخط العربي',
  desc: 'The dot made by a reed pen, Ibn Muqla\'s proportional system, the main scripts and what each is for.',
  order: 45,
  icon: 'path',
  track: 'Golden Age',
  sources: [
    ['ca-muqla', 'Wikipedia: Ibn Muqla', 'https://en.wikipedia.org/wiki/Ibn_Muqla'],
    ['ca-cal', 'Wikipedia: Islamic calligraphy', 'https://en.wikipedia.org/wiki/Islamic_calligraphy'],
    ['ca-bawwab', 'Wikipedia: Ibn al-Bawwab', 'https://en.wikipedia.org/wiki/Ibn_al-Bawwab'],
    ['ca-kufic', 'Wikipedia: Kufic', 'https://en.wikipedia.org/wiki/Kufic'],
    ['ca-nasta', 'Wikipedia: Nastaliq', 'https://en.wikipedia.org/wiki/Nastaliq'],
    ['ca-arab', 'Wikipedia: Arabic alphabet', 'https://en.wikipedia.org/wiki/Arabic_alphabet'],
    ['ca-paper', 'Wikipedia: Papermaking', 'https://en.wikipedia.org/wiki/Papermaking'],
    ['ca-ham', 'Wikipedia: Sheikh Hamdullah', 'https://en.wikipedia.org/wiki/Sheikh_Hamdullah'],
    ['ca-yaqut', 'Wikipedia: Yaqut al-Musta\'simi', 'https://en.wikipedia.org/wiki/Yaqut_al-Musta%27simi'],
    ['ca-mir', 'Wikipedia: Mir Ali Tabrizi', 'https://en.wikipedia.org/wiki/Mir_Ali_Tabrizi'],
  ],
  units: [
    U('The dot', [
      F('What is the Arabic word for a dot or point?', 'nuqta', [2, 3, 4], 'ca-arab'),
      F('Which Arabic word names the dots that distinguish letters of the same shape?', 'i\'jam', [3, 1, 15], 'ca-arab'),
      F('Which Arabic word names the marks for short vowels?', 'tashkil', [2, 1, 22], 'ca-arab'),
      F('Which Arabic word names a reed pen?', 'qalam', [15, 1, 40], 'ca-cal'),
      F('Who is credited by reports with the first system of vowel marks, made with coloured dots?', 'Abu al-Aswad al-Du\'ali', [18, 36, 37], 'ca-arab'),
      F('Who is credited with the vowel signs now in use, small marks above or below the letter?', 'al-Khalil ibn Ahmad', [5, 18, 36], 'ca-arab'),
      T('The first letter', [
        'Alif is a single upright stroke. Calligraphers measure other letters against it.',
      ], [
        ['Why does such a plain letter make a good measure?', 'It is one straight stroke, so its height is easy to count in dots', ['It is the widest letter, so its width is easy to count in dots', 'It has a dot of its own, so no other dot is needed'], 'Fix the alif, and the other letters can take their sizes from it.'],
      ], 'ca-arab'),
      S('Why dots were added to letters', ['Several letters had the same plain shape', 'Readers could confuse words', 'Writers added dots above or below some letters', 'Each letter shape now has a clear identity'], 'The dots do not change the shape. They separate letters that share one.', 'ca-arab'),
      T('Small marks, large effect', [
        'In early Arabic writing several letters share a body and differ only by dots. Adding dots and later vowel marks made the text easier to read, especially for those who did not already know it.',
        'Reports credit Abu al-Aswad al-Du\'ali with starting the vowel marks and al-Khalil ibn Ahmad with the system now used. The exact stages are discussed by scholars.',
      ], [
        ['Why were dots added to letters?', 'Some letters share a shape and were easy to confuse', ['Some letters had no sound of their own', 'Some letters were too small to read'], 'Dots separate letters of the same shape.'],
        ['How should the attribution to Abu al-Aswad be stated?', 'As reported, with the details debated', ['As certain, with no debate at all', 'As false, with no reports for it'], 'Early reports cannot be fully checked.'],
      ], 'ca-arab'),
    ]),
    U('The reed pen', [
      T('Why a reed?', [
        'A qalam is cut from dried reed. Reed is hollow, light and stiff, and it can be cut with a sharp knife.',
      ], [
        ['What can a writer do with a reed that is hard with a brush?', 'Cut a flat edge that keeps its width', ['Paint broad washes of colour', 'Write without ink'], 'The fixed edge gives strokes whose width can be measured.'],
      ], 'ca-cal'),
      T('Thick and thin', [
        'The tip of a qalam is cut flat, at an angle. The writer keeps the pen turned the same way while the hand moves.',
      ], [
        ['Why do some strokes come out thin and others thick?', 'The flat edge meets the paper from different directions', ['The writer changes to a second pen for thin strokes', 'The ink spreads more on one side of the page'], 'Moving along the edge gives a thin line, and moving across it gives a thick one.'],
      ], 'ca-cal'),
      T('The shape of the dot', [
        'Press a flat-cut pen onto the paper and pull it a short way, as long as the edge is wide.',
      ], [
        ['What shape does it leave?', 'A square standing on its corner', ['A circle, as wide as the pen', 'A thin line, as long as the pen'], 'The pen is held at an angle, so the square looks like a diamond.'],
      ], 'ca-cal'),
      T('Counting in dots', [
        'A teacher says, "Your alif is five dots tall, but this one is seven."',
      ], [
        ['What are they using as a unit?', 'The dot made by the same pen', ['A ruler in millimetres', 'The width of the page'], 'The dot is called the nuqta. The number of dots depends on the script and the teacher.'],
      ], 'ca-muqla'),
      T('Cheaper than skin', [
        'From the 8th century, paper was made in Samarkand and then in Baghdad. Before that, books were often written on parchment, which is made from animal skin.',
      ], [
        ['What did paper change?', 'More books could be made at a lower cost', ['Books could be read only in palaces', 'Books could be written without ink'], 'Cheaper pages meant more copying, more readers and more practice for scribes.'],
      ], 'ca-paper'),
      F('Which Arabic word names ink?', 'midad', [4, 1, 3], 'ca-cal'),
      S('Making a dot from the pen', ['Dip the cut nib in ink', 'Hold the pen at the usual writing angle', 'Press the nib flat onto the paper', 'Lift to leave a diamond-shaped mark'], 'This mark is the unit used to measure the letters.', 'ca-muqla'),
      T('A ruler made of the pen itself', [
        'A calligrapher\'s measure is not in centimetres. It is the dot left by the pen she is using. A bigger pen makes a bigger dot, so every letter grows in proportion.',
        'This is why a tall script and a small script can be the same design: the alif is the same number of dots high.',
      ], [
        ['Why is the pen\'s dot a good unit?', 'All letters scale together when the pen changes', ['It is the same width for every pen', 'It is always exactly one centimetre'], 'The system is proportional, not absolute.'],
        ['What happens to the letters when you use a larger pen?', 'They grow in the same proportion', ['They grow taller but not wider', 'They stay the same size'], 'The ratios stay the same.'],
      ], 'ca-muqla'),
    ]),
    U('Ibn Muqla and proportion', [
      F('Which Baghdad vizier and calligrapher (886-940) is credited with a proportional system?', 'Ibn Muqla', [36, 37, 6], 'ca-muqla'),
      T('Three parts of one system', [
        'Ibn Muqla\'s system begins with the dot of the pen. Dots measure the alif. The alif sets a circle.',
      ], [
        ['In what order do the three depend on each other?', 'Dot, then alif, then circle', ['Circle, then dot, then alif', 'Alif, then circle, then dot'], 'Change the pen and all three change together.'],
      ], 'ca-muqla'),
      T('If the alif grows', [
        'Two scribes use the same pen. One makes the alif five dots tall, the other seven.',
      ], [
        ['What will be different in their writing?', 'The proportions of the script', ['The width of the pen\'s line', 'The meaning of the words'], 'The width comes from the pen. The proportions come from the number of dots.'],
      ], 'ca-muqla'),
      T('The hidden circle', [
        'Imagine a circle whose width is exactly one alif. The curve of a letter such as nun or ra can be laid against it.',
      ], [
        ['What does the circle check?', 'Whether a curve has the right roundness', ['Whether the ink is dry', 'Whether the word is spelled correctly'], 'It is not drawn on the finished page. It is a guide for the eye.'],
      ], 'ca-muqla'),
      F('Which Arabic term describes the proportioned script?', 'al-khatt al-mansub', [3, 40, 2], 'ca-muqla'),
      T('A vizier with a pen', [
        'Ibn Muqla served three times as vizier in Baghdad, and he also worked in its offices when he was young.',
      ], [
        ['Why would a government office care about clear letters?', 'Many people had to read the same orders and records', ['Clear letters needed no ink at all to be read', 'Clear letters could be read only by the vizier'], 'A shared standard makes writing readable for people who have never met.'],
      ], 'ca-muqla'),
      T('What we can date', [
        'Ibn Muqla was born in 885 or 886 and died in 940. No work that is certainly in his own hand survives.',
      ], [
        ['What should a museum label say about a page linked to him?', '"Attributed to Ibn Muqla"', ['"Signed and proven"', '"Printed by Ibn Muqla"'], 'Attribution means there is a claim, but no proof.'],
      ], 'ca-muqla'),
      T('Beauty with a rule', [
        'Ibn Muqla taught that each letter should be built from the dot, the alif and the circle. If the alif is a fixed number of dots tall, then letter bowls and curves can be checked against a circle with the alif as diameter.',
        'The goal was not just consistency, but a way to teach and compare. A student could see why a letter looked right or wrong.',
      ], [
        ['How can a letter be checked in this system?', 'Against a circle with the alif as diameter', ['Against a square with sides of ten dots', 'Against the first letter on the page'], 'The geometry gives a test.'],
        ['What does the system make possible?', 'Teaching and comparing letter forms', ['Printing books in many copies', 'Writing without a teacher'], 'A rule explains why a form works.'],
      ], 'ca-muqla'),
      T('What we know and what we are told', [
        'Many of the stories about Ibn Muqla come from later writers. His own writings on proportion have not survived in full, and his place in the history is partly built from the reports of those who followed him.',
        'It is safe to say the system is linked with his name. Be careful with every detail of how he worked.',
      ], [
        ['How should we speak of his role?', 'The system is associated with his name', ['He invented every script alone', 'He left no trace'], 'We know the tradition better than the man.'],
      ], 'ca-muqla'),
    ]),
    U('The family of scripts', [
      F('Which angular early script is named after a city in Iraq?', 'Kufic', [28, 33, 29], 'ca-kufic'),
      F('Which small, clear script is used for copying books and in print?', 'Naskh', [29, 27, 30], 'ca-cal'),
      F('Which large, flowing script is used for titles and inscriptions?', 'Thuluth', [28, 32, 31], 'ca-cal'),
      F('Which hanging, flowing script is used for Persian poetry?', 'Nasta\'liq', [31, 33, 28], 'ca-nasta'),
      F('Which compact Ottoman script was used for official decrees?', 'Diwani', [32, 30, 29], 'ca-cal'),
      F('Which simple script for everyday handwriting uses short strokes?', 'Ruq\'ah', [27, 29, 31], 'ca-cal'),
      F('Which rounded script belongs to North Africa and Andalusia?', 'Maghribi', [30, 27, 28], 'ca-cal'),
      S('Writing a title in Thuluth', ['Choose the width of the pen', 'Fix the height of the alif in dots', 'Set the line in proportion to the alif', 'Check each curve against the circle', 'Adjust spacing so the line reads as one'], 'This is a simple order for practice. Teachers differ in the details.', 'ca-muqla'),
      T('A script for a purpose', [
        'Scripts were chosen for what they had to do. Naskh is clear in small sizes, so it suits books. Thuluth is large and graceful, so it suits titles and inscriptions. Kufic\'s angles fit stone, tile and brick.',
        'A scribe or builder asked what the writing had to do, and picked the hand that served that purpose.',
      ], [
        ['Why is Naskh used for books?', 'It stays clear at small sizes', ['It is the largest script', 'It is only for stone'], 'Legibility in small text matters in a book.'],
        ['Why does Kufic suit brick and tile?', 'Its straight angles fit those materials', ['Its curves follow the round domes', 'Its thin strokes need little paint'], 'Angular strokes follow the grid of tile.'],
      ], 'ca-cal'),
    ]),
    U('Masters and transmission', [
      F('Which master of Baghdad (d. about 1022) refined the scripts in the century after Ibn Muqla?', 'Ibn al-Bawwab', [37, 38, 5], 'ca-bawwab'),
      F('Which master of Baghdad (d. 1298) became known for his reed pen cut and the six scripts?', 'Yaqut al-Musta\'simi', [36, 39, 38], 'ca-yaqut'),
      F('Which Ottoman master (c. 1436-1520) shaped later Ottoman calligraphy?', 'Sheikh Hamdullah', [39, 37, 36], 'ca-ham'),
      F('Which Persian master, around 1400, is traditionally credited with Nasta\'liq?', 'Mir Ali Tabrizi', [38, 37, 18], 'ca-mir'),
      F('What is the certificate from a master that allows a student to teach?', 'Ijaza', [22, 15, 4], 'ca-cal'),
      T('The six pens', [
        'Writers list six classic scripts as "the six pens": thuluth, naskh, muhaqqaq, rayhani, tawqi and riqa.',
      ], [
        ['What does "pen" mean in this phrase?', 'A style of script with its own proportions', ['A reed cut to one fixed width', 'A master who has many students'], 'Arabic qalam can mean the pen and also the script written with it.'],
      ], 'ca-yaqut'),
      T('Learning by copying a master', [
        'A student traditionally copied the master\'s model line by line, then was examined. When the master was satisfied, the student received an ijaza that placed him in a chain of teachers.',
        'Copying is not a lack of originality. It is how a student learns the proportions until they are second nature, before making variations.',
      ], [
        ['What does an ijaza show?', 'The student may teach, and belongs to a chain of teachers', ['The student has copied every book the teacher owns', 'The student has invented a new script of their own'], 'It records a line of transmission.'],
        ['Why did students copy the master?', 'To learn the proportions by repetition', ['To save ink', 'Because variation was forbidden'], 'Practice builds the hand.'],
      ], 'ca-cal'),
      T('A line you can follow', [
        'Ibn Muqla set a system of proportion. Ibn al-Bawwab refined the forms. Yaqut al-Musta\'simi changed the way the pen was cut and the six scripts took their classical forms. Later Ottoman masters carried the tradition on.',
        'Each name is a step in a chain, and each step can be checked to a degree in surviving works and in later accounts.',
      ], [
        ['Which master followed Ibn Muqla and refined the forms?', 'Ibn al-Bawwab', ['Sheikh Hamdullah', 'Mir Ali Tabrizi'], 'Ibn al-Bawwab died in 1022, before the later masters.'],
      ], 'ca-bawwab'),
    ]),
    U('Reading a line of calligraphy', [
      T('Testing the system', [
        'You change to a pen twice as wide. You keep the alif at the same number of dots.',
      ], [
        ['What happens to the height of the alif?', 'It doubles', ['It stays the same', 'It halves'], 'The dot is twice as big, so the same number of dots is twice as tall.'],
      ], 'ca-muqla'),
      T('A chain across three centuries', [
        'Ibn Muqla died in 940 and Ibn al-Bawwab in about 1022.',
      ], [
        ['Could Ibn al-Bawwab have been taught by Ibn Muqla himself?', 'Very unlikely, since about eighty years lie between their deaths', ['Certainly, since both lived in Baghdad', 'Yes, because he copied his style'], 'He learned the method through others. A style can pass through teachers in between.'],
      ], 'ca-bawwab'),
      T('What Ibn al-Bawwab changed', [
        'Ibn al-Bawwab is known for copying the Qur\'an in a round script. Earlier copies were often in angular Kufic.',
      ], [
        ['What does a round script on small pages make easier?', 'Reading smoothly and copying faster', ['Cutting letters into hard stone', 'Filling a page with fewer words'], 'Round, joined strokes suit pen and paper.'],
      ], 'ca-bawwab'),
      T('A new cut', [
        'Yaqut al-Musta\'simi, who died in 1298, cut the end of his pen at a slant instead of straight across.',
      ], [
        ['What did the slanted cut do?', 'It gave more contrast between thick and thin strokes', ['It made every stroke the same width from end to end', 'It let the pen hold ink for a whole page at a time'], 'A small change in the tool changed the look of a whole script.'],
      ], 'ca-yaqut'),
      T('A master at the Ottoman court', [
        'Sheikh Hamdullah (1436-1520) studied the work of Yaqut closely. He then made his own changes, and Ottoman writers followed him.',
      ], [
        ['What does his career show about tradition?', 'Close study can come before new work', ['Copying prevents new work', 'New work needs no training'], 'His pupils and their pupils carried his style on.'],
      ], 'ca-ham'),
      T('Looking at a panel', [
        'You stand before a line of Thuluth. You look for the baseline, then count how many dots tall the alifs are, then compare the curves.',
      ], [
        ['Why look at the shapes before you read the words?', 'You notice proportions that reading would hurry past', ['The words have no meaning', 'It is the only way to find the first letter'], 'There is no fixed order. The aim is to slow down and compare.'],
      ], 'ca-muqla'),
      T('Calligraphy is a reading of rhythm', [
        'When you look at a panel, first see the rhythm: tall strokes, bowls, spaces. Then ask what is repeated, and what changes.',
        'A good calligrapher repeats forms so the eye learns the pattern, then varies one thing to hold attention.',
      ], [
        ['What does repetition do in a panel?', 'Lets the eye learn the pattern', ['Hides the text', 'Makes it harder to read'], 'Rhythm depends on repetition.'],
        ['What is the role of one variation?', 'To hold attention against the pattern', ['To show that the writer made a mistake', 'To mark the end of the text'], 'Variation gains force from the repeating ground.'],
      ], 'ca-cal'),
    ]),
  ],
};
