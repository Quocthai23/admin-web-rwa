# syntax=docker/dockerfile:1.4

# --- Dependencies (cache-friendly install) ---
FROM node:25-alpine AS deps

RUN apk add --no-cache libc6-compat

WORKDIR /app

COPY package.json package-lock.json ./

RUN --mount=type=cache,id=npm,target=/root/.npm \
    npm ci --network-timeout 100000

# --- Development image ---
FROM node:25-alpine AS development

WORKDIR /app

ENV NODE_ENV=development
ENV WEB_PORT=5173

COPY --from=deps /app/node_modules ./node_modules
COPY . .

EXPOSE 5173

CMD ["sh", "-c", "npm run dev -- --host 0.0.0.0 --port ${WEB_PORT}"]

# --- Build application ---
FROM node:25-alpine AS builder

RUN apk add --no-cache libc6-compat

WORKDIR /app

ENV NODE_ENV=production

COPY package.json package-lock.json ./
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Vite client bundle inlines these at build time
ARG VITE_API_BASE_URL
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}

RUN --mount=type=cache,id=npm-build-cache,target=/root/.npm \
    npm run build

# --- Minimal production image with nginx ---
FROM nginx:alpine AS production

RUN apk add --no-cache curl && rm -rf /var/cache/apk/*

WORKDIR /usr/share/nginx/html

RUN echo 'server { \
    listen 80; \
    server_name _; \
    root /usr/share/nginx/html; \
    index index.html; \
    location / { \
        try_files $uri $uri/ /index.html; \
    } \
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ { \
        expires 1y; \
        add_header Cache-Control "public, immutable"; \
    } \
}' > /etc/nginx/conf.d/default.conf

COPY --from=builder /app/dist ./

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=10s --retries=3 --start-period=40s \
  CMD curl -f http://localhost:80/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
