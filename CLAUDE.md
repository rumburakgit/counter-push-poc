# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Run backend
cd backend && mvn spring-boot:run

# Build (compile only, no tests)
cd backend && mvn compile

# Package jar
cd backend && mvn package -DskipTests

# Open frontend pages (Linux)
xdg-open frontend/reader.html
xdg-open frontend/writer.html
```

```bash
# Node.js SSE terminal client (ES module — requires Node 14+)
cd node-sse-reader && npm install && node reader.js
node reader.js --host localhost:8080 --history 30
# Keys: q=quit  r=reconnect  c=clear history
```

There are no automated tests in this project.

## Architecture

This is a PoC demonstrating real-time server push without polling. A single global counter (always `id=1` in PostgreSQL) is incremented via REST and pushed to all connected clients via SSE.

There are three client types: `frontend/writer.html` (browser, sends increments), `frontend/reader.html` (browser, receives SSE), and `node-sse-reader/reader.js` (Node.js terminal dashboard, receives SSE).

**Data flow:**
```
Writer (writer.html) → POST /api/counter/increment
  → CounterRestController
  → CounterService.increment() — saves to DB, publishes CounterUpdatedEvent
  → CounterSseController.onApplicationEvent() — fans out to all SseEmitter instances
  → reader.html / node-sse-reader receives "counter-update" SSE event
```

**Key design choices:**
- `CounterSseController` implements `ApplicationListener<CounterUpdatedEvent>` — Spring's internal event bus drives the SSE fan-out, no message broker needed
- SSE emitters stored in `CopyOnWriteArrayList` in-memory — intentional PoC simplification; does not work with multiple backend instances
- Counter row is seed-on-demand: `getOrCreate()` in `CounterService` creates `id=1` on first API call

## REST API

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`  | `/api/counter` | Current counter value |
| `POST` | `/api/counter/increment` | Increment by 1, returns new value |
| `GET`  | `/api/counter/stream` | SSE stream; emits `counter-update` events with `{"value": N}` |

CORS is open (`*`) for `/api/**` — GET and POST only.

## Configuration

Database credentials live in `backend/src/main/resources/.env` (not committed). `application.properties` has hardcoded fallback credentials for local dev. PostgreSQL must be running on `localhost:5432` with a `counter_poc` database created manually:

```sql
CREATE DATABASE counter_poc;
```

`.env` format:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=counter_poc
DB_USER=your_user
DB_PASSWORD=your_password
```

Hibernate auto-creates the schema (`ddl-auto=update`).

## Known limitations (by design)

- Single counter only (`id=1`)
- SSE state is in-memory — horizontal scaling requires Redis Pub/Sub
- No auth, no tests
