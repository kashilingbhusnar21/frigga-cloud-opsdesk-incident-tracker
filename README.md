# OpsDesk — Lightweight Incident & Bug Tracker

OpsDesk is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) application built for engineering and DevOps teams to log production incidents or bugs, track their lifecycle (`Open` -> `Investigating` -> `Resolved`), filter by urgency, and maintain an investigation timeline.

---

## Features

- **Live Summary Dashboard:** Real-time counts for Total, Open, Investigating, Resolved, and Critical Open incidents.
- **Incident Logging:** Create incidents with title, affected service name, severity (`Low`, `Medium`, `High`, `Critical`), reporter, optional assignee, and description.
- **Search & Multi-Filter:** Filter incidents by status and severity, and search across title, service name, reporter, or assignee.
- **Lifecycle & Investigation Timeline:** Update incident status/severity/assignee, automatically track `resolvedAt` timestamps, add timestamped investigation notes, and delete resolved/test incidents with confirmation.
- **Validation & Error Handling:** Request payload validation middleware, Mongoose schema validation, and centralized JSON error responses.

---

## Tech Stack

- **Frontend:** React 19, Vite, CSS3
- **Backend:** Node.js, Express.js, Morgan, CORS
- **Database:** MongoDB Atlas + Mongoose ODM
- **Testing:** Jest, Supertest

---

## Architecture

```text
opsdesk/
├── client/                     # React + Vite frontend
│   ├── src/
│   │   ├── api/incidentApi.js  # Centralized fetch wrapper & error normalization
│   │   ├── components/         # StatsBar, FilterBar, IncidentList, Modals
│   │   ├── App.jsx             # State & dashboard coordination
│   │   └── index.css           # Responsive styling
│   └── vite.config.js          # Dev proxy (/api -> http://localhost:5000)
│
└── server/                     # Express + Mongoose REST API
    ├── src/
    │   ├── config/db.js        # MongoDB connection
    │   ├── models/Incident.js  # Incident & embedded Note schemas
    │   ├── middleware/         # Request validation & centralized error handler
    │   ├── controllers/        # Business logic for CRUD, stats, and notes
    │   ├── routes/             # /api/incidents routes
    │   ├── app.js              # Express app setup (imported by server & tests)
    │   └── server.js           # Entry point
    └── tests/incidents.test.js # Jest + Supertest API integration tests
```

### REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | API health check |
| `GET` | `/api/incidents` | List incidents (supports `?status=&severity=&search=`) |
| `GET` | `/api/incidents/stats` | Dashboard aggregate counts |
| `POST` | `/api/incidents` | Create a new incident |
| `GET` | `/api/incidents/:id` | Get a single incident |
| `PATCH` | `/api/incidents/:id` | Update status, severity, assignee, or details |
| `POST` | `/api/incidents/:id/notes` | Append an investigation note |
| `DELETE` | `/api/incidents/:id` | Delete an incident |

---

## Setup & Installation

### Prerequisites
- Node.js (v18+ LTS)
- MongoDB Atlas cluster (or local MongoDB instance)

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd opsdesk
```

### 2. Configure & start the Backend (`server/`)
```bash
cd server
npm install
```

Create `server/.env` from `server/.env.example`:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/opsdesk?retryWrites=true&w=majority
CLIENT_ORIGIN=http://localhost:5173
```

Start the backend:
```bash
npm run dev
```

### 3. Configure & start the Frontend (`client/`)
Open a second terminal:
```bash
cd client
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## Running Tests

Backend integration tests (runs against `opsdesk_test` database and cleans up after each test):
```bash
cd server
npm test
```

---

## Screenshots / Demo

### Incident Dashboard
![OpsDesk Dashboard](./screenshots/dashboard.png)

### Log New Incident Modal
![Log New Incident Modal](./screenshots/new-incident.jpg)

### Status Filtering (Resolved Incidents)
![Filtered Resolved View](./screenshots/filtered-resolved.png)

---

## Known Limitations

- **No Authentication / RBAC:** Intentionally omitted so reviewers can test all workflows immediately without creating accounts. Adding JWT authentication is straightforward via Express middleware.
- **No Pagination:** The incident list currently loads all matching records, which works well for small-to-medium datasets but would need cursor/page pagination at scale.
- **No Real-time WebSockets:** Updates appear on action or refresh rather than pushing live across multiple browser tabs.

---

## AI Development Experience (Code0 VS Code Extension)

I used the **Code0 (CodeZero)** VS Code extension (`frigga.code0`) during development for codebase understanding, feature enhancement, testing, and error-handling review:

1. **Activity 1 — Understanding `resolvedAt` Lifecycle & Edge Cases (`incidentController.js` & `Incident.js`)**
   - **How Code0 helped:** Explained how `updateIncident` copies allowed fields and calls `incident.save()`, triggering the Mongoose `pre('save')` hook to set `resolvedAt` when `status` changes to `Resolved` and reset it to `null` when reopened. Also highlighted that resolution history is not retained across multiple reopen/resolve cycles.
   - **What I independently verified:** Inspected `server/src/controllers/incidentController.js` and `server/src/models/Incident.js` to confirm `resolvedAt` is never accepted directly from `req.body` and is only updated on `status` modification.
   - **Outcome:** Confirmed the status-to-timestamp lifecycle works as intended and documented single-timestamp behavior as a known design choice.

2. **Activity 2 — Displaying `resolvedAt` Timestamp in `IncidentDetailModal.jsx`**
   - **How Code0 helped:** Added the formatted `resolvedAt` timestamp to the modal header in `client/src/components/IncidentDetailModal.jsx` whenever `incident.resolvedAt` is present, matching the existing timeline date formatting.
   - **What I independently verified:** Checked the updated JSX and verified the Vite production build (`npm run build`) succeeded without errors.
   - **Outcome:** Users can now see exactly when an incident was resolved directly in the detail modal header.

3. **Activity 3 — Adding Invalid Severity Integration Test (`server/tests/incidents.test.js`)**
   - **How Code0 helped:** Generated a Jest + Supertest integration test verifying that `PATCH /api/incidents/:id` rejects an invalid `severity` value with HTTP `400`.
   - **What I independently verified:** Reviewed the test assertions against the Mongoose `SEVERITIES` enum and diagnosed a MongoDB Atlas connection timeout caused by Jest's default 5s hook timeout and IP allowlist settings.
   - **Outcome:** Expanded the backend test suite from 9 to 10 integration tests covering invalid `PATCH` payloads.

4. **Activity 4 — Reviewing Frontend API Error Handling (`client/src/api/incidentApi.js`)**
   - **How Code0 helped:** Audited `request()` in `client/src/api/incidentApi.js` and identified three gaps: unhandled `fetch()` network rejections, `204 No Content` responses, and non-JSON responses causing a `TypeError` on `payload.data`.
   - **What I independently verified:** Updated `request()` to preserve `AbortError`, wrap network failures with a clear message, handle `204`, and validate `Content-Type: application/json` before parsing, then verified `npm run build`.
   - **Outcome:** Improved frontend resilience and user-facing error messages when the backend is unreachable or returns unexpected responses.
