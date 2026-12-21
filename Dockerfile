FROM node:20-alpine
WORKDIR /app

# Install dependencies first for better layer caching
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# App source (content, themes, admin, lib, routes, server)
COPY . .

ENV PORT=3000
ENV NODE_ENV=production
EXPOSE 3000

# Starts the admin panel (/admin) and static preview (/).
# The first start also builds public/ if it is missing.
CMD ["node", "server.js"]
