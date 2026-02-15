# Cricket Tournament App - Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a white-labelled cricket tournament management app with React Native mobile frontend, NestJS API backend, real-time scoring, and offline-first capability.

**Architecture:** Turborepo monorepo with shared TypeScript types. NestJS modular monolith API with PostgreSQL. React Native (Expo) mobile app with Zustand state management. Socket.IO for real-time updates.

**Tech Stack:** TypeScript, NestJS, TypeORM, PostgreSQL, React Native (Expo), Zustand, Socket.IO, Jest, Docker

---

## Phase Overview

| Phase | Name | Tasks | Focus |
|-------|------|-------|-------|
| 1 | Project Setup | 1-5 | Monorepo, Docker, Database |
| 2 | Core API | 6-15 | Auth, Users, Organizations |
| 3 | Tournament API | 16-25 | Tournaments, Teams, Players |
| 4 | Match & Scoring API | 26-40 | Matches, Innings, Balls, Real-time |
| 5 | Mobile Foundation | 41-50 | Expo setup, Navigation, Auth screens |
| 6 | Mobile Features | 51-65 | Dashboard, Scoring UI, Analytics |
| 7 | Integration & Polish | 66-75 | E2E tests, Offline sync, Push notifications |

---

## Phase 1: Project Setup (Tasks 1-5)

### Task 1: Initialize Monorepo with Turborepo

**Files:**
- Create: `package.json`
- Create: `pnpm-workspace.yaml`
- Create: `turbo.json`
- Create: `.gitignore`
- Create: `.nvmrc`

**Step 1: Initialize pnpm workspace**

```bash
cd ~/projects/cricket-tournament-app
pnpm init
```

**Step 2: Create workspace configuration**

Create `pnpm-workspace.yaml`:
```yaml
packages:
  - "apps/*"
  - "packages/*"
```

**Step 3: Create turbo.json**

```json
{
  "$schema": "https://turbo.build/schema.json",
  "globalDependencies": ["**/.env.*local"],
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**", ".next/**", "!.next/cache/**"]
    },
    "lint": {
      "dependsOn": ["^build"]
    },
    "test": {
      "dependsOn": ["build"],
      "outputs": ["coverage/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    }
  }
}
```

**Step 4: Update package.json**

```json
{
  "name": "cricket-tournament-app",
  "private": true,
  "scripts": {
    "dev": "turbo run dev",
    "build": "turbo run build",
    "test": "turbo run test",
    "lint": "turbo run lint"
  },
  "devDependencies": {
    "turbo": "^2.0.0"
  },
  "packageManager": "pnpm@8.15.0"
}
```

**Step 5: Create .gitignore**

```
node_modules
dist
.turbo
.env*.local
coverage
*.log
.DS_Store
```

**Step 6: Create .nvmrc**

```
20
```

**Step 7: Install dependencies**

Run: `pnpm install`

**Step 8: Commit**

```bash
git add .
git commit -m "chore: initialize turborepo monorepo structure"
```

---

### Task 2: Create Shared Types Package

**Files:**
- Create: `packages/shared-types/package.json`
- Create: `packages/shared-types/tsconfig.json`
- Create: `packages/shared-types/src/index.ts`
- Create: `packages/shared-types/src/auth.ts`
- Create: `packages/shared-types/src/organization.ts`
- Create: `packages/shared-types/src/user.ts`

**Step 1: Create package structure**

```bash
mkdir -p packages/shared-types/src
```

**Step 2: Create package.json**

```json
{
  "name": "@cricket/shared-types",
  "version": "0.0.1",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "scripts": {
    "build": "tsc",
    "lint": "eslint src/"
  },
  "devDependencies": {
    "typescript": "^5.3.0"
  }
}
```

**Step 3: Create tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "declaration": true,
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "outDir": "./dist"
  },
  "include": ["src/**/*"]
}
```

**Step 4: Create auth types**

`packages/shared-types/src/auth.ts`:
```typescript
export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  orgSlug: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: UserSummary;
}

export interface UserSummary {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
}

