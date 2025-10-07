#!/bin/bash

set -e

echo "🚀 Docker Admin - Setup Script"
echo "================================"

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if .env exists
if [ ! -f .env ]; then
    echo -e "${YELLOW}Creating .env file from .env.example...${NC}"
    cp .env.example .env

    # Generate secrets (use hex to avoid special characters)
    JWT_SECRET=$(openssl rand -hex 32)
    JWT_REFRESH_SECRET=$(openssl rand -hex 32)
    DB_PASSWORD=$(openssl rand -hex 16)
    REDIS_PASSWORD=$(openssl rand -hex 16)

    # Update .env using different approach for macOS compatibility
    # Create temp file to avoid sed -i issues
    awk -v jwt="$JWT_SECRET" -v refresh="$JWT_REFRESH_SECRET" -v db="$DB_PASSWORD" -v redis="$REDIS_PASSWORD" '
    {
        if ($0 ~ /^JWT_SECRET=/) print "JWT_SECRET=" jwt
        else if ($0 ~ /^JWT_REFRESH_SECRET=/) print "JWT_REFRESH_SECRET=" refresh
        else if ($0 ~ /^DB_PASSWORD=/) print "DB_PASSWORD=" db
        else if ($0 ~ /^REDIS_PASSWORD=/) print "REDIS_PASSWORD=" redis
        else print $0
    }
    ' .env > .env.tmp && mv .env.tmp .env

    echo -e "${GREEN}✓ .env file created with random secrets${NC}"
else
    echo -e "${YELLOW}.env file already exists, skipping...${NC}"
fi

# Create necessary directories
echo -e "${YELLOW}Creating data directories...${NC}"
mkdir -p data/postgres data/redis logs/backend logs/nginx

echo -e "${GREEN}✓ Directories created${NC}"

# Start Docker services
echo -e "${YELLOW}Starting all Docker services...${NC}"
docker-compose up -d

echo -e "${GREEN}✓ All services started${NC}"

# Wait for databases to be ready
echo -e "${YELLOW}Waiting for databases to be ready...${NC}"
sleep 15

# Wait for backend to be ready
echo -e "${YELLOW}Waiting for backend service to be ready...${NC}"
echo -e "${YELLOW}Installing backend dependencies (this may take a while on first run)...${NC}"
sleep 10

# Run migrations
echo -e "${YELLOW}Running database migrations...${NC}"
docker-compose exec -T backend npm run prisma:generate 2>&1 || {
    echo -e "${YELLOW}Prisma generate failed, retrying after dependencies install...${NC}"
    sleep 20
    docker-compose exec -T backend npm run prisma:generate
}

docker-compose exec -T backend npm run prisma:migrate || {
    echo -e "${RED}⚠️  Database migration failed. You may need to run it manually:${NC}"
    echo -e "${YELLOW}   docker-compose exec backend npm run prisma:migrate${NC}"
}

echo -e "${GREEN}✓ Database setup complete${NC}"

echo ""
echo -e "${GREEN}✅ Setup complete!${NC}"
echo ""
echo "📝 Access points:"
echo "   - Frontend: http://localhost:3000"
echo "   - Backend API: http://localhost:5001/api/v1"
echo "   - API Health: http://localhost:5001/health"
echo ""
echo "⚠️  Note: Port changed from 5000 to 5001 (macOS ControlCenter conflict)"
echo ""
echo "👤 Create your first user:"
echo "   curl -X POST http://localhost:5001/api/v1/auth/register \\"
echo "     -H 'Content-Type: application/json' \\"
echo "     -d '{\"username\":\"admin\",\"email\":\"admin@example.com\",\"password\":\"password123\"}'"
echo ""
echo "📊 View logs:"
echo "   docker-compose logs -f"
echo ""
