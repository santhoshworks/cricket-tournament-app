# Cricket Tournament App - Design Document

**Date:** 2026-02-14
**Status:** Approved
**Author:** Claude Code + User Collaboration

---

## Executive Summary

A white-labelled cricket tournament management mobile app built with React Native (Expo) and NestJS, supporting multiple organizations with custom branding, real-time scoring, offline-first architecture, and comprehensive cricket statistics.

---

## Table of Contents

1. [Requirements Summary](#1-requirements-summary)
2. [Architecture Overview](#2-architecture-overview)
3. [Project Structure](#3-project-structure)
4. [Database Schema](#4-database-schema)
5. [API Design](#5-api-design)
6. [Mobile App Screens](#6-mobile-app-screens)
7. [Real-time & Offline Architecture](#7-real-time--offline-architecture)
8. [Docker Setup](#8-docker-setup)
9. [Testing Strategy](#9-testing-strategy)
10. [White-Label Configuration](#10-white-label-configuration)
11. [Admin Workflows](#11-admin-workflows)

---

## 1. Requirements Summary

### Target Audience
- Local cricket clubs
- Professional leagues

### Core Features
| Feature | Description |
|---------|-------------|
| White-labelling | Full theming (colors, logos, fonts, app name) per organization |
| Tournament Management | League, Knockout, League+Knockout formats with configurable overs |
| Team Management | Create teams, add players, manage rosters |
| Live Scoring | Tap-based quick scoring UI with ball-by-ball tracking |
| Player Profiles | Individual login, batting/bowling stats, match history |
| Dashboard | Live tournaments, recent matches, upcoming games |
| Toss | Animated coin flip with decision tracking |
| Analytics | Wagon wheel, Manhattan, Worm charts |
| Offline-First | Score locally, sync when online |
| Push Notifications | Wickets, milestones, match results |

### Technical Stack
| Layer | Technology |
|-------|------------|
| Mobile | React Native (Expo) |
| Backend | NestJS (Node.js + TypeScript) |
| Database | PostgreSQL (Redis-ready for future) |
| Real-time | Socket.IO WebSockets |
| Monorepo | Turborepo + pnpm |
| Containers | Docker + Docker Compose |
| Testing | Jest (95% coverage target) |

---

## 2. Architecture Overview

### System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      SHARED BACKEND                          │
│    (Single NestJS API, data isolated by org_id)             │
├─────────────────────────────────────────────────────────────┤
│  Org A (CricketClubX)  │  Org B (LeaguePro)  │  Org C (...) │
└─────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        ▼                     ▼                     ▼
   ┌─────────┐           ┌─────────┐           ┌─────────┐
   │ App A   │           │ App B   │           │ App C   │
   │ (Build) │           │ (Build) │           │ (Build) │
   └─────────┘           └─────────┘           └─────────┘
```

### Modular Monolith Approach
- Single deployable API with NestJS modules
- Shared TypeScript types across frontend/backend
- Business logic in pure TypeScript packages
- Easy to extract microservices later if needed

---

## 3. Project Structure

```
cricket-tournament-app/
├── apps/
│   ├── mobile/                    # React Native (Expo)
│   │   ├── src/
│   │   │   ├── app/              # Expo Router screens
│   │   │   ├── components/       # Screen-specific components
│   │   │   ├── features/         # Feature modules
│   │   │   ├── hooks/
│   │   │   ├── services/         # API clients, offline sync
│   │   │   ├── stores/           # Zustand state management
│   │   │   └── theme/            # White-label theming
│   │   └── white-label/          # Per-org configurations
│   │
│   └── api/                       # NestJS API
│       ├── src/
│       │   ├── modules/          # Feature modules (see below)
│       │   ├── common/           # Guards, decorators, filters
│       │   ├── database/         # TypeORM entities, migrations
│       │   └── websocket/        # Socket.IO gateway
│       ├── test/                 # E2E tests
│       └── Dockerfile
│
├── packages/
│   ├── shared-types/             # TypeScript interfaces
│   ├── ui-components/            # Shared React Native components
│   └── cricket-logic/            # Pure business logic
│
├── docker/
│   ├── docker-compose.yml
│   └── postgres/init.sql
│
├── docs/plans/
├── turbo.json
├── package.json
└── pnpm-workspace.yaml
```

### API Modules (17 total)

```
api/src/modules/
├── auth/                 # Authentication, JWT
├── users/                # User profiles, roles
├── organizations/        # White-label tenants, branding
├── tournaments/          # Tournament CRUD, formats, fixtures
├── matches/              # Match lifecycle, scheduling
├── scoring/              # Ball-by-ball, extras, super over
├── teams/                # Team management
├── players/              # Player profiles, stats
├── toss/                 # Coin flip, decision
├── notifications/        # Push notifications
├── websocket/            # Real-time updates
├── venues/               # Ground/venue management
├── officials/            # Umpires, scorers assignment
├── leaderboards/         # Tournament leaderboards
├── awards/               # Badges, achievements, MVP
├── invitations/          # Player/team invites
├── analytics/            # Wagon wheel, manhattan, worm
├── reports/              # Auto-generated match reports
└── commentary/           # Ball-by-ball commentary
```

---

## 4. Database Schema

### Entity Relationship Summary (26 Tables)

```
CORE (4):
├── organizations          # White-label tenants
├── users                  # Authentication & roles
├── refresh_tokens         # JWT token management
└── user_preferences       # User settings

TOURNAMENT (4):
├── tournaments            # Competition events
├── tournament_standings   # Points table & NRR
├── teams                  # Participating teams
└── invitations           # Team/player invites

PLAYERS & OFFICIALS (3):
├── players               # Player profiles
├── officials             # Umpires, scorers
└── device_tokens         # Push notification tokens

MATCH MANAGEMENT (4):
├── matches               # Individual games
├── tosses                # Toss results
├── match_officials       # Official assignments
└── playing_xi            # Selected 11 per match

SCORING (6):
├── innings               # Match innings with DLS
├── balls                 # Ball-by-ball with wagon wheel
├── batsman_innings       # Batting stats + retired hurt
├── bowler_innings        # Bowling figures
├── fall_of_wickets       # Partnership tracking
└── over_summary          # Over-by-over cache

CONTENT (3):
├── venues                # Match locations
├── commentary            # Ball-by-ball text
└── reports               # Generated reports

ENGAGEMENT (2):
├── leaderboards          # Tournament stats
└── awards                # MVP, best batsman, etc.
```

### Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| UUID primary keys | Distributed systems compatibility, TypeORM support |
| org_id on ALL tables | Multi-tenant isolation |
| JSONB for flexible fields | Branding, shot_direction, extras, settings |
| Composite indexes | org_id + frequently queried columns |
| ON DELETE strategies | CASCADE for children, RESTRICT for critical refs |
| created_at/updated_at | Automatic timestamp management |

### Critical Tables Detail

#### organizations
```sql
CREATE TABLE organizations (
    id UUID PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    branding JSONB DEFAULT '{}',
    settings JSONB DEFAULT '{}',
    subscription_tier VARCHAR(50) DEFAULT 'free',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

#### matches
```sql
CREATE TABLE matches (
    id UUID PRIMARY KEY,
    org_id UUID NOT NULL REFERENCES organizations(id),
    tournament_id UUID NOT NULL REFERENCES tournaments(id),
    team1_id UUID NOT NULL REFERENCES teams(id),
    team2_id UUID NOT NULL REFERENCES teams(id),
    venue_id UUID REFERENCES venues(id),
    scheduled_at TIMESTAMP NOT NULL,
    status VARCHAR(50) DEFAULT 'scheduled',
    -- scheduled, toss, live, completed, abandoned, cancelled
    has_super_over BOOLEAN DEFAULT false,
    is_dls_applied BOOLEAN DEFAULT false,
    winner_team_id UUID REFERENCES teams(id),
    win_margin_type VARCHAR(20), -- runs, wickets
    win_margin INTEGER,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

#### balls (Ball-by-ball scoring)
```sql
CREATE TABLE balls (
    id UUID PRIMARY KEY,
    innings_id UUID NOT NULL REFERENCES innings(id),
    over_number INTEGER NOT NULL,
    ball_number INTEGER NOT NULL,
    batsman_id UUID NOT NULL REFERENCES players(id),
    non_striker_id UUID NOT NULL REFERENCES players(id),
    bowler_id UUID NOT NULL REFERENCES players(id),
    runs_scored INTEGER DEFAULT 0,
    extras_type VARCHAR(20), -- wide, no_ball, bye, leg_bye
    extras_runs INTEGER DEFAULT 0,
    is_wicket BOOLEAN DEFAULT false,
    wicket_type VARCHAR(30),
    dismissed_batsman_id UUID REFERENCES players(id),
    is_boundary BOOLEAN DEFAULT false,
    is_six BOOLEAN DEFAULT false,
    shot_x DECIMAL(5,2), -- wagon wheel coordinates
    shot_y DECIMAL(5,2),
    powerplay_type VARCHAR(20),
    ball_sequence INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);
```

---

## 5. API Design

### REST Endpoints

```
/api/v1/

AUTH
├── POST   /auth/register
├── POST   /auth/login
├── POST   /auth/refresh
├── POST   /auth/logout
└── POST   /auth/forgot-password

TOURNAMENTS
├── GET    /tournaments
├── POST   /tournaments
├── GET    /tournaments/:id
├── PATCH  /tournaments/:id
├── GET    /tournaments/:id/standings
├── GET    /tournaments/:id/fixtures
├── POST   /tournaments/:id/fixtures/generate
└── GET    /tournaments/:id/leaderboards

MATCHES
├── GET    /matches
├── GET    /matches/live
├── GET    /matches/recent
├── GET    /matches/upcoming
├── GET    /matches/:id
├── POST   /matches/:id/toss
├── POST   /matches/:id/start
├── POST   /matches/:id/end
├── POST   /matches/:id/abandon
└── GET    /matches/:id/scorecard

SCORING
├── GET    /matches/:id/innings/:inningsNumber
├── POST   /matches/:id/innings
├── POST   /innings/:id/balls
├── PATCH  /balls/:id
├── POST   /innings/:id/end
├── POST   /innings/:id/retire-batsman
└── GET    /innings/:id/wagon-wheel

ANALYTICS
├── GET    /matches/:id/analytics/manhattan
├── GET    /matches/:id/analytics/worm
└── GET    /matches/:id/analytics/partnerships
```

### Response Format

```json
{
  "data": { ... },
  "meta": {
    "timestamp": "2026-02-14T10:30:00Z",
    "requestId": "abc-123"
  }
}
```

### Pagination

```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 145,
    "totalPages": 8
  }
}
```

### WebSocket Events

```
CLIENT -> SERVER:
├── join:match {matchId}
├── leave:match {matchId}
└── ping

SERVER -> CLIENT:
├── ball:update {ball, innings}
├── wicket {wicket, batsman}
├── over:complete {over, bowler}
├── innings:complete {innings}
├── match:complete {result}
└── toss:result {toss}
```

---

## 6. Mobile App Screens

### Navigation Structure

```
(auth)/
├── login
├── register
├── forgot-password
└── verify-email

(tabs)/
├── index (Dashboard)
├── tournaments
├── teams
└── profile

dashboard/
├── live-matches
└── recent-matches

tournaments/
├── [id]/
│   ├── fixtures
│   ├── standings
│   ├── leaderboards
│   └── teams
└── create

matches/
└── [id]/
    ├── scorecard
    ├── commentary
    └── analytics

scoring/
└── [matchId]/
    ├── index (Main scoring UI)
    ├── toss
    ├── playing-xi
    ├── batting-order
    ├── wicket
    ├── retire-batsman
    └── super-over

admin/
├── dashboard/
├── tournaments/
│   ├── create
│   └── [id]/settings, teams, fixtures, officials
├── matches/[id]/
└── venues/
```

### Key Screens

| Screen | Purpose |
|--------|---------|
| Dashboard | Live matches, recent games, upcoming |
| Scoring UI | Tap-based buttons (0,1,2,3,4,6), extras, wickets |
| Toss Screen | Animated coin flip with decision selection |
| Playing XI | Drag-drop player selection, batting order |
| Wagon Wheel | Tap pitch map for shot direction |
| Standings | Points table with NRR |
| Leaderboards | Top batsmen, bowlers, fielders |

---

## 7. Real-time & Offline Architecture

### WebSocket Flow

```
Scorer App                    Server                    Viewer Apps
    │                           │                           │
    │──── record ball ─────────>│                           │
    │                           │── broadcast ball:update ──>│
    │                           │                           │
    │──── wicket ──────────────>│                           │
    │                           │── broadcast wicket ───────>│
    │                           │── push notification ──────>│
```

### Offline-First Strategy

```
1. Score ball locally (WatermelonDB/SQLite)
2. Queue API action in pending_actions table
3. Display optimistic UI update
4. When online, sync pending actions
5. Handle conflicts (server timestamp wins)
```

### Push Notification Events

| Event | Trigger | Message |
|-------|---------|---------|
| Wicket | Ball with is_wicket=true | "WICKET! {batsman} out" |
| Milestone | 50, 100 runs or 5 wickets | "{player} reaches {milestone}!" |
| Match End | Match status = completed | "{winner} won by {margin}" |

---

## 8. Docker Setup

### Services

| Service | Image | Port | Purpose |
|---------|-------|------|---------|
| postgres | postgres:16-alpine | 5432 | Database |
| api | Custom NestJS | 3000 | Backend API |
| pgadmin | dpage/pgadmin4 | 5050 | DB admin (dev only) |

### Commands

```bash
# Development
docker compose -f docker/docker-compose.yml --profile dev up -d

# Production
docker compose -f docker/docker-compose.yml up -d

# Run migrations
docker compose exec api pnpm migration:run
```

### Future: Redis Addition

When scaling requires it, add Redis for:
- WebSocket pub/sub across instances
- Session caching
- Rate limiting
- Leaderboard caching

---

## 9. Testing Strategy

### Coverage Targets

| Module | Target |
|--------|--------|
| cricket-logic/* | 100% |
| scoring/* | 98% |
| auth/* | 95% |
| tournaments/* | 95% |
| matches/* | 95% |
| Other modules | 90% |
| **Overall** | **95%** |

### Testing Pyramid

```
         E2E (10%)
        ──────────
      Integration (30%)
    ────────────────────
         Unit (60%)
```

### Test Types

| Type | Tool | Location |
|------|------|----------|
| Unit | Jest | `*.spec.ts` next to source |
| Integration | NestJS Testing | `test/integration/` |
| E2E | Supertest + Jest | `test/e2e/` |

---

## 10. White-Label Configuration

### Per-Organization Branding

```typescript
branding: {
  appName: string;
  tagline?: string;
  logoUrl: string;
  logoLightUrl?: string;
  primaryColor: string;      // "#1E88E5"
  secondaryColor: string;    // "#FFC107"
  accentColor?: string;
  fontFamily?: string;
}
```

### Feature Toggles

```typescript
features: {
  enableSuperOver: boolean;
  enableCommentary: boolean;
  enableWagonWheel: boolean;
  enableAnalytics: boolean;
  enableLeaderboards: boolean;
  enableAwards: boolean;
  enablePushNotifications: boolean;
  enableOfflineMode: boolean;
}
```

### New Vendor Onboarding

1. Create organization via Super Admin dashboard
2. Configure branding (logos, colors, fonts)
3. Toggle features
4. Add EAS build profile to `eas.json`
5. Run `eas build --profile=newvendor`
6. Submit to App Store / Play Store

---

## 11. Admin Workflows

### Tournament Creation Wizard

```
Step 1: Basic Info (name, format, dates)
Step 2: Match Settings (overs, powerplay, points)
Step 3: Teams (add or invite)
Step 4: Venues (select or create)
Step 5: Officials (umpires, scorers)
Step 6: Fixtures (auto-generate or manual)
Step 7: Review & Publish
```

### Match Day Flow

```
1. Admin assigns scorer + umpires
2. Scorer opens match → Toss screen
3. Captains perform toss (animated coin)
4. Winner selects bat/bowl
5. Scorer selects Playing XI for both teams
6. Match starts → Live scoring UI
7. Ball-by-ball recording with wagon wheel
8. Real-time updates to all viewers
9. End innings → Second innings
10. Match completion → Auto-generate report
```

### Roles & Permissions

| Role | Permissions |
|------|-------------|
| Super Admin | All + organization management |
| Tournament Admin | Tournament CRUD, fixtures, officials |
| Team Admin | Team roster, invitations |
| Scorer | Live scoring for assigned matches |
| Player | View profile, stats, matches |

---

## Appendix A: Cricket-Specific Features

### Supported Scenarios

| Scenario | Handling |
|----------|----------|
| Super Over | innings.is_super_over = true, innings_number = 3/4 |
| DLS Method | innings.is_dls_applied, revised_target columns |
| Retired Hurt | batsman_innings.is_retired_hurt, can_return = true |
| Retired Out | batsman_innings.is_retired_out, can_return = false |
| Match Abandoned | matches.status = 'abandoned', abandonment_reason |
| Powerplay | balls.powerplay_type: mandatory/batting/bowling |
| Wagon Wheel | balls.shot_x, shot_y coordinates |

### Statistics Calculated

- Batting: runs, balls, 4s, 6s, strike rate, average
- Bowling: overs, maidens, runs, wickets, economy
- Fielding: catches, stumpings, run-outs
- Team: NRR, points, win/loss ratio
- Partnership: runs, balls, run rate

---

## Appendix B: API Response Codes

| Code | Meaning |
|------|---------|
| 200 | Success (GET, PATCH) |
| 201 | Created (POST) |
| 204 | No Content (DELETE) |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |
| 422 | Validation Error |
| 500 | Server Error |

---

## Next Steps

1. **Implementation Planning** - Create detailed task breakdown
2. **Project Setup** - Initialize monorepo with Turborepo
3. **Database** - Create TypeORM entities and migrations
4. **API Core** - Auth, users, organizations modules
5. **Mobile Core** - Navigation, auth screens, theming
6. **Scoring Module** - Ball-by-ball with real-time sync
7. **Testing** - Unit tests alongside development
8. **Docker** - Containerize and test locally
9. **E2E Tests** - Critical user flows
10. **Documentation** - API docs with Swagger
