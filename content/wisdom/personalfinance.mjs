import { F, S, T, U } from './lib.mjs';

export default {
  id: 'personalfinance',
  title: 'Personal Finance: Budgeting and Halal Earning',
  titleAr: 'المال الشخصي',
  desc: 'Budgeting, saving, honest earning and why riba is avoided, in general terms. No investment advice, and no rulings: ask a qualified scholar.',
  order: 51,
  icon: 'scale',
  track: 'Skills',
  sources: [
    ['pf-emerg', 'Wikipedia: Emergency fund', 'https://en.wikipedia.org/wiki/Emergency_fund'],
    ['pf-money', 'MyMoney.gov: US government financial education', 'https://www.mymoney.gov/'],
    ['pf-riba', 'Wikipedia: Riba', 'https://en.wikipedia.org/wiki/Riba'],
    ['pf-q275', 'Qur\'an 2:275 on quran.com (reference only; no text is reproduced here)', 'https://quran.com/2/275'],
    ['pf-q282', 'Qur\'an 2:282 on quran.com (reference only; no text is reproduced here)', 'https://quran.com/2/282'],
    ['pf-gharar', 'Wikipedia: Gharar', 'https://en.wikipedia.org/wiki/Gharar'],
    ['pf-maysir', 'Wikipedia: Maysir', 'https://en.wikipedia.org/wiki/Maysir'],
    ['pf-ib', 'Wikipedia: Islamic banking and finance', 'https://en.wikipedia.org/wiki/Islamic_banking_and_finance'],
    ['pf-zakat', 'Wikipedia: Zakat', 'https://en.wikipedia.org/wiki/Zakat'],
    ['pf-ponzi', 'Wikipedia: Ponzi scheme', 'https://en.wikipedia.org/wiki/Ponzi_scheme'],
    ['pf-pb', 'Wikipedia: Personal budget', 'https://en.wikipedia.org/wiki/Personal_budget'],
    ['pf-ie', 'Wikipedia: Islamic economics', 'https://en.wikipedia.org/wiki/Islamic_economics'],
  ],
  units: [
    U('Know where the money goes', [
      F('What is the money you receive over a period called?', 'Income', [2, 3, 10], 'pf-pb'),
      F('What is the money you spend called?', 'Expenses', [1, 3, 10], 'pf-pb'),
      F('What is a plan for income and spending over a period called?', 'Budget', [10, 1, 2], 'pf-pb'),
      F('What do you call spending that you cannot live without, such as rent and food?', 'Needs', [5, 10, 1], 'pf-pb'),
      F('What do you call spending on things that are pleasant but that you could live without?', 'Wants', [4, 10, 1], 'pf-pb'),
      T('What is left?', [
        'Income is 2,000. Needs cost 1,100 and wants cost 500.',
      ], [
        ['How much is left for saving or giving?', '400', ['900', '500'], '1,100 plus 500 is 1,600, and 2,000 minus 1,600 is 400.'],
      ], 'pf-pb'),
      T('The 50/30/20 split', [
        'One rule of thumb gives half of income to needs, 30 percent to wants and 20 percent to savings.',
      ], [
        ['Income is 3,000. How much would go to savings?', '600', ['900', '1,500'], 'Ten percent of 3,000 is 300, so 20 percent is 600. The split is only a starting point.'],
      ], 'pf-pb'),
      S('Making a first budget', ['Write down this month\'s income', 'List fixed costs such as rent and bills', 'List variable costs such as food and travel', 'Subtract costs from income', 'Decide what to do with what is left'], 'You cannot plan what you have not measured.', 'pf-pb'),
      T('A budget is a plan, not a punishment', [
        'A budget answers one question in advance: where should my money go? Without one, spending decides for you.',
        'The 50/30/20 split puts half on needs, 30 percent on wants and 20 percent on saving or paying debt. It is a rule of thumb, not a law. If your rent takes more than half, the split changes, and that is fine.',
      ], [
        ['What is the 50/30/20 split?', 'A rule of thumb that you adjust to your life', ['A rule that banks must follow', 'A rule for working out zakat'], 'It is a starting point.'],
        ['What does a budget do?', 'Decides in advance where money should go', ['Raises the income you get each month', 'Records spending after it is finished'], 'Planning beats drifting.'],
      ], 'pf-pb'),
    ]),
    U('Saving a cushion', [
      F('What is money set aside for sudden costs called?', 'Emergency fund', [3, 1, 5], 'pf-emerg'),
      T('How big a cushion?', [
        'Many guides suggest keeping enough for three to six months of needs.',
      ], [
        ['Who might want to be nearer to six months?', 'Someone whose income changes from month to month', ['Someone who has no bills', 'Someone with two steady incomes'], 'The less certain your income is, the longer the cushion may have to last.'],
      ], 'pf-emerg'),
      T('Three months', [
        'Your needs cost 900 a month.',
      ], [
        ['How much is a cushion of three months?', '2,700', ['1,800', '3,600'], '3 times 900 is 2,700. Count only needs, not wants.'],
      ], 'pf-emerg'),
      T('Twice as long', [
        'A cushion of three months is 2,700.',
      ], [
        ['How much is a cushion of six months?', '5,400', ['4,500', '8,100'], 'Six months is twice three months, and 2,700 doubled is 5,400.'],
      ], 'pf-emerg'),
      T('A goal in small steps', [
        'You want to save 1,200 in a year.',
      ], [
        ['How much is that each month?', '100', ['120', '200'], '1,200 divided by 12 is 100. A year\'s goal is easier to keep as a monthly one.'],
      ], 'pf-money'),
      T('Save first, then spend', [
        'Hamid spends all month and saves what is left. Usually nothing is left.',
      ], [
        ['What does "pay yourself first" tell him to do?', 'Set savings aside on the day the income comes', ['Buy what he wants before paying bills', 'Save only in good months'], 'What is set aside first does not get spent by accident.'],
      ], 'pf-pb'),
      S('Building a small cushion', ['Add up one month of essential costs', 'Choose a first target, such as one month', 'Set a fixed amount aside when income arrives', 'Keep it somewhere you can reach but will not spend', 'Raise the target step by step'], 'A small cushion that exists beats a large one that does not.', 'pf-emerg'),
      T('Why a cushion protects you', [
        'Without savings, a broken phone or a medical bill turns into a loan. A loan with a charge on it makes the next month harder.',
        'A cushion changes the choice: you can pay from your own money and refill it over a few months. It is not about being rich. It is about not being forced.',
      ], [
        ['What problem does a cushion prevent?', 'Turning a sudden cost into a loan', ['Having to pay for a cost twice', 'Losing income when prices fall'], 'It buys you time.'],
        ['Is a cushion only for the rich?', 'No, a small one still helps', ['No, but a small one is useless', 'Yes, others should not save'], 'The first month matters most.'],
      ], 'pf-emerg'),
    ]),
    U('Earning with honesty', [
      F('What Arabic word means permitted?', 'halal', [19, 23, 46], 'pf-ib'),
      F('What Arabic word means forbidden?', 'haram', [18, 46, 20], 'pf-ib'),
      F('What Arabic word names excessive uncertainty in a contract?', 'gharar', [21, 22, 23], 'pf-gharar'),
      F('What Arabic word names gambling?', 'maysir', [20, 28, 23], 'pf-maysir'),
      F('What Arabic word names holding back goods that people need, to push the price up?', 'ihtikar', [23, 20, 21], 'pf-ie'),
      F('What Arabic word means cheating or deceit in trade?', 'ghish', [22, 20, 21], 'pf-ie'),
      T('Clear terms protect both sides', [
        'In an honest sale both sides know what is being sold, at what price and when it will be handed over. Hidden faults, unclear delivery or a price that changes later invite dispute.',
        'Scholars discuss gharar in detail and the rules differ by contract. The everyday lesson is simple: say what you are selling, say what you are paying, and put it in writing.',
      ], [
        ['What does an honest sale make clear?', 'What is sold, the price and the delivery', ['The price, but not the faults of the item', 'The item, but not the day of delivery'], 'Clarity prevents disputes.'],
        ['What should you do for detailed rulings?', 'Ask a qualified scholar', ['Follow whatever the seller says', 'Copy what a friend decided'], 'This lesson gives general ideas only.'],
      ], 'pf-gharar'),
      T('Work and wages', [
        'Honest earning means doing the work you agreed to, to the standard you agreed. An employer in turn pays what was agreed and on time.',
        'Islamic ethics also asks us to avoid earning from what is clearly forbidden, such as fraud. Where a job or business has doubtful parts, ask a scholar about your own case.',
      ], [
        ['What is owed in honest employment?', 'The work agreed, and the wage agreed on time', ['The work agreed, but the wage only if asked for', 'The wage agreed, but not the work on slow days'], 'Each side keeps its part.'],
        ['What should you do about a doubtful job?', 'Ask a scholar about your case', ['Do what most of your friends do', 'Decide by how much it pays'], 'General teaching cannot settle individual cases.'],
      ], 'pf-ib'),
    ]),
    U('Riba in general terms', [
      T('What the word means', [
        'The Arabic word riba comes from a root about growing and increasing. The Qur\'an speaks of it in several places and forbids it.',
      ], [
        ['What is the basic meaning of the word?', 'Increase', ['Loan', 'Trade'], 'In fiqh it names certain kinds of increase in loans and exchanges. The details belong to scholars.'],
      ], 'pf-riba'),
      T('Trade is not riba', [
        'Verses 275 to 279 of Surat al-Baqarah speak about riba. The first of them says that trade and riba are not alike.',
      ], [
        ['According to verse 275, what is the ruling on each?', 'Trade is permitted and riba is forbidden', ['Both are permitted', 'Both are forbidden'], 'Profit from an honest sale is allowed. Read the verses with a teacher or a trusted tafsir.'],
      ], 'pf-q275'),
      F('What is the Arabic name for an extra amount that must be paid on a loan because of time?', 'Riba', [29, 20, 21], 'pf-riba'),
      F('What is a loan called when only the same amount is paid back, with no extra?', 'Qard hasan', [28, 46, 20], 'pf-ib'),
      T('A charge on a loan', [
        'An ordinary bank loan of 1,000 adds 10 percent after one year. This is only arithmetic, so that you can recognise such a charge.',
      ], [
        ['How much extra is due after one year?', '100', ['10', '110'], 'Ten percent of 1,000 is 100. An extra that is due on a loan because of time is what the riba lessons are about.'],
      ], 'pf-riba'),
      T('When the charge grows', [
        'A loan of 1,000 adds 10 percent each year. The second year\'s charge is worked out on the new, larger amount.',
      ], [
        ['How much is owed after two years with no payments?', '1,210', ['1,200', '1,100'], 'After one year it is 1,100. Ten percent of 1,100 is 110, which makes 1,210.'],
      ], 'pf-riba'),
      S('How a charge grows on a debt', ['You borrow 1,000', 'After one year 10 percent is added, making 1,100', 'The next year\'s 10 percent is charged on 1,100, not 1,000', 'After two years you owe 1,210'], 'Compounding means the charge itself earns a charge.', 'pf-riba'),
      T('Why the numbers matter', [
        'A charge that grows on itself can turn a small loan into a heavy weight. The arithmetic shows how a debt can keep growing while the borrower is still paying.',
        'Muslims avoid riba first because the Qur\'an forbids it. The arithmetic shows one harm it can do. It is not the whole reason. Which products count as riba in detail is a question for a qualified scholar. This lesson explains ideas and does not give rulings.',
      ], [
        ['What does compounding mean?', 'The charge itself is charged on later', ['The charge stays the same every year', 'The charge goes down as time passes'], 'A debt can grow while it is being paid.'],
        ['Who decides in a doubtful case?', 'A qualified scholar', ['This app', 'A salesperson'], 'Fiqh questions need a scholar.'],
      ], 'pf-riba'),
      T('Alternatives in general terms', [
        'Islamic finance describes contracts built on trade and sharing rather than on a charge for time: murabaha (a sale with a stated profit), ijara (a lease), musharaka and mudaraba (partnerships in which profit is shared).',
        'Scholars discuss how each is applied. A product with an Islamic name still deserves a close look, and your own scholar can advise you.',
      ], [
        ['What is murabaha, in general terms?', 'A sale with a disclosed profit', ['A loan with a fixed interest rate', 'A gift with a promise to repay'], 'The cost and profit are stated.'],
        ['Does an Islamic name settle the matter?', 'No, look at the contract too', ['Yes, the name is enough by itself', 'No, such contracts are never valid'], 'Names are not guarantees.'],
      ], 'pf-ib'),
    ]),
    U('Debt, contracts and scams', [
      T('Write it down', [
        'The longest verse in the Qur\'an, 2:282, is about debts. It tells believers to write down a debt that is due at a set time, and to have witnesses.',
      ], [
        ['What does writing it down protect?', 'Both people, since memory can fail', ['Only the lender', 'Only the borrower'], 'A clear record prevents quarrels between people who trust each other.'],
      ], 'pf-q282'),
      T('You cannot pay on time', [
        'Salma borrowed money from a friend. She sees that she will be two weeks late.',
      ], [
        ['What is the honest thing to do?', 'Tell her friend before the date and agree on a new one', ['Wait until her friend asks', 'Borrow more to hide it'], 'Paying a debt is a duty. If you are in difficulty, say so early.'],
      ], 'pf-q282'),
      T('Fifteen percent off', [
        'A bag costs 60. It is sold with 15 percent off.',
      ], [
        ['What do you pay?', '51', ['45', '54'], 'Ten percent of 60 is 6 and five percent is 3. Take 9 from 60.'],
      ], 'pf-money'),
      T('Which pack is cheaper?', [
        'Six pens cost 4.50. A single pen costs 0.90.',
      ], [
        ['How much does each pen cost in the pack?', '0.75', ['0.65', '0.90'], '4.50 divided by 6 is 0.75, so the pack is cheaper, if you need six pens.'],
      ], 'pf-money'),
      T('Markup', [
        'A seller buys a scarf for 80 and sells it for 100.',
      ], [
        ['How big is the markup, as a share of what it cost?', '25 percent', ['20 percent', '80 percent'], 'The markup is 20, and 20 out of 80 is a quarter. Twenty percent would be its share of the selling price.'],
      ], 'pf-money'),
      T('Paid from whose money?', [
        'A man promises 20 percent profit every month. The first people are paid on time. The money comes from the people who join later, and nothing is sold or made.',
      ], [
        ['What is this called?', 'A Ponzi scheme', ['A partnership', 'A savings goal'], 'It must fall apart when too few new people join. A high profit with no risk is a warning sign.'],
      ], 'pf-ponzi'),
      S('Before you borrow', ['Ask if you really need it', 'Work out the full amount you must repay', 'Check it fits in the budget each month', 'Write down the terms and the dates', 'Ask someone you trust to read it'], 'The last step catches what you have missed.', 'pf-q282'),
      T('Signs of a scam', [
        'Promises of guaranteed high returns, pressure to decide today and secrecy about how the money works are three common signs. A real business can explain where its income comes from.',
        'A Ponzi scheme pays old members out of new members\' money and fails when new members stop coming. If you cannot explain where the profit comes from, do not hand over money.',
      ], [
        ['Which is a warning sign?', 'Guaranteed high returns with pressure to act now', ['A written contract that you may take home to read', 'A seller who says that you could lose money'], 'Safe businesses can explain themselves.'],
        ['Why does a Ponzi scheme fail?', 'New money stops arriving', ['The profits are too large', 'The people are honest'], 'Payments come from other members, not from earnings.'],
      ], 'pf-ponzi'),
    ]),
    U('Giving and planning', [
      T('The usual rate', [
        'The usual rate of zakat on money that has been held for a lunar year, above the minimum amount, is one fortieth.',
      ], [
        ['What is one fortieth as a percentage?', '2.5 percent', ['4 percent', '40 percent'], '100 divided by 40 is 2.5. Crops and animals have other rates.'],
      ], 'pf-zakat'),
      F('What is the Arabic name for the lunar year that wealth must be held?', 'hawl', [45, 46, 18], 'pf-zakat'),
      F('What is the minimum amount of wealth below which zakat is not due called?', 'Nisab', [44, 46, 20], 'pf-zakat'),
      F('What name is given to voluntary giving?', 'Sadaqah', [45, 44, 29], 'pf-zakat'),
      T('One part in forty', [
        'One way to find 2.5 percent is to divide by 40.',
      ], [
        ['What is 2.5 percent of 4,000?', '100', ['160', '1,000'], '4,000 divided by 40 is 100. This is arithmetic only. A scholar can tell you what counts in your case.'],
      ], 'pf-zakat'),
      T('Your own case', [
        'Yusuf has savings, a debt and some gold. He wonders how much zakat he owes.',
      ], [
        ['Who should he ask?', 'A qualified scholar, with all the details', ['This app', 'A friend who guesses'], 'Debts, gold and savings are treated in different ways, and schools differ.'],
      ], 'pf-zakat'),
      T('A budget line for giving', [
        'Planning for zakat and sadaqah is easier when it is a line in the budget, set aside as income arrives. It then does not feel like a surprise.',
        'Giving is between you and Allah. Nuqta does not track, rank or show your giving to anyone. For what counts as zakatable wealth and the nisab for your case, ask a qualified scholar.',
      ], [
        ['Why plan giving in advance?', 'It does not become a surprise', ['It lowers your income', 'It is required by law'], 'A planned line is easier to keep.'],
        ['Is giving shown or ranked in Nuqta?', 'No, it is private', ['Yes, to friends', 'Yes, on a board'], 'Acts of worship are not ranked.'],
      ], 'pf-zakat'),
      T('Putting the plan together', [
        'A simple plan for a month: pay needs, set aside giving, set aside savings, keep a little for wants. Look back at the end of the month and adjust.',
        'Nothing here is investment advice. If you are thinking about investing, speak with a qualified adviser and, for halal questions, a qualified scholar.',
      ], [
        ['What should you do at the end of the month?', 'Look back and adjust', ['Forget the plan', 'Double your spending'], 'A plan improves by review.'],
        ['What does this lesson not give?', 'Investment advice or rulings', ['Worked examples with numbers', 'The meaning of Arabic terms'], 'It teaches ideas only.'],
      ], 'pf-pb'),
    ]),
  ],
};
