FROM node:18-alpine AS server
WORKDIR /app
COPY server/package*.json ./server/
COPY server ./server
COPY frontend ./frontend
WORKDIR /app/server
RUN npm install --production
ENV NODE_ENV=production
EXPOSE 5000
CMD ["node", "index.js"]
