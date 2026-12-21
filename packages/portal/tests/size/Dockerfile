ARG node_version=24

FROM node:${node_version}-alpine

ENV CHROMEDRIVER_SKIP_DOWNLOAD=true \
    GECKODRIVER_SKIP_DOWNLOAD=true \
    PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true

RUN npm install -g pnpm@latest

WORKDIR /app

COPY package*.json ./

RUN pnpm install

CMD ["pnpm", "start"]
