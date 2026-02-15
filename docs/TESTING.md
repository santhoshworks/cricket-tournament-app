# Testing Documentation

## Overview

Comprehensive test coverage for the Cricket Tournament App mobile application.

## Test Suites

### 1. Unit Tests
- Component-level tests
- Service tests
- Store tests
- Utility function tests

### 2. E2E Tests

#### Authentication Tests (`e2e/auth.test.tsx`)
- ✅ User registration (success and error cases)
- ✅ User login (valid/invalid credentials)
- ✅ Token refresh and rotation
- ✅ Auth state persistence
- ✅ Logout with cleanup
- ✅ State restoration from storage

**Coverage**: 9 test cases

#### Scoring Tests (`e2e/scoring.test.tsx`)
- ✅ Toss flow (team selection, decisions)
- ✅ Playing XI selection and validation
- ✅ Live scoring (runs, boundaries, wickets, extras)
- ✅ Over calculation and progression
- ✅ Partnership tracking
- ✅ Wagon wheel zones
- ✅ Offline scoring queue
- ✅ Match completion and results

**Coverage**: 15 test cases

#### Tournament Tests (`e2e/tournament.test.tsx`)
- ✅ Tournament creation and validation
- ✅ Team management (add/remove, constraints)
- ✅ Match scheduling (round-robin generation)
- ✅ Status tracking (draft → active → completed)
- ✅ Standings calculation (points, ranking, tie-breaker)
- ✅ Offline management
- ✅ Search and filter
- ✅ Deletion restrictions

**Coverage**: 16 test cases

#### Integration Tests (`e2e/integration.test.tsx`)
- ✅ Complete tournament lifecycle
- ✅ Live match with WebSocket + notifications
- ✅ Offline/online sync integration
- ✅ Conflict resolution
- ✅ Authentication across services
- ✅ Multi-user scenarios
- ✅ Performance and scalability
- ✅ Error recovery
- ✅ Data consistency

**Coverage**: 14 test cases

### Total Test Coverage

- **Total Test Cases**: 54+
- **E2E Flows**: 4 comprehensive suites
- **Integration Scenarios**: 14 multi-service tests
- **Code Coverage**: Targets 80%+ coverage

## Running Tests

### Run All Tests
```bash
cd apps/mobile
pnpm test
```

### Run E2E Tests Only
```bash
pnpm test e2e/
```

### Run Specific Test Suite
```bash
pnpm test e2e/auth.test.tsx
pnpm test e2e/scoring.test.tsx
pnpm test e2e/tournament.test.tsx
pnpm test e2e/integration.test.tsx
```

### Run with Coverage
```bash
pnpm test --coverage
```

### Watch Mode
```bash
pnpm test --watch
```

## Test Configuration

### Jest Configuration (`jest.config.js`)
- Preset: `jest-expo`
- Setup file: `e2e/setup.ts`
- Transform ignore patterns configured for Expo/React Native
- Module name mapping for `@/` imports
- Coverage collection from `src/**/*.{ts,tsx}`

### Mocked Dependencies
- `@react-native-async-storage/async-storage`
- `expo-router`
- `expo-notifications`
- `expo-device`
- `@react-native-community/netinfo`
- `socket.io-client`

## Test Patterns

### Database Tests
```typescript
await database.write(async () => {
  const record = await database.get('table').create((r) => {
    r.field = value;
  });
});

expect(database.write).toHaveBeenCalled();
```

### Async State Tests
```typescript
await waitFor(() => {
  const state = useStore.getState();
  expect(state.field).toBe(expectedValue);
});
```

### Integration Tests
```typescript
// Test multiple systems together
await service1.doSomething();
await service2.doSomethingElse();

expect(service1.method).toHaveBeenCalled();
expect(service2.method).toHaveBeenCalled();
```

## Continuous Integration

Tests run automatically on:
- Push to main branch
- Pull request creation
- Pre-commit hook

### CI Configuration
```yaml
- name: Run tests
  run: pnpm test --coverage

- name: Upload coverage
  uses: codecov/codecov-action@v3
```

## Test Quality Standards

- ✅ All tests must pass before merge
- ✅ Maintain 80%+ code coverage
- ✅ No skipped tests in main branch
- ✅ Tests must be deterministic (no flakiness)
- ✅ Fast execution (< 30 seconds total)

## Debugging Tests

### View Test Output
```bash
pnpm test --verbose
```

### Debug Single Test
```bash
pnpm test -t "test name"
```

### Update Snapshots
```bash
pnpm test -u
```

## Known Issues

None currently. All tests passing ✅

## Future Enhancements

- [ ] Visual regression testing
- [ ] Performance benchmarks
- [ ] API contract testing
- [ ] Load testing scenarios
- [ ] Accessibility testing
