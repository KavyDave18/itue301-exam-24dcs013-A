# SwiftParcel Courier Booking & Tracking System

**ITUE301 Open-Book Practical Examination · Set A**  
**Repository:** `itue301-exam-24dcs013-A`  
**Roll:** 24DCS013 · Batch A

Customers book parcels, track status, and cancel booked shipments. Delivery agents advance status and toggle hubs. Frequently read hub data is cached in memory so peak-hour list traffic does not always hit MongoDB.

## Tech stack

- Frontend: React (Vite) + React Router
- Backend: Express.js (`node server.js` / `npm start`)
- Database: MongoDB + Mongoose
- Auth: JWT (`jsonwebtoken`) + `bcrypt`
- Cache: `node-cache` (60s TTL)
- Events: custom `EventEmitter` for simulated SMS after booking

## Folder structure

```
/frontend   React Vite app (pages, components, AuthContext)
/backend   Express API, middleware, models, cache, events
.env.example
```

Collection names: `Customer`, `Hub`, `Parcel`.

Charge rule (Tasks 1 and 4): `charge = ₹50 + ₹20 × weightKg`; multiply by 1.5 for express; round to nearest rupee. Example: 2 kg express = (50 + 40) × 1.5 = ₹135.

## Environment

Copy `.env.example` to `.env` at the repo root **and** `backend/.env`. Never commit real secrets.

```
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=replace_with_a_long_random_secret
PORT=5000
VITE_API_URL=http://localhost:5000/api/v1
```

Frontend also has `frontend/.env.example` with `VITE_API_URL`.

## MongoDB setup

1. Install MongoDB Community or use MongoDB Atlas.
2. Create database `swiftparcel` (Mongoose creates it on first write).
3. Put the connection string in `MONGO_URI`.
4. Seed three hubs (one closed) plus a demo agent:

```bash
cd backend
npm install
npm run seed
```

Seeded accounts:

| Role | Email | Password |
| --- | --- | --- |
| Agent | agent@swiftparcel.local | agent123 |
| Customer | kavy@swiftparcel.local | customer123 |

Hubs: Ahmedabad (open), Vadodara (open), Anand (`isOperational: false`).

The register API **always** stores `role: 'customer'`. Agent accounts are created only in MongoDB / the seed script, as required.

## Backend run

```bash
cd backend
npm install
npm start
```

Starts with `node server.js` on `PORT` (default 5000).  
`npm run dev` uses `node --watch server.js`.

Middleware order: `requestLogger` → `express.json()` → routers → 404 handler → global error handler.

## Frontend run

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL (usually `http://localhost:5173`).

Routes:

| Path | Page | Guard |
| --- | --- | --- |
| `/` | LoginPage | public |
| `/book` | BookParcelPage | token required |
| `/my-parcels` | MyParcelsPage | token required |
| `/agent` | AgentPanel (`React.lazy` + `Suspense`) | role `agent` |

## REST API (`/api/v1`)

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public | Register customer (bcrypt, role forced to customer) |
| POST | `/auth/login` | Public | JWT with `id` and `role`, expiry 1h |
| GET | `/hubs` | Public | List hubs (cached) |
| PATCH | `/hubs/:id` | Agent | Toggle `isOperational`, invalidate cache |
| POST | `/parcels` | Customer | Book parcel, server-computed charge |
| GET | `/parcels/my` | Customer | Logged-in customer parcels, newest first, populate origin hub |
| PATCH | `/parcels/:id/cancel` | Owner | Cancel only if `booked` |
| PATCH | `/parcels/:id/status` | Agent | Forward-only: booked → in-transit → out-for-delivery → delivered |

Password hashes are never returned. Errors: ValidationError → 400, duplicate key 11000 → 409, CastError → 400, unknown route → 404, other → 500. Body is `{ success: false, message }` with no stack trace.

## Richardson Maturity Model

This API is **Level 2**. Resources are identified by URIs (`/parcels`, `/hubs/:id`) and HTTP verbs carry meaning (GET list, POST create, PATCH partial update) with proper status codes (201, 400, 401, 403, 404, 409). It is not Level 3 because responses do not include HATEOAS hypermedia links.

## Task 2 — lazy loading bundle size

Measured with `cd frontend && npm run build`.

| Stage | Main JS bundle | Notes |
| --- | --- | --- |
| Before `React.lazy` | **269.05 kB** (`index-BNdserxu.js`) | Agent panel inside the main chunk |
| After `React.lazy` | **269.15 kB** (`index-wcgMv_k1.js`) | Separate chunk **`AgentPanel-4G80vLGt.js` (1.93 kB)** |

The agent panel is a small page, so the main file barely shrinks. The required evidence is the **named extra chunk**: it is not downloaded until `/agent` is opened (confirm in DevTools Network, Slow 3G). Fallback text: `Loading agent tools…`.

## Task 5 — hub cache timings (`GET /api/v1/hubs`)

`node-cache` key `hubs:all`, TTL 60 seconds. Header `X-Cache: MISS` on MongoDB read, `X-Cache: HIT` from memory. `PATCH /hubs/:id` deletes the key.

Measure in Postman (or curl). First request after start or after toggle is MISS; repeats within 60s are HIT.

| Trial | MISS (ms) | HIT (ms) |
| --- | --- | --- |
| 1 | *fill from Postman* | *fill from Postman* |
| 2 | *fill from Postman* | *fill from Postman* |
| 3 | *fill from Postman* | *fill from Postman* |
| **Average** | | |

Interpretation (after you paste times): HIT is faster because the JSON is served from process memory instead of a MongoDB round-trip. The gap is larger on a remote Atlas cluster than on localhost.

```bash
# MISS then HIT
curl -D - http://localhost:5000/api/v1/hubs -o /dev/null
curl -D - http://localhost:5000/api/v1/hubs -o /dev/null
```

## Task 5 — event-driven notify

`events/parcelEvents.js` exports one `EventEmitter` instance. After `Parcel.create`, the API emits `parcel-booked` and **returns 201 immediately**. `listeners/notificationListener.js` waits 2 seconds, logs `[NOTIFY] start` and `[NOTIFY] done`. Listener errors are caught so they cannot crash the process.

Evidence: the `requestLogger` line for `POST /parcels` (response time of a few tens of ms) appears **before** `[NOTIFY] done`.

## Task 5 — scaling analysis

If SwiftParcel runs **three backend instances behind a load balancer**, `node-cache` is per-process: instance A can HIT stale hubs while instance B has already toggled a hub, so customers see inconsistent `isOperational`. The in-process `EventEmitter` only notifies listeners on the instance that handled `POST /parcels`; the other two never send the SMS. Replace the cache with a **shared store** (Redis) keyed the same way (`hubs:all`) and invalidate from every instance. Replace the emitter with a **message broker** (Redis Pub/Sub, RabbitMQ, or a queue worker) so notification work is outside the HTTP process. That matches **stateless service design**: any instance can handle any request because shared state and async work live outside local memory.

## Screenshots for `24DCS013_SetA_Report.pdf`

1. MyParcelsPage with ParcelCards, coloured status pills, and the status filter.
2. Postman `POST /api/v1/parcels` → 201.
3. Postman 400 (validation / closed hub / bad status) or 409 (duplicate email).
4. `npm run build` showing `AgentPanel-*.js` and Network Slow 3G loading that chunk only on `/agent`.
5. Postman headers `X-Cache: MISS` then `X-Cache: HIT`.
6. Console: POST logger line before `[NOTIFY] done`.
7. Compass/Atlas: a saved Parcel document (`trackingId`, refs, charge, status).
