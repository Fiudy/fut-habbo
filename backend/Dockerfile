FROM node:24-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts
COPY backend/ ./backend/
ENV NODE_ENV=production PORT=3000
USER node
EXPOSE 3000
CMD ["node", "backend/server.js"]
