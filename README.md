<p align="center">
  <img src="app/public/icons/icon-192.png" width="104" height="104" alt="Nuqta seal">
</p>

<h1 align="center">Nuqta · نقطة</h1>
<p align="center"><strong>Five minutes after salah. A little more knowledge every day.</strong></p>
<p align="center">
  <a href="https://nuqta.fly.dev/"><strong>Visit Nuqta on Fly.io</strong></a> ·
  <a href="https://github.com/Pyjalal/nuqta/raw/refs/heads/main/docs/presentation/Nuqta.pptx"><strong>Download the PowerPoint</strong></a> ·
  <a href="docs/presentation/Nuqta-preview.jpg">Preview all 10 slides</a>
</p>
<p align="center">
  <a href="#a-day-with-nuqta">Take a tour</a> ·
  <a href="#house-of-wisdom">House of Wisdom</a> ·
  <a href="#circuit-workshop">Circuit Workshop</a> ·
  <a href="#run-nuqta">Run Nuqta</a>
</p>

**Nuqta is a private Islamic learning companion for the quiet moments in your day.** Practise a surah after Fajr, revisit a hadith over lunch, or spend the evening building a circuit. When you come back, Nuqta remembers which questions gave you trouble and brings them back for another try.

![Nuqta Today dashboard with daily study and prayer tools](docs/images/today.jpg)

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

## House of Wisdom

**How does a lens bend light? How did scholars use the sky to tell time?** Pick a subject on the atlas and follow a question through 80 study cards across four collections.

![House of Wisdom subject atlas](docs/images/wisdom.jpg)

| Collection | Explore |
| --- | --- |
| Algebra | Balance equations with al-Khwarizmi’s methods. |
| Optics | Follow a ray of light through Ibn al-Haytham’s experiments. |
| Astronomy | Connect the movement of the heavens to calendars and timekeeping. |
| Medicine | Explore how Ibn Sina used observation to reason through a problem. |

[Explore the sources behind the science collections](docs/sciences-sources.md)

## Circuit Workshop

**Can you light the lamp?** Close the switch and watch the current flow. Change a component, predict the result and test it on the 3D workbench. Four missions and 24 review cards take you from your first complete circuit to capacitor discharge.

![Nuqta interactive circuit workbench](docs/images/circuit.jpg)

## Keep Nuqta close

- **Web and PWA** · Start without an account. Install Nuqta on your home screen and revisit cached lessons offline.
- **Desktop** · Keep your next prayer and study streak in view. Press **Ctrl+Alt+N** to start a deck from your desk.
- **Android** · Carry your prayer tools, hifz tracker and personal review queue together.

Your progress stays on your device. Fiqh lessons follow the Hanafi school. Open the sources alongside your study, and explore a visual world drawn from calligraphy and Islamic geometry.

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
