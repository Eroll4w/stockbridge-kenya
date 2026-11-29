# StockBridge Kenya

# StockBridge Kenya

**StockBridge Kenya** is a facility-level essential medicine inventory tracking and public availability lookup platform built to reduce medicine stockouts at local clinics and pharmacies across Kenya.

---

## The Problem

Even when national medical suppliers fulfill over 90% of facility orders, medicine availability at the patient level can drop as low as 51% in local clinics. Because roughly 75% of facilities still rely on manual stock tracking, shortages go unnoticed until shelves are empty—forcing patients to spend time and transport fare traveling from clinic to clinic in search of essential medication.

---

## Core User Roles

- **Pharmacists:** Log incoming and dispensed stock (stock-in / stock-out) and receive automated low-stock alerts before shelves run dry.
- **Facility Administrators:** Monitor stock levels across facilities and coordinate timely restocking when alerts trigger.
- **Patients:** Search for medicines by name, view nearby facilities reporting availability, and check **last-updated timestamps** before visiting.

---

## MVP 1.0 Scope

### Included Features

1. **Authentication:** Secure login for pharmacists and facility administrators.
2. **Medicine Catalog:** Standardized medicine records (name, strength, and unit of measure).
3. **Stock Logging:** Real-time stock-in and stock-out transaction tracking.
4. **Low-Stock Alerts:** Automated threshold notifications when inventory drops below safe levels.
5. **Public Medicine Search:** Patient-facing availability lookup with facility details and last-updated timestamps.
6. **Reports Dashboard:** Summary view of current stock levels, recent movements, and active alerts.

### Out of Scope (Version 1)

- Online payments or billing
- Medicine delivery logistics
- E-prescriptions or AI diagnosis
- Patient medical records or personal health data

---

## Tech Stack

- **Frontend:** HTML, CSS, JavaScript / React
- **Backend:** Node.js + Express
- **Database:** PostgreSQL

---

## Getting Started (Team Setup)

### 1. Clone the Repository

```bash
git clone https://github.com/Eroll4w/StockBridge-Kenya.git
cd StockBridge-Kenya
```

### 2. Create Your Working Branch

Create a separate branch for your assigned task before editing files so teammates do not overwrite each other's work on `main`:

```bash
git checkout -b your-feature-name
```

_(Example branch names: `frontend-ui`, `backend-api`, `database-schema`, `auth`)_

### 3. Run the Frontend in Demo Mode (no database needed)

The frontend lives in `frontend/react` (not the repo root).

```bash
cd frontend/react
npm install
npm run dev
```

Open the link Vite prints (usually http://localhost:5173). With no `frontend/react/.env` file the app runs in **demo mode**:

- Accounts are saved in your browser only. **Sign up first**, then log in.
- Demo admin: `admin@stockbridge.demo` / `Admin1234` (capital A).
- Stock data is sample data.

### 4. Switch to Connected Mode (real accounts from the database)

You need **Node.js** and **PostgreSQL** (with a password you know). Run the backend first, then the frontend.

**a) Create an empty database**, for example `stockbridge`, in pgAdmin or with `createdb stockbridge`.

**b) Set up the backend**

```bash
cd backend
copy ..\.env.example .env        # macOS/Linux: cp ../.env.example .env
```

Open `backend/.env` and fill it in:

```
PORT=5000
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/stockbridge
JWT_SECRET=paste-a-long-random-string
FRONTEND_URL=http://localhost:5173
```

Generate a secret with: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

```bash
npm install                                                   # also generates the Prisma client
npx prisma migrate deploy --config prisma7.config.ts          # creates the tables
npx prisma db seed --config prisma7.config.ts                 # sample data (WIPES existing data)
npm run dev
```

Check http://localhost:5000/health in your browser. It should respond without an error.

**c) Point the frontend at the backend.** In a second terminal:

```bash
cd frontend/react
copy .env.example .env            # macOS/Linux: cp .env.example .env
```

`frontend/react/.env` should contain `VITE_API_URL=http://localhost:5000`. Then **restart** `npm run dev` (Vite only reads `.env` on start). The "Demo mode" note disappears from the login screen when it is connected.

**d) Log in with the seeded accounts** (password for all: `Password123!`):

| Role | Email |
| --- | --- |
| Administrator | `admin@stockbridge.test` |
| Pharmacist | `john@stockbridge.test` (Kenyatta Pharmacy) |
| Pharmacist | `mary@stockbridge.test` (Machakos Level 5 Clinic) |
| Pharmacist | `peter@stockbridge.test` (Matuu Health Centre) |

The role comes from the database, so there is no role picker on login. Unknown emails and wrong passwords are rejected.

**What to expect in connected mode**

- **Pharmacist sign-up** creates a real database account and needs a valid **Facility ID** (the `id` column of the `Facility` table; check it in Prisma Studio with `npx prisma studio --config prisma7.config.ts`). Re-seeding does not reset IDs, so don't assume they are 1, 2, 3.
- **Admin accounts** are only created by the seed or directly in the database.
- **Patients** have no database account. Patient sign-up is a guest session and patient log-in is not available.
- **Stock screens still show sample data.** Only login and sign-up use the backend so far. Connecting `/medicines`, `/stock`, `/alerts`, `/reports` and `/public` to the screens is the next task.

> Never run `npm install` / `npm run dev` in the repo root: there is no app there.

---

## Team Roles

- **Research & Documentation:** Clinic workflow validation, user flows, and pitch documentation.
- **Frontend & UI/UX:** Pharmacist inventory screen, admin alert dashboard, and public medicine search page.
- **Backend & Database:** PostgreSQL schema, authentication, and REST API endpoints.
- **QA & Security:** Endpoint testing, input validation, and end-to-end demo verification.
