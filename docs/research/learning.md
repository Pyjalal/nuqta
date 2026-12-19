# Symbolic adaptive learning engine: research-derived rules
Evidence tags: [S]=strong replicated, [M]=moderate, [W]=weak/industry-only. 8-minute budget: only FSRS, 85% rule and streak claims were web-checked this session; the rest is from established literature and memory, citations unverified here.

## A. Scheduler (FSRS-6, ~100 lines in TS/Rust/WASM)
1. State per card: D (difficulty 1-10), S (stability, days; R=90% after S days), last_review, reps, lapses. Grades G: 1 Again, 2 Hard, 3 Good, 4 Easy. [S] Ye et al., KDD 2022 (FSRS); open-spaced-repetition/awesome-fsrs wiki "The Algorithm"; ts-fsrs docs "FSRS-6".
2. Retrievability: R(t,S)=(1+F*t/S)^(-d), d=w20 (default 0.1542, range 0.1-0.8), F=0.9^(-1/d)-1. Gives R(S,S)=0.9.
3. Next interval: I = (S/F)*(r^(-1/d) - 1), r = target retention; round to whole days, min 1. Default r=0.90. Range 0.80-0.95. Use 0.85 for "light" mode, 0.92 for hifz. Higher r means exponentially more reviews.
4. First review: S0 = w[G-1] = 0.212, 1.2931, 2.3065, 8.2956 days. D0(G) = w4 - exp(w5*(G-1)) + 1, clamp 1-10 (w4=6.4133, w5=0.8334).
5. Difficulty update: dD = -w6*(G-3); D* = D + dD*(10-D)/9; D' = clamp(w7*D0(4) + (1-w7)*D*, 1, 10); w6=3.0194, w7=0.001.
6. Stability after success: S' = S*(1 + e^w8 * (11-D) * S^(-w9) * (e^(w10*(1-R)) - 1) * H * E); H=w15 (0.6014) if Hard else 1; E=w16 (1.8729) if Easy else 1; w8=1.8722, w9=0.1666, w10=0.796. Growth is larger when R is low (well-spaced recall helps most) and shrinks for high S and high D.
7. Stability after lapse: S' = min(S, w11 * D^(-w12) * ((S+1)^w13 - 1) * e^(w14*(1-R))); w11=1.4835, w12=0.0614, w13=0.2629, w14=1.6483.
8. Same-day re-review: S' = S*e^(w17*(G-3+w18)) * S^(-w19). Defaults w17-w19 ~ 0.5425, 0.0912, 0.0658 are from memory, UNVERIFIED; check ts-fsrs/fsrs-rs source before shipping. Simplest safe fallback: treat same-day repeats as learning steps (10 min, 1 day) and update FSRS only once per day per card.
9. Weights w0-w16 and w20 above were confirmed in search results; the 21-weight vector is from FSRS-6 (2025). Ship defaults; optionally personalise after >=400 reviews (not needed for v1). FSRS beats SM-2 in Anki's benchmark by a wide margin [M] (open-spaced-repetition/srs-benchmark).
10. Daily queue order: due cards sorted by lowest R first; cap new items per day (default 10, adaptive, see 21). Pull overdue cards forward only when R<0.7.

