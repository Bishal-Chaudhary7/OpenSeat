# OpenSeat
<<<<<<< HEAD

**Find work that fits your life.**

OpenSeat is a full-stack MERN job portal with explainable, content-based job recommendations. Candidates build one thoughtful profile and get matched roles with a visible score; employers post roles and move applicants through a clear pipeline.

Everything is styled with hand-written CSS in `client/src/main.css` — no Tailwind, no CSS framework.

---

## Features

### For job seekers
- JWT authentication with role-based accounts
- Browse, search, filter (type, experience, salary, remote, category) and sort jobs
- Personalized recommendations scored out of 100, with matched skills and reasons
- Save jobs to a shortlist
- Apply with a cover note and resume link
- Dashboard with application stats, profile strength and recent activity
- Applications tracker with status tabs and withdraw
- Editable profile (skills, bio, experience, resume, links) with live completeness scoring

### For employers
- Register a company account and manage a company profile
- Post, edit, close/reopen and delete job listings
- Employer dashboard with posting and pipeline stats
- Applicant list per role, filterable by status
- Move candidates through `applied → reviewing → shortlisted → hired / rejected`
- Public company pages with open roles

### Platform
- Public home page with live stats, categories and recommendation preview
- Company/candidate public profile pages
- Toast notifications, modals, confirm dialogs and accessible focus/escape handling
- Responsive layout across mobile, tablet and desktop
- Every page requires a real registered account (JWT-protected frontend and API)

---

## Tech stack

| Layer    | Tools |
| -------- | ----- |
| Frontend | React 18, Vite, React Router 6, Axios, lucide-react, hand-written CSS |
| Backend  | Node.js, Express 4, Mongoose 8, JWT, bcryptjs, helmet, morgan |
| Database | MongoDB (local mongod, Atlas, or automatic locally managed mongod with disk persistence for development) |

---

## Project structure

```
jobportal/
├── client/                 # React + Vite frontend
│   └── src/
│       ├── components/      # UI kit, layout, job card, filters…
│       ├── context/         # Auth + toast providers
│       ├── lib/             # API client, helpers, constants, profile scoring
│       ├── pages/           # Route screens
│       ├── App.jsx          # Route table
│       ├── main.jsx         # Entry point (imports main.css)
│       └── main.css         # Complete hand-written design system
├── server/                 # Express API
│   └── src/
│       ├── config/          # Database connection + in-memory fallback
│       ├── middleware/      # Auth, error handling
│       ├── models/          # User, Job, Application
│       ├── routes/          # auth, users, jobs, applications, dashboards, meta
│       └── utils/           # Recommendations, job enrichment, categories, seed
├── package.json             # npm workspaces + root scripts
└── server/.env.example
```

---

## Getting started

### Prerequisites
- **Node.js 18+** and npm
- MongoDB: point `MONGO_URI` at your own local `mongod` or MongoDB Atlas. If no server is reachable at `MONGO_URI` during development, the API automatically starts a real local `mongod` (managed by `mongodb-memory-server`) with WiredTiger data persisted under `server/.mongo-data/`.

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Config files are included for local development:

- `server/.env` — API port, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `AUTO_SEED=false`
- `client/.env.local` — `VITE_API_URL=/api` and `VITE_PROXY_TARGET=http://localhost:5000`

To configure from scratch, copy `server/.env.example` to `server/.env` and set a strong random `JWT_SECRET`. Set `MONGO_URI` to your own MongoDB (local or Atlas) and `AUTO_SEED=false`.

### 3. Run the app

