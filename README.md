# AirPulse

Air quality monitoring web app: live AQI, history, predictions, and alerts (email/WhatsApp/browser).

## Repository structure

```
clarity-air/
├── backend/                 # FastAPI API
│   ├── main.py
│   ├── requirements.txt
│   ├── Procfile             # Railway
│   ├── .env.example
│   ├── database/
│   │   └── schema.sql       # Run once in Supabase
│   ├── routers/
│   ├── services/
│   └── scheduler/
├── clarity-air/             # React frontend (Vite + TypeScript)
│   ├── src/
│   ├── package.json
│   ├── vite.config.ts
│   └── .env.example
├── .gitignore
└── README.md                # This file
```

## Quick start (local)

### 1. Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate   # Windows
# source .venv/bin/activate  # macOS/Linux
pip install -r requirements.txt
cp .env.example .env     # then edit .env with your keys
uvicorn main:app --reload --port 8000
```

API: http://127.0.0.1:8000 — Docs: http://127.0.0.1:8000/docs

### 2. Frontend

```bash
cd clarity-air
npm install
npm run dev
```

App: http://localhost:8080 (Vite proxies `/api` to the backend)

### 3. Database

- Create a [Supabase](https://supabase.com) project.
- In SQL Editor, run the contents of `backend/database/schema.sql`.
- Put `SUPABASE_URL` and `SUPABASE_KEY` in `backend/.env`.

## Environment variables

| Where | Variable | Required | Description |
|-------|----------|----------|-------------|
| **backend/.env** | `SUPABASE_URL` | Yes | Supabase project URL |
| **backend/.env** | `SUPABASE_KEY` | Yes | Supabase anon or service key |
| **backend/.env** | `WAQI_TOKEN` | Yes | [WAQI API](https://waqi.info/) token for AQI data |
| **backend/.env** | `SECRET_KEY` | Yes | JWT secret (long random string) |
| **backend/.env** | `SENDGRID_KEY` | No | Email alerts |
| **backend/.env** | `TWILIO_*` | No | WhatsApp alerts |
| **clarity-air/** | `VITE_API_URL` | No | Backend URL in production (default `/api` in dev) |

Copy `backend/.env.example` and `clarity-air/.env.example` to `.env` and fill in values.

## Deploying

### Backend (e.g. Railway)

1. New project → Deploy from GitHub → select this repo.
2. Root directory: set to `backend` (or deploy only the backend folder).
3. Add env vars in the dashboard (same as `backend/.env`).
4. Railway uses the `Procfile`: `web: uvicorn main:app --host 0.0.0.0 --port $PORT`.

### Frontend (e.g. Vercel or Netlify)

1. Import this repo; set **root directory** to `clarity-air`.
2. Build command: `npm run build`
3. Output directory: `dist`
4. Add env var: `VITE_API_URL` = your backend URL (e.g. `https://your-app.railway.app`).

### After deploy

- Run `backend/database/schema.sql` in Supabase if you haven’t already.
- Use the same Supabase and WAQI keys in the backend env as in local.

## Tech stack

- **Backend:** FastAPI, Supabase (PostgreSQL), Redis (optional), APScheduler, Prophet (predictions), SendGrid, Twilio
- **Frontend:** React, Vite, TypeScript, Tailwind, shadcn/ui, React Query

## Push to GitHub

1. Create a new repository on GitHub (do not add a README or .gitignore if you already have them).
2. From your machine:

   ```bash
   cd path/to/clarity-air
   git init
   git add .
   git commit -m "Initial commit: AirPulse backend + frontend"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```

3. Never commit `.env` files; use `.env.example` as a template and add real keys only in your environment or the host’s (e.g. Railway, Vercel) env settings.

## License

Private or per your choice.