export type UserRole = 'super_admin' | 'tournament_admin' | 'team_admin' | 'scorer' | 'player';
```

**Step 5: Create organization types**

`packages/shared-types/src/organization.ts`:
```typescript
export interface Organization {
  id: string;
  name: string;
  slug: string;
  branding: OrganizationBranding;
  settings: OrganizationSettings;
  subscriptionTier: SubscriptionTier;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizationBranding {
  appName: string;
  tagline?: string;
  logoUrl: string;
  logoLightUrl?: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor?: string;
  fontFamily?: string;
}

export interface OrganizationSettings {
  defaultOvers: number;
  allowedFormats: TournamentFormat[];
  maxTeamsPerTournament: number;
  maxPlayersPerTeam: number;
  features: FeatureFlags;
}

export interface FeatureFlags {
  enableSuperOver: boolean;
  enableCommentary: boolean;
  enableWagonWheel: boolean;
  enableAnalytics: boolean;
  enableLeaderboards: boolean;
  enableAwards: boolean;
  enablePushNotifications: boolean;
  enableOfflineMode: boolean;
}

export type SubscriptionTier = 'free' | 'pro' | 'enterprise';
export type TournamentFormat = 'league' | 'knockout' | 'league_knockout';
```

**Step 6: Create user types**

`packages/shared-types/src/user.ts`:
```typescript
import { UserRole } from './auth';

export interface User {
  id: string;
  orgId: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  avatarUrl?: string;
  role: UserRole;
  isActive: boolean;
  emailVerified: boolean;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role?: UserRole;
}

export interface UpdateUserDto {
  firstName?: string;
  lastName?: string;
  phone?: string;
  avatarUrl?: string;
}
```

**Step 7: Create index.ts**

`packages/shared-types/src/index.ts`:
```typescript
export * from './auth';
export * from './organization';
export * from './user';
```

**Step 8: Commit**

```bash
git add packages/shared-types
git commit -m "feat: add shared-types package with auth, user, org types"
```

---

### Task 3: Create Cricket Logic Package

**Files:**
- Create: `packages/cricket-logic/package.json`
- Create: `packages/cricket-logic/tsconfig.json`
- Create: `packages/cricket-logic/jest.config.js`
- Create: `packages/cricket-logic/src/scoring/runs.ts`
- Create: `packages/cricket-logic/src/scoring/runs.spec.ts`
- Create: `packages/cricket-logic/src/index.ts`

**Step 1: Create package structure**

```bash
mkdir -p packages/cricket-logic/src/scoring
mkdir -p packages/cricket-logic/src/stats
mkdir -p packages/cricket-logic/src/tournament
```

**Step 2: Create package.json**

```json
{
  "name": "@cricket/logic",
  "version": "0.0.1",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "scripts": {
    "build": "tsc",
    "test": "jest --coverage",
    "test:watch": "jest --watch",
    "lint": "eslint src/"
  },
  "devDependencies": {
    "@types/jest": "^29.5.0",
    "jest": "^29.7.0",
    "ts-jest": "^29.1.0",
    "typescript": "^5.3.0"
  }
}
```

**Step 3: Create jest.config.js**

```javascript
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/*.spec.ts'],
  collectCoverageFrom: ['src/**/*.ts', '!src/**/*.spec.ts', '!src/index.ts'],
  coverageThreshold: {
    global: {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100,
    },
  },
};
```

**Step 4: Write failing test for runs calculation**

`packages/cricket-logic/src/scoring/runs.spec.ts`:
```typescript
import { calculateTotalRuns, isValidDelivery, ExtrasType } from './runs';

