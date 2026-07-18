# syntax=docker/dockerfile:1

# ---- build ----
FROM node:20-alpine AS build
WORKDIR /app
# VITE_* are baked at build time.
ARG VITE_ROUTER_URL
ARG VITE_TRENDING_WS_URL
ENV VITE_ROUTER_URL=$VITE_ROUTER_URL
ENV VITE_TRENDING_WS_URL=$VITE_TRENDING_WS_URL
COPY package.json package-lock.json* ./
RUN npm install
COPY . .
RUN npm run build

# ---- serve ----
FROM nginx:alpine AS runtime
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
