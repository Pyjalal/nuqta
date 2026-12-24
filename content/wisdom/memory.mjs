import { F, S, T, U } from './lib.mjs';

export default {
  id: 'memory',
  title: 'Memory: Retrieval, Spacing and Mixing',
  titleAr: 'الذاكرة',
  desc: 'What experiments show about how to remember: test yourself, space your practice, mix topics, and distrust the feeling of familiarity.',
  order: 49,
  icon: 'spark',
  track: 'Skills',
  sources: [
    ['me-ebb', 'Wikipedia: Hermann Ebbinghaus', 'https://en.wikipedia.org/wiki/Hermann_Ebbinghaus'],
    ['me-murre', 'J. M. J. Murre and J. Dros, Replication and Analysis of Ebbinghaus\' Forgetting Curve, PLoS ONE 10(7) (2015)', 'https://doi.org/10.1371/journal.pone.0120644'],
    ['me-rk', 'H. L. Roediger and J. D. Karpicke, Test-Enhanced Learning, Psychological Science 17 (2006)', 'https://doi.org/10.1111/j.1467-9280.2006.01693.x'],
    ['me-k08', 'J. D. Karpicke and H. L. Roediger, The Critical Importance of Retrieval for Learning, Science 319 (2008)', 'https://doi.org/10.1126/science.1152408'],
    ['me-kb', 'J. D. Karpicke and J. R. Blunt, Retrieval Practice Produces More Learning than Elaborative Studying with Concept Mapping, Science 331 (2011)', 'https://doi.org/10.1126/science.1199327'],
    ['me-cep06', 'N. J. Cepeda et al., Distributed practice in verbal recall tasks: A review and quantitative synthesis, Psychological Bulletin 132 (2006)', 'https://doi.org/10.1037/0033-2909.132.3.354'],
    ['me-cep08', 'N. J. Cepeda et al., Spacing Effects in Learning: A Temporal Ridgeline of Optimal Retention, Psychological Science 19 (2008)', 'https://doi.org/10.1111/j.1467-9280.2008.02209.x'],
    ['me-rt', 'D. Rohrer and K. Taylor, The shuffling of mathematics problems improves learning, Instructional Science 35 (2007)', 'https://doi.org/10.1007/s11251-007-9015-8'],
    ['me-kbj', 'N. Kornell and R. A. Bjork, Learning Concepts and Categories: Is Spacing the Enemy of Induction?, Psychological Science 19 (2008)', 'https://doi.org/10.1111/j.1467-9280.2008.02127.x'],
    ['me-dun', 'J. Dunlosky et al., Improving Students\' Learning With Effective Learning Techniques, Psychological Science in the Public Interest 14 (2013)', 'https://doi.org/10.1177/1529100612453266'],
    ['me-spaced', 'Wikipedia: Spaced repetition', 'https://en.wikipedia.org/wiki/Spaced_repetition'],
    ['me-leit', 'Wikipedia: Leitner system', 'https://en.wikipedia.org/wiki/Leitner_system'],
  ],
  units: [
    U('Forgetting is normal', [
      F('Who published pioneering studies of memory in 1885, using himself as the subject?', 'Hermann Ebbinghaus', [44, 4, 36], 'me-ebb'),
      T('Syllables with no meaning', [
        'Ebbinghaus learned lists of made-up syllables such as DAX and BUP instead of poems or facts.',
      ], [
        ['Why use material with no meaning?', 'So that old knowledge could not help', ['So that the lists would be easy', 'So that other people could read them'], 'He wanted to measure memory by itself. Meaning would make some lists easier than others.'],
      ], 'me-ebb'),
      T('A line that falls and flattens', [
        'Draw how much you still remember against the time since you learned it. The line falls steeply and then levels out.',
      ], [
        ['What does the levelling out tell you?', 'What survives the first days fades slowly', ['Everything is forgotten in the end', 'Nothing is lost after the first hour'], 'This is called the forgetting curve.'],
      ], 'me-ebb'),
      F('Who replicated the forgetting curve in a 2015 paper in PLoS ONE?', 'Murre and Dros', [18, 36, 1], 'me-murre'),
      T('The first day matters most', [
        'You learn 20 new words tonight and do nothing more.',
      ], [
        ['On the forgetting curve, when do you lose the most?', 'In the first day', ['In the second week', 'After a month'], 'Loss is fastest soon after learning, so an early review saves the most.'],
      ], 'me-murre'),
      T('Learning it again is cheaper', [
        'Ebbinghaus took a certain time to learn a list. A month later he could not recite it, but he learned it again in less time.',
      ], [
        ['What does the time saved show?', 'Something was still stored, though he could not recall it', ['Nothing had been kept', 'The list had become shorter'], 'He called this measure savings.'],
      ], 'me-ebb'),
      S('How the forgetting curve is measured', ['Learn a list to a set standard', 'Wait a chosen time', 'Relearn the list and record the effort needed', 'Compare with the first effort to find the savings'], 'The less effort relearning needs, the more was retained.', 'me-ebb'),
      T('Why forgetting is not failure', [
        'Ebbinghaus found that most of what he learned faded quickly and then more slowly. The same shape appeared when Murre and Dros repeated the study with one participant in 2015.',
        'This means forgetting is the default. A plan for learning must include a plan for returning to what you learned.',
      ], [
        ['What does the curve say about forgetting?', 'It is steepest at first and then slows', ['It is slow at first and then speeds up', 'It goes on at the same speed'], 'Most loss comes soon after learning.'],
        ['What should a study plan include?', 'Planned returns to earlier material', ['A new topic in every session', 'One long session per topic'], 'Return is the answer to forgetting.'],
      ], 'me-murre'),
    ]),
    U('Retrieval practice', [
      F('What is the name for pulling an answer out of memory without looking?', 'Retrieval practice', [23, 27, 28], 'me-k08'),
      F('Who wrote "Test-Enhanced Learning", published in 2006?', 'Roediger and Karpicke', [13, 20, 4], 'me-rk'),
      T('One week later', [
        'In 2006 students either reread a passage or took recall tests on it. A week later everyone was tested.',
      ], [
        ['Who remembered more after a week?', 'The students who had taken tests', ['The students who had reread', 'Both groups equally'], 'Recalling the passage made it last, even without feedback.'],
      ], 'me-rk'),
      T('Five minutes later', [
        'In the same study, some students took the final test after only five minutes.',
      ], [
        ['Who did better after five minutes?', 'The students who had reread', ['The students who had taken tests', 'Both groups equally'], 'Rereading wins for a few minutes. That is why it can fool you into choosing it.'],
      ], 'me-rk'),
      F('Who compared retrieval practice with concept mapping in a 2011 paper in Science?', 'Karpicke and Blunt', [10, 36, 18], 'me-kb'),
      T('Recall or draw a map?', [
        'In 2011 students studied science texts. Some drew concept maps with the text open. Others put the text away and recalled it.',
      ], [
        ['Which group learned more, on a test a week later?', 'The group that recalled', ['The group that drew maps', 'Both groups equally'], 'Recall won even on questions that needed understanding, not only facts.'],
      ], 'me-kb'),
      T('Keep testing what you know', [
        'In a 2008 study, students learned foreign words. Once they got a word right, some kept studying it and some kept being tested on it.',
      ], [
        ['What helped a week later?', 'Being tested on it again', ['Studying it again', 'Neither made a difference'], 'Extra study after a correct answer had no effect. Extra testing had a large one.'],
      ], 'me-k08'),
      S('A retrieval practice session', ['Close the book or hide the notes', 'Write down or say everything you remember', 'Open the notes and check what was missed', 'Mark the gaps and try them again later'], 'The effort of recalling is the part that strengthens memory.', 'me-k08'),
      T('A test is also a way of learning', [
        'In the 2006 experiments students read short passages. One group reread them several times. Another read them once and took recall tests. Five minutes later the rereaders did better. A week later the tested group remembered more.',
        'Rereading feels smooth and builds confidence. Retrieval feels harder and works better for later use.',
      ], [
        ['Why did rereaders feel confident?', 'The text looked familiar', ['They remembered more', 'They were tested'], 'Familiarity is not the same as recall.'],
        ['What did the delay in testing reveal?', 'Retrieval gives longer-lasting memory', ['Rereading gives longer-lasting memory', 'The two methods end up equal'], 'The advantage showed at a week, not at five minutes.'],
      ], 'me-rk'),
    ]),
    U('Spacing', [
      F('Whose 2006 review analysed 317 experiments on spreading practice out?', 'Cepeda and colleagues (2006)', [36, 10, 4], 'me-cep06'),
      T('Same time, different days', [
        'Two students each practise for one hour. One does it all on Sunday. The other does 20 minutes on three days.',
      ], [
        ['Who will probably remember more a month later?', 'The one who spread it out', ['The one who did it all on Sunday', 'Both the same'], 'This is the spacing effect. It has been found in hundreds of experiments.'],
      ], 'me-cep06'),
      F('Who tested review gaps against test delays in more than 1,350 people, in a 2008 paper?', 'Cepeda and colleagues (2008)', [13, 4, 10], 'me-cep08'),
      T('How long should the gap be?', [
        'A 2008 study found that the best gap depends on when you need the knowledge. For a test one week away it was about 20 to 40 percent of that time. For a test a year away it was about 5 to 10 percent.',
      ], [
        ['Your test is in one week. Which gap between two sessions fits this result?', 'About two days', ['About ten minutes', 'About six days'], 'Twenty to 40 percent of seven days is roughly one and a half to three days.'],
      ], 'me-cep08'),
      T('Further away, wider apart', [
        'You want to remember something for a year, not for a week.',
      ], [
        ['What should happen to the gap between reviews?', 'It should get longer', ['It should get shorter', 'It should stay the same'], 'The best gap grows with the time until you need it, though it grows more slowly than that time does.'],
      ], 'me-cep08'),
      F('What is it called when you put all the practice of one thing into one sitting, with no gaps?', 'Massed practice', [27, 9, 28], 'me-cep06'),
      T('Many small results together', [
        'The 2006 review put together 317 experiments on spacing.',
      ], [
        ['Why trust a review of many experiments more than one experiment?', 'A lucky result in one study counts for less', ['Reviews never make mistakes', 'Every experiment in it gave the same number'], 'A pattern that holds across many studies is less likely to be chance.'],
      ], 'me-cep06'),
      S('A simple spaced schedule', ['Learn the material today', 'Review after a day', 'Review after about a week', 'Review after about a month'], 'Each review comes when memory has faded a little, which is what makes it useful.', 'me-spaced'),
      T('Cramming works and then it goes', [
        'Massed practice can get you through tomorrow\'s test, but the memory fades quickly. Spaced practice feels less productive in the moment because more has been forgotten between sessions.',
        'That small amount of forgetting is the point: recalling something at the edge of forgetting strengthens it more than recalling something you have just seen.',
      ], [
        ['Why does spacing feel harder?', 'More has faded between sessions', ['More material is added each time', 'Each session is longer'], 'The difficulty is useful.'],
        ['What is cramming good for?', 'A short-term test', ['Lasting memory', 'Teaching others'], 'It does little for retention weeks later.'],
      ], 'me-cep06'),
    ]),
    U('Interleaving', [
      F('What name is given to mixing different kinds of problems in one session?', 'Interleaving', [28, 23, 9], 'me-rt'),
      F('What is it called when you do all problems of one kind before starting the next kind?', 'Blocking', [27, 9, 23], 'me-rt'),
      T('A test with odd shapes', [
        'In 2007 Rohrer and Taylor taught students to find the volumes of four unusual solids.',
      ], [
        ['Why choose shapes the students had never met?', 'So that earlier practice could not explain the results', ['So that everyone would fail', 'So that no formulas were needed'], 'When the material is new to everyone, a difference points to the way they practised.'],
      ], 'me-rt'),
      T('A surprise a week later', [
        'One group solved the volume problems in blocks. The other solved them in mixed order. The mixed group made more mistakes during practice.',
      ], [
        ['What happened on the test one week later?', 'The mixed group did far better', ['The block group did far better', 'There was no difference'], 'The study was small, but later work with school pupils points the same way.'],
      ], 'me-rt'),
      T('Which formula?', [
        'In mixed practice, each new problem could be any kind.',
      ], [
        ['What must you do that block practice never asks?', 'Decide which method the problem needs', ['Do the arithmetic', 'Write down the answer'], 'In a real test nobody tells you which chapter a problem comes from.'],
      ], 'me-rt'),
      T('Learning a painter\'s style', [
        'In 2008 Kornell and Bjork showed people paintings by several artists. Some saw one artist at a time. Others saw the artists mixed.',
      ], [
        ['Who was better at naming the artist of a new painting?', 'Those who saw the artists mixed', ['Those who saw one artist at a time', 'Both the same'], 'Most people still believed that one at a time had worked better. The feeling was wrong.'],
      ], 'me-kbj'),
      T('Why wait before testing?', [
        'In the 2007 study the test came a week after practice, not the same day.',
      ], [
        ['What would a same-day test have hidden?', 'That the block group\'s lead does not last', ['That the mixed group\'s lead does not last', 'That both groups had learned nothing'], 'Scores during practice show how you perform now. A later test shows what you learned.'],
      ], 'me-rt'),
      S('Making a mixed practice set', ['Pick three kinds of problem you have learned', 'Write several of each', 'Shuffle the problems into one list', 'Before each, decide which kind it is'], 'The first decision, naming the kind, is part of the practice.', 'me-rt'),
      T('Why blocked practice feels better', [
        'When all problems on a page use the same method, you know which method to use. You only carry out the steps. On a test, you must choose the method first, which blocked practice never trained.',
        'In the 2007 study, mixed practice gave lower scores during practice, and far better scores a week later.',
      ], [
        ['What does blocked practice leave untrained?', 'Choosing which method to use', ['Carrying out the steps in order', 'Remembering the formula for a page'], 'Choosing is a separate skill.'],
        ['How did the mixed group score during practice?', 'Lower', ['Higher', 'The same'], 'The extra difficulty pays off later.'],
      ], 'me-rt'),
    ]),
    U('Feeling and knowing', [
      F('Whose 2013 review rated ten study techniques for how useful they are?', 'Dunlosky and colleagues', [18, 13, 10], 'me-dun'),
      T('Two techniques for almost everyone', [
        'The 2013 review asked which techniques help different ages, subjects and kinds of test. Two were rated highest.',
      ], [
        ['Which two?', 'Practice testing and spreading practice out', ['Rereading and highlighting', 'Summaries and mental pictures'], 'They worked in the widest range of settings.'],
      ], 'me-dun'),
      T('Popular is not the same as useful', [
        'Many students say they mostly reread and highlight. The 2013 review rated both as low utility.',
      ], [
        ['What does "low utility" mean here?', 'They give little for the time they take', ['They make you forget', 'They work better than testing'], 'They are easy to do, but better choices exist for the same hour.'],
      ], 'me-dun'),
      T('It looks familiar', [
        'You read a page twice. Each line looks familiar, so you feel ready. Then a friend asks you a question and you cannot answer.',
      ], [
        ['What went wrong?', 'You took recognising the page for knowing it', ['You read it too slowly', 'Your friend asked about another page'], 'Seeing something again feels like knowing it. Only recall shows that you can produce it.'],
      ], 'me-rk'),
      T('A fair check', [
        'You have finished a chapter on the water cycle.',
      ], [
        ['Which check tells you most about what you know?', 'Close the book and explain the cycle aloud', ['Look at the diagram again', 'Count the pages you have read'], 'If you can produce it without the page, you know it. The gaps show you what to study next.'],
      ], 'me-k08'),
      T('Not all or nothing', [
        'The 2013 review gave its ten techniques ratings of high, moderate or low. Mixing topics was rated moderate.',
      ], [
        ['Why might a good technique be rated only moderate?', 'It had been tested in fewer settings so far', ['It had been shown to do harm', 'It costs too much money'], 'The rating shows how strong and how wide the evidence was in 2013.'],
      ], 'me-dun'),
      T('Fluency is not learning', [
        'When something is easy to read, we judge that we have learned it. The experiments say we judge poorly: the same ease of reading can come from a text we saw a minute ago and do not know.',
        'A better judge is a quick attempt to recall. If you cannot produce it, you have not learned it yet, however familiar it looks.',
      ], [
        ['Why is fluency a poor judge of learning?', 'It can come from seeing something recently', ['It shows only what you will never forget', 'It appears only after a long break'], 'Familiarity does not equal recall.'],
        ['What is a better test?', 'Trying to recall without the page', ['Reading it once more', 'Asking a friend if it looks right'], 'Production is the real check.'],
      ], 'me-dun'),
      T('What the 2013 review did and did not say', [
        'The authors examined ten techniques across many studies and rated them by how well they work in many settings. They do not say a low-rated technique is useless, only that others deliver more for the time spent.',
        'A good plan is to replace rereading by retrieval and spreading out sessions, not to throw away every other method.',
      ], [
        ['What do the ratings mean?', 'Some methods give more for the time spent', ['Low-rated methods are useless', 'All methods are equal'], 'The ratings compare utility.'],
      ], 'me-dun'),
    ]),
    U('A plan you can keep', [
      F('Who proposed the flashcard box system in 1972?', 'Sebastian Leitner', [1, 36, 4], 'me-leit'),
      T('A wrong answer', [
        'In a box system, a card moves up one box each time you get it right. You have a card in box 4 and get it wrong.',
      ], [
        ['Where does it go?', 'Back to box 1', ['Up to box 5', 'Out of the box for good'], 'Box 1 is reviewed most often, so the card you forgot comes back soon.'],
      ], 'me-leit'),
      T('Hard cards first', [
        'You have ten minutes. Some cards you missed yesterday, and some you have known for weeks.',
      ], [
        ['Which should you do first?', 'The ones you missed', ['The ones you know well', 'Whichever is on top'], 'Time spent on a card you know well adds little. A missed card is about to be lost.'],
      ], 'me-leit'),
      T('Cards that sort themselves', [
        'You keep flashcards in five boxes. Box 1 is reviewed daily and box 5 about once a month.',
      ], [
        ['What does this system do for you?', 'It gives more time to the cards you find hard', ['It gives every card the same time', 'It hides the cards you missed'], 'This is the Leitner system. The boxes make the schedule for you.'],
      ], 'me-leit'),
      T('Moving up', [
        'Each correct answer moves a card to a box that you open less often.',
      ], [
        ['What is this doing to the gaps between reviews?', 'Making them longer', ['Making them shorter', 'Keeping them equal'], 'A memory that survived one gap can usually survive a longer one.'],
      ], 'me-leit'),
      S('A weekly routine', ['Learn a small new part', 'Test yourself without notes', 'Review the missed items the next day', 'Mix older topics into the next session', 'Review again after a week'], 'This combines retrieval, spacing and mixing.', 'me-spaced'),
      T('Small, regular, and honest', [
        'A short daily session that includes recall of older material beats one long weekly session for most learners. Keep a list of what you got wrong and see it again soon.',
        'Be honest about what you do not know. The aim of practice is to find the gaps while there is still time to close them.',
      ], [
        ['Which routine is better for most learners?', 'Short sessions that include older material', ['One long session on the day before the test', 'Short sessions that only cover new topics'], 'Regular return builds lasting memory.'],
        ['What is the aim of practice?', 'To find gaps while there is time to close them', ['To repeat what you can already do well', 'To finish the page as fast as possible'], 'Honest checking is how learning grows.'],
      ], 'me-spaced'),
    ]),
  ],
};
