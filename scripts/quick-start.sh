#!/bin/bash

# Quick start script - minimal setup
# Use this for the fastest setup experience

set -e

echo "🚀 Docker Admin - Quick Start"
echo "=============================="
echo ""

# Check Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed or not running"
    exit 1
fi

# Check Docker Compose
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed"
    exit 1
fi

# Step 1: Create .env if not exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env

    # Simple random passwords (basic version)
    DB_PASS=$(LC_ALL=C tr -dc 'A-Za-z0-9' < /dev/urandom | head -c 16)
    JWT_SEC=$(LC_ALL=C tr -dc 'A-Za-z0-9' < /dev/urandom | head -c 32)
    JWT_REF=$(LC_ALL=C tr -dc 'A-Za-z0-9' < /dev/urandom | head -c 32)

    # Update all password fields
    sed -i.bak "s/POSTGRES_PASSWORD=.*/POSTGRES_PASSWORD=$DB_PASS/" .env
    sed -i.bak "s/DB_PASSWORD=.*/DB_PASSWORD=$DB_PASS/" .env
    sed -i.bak "s|DATABASE_URL=.*|DATABASE_URL=postgresql://dockeradmin:$DB_PASS@postgres:5432/dockeradmin?schema=public|" .env
    sed -i.bak "s/JWT_SECRET=.*/JWT_SECRET=$JWT_SEC/" .env
    sed -i.bak "s/JWT_REFRESH_SECRET=.*/JWT_REFRESH_SECRET=$JWT_REF/" .env
    rm -f .env.bak

    echo "✅ .env file created with random passwords"
else
    echo "✅ .env file already exists"
fi

# Step 2: Create directories
echo "📁 Creating data directories..."
mkdir -p data/postgres data/redis logs/backend logs/nginx

# Step 3: Start services
echo "🐳 Starting Docker services..."
docker-compose up -d

echo ""
echo "⏳ Waiting for services to start (30 seconds)..."
sleep 30

# Step 4: Run migrations
echo "🗄️  Running database migrations..."
docker-compose exec -T backend npm run prisma:generate 2>/dev/null || {
    echo "⚠️  Waiting for backend dependencies to install..."
    sleep 30
    docker-compose exec -T backend npm run prisma:generate
}

docker-compose exec -T backend npm run prisma:migrate 2>/dev/null || {
    echo "⚠️  Migration will be retried..."
    sleep 10
    docker-compose exec -T backend npm run prisma:migrate || echo "⚠️  Migration can be run later"
}

echo ""
echo "✅ Setup Complete!"
echo ""
echo "🌐 Access Points:"
echo "   Frontend:  http://localhost:3000"
echo "   Backend:   http://localhost:5001/api/v1"
echo "   Health:    http://localhost:5001/health"
echo ""
echo "📝 Next Steps:"
echo "   1. Create a user:"
echo "      curl -X POST http://localhost:5001/api/v1/auth/register \\"
echo "           -H 'Content-Type: application/json' \\"
echo "           -d '{\"username\":\"admin\",\"email\":\"admin@example.com\",\"password\":\"SecurePass123\"}'"
echo ""
echo "   2. View logs:"
echo "      docker-compose logs -f"
echo ""
