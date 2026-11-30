# Builds and runs the local stdio MCP server in this repository
# (src/, compiled to dist/index.js). It calls the ZillAPI REST API at
# https://api.zillapi.com/v1 with the key in ZILLAPI_API_KEY, which is set
# at run time and never stored in the image:
#
#   docker build -t zillapi-mcp .
#   docker run -i --rm -e ZILLAPI_API_KEY zillapi-mcp
#
# tools/list works without a key; tool calls need one.
FROM node:22.23.4-alpine AS build
WORKDIR /app
COPY package.json package-lock.json tsconfig.json ./
RUN npm ci --ignore-scripts
COPY src ./src
RUN npm run build

FROM node:22.23.4-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force
COPY --from=build /app/dist ./dist
USER node
CMD ["node", "dist/index.js"]
