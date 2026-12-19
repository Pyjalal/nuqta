# Mobbin build brief: sticky gamified learning (for Islamic learning app)
Source: Mobbin iOS, standard mode. Caveats: no Duolingo or Muslim-app screens were returned (index gap; Quran and prayer queries gave only a sun-arc widget and generic readers). Closest learning-path analogue is Imprint. Leaderboard results were fintech and sports, so league findings are partly inferred. Own-words descriptions only.

## 1. Lesson path home (Imprint, Headway)
- Layout: single vertical column. Full-width unit banner (about 12% screen height, small caps "UNIT n" plus title), then round chunky nodes (about 22% screen width) in a gentle zigzag. Current node colored, rest grey. Tapping the current node opens a small floating card: lesson title plus one wide Start button. Top bar: XP count left, currency chip and overflow menu right. Headway variant: horizontal card carousel inside a dashed vertical "plan" rail, with "n of 3 done" header.
- Why it returns: next step is always one tap, no decisions. Grey nodes show what is left; locked-ahead creates pull.
- Islamic adaptation: nodes become 8-point star (khatam) and rub el hizb shapes; unit banners carry a girih band; completed nodes fill with gold tile pattern. Path winds like an arabesque vine. No figures.
- Refs: https://mobbin.com/screens/1a132ab5-c001-46bc-a7fa-e3d7e15fad4a ; https://mobbin.com/screens/c5478ea6-a3f9-43a6-b857-116fafc4f99f

## 2. Streak (Headway, Imprint, Ladder, Cal AI, Atoms)
- Layout: modal sheet. Big flame glyph (about 25% width) centered, huge "n-day streak" headline, 7-dot week row (S M T W T F S) below with today ringed, one-line rule ("finish X to extend"). Imprint: table rows for streak freezes 0/2, challenges, tier name. Ladder: freeze shield with progress bar "earn next freeze 1/25". Loss state (Cal AI): greyed flame, "streak lost", soft encouraging copy, single Continue.
- Why: loss aversion, but freezes and gentle lost-state copy keep it forgiving. Weekly dots give visible micro-progress.
- Adapt: flame becomes an oil-lamp (qandil) or a growing geometric lantern; each streak day adds a ring to a muqarnas dome. Freeze = "grace day" (fits Islamic mercy ethic, also lets women skip on menstruation days without breaking streak, no questions asked). Never shame on loss; copy tone: "Begin again, every day is a new niyyah."
- Refs: https://mobbin.com/screens/11c1d1b2-5997-4946-a1ee-d3f0fcaef959 ; https://mobbin.com/screens/fab3429f-3fe9-4d80-9d70-45b54630098a ; https://mobbin.com/screens/b8a45b5a-177f-48dc-b6af-19fe969afd03

## 3. Lesson / unit complete (Imprint, 5 Minute Journal, Clubhouse)
- Layout: one centered hero (medal/star about 45% width, sparkles around), label "Unit complete", big XP number (about 40pt) below, single full-width dark pill Continue pinned bottom. 5MJ: stacked day circles with current one checked. Clubhouse: segmented progress bar on top, short praise line, one CTA.
- Why: peak-end rule; a 3-second reward moment plus the number going up.
- Adapt: hero = a star tile that assembles from 8 pieces (tessellation completes). XP count rolls up. Confetti = drifting geometric petals, not people. Copy: "Mashallah" style praise sparingly, avoid exaggeration.
- Refs: https://mobbin.com/screens/1df4c90b-16c8-42ef-a975-420790663518 ; https://mobbin.com/screens/1e6374cc-ebd0-4109-bf0a-54a17b2de767

## 4. Quiz question + feedback (Brainly, Ahead, Rover)
- Layout: thin segmented progress bar top, question in bold (about 20pt), 3-4 full-width option rows with radio circles. After answer: bottom sheet slides up in green (right) or red/neutral (wrong) with one-line "Why", and a Continue button. Ahead variant: grey-out background, "Congrats" sheet with purple CTA. Rover: explanation text under the verdict.
- Why: instant feedback plus the "why" is the actual learning (retrieval practice); tiny sessions (5 questions) feel finishable.
- Adapt: correct = gold fill with tile glow; wrong = soft terracotta, never harsh buzzer. Explanation cites the source (e.g. "Hanafi: Al-Hidayah"). Missed items return later in session (spaced repetition).
- Refs: https://mobbin.com/screens/04584694-b270-455f-a54d-956600458d2e ; https://mobbin.com/screens/8a7ef66b-d0d9-47fb-b50b-ab77d765eb61

## 5. Daily quests / missions (Headway, Trust Wallet, Stoic)
- Layout: card with 2-3 checklist rows (icon, task, green check), green footer strip "2 daily missions completed"; weekly stats row of 3 numbers below. Trust Wallet: each quest card shows XP badge top-right, step dots (0/7), Start button right.
- Why: bounded daily to-do list gives a finish line; step dots show partial progress; weekly totals show growth.
- Adapt: quests = "Read one ayah's tafsir", "Review 5 names of Allah", "Pray-time check-in (self-reported, private)". Rewards are fixed XP only (no random drops). Do not publicly score acts of worship; keep ibadah tracking private to avoid riya (showing off).
- Refs: https://mobbin.com/screens/7c6008c6-485e-47f6-a4bb-034c42b8ead5 ; https://mobbin.com/screens/5ed3fab9-af35-4102-9945-58c604bb1380

