# Nuqta core test report

Suite: `core/tests/suite.ts`, run with `bun core/tests/suite.ts` against `app/src/core/index.ts` (pure TypeScript path, wasm not loaded).
Reference data: api.aladhan.com (method 1 Karachi, school 1 Hanafi; Fajr and Isha 18 degrees). Run: 2026-12-19T05:44:56.021Z.

**Result: 17/17 checks passed.**

| # | Check | Result | Numbers |
|---|---|---|---|
| 1 | Prayer times: fajr max diff <= 2 min | PASS | max 0.49 min; worst: Jakarta 2026-06-21 (API 04:46 Asia/Jakarta, mine 2026-06-20T21:46:29.586Z) |
| 2 | Prayer times: sunrise max diff <= 2 min | PASS | max 0.50 min; worst: Karachi 2026-09-22 (API 06:20 Asia/Karachi, mine 2026-09-22T01:20:29.765Z) |
| 3 | Prayer times: dhuhr max diff <= 2 min | PASS | max 0.49 min; worst: Karachi 2026-03-20 (API 12:40 Asia/Karachi, mine 2026-03-20T07:39:30.788Z) |
| 4 | Prayer times: asr max diff <= 2 min | PASS | max 1.20 min; worst: Istanbul 2026-09-22 (API 17:15 Europe/Istanbul, mine 2026-09-22T14:13:48.025Z) |
| 5 | Prayer times: maghrib max diff <= 2 min | PASS | max 0.51 min; worst: Cairo 2026-12-19 (API 16:59 Africa/Cairo, mine 2026-12-19T14:58:29.354Z) |
| 6 | Prayer times: isha max diff <= 2 min | PASS | max 0.48 min; worst: Jakarta 2026-12-19 (API 19:20 Asia/Jakarta, mine 2026-12-19T12:20:28.771Z) |
| 7 | Qibla bearing vs independent great-circle (8 cities) | PASS | max diff 0.0000 deg; worst Karachi: got 267.741, ref 267.741 |
| 8 | hijri() vs gToH (10 dates, tolerance 1 day) | PASS | 10 exact, 0 off by one day, 0 off by more |
| 9 | FSRS: intervals strictly grow under repeated Good | PASS | intervals (days): 11.00, 46.00, 163.00, 497.00, 1346.00, 3292.00, 7398.00, 15466.00, 30394.00, 36500.00, 36500.00, 36500.00 (grows strictly until the 36500-day cap, reached at review 11) |
| 10 | FSRS: Again shrinks stability and interval | PASS | stability 36500.00 -> 24.83; interval after Again 0.01 d vs Good 36500.00 d; lapses 1 |
| 11 | FSRS: difficulty within 1..10 (900 updates), all values finite | PASS | d range 1.000..9.978 |
| 12 | FSRS: retrievability = 0.9 at t = stability | PASS | max /R-0.9/ = 0.00e+0; s=0.5: 0.900000; s=1: 0.900000; s=3: 0.900000; s=10: 0.900000; s=100: 0.900000; s=1000: 0.900000;  |
| 13 | FSRS: fsrsNext deterministic | PASS | {"d":4.9902283692968386,"s":15.988315228499426,"due":27,"last":11,"reps":4,"lapses":1} |
| 14 | pattern(): non-empty path strings (500 seeds x 7 tilings) | PASS | 0 empty of 3500 |
| 15 | pattern(): no NaN / Infinity / undefined, tiling echoed | PASS | 0 bad of 3500 |
| 16 | pattern(): deterministic (second pass identical; 64-entry cache evicts earlier entries) | PASS | 0 mismatches of 3500 |
| 17 | pattern(): average time < 5 ms for 400x200 | PASS | average 1.167 ms, worst 13.92 ms (seed 2634873183 tiling 2), cold calls (distinct seeds) |

### Prayer-time max difference per city (minutes, over 4 dates)

| City | fajr | sunrise | dhuhr | asr | maghrib | isha |
|---|---|---|---|---|---|---|
| Kuala Lumpur | 0.29 | 0.41 | 0.20 | 0.82 | 0.50 | 0.41 |
| Karachi | 0.45 | 0.50 | 0.49 | 1.00 | 0.32 | 0.43 |
| London | 0.36 | 0.44 | 0.42 | 0.81 | 0.45 | 0.47 |
| Istanbul | 0.27 | 0.34 | 0.43 | 1.20 | 0.38 | 0.38 |
| Jakarta | 0.49 | 0.48 | 0.46 | 0.31 | 0.47 | 0.48 |
| Cairo | 0.47 | 0.38 | 0.45 | 0.75 | 0.51 | 0.37 |
| Toronto | 0.41 | 0.39 | 0.41 | 1.01 | 0.35 | 0.41 |
| Cape Town | 0.44 | 0.40 | 0.35 | 0.72 | 0.38 | 0.44 |

192 comparisons. The API rounds to whole minutes, so up to 0.5 min of the difference is rounding.

### Hijri comparison

| Gregorian | API (d-m-y) | hijri() | day diff |
|---|---|---|---|
| 2026-01-01 | 12-7-1447 | 12-7-1447 Rajab | 0 |
| 2026-02-18 | 1-9-1447 | 1-9-1447 Ramadan | 0 |
| 2026-03-20 | 1-10-1447 | 1-10-1447 Shawwal | 0 |
| 2026-05-27 | 10-12-1447 | 10-12-1447 Dhu al-Hijjah | 0 |
| 2026-06-16 | 1-1-1448 | 1-1-1448 Muharram | 0 |
| 2026-08-25 | 12-3-1448 | 12-3-1448 Rabi al-Awwal | 0 |
| 2026-09-22 | 11-4-1448 | 11-4-1448 Rabi al-Thani | 0 |
| 2026-11-03 | 23-5-1448 | 23-5-1448 Jumada al-Awwal | 0 |
| 2026-12-19 | 10-7-1448 | 10-7-1448 Rajab | 0 |
| 2027-02-08 | 1-9-1448 | 1-9-1448 Ramadan | 0 |
