import { F, S, T, U } from './lib.mjs';

export default {
  id: 'programming',
  title: 'Programming: Algorithms, Loops and Functions',
  titleAr: 'البرمجة',
  desc: 'From al-Khwarizmi\'s name to the word algorithm, then the three building blocks of every program, in plain pseudocode.',
  order: 48,
  icon: 'hex',
  track: 'Skills',
  sources: [
    ['pr-khw', 'MacTutor: Al-Khwarizmi', 'https://mathshistory.st-andrews.ac.uk/Biographies/Al-Khwarizmi/'],
    ['pr-algo', 'Wikipedia: Algorithm', 'https://en.wikipedia.org/wiki/Algorithm'],
    ['pr-euclid', 'Wikipedia: Euclidean algorithm', 'https://en.wikipedia.org/wiki/Euclidean_algorithm'],
    ['pr-bin', 'Wikipedia: Binary search', 'https://en.wikipedia.org/wiki/Binary_search_algorithm'],
    ['pr-flow', 'Wikipedia: Control flow', 'https://en.wikipedia.org/wiki/Control_flow'],
    ['pr-freq', 'Wikipedia: Frequency analysis', 'https://en.wikipedia.org/wiki/Frequency_analysis'],
    ['pr-loops', 'MDN: Loops and iteration', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Loops_and_iteration'],
    ['pr-fib', 'Wikipedia: Fibonacci', 'https://en.wikipedia.org/wiki/Fibonacci'],
    ['pr-debug', 'Wikipedia: Debugging', 'https://en.wikipedia.org/wiki/Debugging'],
    ['pr-func', 'Wikipedia: Function (computer programming)', 'https://en.wikipedia.org/wiki/Function_(computer_programming)'],
    ['pr-param', 'Wikipedia: Parameter (computer programming)', 'https://en.wikipedia.org/wiki/Parameter_(computer_programming)'],
  ],
  units: [
    U('From a name to a word', [
      F('Which scholar of Baghdad gives his name to the word algorithm?', 'al-Khwarizmi', [6, 5, 7], 'pr-khw'),
      F('Which word in the title of al-Khwarizmi\'s book on solving equations gave us "algebra"?', 'al-jabr', [8, 3, 4], 'pr-khw'),
      F('Which Latin spelling of al-Khwarizmi\'s name turned into "algorithm"?', 'Algoritmi', [2, 4, 8], 'pr-algo'),
      F('Which Latin book carries al-Khwarizmi\'s explanation of Indian numerals?', 'Algoritmi de numero Indorum', [3, 2, 8], 'pr-khw'),
      F('Which Greek author gave an early written algorithm for the greatest common divisor?', 'Euclid', [1, 7, 6], 'pr-euclid'),
      F('Which scholar of Baghdad described frequency analysis for breaking ciphers around 850?', 'al-Kindi', [1, 5, 7], 'pr-freq'),
      F('Which scholar of Pisa taught Hindu-Arabic numerals to European merchants in 1202?', 'Fibonacci', [5, 1, 6], 'pr-fib'),
      F('Which Arabic word completes the title phrase al-jabr wa-l-...?', 'al-muqabala', [2, 3, 4], 'pr-khw'),
      T('When is it an algorithm?', [
        'An algorithm has clear inputs, exact steps, an end and an output. A recipe that says "cook until it feels right" may be a good recipe, but it is not exact.',
      ], [
        ['Which of these is an algorithm?', 'Compare each number with the largest so far, and keep the bigger one', ['Think of a good number and write it down', 'Keep adding 1 for ever'], 'The second is not exact, and the third never ends.'],
      ], 'pr-algo'),
      T('Why a name became a word', [
        'Al-Khwarizmi\'s book explaining Indian arithmetic reached Latin readers in a text that begins "Dixit Algoritmi", which means "Algoritmi said". Readers came to use the name for the step-by-step ways of calculating that the book taught.',
        'Centuries later, the same word came to mean any exact procedure that a person or a machine can follow.',
      ], [
        ['How did al-Khwarizmi\'s name become a word?', 'Latin readers used it for the calculating methods in his book', ['He used it as the title of his own Latin book', 'Euclid used it for the greatest common divisor'], 'The word follows the book.'],
        ['What does "algorithm" mean today?', 'An exact procedure that ends with an answer', ['A kind of equation', 'A kind of computer'], 'A person or a machine can follow it.'],
      ], 'pr-khw'),
    ]),
    U('Steps, choices and repeats', [
      F('Which building block runs steps one after another?', 'Sequence', [12, 13, 28], 'pr-flow'),
      F('Which building block chooses between steps using a test?', 'Selection', [13, 11, 28], 'pr-flow'),
      F('Which building block repeats steps?', 'Iteration', [12, 11, 28], 'pr-flow'),
      T('A fork in the path', [
        'if it is raining: take an umbrella; else: take a hat.',
      ], [
        ['It is not raining. What does the program do?', 'Takes a hat', ['Takes an umbrella', 'Takes both'], 'When the test is false, the "if" part is skipped and the "else" part runs.'],
      ], 'pr-flow'),
      T('A test has two results', [
        'A program checks: x > 5. The value of x is 5.',
      ], [
        ['What is the result of the test?', 'False', ['True', '5'], '5 is not greater than 5. To include 5, write x >= 5.'],
      ], 'pr-flow'),
      T('Repeat while it is true', [
        'You do not know how many guesses a player will need. The program must keep asking while the guess is wrong.',
      ], [
        ['Which loop fits?', 'A while loop', ['A for loop that runs ten times', 'No loop'], 'A while loop runs as long as its test stays true, so the number of turns can vary.'],
      ], 'pr-loops'),
      T('Repeat a known number of times', [
        'You must print a label for each of 30 pupils.',
      ], [
        ['Which loop fits best?', 'A for loop from 1 to 30', ['A while loop with no end', 'An if with 30 parts'], 'When the number of turns is known, a for loop says it clearly in one line.'],
      ], 'pr-loops'),
      S('Going out to catch a bus, as an algorithm', ['Look outside', 'If it is raining, take an umbrella; otherwise leave it', 'Walk to the bus stop', 'While the bus has not come, keep waiting', 'Get on the bus'], 'It contains a sequence, a choice and a repeat.', 'pr-flow'),
      T('Three blocks are enough', [
        'Any program can be built from three ideas: do things in order, choose between things, and repeat things. A recipe is a good example: do the steps, taste and add salt if needed, stir until smooth.',
        'Learning to see these three shapes in a problem is the first skill of programming.',
      ], [
        ['Which block is "stir until smooth"?', 'Iteration', ['Sequence', 'Selection'], 'It repeats while a test stays false.'],
        ['Which block is "add salt if needed"?', 'Selection', ['Iteration', 'Sequence'], 'It chooses based on a test.'],
      ], 'pr-flow'),
    ]),
    U('Variables and tracing', [
      T('A name for a value', [
        'score = 10. Later the program says score = score + 5.',
      ], [
        ['What is score?', 'A variable, a name for a value that can change', ['A function, a block of steps', 'A test, which is true or false'], 'After the second line, the same name holds 15.'],
      ], 'pr-algo'),
      T('Read the right side first', [
        'x = 5; x = x + 2',
      ], [
        ['What is x now?', '7', ['5', '2'], 'The old value 5 is read, 2 is added, and the result is stored in x.'],
      ], 'pr-flow'),
      T('A running total', [
        'total = 0; for each n in 1, 2, 3, 4: total = total + n',
      ], [
        ['What is total at the end?', '10', ['4', '24'], 'The total goes 1, 3, 6, 10.'],
      ], 'pr-flow'),
      T('What is left over', [
        'a mod b is the remainder when a is divided by b.',
      ], [
        ['What is 17 mod 5?', '2', ['3', '12'], '5 goes into 17 three times, which is 15, and 2 is left.'],
      ], 'pr-flow'),
      T('Count the turns', [
        'for i from 0 to 4, with 4 included: print i',
      ], [
        ['How many numbers are printed?', '5', ['4', '3'], 'They are 0, 1, 2, 3 and 4. Counting from 0 makes it easy to be off by one.'],
      ], 'pr-loops'),
      F('What is following a program step by step, writing down each value, called?', 'Tracing', [46, 45, 50], 'pr-debug'),
      S('Tracing a loop', ['Write down every variable and its starting value', 'Run the first pass of the loop in your head', 'Write the new values', 'Repeat until the test fails'], 'A table with one row per pass shows exactly what the program does.', 'pr-debug'),
      T('A table beats a guess', [
        'Take: total = 0; for n from 1 to 4: total = total + n. Trace it: after n=1 total is 1; after n=2, 3; after n=3, 6; after n=4, 10.',
        'Writing each step prevents the common mistake of jumping to the answer. If your table and your expectation disagree, one of them has an error and you can find where.',
      ], [
        ['What is the final value of total?', '10', ['4', '24'], '1 + 2 + 3 + 4 = 10.'],
        ['What does a trace table help you find?', 'The step where your idea and the program differ', ['The step that takes the longest time to run', 'The step that another person wrote'], 'Each row can be checked against your expectation.'],
      ], 'pr-debug'),
    ]),
    U('Functions', [
      F('What is a named block of steps that can be reused called?', 'Function', [29, 30, 31], 'pr-func'),
      F('What is the value passed into a function called?', 'Argument', [31, 30, 28], 'pr-param'),
      F('What is the value a function gives back called?', 'Return value', [29, 28, 31], 'pr-func'),
      F('What is the name in the function definition that receives an argument?', 'Parameter', [29, 28, 30], 'pr-param'),
      T('A function inside a function', [
        'double(x) returns x times 2.',
      ], [
        ['What is double(double(3))?', '12', ['6', '9'], 'The inside runs first: double(3) is 6. Then double(6) is 12.'],
      ], 'pr-func'),
      T('Fix it once', [
        'A program works out tax in five places. The rule changes.',
      ], [
        ['How does a function help?', 'The rule is written once, so you change it once', ['The rule runs once, so the program is shorter', 'The rule is hidden, so it cannot be wrong'], 'Copied code has to be found and changed in every place.'],
      ], 'pr-func'),
      S('Writing a function', ['Choose a name that says what it does', 'List the inputs it needs', 'Write the steps that compute the result', 'Return the result', 'Test it with a few known inputs'], 'A function should do one job and say what it is in its name.', 'pr-func'),
      T('One job, one name', [
        'A function should do one thing well. A function named average that adds a list and divides by its length is easy to test: give it 2, 4, 6 and check you get 4.',
        'Functions that do many things at once are hard to name, hard to test and hard to reuse. If you struggle to name a function, it may be doing too much.',
      ], [
        ['What should average(2, 4, 6) return?', '4', ['6', '12'], '2 + 4 + 6 = 12, divided by 3 gives 4.'],
        ['What does a hard-to-name function suggest?', 'It may be doing too much', ['It may be too short', 'It may have no bugs'], 'A clear name follows a clear job.'],
      ], 'pr-func'),
    ]),
    U('Three famous algorithms', [
      T('One step of Euclid', [
        'Euclid\'s method replaces the pair (a, b) with (b, a mod b), again and again.',
      ], [
        ['What does the pair (48, 18) become after one step?', '(18, 12)', ['(18, 30)', '(30, 18)'], '48 mod 18 is 12, because 2 times 18 is 36 and 12 is left.'],
      ], 'pr-euclid'),
      T('The largest shared divisor', [
        '48 can be divided by 1, 2, 3, 4, 6, 8, 12, 16, 24 and 48. 18 can be divided by 1, 2, 3, 6, 9 and 18.',
      ], [
        ['What is the greatest common divisor?', '6', ['3', '144'], 'It is the largest number in both lists. 144 is the least common multiple.'],
      ], 'pr-euclid'),
      T('Knowing when to stop', [
        'Euclid\'s method gives the pairs (18, 12), (12, 6), (6, 0).',
      ], [
        ['Why does it stop there?', 'The remainder is 0, so 6 divides both numbers', ['The numbers are too small to use', 'It has done three steps'], 'The other number, 6, is the answer.'],
      ], 'pr-euclid'),
      T('Open the book in the middle', [
        'You look for "madrasa" in a paper dictionary. You open it in the middle and see words with "k".',
      ], [
        ['What do you do next?', 'Look only in the half after this page', ['Start again from the first page', 'Look only in the half before this page'], 'M comes after K, so half the book is ruled out with one look.'],
      ], 'pr-bin'),
      T('Halving needs order', [
        'A pack of name cards has been dropped and picked up in any order. You look at the middle card.',
      ], [
        ['Why can you not throw half away?', 'The name may be on either side', ['The middle card is always wrong', 'Cards cannot be counted'], 'Binary search only works when the list is sorted.'],
      ], 'pr-bin'),
      T('How many halvings?', [
        'A sorted list has 1,000 names. Each look rules out half of what is left.',
      ], [
        ['What is the most looks you need?', '10', ['100', '500'], 'Two to the power 10 is 1,024, which is just more than 1,000.'],
      ], 'pr-bin'),
      T('Letters leave a trace', [
        'In a long English text, E is usually the most common letter. In a simple cipher, every letter is swapped for a fixed sign.',
      ], [
        ['One sign appears far more often than the rest. What is a good first guess?', 'It stands for E', ['It stands for Z', 'It is a mistake'], 'Counting signs is called frequency analysis. Al-Kindi described it in the 9th century.'],
      ], 'pr-freq'),
      S('Euclid\'s algorithm on 48 and 18', ['48 mod 18 gives 12, so the pair becomes (18, 12)', '18 mod 12 gives 6, so the pair becomes (12, 6)', '12 mod 6 gives 0, so we stop', 'The answer is the last non-zero value, 6'], 'The remainder shrinks each time, so the process must end.', 'pr-euclid'),
      T('Why halving is powerful', [
        'To find a name in a sorted list of 1,000, start in the middle. If the name comes earlier, throw away the second half. Each look halves what remains: 1,000, 500, 250, 125 and so on down to one in at most ten looks.',
        'Searching one by one could take 1,000 looks. The gap grows as lists grow, so the choice of algorithm matters more than the speed of the machine.',
      ], [
        ['How many looks at most does binary search need for 1,000 items?', '10', ['100', '500'], 'Two to the tenth power is 1,024.'],
        ['Why does the choice of algorithm matter?', 'The gap with slower methods grows with the list', ['A faster computer makes every method equal', 'The gap is largest when the list is very short'], 'Good algorithms scale well.'],
      ], 'pr-bin'),
    ]),
    U('Fixing mistakes', [
      F('What is a fault of any kind in a program called?', 'Bug', [46, 25, 50], 'pr-debug'),
      F('What is the process of finding and fixing bugs called?', 'Debugging', [25, 50, 45], 'pr-debug'),
      T('The code will not start', [
        'A line of code says print("Hello" with no closing bracket. The program stops at once with an error message.',
      ], [
        ['What kind of error is this?', 'A syntax error', ['A logic error', 'An off-by-one error'], 'The grammar of the code is broken, so the program cannot even begin to run it.'],
      ], 'pr-debug'),
      T('It runs, and it is wrong', [
        'average = 2 + 4 + 6 / 3 gives 8, not 4.',
      ], [
        ['What kind of error is this?', 'A logic error', ['A syntax error', 'No error'], 'The grammar is fine. The meaning is wrong, because the division happens before the additions.'],
      ], 'pr-debug'),
      T('One too many', [
        'A list has 5 items, numbered 0 to 4. A loop runs from 0 to 5.',
      ], [
        ['What goes wrong?', 'It asks for item 5, which does not exist', ['It stops before it reaches item 4', 'It prints item 0 two times'], 'This is an off-by-one error. Check the first and last turn of every loop.'],
      ], 'pr-loops'),
      F('What is a small program that checks whether a function gives the expected result called?', 'Test', [45, 46, 25], 'pr-debug'),
      S('Debugging calmly', ['Reproduce the problem every time', 'Find the smallest input that shows it', 'Form a guess about the cause', 'Change one thing and test', 'Keep a test so it cannot come back'], 'Changing many things at once hides the cause.', 'pr-debug'),
      T('A bug is information', [
        'A bug is a gap between what you meant and what you wrote. The computer follows your steps exactly, so the gap is always in the steps.',
        'Treat a bug as a fact to be found, not a failure of the person. Isolate it, explain it and then fix it.',
      ], [
        ['Where is the gap in a bug?', 'Between what you meant and what you wrote', ['Between the screen and the keyboard', 'Between a fast and a slow computer'], 'The machine follows the steps exactly.'],
        ['What is the first step in fixing it?', 'Reproduce it reliably', ['Rewrite everything', 'Ignore it'], 'You can only fix what you can trigger on demand.'],
      ], 'pr-debug'),
    ]),
  ],
};
