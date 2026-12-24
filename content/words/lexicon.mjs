// The course words. One line is one card:   selector | plain meaning | note (optional)
//
// A selector picks words by the grammar the Quranic Arabic Corpus gives them, never by spelling:
//   n LEMMA NUM          noun or adjective. NUM: s one, d two, p more than one, m one and marked masculine,
//                        f one and marked feminine
//   v LEMMA TENSE WHO    verb. TENSE: perf, impf, impv. WHO: person, gender and number, as 3MS. Add "pass" for the passive.
//   t LEMMA              word of time or place (behaves as a noun, used like "before", "with")
//   p LEMMA TAGS         particle, limited to the Corpus tags given (so "in: if" and "in: not" are two cards)
//   w LEMMA TAGS         pointing or joining pronoun ("this", "who")
//   r WHO HEAD           pronoun. HEAD: free, or l / bi for the pronoun after "li" / "bi"
//   c LEMMA:TAG+LEMMA:TAG   two words written as one
// Lemmas are written as the Corpus writes them, in Buckwalter letters, so no Arabic is typed here. The Arabic shown
// in the app is cut from the Tanzil text by build.mjs. Several lemmas may be given with commas when the Corpus
// spells one word two ways. Meanings are Nuqta's own plain wording, checked in check.mjs.
export const parts = [
  'The frame of every sentence',
  'Allah and His message',
  'Belief and speech',
  'Creation and what comes after',
  'Living by it',
];