## B. Practice-type rules (what to ask, how)
11. Retrieval practice beats restudy; always require recall before showing the answer; use recall/cloze over recognition once S>3 days. [S] Roediger & Karpicke 2006, Psych Science; Adesope et al. 2017, Rev Educ Res.
12. Spacing: expanding intervals are driven by FSRS; do not add manual schedules. Gap ~10-20% of the desired retention horizon is near-optimal. [S] Cepeda et al. 2008, Psych Science.
13. Successive relearning: within a session keep a new item in the loop until correct once (hard items twice), then schedule across sessions; criterion = 1-3 correct recalls per session across 3+ sessions. [M] Rawson & Dunlosky 2011/2022.
14. Interleaving: once a unit has >=3 mastered topics, mix 30-50% of the questions from earlier topics inside every session. Blocked first exposure, interleaved review. Raises difficulty and perceived effort, improves transfer. [M] Rohrer et al. 2020, J Educ Psych; Brunmair & Richter 2019 meta-analysis (g~0.4, weaker for text/verbal material).
15. Pretesting: show a question before the new lesson (ungraded, no penalty, errors OK). [M] Richland et al. 2009; Kornell et al. 2009. Use for the lesson hook only; skip if it causes frustration (2 skipped pretests -> disable).
16. Worked-example fading: novice (topic mastery <0.4) sees full worked example; next item has last step blanked; then two steps; then full problem. Expertise-reversal: remove scaffolds once 2 consecutive correct. [S] Sweller; Renkl & Atkinson 2003; Kalyuga 2003.
17. Elaborative interrogation: after a correct answer on a fact, 1 in 5 items asks "why?" with a multiple-choice rationale. Works for facts with prior knowledge, weak for novices. [M] Dunlosky et al. 2013, Psych Sci Public Interest (rated moderate utility).
18. Feedback: immediate corrective feedback with the correct answer after every error; confidence rating (1 tap) before reveal improves calibration and the hypercorrection effect. [M] Butterfield & Metcalfe 2001.
19. Avoid illusions of competence: never show the answer on first tap without an attempt; do not use massed repetition as the main mode. Highlighting/rereading have low utility. [S] Dunlosky et al. 2013.

## C. Difficulty control
20. Target success rate ~85% on new/learning items (error ~15%) [W-M]: Wilson et al. 2019, Nature Communications 10:4646 is theory + machine learning + animal data, only suggestive for humans. Treat 80-90% as the band. Use a rolling window of the last 20 answers.
21. Controller: if rolling accuracy >90%, raise difficulty (harder distractors, fewer hints, recall-not-recognition, +2 new items/day up to 20). If <75%, lower difficulty (more hints, easier distractors, pause new items, add worked examples). Step size one level per 10 answers; hysteresis 5 answers.
22. Item difficulty ladder (per item type): recognise (MCQ) -> match -> cloze with first letter -> cloze -> free recall (typed/spoken). Advance a rung after 2 correct at current rung with R>0.8.
23. Session length: 5-10 min default (about 12-20 cards), hard stop at 25 min suggestion; no endless feed. Stopping point prompts "done for today" (completion cue). [M] Cepeda; Duolingo/Anki practice; session cap is a design choice, not an experimental parameter.

## D. Knowledge graph and mastery
24. Model content as a DAG of skills/KCs; each KC has mastery m in [0,1] = mean of recent FSRS R over its items, weighted by item difficulty. [M] Knowledge space theory: Doignon & Falmagne 1999; ALEKS.
25. Unlock rule: a KC unlocks when all prerequisites have m>=0.8 AND each prerequisite has >=3 items reviewed on >=2 separate days. (Mastery learning: Bloom 1968; Kulik meta-analyses g~0.5.)
26. Frontier selection: new items come only from unlocked KCs; pick the KC with lowest m among those with all prereqs >=0.8, tie-break by graph depth (shallowest). Never load more than 3 active KCs.
27. Encompassing / "implicit review": answering a harder item that requires prerequisite skill credits the prerequisite with a fractional review (weight 0.3-0.5), delaying its next due date. Used by Math Academy-style systems [W]: Skycak, "The Math Academy Way" (2024). Industry source, not peer-reviewed.
28. Mastery decay: if a KC's m drops below 0.7 (lapses), re-lock dependants softly: stop adding new items from children, keep their reviews.
29. Placement: initial diagnostic of 8-12 adaptive items by binary search over depth; skip mastered KCs but still schedule them at S0 = 8 days (Easy) so they get verified.

