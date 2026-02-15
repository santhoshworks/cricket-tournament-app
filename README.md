# Cricket Tournament App 🏏

A comprehensive white-label cricket tournament management system with real-time scoring, offline support, and mobile-first design.

## Features

- 🏆 **Tournament Management**: Create and manage cricket tournaments
- 📊 **Live Scoring**: Real-time ball-by-ball scoring with WebSocket updates
- 📱 **Mobile First**: React Native app with Expo for iOS and Android
- 🔄 **Offline Support**: Queue-based sync with conflict resolution
- 🔔 **Push Notifications**: FCM integration for match updates
- 👥 **White-Label**: Multi-tenant organization support
- 📈 **Analytics**: Match statistics and player performance charts
- 🎯 **Wagon Wheel**: Visual shot direction tracking

## Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- pnpm 8+
- Expo CLI

### Automated Setup (Recommended)

```bash
# Clone repository
git clone <repository-url>
cd cricket-tournament-app

# Run setup script
./scripts/setup-local.sh
```

The script will:
- ✅ Check prerequisites
- ✅ Install dependencies
- ✅ Setup PostgreSQL database
- ✅ Configure environment files
- ✅ Run tests

### Manual Setup

See [docs/LOCAL_SETUP.md](docs/LOCAL_SETUP.md) for detailed instructions.

### Start Development

```bash
# Terminal 1: Start API
cd apps/api
pnpm dev

# Terminal 2: Start Mobile App
cd apps/mobile
pnpm start
```

## Project Structure

```
cricket-tournament-app/
├── apps/
│   ├── api/                # NestJS backend API
│   │   ├── src/
│   │   │   ├── auth/       # JWT authentication
│   │   │   ├── tournaments/
│   │   │   ├── matches/
│   │   │   └── database/
│   │   └── test/
│   │
│   └── mobile/             # React Native + Expo app
│       ├── app/            # Expo Router screens
│       ├── src/
│       │   ├── components/ # 14 reusable components
│       │   ├── services/   # API, WebSocket, Sync, Notifications
│       │   ├── store/      # Zustand state management
│       │   ├── database/   # WatermelonDB models
│       │   ├── hooks/      # Custom React hooks
│       │   └── theme/      # White-label theming
│       └── e2e/            # E2E tests
│
├── packages/
│   └── shared-types/       # Shared TypeScript types
│
├── docs/
│   ├── api/                # API documentation
│   │   ├── openapi.yaml    # OpenAPI 3.0 spec
│   │   └── README.md
│   ├── LOCAL_SETUP.md      # Setup guide
│   └── TESTING.md          # Testing guide
│
└── scripts/
    └── setup-local.sh      # Automated setup
```

## Technology Stack

### Backend
- **Framework**: NestJS
- **Database**: PostgreSQL + TypeORM
- **Auth**: JWT with refresh tokens
- **Real-time**: Socket.IO WebSocket
- **API Docs**: Swagger/OpenAPI

### Mobile
- **Framework**: React Native 0.73 + Expo 50
- **Language**: TypeScript 5.3
- **Navigation**: Expo Router (file-based)
- **State**: Zustand with persistence
- **Database**: WatermelonDB + SQLite
- **API**: Axios with interceptors
- **Charts**: React Native Chart Kit
- **Notifications**: Expo Notifications + FCM

### Testing
- **Framework**: Jest + React Native Testing Library
- **E2E Tests**: 54+ test cases
- **Coverage**: 80%+ target

## Development

### Run Tests

```bash
# All tests
pnpm test

# Mobile tests only
cd apps/mobile && pnpm test

# API tests only
cd apps/api && pnpm test

# With coverage
pnpm test --coverage

# Watch mode
pnpm test --watch
```

### Linting

```bash
pnpm lint
pnpm lint:fix
```

### Type Checking

```bash
pnpm type-check
```

## API Documentation

Once the API is running, visit:
- **Swagger UI**: http://localhost:3000/api/docs
- **OpenAPI Spec**: [docs/api/openapi.yaml](docs/api/openapi.yaml)
- **API Guide**: [docs/api/README.md](docs/api/README.md)

## Testing Guide

See [docs/TESTING.md](docs/TESTING.md) for:
- Test suites overview (54+ test cases)
- Running tests
- Writing new tests
- Coverage reports
- CI/CD integration

## Key Components

### Mobile App (14 Components)

1. **Core UI**: Input, Button
2. **Cricket**: MatchCard, Scorecard, ScoringControls, PlayerSelector
3. **Scoring**: WicketModal, WagonWheel
4. **Analytics**: MatchStats, PlayerStats
5. **Admin**: TournamentForm, TeamManager
6. **Sync**: SyncStatus, ConflictResolverModal, NotificationSettings

### Services (6 Services)

1. **API Client**: Axios with JWT interceptors
2. **WebSocket**: Socket.IO real-time updates
3. **Sync Service**: Offline queue with retry (3 attempts)
4. **Notification Service**: FCM push notifications
5. **Conflict Resolver**: 4 resolution strategies
6. **Notification Handlers**: 5 event types

### Database Models (4 Models)

1. **Tournament**: Format, dates, status
2. **Team**: Name, logo, tournament relation
3. **Match**: Teams, scores, status, toss
4. **SyncQueue**: Entity, action, retry tracking

## Features in Detail

### Live Scoring
- Ball-by-ball scoring interface
- Runs (0-6), extras (WD, NB, B, LB)
- Wicket modal with 7 dismissal types
- Wagon wheel with 8 field zones
- Real-time WebSocket updates
- Partnership tracking

### Offline Support
- WatermelonDB local storage
- Queue-based sync with retry logic
- 4 conflict resolution strategies:
  - Last-write-wins (default)
  - Server-wins
  - Client-wins
  - Manual resolution

### Push Notifications
- 5 notification types:
  - Match start
  - Score updates (boundaries/milestones)
  - Wickets
  - Match end
  - Tournament start
- Deep linking to screens
- User preference management
- Badge count tracking

### Analytics
- Match statistics (run distribution, partnerships)
- Player performance (recent form, strike rate trends)
- Format-wise averages
- Interactive charts

## Environment Variables

### API (.env.local)
```env
DATABASE_URL=postgresql://cricket:cricket123@localhost:5432/cricket_tournament
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
NODE_ENV=development
PORT=3000
```

### Mobile (.env.local)
```env
API_URL=http://localhost:3000/api/v1
WS_URL=http://localhost:3000
NODE_ENV=development
```

## Deployment

### API (Production)
```bash
cd apps/api
pnpm build
NODE_ENV=production node dist/main.js
```

### Mobile (Production)

**iOS**:
```bash
cd apps/mobile
eas build --platform ios --profile production
```

**Android**:
```bash
eas build --platform android --profile production
```

## Troubleshooting

See [docs/LOCAL_SETUP.md#troubleshooting](docs/LOCAL_SETUP.md#troubleshooting) for:
- Port conflicts
- Database connection issues
- Metro bundler problems
- Build errors
- Common fixes

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## License

MIT License - see LICENSE file for details

## Support

- **Documentation**: See `/docs` directory
- **API Docs**: http://localhost:3000/api/docs
- **Setup Guide**: [docs/LOCAL_SETUP.md](docs/LOCAL_SETUP.md)
- **Testing Guide**: [docs/TESTING.md](docs/TESTING.md)

---

Built with ❤️ using React Native, NestJS, and PostgreSQL
