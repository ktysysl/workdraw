FROM node:22-alpine
WORKDIR /app
COPY package.json server.mjs worker.mjs ./
ENV NODE_ENV=production PORT=8080 DATA_DIR=/data
EXPOSE 8080
CMD ["node", "server.mjs"]