describe('Scoring - Runs Calculator', () => {
  describe('calculateTotalRuns', () => {
    it('should return runs scored when no extras', () => {
      expect(calculateTotalRuns({ runsScored: 4, extrasType: null, extrasRuns: 0 })).toBe(4);
    });

    it('should add 1 for wide plus additional runs', () => {
      expect(calculateTotalRuns({ runsScored: 0, extrasType: 'wide', extrasRuns: 2 })).toBe(3);
    });

    it('should add 1 for no-ball plus runs scored', () => {
      expect(calculateTotalRuns({ runsScored: 4, extrasType: 'no_ball', extrasRuns: 1 })).toBe(5);
    });

    it('should return extras runs for bye', () => {
      expect(calculateTotalRuns({ runsScored: 0, extrasType: 'bye', extrasRuns: 2 })).toBe(2);
    });

    it('should return extras runs for leg bye', () => {
      expect(calculateTotalRuns({ runsScored: 0, extrasType: 'leg_bye', extrasRuns: 3 })).toBe(3);
    });
  });

  describe('isValidDelivery', () => {
    it('should return true for normal delivery', () => {
      expect(isValidDelivery(null)).toBe(true);
    });

    it('should return false for wide', () => {
      expect(isValidDelivery('wide')).toBe(false);
    });

    it('should return false for no-ball', () => {
      expect(isValidDelivery('no_ball')).toBe(false);
    });

    it('should return true for bye', () => {
      expect(isValidDelivery('bye')).toBe(true);
    });

    it('should return true for leg bye', () => {
      expect(isValidDelivery('leg_bye')).toBe(true);
    });
  });
});
```

**Step 5: Run test to verify it fails**

Run: `cd packages/cricket-logic && pnpm test`
Expected: FAIL - module './runs' not found

**Step 6: Implement runs.ts**

`packages/cricket-logic/src/scoring/runs.ts`:
```typescript
export type ExtrasType = 'wide' | 'no_ball' | 'bye' | 'leg_bye' | null;

export interface BallInput {
  runsScored: number;
  extrasType: ExtrasType;
  extrasRuns: number;
}

export function calculateTotalRuns(ball: BallInput): number {
  const { runsScored, extrasType, extrasRuns } = ball;

  switch (extrasType) {
    case 'wide':
      return 1 + extrasRuns; // 1 for wide + any additional runs
    case 'no_ball':
      return 1 + runsScored; // 1 for no-ball + runs scored off bat
    case 'bye':
    case 'leg_bye':
      return extrasRuns;
    default:
      return runsScored;
  }
}

export function isValidDelivery(extrasType: ExtrasType): boolean {
  return extrasType !== 'wide' && extrasType !== 'no_ball';
}
```

**Step 7: Run test to verify it passes**

Run: `cd packages/cricket-logic && pnpm test`
Expected: PASS with 100% coverage

**Step 8: Create index.ts**

`packages/cricket-logic/src/index.ts`:
```typescript
export * from './scoring/runs';
```

**Step 9: Commit**

```bash
git add packages/cricket-logic
git commit -m "feat: add cricket-logic package with runs calculation (100% coverage)"
```

---

### Task 4: Setup Docker and PostgreSQL

**Files:**
- Create: `docker/docker-compose.yml`
- Create: `docker/postgres/init.sql`
- Create: `.env.example`

**Step 1: Create docker directory**

```bash
mkdir -p docker/postgres
```

**Step 2: Create docker-compose.yml**

`docker/docker-compose.yml`:
```yaml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    container_name: cricket-db
    restart: unless-stopped
    environment:
      POSTGRES_USER: ${DB_USER:-cricket}
      POSTGRES_PASSWORD: ${DB_PASSWORD:-cricket123}
      POSTGRES_DB: ${DB_NAME:-cricket_tournament}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./postgres/init.sql:/docker-entrypoint-initdb.d/init.sql:ro
    ports:
      - "${DB_PORT:-5432}:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${DB_USER:-cricket}"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - cricket-network

  pgadmin:
    image: dpage/pgadmin4:latest
    container_name: cricket-pgadmin
    profiles: ["dev"]
    restart: unless-stopped
    environment:
      PGADMIN_DEFAULT_EMAIL: ${PGADMIN_EMAIL:-admin@cricket.local}
      PGADMIN_DEFAULT_PASSWORD: ${PGADMIN_PASSWORD:-admin}
    ports:
      - "${PGADMIN_PORT:-5050}:80"
    volumes:
      - pgadmin_data:/var/lib/pgadmin
    depends_on:
      - postgres
    networks:
      - cricket-network

volumes:
  postgres_data:
  pgadmin_data:

networks:
  cricket-network:
    driver: bridge
