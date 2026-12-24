import { F, S, T, U } from './lib.mjs';

export default {
  id: 'logic',
  title: 'Logic: Mantiq to Modern Validity',
  titleAr: 'المنطق',
  desc: 'How Arabic logicians carried the syllogism forward, and how to test an argument for validity and spot common fallacies.',
  order: 46,
  icon: 'scale',
  track: 'Skills',
  sources: [
    ['lo-farabi', 'Stanford Encyclopedia of Philosophy: Al-Farabi', 'https://plato.stanford.edu/entries/al-farabi/'],
    ['lo-sina', 'Stanford Encyclopedia of Philosophy: Ibn Sina (Avicenna)', 'https://plato.stanford.edu/entries/ibn-sina/'],
    ['lo-ghazali', 'Stanford Encyclopedia of Philosophy: Al-Ghazali', 'https://plato.stanford.edu/entries/al-ghazali/'],
    ['lo-lang', 'Stanford Encyclopedia of Philosophy: Arabic and Islamic Philosophy of Language and Logic', 'https://plato.stanford.edu/entries/arabic-islamic-language/'],
    ['lo-arist', 'Stanford Encyclopedia of Philosophy: Aristotle\'s Logic', 'https://plato.stanford.edu/entries/aristotle-logic/'],
    ['lo-class', 'Stanford Encyclopedia of Philosophy: Classical Logic', 'https://plato.stanford.edu/entries/logic-classical/'],
    ['lo-fall', 'Wikipedia: List of fallacies', 'https://en.wikipedia.org/wiki/List_of_fallacies'],
    ['lo-syl', 'Wikipedia: Syllogism', 'https://en.wikipedia.org/wiki/Syllogism'],
    ['lo-isl', 'Wikipedia: Logic in Islamic philosophy', 'https://en.wikipedia.org/wiki/Logic_in_Islamic_philosophy'],
    ['lo-hazm', 'Wikipedia: Ibn Hazm', 'https://en.wikipedia.org/wiki/Ibn_Hazm'],
  ],
  units: [
    U('What logic is for', [
      F('What is the Arabic word for logic?', 'mantiq', [15, 41, 42], 'lo-lang'),
      T('Reasons and claims', [
        '"The shop is closed, because it is Friday afternoon and it always shuts then."',
      ], [
        ['Which part is a premise?', 'It always shuts on Friday afternoon', ['The shop is closed today', 'The shop will open tomorrow'], 'A premise is a statement offered as a reason. The claim it supports is the conclusion.'],
      ], 'lo-class'),
      T('Finding the conclusion', [
        '"You should take the early bus. The late one is often full, and your exam starts at nine."',
      ], [
        ['Which sentence is the conclusion?', 'You should take the early bus', ['The late one is often full', 'Your exam starts at nine'], 'The other two are reasons for it. The conclusion does not have to come last.'],
      ], 'lo-class'),
      T('If these were true', [
        'An argument is valid when true premises would force the conclusion to be true. It does not matter yet whether they are true.',
      ], [
        ['All stones are blue. This is a stone. So this is blue. What kind of argument is it?', 'Valid, with a false premise', ['Invalid, because stones are not blue', 'Sound, because the form is good'], 'If both premises were true, the conclusion would have to be true. That is all valid means.'],
      ], 'lo-class'),
      T('One step more than valid', [
        'A sound argument is valid, and all its premises are true.',
      ], [
        ['What do you know about the conclusion of a sound argument?', 'It must be true', ['It is probably true', 'It may still be false'], 'True premises and a valid form leave no room for a false conclusion.'],
      ], 'lo-class'),
      T('One counterexample is enough', [
        'To show that a form is invalid, find one case where the premises are true and the conclusion is false.',
      ], [
        ['"All poets read. Sara reads. So Sara is a poet." What would show that this is invalid?', 'A person called Sara who reads but is not a poet', ['A poet called Sara who reads every day', 'A poet who is not called Sara'], 'The premises can be true while the conclusion is false, so the form fails.'],
      ], 'lo-class'),
      S('Testing an argument', ['Write the premises and the conclusion', 'Ask whether the conclusion follows if the premises are true', 'If it does, the argument is valid', 'Then check whether the premises are actually true', 'If they are, the argument is sound'], 'Validity concerns the form. Soundness adds true premises.', 'lo-class'),
      T('Valid is not the same as true', [
        'Take: all birds can fly; a penguin is a bird; so a penguin can fly. The form is valid: if both premises were true, the conclusion would have to be. But the first premise is false, so the argument is not sound.',
        'Logic checks the link between claims. It cannot tell you whether the claims themselves are true. That needs evidence.',
      ], [
        ['Why is the penguin argument not sound?', 'Its first premise is false', ['Its form is invalid', 'Its conclusion is a question'], 'The form is valid. A false premise makes it unsound.'],
        ['What does logic check?', 'Whether the conclusion follows from the premises', ['Whether each of the premises is true', 'Whether the speaker believes the premises'], 'Truth of premises comes from evidence.'],
      ], 'lo-class'),
    ]),
    U('Mantiq in Arabic', [
      F('Which philosopher (c. 872-950) is known as the Second Teacher, after Aristotle?', 'al-Farabi', [10, 11, 13], 'lo-farabi'),
      F('Which philosopher (c. 980-1037) wrote a large logic in the Kitab al-Shifa?', 'Ibn Sina', [9, 11, 12], 'lo-sina'),
      F('Which scholar (1058-1111) wrote the Criterion of Knowledge on logic?', 'al-Ghazali', [10, 13, 9], 'lo-ghazali'),
      F('Which Andalusian scholar (994-1064) wrote a book on the scope of logic?', 'Ibn Hazm', [11, 9, 10], 'lo-hazm'),
      F('Which scholar (1263-1328) wrote a critique of the logicians?', 'Ibn Taymiyya', [11, 12, 9], 'lo-isl'),
      T('A box of tools', [
        'Aristotle\'s works on terms, statements, syllogisms, proof and fallacies were gathered under one Greek name that means "tool".',
      ], [
        ['What does the name say about logic?', 'It is a tool used in every subject', ['It is a subject only for craftsmen', 'It is the same as physics'], 'The collection is called the Organon. Arabic logicians translated it and wrote on it.'],
      ], 'lo-arist'),
      F('Which Arabic term is used for a syllogism?', 'qiyas', [1, 42, 41], 'lo-lang'),
      T('A tool, not a creed', [
        'Al-Ghazali argued that logic is a neutral tool for sound reasoning and that most of its rules do not touch religious belief. He used its method in his own writing on law and theology.',
        'Others disagreed. Some scholars argued that the vocabulary of Greek logic was unnecessary and that ordinary good sense was enough. The debate shows that mantiq was taken seriously enough to argue about.',
      ], [
        ['How did al-Ghazali treat logic?', 'As a neutral tool for sound reasoning', ['As a set of beliefs about the world', 'As a rival to religious law'], 'He used it in his own method.'],
        ['What does the debate show?', 'Logic was taken seriously and argued over', ['Scholars all agreed that it was harmful', 'Scholars all agreed that it was useful'], 'Disagreement shows importance.'],
      ], 'lo-ghazali'),
      T('What the word qiyas can mean', [
        'In logic, qiyas names the syllogism. In legal theory the same word names reasoning by analogy from a known case to a new one. The two uses are related, but the rules differ.',
        'When you meet an old word, ask which field it is being used in.',
      ], [
        ['What can qiyas mean?', 'A syllogism in logic and analogy in legal theory', ['A premise in logic and a verdict in legal theory', 'A question in logic and an oath in legal theory'], 'The field decides the sense.'],
      ], 'lo-isl'),
    ]),
    U('The syllogism', [
      T('The term that disappears', [
        'All mammals breathe air. All whales are mammals. So all whales breathe air.',
      ], [
        ['Which term is in both premises but not in the conclusion?', 'Mammals', ['Whales', 'Things that breathe air'], 'It is the middle term. It links the other two and then drops out.'],
      ], 'lo-syl'),
      T('Two are needed', [
        'A classic syllogism has two premises. "All squares have four sides" alone does not tell you about the shape on this page.',
      ], [
        ['Which second premise lets you conclude that this shape has four sides?', 'This shape is a square', ['This shape has four corners', 'Some shapes are squares'], 'The second premise puts this shape in the group that the first one is about.'],
      ], 'lo-syl'),
      T('Check both things', [
        'All fish live in water. All salmon are fish. So all salmon live in water.',
      ], [
        ['What is the verdict?', 'Valid and sound', ['Valid but not sound', 'Invalid'], 'The form is valid and both premises are true, so the argument is sound.'],
      ], 'lo-syl'),
      T('Hamza studies', [
        'All doctors study. Hamza studies. So Hamza is a doctor.',
      ], [
        ['What is the verdict?', 'Invalid', ['Valid but not sound', 'Valid and sound'], 'Hamza could be studying something else. The premises could both be true and the conclusion false.'],
      ], 'lo-syl'),
      T('True, but not proved', [
        'Some birds swim. Some swimmers are fast. So some birds are fast. The conclusion happens to be true.',
      ], [
        ['Is the argument valid?', 'No, the swimmers that are fast may not be birds', ['Yes, because the conclusion is true', 'Yes, because both premises are true'], 'A true conclusion does not make an argument valid. The premises must force it.'],
      ], 'lo-syl'),
      T('Are lemons sweet?', [
        'All fruit is sweet. Lemons are fruit. So lemons are sweet.',
      ], [
        ['What is the verdict?', 'Valid but not sound', ['Valid and sound', 'Invalid'], 'The form is good, but the first premise is false.'],
      ], 'lo-syl'),
      S('Reading a syllogism', ['Find the conclusion', 'Name its two terms', 'Find the middle term in the premises', 'Check that the middle term links the other two'], 'Without a linking middle term, the premises do not connect.', 'lo-syl'),
      T('Why the doctor argument fails', [
        'The doctor argument shares only a quality: both doctors and Hamza study. Many people study who are not doctors. The middle term, studying, does not link Hamza to the group of doctors.',
        'A quick test is to replace the terms with something absurd. All cats are animals; Rex is an animal; so Rex is a cat. The form is the same and the conclusion plainly does not follow.',
      ], [
        ['What is wrong with the doctor argument?', 'Sharing a quality does not place one in a group', ['Both of its premises are false statements', 'Its conclusion comes before its premises'], 'The middle term fails to link the terms.'],
        ['What does replacing terms test?', 'Whether the same form can lead from true to false', ['Whether the premises are true in the first place', 'Whether the argument can be made shorter'], 'A form that can fail is not valid.'],
      ], 'lo-syl'),
    ]),
    U('If and then', [
      F('If P then Q. P. So Q. Which rule is this?', 'Modus ponens', [27, 28, 29], 'lo-class'),
      F('If P then Q. Not Q. So not P. Which rule is this?', 'Modus tollens', [29, 26, 28], 'lo-class'),
      F('If P then Q. Q. So P. Which error is this?', 'Affirming the consequent', [26, 29, 27], 'lo-fall'),
      F('If P then Q. Not P. So not Q. Which error is this?', 'Denying the antecedent', [27, 28, 26], 'lo-fall'),
      T('The rule turned round correctly', [
        '"If it is a square, then it has four sides."',
      ], [
        ['Which sentence says exactly the same thing?', 'If it does not have four sides, it is not a square', ['If it has four sides, it is a square', 'If it is not a square, it does not have four sides'], 'This is the contrapositive. It is true whenever the first sentence is true.'],
      ], 'lo-class'),
      T('The rule turned round wrongly', [
        '"If a number ends in 0, it is even." This is true.',
      ], [
        ['Which of these does not follow?', 'If a number is even, it ends in 0', ['If a number is not even, it does not end in 0', 'The number 30 is even'], 'Four is even and does not end in 0. The converse needs its own proof.'],
      ], 'lo-class'),
      T('If it rains, the ground is wet', [
        'From "if it rains, the ground is wet" and "it rains", we may conclude that the ground is wet. From "the ground is dry", we may conclude it did not rain.',
        'We cannot conclude it rained because the ground is wet. A hose, a spilled bucket or morning dew would do the same. This is why "if Q then P" does not follow.',
      ], [
        ['The ground is dry. What follows?', 'It did not rain', ['It rained', 'Nothing at all'], 'This is modus tollens.'],
        ['The ground is wet. What follows?', 'We cannot tell if it rained', ['It rained', 'It did not rain'], 'Other causes can wet the ground.'],
      ], 'lo-class'),
      T('Reading a rule of the library', [
        'A library rule says: if you hold a card, you may borrow. Learners often reverse such a rule and conclude that because someone borrowed, they hold a card. A person may have borrowed on a friend\'s card, or a librarian may have made an exception.',
        'Always read which part of a rule is the condition and which is the result.',
      ], [
        ['What is the lesson?', 'Do not reverse an if-then rule', ['An if-then rule works both ways', 'An if-then rule is never true'], 'The converse is a different claim.'],
      ], 'lo-class'),
    ]),
    U('Common fallacies', [
      F('Attacking the speaker instead of the argument is called what?', 'Ad hominem', [35, 37, 36], 'lo-fall'),
      F('Replacing an opponent\'s position with a weaker version and refuting that is called what?', 'Straw man', [34, 36, 39], 'lo-fall'),
      F('Offering only two choices when more exist is called what?', 'False dilemma', [38, 35, 37], 'lo-fall'),
      F('Assuming in the premises what you want to prove is called what?', 'Circular reasoning', [39, 36, 34], 'lo-fall'),
      F('Drawing a broad claim from a few examples is called what?', 'Hasty generalisation', [40, 36, 39], 'lo-fall'),
      F('Using one word in two senses within an argument is called what?', 'Equivocation', [37, 35, 38], 'lo-fall'),
      F('Concluding that B was caused by A only because B came after A is called what?', 'Post hoc', [38, 37, 36], 'lo-fall'),
      F('What Arabic term is used for circular reasoning in logic and theology?', 'dawr', [42, 15, 1], 'lo-lang'),
      F('What Arabic term is used for an endless chain of reasons?', 'tasalsul', [41, 1, 15], 'lo-lang'),
      T('A fallacy is a pattern, not an insult', [
        'Naming a fallacy is useful when it helps you ask for a better reason. It does not help when it is used to dismiss a person. Many fallacies are hard to spot in your own arguments.',
        'A good habit is to reconstruct the other person\'s argument in its strongest form before replying. This is sometimes called the principle of charity.',
      ], [
        ['What is the purpose of naming a fallacy?', 'To ask for a better reason', ['To win by embarrassing', 'To end the conversation'], 'The aim is clearer thinking.'],
        ['What does charity ask you to do?', 'State the other argument in its strongest form first', ['Accept the other argument without testing it', 'Answer only the weakest part of the argument'], 'It avoids straw men.'],
      ], 'lo-fall'),
    ]),
    U('Using logic well', [
      T('Say what you mean', [
        'Two friends argue about whether a wrap is a sandwich. They agree on every fact about it.',
      ], [
        ['What should they settle first?', 'What each of them means by "sandwich"', ['Who has eaten more of them', 'Which of them is older'], 'Some disputes are only about a word. A definition shows whether anything else is left.'],
      ], 'lo-lang'),
      T('What false premises can do', [
        'All cats can fly. All birds are cats. So all birds can fly. The form is valid, and both premises are false.',
      ], [
        ['What does this argument show about its conclusion?', 'Nothing, since the premises are false', ['It must be false', 'It must be true'], 'Many birds can fly and some cannot. This argument gives no reason either way.'],
      ], 'lo-class'),
      T('Where premises come from', [
        '"All swans are white" seemed safe in Europe, until travellers saw black swans in Australia.',
      ], [
        ['What can test a premise like this?', 'Looking at the world', ['Checking the form of the argument', 'Repeating it more firmly'], 'Logic checks the link. Observation, testimony and earlier proof support the premises.'],
      ], 'lo-class'),
      T('A question for any premise', [
        'A friend says: "Everyone knows that this tea cures colds."',
      ], [
        ['Which reply tests the premise?', 'How do we know this?', ['Who else likes tea?', 'Do you want some tea?'], 'Asking for the source shows whether there is evidence or only repetition.'],
      ], 'lo-class'),
      T('When two good arguments clash', [
        'One argument says a shop is open. Another says it is closed. Each looks sound.',
      ], [
        ['What should you suspect?', 'A term or premise is not the same in both', ['Both conclusions are true together', 'Logic does not apply to shops'], 'Two sound arguments cannot truly contradict each other. Perhaps one means today and the other means Friday.'],
      ], 'lo-class'),
      S('Answering a hard question', ['Define the key terms', 'State the claim in one sentence', 'List the reasons for it', 'Test each reason for truth and for fit', 'State what would change your mind'], 'The last step keeps the inquiry honest.', 'lo-class'),
      T('Reasoning with humility', [
        'Logic gives structure, but it cannot replace knowledge. A person can reason perfectly from a premise that is wrong. Ask what the premises rest on, and say plainly when you do not know.',
        'Admitting a limit is part of reasoning well. It leaves room for correction.',
      ], [
        ['Why must premises be checked?', 'A valid argument can still rest on a falsehood', ['A valid argument always has true premises', 'A valid form makes any premise true'], 'Validity does not guarantee truth.'],
        ['What does humility add to reasoning?', 'Room for correction', ['More confidence', 'Less evidence'], 'It lets you update.'],
      ], 'lo-ghazali'),
    ]),
  ],
};
