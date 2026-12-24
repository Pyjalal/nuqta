import { F, S, T, U } from './lib.mjs';

export default {
  id: 'numbers',
  title: 'Numbers: Hindu-Arabic Numerals and Mental Arithmetic',
  titleAr: 'الأعداد',
  desc: 'Where our digits and zero came from, how place value works, and a set of mental methods you can check as you go.',
  order: 47,
  icon: 'beads',
  track: 'Skills',
  sources: [
    ['nu-arab', 'MacTutor: Arabic numerals', 'https://mathshistory.st-andrews.ac.uk/HistTopics/Arabic_numerals/'],
    ['nu-khw', 'MacTutor: Al-Khwarizmi', 'https://mathshistory.st-andrews.ac.uk/Biographies/Al-Khwarizmi/'],
    ['nu-uq', 'MacTutor: Al-Uqlidisi', 'https://mathshistory.st-andrews.ac.uk/Biographies/Al-Uqlidisi/'],
    ['nu-kashi', 'MacTutor: Al-Kashi', 'https://mathshistory.st-andrews.ac.uk/Biographies/Al-Kashi/'],
    ['nu-zero', 'MacTutor: A history of Zero', 'https://mathshistory.st-andrews.ac.uk/HistTopics/Zero/'],
    ['nu-bakh', 'Wikipedia: Bakhshali manuscript', 'https://en.wikipedia.org/wiki/Bakhshali_manuscript'],
    ['nu-digits', 'Wikipedia: Arabic numerals', 'https://en.wikipedia.org/wiki/Arabic_numerals'],
    ['nu-nines', 'Wikipedia: Casting out nines', 'https://en.wikipedia.org/wiki/Casting_out_nines'],
    ['nu-abjad', 'Wikipedia: Abjad numerals', 'https://en.wikipedia.org/wiki/Abjad_numerals'],
    ['nu-samaw', 'Muslim Heritage: Decimal Arithmetic', 'https://muslimheritage.com/decimal-arithmetic/'],
  ],
  units: [
    U('Where our digits come from', [
      T('Ten signs and a place', [
        'The system we use has ten signs, and the place of each sign tells its size. Al-Khwarizmi called it Indian reckoning.',
      ], [
        ['What does that name tell you about where he had learned of it?', 'From India', ['From Greece', 'From Rome'], 'Arabic writers said openly that the method came from India.'],
      ], 'nu-arab'),
      F('Which scholar wrote a book on Indian calculation around 825 that survives in Latin?', 'al-Khwarizmi', [36, 37, 38], 'nu-khw'),
      F('Which Indian mathematician set out rules for zero in 628?', 'Brahmagupta', [2, 4, 37], 'nu-zero'),
      F('Which Italian mathematician taught the digits to European merchants in the Liber Abaci?', 'Fibonacci', [3, 2, 38], 'nu-arab'),
      T('Empty', [
        'The Arabic word sifr means empty. Through Latin it gave English both "zero" and "cipher".',
      ], [
        ['Why was "empty" a good name for this sign?', 'It marks a place where there is nothing', ['It is the last digit to be written', 'It has no straight lines'], 'In 305 the tens place is empty, and the sign says so.'],
      ], 'nu-digits'),
      T('Letters as numbers', [
        'Before digits were common, writers used the Arabic letters as numbers: alif is 1, ba is 2, ya is 10, kaf is 20.',
      ], [
        ['In this system, how would you write 21?', 'kaf and alif', ['ba and alif', 'ya and alif'], 'Kaf is 20 and alif is 1. It is called abjad numeration. The values are added, so no zero is needed.'],
      ], 'nu-abjad'),
      T('A long road to Europe', [
        'Al-Khwarizmi explained Indian reckoning in about 825. Fibonacci\'s Liber Abaci appeared in 1202.',
      ], [
        ['About how much time lies between the two books?', 'Nearly 400 years', ['Nearly 200 years', 'Nearly 600 years'], '1202 minus 825 is 377. The digits did not reach everyone at once.'],
      ], 'nu-arab'),
      S('How the digits travelled', ['Indian mathematicians develop a ten-digit place-value system with a symbol for zero', 'Arabic writers such as al-Khwarizmi explain it in Baghdad', 'Merchants and scholars carry it west through Spain and North Africa', 'Fibonacci teaches it in Pisa in 1202'], 'The route is clear, though the details of dates and people are debated.', 'nu-arab'),
      T('A name that points the wrong way', [
        'We call our digits Arabic numerals, and mathematicians call them Hindu-Arabic. The system began in India. Arabic writers adopted it, explained it and sent it on to Europe.',
        'The double name keeps both facts. Credit is shared across many hands, and no single person invented it.',
      ], [
        ['Why is the name Hindu-Arabic?', 'It began in India and spread through Arabic writing', ['It was invented in one day', 'Arabic scholars invented the zero alone'], 'The name records the route.'],
        ['What does the double name keep?', 'Credit to both the origin and the transmission', ['Credit to the two scholars who invented them', 'A difference between two sets of digits'], 'No one person invented it.'],
      ], 'nu-digits'),
    ]),
    U('Place value and zero', [
      T('Why ten?', [
        'Our digits run from 0 to 9. After 9 we start again and move one place to the left.',
      ], [
        ['What does the "1" in 10 stand for?', 'One group of ten', ['One unit', 'Ten groups of one hundred'], 'Each place is worth ten times the place to its right.'],
      ], 'nu-digits'),
      T('The same digit, different worth', [
        'Look at the two 7s in 7,070.',
      ], [
        ['How many times bigger is the first 7 than the second?', '100 times', ['10 times', 'They are equal'], 'The first stands for 7,000 and the second for 70.'],
      ], 'nu-digits'),
      T('A sign that does nothing, on purpose', [
        'Write three hundred and five without a zero, and you get 35.',
      ], [
        ['What does the zero do in 305?', 'It holds the tens place open', ['It adds zero hundreds', 'It makes the 5 larger'], 'It keeps the 3 in the hundreds place.'],
      ], 'nu-zero'),
      T('How old is a dot?', [
        'The Bakhshali manuscript uses a dot for zero. Radiocarbon dates given in 2017 ran from the 3rd to the 10th century. In 2024 the same university revised them to 799-1102.',
      ], [
        ['What does this teach about dates?', 'A scientific date can be corrected by better tests', ['The first test on a manuscript is always right', 'Old manuscripts cannot be dated at all'], 'A good claim gives its evidence and its date, so that it can be updated.'],
      ], 'nu-bakh'),
      T('Read the place', [
        'The number is 3,450.',
      ], [
        ['What is the value of the digit 4?', '400', ['40', '4,000'], 'The 4 is in the hundreds place.'],
      ], 'nu-digits'),
      T('Read the place again', [
        'The number is 3,450.',
      ], [
        ['What is the value of the digit 3?', '3,000', ['300', '30,000'], 'The 3 is in the thousands place.'],
      ], 'nu-digits'),
      T('Tens of tens', [
        'Ten ones make ten. Ten tens make a hundred.',
      ], [
        ['What is 10 times 10 times 10?', '1,000', ['100', '30'], 'Each time you multiply by ten, the digits move one place to the left.'],
      ], 'nu-digits'),
      T('How many hundreds?', [
        'You have 4,500 coins and put them in bags of one hundred.',
      ], [
        ['How many bags do you fill?', '45', ['450', '5'], '4,500 divided by 100 is 45. It is not only the digit in the hundreds place.'],
      ], 'nu-digits'),
      T('Why zero is a number and a placeholder', [
        'In 305, zero says there are no tens. Without it, 35 and 305 would look alike. This is the placeholder use.',
        'Brahmagupta treated zero as a number, with rules for adding and subtracting it. Both uses together made written arithmetic quick enough for traders and clerks.',
      ], [
        ['What does zero do in 305?', 'Marks that there are no tens', ['Adds three', 'Means nothing at all'], 'The empty place must be shown.'],
        ['What did Brahmagupta add?', 'Rules for using zero as a number', ['A new shape for writing zero', 'A proof that zero is not a number'], 'He treated zero as something to calculate with.'],
      ], 'nu-zero'),
    ]),
    U('Mental methods for sums and products', [
      T('Go past, then come back', [
        'To add 98, add 100 and take away 2.',
      ], [
        ['What is 98 + 67?', '165', ['167', '169'], '67 + 100 = 167, and 167 minus 2 is 165.'],
      ], 'nu-digits'),
      T('No borrowing', [
        'To subtract from 1,000, take each digit from 9, and the last one from 10.',
      ], [
        ['What is 1,000 minus 387?', '613', ['623', '713'], '9 - 3 = 6, 9 - 8 = 1, 10 - 7 = 3.'],
      ], 'nu-digits'),
      T('Half of ten', [
        'To multiply by 5, multiply by 10 and halve.',
      ], [
        ['What is 48 times 5?', '240', ['480', '250'], '48 times 10 is 480, and half of that is 240.'],
      ], 'nu-digits'),
      T('Eleven is ten and one', [
        '47 times 11 is 47 tens and 47 more.',
      ], [
        ['What is 47 times 11?', '517', ['4,117', '507'], '470 + 47 = 517. The quick rule gives 4, 11, 7, and then you carry the 1.'],
      ], 'nu-digits'),
      T('Squares that end in 25', [
        'To square a number ending in 5, take the tens digit, multiply it by the next number, and write 25 after it.',
      ], [
        ['What is 35 squared?', '1,225', ['925', '1,525'], '3 times 4 is 12, then 25. It works because 30 times 40 plus 25 is 35 times 35.'],
      ], 'nu-digits'),
      T('A quarter of a hundred', [
        '25 is 100 divided by 4.',
      ], [
        ['What is 24 times 25?', '600', ['480', '2,400'], '24 divided by 4 is 6, and 6 times 100 is 600.'],
      ], 'nu-digits'),
      T('Ten and half of ten', [
        '15 is 10 plus half of 10.',
      ], [
        ['What is 18 times 15?', '270', ['180', '285'], '180 plus half of 180, which is 90, gives 270.'],
      ], 'nu-digits'),
      S('Multiplying by 11', ['Write the two digits of the number with a space between them', 'Add the two digits', 'Write the sum in the space', 'If the sum is ten or more, carry the tens digit to the left'], 'For 47 times 11: 4, then 4 + 7 = 11, then 7. Carry the 1 to give 517.', 'nu-digits'),
      T('Why the tricks work', [
        'Multiplying by 5 is the same as multiplying by 10 and halving. Multiplying by 25 is the same as multiplying by 100 and dividing by 4. In each trick, you swap a hard step for an easy one that gives the same answer.',
        'Learn the reason, not just the recipe. A recipe fails when the numbers change. A reason adapts.',
      ], [
        ['Why does halving and adding a zero work for times 5?', 'Because 5 is 10 divided by 2', ['Because 5 is even', 'Because 5 has one digit'], 'Times 10, then halve.'],
        ['Why learn the reason?', 'It adapts when the numbers change', ['It makes the trick quicker to do', 'It removes the need to check'], 'A recipe works only for the cases it was made for.'],
      ], 'nu-digits'),
    ]),
    U('Checking your answer', [
      T('Down to one digit', [
        'Add the digits of a number. If the sum has two digits, add again.',
      ], [
        ['What does 4,729 become?', '4', ['22', '5'], '4 + 7 + 2 + 9 = 22, and 2 + 2 = 4. It is also the remainder when 4,729 is divided by 9.'],
      ], 'nu-nines'),
      T('Testing for 3', [
        'A number can be divided by 3 when the sum of its digits can.',
      ], [
        ['Can 4,728 be divided by 3?', 'Yes, the digit sum is 21', ['No, the digit sum is 21', 'No, it ends in 8'], '21 divided by 3 is 7. And 4,728 divided by 3 is 1,576.'],
      ], 'nu-nines'),
      T('Testing for 9', [
        'A number can be divided by 9 when the sum of its digits can.',
      ], [
        ['Can 4,728 be divided by 9?', 'No, 21 is not a multiple of 9', ['Yes, 21 is a multiple of 3', 'Yes, it is an even number'], '9 times 2 is 18 and 9 times 3 is 27, so 21 misses.'],
      ], 'nu-nines'),
      T('What the check can do', [
        'Casting out nines replaces each number with its digit sum and repeats the calculation on small numbers.',
      ], [
        ['The two sides match. What do you know?', 'The answer may be right', ['The answer is certainly right', 'The answer is certainly wrong'], 'A match supports the answer. A mismatch proves an error.'],
      ], 'nu-nines'),
      T('Is it about right?', [
        'You work out 49 times 21 on paper and get 10,290.',
      ], [
        ['What does a quick estimate tell you?', 'It should be near 1,000, so there is a zero too many', ['It should be near 10,000, so it looks right', 'It should be near 100, so it is far too big'], '50 times 20 is 1,000. The exact answer is 1,029.'],
      ], 'nu-digits'),
      T('Checking a product', [
        'You work out 23 times 17 and get 391. The digit sums are 5 for 23, and 8 for 17.',
      ], [
        ['5 times 8 is 40. What should the digit sum of the answer be?', '4', ['13', '5'], '40 gives 4. And 391 gives 13, then 4. They match.'],
      ], 'nu-nines'),
      S('Casting out nines on a product', ['Reduce each factor to a single digit by adding its digits', 'Multiply the two single digits and reduce again', 'Reduce the answer you got to a single digit', 'If the two results differ, there is an error'], 'A match does not prove it is right, but a mismatch proves a mistake.', 'nu-nines'),
      T('A check that catches slips', [
        'Casting out nines uses the fact that a number and its digit sum leave the same remainder when divided by 9. For 23 times 17 = 391: 23 reduces to 5, 17 reduces to 8, and 5 times 8 = 40 reduces to 4. And 391 gives 3 + 9 + 1 = 13, which reduces to 4. The match supports the answer.',
        'Matching does not prove the answer. Two slips could cancel out, or digits could be swapped. A mismatch, however, always means an error.',
      ], [
        ['What does a mismatch tell you?', 'There is a mistake', ['The answer is right', 'The method is wrong'], 'Mismatch is conclusive, a match only supports.'],
        ['What kind of slip could the check miss?', 'Two digits swapped in the answer', ['One digit that is too large by one', 'One digit left out of the answer'], 'Swapping digits leaves the digit sum unchanged.'],
      ], 'nu-nines'),
    ]),
    U('Fractions and decimals', [
      F('Which mathematician wrote on Indian arithmetic in Damascus in 952 and used decimal fractions?', 'al-Uqlidisi', [37, 2, 3], 'nu-uq'),
      F('Which mathematician of Baghdad wrote on decimal fractions around 1172?', 'al-Samaw\'al', [38, 36, 2], 'nu-samaw'),
      F('Which mathematician of Samarkand gave a full account of decimal fractions in 1427?', 'al-Kashi', [36, 37, 4], 'nu-kashi'),
      T('A quarter first', [
        'To find three quarters, find one quarter and take three of them.',
      ], [
        ['What is three quarters of 48?', '36', ['12', '32'], 'A quarter of 48 is 12, and three of those make 36.'],
      ], 'nu-digits'),
      T('Build it from ten percent', [
        'Ten percent is one tenth. Five percent is half of that.',
      ], [
        ['What is 15 percent of 80?', '12', ['8', '15'], '8 plus 4 is 12.'],
      ], 'nu-digits'),
      T('Halve it three times', [
        'One half is 0.5 and one quarter is 0.25.',
      ], [
        ['What is one eighth as a decimal?', '0.125', ['0.18', '0.8'], 'Half of 0.25 is 0.125.'],
      ], 'nu-digits'),
      T('The rule of three', [
        'Three loaves cost 12 coins. Every loaf costs the same.',
      ], [
        ['What do five loaves cost?', '20 coins', ['14 coins', '60 coins'], 'One loaf costs 4 coins, so five cost 20. Merchants learned this rule from arithmetic books.'],
      ], 'nu-digits'),
      T('Fractions that fit the digits', [
        'Writing fractions with the same ten-place system means tenths, hundredths and thousandths follow the same pattern as units, tens and hundreds. Al-Uqlidisi used decimal fractions in the 10th century and al-Kashi explained them fully in the 15th.',
        'Decimals make adding and comparing fractions as simple as adding whole numbers, provided you line up the point.',
      ], [
        ['What does decimal notation share with whole numbers?', 'The same place-value pattern', ['The same number of digits', 'The same largest digit place'], 'The pattern continues to the right of the point.'],
        ['What must you do when adding decimals?', 'Line up the decimal point', ['Ignore the point', 'Add only the last digit'], 'The same places must be added together.'],
      ], 'nu-kashi'),
    ]),
    U('Number sense', [
      T('Ten doublings', [
        'Start at 1 and double ten times.',
      ], [
        ['Where do you end?', '1,024', ['20', '512'], '512 is what you have after nine doublings. One more gives 1,024.'],
      ], 'nu-digits'),
      T('Nine is ten less one', [
        'To multiply by 9, multiply by 10 and take one lot away.',
      ], [
        ['What is 9 times 16?', '144', ['154', '146'], '160 minus 16 is 144.'],
      ], 'nu-digits'),
      T('A board covered in dust', [
        'Early users of the digits wrote on a board covered with fine dust. They could rub out and move figures as they worked. In the west the digits were called ghubar, dust.',
      ], [
        ['Why did al-Uqlidisi want pen and paper methods instead?', 'The steps stay on the page and can be checked', ['Dust was more expensive than paper', 'Paper let him use Roman numerals'], 'He changed the methods so that nothing had to be rubbed out.'],
      ], 'nu-arab'),
      T('Pairs that match', [
        'Add 1 to 10. Pair the ends: 1 + 10, 2 + 9, 3 + 8 and so on.',
      ], [
        ['What is the total?', '55', ['50', '110'], 'There are five pairs of 11.'],
      ], 'nu-digits'),
      T('The rule again', [
        'Use the rule for squares of numbers that end in 5.',
      ], [
        ['What is 85 squared?', '7,225', ['6,425', '8,125'], '8 times 9 is 72, then write 25.'],
      ], 'nu-digits'),
      T('What is left?', [
        'A book has 240 pages. You have read a quarter of it.',
      ], [
        ['How many pages are left?', '180', ['60', '160'], 'A quarter is 60, which is what you have read. 240 minus 60 is 180.'],
      ], 'nu-digits'),
      T('Doubling grows faster than it seems', [
        'Start with one and double it ten times: 2, 4, 8, 16, 32, 64, 128, 256, 512, 1,024. Ten doublings take one to more than a thousand.',
        'The same pattern explains why a short list of repeated steps can make a huge number. It is a reason to check large estimates before trusting them.',
      ], [
        ['How many doublings take 1 past 1,000?', 'Ten', ['Five', 'Twenty'], 'Two to the tenth power is 1,024.'],
        ['What does the pattern warn about?', 'Repeated doubling grows very fast', ['Repeated doubling slows down in the end', 'Repeated doubling adds the same amount'], 'Exponential growth surprises.'],
      ], 'nu-digits'),
    ]),
  ],
};