```

**Step 3: Create init.sql**

`docker/postgres/init.sql`:
```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create test database for integration tests
CREATE DATABASE cricket_tournament_test;
GRANT ALL PRIVILEGES ON DATABASE cricket_tournament_test TO cricket;
```

**Step 4: Create .env.example**

```
# Database
DB_USER=cricket
DB_PASSWORD=cricket123
DB_NAME=cricket_tournament
DB_PORT=5432

# pgAdmin (dev only)
PGADMIN_EMAIL=admin@cricket.local
PGADMIN_PASSWORD=admin
PGADMIN_PORT=5050

# API
API_PORT=3000
JWT_SECRET=change-this-in-production
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
```

**Step 5: Start PostgreSQL**

Run: `docker compose -f docker/docker-compose.yml up -d postgres`
Expected: Container starts successfully

**Step 6: Verify database**

Run: `docker compose -f docker/docker-compose.yml exec postgres psql -U cricket -c '\l'`
Expected: Shows cricket_tournament and cricket_tournament_test databases

**Step 7: Commit**

```bash
git add docker .env.example
git commit -m "chore: add docker-compose with PostgreSQL setup"
```

---

### Task 5: Initialize NestJS API Application

**Files:**
- Create: `apps/api/package.json`
- Create: `apps/api/tsconfig.json`
- Create: `apps/api/nest-cli.json`
- Create: `apps/api/src/main.ts`
- Create: `apps/api/src/app.module.ts`
- Create: `apps/api/src/app.controller.ts`
- Create: `apps/api/src/app.controller.spec.ts`
- Create: `apps/api/Dockerfile`

**Step 1: Create API directory**

```bash
mkdir -p apps/api/src
mkdir -p apps/api/test
```

**Step 2: Create package.json**

`apps/api/package.json`:
```json
{
  "name": "@cricket/api",
  "version": "0.0.1",
  "private": true,
  "scripts": {
    "build": "nest build",
    "dev": "nest start --watch",
    "start": "nest start",
    "start:prod": "node dist/main",
    "lint": "eslint \"{src,test}/**/*.ts\"",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:cov": "jest --coverage",
    "test:e2e": "jest --config ./test/jest-e2e.json",
    "migration:generate": "typeorm migration:generate -d ./src/database/data-source.ts",
    "migration:run": "typeorm migration:run -d ./src/database/data-source.ts",
    "migration:revert": "typeorm migration:revert -d ./src/database/data-source.ts"
  },
  "dependencies": {
    "@nestjs/common": "^10.3.0",
    "@nestjs/config": "^3.1.0",
    "@nestjs/core": "^10.3.0",
    "@nestjs/jwt": "^10.2.0",
    "@nestjs/passport": "^10.0.3",
    "@nestjs/platform-express": "^10.3.0",
    "@nestjs/platform-socket.io": "^10.3.0",
    "@nestjs/swagger": "^7.2.0",
    "@nestjs/typeorm": "^10.0.1",
    "@nestjs/websockets": "^10.3.0",
    "bcrypt": "^5.1.1",
    "class-transformer": "^0.5.1",
    "class-validator": "^0.14.1",
    "passport": "^0.7.0",
    "passport-jwt": "^4.0.1",
    "pg": "^8.11.3",
    "reflect-metadata": "^0.2.1",
    "rxjs": "^7.8.1",
    "socket.io": "^4.7.0",
    "typeorm": "^0.3.19",
    "uuid": "^9.0.0"
  },
  "devDependencies": {
    "@nestjs/cli": "^10.3.0",
    "@nestjs/schematics": "^10.1.0",
    "@nestjs/testing": "^10.3.0",
    "@types/bcrypt": "^5.0.2",
    "@types/express": "^4.17.21",
    "@types/jest": "^29.5.0",
    "@types/node": "^20.11.0",
    "@types/passport-jwt": "^4.0.0",
    "@types/uuid": "^9.0.7",
    "jest": "^29.7.0",
    "supertest": "^6.3.4",
    "ts-jest": "^29.1.0",
    "ts-node": "^10.9.2",
    "typescript": "^5.3.0"
  }
}
```

**Step 3: Create tsconfig.json**

`apps/api/tsconfig.json`:
```json
{
  "compilerOptions": {
    "module": "commonjs",
    "declaration": true,
    "removeComments": true,
    "emitDecoratorMetadata": true,
    "experimentalDecorators": true,
    "allowSyntheticDefaultImports": true,
    "target": "ES2022",
    "sourceMap": true,
    "outDir": "./dist",
    "baseUrl": "./",
    "incremental": true,
    "skipLibCheck": true,
    "strictNullChecks": true,
    "noImplicitAny": true,
    "strictBindCallApply": true,
    "forceConsistentCasingInFileNames": true,
    "noFallthroughCasesInSwitch": true,
    "paths": {
      "@cricket/shared-types": ["../../packages/shared-types/src"],
      "@cricket/logic": ["../../packages/cricket-logic/src"]
    }
  }
}
```

**Step 4: Create nest-cli.json**

`apps/api/nest-cli.json`:
```json
{
  "$schema": "https://json.schemastore.org/nest-cli",
  "collection": "@nestjs/schematics",
  "sourceRoot": "src",
  "compilerOptions": {
    "deleteOutDir": true
  }
}
```

**Step 5: Write failing test for health endpoint**

`apps/api/src/app.controller.spec.ts`:
```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';

