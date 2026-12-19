# Nuqta — project notes

- Project: gamified, local-first Islamic learning app (Preact + Vite PWA in `app/`, Electron shell in `desktop/`, Capacitor in `android/`). Spec in `SPEC.md`.
- Web build: `npm --prefix app run build` → `app/dist`. Multi-page: `index.html` = product page (`/`), `app.html` = learning space. Hash routing, `base: './'`.
- Hosting: Fly.io app `nuqta` (https://nuqta.fly.dev), config in `fly.toml` + `fly/`. Vercel config (`vercel.json`) is kept working too — do not put a Dockerfile at the repo root.
- Redeploy: `fly deploy --remote-only --ha=false` from repo root. `fly.toml` memory unit is `MB`, not `mg`.
- PWA note: manifest `start_url` is `/` (product page), not `/app.html`; user was told, not yet changed.
- Content rules: no depictions of living beings, no music, Hanafi madhhab, every lesson cites a source.
