# syntax=docker/dockerfile:1
# Nuqta web app (PWA) for Fly.io.
# Stage 1 builds the Vite app; stage 2 serves the static output with nginx.
# Build context is the repository root (see fly.toml and .dockerignore).

FROM node:22-bookworm-slim AS build
WORKDIR /build

# Dependencies first, so source edits reuse the cached install layer.
COPY app/package.json app/package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY app/ ./
# Same command as vercel.json: type-check, then bundle to /build/dist.
RUN npm run build && find dist -type f -size +1k -regex '.*\.\(html\|js\|css\|json\|svg\|webmanifest\)' -exec gzip -9kn {} +

FROM nginx:1.28-alpine
COPY fly/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /build/dist /usr/share/nginx/html
EXPOSE 8080