export const sets = [
  ['In, on and from', 'Ten small words that hold almost every sentence together.', `
p min P | from; of
p fiY P | in
p EalaY\` P | on; over; upon
p <ilaY\` P | to; towards
p Ean P | about; away from
t maE | with; together with
t Eind | near; in the presence of
t bayon | between
p Hat~aY\` P,INC | until
c min:P+maA:REL | from what; of what`],
  ['Not, never and only', 'Words that say no, and words that make an exception.', `
p laA NEG | no; not
p maA NEG | not (denying what comes after) | The same letters can also mean "what". That is a separate card.
p lam NEG | did not | It stands before a verb of the present and turns it into "did not".
p lan NEG | will never; will not
v l~ayosa perf 3MS | he is not; it is not
p <il~aA RES,EXP | except; but
c <in~:ACC+maA:PREV | only; it is only that
p bal RET | no, rather
n gayor s | other than; without
t duwn | besides; instead of`],
  ['If, when and indeed', 'Short words that look alike and mean different things.', `
p <in~ ACC | indeed; truly
p >an~ ACC | that (it is so)
p >an SUB | that; to (do something)
p <in COND | if
p law COND | if (it had been so)
p <i*aA T | when; whenever
p <i* T | when (in the past)
p lam~aA T | when; once
p laEal~ ACC | so that perhaps; hopefully
p qad CERT | certainly; already`],
  ['Who, which and how', 'Words that point back to someone, or ask a question.', `
w {l~a*iY REL MP | those who
w {l~a*iY REL MS | the one who; which
w {l~a*iY REL FS | the one who; which (feminine)
w man REL,COND | who; whoever
w maA REL,COND | what; that which
n kul~ s | every; all
p hal INTG | is...? do...? (opens a question)
p kayof INTG | how? in what way?
p >aw CONJ | or
p vum~ CONJ | then; after that`],
  ['He, they, you and we', 'The people a sentence is about, and the ones it is for.', `
r 3MS free | he; it
r 3MP free | they
r 3FS free | she; it (feminine)
r 2MP free | you (all)
r 1P free | we
r 3MP l | for them; to them
r 2MP l | for you (all); to you (all)
r 3MS l | for him; to him
r 1P l | for us; to us
r 3MS bi | with it; in it; in him`],
  ['This, that and but', 'Words that point, choose, forbid and turn a sentence round.', `
w ha\`*aA DEM MS | this
w ha\`*aA DEM FS | this (feminine)
w ha\`*aA DEM P | these
w *a\`lik DEM MS | that | With "ka" (like) in front it means "in this way, so".
w *a\`lik DEM FS | that (feminine) | It also points to groups of things, where English says "these" or "those".
w >uwla\`^}ik DEM P | those
p la\`kin~,la\`kin ACC,AMD | but; however | Shown with "wa" (and) in front, as it nearly always comes.
p laA PRO | do not! (telling someone not to)
p >am CONJ | or? (between two choices)
n >ay~uhaA - | O you! (calling to someone)`],

  ['Allah and His beautiful descriptions', 'The name of Allah, and the descriptions you meet most.', `
n {ll~ah - | Allah
n rab~ s | Lord; Sustainer | In surah 12 it is also said of a human master.
n <ila\`h s | a god; one who is worshipped
n r~aHoma\`n s | the Most Merciful
n r~aHiym s | the Ever-Merciful | Once, in 9:128, it describes the Prophet ﷺ as merciful to the believers.
n Ealiym s | the All-Knowing | Of a person it means very learned, as in 12:55.
n Hakiym s | the All-Wise; wise | It also describes the Qur'an, as in 36:2.
n Eaziyz s | the Almighty; mighty | It is also a title of a minister in Egypt in surah 12.
n gafuwr s | the Ever-Forgiving
n qadiyr s | the All-Powerful`],
  ['Hearing, seeing, protecting', 'More descriptions. Many are used of Allah, and some of people too.', `
n samiyE s | the All-Hearing | Of a person it means one who hears, as in 76:2.
n baSiyr s | the All-Seeing | Of a person it means one who sees, as in 13:16.
n xabiyr s | the All-Aware
n $ahiyd s | a witness
n waliY~ s | a protector; a close ally
n wakiyl s | one trusted with every affair
n naSiyr s | a helper
n EaZiym s | great; tremendous
n *uw m | possessor of; one who has | It always leans on the next word, as in "possessor of bounty".
n kariym s | noble; generous`],
  ['The Book and its signs', 'Scripture, its verses, and how it was sent down.', `
n kita\`b s | a book; the Book
n quro\'aAn - | the Qur\'an; a recitation
n \'aAyap s | a sign; a verse
n \'aAyap p | signs; verses
v >anzala perf 3MS | he sent down
v >anzala perf 1P | We sent down
v >anzala perf 3MS pass | it was sent down
n bay~inap p | clear proofs; clear (signs)
n *ikor s | a reminder; remembrance; mention
n m~ubiyn s | clear; making clear`],
  ['Messengers and their message', 'Those who were sent, and what they came with.', `
n rasuwl s | a messenger
n rasuwl p | messengers
n n~abiY~ s | a prophet
v >arosala perf 1P | We sent
n na*iyr m | a warner
v jaA^\'a perf 3MS | he came; it came | Followed by "bi" (with) it means he brought.
v jaA^\'a perf 3FS | she came; it came (feminine)
v >ataY impf 3MS | he comes; it comes | Followed by "bi" (with) it means he brings.
v >awoHaY\`^ perf 1P | We revealed; We inspired
n Haq~ s | truth; what is right`],
  ['Names you will meet', 'Prophets, peace be upon them, and others named in the Qur\'an.', `
n muwsaY\` s | Musa (Moses)
n <iboraAhiym s | Ibrahim (Abraham)
n nuwH s | Nuh (Noah)
n yuwsuf s | Yusuf (Joseph)
n luwT - | Lut (Lot)
n EiysaY - | Isa (Jesus)
n A^dam s | Adam
n maroyam s | Maryam (Mary)
n firoEawon s | Pharaoh
n <isoraA}iyl - | Israel (the name of Yaqub)`],
  ['Guidance and the path', 'Finding the way, and losing it.', `
n hudFY s | guidance
v hadaY impf 3MS | he guides
v hadaY perf 3MS | he guided
n sabiyl s | a way; a road
n Sira\`T s | the path (as in "the straight path")
n m~usotaqiym s | straight; upright
v Dal~a perf 3MS | he went astray
v >aDal~a impf 3MS | he leaves astray; he leads astray
n Dala\`l s | error; being astray
n diyn s | religion; judgement (as in "the Day of Judgement")`],

  ['Believing', 'Faith, and being mindful of Allah.', `
v \'aAmana perf 3MP | they believed
v \'aAmana impf 3MP | they believe
v \'aAmana perf 3MS | he believed
n SaAdiq p | those who tell the truth
n mu&omin p | believers
n <iyma\`n s | faith; belief
v {t~aqaY\` impv 2MP | be mindful (of Allah)! guard yourselves!
v {t~aqaY\` impf 2MP | you (all) are mindful (of Allah)
n mut~aqiyn p | those who are mindful of Allah
n musolim p | those who submit to Allah; Muslims`],
  ['Turning away', 'Disbelief, denial and wrongdoing.', `
v kafara perf 3MP | they disbelieved
v kafara impf 3MP | they disbelieve
n ka\`firuwn,kaAfir p | disbelievers
n kufor s | disbelief
v ka*~aba perf 3MP | they denied; they called it a lie
n mu$orik p | those who worship others beside Allah
n muna\`fiquwn p | hypocrites
n ZaAlim p | wrongdoers
v Zalama perf 3MP | they did wrong
n mujorim p | those who are guilty; criminals`],
  ['Saying', 'The many ways the Qur\'an says "said".', `
v qaAla perf 3MS | he said
v qaAla perf 3MP | they said
v qaAla perf 3FS | she said
v qaAla perf 1P | We said
v qaAla perf 3MS pass | it was said
v qaAla impf 3MS | he says
v qaAla impf 3MP | they say
v qaAla impv 2MS | say!
n qawol s | speech; what is said
n kalimap s | a word`],
  ['Being and making', 'Was, will be, and made.', `
v kaAna perf 3MS | he was; it was | Of Allah it means He is, and always was.
v kaAna perf 3MP | they were
v kaAna perf 2MP | you (all) were
v kaAna perf 1P | we were
v kaAna perf 3FS | she was; it was (feminine)
v kaAna perf 2MS | you were (one person)
v kaAna impf 3MS | he is; it will be
v kaAna impf 3FS | she is; it will be (feminine)
v jaEala perf 3MS | he made; he placed
v jaEala perf 1P | We made; We placed`],
  ['Doing', 'Deeds, good and bad.', `
v Eamila perf 3MP | they did (deeds)
v Eamila impf 2MP | you (all) do
v Eamila impf 3MP | they do
n Eamal s | a deed; work
n Eamal p | deeds; works
n S~a\`liHa\`t p | righteous deeds
n Sa\`liH s | righteous; good
n muHosin p | those who do good
n suw^\' s | evil; harm
n say~i_#aAt p | bad deeds`],
  ['Knowing and thinking', 'Knowledge, reason and taking heed.', `
n Eilom s | knowledge
v Ealima impf 3MS | he knows
v Ealima impf 3MP | they know
v Ealima impf 2MP | you (all) know
v Ealima impv 2MP | know! (all of you)
n >aEolam s | knowing best; most knowing
v Eaqalu impf 2MP | you (all) use reason
v Eaqalu impf 3MP | they use reason
v ta*ak~ara impf 2MP | you (all) take heed; you remember
v *akara impv 2MP | remember! (all of you)`],

  ['Heaven and earth', 'The sky above, the ground below, and water between.', `
n >aroD - | the earth; land
n samaA^\' s | the sky; heaven
n samaA^\' p | the heavens
n $amos s | the sun
n qamar s | the moon
n maA^\' s | water
n nahar p | rivers
n baHor s | the sea
n jabal p | mountains
n nuwr s | light`],
  ['Day and night', 'Words that place a thing in time.', `
t yawom s | a day; the Day
t yawom p | days
t yawoma}i* | on that day
n layol s | night
n nahaAr s | daytime
t qabol | before
t baEod | after
n >ajal s | a set term; an appointed time
t Hiyn | a time; when
t >abadFA | for ever; ever`],
  ['Creating, life and death', 'Where we come from and where we go.', `
v xalaqa perf 3MS | he created
v xalaqa perf 1P | We created
n xaloq s | creation
n Hayaw\`p s | life
n mawot s | death
v >aHoyaA impf 3MS | he gives life
n nafos s | a soul; a self
n nafos p | selves; souls
n <insa\`n s | the human being
n rizoq s | provision; what we are given to live on`],
  ['The Last Day', 'The Hour, the Rising and the two homes.', `
n d~unoyaA s | this world; nearer
n A^xir f | the Hereafter; last (feminine) | On its own, with the article, it is the next life.
n qiya\`map s | the Rising; the Resurrection
n saAEap s | the Hour; an hour
n jan~ap s | Paradise; a garden
n jan~ap p | gardens
n naAr s | the Fire; fire
n jahan~am - | Jahannam (Hell)
n xa\`lid p | staying there for ever
n gayob s | the unseen`],
  ['Reward and punishment', 'What each soul finds in the end.', `
n Ea*aAb s | punishment
n >aliym s | painful
n $adiyd s | severe; strong
n >ajor s | a reward; wages
n jazaA^\' s | repayment; recompense
n HisaAb s | a reckoning; an account
n Ea\`qibap s | the final outcome
n wayol s | woe
n xa\`siriyn p | losers; those who lose all
n maSiyr - | the place of return; destination`],
  ['People and nations', 'Who the Qur\'an speaks to and about.', `
n n~aAs p | people; mankind | Dictionaries differ on its root. Some place it under the root of "insan".
n qawom s | a people
n >ahol s | the people of; family
n >aSoHa\`b p | companions; the people of
n bunaY~,{bon p | sons; children
n >um~ap s | a community
n Ea\`lamiyn p | the worlds; all that Allah created
n nisaA^\' p | women
n malak p | angels
n $ayoTa\`n s | Satan; a devil`],

  ['Home and family', 'Parents, children, houses and what we own.', `
n >abN s | a father
n A^baA\' p | fathers; forefathers
n >ax s | a brother
n walad s | a child; offspring
n zawoj p | spouses; pairs; kinds
n bayot s | a house
n bayot p | houses
n daAr s | a home; an abode
n qaroyap s | a town
n maAl p | wealth; possessions`],
  ['Heart, eyes and hands', 'The inner and outer person, and what the eyes see.', `
n qalob p | hearts
n Sador p | chests; breasts (where hearts are)
n wajoh s | a face
n wajoh p | faces
n Eayon p | eyes; springs
n baSar p | eyesight; eyes
n yad p | hands | "Between the hands" of someone means in front of them.
v ra\'aA impf 2MS | you see (one person)
v ra\'aA impf 3MP | they see
v n~aZara impv 2MS | look! (one person)`],
  ['Worship', 'Prayer, praise and calling on Allah.', `
n Salaw\`p s | the prayer (salah)
n zakaw\`p s | zakah; purity
n Eabod p | servants; slaves
v Eabada impv 2MP | worship! (all of you)
v Eabada impf 2MP | you (all) worship
n suboHa\`n s | glory be to; far above any fault
n Hamod s | praise
n masojid s | a mosque; a place of prostration
v daEaA impf 2MP | you (all) call upon
v daEaA impf 3MP | they call upon; they invite`],
  ['Mercy and giving', 'Kindness, favour and forgiveness.', `
n raHomap s | mercy
n faDol s | bounty; grace
n niEomap s | a blessing; a gift
n m~agofirap s | forgiveness
v gafara impf 3MS | he forgives
v A^taY perf 1P | We gave
v A^taY perf 3MS | he gave | Shown with "kum" (you all) joined: "he gave you".
v A^taY perf 3MP pass | they were given
v >aHobabo impf 3MS | he loves
n sala\`m s | peace`],
  ['Will and command', 'What Allah wills, decrees and promises.', `
v $aA^\'a impf 3MS | he wills
v $aA^\'a perf 3MS | he willed
v >araAda impf 3MS | he wants; he intends
n >amor s | a matter; a command
n <i*on s | by the permission of | It always comes with "bi" (by) joined to it.
n waEod s | a promise
n mulok s | kingship; dominion
n suloTa\`n s | authority; clear proof
n Hukom s | judgement; wisdom
v {t~axa*a perf 3MP | they took (for themselves)`],
  ['More, less and like', 'Quantity, degree and comparison.', `
n kaviyr s | much; many
n qaliyl s | little; few
n >akovar s | most; more
n $aYo\' s | a thing; anything
n baEoD s | some; part of
n jamiyE s | all together
n >aHad s | one; anyone
n mivol s | like; similar to
n maval s | an example; a parable
n xayor s | good; better`],
];