## 6. Achievements / badges (Stoic, Apple Games)
- Layout: 3-column grid of cards, each a glass-dome-on-plinth icon with "?" when locked, title, and "2/5" progress. Streak milestones 5,10,15,30,50,100... Apple Games: horizontal rails, "0/57 completed", lock icons.
- Why: collection completion urge, visible progress toward the next milestone, scarcity of locked ones.
- Adapt: badges as 8-fold tile medallions that reveal pattern layer by layer; each badge tied to a real milestone (all 99 names, wudu steps). Silhouette of locked tile, no loot-box or random reveal.
- Refs: https://mobbin.com/screens/ced792b2-d11c-4e97-ba64-6e8e3adea78a ; https://mobbin.com/screens/d5ef9254-2e44-49fd-a0de-f6609a794344

## 7. Leaderboard (Apple Games, WHOOP; no Duolingo league found)
- Layout: ranked list, rank number plus name plus score right-aligned, current user's row pinned at bottom (WHOOP shows "145." pinned). Tabs for Daily / Weekly / Monthly. Apple Games: "n/6 ranked" cards.
- Why: social comparison on a short weekly cycle; pinned self-row always shows gap.
- Adapt: make it opt-in, friends-or-family circles, weekly "effort" (minutes studied) not knowledge ranking, anonymous nicknames, no avatars of people (use geometric tiles). Cooperative alternative: a shared "community mosaic" where everyone's study adds tiles (better fit than competition).
- Refs: https://mobbin.com/screens/95150fa0-40f2-4f3a-9e1b-19c7fa4072b8 ; https://mobbin.com/screens/d5ef9254-2e44-49fd-a0de-f6609a794344

## 8. Onboarding goal selection (Imprint, Headspace, Stoic)
- Layout: progress bar top, back arrow, mascot bubble ("Set a daily learning goal"), 3 stacked cards: Quick 2 min, Regular 5 min, Advanced 10 min. Continue disabled until picked. Headspace/Stoic: single question, 5-6 pill options, big bottom Continue, optional Skip top right.
- Why: commitment device and personalization in under 30 seconds; low-minute goals make day 1 succeed.
- Adapt: mascot = calligraphic letter (Alif or Allah-lettering shape, no eyes) speaking in a bubble; goals 2/5/10 min; also pick topic (99 Names, salah fiqh, Seerah). Offer "Which madhab?" with Hanafi preselected.
- Refs: https://mobbin.com/screens/7ccfb1ff-2d36-44f5-bb5a-5132de925072 ; https://mobbin.com/screens/5a79a6c5-b91b-4f8b-9e09-548b02af15b7

## 9. Prayer times and Quran reading (Sunlitt, Headway reader, Stoic quotes)
- Prayer: dark gradient widget, thin arc with sun/moon marker, sunrise and sunset times at arc ends (about 20pt bold), remaining duration beneath, city label top. Adapt to 5 arc segments with next-prayer countdown, using hijri-aware calendar and Hanafi Asr (mithl 2) option.
- Reader: warm paper background, serif body about 18-20pt, generous line height, top toggle Read/Listen, "1 of 8" pager with arrow, font size "Aa" sheet. Adapt: Uthmani script large, translation below collapsible, tajweed colors optional, verse card pager, share as pattern card.
- Refs: https://mobbin.com/screens/7f631834-4126-4bf3-b8de-10e2228b32f6 ; https://mobbin.com/screens/695fe217-362c-46f9-97b5-fcd4503e31db

## 10. Daily lesson card / home (Atoms, Stoic quotes)
- Large gradient card, "Daily lesson" header, serif title, tap-to-read, round arrow; below it Library/Saved segmented control and a reading-time label ("6 minutes"). Time-cost labels reduce friction.
- Adapt: daily ayah/hadith/name card with pattern backdrop that is unique per day.

## Ranked must-have hooks
1. One-tap "continue" node on a winding path (always know the next step).
2. Streak lamp with weekly dots plus forgiving grace days and gentle loss copy.
3. Tiny daily goal choice (2/5/10 min) at onboarding, success on day one.
4. 5-question sessions with instant feedback plus a "why" citing a Hanafi source.
5. Completion moment: tile assembles, XP counter rolls up, single Continue.
6. Daily quest checklist (2-3 items) with fixed XP and finish strip.
7. Collectible tile badges with locked silhouettes and n/N progress.
8. Private progress by default; optional circles instead of public ranking (avoid riya).
9. Unique generated pattern per day or lesson, collected in a gallery.
10. Prayer-time arc with next-prayer countdown plus reminder as the daily re-entry point.
Rules: no chance-based rewards; no figures with eyes; fiqh/seerah text from sourced Hanafi references, scholar-reviewed.
