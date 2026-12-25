FROM node:24-alpine AS build
WORKDIR /app

COPY package.json package-lock.json .npmrc ./
RUN npm ci

COPY . .
RUN npm run build

# the build bundles all packages, the final image needs no node_modules
FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
# docker logs is no terminal, colors would be off otherwise
ENV LOG_COLORS=true

COPY --from=build /app/package.json ./
COPY --from=build /app/build ./build

USER node
EXPOSE 3000
CMD ["node", "build"]
