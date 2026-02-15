# Local Development & Testing Guide

## Prerequisites

### Required Software
- **Node.js**: v18+ ([Download](https://nodejs.org/))
- **pnpm**: v8+ (Install: `npm install -g pnpm`)
- **PostgreSQL**: v14+ ([Download](https://www.postgresql.org/download/))
- **Git**: Latest version
- **Expo CLI**: `npm install -g @expo/cli`

### For Mobile Testing
- **iOS**: Xcode 14+ (macOS only)
- **Android**: Android Studio with SDK 33+
- **Physical Device**: Expo Go app installed ([iOS](https://apps.apple.com/app/expo-go/id982107779) | [Android](https://play.google.com/store/apps/details?id=host.exp.exponent))

---

## Quick Start (5 Minutes)

```bash
# 1. Clone and install
cd cricket-tournament-app
pnpm install

# 2. Setup database
createdb cricket_tournament

# 3. Start backend API
cd apps/api
cp .env.example .env.local
pnpm dev

# 4. Start mobile app (new terminal)
cd apps/mobile
pnpm start
```

---

## Detailed Setup

### 1. Database Setup

#### Create Database
```bash
# Create PostgreSQL database
createdb cricket_tournament

# Or using psql
psql postgres
CREATE DATABASE cricket_tournament;
CREATE USER cricket WITH PASSWORD 'cricket123';
GRANT ALL PRIVILEGES ON DATABASE cricket_tournament TO cricket;
\q
```

#### Configure Connection
Create `apps/api/.env.local`:
```env
DATABASE_URL=postgresql://cricket:cricket123@localhost:5432/cricket_tournament
JWT_SECRET=your-super-secret-key-change-in-production
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
NODE_ENV=development
PORT=3000
```

### 2. Backend API Setup

```bash
cd apps/api

# Install dependencies
pnpm install

# Run migrations
pnpm typeorm migration:run

# Start development server
pnpm dev

# API will be available at: http://localhost:3000
```

#### Verify API is Running
```bash
# Health check
curl http://localhost:3000/api/v1/health

# Expected response:
# {"status":"ok","timestamp":"2026-02-15T..."}
```

#### View API Documentation
Open browser: http://localhost:3000/api/docs (Swagger UI)

### 3. Mobile App Setup

```bash
cd apps/mobile

# Install dependencies
pnpm install

# Start Expo development server
pnpm start

# Options will appear:
# › Press a │ open Android
# › Press i │ open iOS simulator
# › Press w │ open web
# › Press r │ reload app
```

#### Running on Physical Device

1. **Install Expo Go** on your phone
2. **Scan QR code** shown in terminal
3. App will load on your device

#### Running on Simulator/Emulator

**iOS Simulator (macOS only)**:
```bash
pnpm ios
# Or press 'i' in Expo terminal
```

**Android Emulator**:
```bash
pnpm android
# Or press 'a' in Expo terminal
```

---

## Testing the Application

### Run All Tests

```bash
# Root directory - run all tests
pnpm test

# API tests only
cd apps/api
pnpm test

# Mobile tests only
cd apps/mobile
pnpm test
```

### Run Specific Test Suites

```bash
cd apps/mobile

# Auth tests
pnpm test e2e/auth.test.tsx

# Scoring tests
pnpm test e2e/scoring.test.tsx

# Tournament tests
pnpm test e2e/tournament.test.tsx

# Integration tests
pnpm test e2e/integration.test.tsx
```

### Run with Coverage

```bash
cd apps/mobile
pnpm test --coverage

# Coverage report will be in coverage/lcov-report/index.html
open coverage/lcov-report/index.html
```

### Watch Mode (for development)

```bash
pnpm test --watch
```

---

## Manual Testing Workflows

### 1. Test Authentication Flow

#### Register New User
```bash
# Using curl
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!",
    "firstName": "Test",
    "lastName": "User"
  }'
```

#### Login
```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!"
  }'
```

Save the `accessToken` from response for authenticated requests.

#### On Mobile App
1. Launch app on device/simulator
2. Tap "Register" on login screen
3. Fill in details and submit
4. Should navigate to dashboard
5. Logout and login again to test persistence

### 2. Test Tournament Creation

#### API
```bash
# Use token from login
export TOKEN="your-access-token"

curl -X POST http://localhost:3000/api/v1/tournaments \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Summer League 2026",
    "format": "T20",
    "startDate": "2026-06-01",
    "endDate": "2026-06-30",
    "location": "Mumbai"
  }'
```

#### On Mobile App
1. Navigate to Admin → Create Tournament
2. Fill tournament details
3. Add at least 2 teams
4. Review and create
5. Verify tournament appears in list

### 3. Test Live Scoring

#### On Mobile App
1. Navigate to Scoring tab
2. Select a match
3. Complete toss (select team and decision)
4. Select playing XI (11 players)
5. Start scoring:
   - Tap run buttons (0, 1, 2, 3, 4, 6)
   - Test extras (WD, NB, B, LB)
   - Test wicket modal
   - Test wagon wheel zones

### 4. Test Offline Mode

1. **Enable Airplane Mode** on device
2. Create a tournament offline
3. Add teams
4. Create matches
5. Notice "Offline" indicator
6. **Disable Airplane Mode**
7. App should auto-sync
8. Check server for synced data

### 5. Test Push Notifications

#### Setup
1. Run app on physical device (not simulator)
2. Accept notification permissions
3. Device token will be registered

#### Test Notifications
```bash
# Send test notification via API
curl -X POST http://localhost:3000/api/v1/notifications/send \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Match Started",
    "body": "Team A vs Team B is now live!",
    "data": {
      "type": "match_start",
      "matchId": "match-id"
    }
  }'
```

### 6. Test WebSocket Real-time Updates

1. Open app on **two devices** (or simulator + device)
2. Both join same match
3. Score update on Device 1
4. Verify Device 2 receives update in real-time

---

## Database Inspection

### View Data
```bash
# Connect to database
psql cricket_tournament

# List all tables
\dt

# View tournaments
SELECT * FROM tournaments;

# View matches
SELECT * FROM matches;

# View users
SELECT id, email, first_name, role FROM users;

# Exit
\q
```

### Reset Database
```bash
# Drop and recreate
dropdb cricket_tournament
createdb cricket_tournament

# Run migrations again
cd apps/api
pnpm typeorm migration:run
```

---

## Troubleshooting

### Port Already in Use
```bash
# Find process using port 3000
lsof -i :3000

# Kill process
kill -9 <PID>

# Or use different port
PORT=3001 pnpm dev
```

### Database Connection Error
```bash
# Check PostgreSQL is running
pg_isready

# Start PostgreSQL (macOS with Homebrew)
brew services start postgresql@14

# Check connection
psql -U cricket -d cricket_tournament
```

### Expo Metro Bundler Issues
```bash
# Clear cache
cd apps/mobile
npx expo start --clear

# Or
rm -rf node_modules/.cache
```

### iOS Build Issues
```bash
cd apps/mobile/ios
pod install
cd ..
pnpm ios
```

### Android Build Issues
```bash
cd apps/mobile/android
./gradlew clean
cd ..
pnpm android
```

### TypeScript Errors
```bash
# Rebuild TypeScript
pnpm build

# Or just check types
pnpm type-check
```

---

## Development Tips

### Hot Reload
- **API**: Auto-restarts on file changes (NestJS watch mode)
- **Mobile**: Fast refresh enabled (shake device → reload)

### Debugging

#### API Debugging
```bash
# Enable debug logs
DEBUG=* pnpm dev

# Or use VS Code debugger
# Add breakpoint → F5 → Debug
```

#### Mobile Debugging
```bash
# React Native Debugger
# Install: brew install --cask react-native-debugger

# Enable in-app menu (shake device)
# Select "Debug" → Opens Chrome DevTools
```

### Logging

#### API Logs
```typescript
// Add in controller/service
this.logger.debug('Debug message');
this.logger.log('Info message');
this.logger.warn('Warning message');
this.logger.error('Error message');
```

#### Mobile Logs
```typescript
// Use console for development
console.log('[ComponentName] Debug info');

// View logs
# iOS: cmd+D → Debug → Open React Native Debugger
# Android: adb logcat *:S ReactNative:V ReactNativeJS:V
```

---

## Performance Testing

### Load Testing API
```bash
# Install Apache Bench
brew install httpd

# Test endpoint
ab -n 1000 -c 10 http://localhost:3000/api/v1/tournaments

# -n: number of requests
# -c: concurrent requests
```

### Mobile Performance
```bash
# Enable Performance Monitor
# Shake device → "Perf Monitor"
# Shows FPS, memory usage, etc.
```

---

## Production Build Testing

### API Production Build
```bash
cd apps/api
pnpm build
NODE_ENV=production node dist/main.js
```

### Mobile Production Build

#### iOS
```bash
cd apps/mobile
eas build --platform ios --profile production
```

#### Android
```bash
eas build --platform android --profile production
```

---

## Useful Commands

```bash
# Install all dependencies
pnpm install

# Run linter
pnpm lint

# Format code
pnpm format

# Type check
pnpm type-check

# Clean all
pnpm clean

# Rebuild all
pnpm clean && pnpm install && pnpm build
```

---

## Next Steps

1. ✅ Setup complete → Start testing features
2. ✅ Tests passing → Deploy to staging
3. ✅ Staging verified → Deploy to production

## Support

- **Documentation**: See `/docs` directory
- **API Docs**: http://localhost:3000/api/docs
- **Issues**: Check troubleshooting section above
