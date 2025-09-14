# Use Node.js LTS version
FROM node:20-alpine AS builder

WORKDIR /app

# Install system dependencies for native builds
RUN apk add --no-cache python3 make g++ && rm -rf /var/cache/apk/*
RUN npm install -g typescript

# Install all dependencies (including dev) and build
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM node:20-alpine AS runner

WORKDIR /app

# Only install production deps
COPY package*.json ./
RUN npm install --omit=dev && rm -rf /root/.npm

# Copy built artifacts
COPY --from=builder /app/dist ./dist

# Create logs directory
RUN mkdir -p logs

# Create non-root user
RUN addgroup -g 1001 -S nodejs && adduser -S mcpserver -u 1001
RUN chown -R mcpserver:nodejs /app
USER mcpserver

EXPOSE 3001

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3001/health || exit 1

CMD ["node", "dist/server.js"]
