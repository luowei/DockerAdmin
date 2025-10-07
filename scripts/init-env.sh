#!/bin/bash

# Simple script to create .env file with random secrets
# This is separated from main setup to avoid complexity

set -e

echo "🔐 Generating .env file with random secrets..."

if [ -f .env ]; then
    echo "⚠️  .env file already exists!"
    read -p "Do you want to overwrite it? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Aborted."
        exit 0
    fi
fi

# Copy template
cp .env.example .env

# Generate secrets using hex (safe for all shells)
JWT_SECRET=$(openssl rand -hex 32)
JWT_REFRESH_SECRET=$(openssl rand -hex 32)
DB_PASSWORD=$(openssl rand -hex 16)
REDIS_PASSWORD=$(openssl rand -hex 16)

echo "Generated secrets:"
echo "  JWT_SECRET: ${JWT_SECRET:0:20}..."
echo "  JWT_REFRESH_SECRET: ${JWT_REFRESH_SECRET:0:20}..."
echo "  DB_PASSWORD: ${DB_PASSWORD:0:10}..."
echo "  REDIS_PASSWORD: ${REDIS_PASSWORD:0:10}..."

# Use Perl for cross-platform compatibility (both macOS and Linux have it)
perl -pi -e "s/JWT_SECRET=.*/JWT_SECRET=$ENV{JWT_SECRET}/" .env
perl -pi -e "s/JWT_REFRESH_SECRET=.*/JWT_REFRESH_SECRET=$ENV{JWT_REFRESH_SECRET}/" .env
perl -pi -e "s/DB_PASSWORD=.*/DB_PASSWORD=$ENV{DB_PASSWORD}/" .env
perl -pi -e "s/REDIS_PASSWORD=.*/REDIS_PASSWORD=$ENV{REDIS_PASSWORD}/" .env

echo "✅ .env file created successfully!"
echo ""
echo "📝 File location: .env"
echo "⚠️  Keep this file secure and never commit it to version control!"
