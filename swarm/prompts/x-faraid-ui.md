Name: x-faraid-ui. You own app/src/features/faraid/{route.tsx,Faraid.tsx,faraid.css} only. solver.ts, cases.ts and lessons.ts exist already and are tested: use their API, do not edit them.
Build the screen "Inheritance" (علم الفرائض), route /faraid, nav 'more'.
- A family composer: a symmetrical geometric family chart (abstract star tiles with Arabic and English relation names, never figures) where the user taps relatives to add or remove them.
- The estate is a large illuminated disc that divides live into exact shares as relatives change, with smooth angular animation, fraction and amount on each part, blocked heirs shown outside the disc with the reason.
- The working: every step from the solver in order, with the common base, 'awl or radd shown clearly, and the Qur'an reference as a link to #/quran, never quoting Arabic yourself.
- Practice: the 10 lessons; the user sets shares themselves and gets a stepwise explanation.
- A permanent quiet notice: this teaches Hanafi inheritance; a qualified scholar must confirm a real estate. Money fields accept any currency label. State in the store, private.
Match features/circuit and features/wisdom in quality.
Notes from review: solve() returns net, bequestApplied, base, awl, radd, shares, blocked, steps, warnings and a remainder. Show `warnings` in full; show any remainder that no heir takes. Where a rule is Abu Hanifah's own position (grandfather excludes siblings) say so in one line. Check the figures on screen against at least 5 cases from cases.ts in a real browser.

The solver files are already in app/src/features/faraid/. route.tsx should use icon "scale" and order 7.
