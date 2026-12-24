import { F, S, T, U } from './lib.mjs';

export default {
  id: 'chemistry',
  title: 'Chemistry: Jabir, al-Razi and the Still',
  titleAr: 'الكيمياء',
  desc: 'The Jabirian writings, al-Razi\'s workshop, how distillation works, and how alchemy slowly became chemistry.',
  order: 41,
  icon: 'drop',
  track: 'Golden Age',
  sources: [
    ['ch-jabir', 'Wikipedia: Jabir ibn Hayyan', 'https://en.wikipedia.org/wiki/Jabir_ibn_Hayyan'],
    ['ch-razi', 'Wikipedia: Muhammad ibn Zakariya al-Razi', 'https://en.wikipedia.org/wiki/Muhammad_ibn_Zakariya_al-Razi'],
    ['ch-sina', 'Stanford Encyclopedia of Philosophy: Ibn Sina (Avicenna)', 'https://plato.stanford.edu/entries/ibn-sina/'],
    ['ch-kindi', 'Wikipedia: Al-Kindi', 'https://en.wikipedia.org/wiki/Al-Kindi'],
    ['ch-still', 'Wikipedia: Alembic', 'https://en.wikipedia.org/wiki/Alembic'],
    ['ch-w1', 'Wikipedia: Alcohol (chemistry), etymology', 'https://en.wikipedia.org/wiki/Alcohol_(chemistry)'],
    ['ch-w2', 'Wikipedia: Alkali', 'https://en.wikipedia.org/wiki/Alkali'],
    ['ch-w3', 'Wikipedia: Elixir', 'https://en.wikipedia.org/wiki/Elixir'],
    ['ch-w4', 'Wikipedia: Alchemy', 'https://en.wikipedia.org/wiki/Alchemy'],
    ['ch-boyle', 'Wikipedia: The Sceptical Chymist', 'https://en.wikipedia.org/wiki/The_Sceptical_Chymist'],
    ['ch-biruni', 'Wikipedia: Al-Biruni', 'https://en.wikipedia.org/wiki/Al-Biruni'],
  ],
  units: [
    U('Words that crossed languages', [
      F('Which Arabic word for a fine powder used as eye cosmetic gave English "alcohol"?', 'al-kuhl', [2, 3, 5], 'ch-w1'),
      F('Which Arabic word for the ashes of certain plants gave English "alkali"?', 'al-qily', [1, 4, 3], 'ch-w2'),
      F('Which Arabic word for a still head gave English "alembic"?', 'al-anbiq', [4, 2, 1], 'ch-still'),
      F('Which Arabic word for a preparation or powder gave English "elixir"?', 'al-iksir', [3, 5, 12], 'ch-w3'),
      F('Which Arabic word is the usual source given for English "alchemy"?', 'al-kimiya', [4, 3, 1], 'ch-w4'),
      S('How a loanword travels', ['A craft term is used in an Arabic workshop', 'A Latin translator meets it in an Arabic book', 'The translator keeps the sound and adds a Latin ending', 'Other writers copy it into their own languages'], 'Words such as alembic and alkali kept the Arabic article al- because translators kept the sound.', 'ch-w4'),
      T('What a word can and cannot prove', [
        'Many chemical words come from Arabic, which shows that Latin readers met these crafts through Arabic books.',
        'A word shows a route, not a discovery. Alcohol in Arabic first meant a fine powder. The modern meaning developed later in Europe.',
      ], [
        ['What do Arabic-origin chemical words show?', 'The route by which Latin readers learned the craft', ['That every substance was discovered by Arabic writers', 'That the words never changed meaning'], 'A loanword is evidence of contact, not of who first made something.'],
        ['What did al-kuhl originally name?', 'A fine powder, used as an eye cosmetic', ['A strong drink made from grapes', 'A clay oven for heating flasks'], 'The sense moved to the spirit of wine only in later European usage.'],
      ], 'ch-w1'),
    ]),
    U('The Jabirian corpus', [
      F('Which name stands on a large body of alchemical writings, now mostly dated to the late 9th and early 10th centuries?', 'Jabir ibn Hayyan', [16, 28, 36], 'ch-jabir'),
      T('Geber, a borrowed name', [
        'Some Jabirian books were put into Latin under the name Geber. In the 13th century an unknown European writer also published new works on metals as Geber.',
      ], [
        ['What must a reader ask about a Latin book signed "Geber"?', 'Was it translated from Arabic, or first written in Latin?', ['Was it written before the time of Aristotle?', 'Was it copied by Ibn Sina?'], 'Scholars call the later author pseudo-Geber. One name covers two groups of texts.'],
      ], 'ch-jabir'),
      T('Two principles for every metal', [
        'The Jabirian texts explain gold, lead and copper with the same two ingredients, sulfur and mercury, mixed in different amounts and purity.',
      ], [
        ['If metals differ only in their mixture, what would seem possible?', 'Changing the mixture could change the metal', ['No metal could ever be melted', 'Every metal would weigh the same'], 'That is why the theory gave hope of turning one metal into another.'],
      ], 'ch-jabir'),
      F('Which scholar argued in the 1940s that most Jabirian texts were written by a later school?', 'Paul Kraus', [45, 8, 28], 'ch-jabir'),
      F('Which Arabic term do the Jabirian texts use for the science of artificial generation?', 'takwin', [4, 5, 3], 'ch-jabir'),
      T('Why say "corpus"?', [
        'A very large number of treatises carry the name Jabir, with differences in style and ideas. Scholars call the whole collection the Jabirian corpus.',
      ], [
        ['What does the word "corpus" avoid claiming?', 'That one person wrote everything', ['That the texts are about alchemy', 'That the texts are in Arabic'], 'It names the collection and leaves the author open.'],
      ], 'ch-jabir'),
      T('One man or a school?', [
        'Tradition describes Jabir as a pupil of Imam Jafar al-Sadiq and places him in the 8th century. No firm biography survives.',
        'Language and ideas in the writings point to the 9th and 10th centuries. Most scholars therefore treat the corpus as the work of a group writing under his name. As early as the 10th century some people doubted that he had existed.',
      ], [
        ['What do scholars say about the dates of the texts?', 'Many seem to belong to the 9th and 10th centuries', ['All of them belong to the 8th century', 'Most were written after the year 1500'], 'That is too late for one man of the 8th century to have written them all.'],
        ['What is a safe way to speak of the author?', 'Say "reports say" and "attributed to Jabir"', ['State a full biography as fact', 'Deny he existed'], 'The evidence does not allow either certainty.'],
      ], 'ch-jabir'),
      T('Why sulfur and mercury?', [
        'Aristotle described two kinds of exhalation rising from the earth, a dry smoky one and a moist vaporous one. An Arabic work, The Secret of Creation, tied metals to sulfur and mercury, and the Jabirian writers took the theory up.',
        'Metals vary because the two are mixed in different proportions and purity. If so, changing the proportion might change the metal. That is the reasoning behind the hope of transmutation.',
      ], [
        ['What do the two principles explain?', 'Why metals differ from one another', ['Why the sea is salty', 'Why days are shorter in winter'], 'It is an explanation by composition, which is a real scientific move even where the content is wrong.'],
        ['Which earlier thinker shaped this idea?', 'Aristotle', ['Euclid', 'Archimedes'], 'The theory grew from Aristotle\'s account of the exhalations.'],
      ], 'ch-jabir'),
    ]),
    U('Al-Razi\'s workshop', [
      F('Which physician and chemist (c. 865-925) was born in Rayy?', 'al-Razi', [36, 28, 35], 'ch-razi'),
      F('Which book of al-Razi describes substances, apparatus and procedures?', 'Book of the Secret of Secrets', [18, 26, 19], 'ch-razi'),
      F('Which large medical book of al-Razi is known to Latin readers as Liber Continens?', 'al-Hawi', [17, 19, 26], 'ch-razi'),
      F('Which short book of al-Razi tells two rash-causing diseases apart?', 'On Smallpox and Measles', [18, 26, 17], 'ch-razi'),
      T('Sorting the materials', [
        'Al-Razi sorted the materials of the workshop by where they come from.',
      ], [
        ['Which grouping did he use?', 'Mineral, plant and animal', ['Earth, water, air and fire', 'Solid, liquid and gas'], 'He then divided the minerals further by how they behave when treated.'],
      ], 'ch-razi'),
      F('Which vessel holds the mixture being heated in a still?', 'Cucurbit', [22, 23, 31], 'ch-still'),
      F('Which part of a still receives the rising vapour and cools it?', 'Alembic head', [21, 23, 31], 'ch-still'),
      F('Which vessel catches the liquid that runs off the still head?', 'Receiver', [21, 22, 31], 'ch-still'),
      T('A recipe book with a plan', [
        'Al-Razi\'s chemical book is organised in three parts: substances, apparatus, and procedures. It lists tools such as furnaces, crucibles, mortars and stills, and operations such as calcination, solution and distillation.',
        'Sorting before describing is a method. A reader can find the thing they need, and a student learns the vocabulary of the whole craft.',
      ], [
        ['How is al-Razi\'s chemical book organised?', 'Substances, apparatus, procedures', ['By date of discovery', 'By the alphabet of the writer\'s city'], 'Clear structure is part of teaching.'],
        ['Why does a list of apparatus help a reader?', 'Others can repeat the work with the same tools', ['It makes the book longer', 'It replaces the need for practice'], 'Repeatability is the heart of experiment.'],
      ], 'ch-razi'),
      T('A story told about him', [
        'Reports say that when a hospital site in Baghdad was to be chosen, al-Razi hung pieces of raw meat in various districts and picked the place where they spoiled slowest.',
        'The story comes from later biographers and cannot be checked. It is told because it shows an idea he is credited with: let observation choose between options.',
      ], [
        ['How should this story be handled?', 'As a later report that cannot be verified', ['As a proven fact', 'As a quotation from his own book'], 'Attribution matters: later biographers, not al-Razi himself, tell it.'],
      ], 'ch-razi'),
    ]),
    U('How distillation works', [
      F('Which of these books is credited to al-Kindi?', 'Book of the Chemistry of Perfume and Distillations', [17, 19, 18], 'ch-kindi'),
      T('Why a still can separate', [
        'A mixture of water and alcohol is heated. Alcohol boils at about 78 degrees Celsius and water at 100.',
      ], [
        ['Which one is the first vapour richer in?', 'Alcohol', ['Water', 'Neither, they are equal'], 'The liquid with the lower boiling point leaves more easily. That difference makes separation possible.'],
      ], 'ch-still'),
      F('Which scholar of Baghdad (c. 801-873) wrote a book on perfumes and distillation?', 'al-Kindi', [16, 35, 8], 'ch-kindi'),
      T('Rose water', [
        'Rose petals are heated with water. The steam carries the scent up into the cool head of the still.',
      ], [
        ['Why not simply boil the petals in an open pot?', 'The scent would escape with the steam', ['The petals would not get hot', 'The scent stays in the petals'], 'The still catches the vapour that an open pot loses.'],
      ], 'ch-kindi'),
      T('At the cool surface', [
        'Hold a cold lid over a steaming pot and drops form on it. The same thing happens in the head of a still.',
      ], [
        ['What change is this?', 'Condensation, gas to liquid', ['Evaporation, liquid to gas', 'Melting, solid to liquid'], 'Vapour gives up heat to the cool surface and turns back into liquid.'],
      ], 'ch-still'),
      F('What is the liquid collected in the receiver called?', 'Distillate', [21, 23, 22], 'ch-still'),
      S('A simple distillation', ['Place the liquid in the cucurbit', 'Heat it gently', 'Vapour rises into the head and cools', 'Droplets run down to the spout', 'Collect the distillate in the receiver'], 'Separation works because the substance that boils first leaves first and is caught on the cool surface.', 'ch-still'),
      T('Why the head is kept cool', [
        'A still is a deliberate copy of a natural round: water evaporates, meets a cooler surface and falls as drops.',
        'If the head is hot, vapour passes through uncollected. If it is cool, the vapour turns back to liquid and runs to the spout. Cooling the head is as important as heating the flask.',
      ], [
        ['What does a cool head do?', 'Turns vapour back into liquid', ['Makes the liquid boil faster', 'Removes salt from the air'], 'Condensation is the second half of distillation.'],
        ['What happens if the head is too hot?', 'Vapour escapes without being collected', ['The liquid in the flask turns solid', 'The receiver fills too quickly'], 'Collection depends on the cool surface.'],
      ], 'ch-still'),
      T('A caution for modern readers', [
        'Distilling at home can cause fires, poisoning or illegal products. This lesson is about understanding the idea, not about doing it.',
        'Chemistry classes work with trained teachers, ventilation and protective equipment. That setting is part of the method.',
      ], [
        ['Where should a learner try distillation?', 'In a supervised laboratory', ['In the kitchen at night', 'Anywhere with a flame'], 'Safety conditions belong to the science.'],
      ], 'ch-still'),
    ]),
    U('What is matter made of?', [
      F('Which Persian scholar (973-1048) measured the densities of gems and metals?', 'al-Biruni', [36, 16, 28], 'ch-biruni'),
      F('Which scholar argued that art can imitate nature but not change one metal into another?', 'Ibn Sina', [35, 8, 16], 'ch-sina'),
      T('What Ibn Sina denied', [
        'Ibn Sina knew that a metal can be coloured to look like gold. He said this does not make it gold.',
      ], [
        ['Which claim did he reject?', 'A craftsman can truly change one metal into another', ['A craftsman can melt one metal into another shape', 'A craftsman can give a metal a new colour'], 'He allowed imitation and denied real transmutation.'],
      ], 'ch-sina'),
      T('Weighing gems in water', [
        'Al-Biruni weighed gems and metals, and found how much water each one pushed aside. He could then compare them fairly, whatever their size.',
      ], [
        ['A stone weighs 30 grams and pushes aside 10 grams of water. What is its specific gravity?', '3', ['20', '300'], '30 divided by 10 is 3. The stone is three times as heavy as the same volume of water.'],
      ], 'ch-biruni'),
      T('A number with no unit', [
        'Specific gravity compares a substance with the same volume of water. For gold it is about 19, and for lead about 11.',
      ], [
        ['A "gold" bar has a specific gravity of 11. What does this suggest?', 'It may be lead with a gold surface', ['It is purer than most gold', 'It would float on water'], 'Colour can be faked on the surface. Density comes from the whole bar.'],
      ], 'ch-biruni'),
      T('Minerals next to the weather', [
        'Ibn Sina wrote about metals in the part of the Shifa that deals with minerals and the weather.',
      ], [
        ['Why would minerals and weather share one section?', 'Both were explained by vapours from inside the earth', ['Both were studied mainly by sailors', 'Both were thought to come from the stars'], 'Following Aristotle, moist and dry vapours explained rain above and metals below.'],
      ], 'ch-sina'),
      T('A book in three parts', [
        'Al-Razi\'s Secret of Secrets first describes substances, next tools, and last procedures.',
      ], [
        ['Why does this order help a beginner?', 'A step makes sense once you know the material and the tool', ['The rarest substances have to be learned first', 'The recipes can then be left out of the book'], 'Each part uses words that the part before it has explained.'],
      ], 'ch-razi'),
      T('Not quite our sulfur', [
        'When the texts say sulfur and mercury, they often mean two principles: one hot and dry, one cold and moist. They do not always mean the yellow solid and the silver liquid in a jar.',
      ], [
        ['What mistake should a modern reader avoid?', 'Reading "sulfur" as always the element we know', ['Reading "sulfur" as part of a theory of metals', 'Reading the texts as old'], 'Old technical words can keep their form while their meaning changes.'],
      ], 'ch-jabir'),
      T('Measurement can catch a counterfeit', [
        'Density is a property of a substance, not a shape. Gold is far denser than most metals that look like it.',
        'Al-Biruni used a conical vessel and measured the water a sample displaced. By comparing the sample\'s weight to the displaced water, he got numbers close to modern values.',
      ], [
        ['Why does density help identify a metal?', 'It is a property that does not depend on shape', ['It is higher for every metal that is yellow', 'It rises when a piece is cut in two'], 'The same material always has the same density at a given temperature.'],
        ['What did al-Biruni measure to find it?', 'The water displaced by a sample', ['The length of its shadow', 'The sound it makes'], 'Displacement gives volume, and weight divided by volume gives density.'],
      ], 'ch-biruni'),
      T('Ibn Sina on imitation', [
        'Ibn Sina accepted that a craftsman can make something that looks like gold. He held that the result is an imitation, because the deep nature of a kind of metal is not in the craftsman\'s control.',
        'This was a debate inside the tradition. Not every alchemist agreed, which is why the history of alchemy is a record of argument.',
      ], [
        ['What was Ibn Sina\'s position?', 'Imitation is possible, true transmutation is not', ['Both imitation and transmutation are possible', 'Neither imitation nor alloys are possible'], 'He separated appearance from nature.'],
        ['What does the debate show?', 'Scholars disagreed and argued with reasons', ['Scholars all agreed about alchemy', 'Scholars avoided the question'], 'Disagreement with reasons is how knowledge improves.'],
      ], 'ch-sina'),
    ]),
    U('From alchemy to chemistry', [
      F('Which author wrote The Sceptical Chymist in 1661?', 'Robert Boyle', [11, 8, 35], 'ch-boyle'),
      T('What carried over', [
        'Al-Razi wrote down materials, tools and steps. It was not a modern lab report, but another worker could follow it.',
      ], [
        ['Which part of this habit does chemistry still depend on?', 'Clear procedures that someone else can repeat', ['Secret names for every substance', 'The aim of making gold'], 'Repeating a procedure is how a result is checked.'],
      ], 'ch-razi'),
      T('Why the furnace could not make gold', [
        'Heating and mixing rearrange atoms, but they leave the nucleus of each atom as it was. What makes gold gold is the number of protons in the nucleus.',
      ], [
        ['Why did chemical methods never turn lead into gold?', 'They do not change the nucleus of an atom', ['The fires were never hot enough to melt lead', 'Lead and gold are the same element'], 'Only nuclear reactions can change one element into another.'],
      ], 'ch-w4'),
      T('A title that makes a point', [
        'In 1661 Robert Boyle named his book The Sceptical Chymist. It is a conversation in which old theories of matter are questioned.',
      ], [
        ['What is a sceptical chemist asking for?', 'Tests that show what a substance is made of', ['A longer list of elements', 'A return to older books'], 'Boyle doubted that everything is made of four elements or three principles.'],
      ], 'ch-boyle'),
      T('What a repeatable recipe needs', [
        'One recipe says "heat some salt until ready". Another says "heat 50 grams of salt for ten minutes and note the colour".',
      ], [
        ['Why is the second one better evidence?', 'Someone else can do the same thing and compare', ['It takes longer to read', 'It must give a better result'], 'Amounts, times and what to look for make a check possible.'],
      ], 'ch-razi'),
      S('How an experiment becomes knowledge', ['State a question you can test', 'Write a procedure with quantities', 'Carry it out and record what you see', 'Let someone else repeat it', 'Keep the claim only if the repeat agrees'], 'The repeat by someone else is what separates knowledge from a private impression.', 'ch-razi'),
      T('Keeping what worked', [
        'Alchemists failed at turning lead into gold, yet they built furnaces, stills, balances and a language of processes. Later chemists used these tools to ask better questions.',
        'Boyle criticised the old four-element and three-principle theories and argued that a chemist should test what a substance is made of. He wrote in 1661, centuries after the medieval texts.',
      ], [
        ['What did later chemists inherit from alchemists?', 'Apparatus, procedures and vocabulary', ['Proof that gold could be made', 'A ban on experiments'], 'The practical craft outlived the failed goal.'],
        ['What did Boyle ask chemists to do?', 'Test what substances are made of', ['Stop using furnaces', 'Believe the old principles'], 'He pressed for testing instead of repeating authority.'],
      ], 'ch-boyle'),
    ]),
  ],
};
