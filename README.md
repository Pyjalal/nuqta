<p align="center">
  <img src="app/public/icons/icon-192.png" width="104" height="104" alt="Nuqta seal">
</p>

<h1 align="center">Nuqta · نقطة</h1>
<p align="center"><strong>Five minutes after salah. A little more knowledge every day.</strong></p>
<p align="center">
  <a href="https://nuqta.fly.dev/"><strong>Visit Nuqta on Fly.io</strong></a> ·
  <a href="https://github.com/Pyjalal/nuqta/raw/refs/heads/main/docs/presentation/Nuqta.pptx"><strong>Download the PowerPoint</strong></a> ·
  <a href="docs/presentation/Nuqta-preview.webp">Preview all 10 slides</a>
</p>
<p align="center">
  <a href="#a-day-with-nuqta">Take a tour</a> ·
  <a href="#the-lesson-library">Lesson library</a> ·
  <a href="#house-of-wisdom">House of Wisdom</a> ·
  <a href="#run-nuqta">Run Nuqta</a>
</p>

**Nuqta is a private Islamic learning companion for the quiet moments in your day.** Practise a surah after Fajr, revisit a hadith over lunch, or spend the evening building a circuit. When you come back, Nuqta remembers which questions gave you trouble and brings them back for another try.

![Nuqta Today dashboard with daily study and prayer tools](docs/images/today.webp)

## A day with Nuqta

| Moment | What you can do |
| --- | --- |
| **After Fajr** | Read from Juz Amma, practise your recitation with pacing feedback and mark your memorisation progress. |
| **On the way to class** | Follow the seerah through maps and timelines, or pick up a short lesson on wudu and salah. |
| **When prayer approaches** | Check local prayer times with Hanafi Asr, find the qibla and look for a nearby mosque. |
| **Between lessons** | Turn your own question-and-answer notes into a deck. Preview the cards before adding them to your reviews. |
| **Before bed** | Revisit the questions you found hardest and finish with evening adhkar. |

### A teacher in the margins

Stuck between two answers? Ask for a hint. Nuqta gives you **three levels of help**, explains what separates similar choices and breaks the question down after two misses. Then it lets you try again.

Each card has its own review schedule. A familiar Arabic letter can wait while the one you keep mixing up comes back sooner. The FSRS scheduler handles the timing.

## The lesson library

**42 courses and 2,521 study items**, from your first Arabic letter to the geometry of a dome. Each course is a separate small download, so opening one never loads the rest.

| Shelf | Courses |
| --- | --- |
| Worship | Purification, salah, Ramadan and fasting, Hajj and Umrah, daily remembrance, supplications |
| Qur’an | Short surahs with recitation, the 114 surahs, tajweed rules, 300 frequent words, the prophets in the Qur’an |
| Belief and character | Foundations, the six articles of faith, the 99 Names, Nawawi’s Forty, manners |
| History | The seerah, the Rightly Guided Caliphs, Madinah to the Ottomans |
| Arabic | The alphabet, how sentences work, phrases for greetings, travel and home |
| Golden Age science | Algebra, optics, astronomy, medicine, geometry, chemistry, mechanics, geography, architecture, calligraphy, inventions, scholars |
| Skills | Learning how to learn, memory, logic, numbers, clear writing, programming, circuits, personal finance |

## House of Wisdom

**What if you could pick up the instrument instead of reading about it?** Each workshop is a working model. Change something, predict what happens, then check.

![House of Wisdom workshops](docs/images/wisdom.webp)

### The Observatory

Tonight’s sky over your own city, calculated on your device. Turn an astrolabe, follow the moon through its month and find the qibla by the stars around it. [Sky data and sources](docs/sky-sources.md)

![The Observatory showing the evening sky over Kuala Lumpur](docs/images/observatory.webp)

### Inheritance

Build a family and watch each share appear under the Hanafi school, with the working shown step by step. Try the classical cases, then solve one yourself. It is a study aid, not a ruling. [Rules and sources](docs/faraid-sources.md)

![The inheritance table working through al-Minbariyyah](docs/images/inheritance.webp)

### Rihla

Travel five old roads across a hand-drawn chart: Ibn Battuta’s journey, the Hajj roads, the paper road, the monsoon sea and the great houses of books. At each of the 55 stops you solve what a traveller had to solve, such as reading the wind, spacing the wells or finding your latitude from the pole star. [Sources and doubts](docs/rihla-sources.md)

![The Rihla chart following Ibn Battuta from Tangier to China](docs/images/rihla.webp)

### Circuit Workshop

**Can you light the lamp?** Change a component, predict the result and test it on the 3D workbench. Four missions and 24 review cards take you from your first complete circuit to capacitor discharge.

![Nuqta interactive circuit workbench](docs/images/circuit.webp)

### Three more rooms

- **Light Bench** · Send rays through mirrors, lenses and prisms in the footsteps of Ibn al-Haytham.
- **Girih Studio** · Draw star patterns with a compass and a rule, then glaze your own.
- **Words of the Qur’an** · Learn the most frequent words through the three-letter roots they grow from. [Sources](docs/words-sources.md)

[Sources behind the science courses](docs/wisdom-sources.md) · [Sources behind the Islamic courses](docs/deen-sources.md)

## Keep Nuqta close

- **Web and PWA** · Start without an account. Install Nuqta on your home screen and revisit cached lessons offline.
- **Desktop** · Keep your next prayer and study streak in view. Press **Ctrl+Alt+N** to start a deck from your desk.
- **Android** · Carry your prayer tools, hifz tracker and personal review queue together.

Your progress stays on your device. Fiqh lessons follow the Hanafi school, and every course lists its sources.

> **Before you rely on it:** the religious lessons were written from named sources and checked against them, but a qualified scholar has not reviewed them yet. Ask a scholar about your own circumstances.

## Run Nuqta

With Node.js and npm installed, run these commands from the repository root.

```sh
npm --prefix app ci
npm --prefix app run dev
```

[Visit the product page](http://localhost:5173/) · [Open the learning app](http://localhost:5173/app.html)

<details>
<summary><strong>Production, desktop and Android builds</strong></summary>

Build the web bundle first with `npm run build`. Vercel serves `app/dist`, with the product page at `/` and the learning space at `/app.html`.

| Target | Commands from the repository root |
| --- | --- |
| Web preview | `npm --prefix app run preview` |
| Desktop | `npm --prefix desktop install` then `npm run desktop` |
| Desktop package | `npm --prefix desktop run package` |
| Android | `npm --prefix android install` then `npm run android`. Open `android/android` in Android Studio to build with the Android SDK. |

The desktop shell builds on [Open Pointer](desktop/LICENSE-NOTE.md).

</details>

<p align="center"><em>A nuqta is the dot used to measure Arabic letterforms. A few minutes of study can be the measure of a daily habit.</em></p>