describe('AppController', () => {
  let controller: AppController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
    }).compile();

    controller = module.get<AppController>(AppController);
  });

  describe('health', () => {
    it('should return health status', () => {
      const result = controller.health();
      expect(result).toEqual({
        status: 'ok',
        timestamp: expect.any(String),
      });
    });
  });
});
```

**Step 6: Run test to verify it fails**

Run: `cd apps/api && pnpm install && pnpm test`
Expected: FAIL - AppController not found

**Step 7: Create app.controller.ts**

`apps/api/src/app.controller.ts`:
```typescript
import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get('health')
  health() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }
}
```

**Step 8: Create app.module.ts**

`apps/api/src/app.module.ts`:
```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
  ],
  controllers: [AppController],
})
export class AppModule {}
```

**Step 9: Create main.ts**

`apps/api/src/main.ts`:
```typescript
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );
  app.enableCors();

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`API running on http://localhost:${port}`);
}
bootstrap();
```

**Step 10: Create jest.config.js**

`apps/api/jest.config.js`:
```javascript
module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: 'src',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  collectCoverageFrom: ['**/*.(t|j)s', '!**/node_modules/**', '!main.ts'],
  coverageDirectory: '../coverage',
  testEnvironment: 'node',
  moduleNameMapper: {
    '^@cricket/shared-types$': '<rootDir>/../../packages/shared-types/src',
    '^@cricket/logic$': '<rootDir>/../../packages/cricket-logic/src',
  },
};
```

**Step 11: Run test to verify it passes**

Run: `cd apps/api && pnpm test`
Expected: PASS

**Step 12: Create Dockerfile**

`apps/api/Dockerfile`:
```dockerfile
FROM node:20-alpine AS base
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@latest --activate

FROM base AS deps
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

FROM base AS development
COPY --from=deps /app/node_modules ./node_modules
COPY . .
EXPOSE 3000
CMD ["pnpm", "dev"]

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm build

FROM base AS production
ENV NODE_ENV=production
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nestjs
COPY --from=builder --chown=nestjs:nodejs /app/dist ./dist
COPY --from=deps --chown=nestjs:nodejs /app/node_modules ./node_modules
COPY --chown=nestjs:nodejs package.json ./
USER nestjs
EXPOSE 3000
CMD ["node", "dist/main.js"]
```

**Step 13: Start API and verify**

Run: `cd apps/api && pnpm dev`
Then: `curl http://localhost:3000/api/v1/health`
Expected: `{"status":"ok","timestamp":"..."}`

**Step 14: Commit**

```bash
git add apps/api
git commit -m "feat: initialize NestJS API with health endpoint"
```

---

## Phase 2: Core API (Tasks 6-15)

### Task 6: Setup TypeORM and Database Connection

