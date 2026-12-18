# Multi-stage image to build and run europeana/styleguide.js

ARG node_version=24

FROM node:${node_version}-alpine AS build

ENV CHROMEDRIVER_SKIP_DOWNLOAD=true \
    GECKODRIVER_SKIP_DOWNLOAD=true \
    PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true

WORKDIR /app

RUN mkdir -p styleguide packages/portal

COPY package*.json ./
COPY styleguide ./styleguide
COPY packages ./packages

RUN pnpm install --filter @europeana/styleguide ...all

# RUN pnpm run build

RUN pnpm --filter @europeana/styleguide build


FROM nginx:stable-alpine@sha256:8eb04fe3b385090e9aa02961f77398ad09b6bf33ab07f6669a5bb7acce22c0d3

COPY --from=build /app/styleguide/dist /usr/share/nginx/html
