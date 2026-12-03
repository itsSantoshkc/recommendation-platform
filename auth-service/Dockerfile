# ---------- base ----------
FROM node:22-alpine AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable
WORKDIR /app

# ---------- deps (all deps, for build + migrate) ----------
FROM base AS deps
# RUN apk add --no-cache python3 make g++   # only if native modules need compiling
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile

# ---------- build ----------
FROM deps AS build
COPY . .
RUN pnpm build

# ---------- generate ----------
FROM build AS generate
CMD ["pnpm", "db:generate"]

# ---------- migrate ----------
FROM generate AS migrate
CMD ["pnpm", "db:migrate"]

# ---------- production ----------
FROM base AS production
ENV NODE_ENV=production
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --prod --frozen-lockfile
COPY --from=build /app/dist ./dist
USER node
EXPOSE 3000
CMD ["node", "dist/index.js"]