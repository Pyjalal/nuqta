# Faraid (Hanafi inheritance): sources and status

Status: `reviewed: false`. No scholar has checked this module. Every screen that uses it must say so and must show the scholar warning that `solve()` always returns.

## What the solver follows

| Rule | Source named in the code |
| --- | --- |
| Order: funeral, debts, bequest up to one third, then heirs | al-Sirajiyyah, opening chapters; the bequest limit and the need for the heirs' consent are standard Hanafi rules |
| Spouses, children, parents (fixed shares) | Qur'an 4:11, 4:12 (by reference only; no verse text is stored) |
| Maternal half-siblings, 1/6 or 1/3 shared equally | Qur'an 4:12 |
| Full and paternal sisters | Qur'an 4:176 |
| Residuaries (nearest male line first, male twice female) | Hadith of Ibn 'Abbas (RA), al-Bukhari and Muslim: "give the fixed shares to their people, and what remains goes to the nearest male relative" |
| Grandmothers, 1/6 shared | Sunnah; al-Sirajiyyah, chapter on the grandmothers |
| Exclusion (hajb), including sisters as residuaries with daughters | al-Sirajiyyah, chapters on exclusion and the brothers and sisters |
| al-'Umariyyatayn (mother takes 1/3 of the remainder) | al-Sirajiyyah, chapter on the two cases of 'Umar (RA) |
| 'Awl | al-Sirajiyyah, chapter on 'awl |
| Radd, not to a spouse | al-Sirajiyyah, chapter on radd |

Main text: *al-Sirajiyyah* (al-Sirajiyya fi al-mirath) by Sirajuddin al-Sajawandi, the standard Hanafi primer on the subject.

## Hanafi positions the solver takes

- The paternal grandfather stands in place of the father and excludes full, paternal and maternal brothers and sisters (Abu Hanifah). The texts record that Abu Yusuf and Muhammad let him share with the siblings; the app does not use that view.
- With a spouse, a mother and a grandfather, the mother takes 1/3 of the whole (the 'Umariyyatayn rule is for the father only). The app prints a note that a different view is recorded for Abu Yusuf. Check the exact attribution before any wider claim is made.
- Mushtaraka (husband, mother, two or more maternal siblings, full brothers): the full brothers receive nothing because no residue is left. The Hanafi school does not make them share in the maternal third.
- Al-Akdariyyah follows from the grandfather rule: the sister is excluded, the husband takes 1/2, the mother 1/3 and the grandfather 1/6.
- Siblings who are themselves excluded (by the father or grandfather) still reduce the mother from 1/3 to 1/6 when there are two or more.
- Radd goes to the fixed-share heirs other than the spouse. The solver adds a warning that later Hanafi jurists allowed radd to a spouse when no other heir and no distant kindred exist.

## Scope: what is detected and flagged, not computed

- Distant kindred (dhawu al-arham): a daughter's children, a sister's children, maternal uncles and aunts, and others. If a share has no listed heir, `solve()` returns `remainder` and a warning.
- Pregnancy: a warning when a wife is among the heirs, or when the deceased is a woman.
- A missing person: a standing warning that the share must be held back; the solver does not decide.
- Only one generation below a son (son's son and son's daughter) is modelled.
- Nieces, aunts and female cousins are not heirs by blood in the residuary line and are not offered.
- Bequest to an heir needs the other heirs' consent; the solver warns and assumes the bequest is for a non-heir.
- Several wives share one wife's portion equally. A husband or wife that does not match the deceased's sex is ignored with a warning.

## How the 66 worked cases were made

The cases in `app/src/features/faraid/cases.ts` are named after the chapter of al-Sirajiyyah where the rule is taught. I did not have the book in hand. The chapter labels are topic-level, no page numbers are claimed, and every expected fraction was worked out by hand from the rules above, not copied from a printed table and not produced by the solver. The well-known configurations (al-'Umariyyatayn, al-Minbariyyah with 'awl from 24 to 27, the Hanafi answers to Mushtaraka and al-Akdariyyah) match the published answers as I know them. A scholar should compare them with the printed text before the status changes to reviewed.

## Tests

`node app/src/features/faraid/solver.test.mjs` runs the worked cases, the money rules, 6,000 generated families and the 10 lessons. The generated families check that the shares plus any remainder sum to exactly 1 (BigInt arithmetic), that exclusions hold, that males take twice females where they share, that amounts add up to the net estate within one minor unit per group, and that 'awl and radd never occur together.
