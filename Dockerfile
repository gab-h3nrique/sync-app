# ──────────────── STAGE 1: Build ────────────────
FROM node:24-alpine AS build

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

ARG VITE_APP_URL_API
ENV VITE_APP_URL_API=$VITE_APP_URL_API

RUN npx vite build

# ──────────────── STAGE 2: Runtime ────────────────
FROM nginx:alpine AS runtime

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
