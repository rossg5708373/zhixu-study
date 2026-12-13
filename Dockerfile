FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build:standalone

FROM node:24-bookworm-slim
WORKDIR /app
COPY --from=build /app/dist-standalone ./dist-standalone
RUN mkdir /data && chown node:node /data
USER node
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000 DATA_DIR=/data
EXPOSE 3000
VOLUME /data
CMD ["node", "dist-standalone/server/server.mjs"]
