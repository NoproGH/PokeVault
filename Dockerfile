# PokéVault — image de production.
# Node 24 est requis par `node:sqlite` (module natif, stable depuis Node 24).
FROM node:24-bookworm-slim AS deps
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci

FROM node:24-bookworm-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Aucune base locale ne doit entrer dans l'image : le volume est monté à
# l'exécution et seedé au démarrage.
RUN npm run build

FROM node:24-bookworm-slim AS run
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    POKEVAULT_DB=/data/pokevault.db

COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/.next ./.next
COPY --from=build /app/next.config.ts ./next.config.ts
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/public ./public
COPY --from=build /app/scripts ./scripts
# Seulement le contenu source de la base (schéma + Pokédex), jamais le fichier
# SQLite local.
COPY --from=build /app/data/schema.sql ./data/schema.sql
COPY --from=build /app/data/pokedex.json ./data/pokedex.json

RUN mkdir -p /data

EXPOSE 3000

# Le seed est idempotent : il préserve les collections existantes et ne crée le
# contenu qu'une seule fois. Le port vient de Railway (PORT), avec 3000 en
# secours ; l'écoute explicite sur 0.0.0.0 est requise par le proxy Railway.
CMD ["sh", "-c", "node scripts/seed.mjs && node node_modules/next/dist/bin/next start -H 0.0.0.0 -p ${PORT:-3000}"]
