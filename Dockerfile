FROM node:24-alpine AS build
RUN corepack enable
WORKDIR /app
COPY package*.json pnpm*.yaml ./
RUN pnpm install
COPY src ./src
COPY tsconfig*.json nest-cli.json ./
RUN pnpm run build

FROM node:24-alpine
WORKDIR /app
RUN corepack enable
COPY --from=build /app/package.json /app/pnpm-lock.yaml ./
COPY --from=build /app/src ./src
COPY --from=build /app/dist ./dist
COPY .env ./
RUN pnpm install
EXPOSE 3000
CMD ["node", "dist/main.js"]