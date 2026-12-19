You are `content-review`. HARD STOP 14:02 local time (ignore the 13:25 in the rules above). You own ONLY the new report `docs/content-review.md`. Do NOT edit any other file; do not run builds or servers. This is a read-only audit to prepare the app's religious content for review by a qualified Hanafi scholar.
Read every pack in `app/src/content/packs/*.json` (wudu, salah, seerah, names99, alphabet, nawawi40, adhkar, juzamma, learning, and pillars/duas if present). For each item of the fiqh packs (`wudu`, `salah`) and the `seerah` pack, check the statement against what Nur al-Idah, Mukhtasar al-Quduri and the standard seerah sources (Ibn Hisham, al-Raheeq al-Makhtum) say, as far as you reliably know them. Produce `docs/content-review.md` with:
1. A table of every item you believe is WRONG or not the Hanafi position (item id, what it says, what the relied-upon Hanafi position is, your confidence).
2. A table of items that are imprecise, ambiguous or missing an important condition.
3. Items where the cited source (`src`) looks wrong or too vague.
4. Any place where Qur'an text appears typed or altered rather than taken from the bundled data, any missing honorific (ﷺ, RA), any physical description of a Prophet or Companion, and any wording that reads as a ruling rather than a description.
5. A short list of topics a scholar should prioritise.
Be specific and conservative: mark your own uncertainty; do not invent citations. Append `[content-review] HH:MM done: <n> issues` to swarm/board.md and print the summary counts.
