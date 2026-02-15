#!/bin/bash

# Cricket Tournament App - Local Setup Script
# This script automates the local development environment setup

set -e  # Exit on error

echo "🏏 Cricket Tournament App - Local Setup"
echo "========================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Print colored message
print_success() {
    echo -e "${GREEN}✓${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

# 1. Check prerequisites
echo "Step 1: Checking prerequisites..."
echo ""

if ! command_exists node; then
    print_error "Node.js is not installed. Please install Node.js 18+ from https://nodejs.org/"
    exit 1
fi
print_success "Node.js found: $(node --version)"

if ! command_exists pnpm; then
    print_warning "pnpm not found. Installing..."
    npm install -g pnpm
fi
print_success "pnpm found: $(pnpm --version)"

if ! command_exists psql; then
    print_error "PostgreSQL is not installed. Please install from https://www.postgresql.org/download/"
    exit 1
fi
print_success "PostgreSQL found"

if ! command_exists git; then
    print_error "Git is not installed"
    exit 1
fi
print_success "Git found"

echo ""

# 2. Install dependencies
echo "Step 2: Installing dependencies..."
echo ""

pnpm install
print_success "Dependencies installed"
echo ""

# 3. Setup database
echo "Step 3: Setting up database..."
echo ""

DB_NAME="cricket_tournament"
DB_USER="cricket"
DB_PASSWORD="cricket123"

# Check if database exists
if psql -lqt | cut -d \| -f 1 | grep -qw $DB_NAME; then
    print_warning "Database '$DB_NAME' already exists"
    read -p "Do you want to drop and recreate it? (y/N) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        dropdb $DB_NAME 2>/dev/null || true
        print_success "Dropped existing database"
        createdb $DB_NAME
        print_success "Created database: $DB_NAME"
    fi
else
    createdb $DB_NAME
    print_success "Created database: $DB_NAME"
fi

# Create user if doesn't exist
psql postgres -tc "SELECT 1 FROM pg_user WHERE usename = '$DB_USER'" | grep -q 1 || \
    psql postgres -c "CREATE USER $DB_USER WITH PASSWORD '$DB_PASSWORD';"

psql postgres -c "GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;"
print_success "Database user configured"

echo ""

# 4. Setup API environment
echo "Step 4: Configuring API..."
echo ""

cd apps/api

if [ ! -f .env.local ]; then
    cat > .env.local << EOF
DATABASE_URL=postgresql://$DB_USER:$DB_PASSWORD@localhost:5432/$DB_NAME
JWT_SECRET=$(openssl rand -base64 32)
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
NODE_ENV=development
PORT=3000
EOF
    print_success "Created .env.local"
else
    print_warning ".env.local already exists (skipping)"
fi

cd ../..
echo ""

# 5. Setup mobile environment
echo "Step 5: Configuring mobile app..."
echo ""

cd apps/mobile

if [ ! -f .env.local ]; then
    cat > .env.local << EOF
API_URL=http://localhost:3000/api/v1
WS_URL=http://localhost:3000
NODE_ENV=development
EOF
    print_success "Created .env.local"
else
    print_warning ".env.local already exists (skipping)"
fi

cd ../..
echo ""

# 6. Run tests
echo "Step 6: Running tests..."
echo ""

read -p "Do you want to run tests now? (Y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Nn]$ ]]; then
    cd apps/mobile
    pnpm test --passWithNoTests
    print_success "Tests completed"
    cd ../..
else
    print_warning "Skipped tests"
fi

echo ""
echo "========================================"
echo -e "${GREEN}✓ Setup Complete!${NC}"
echo "========================================"
echo ""
echo "Next steps:"
echo ""
echo "1. Start the API server:"
echo "   cd apps/api && pnpm dev"
echo ""
echo "2. Start the mobile app (in a new terminal):"
echo "   cd apps/mobile && pnpm start"
echo ""
echo "3. Open the app:"
echo "   - Press 'a' for Android emulator"
echo "   - Press 'i' for iOS simulator"
echo "   - Scan QR code with Expo Go app"
echo ""
echo "4. View API documentation:"
echo "   http://localhost:3000/api/docs"
echo ""
echo "For detailed instructions, see docs/LOCAL_SETUP.md"
echo ""
