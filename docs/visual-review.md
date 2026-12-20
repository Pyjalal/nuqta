# Nuqta visual review · December 2026

The review used the [Duolingo design skill](https://github.com/HKTITAN/duolingo/tree/main/skills/duo-design) and a bounded Claude Fable 5.2 Mobbin review. Only the links and observations are retained here. No third-party artwork was embedded.

- [Course path](https://mobbin.com/screens/a13f2a69-17ab-48d1-b6bd-9b64b5cd426e) and [active lesson](https://mobbin.com/screens/fd077091-e8e9-413f-9aff-bb68984e5b04) inspired the current-unit hierarchy and one prominent next step. Nuqta uses original star tiles and a winding brass path.
- [Lesson flow](https://mobbin.com/flows/ecf771ac-5086-47d5-a3b8-55d2378e1e72) informed the single exit, readable progress count and shorter tutor panel. The teacher retains graded hints, source notes and explanation after mistakes.
- [Insight Timer](https://mobbin.com/screens/a3da0692-68e9-4a08-b6c1-daa8acd4a810) and [Imprint](https://mobbin.com/screens/ce7b618e-fdc2-4dbf-81ba-37ce5d1af962) suggested a week of marks instead of punitive streak messages.
- A [classroom meta-analysis](https://doi.org/10.1007/s10648-026-10225-5) supports retrieval and spaced practice. We retained the existing scheduler and made the retrieval step explicit in the reading flow. The tests do not measure learning outcomes.

## Reproducing the checks

From the project root, build with npm run build. Run npm --prefix app run preview, then set NUQTA_BASE to the printed local URL with a trailing slash. Run node swarm/visual-audit.mjs and node swarm/interaction-audit.mjs. These use the local Chrome and Playwright installation in swarm/qa-lib.mjs. The visual audit blocks external resources and captures 320px dark, 375px light and 1280px dark. Images and metrics are under swarm/shots/critique. The interaction checks use temporary browser contexts. They cover hints, answer narrowing, grading, lesson navigation, the original Arabic passage, a heading challenge, the LED mission, circuit navigation, reduced motion, keyboard orbit and course selection.

The first audit found a narrow prayer grid and no fully visible choices on the initial 375px Names screen. The final fourth choice ends at y=598px in a viewport 812px tall. The production build dropped 273,408 bytes of legacy WOFF files while retaining WOFF2. This is a distribution size saving. Modern browsers already selected WOFF2. Desktop still uses Electron. No 100x claim or religious certification is implied.
