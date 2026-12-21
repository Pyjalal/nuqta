# Nuqta release checks

Run the production build with `npm run build`. Serve app/dist with Vite preview, set NUQTA_BASE to the preview URL with its trailing slash, and run the scripts below from the repository root. Repeat against the deployed URL. Tests launch isolated Chrome sessions with disposable learning records.

| Command | Coverage |
| --- | --- |
| node swarm/landing-audit.mjs | Full landing page, section captures, text bounds in all six cards, in-page anchors, audio playback, five widths and both color schemes |
| node swarm/visual-audit.mjs | Full-page route captures, runtime errors, clipping and horizontal overflow |
| node swarm/release-audit.mjs | Tutor close-ups, playback, stop, replay, two Atlas themes across reload and navigation, and restore |
| node swarm/lesson-journey.mjs | Mistake, retry count, correct answers, completion, celebration and next-unit preview |
| node swarm/interaction-audit.mjs | Tutor hints, answers, pause, reading, circuit workshop and library |
| node swarm/motion-audit.mjs | Live art movement, keyboard tips, reaction changes and reduced motion |

Review the section images under swarm/shots/landing and the close-ups under swarm/shots. A route screenshot cannot establish that overlays, permission prompts, native apps or every learning state work.

## Audio provenance

The Arabic audio links follow the [community Names API](https://uthumany.github.io/asma-al-husna-api/api/names.json). The lesson fetches the selected numbered MP3 over HTTPS on demand. The landing page previews the first file. Playback requires an internet connection and reaches the external host. The source does not identify the speaker. Before changing providers compare Arabic names by ID, check all recordings decode, then verify playback using the production origin.

## Performance

Run `node swarm/benchmark.mjs BASELINE_URL CANDIDATE_URL` with two equivalent local production previews. The script alternates versions, discards one warmup per version and reports nine-sample medians in fresh desktop Chromium contexts with service workers disabled. Startup measures navigation to a frame after the target control appears. Filter timing measures the click through two animation frames. These measurements do not predict network latency, native startup or performance on physical phones.
