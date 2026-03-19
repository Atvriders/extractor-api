FROM node:20-alpine

# better-sqlite3 needs build tools
RUN apk add --no-cache python3 make g++

WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev

COPY index.js ./

RUN mkdir -p /app/data

ENV DB_PATH=/app/data/saves.db
ENV PORT=4000

EXPOSE 4000
CMD ["node", "index.js"]
