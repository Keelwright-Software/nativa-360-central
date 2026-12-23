# syntax=docker/dockerfile:1

FROM node:26-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN npm ci --ignore-scripts

FROM node:26-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:26-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
# La imagen base todavía trae busybox 1.38.0-r9 (SNYK-ALPINE325-BUSYBOX-24543456,
# corregida en r12). Se puede quitar cuando node:26-alpine la incluya.
RUN apk upgrade --no-cache busybox busybox-binsh ssl_client
COPY package.json package-lock.json .npmrc ./
# Alpine: muchos menos paquetes de sistema que Debian (Snyk container).
# npm, corepack y yarn no se usan en runtime (CMD es node) y traen sus
# propias dependencias vulnerables: se borran tras instalar.
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force \
 && rm -rf /usr/local/lib/node_modules /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack \
    /opt/yarn-* /usr/local/bin/yarn /usr/local/bin/yarnpkg
COPY --from=build --chown=node:node /app/dist ./dist
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s CMD ["node", "-e", "require('http').get('http://localhost:' + (process.env.PORT || 3000) + '/health', (r) => process.exit(r.statusCode === 200 ? 0 : 1)).on('error', () => process.exit(1))"]
CMD ["node", "dist/main.js"]
