# Cricket Tournament API Documentation

## Overview

The Cricket Tournament API provides comprehensive endpoints for managing cricket tournaments, teams, matches, and live scoring.

## Features

- **Authentication**: JWT-based authentication with refresh tokens
- **White-Label**: Organization-based multi-tenancy
- **Real-time Updates**: WebSocket support for live scoring
- **Offline Support**: Conflict resolution and sync queue
- **Push Notifications**: FCM integration for match updates

## Base URL

**Development**: `http://localhost:3000/api/v1`
**Production**: `https://api.cricket-tournament.com/v1`

## Authentication

All protected endpoints require a Bearer token in the Authorization header:

```
Authorization: Bearer <access_token>
```

### Obtaining Tokens

1. **Register**: `POST /auth/register`
2. **Login**: `POST /auth/login`
3. **Refresh**: `POST /auth/refresh`

## API Documentation

View the interactive API documentation:

- **Swagger UI**: Visit `/api/docs` when running the API server
- **OpenAPI Spec**: See `openapi.yaml` in this directory

## Quick Start

### 1. Register a User

```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123!",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

### 2. Create a Tournament

```bash
curl -X POST http://localhost:3000/api/v1/tournaments \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Summer Cricket League",
    "format": "T20",
    "startDate": "2026-06-01",
    "location": "Mumbai"
  }'
```

### 3. Create a Match

```bash
curl -X POST http://localhost:3000/api/v1/matches \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "tournamentId": "<tournament_id>",
    "teamAId": "<team_a_id>",
    "teamBId": "<team_b_id>",
    "scheduledAt": "2026-06-15T18:00:00Z",
    "venue": "Wankhede Stadium"
  }'
```

### 4. Update Match Score

```bash
curl -X POST http://localhost:3000/api/v1/matches/<match_id>/score \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "runs": 4,
    "balls": 1,
    "wickets": 0
  }'
```

## WebSocket Events

Connect to WebSocket server for real-time updates:

```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:3000', {
  auth: { token: '<access_token>' }
});

// Join match room
socket.emit('join:match', '<match_id>');

// Listen for updates
socket.on('match:update', (data) => {
  console.log('Match update:', data);
});

socket.on('score:update', (data) => {
  console.log('Score update:', data);
});

socket.on('wicket', (data) => {
  console.log('Wicket fell:', data);
});
```

## Rate Limiting

- **Authenticated endpoints**: 100 requests per 15 minutes
- **Public endpoints**: 20 requests per 15 minutes

## Error Responses

All errors follow this format:

```json
{
  "message": "Error description",
  "code": "ERROR_CODE",
  "details": {}
}
```

### Common Error Codes

- `INVALID_CREDENTIALS`: Login failed
- `UNAUTHORIZED`: Missing or invalid token
- `FORBIDDEN`: Insufficient permissions
- `NOT_FOUND`: Resource not found
- `VALIDATION_ERROR`: Invalid request data
- `CONFLICT`: Resource conflict (e.g., duplicate)

## Pagination

List endpoints support pagination:

```
GET /tournaments?page=1&limit=20
```

Response includes pagination metadata:

```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100
  }
}
```

## Filtering

Most list endpoints support filtering:

```
GET /tournaments?status=active&organizationId=<org_id>
GET /matches?tournamentId=<tournament_id>&status=live
```

## Versioning

The API uses URL versioning (`/api/v1/`). Breaking changes will be introduced in new versions while maintaining backward compatibility for existing versions.

## Support

For API support, contact: support@cricket-tournament.com
