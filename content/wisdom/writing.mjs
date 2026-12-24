import { F, S, T, U } from './lib.mjs';

export default {
  id: 'writing',
  title: 'Writing: Clear Prose',
  titleAr: 'الكتابة',
  desc: 'How to write so the reader understands on the first reading: purpose, plain words, active sentences, strong paragraphs and careful editing.',
  order: 50,
  icon: 'book',
  track: 'Skills',
  sources: [
    ['wr-orwell', 'George Orwell, Politics and the English Language (1946), The Orwell Foundation', 'https://www.orwellfoundation.com/the-orwell-foundation/orwell/essays-and-other-works/politics-and-the-english-language/'],
    ['wr-strunk', 'William Strunk Jr., The Elements of Style (1918), Project Gutenberg', 'https://www.gutenberg.org/ebooks/37134'],
    ['wr-plain', 'plainlanguage.gov: Federal Plain Language Guidelines', 'https://www.plainlanguage.gov/guidelines/'],
    ['wr-jahiz', 'Wikipedia: Al-Jahiz', 'https://en.wikipedia.org/wiki/Al-Jahiz'],
    ['wr-jurjani', 'Wikipedia: Abd al-Qahir al-Jurjani', 'https://en.wikipedia.org/wiki/Abd_al-Qahir_al-Jurjani'],
    ['wr-passive', 'Wikipedia: Passive voice', 'https://en.wikipedia.org/wiki/Passive_voice'],
  ],
  units: [
    U('Write for one reader', [
      F('Which Basra writer (c. 776-868) wrote the Book of Eloquence and Exposition?', 'al-Jahiz', [4, 2, 3], 'wr-jahiz'),
      F('Which writer of 1946 wrote six rules for plain English in Politics and the English Language?', 'George Orwell', [3, 1, 4], 'wr-orwell'),
      F('Which American author of 1918 gave the rule "omit needless words"?', 'William Strunk Jr.', [2, 4, 1], 'wr-strunk'),
      F('Which grammarian and critic (d. 1078) argued that meaning lies in how words are arranged?', 'al-Jurjani', [1, 3, 2], 'wr-jurjani'),
      T('The same news, two readers', [
        'You must explain a water cut. One note is for families in the street. The other is for the engineers.',
      ], [
        ['What should you decide before you write each note?', 'What this reader needs to know and do', ['Which font looks best', 'How many pages to fill'], 'Families need the times and where to get water. Engineers need the pipe and the fault.'],
      ], 'wr-plain'),
      T('Start with the point', [
        'A message begins: "As you may know, our office has been looking at several options since spring."',
      ], [
        ['What is missing from this opening?', 'What the reader needs to know or do', ['A longer and more polite greeting', 'The name of every option studied'], 'Put the main point first. A reader who stops early will still have it.'],
      ], 'wr-plain'),
      S('Planning a short piece', ['Name the reader', 'Write the main point in one sentence', 'List the three reasons or facts that support it', 'Order them so each prepares the next'], 'If you cannot state the point in one sentence, you are not ready to write.', 'wr-plain'),
      T('Clear thinking comes first', [
        'Many unclear texts come from unclear thought. Before you write, state your point to yourself in one sentence, as you would to a friend who has not heard about the subject.',
        'A long tradition in Arabic rhetoric teaches that speech should fit the situation. A message that suits the reader is part of the meaning.',
      ], [
        ['What is a good test before writing?', 'State the point in one sentence', ['Choose the longest words first', 'Write the title before the point'], 'A clear point makes the rest easier.'],
        ['What does fit to the reader mean?', 'The message suits who is reading and why', ['The message uses the writer\'s favourite words', 'The message is always as short as possible'], 'Reader and purpose decide the form.'],
      ], 'wr-jahiz'),
    ]),
    U('Plain words', [
      T('Long word, short word', [
        'A draft says: "We will commence the meeting at nine."',
      ], [
        ['Which version follows Orwell\'s rule about long words?', 'We will start the meeting at nine.', ['We will initiate the meeting at nine.', 'We will inaugurate the meeting at nine.'], 'If a short word does the job, Orwell says, leave the long one out.'],
      ], 'wr-orwell'),
      F('What is a worn-out phrase that readers have met many times called?', 'Cliche', [11, 12, 13], 'wr-orwell'),
      F('What is language that only insiders understand called?', 'Jargon', [10, 13, 12], 'wr-plain'),
      F('What is it called when a phrase says the same thing twice, such as "end result" or "free gift"?', 'Redundancy', [13, 10, 11], 'wr-strunk'),
      F('What is it called when a verb is turned into a noun, as in "make a decision" for "decide"?', 'Nominalisation', [12, 11, 10], 'wr-plain'),
      T('Words that do no work', [
        '"The reason why he left is due to the fact that he was tired."',
      ], [
        ['Which version keeps the meaning with fewest wasted words?', 'He left because he was tired.', ['The reason he left is because of tiredness.', 'He left on account of the fact of being tired.'], 'Strunk\'s rule is to omit needless words. Every word should do something.'],
      ], 'wr-strunk'),
      T('A plainer verb', [
        '"Residents should utilise the side door."',
      ], [
        ['Which change makes this plainer and keeps the meaning?', 'utilise becomes use', ['Residents becomes Inhabitants', 'side becomes lateral'], 'Use means the same thing here and everyone knows it.'],
      ], 'wr-orwell'),
      S('Making a sentence plain', ['Find the real subject and the real action', 'Replace jargon with everyday words', 'Cut words that add nothing', 'Read it aloud and fix anything you stumble on'], 'Reading aloud finds problems your eye misses.', 'wr-orwell'),
      T('Same meaning, fewer words', [
        'Compare "At this point in time we are in a position to make a decision" with "We can decide now". The second says the same in a third of the words.',
        'Plain does not mean childish. It means the reader\'s effort goes into the idea, not into the words.',
      ], [
        ['Which version is clearer?', 'We can decide now', ['At this point in time we are in a position to make a decision', 'Neither'], 'Same meaning in fewer words.'],
        ['What does plain writing save?', 'The reader\'s effort', ['The writer\'s name', 'Paper only'], 'It lets attention go to the idea.'],
      ], 'wr-orwell'),
    ]),
    U('Active and concrete', [
      T('Who did it?', [
        '"The dog chased the cat." The subject comes first, and it does the action.',
      ], [
        ['What is this kind of sentence called?', 'Active', ['Passive', 'Imperative'], 'In the active voice, the subject acts. It is usually shorter and clearer.'],
      ], 'wr-passive'),
      T('The subject that receives', [
        '"The cat was chased by the dog." The subject comes first, but the action happens to it.',
      ], [
        ['How do you make this active?', 'The dog chased the cat.', ['The cat was being chased.', 'The cat chased the dog.'], 'Put the doer first. The third choice is active too, but it changes the meaning.'],
      ], 'wr-passive'),
      F('Which sentence is active and names who approved the plan?', 'The committee approved the plan', [21, 22, 23], 'wr-strunk'),
      F('Which sentence is passive and names the doer?', 'The plan was approved by the committee', [20, 22, 23], 'wr-passive'),
      F('Which sentence leaves out a person who should be named?', 'Mistakes were made', [21, 20, 23], 'wr-passive'),
      F('Which sentence gives a date the reader can check?', 'The bridge will open on 4 May', [20, 22, 21], 'wr-strunk'),
      T('When a passive is the right choice', [
        'The active voice is usually shorter and says who did what. The passive is useful when the doer is unknown or unimportant, or when the receiver is the topic. For example: "The shop was robbed last night".',
        'Trouble starts when the passive hides a person who should be named. "Mistakes were made" says nobody made them.',
      ], [
        ['When is passive a good choice?', 'When the doer is unknown or unimportant', ['When the doer is the main point', 'When you want to hide a mistake'], 'It depends on what the reader needs.'],
        ['What is the risk of the passive?', 'It can hide who acted', ['It is too short', 'It cannot be read'], 'Readers cannot ask who.'],
      ], 'wr-passive'),
      T('Specific beats general', [
        'Compare "A number of delays affected services" with "Three trains ran late on Monday". The second gives the reader something to picture and to check.',
        'Strunk asks for definite, specific, concrete language. Numbers, names and dates make a claim testable.',
      ], [
        ['What makes a claim testable?', 'Numbers, names and dates', ['Strong and confident words', 'Many long sentences'], 'Specific claims can be checked.'],
      ], 'wr-strunk'),
    ]),
    U('Sentences and paragraphs', [
      T('One sentence that leads', [
        '"Our street has become safer. Two new lights went up. Cars now slow down at the corner."',
      ], [
        ['Which sentence tells you what the paragraph is about?', 'Our street has become safer.', ['Two new lights went up.', 'Cars now slow down at the corner.'], 'It is the topic sentence. The other two support it.'],
      ], 'wr-strunk'),
      T('Two ideas in one place', [
        'A paragraph explains how to plant beans. Halfway through, it begins to give the history of the garden.',
      ], [
        ['What should the writer do?', 'Move the history to its own paragraph', ['Make the sentences longer', 'Remove all the paragraphs'], 'Give each paragraph one main idea, so the reader always knows where they are.'],
      ], 'wr-strunk'),
      T('Where the weight falls', [
        '"He was guilty, according to the judge." "According to the judge, he was guilty."',
      ], [
        ['Which word gets the most weight in the second sentence?', 'guilty', ['judge', 'According'], 'The end of a sentence is the strongest place. Strunk advises putting the key words there.'],
      ], 'wr-strunk'),
      T('Keep friends together', [
        '"She served soup to the guests in paper bowls."',
      ], [
        ['What is the problem?', 'It sounds as if the guests are in the bowls', ['It is in the passive voice', 'It has no verb'], 'Put related words side by side: "She served the guests soup in paper bowls."'],
      ], 'wr-strunk'),
      T('Cut it in two', [
        '"The library opens at ten and the new cards, which cost nothing, can be collected from the desk, although children need a parent."',
      ], [
        ['What would help the reader most?', 'Two or three shorter sentences', ['More commas', 'Longer words'], 'Each fact gets its own sentence, and the reader can stop and act on it.'],
      ], 'wr-plain'),
      T('The white space speaks', [
        'You start a new paragraph.',
      ], [
        ['What does the gap tell your reader?', 'A new idea or step begins', ['The text is finished', 'The last idea was wrong'], 'A break is a signal. If nothing new begins, the reader looks for a change that is not there.'],
      ], 'wr-strunk'),
      S('Building a paragraph', ['Write the topic sentence', 'Give the reason or evidence', 'Add one example', 'End with a link to what follows'], 'Each sentence has a job.', 'wr-strunk'),
      T('A sentence that does one job', [
        'A sentence with two ideas, three clauses and a list is hard to hold in mind. Split it where the idea changes.',
        'Short sentences are not the goal. Vary length, but make sure each sentence can be understood on first reading.',
      ], [
        ['What is the test of a good sentence?', 'It can be understood on first reading', ['It has fewer than ten words', 'It uses words nobody expects'], 'Clarity is the test, not length.'],
        ['When should a sentence be split?', 'When the idea changes', ['When it has a comma', 'Never'], 'One job per sentence.'],
      ], 'wr-plain'),
    ]),
    U('Arrangement and meaning', [
      T('Threads on a string', [
        'Al-Jurjani used an Arabic word for the way words are set in order and joined by grammar. The same word is used for stringing pearls.',
      ], [
        ['What does this picture say about good writing?', 'The order and the links matter, not only the single words', ['Each word should be as rare and precious as a pearl', 'A sentence should be as long as the string allows'], 'The word is nazm. A heap of pearls is not a necklace.'],
      ], 'wr-jurjani'),
      T('Is a word beautiful by itself?', [
        'One word can be striking in one sentence and dull in another. Al-Jurjani used this fact as evidence.',
      ], [
        ['What did he conclude?', 'The effect comes from how words are joined', ['The effect comes from the sound of single words', 'The effect cannot be explained'], 'If the power were in the word alone, it would work everywhere.'],
      ], 'wr-jurjani'),
      T('The news first', [
        '"The clinic is closed on Monday. A pipe has burst, and repairs will take one day."',
      ], [
        ['Why does this order work?', 'The reader gets what matters before the reasons', ['The reasons are kept secret', 'The longest sentence comes first'], 'Putting the key point first is sometimes called front-loading.'],
      ], 'wr-plain'),
      T('A heading that helps', [
        'A guide for tenants has this heading: "Information".',
      ], [
        ['Which heading would help a tenant more?', 'How to report a broken heater', ['General information', 'Section 4'], 'A good heading says what the reader will find, so they can go straight to it.'],
      ], 'wr-plain'),
      T('Items that match', [
        '"Before you leave: lock the door, the lights should be off, and closing windows."',
      ], [
        ['Which list is easier to follow?', 'lock the door, turn off the lights, close the windows', ['door locking, the lights off, to close windows', 'the door, lights should be off, close windows'], 'Each item has the same form, so the reader does not have to start again each time.'],
      ], 'wr-plain'),
      T('A book about why words work', [
        'Al-Jurjani\'s Dala\'il al-i\'jaz asks what gives the Qur\'an its unmatched expression. His answer rests on how words are arranged.',
      ], [
        ['What does he study most closely?', 'Small changes in order and grammar, and what they do to the meaning', ['The history of each word and the language it was borrowed from', 'The sounds of single letters and how the voice makes them'], 'A change of order can change what is stressed, even when the words are the same.'],
      ], 'wr-jurjani'),
      T('Where to put "only"', [
        '"Only Mariam lent me the book." "Mariam lent me only the book."',
      ], [
        ['What does the second sentence say?', 'She lent the book and nothing else', ['Nobody else lent the book', 'She lent it and did not give it'], 'Only limits the word that comes next to it, so its place matters.'],
      ], 'wr-strunk'),
      T('The same words in a different order', [
        '"Only he saw her" and "He saw only her" use the same words with different meanings. The order of words carries the sense.',
        'Al-Jurjani argued that the quality of a text comes from how words are arranged and related to each other, not from single words taken alone. For a writer, this means: edit order, not only vocabulary.',
      ], [
        ['What does the example show?', 'Word order changes the meaning', ['Words have no sense alone', 'Order never matters'], 'Position carries sense.'],
        ['What should a writer edit?', 'Order as well as vocabulary', ['Vocabulary more than order', 'Length and nothing else'], 'Arrangement is part of the meaning.'],
      ], 'wr-jurjani'),
      T('Make it easy to find', [
        'Many readers scan before they read. A clear heading, a first sentence that says the point and a list of parallel items let them find what they need.',
        'Structure is a courtesy to the reader. It treats their time as valuable.',
      ], [
        ['Why use headings?', 'Readers scan before they read', ['Readers want longer pages', 'Readers skip every list'], 'Headings guide the eye.'],
      ], 'wr-plain'),
    ]),
    U('Editing', [
      T('Come back later', [
        'You have just finished a letter, and it looks perfect.',
      ], [
        ['Why is it wise to leave it for a while before you edit?', 'You will see what is written, not what you meant', ['The words will change', 'The reader will forget about it'], 'Right after writing, your mind fills in the gaps. A break makes them visible.'],
      ], 'wr-plain'),
      T('Big before small', [
        'You have a draft with a weak main point and three spelling mistakes.',
      ], [
        ['What should you fix first?', 'The main point', ['The spelling mistakes', 'The title'], 'You may cut or rewrite the sentences that hold the spelling mistakes.'],
      ], 'wr-plain'),
      T('Use your ears', [
        'You read your draft aloud. In one place you run out of breath, and in another you stumble.',
      ], [
        ['What do those places show?', 'Sentences that are too long or badly ordered', ['Words that are too short', 'Places where the facts are right'], 'If you stumble, your reader probably will too.'],
      ], 'wr-orwell'),
      T('The rule about rules', [
        'Orwell gives five rules for plain English. His sixth says to break any of them if keeping it would give an ugly sentence.',
      ], [
        ['Why end with a rule like that?', 'The rules serve clear, humane writing, not the other way round', ['The first five rules are jokes', 'Rules should always be broken'], 'If following a rule makes a sentence worse, change the sentence another way.'],
      ], 'wr-orwell'),
      T('The last look', [
        'You have fixed the main point, the order and the sentences.',
      ], [
        ['Why is spelling checked last?', 'Earlier changes can add new mistakes', ['Spelling does not matter', 'Spelling changes the main point'], 'Check the final version, because that is what the reader will see.'],
      ], 'wr-plain'),
      T('A second pair of eyes', [
        'A friend reads your instructions and stops at step three.',
      ], [
        ['What is the most useful question to ask?', 'What did you think step three meant?', ['Did you like it?', 'How fast can you read?'], 'You know what you meant. Only a reader can show you what the page says.'],
      ], 'wr-plain'),
      S('A careful edit', ['Check the main point', 'Cut what does not serve it', 'Fix structure and order', 'Make sentences plain', 'Check spelling and names'], 'Large changes first, small ones last.', 'wr-plain'),
      T('Rules are tools', [
        'Orwell ends his six rules by saying to break any of them sooner than write something outright awkward. The rules serve clarity. When a rule works against clarity, clarity wins.',
        'A writer who follows rules without thinking can still write badly. The reader is the judge.',
      ], [
        ['What is the last of Orwell\'s rules?', 'Break a rule if keeping it would give an ugly sentence', ['Keep every rule even if the sentence suffers', 'Use a long word when a short one is dull'], 'The rules serve the reader.'],
        ['Who judges the writing?', 'The reader', ['The writer alone', 'The rule book'], 'Clarity is for someone.'],
      ], 'wr-orwell'),
    ]),
  ],
};