// Running words that fit a card's grammar but not its meaning, found by reading every occurrence whose published English
// did not match. They are left out of the card, its count and its coverage. Key: card id. Value: reason, then addresses.
export const outside = {
  'p-iin-cond': ['here "in" is the light form of "inna" (indeed), or means "not", so it is not "if"', '2:198:21 3:164:19 6:156:10 7:102:6 10:29:6 12:3:11 12:91:7 17:73:1 17:76:1 17:108:4 25:42:1 26:97:2 26:113:1 26:186:6 28:10:6 30:49:1 36:32:1 37:56:3 37:167:1 39:56:11 62:2:15'],
  'p-iidhaa-t': ['here it announces something sudden ("and there it was!"), not "when"', '9:58:14 16:4:5 16:54:6 21:12:4 21:18:7 21:97:4 23:64:6 23:77:9 24:48:8 26:32:3 26:33:3 26:45:4 27:45:10 28:18:6 30:20:8 30:33:14 30:48:26 36:37:7 36:51:4 36:53:6 36:77:8 36:80:8 37:19:5 39:45:16 39:68:19 41:34:10 43:47:4 43:50:5 43:57:6'],
  'p-lam2aa-t': ['"not yet" in 3:142, and an exception in 36:32', '3:142:6 36:32:3'],
  'p-iil2aa-resexp': ['this is "in" and "la" written as one: "if not"', '9:39:1 9:40:1 11:47:13 12:33:9'],
  'p-aan-sub': ['joined to "ka" it means "as if"', '4:73:7 7:92:4 10:12:16 10:24:35 10:45:3 11:68:1 11:95:1 31:7:7 45:8:9'],
  't-duwn': ['here it means "short of, before"', '32:21:5 52:47:5'],
  'v-haamana-perf-3ms': ['here it means "he made them safe"', '106:4:5'],
  'n-kaafiruwn-p': ['here it means farmers, who cover the seed', '57:20:17'],
  'n-aum2at-s': ['a length of time in 11:8 and 12:45, a way of life in 43:22 and 43:23, a leader in 16:120', '11:8:6 12:45:7 16:120:4 43:22:7 43:23:17'],
  'n-jamiye-s': ['here it is a noun, "a body of people"', '26:56:2 54:44:4'],
  'n-aahhad-s': ['part of the number eleven', '12:4:8'],
  'n-ss2aalihhaat-p': ['here it means righteous women', '4:34:15'],
};

// Examples chosen by hand where the shortest ayah would show a rarer shade of the word.
export const examples = {
  'n-all2ah': '1:1:2 112:1:3',
  'n-rab2-s': '1:2:3 114:1:3',
  'n-wajoh-s': '10:105:3 30:43:2',
  'v-daeaa-impf-3mp': '32:16:5 28:41:3',
  'n-hhukom-s': '6:62:9 26:83:4',
  'n-dhikor-s': '81:27:4 21:10:6',
};