```bash
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:5000/api/health

All pages require login. Create a real account on `/register` (job seeker or employer) — it is saved to MongoDB with a bcrypt-hashed password, and login returns a signed JWT used for every authenticated request. No demo accounts or one-click logins exist.

> The first automatic local MongoDB start may download a `mongod` binary. It is cached in `~/.cache/mongodb-binaries` for later runs.

### Useful scripts

| Command | Description |
| ------- | ----------- |
| `npm run dev` | Run API and client together |
| `npm run dev:server` | Run the API only |
| `npm run dev:client` | Run the Vite client only |
| `npm run build` | Build the client for production |
| `npm start` | Start the API in production mode |
| `npm run seed` | Optional: reset and load sample listings/accounts for testing |

---

## How recommendations work

Matching is deterministic and explainable — no black box. Each open job is scored against the seeker's profile out of **100**:

| Signal | Weight |
| ------ | ------ |
| Skill overlap | 55 |
| Role/title alignment | 15 |
| Location fit (including remote) | 12 |
| Experience fit | 10 |
| Freshness | 8 |

The API returns the total `score`, the `matchedSkills`, a human-readable `reasons` list and the `breakdown`, so the UI can show exactly why a role surfaced. Applied roles are excluded from recommendations.

Implementation: `server/src/utils/recommend.js`.

---

## API overview

Base URL: `/api`

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| `POST` | `/auth/register` | Create a seeker or employer account |
| `POST` | `/auth/login` | Log in and receive a JWT |
| `GET` | `/auth/me` | Current user |
| `PATCH` | `/users/me` | Update profile |
| `GET` | `/users/:id/public` | Public company/candidate profile |
| `GET` | `/jobs` | Search, filter, sort and paginate jobs |
| `GET` | `/jobs/:id` | Job detail + similar roles |
| `POST` | `/jobs` | Create a job (employer) |
| `PATCH` | `/jobs/:id` | Update a job (owner) |
| `DELETE` | `/jobs/:id` | Delete a job and its applications (owner) |
| `POST` | `/jobs/:id/save` | Toggle saved job (seeker) |
| `POST` | `/jobs/:id/apply` | Apply to a job (seeker) |
| `GET` | `/jobs/:id/applicants` | Applicants for a role (owner) |
| `GET` | `/jobs/saved` | Saved jobs (seeker) |
| `GET` | `/applications/mine` | Your applications (seeker) |
| `PATCH` | `/applications/:id/status` | Update status (employer) |
| `DELETE` | `/applications/:id` | Withdraw an application (seeker) |
| `GET` | `/recommendations` | Scored, explainable recommendations |
| `GET` | `/dashboard/seeker` | Seeker dashboard payload |
| `GET` | `/dashboard/employer` | Employer dashboard payload |
| `GET` | `/meta/stats` | Public platform counts |
| `GET` | `/meta/categories` | Categories with open-role counts |

Protected routes expect `Authorization: Bearer <token>`.

---

## Environment variables

Defined in `server/.env.example`:

| Variable | Default | Purpose |
| -------- | ------- | ------- |
| `PORT` | `5000` | API port |
| `NODE_ENV` | `development` | Enables local mongod fallback outside production |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/openseat` | MongoDB connection string |
| `USE_MEMORY_DB` | `true` in development | Set `false` to disable the local mongod fallback |
| `MONGO_DB_PATH` | `server/.mongo-data` | Persistent data directory for the fallback mongod |
| `JWT_SECRET` | dev value | Signing secret — change in production |
| `CLIENT_URL` | all origins | Comma-separated allowed CORS origins |
| `AUTO_SEED` | `false` | Set `true` only if you want sample data when the DB is empty |

Client env (`client/.env.local`): `VITE_API_URL` defaults to `/api` (proxied by Vite to `VITE_PROXY_TARGET`, default `http://localhost:5000`).

---

## Routes

| Path | Page |
| ---- | ---- |
| `/` | Landing page |
| `/jobs` | Job board |
| `/jobs/:id` | Job detail |
| `/recommended` | Personalized recommendations |
| `/company/:id` | Public company page |
| `/login`, `/register` | Authentication |
| `/dashboard` | Seeker dashboard |
| `/applications` | Seeker applications |
| `/saved` | Saved jobs |
| `/profile` | Profile editor (both roles) |
| `/employer` | Employer dashboard |
| `/employer/jobs/new` | Post a job |
| `/employer/jobs/:id/edit` | Edit a job |
| `/employer/jobs/:id/applicants` | Applicant pipeline |

---

## Notes for production

- Set a strong `JWT_SECRET` and `NODE_ENV=production`.
- Point `MONGO_URI` at a managed MongoDB instance; the in-memory fallback is disabled in production.
- Build the client with `npm run build` and serve `client/dist` from your host or a CDN.
- Set `CLIENT_URL` to restrict CORS to your deployed frontend.

---

Built with the MERN stack. Find your seat.
=======
OpenSeat is a MERN Stack-based job portal that connects job seekers with employers. It features intelligent job recommendations, job searching and filtering, user authentication, job applications, and job management, helping candidates discover relevant career opportunities while enabling recruiters to find the right talent.


<img width="1919" height="960" alt="image" src="https://github.com/user-attachments/assets/868a8e35-78eb-492e-bbe9-8318e4bc5995" />
>>>>>>> 111f74280bcb72022f7dbbcdeada1cd81151dcf3
