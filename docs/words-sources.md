# Words of the Qur'an: sources, licences and method

The screen `#/words`, the pack `quranwords` and the files in `app/public/data/words/` are built by `content/words/build.mjs`.
Every card stays `reviewed:false`. No scholar or Arabic teacher has checked this course yet.

## What we use, and on what terms

| Source | Used for | Terms | Shipped in the app |
|---|---|---|---|
| Tanzil Project, Uthmani text, through api.alquran.cloud (`quran-uthmani`) | All Arabic of the Qur'an | CC BY 3.0. Verbatim copies only, name the Tanzil Project, link to tanzil.net | Single words cut from the text, unchanged |
| Quranic Arabic Corpus, morphology 0.4, copyright 2011 Kais Dukes | Lemma, root, part of speech, tense, voice, person and number of each word | GNU General Public License, with extra terms, below | Counts, root letters, a word number for each example. Not the file |
| quran.com word by word (API v4) | Checking the meanings | Used for reading only | Nothing |
| corpus.quran.com dictionary pages | Checking the roots | Used for reading only | Nothing |
| mustafa0x/quran-morphology | A second opinion on roots and grammar in `check.mjs` | See below | Nothing |

Meanings are Nuqta's own short plain English (CC0-1.0).

### The Quranic Arabic Corpus

The file header says, in short:

- it is released under the GNU General Public License;
- verbatim copies may be made and passed on, but the file may not be changed;
- it may be used in any website or application if the source, the Quranic Arabic Corpus, is clearly named and a link is made to http://corpus.quran.com;
- the copyright notice must go with copies, and with works that contain a substantial part of the file.

What we do about it: the build reads the unchanged file and stops if its checksum is not that of the published version
(sha256 `a1d12923815341face765083805d2148ed2d9f5cc3f7d6665219d887675d8c46`). The file is kept in `swarm/tmp`, which Git ignores.
The credit and the link stand at the foot of the screen and in the pack's source line.

**A point for the project owner.** The author plainly allows use in applications with credit and a link, so this use looks
allowed. But the file also carries the GPL, and someone could argue that the counts and word numbers worked out from it are a
derived work. This is not legal advice. If the app is ever sold or closed, ask the author or a lawyer first.

### The mustafa0x copy

This is a changed copy of the Corpus. It states no licence of its own, and the original forbids changed copies.
The first version of this feature was built from it. The build no longer uses it. It is only read by `check.mjs`, on the
developer's machine, to compare. Nothing from it ships.

### Notice to keep

> Quranic Arabic Corpus (Version 0.4). Copyright (C) 2011 Kais Dukes. License: GNU General Public License. http://corpus.quran.com
>
> Tanzil Quran Text. Copyright (C) 2007-2021 Tanzil Project. License: Creative Commons Attribution 3.0. https://tanzil.net

## How a word is given to a card

1. `lexicon.mjs` names each card by grammar, for example `v Eabada impf 2MP`: the verb "worship", present, "you all".
2. The build gives a running word to a card only if its lemma, part of speech, tense, voice, person and number all fit.
   Spelling is never used. So "from" and "who", or "I was told" and "he said", cannot meet on one card.
3. Words that fit the grammar but not the meaning, such as "in" when it means "indeed", were found by reading every place
   where the published English did not match. They are listed with reasons under `outside` in `lexicon.mjs` and are not counted.
4. The form shown is a real word of the text, as near to the dictionary form as the Qur'an gives. Where it carries "al",
   a joined pronoun or a case ending, the card says so.
5. Coverage is the number of running words that belong to a card, divided by all running words. No word counts twice.
   `content/words/report.md` has the current figures.

## How the meanings were checked

`node content/words/check.mjs` compares each card with the quran.com English of every one of its places, with the
corpus.quran.com page of its root, and with the second copy of the morphology. `verdicts.mjs` records a reading of all 300, and
`content/words/check.md` shows the result. `node content/words/words.test.mjs` fails if any card mixes grammar.

Not done: Lane's Lexicon was not read entry by entry. Occurrences were compared by script, and those whose English
differed were read; the rest were taken as agreeing. The readings were made by an AI and need a teacher's review.

## Known limits

- Scholars differ on some roots. The Name of Allah is shown without a root. "al-nas" is given n-w-s, as in the Corpus, with a note.
- A short meaning cannot carry every shade of a word. "Fear Allah" is given as "be mindful of Allah", for example.
- Knowing words is not the same as understanding. The screen says this too.
