# Етап 1: ставимо лише production-залежності
FROM node:22-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

# Етап 2: фінальний образ — тільки код і node_modules
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
# npm не потрібен у runtime: прибираємо його (менший образ, менше вразливостей)
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx
COPY --from=deps /app/node_modules ./node_modules
COPY package.json index.js server.js ./
USER node
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost:8080/health || exit 1
CMD ["node", "server.js"]
