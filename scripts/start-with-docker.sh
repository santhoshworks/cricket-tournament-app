#!/bin/bash

# Cricket Tournament App - Start with Docker Script

set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🏏 Cricket Tournament App - Docker Setup${NC}"
echo "==========================================="
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo -e "${YELLOW}⚠ Docker is not running. Please start Docker Desktop first.${NC}"
    exit 1
fi

echo -e "${GREEN}✓${NC} Docker is running"
echo ""

# Step 1: Start Docker Compose
echo "Step 1: Starting PostgreSQL with Docker Compose..."
docker compose up -d

echo ""
echo -e "${GREEN}✓${NC} Docker containers starting..."
echo ""

# Step 2: Wait for PostgreSQL to be ready
echo "Step 2: Waiting for PostgreSQL to be ready..."
echo -n "Checking connection"

max_attempts=30
attempt=0

while [ $attempt -lt $max_attempts ]; do
    if docker exec cricket-postgres pg_isready -U cricket -d cricket_tournament > /dev/null 2>&1; then
        echo ""
        echo -e "${GREEN}✓${NC} PostgreSQL is ready!"
        break
    fi
    echo -n "."
    sleep 2
    attempt=$((attempt + 1))
done

if [ $attempt -eq $max_attempts ]; then
    echo ""
    echo -e "${YELLOW}⚠ PostgreSQL took too long to start. Please check Docker logs:${NC}"
    echo "   docker compose logs postgres"
    exit 1
fi

echo ""

# Step 3: Install dependencies
echo "Step 3: Installing dependencies..."
if [ ! -d "node_modules" ]; then
    pnpm install
    echo -e "${GREEN}✓${NC} Dependencies installed"
else
    echo -e "${GREEN}✓${NC} Dependencies already installed"
fi
echo ""

# Step 4: Seed database
echo "Step 4: Seeding database with sample data..."
cd apps/api
pnpm db:seed
cd ../..

echo ""
echo "==========================================="
echo -e "${GREEN}✓ Setup Complete!${NC}"
echo "==========================================="
echo ""
echo "🎯 Next steps:"
echo ""
echo "1. Start the API (Terminal 1):"
echo "   cd apps/api && pnpm dev"
echo ""
echo "2. Start the Mobile App (Terminal 2):"
echo "   cd apps/mobile && pnpm start"
echo ""
echo "3. Access services:"
echo "   • API: http://localhost:3000"
echo "   • API Docs: http://localhost:3000/api/docs"
echo "   • pgAdmin: http://localhost:5050"
echo "     (Login: admin@cricket.com / admin123)"
echo ""
echo "4. Test account:"
echo "   Email: admin@cricket.com"
echo "   Password: Cricket123!"
echo ""
echo "📚 For more info, see QUICKSTART.md"
echo ""
