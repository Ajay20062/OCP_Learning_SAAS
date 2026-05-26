## Multi-stage build: build frontend then run server
FROM node:18-alpine AS builder
WORKDIR /app

# copy root frontend
COPY package*.json ./
COPY vite.config.js .
COPY src ./src
COPY index.html ./
RUN npm install
RUN npm run build

FROM node:18-alpine AS server
WORKDIR /app
COPY server/package*.json ./server/
COPY server ./server
COPY --from=builder /app/dist ./dist
WORKDIR /app/server
RUN npm install --production
ENV NODE_ENV=production
EXPOSE 5000
CMD ["node", "index.js"]