**Files:**
- Create: `apps/api/src/database/data-source.ts`
- Create: `apps/api/src/database/database.module.ts`
- Modify: `apps/api/src/app.module.ts`

**Step 1: Create database directory**

```bash
mkdir -p apps/api/src/database/entities
mkdir -p apps/api/src/database/migrations
```

**Step 2: Create data-source.ts**

`apps/api/src/database/data-source.ts`:
```typescript
import { DataSource, DataSourceOptions } from 'typeorm';
import { config } from 'dotenv';

config({ path: '.env.local' });
config();

export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [__dirname + '/entities/*.entity{.ts,.js}'],
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
  synchronize: false,
  logging: process.env.NODE_ENV === 'development',
};

export const AppDataSource = new DataSource(dataSourceOptions);
```

**Step 3: Create database.module.ts**

`apps/api/src/database/database.module.ts`:
```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        url: configService.get<string>('DATABASE_URL'),
        autoLoadEntities: true,
        synchronize: configService.get('NODE_ENV') === 'development',
        logging: configService.get('NODE_ENV') === 'development',
      }),
    }),
  ],
})
export class DatabaseModule {}
```

**Step 4: Update app.module.ts**

`apps/api/src/app.module.ts`:
```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { DatabaseModule } from './database/database.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
    DatabaseModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
```

**Step 5: Create .env.local for API**

`apps/api/.env.local`:
```
DATABASE_URL=postgres://cricket:cricket123@localhost:5432/cricket_tournament
JWT_SECRET=dev-secret-change-in-production
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
NODE_ENV=development
PORT=3000
```

**Step 6: Verify database connection**

Run: `cd apps/api && pnpm dev`
Expected: Connects to PostgreSQL without errors

**Step 7: Commit**

```bash
git add apps/api/src/database apps/api/.env.local
git commit -m "feat: add TypeORM database connection"
```

---

### Task 7: Create Organization Entity and Module

**Files:**
- Create: `apps/api/src/database/entities/organization.entity.ts`
- Create: `apps/api/src/modules/organizations/organizations.module.ts`
- Create: `apps/api/src/modules/organizations/organizations.service.ts`
- Create: `apps/api/src/modules/organizations/organizations.service.spec.ts`
- Create: `apps/api/src/modules/organizations/organizations.controller.ts`
- Create: `apps/api/src/modules/organizations/dto/create-organization.dto.ts`

**Step 1: Create organization entity**

`apps/api/src/database/entities/organization.entity.ts`:
```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('organizations')
export class Organization {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 255 })
  name: string;

  @Column({ length: 100, unique: true })
  slug: string;

  @Column({ type: 'jsonb', default: {} })
  branding: {
    appName: string;
    tagline?: string;
    logoUrl: string;
    logoLightUrl?: string;
    primaryColor: string;
    secondaryColor: string;
    accentColor?: string;
    fontFamily?: string;
  };

  @Column({ type: 'jsonb', default: {} })
  settings: {
    defaultOvers: number;
    allowedFormats: string[];
    maxTeamsPerTournament: number;
    maxPlayersPerTeam: number;
    features: Record<string, boolean>;
  };

  @Column({ name: 'subscription_tier', default: 'free' })
  subscriptionTier: string;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
```

**Step 2: Create DTO**

`apps/api/src/modules/organizations/dto/create-organization.dto.ts`:
```typescript
import { IsString, IsNotEmpty, Matches, IsOptional, IsObject } from 'class-validator';

export class CreateOrganizationDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @Matches(/^[a-z0-9-]+$/, { message: 'Slug must be lowercase alphanumeric with hyphens' })
  slug: string;

  @IsObject()
  @IsOptional()
  branding?: Record<string, any>;

  @IsObject()
  @IsOptional()
  settings?: Record<string, any>;
}
```

**Step 3: Write failing test**

