#!/bin/bash

# Test if .env file has all required variables

echo "🔍 Checking .env file configuration..."
echo ""

if [ ! -f .env ]; then
    echo "❌ .env file not found!"
    echo "   Run: cp .env.example .env"
    exit 1
fi

echo "✅ .env file exists"
echo ""

# Required variables
REQUIRED_VARS=(
    "NODE_ENV"
    "BACKEND_PORT"
    "POSTGRES_DB"
    "POSTGRES_USER"
    "POSTGRES_PASSWORD"
    "DATABASE_URL"
    "REDIS_URL"
    "JWT_SECRET"
    "JWT_REFRESH_SECRET"
    "CORS_ORIGIN"
)

MISSING=0

for VAR in "${REQUIRED_VARS[@]}"; do
    if grep -q "^${VAR}=" .env; then
        VALUE=$(grep "^${VAR}=" .env | cut -d '=' -f 2-)
        if [ -z "$VALUE" ] && [ "$VAR" != "REDIS_PASSWORD" ]; then
            echo "⚠️  $VAR is set but empty"
            MISSING=$((MISSING + 1))
        else
            echo "✅ $VAR is set"
        fi
    else
        echo "❌ $VAR is missing"
        MISSING=$((MISSING + 1))
    fi
done

echo ""

if [ $MISSING -gt 0 ]; then
    echo "❌ Found $MISSING issues. Please update your .env file."
    echo ""
    echo "Quick fix:"
    echo "  cp .env.example .env"
    echo "  # Then edit .env to set the values"
    exit 1
else
    echo "✅ All required variables are set!"
    echo ""
    echo "Your .env configuration looks good. You can start the services:"
    echo "  docker-compose up -d"
fi
