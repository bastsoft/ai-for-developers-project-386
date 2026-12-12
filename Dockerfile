# syntax=docker/dockerfile:1

# ----- deps: install exactly what the lockfile says -------------------------
FROM node:24-slim AS deps
WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates \
  && rm -rf /var/lib/apt/lists/*

# pnpm of the very version the project pins in package.json ("packageManager"),
# so that the lockfile is read by the same pnpm that wrote it.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY contract/package.json contract/
COPY apps/server/package.json apps/server/
COPY apps/client/package.json apps/client/
RUN corepack enable pnpm \
  && pnpm install --frozen-lockfile

# ----- build: generate the code and bundle the app ---------------------------
FROM node:24-slim AS build
WORKDIR /app
ENV CI=true

COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/contract/node_modules ./contract/node_modules
COPY --from=deps /app/apps/server/node_modules ./apps/server/node_modules
COPY --from=deps /app/apps/client/node_modules ./apps/client/node_modules
COPY . .

# OpenAPI, the server and the client SDK are generated from the TypeSpec
# contract, then the client and the server are bundled into `apps/server/dist`.
RUN corepack enable pnpm \
  && pnpm build:release

# ----- runtime: only Node and the bundle ------------------------------------
# The server bundle inlines its dependencies, so there is no node_modules here.
FROM node:24-slim AS runtime
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

COPY --from=build --chown=node:node /app/apps/server/dist ./

USER node
EXPOSE 3000

CMD ["node", "main.js"]