`apps/api/src/modules/organizations/organizations.service.spec.ts`:
```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrganizationsService } from './organizations.service';
import { Organization } from '../../database/entities/organization.entity';

describe('OrganizationsService', () => {
  let service: OrganizationsService;
  let repository: Repository<Organization>;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrganizationsService,
        {
          provide: getRepositoryToken(Organization),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<OrganizationsService>(OrganizationsService);
    repository = module.get<Repository<Organization>>(getRepositoryToken(Organization));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create an organization', async () => {
      const dto = { name: 'Test Org', slug: 'test-org' };
      const org = { id: 'uuid', ...dto };

      mockRepository.create.mockReturnValue(org);
      mockRepository.save.mockResolvedValue(org);

      const result = await service.create(dto);

      expect(mockRepository.create).toHaveBeenCalledWith(dto);
      expect(mockRepository.save).toHaveBeenCalledWith(org);
      expect(result).toEqual(org);
    });
  });

  describe('findBySlug', () => {
    it('should return organization by slug', async () => {
      const org = { id: 'uuid', slug: 'test-org', name: 'Test Org' };
      mockRepository.findOne.mockResolvedValue(org);

      const result = await service.findBySlug('test-org');

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { slug: 'test-org' },
      });
      expect(result).toEqual(org);
    });

    it('should return null if not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      const result = await service.findBySlug('nonexistent');

      expect(result).toBeNull();
    });
  });
});
```

**Step 4: Run test to verify it fails**

Run: `cd apps/api && pnpm test organizations`
Expected: FAIL - OrganizationsService not found

**Step 5: Create service**

`apps/api/src/modules/organizations/organizations.service.ts`:
```typescript
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Organization } from '../../database/entities/organization.entity';
import { CreateOrganizationDto } from './dto/create-organization.dto';

@Injectable()
export class OrganizationsService {
  constructor(
    @InjectRepository(Organization)
    private readonly organizationRepository: Repository<Organization>,
  ) {}

  async create(dto: CreateOrganizationDto): Promise<Organization> {
    const organization = this.organizationRepository.create(dto);
    return this.organizationRepository.save(organization);
  }

  async findBySlug(slug: string): Promise<Organization | null> {
    return this.organizationRepository.findOne({ where: { slug } });
  }

  async findById(id: string): Promise<Organization | null> {
    return this.organizationRepository.findOne({ where: { id } });
  }

  async findAll(): Promise<Organization[]> {
    return this.organizationRepository.find({ where: { isActive: true } });
  }
}
```

**Step 6: Run test to verify it passes**

Run: `cd apps/api && pnpm test organizations`
Expected: PASS

**Step 7: Create controller**

`apps/api/src/modules/organizations/organizations.controller.ts`:
```typescript
import { Controller, Get, Post, Body, Param, NotFoundException } from '@nestjs/common';
import { OrganizationsService } from './organizations.service';
import { CreateOrganizationDto } from './dto/create-organization.dto';

@Controller('organizations')
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @Post()
  async create(@Body() dto: CreateOrganizationDto) {
    return { data: await this.organizationsService.create(dto) };
  }

  @Get()
  async findAll() {
    return { data: await this.organizationsService.findAll() };
  }

  @Get(':slug')
  async findBySlug(@Param('slug') slug: string) {
    const org = await this.organizationsService.findBySlug(slug);
    if (!org) {
      throw new NotFoundException('Organization not found');
    }
    return { data: org };
  }
}
```

**Step 8: Create module**

`apps/api/src/modules/organizations/organizations.module.ts`:
```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Organization } from '../../database/entities/organization.entity';
import { OrganizationsService } from './organizations.service';
import { OrganizationsController } from './organizations.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Organization])],
  controllers: [OrganizationsController],
  providers: [OrganizationsService],
  exports: [OrganizationsService],
})
export class OrganizationsModule {}
```

**Step 9: Add to app.module.ts**

Update `apps/api/src/app.module.ts` imports array:
```typescript
import { OrganizationsModule } from './modules/organizations/organizations.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ['.env.local', '.env'] }),
    DatabaseModule,
    OrganizationsModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
```

**Step 10: Commit**

```bash
git add apps/api/src/database/entities apps/api/src/modules/organizations
git commit -m "feat: add Organization entity and CRUD module"
```

---

## Remaining Tasks Summary

Due to the comprehensive nature of this plan, I've detailed the first 7 tasks. The remaining tasks follow the same TDD pattern:

