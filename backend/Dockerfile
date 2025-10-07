FROM node:18-alpine

WORKDIR /app

# Install build dependencies with retry
RUN apk update && apk add --no-cache \
    python3 \
    make \
    g++ \
    openssl \
    || (sleep 5 && apk update && apk add --no-cache python3 make g++ openssl)

# Copy package files
COPY package*.json ./

# Install all dependencies (including devDependencies for build)
RUN npm ci

# Copy prisma schema
COPY prisma ./prisma/

# Generate Prisma Client with OpenSSL 3.0 target
RUN npx prisma generate

# No need to set PRISMA_QUERY_ENGINE_LIBRARY - Prisma will auto-detect the correct binary

# Copy source code
COPY . .

# Build TypeScript
RUN npm run build

# Remove devDependencies to reduce image size
RUN npm prune --production

# Expose port
EXPOSE 5001

# Start server
CMD ["npm", "start"]