## E. Motivation and habit (what works, what backfires)
30. Self-determination theory: support autonomy (choice of daily goal 5/10/15 min, topic order), competence (visible mastery map, progress), relatedness (optional study buddy, shared progress). Intrinsic > extrinsic rewards. [S] Ryan & Deci 2000, Am Psychologist; Deci, Koestner & Ryan 1999 meta (rewards for the task itself can undermine interest).
31. Streaks: have industry support but no peer-reviewed RCT found in this search [W]. Duolingo reported (secondary sources, not verified) +3.3% day-14 retention from an easier-to-keep streak; "streak wager" +14% D14 (blog sources, unverified). Rule: streak counts any session >=1 lesson (low bar), 2 "streak freezes" auto-earned per 7 days, repair within 24h. Make the streak forgiving, not punishing.
32. Loss aversion: use gently. Framing "keep your 12-day streak" is fine; never use guilt, shame, countdown timers, fake scarcity, or an anxious mascot. Dark patterns drive churn and "gamification misuse" (XP chasing instead of learning). Hadi Mogavi et al. 2022 (cited in secondary summary, unverified). No manipulative notifications: max 1/day, user-set time, silent when streak is safe.
33. Goal-gradient: show progress toward the next small milestone (ring fills, "3 more cards to finish today"); effort accelerates near the goal. [M] Hull 1932; Kivetz, Urminsky & Zheng 2006, J Marketing Research. Start progress bars at 20% (endowed progress) [M] Nunes & Dreze 2006.
34. Variable rewards: avoid slot-machine style random jackpots; prefer predictable, earned rewards tied to mastery (e.g., unlocking art tiles/patterns on mastery). Leaderboards: opt-in, small cohorts, only for those who choose; relative ranking harms low performers [M]. Default off.
35. Implementation intentions: ask "when will you study?" (time + cue, e.g., after Fajr/Maghrib); doubles follow-through in studies. [M] Gollwitzer & Sheeran 2006 meta (d~0.65). Habit formation median ~66 days, wide range 18-254. [M] Lally et al. 2010, Eur J Soc Psych.
36. Small wins and mastery feedback: end each session with a summary (items remembered, new mastered, next due), and an honest "retention forecast". Celebrate effort and accuracy, not time-on-app.
37. Reward cap: points/XP only for correct recall of due reviews and new mastery, not for repeated taps; zero XP for repeating an item the same day (stops grinding).

## F. Scripture, Arabic text and hifz (UNVERIFIED section; no hifz-specific RCT found in this session)
38. Hifz traditions match the science: daily fresh portion (sabaq), recent review (sabqi), long-term review (manzil). Map to engine: sabaq = new items (cap 5-10 ayat/day by default, user-set), sabqi = cards with S<7d, manzil = cards with S>=7d. Hanafi/subcontinent madrasa practice; academic evidence is mostly qualitative case studies (UNVERIFIED, search not done).
39. Chunking: unit of memorisation = one ayah (or half-ayah for long ones); link chunks with "next-ayah" prompts (given end of ayah N, recite start of N+1), which is the main failure point in hifz. Use cloze of the first word of next ayah and of verse boundaries.
40. Similar-verse (mutashabihat) confusion: tag items with confusable sets; interleave them deliberately and schedule contrastive questions. Interleaving helps discrimination between similar categories. [M] Kornell & Bjork 2008.
41. Higher retention target for scripture: r=0.92-0.95; forgetting a verse is costly. Never bury cards with R<0.8; fixed daily review ceiling (default 100) with oldest-first overflow rules.
42. Audio and recitation: pair text with audio recitation (dual coding) and, if the app grades recitation, treat ASR feedback as a hint not a verdict; speech recognition for Qur'anic Arabic is imperfect (accuracy claims UNVERIFIED). Human teacher (ustadh) review remains the authority for tajweed correctness.
43. Arabic vocabulary/grammar: spaced retrieval with example sentences from the Qur'an; show diacritics (tashkeel) on early items and fade them as mastery rises (scaffold fading, rule 16).
44. Religious content must come from recognised Hanafi sources and be reviewed by a qualified scholar; engine only schedules and checks recall, never generates rulings. Process rule, not research.

## G. Telemetry and honesty (for a small symbolic engine)
45. Log per review: item_id, grade, response_ms, rung, session_id. Compute retention (observed vs predicted R) weekly; if observed < predicted-0.05 over 200+ reviews, lower target interval by scaling I x 0.9; if above +0.05, scale x 1.1. Simple calibration without ML.
46. No neural net at runtime: all above is closed-form arithmetic plus threshold rules; whole engine fits in roughly 300 lines.

## Sources checked this session
- https://open-spaced-repetition.github.io/ts-fsrs/guide/model/fsrs-6 and https://github.com/open-spaced-repetition/awesome-fsrs/wiki/The-Algorithm (FSRS-6 formulas; w17-w19 defaults not retrieved)
- https://www.nature.com/articles/s41467-019-12552-4 (85% rule)
- Secondary blog results on Duolingo streak A/B tests (low reliability; no peer-reviewed RCT found)