### Phase 2 Continued (Tasks 8-15)
- Task 8: Create User Entity and Auth Module
- Task 9: Implement JWT Authentication
- Task 10: Create RefreshToken Entity
- Task 11: Implement Login/Register Endpoints
- Task 12: Create Auth Guards and Decorators
- Task 13: Add Role-Based Access Control
- Task 14: Create User Preferences Entity
- Task 15: Add Password Reset Flow

### Phase 3: Tournament API (Tasks 16-25)
- Task 16: Create Tournament Entity
- Task 17: Create Team Entity
- Task 18: Create Player Entity
- Task 19: Create Venue Entity
- Task 20: Create Official Entity
- Task 21: Implement Tournament CRUD
- Task 22: Implement Team Management
- Task 23: Implement Player Management
- Task 24: Create Tournament Standings Entity
- Task 25: Implement Fixture Generation

### Phase 4: Match & Scoring API (Tasks 26-40)
- Task 26: Create Match Entity
- Task 27: Create Toss Entity
- Task 28: Create PlayingXI Entity
- Task 29: Create Innings Entity
- Task 30: Create Ball Entity
- Task 31: Create BatsmanInnings Entity
- Task 32: Create BowlerInnings Entity
- Task 33: Implement Match Lifecycle
- Task 34: Implement Ball-by-Ball Scoring
- Task 35: Implement Wagon Wheel Data
- Task 36: Setup WebSocket Gateway
- Task 37: Implement Real-time Score Broadcasting
- Task 38: Create Commentary Entity
- Task 39: Implement Auto-Commentary Generation
- Task 40: Create Match Reports

### Phase 5: Mobile Foundation (Tasks 41-50)
- Task 41: Initialize Expo App
- Task 42: Setup Expo Router Navigation
- Task 43: Create Theme Provider (White-Label)
- Task 44: Setup Zustand Store
- Task 45: Create API Client Service
- Task 46: Create Auth Store
- Task 47: Build Login Screen
- Task 48: Build Register Screen
- Task 49: Implement Auth Flow
- Task 50: Create Tab Navigation

### Phase 6: Mobile Features (Tasks 51-65)
- Task 51: Build Dashboard Screen
- Task 52: Build Live Matches Component
- Task 53: Build Tournament List Screen
- Task 54: Build Match Detail Screen
- Task 55: Build Scorecard Component
- Task 56: Create Scoring UI Components
- Task 57: Build Toss Screen (Animated Coin)
- Task 58: Build Playing XI Selection
- Task 59: Build Main Scoring Screen
- Task 60: Implement Wicket Modal
- Task 61: Build Wagon Wheel Input
- Task 62: Implement WebSocket Connection
- Task 63: Build Analytics Charts
- Task 64: Build Player Profile Screen
- Task 65: Build Admin Tournament Creation

### Phase 7: Integration & Polish (Tasks 66-75)
- Task 66: Setup WatermelonDB for Offline
- Task 67: Implement Offline Sync Queue
- Task 68: Add Conflict Resolution
- Task 69: Setup Push Notifications (FCM)
- Task 70: Create Notification Handlers
- Task 71: Write E2E Auth Tests
- Task 72: Write E2E Scoring Tests
- Task 73: Write E2E Tournament Flow Tests
- Task 74: Add Swagger Documentation
- Task 75: Final Integration Testing

---

## Execution Commands

```bash
# Run all tests
pnpm test

# Run specific package tests
pnpm --filter @cricket/api test
pnpm --filter @cricket/logic test

# Start development
pnpm dev

# Build all
pnpm build

# Docker commands
docker compose -f docker/docker-compose.yml up -d
docker compose -f docker/docker-compose.yml --profile dev up -d
```

---

**Plan complete and saved to `docs/plans/2026-02-14-implementation-plan.md`.**

## Execution Options

**1. Subagent-Driven (this session)** - I dispatch fresh subagent per task, review between tasks, fast iteration

**2. Parallel Session (separate)** - Open new session with executing-plans, batch execution with checkpoints

**Which approach would you like?**
