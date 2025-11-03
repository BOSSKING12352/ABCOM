# Edu Platform Starter (Node + React)

This repository is a starter scaffold for an educational platform. It includes:

- Backend: Express + Prisma (SQLite for quick dev), JWT auth, Socket.IO, file uploads (multer).
- Frontend: Vite + React, simple login and dashboard pages, Socket.IO client.

Quick start (Windows PowerShell):

1. Backend

```powershell
cd "c:\Users\BOSS KING\New folder (2)\backend"
npm install
# generate prisma client and migrate
npx prisma generate
npx prisma migrate dev --name init --skip-seed
node prisma/seed.js
npm run dev
```

2. Frontend

```powershell
cd "c:\Users\BOSS KING\New folder (2)\frontend"
npm install
npm run dev
```

Open the frontend (Vite) URL printed in the console. Default backend runs on http://localhost:4000

Notes and assumptions
- For local dev the project uses SQLite by default (file: ./dev.db). To use PostgreSQL, change `provider` in `prisma/schema.prisma` to `postgresql` and update `DATABASE_URL` in `.env`.
- The live lecture system included is a simple WebRTC signaling prototype using Socket.IO. To scale to 500+ concurrent students you should integrate an SFU (mediasoup / Janus) or use a cloud video service.
- Recordings: the frontend lecturer can record via MediaRecorder and upload the file to the backend. A robust production setup would use cloud storage (S3) and background processing.

Seeded admin

- The seed script now creates an admin user as well: `admin@example.com` / `password123`.

Next steps (recommended)
- Run `npx prisma migrate deploy` and create a proper Postgres DB for staging/production.
- Add more frontend pages: upload manager, lecture room with WebRTC controls, admin panel.
- Harden auth, add refresh tokens, and rate-limiting.

Deploying to Google Cloud Run (optional)

These instructions build and deploy the backend and frontend as two separate services on Google Cloud Run. You need the Google Cloud SDK (`gcloud`) installed and authenticated, and a GCP project selected.

1) Build and push backend container

```powershell
# set your project and region
gcloud config set project YOUR_GCP_PROJECT_ID
gcloud config set run/region us-central1

# build and push backend image to Artifact Registry / Container Registry
gcloud builds submit --tag gcr.io/YOUR_GCP_PROJECT_ID/edu-backend:latest ./backend

# deploy to Cloud Run
gcloud run deploy edu-backend --image gcr.io/YOUR_GCP_PROJECT_ID/edu-backend:latest --platform managed --allow-unauthenticated --port 4000
```

2) Build and push frontend container

```powershell
gcloud builds submit --tag gcr.io/YOUR_GCP_PROJECT_ID/edu-frontend:latest ./frontend
gcloud run deploy edu-frontend --image gcr.io/YOUR_GCP_PROJECT_ID/edu-frontend:latest --platform managed --allow-unauthenticated --port 80
```

3) Environment & Database

- For production you should use a managed Postgres instance (Cloud SQL) and set `DATABASE_URL` as a secret or environment variable in Cloud Run. The current scaffold uses SQLite for quick dev and will not work for multi-instance Cloud Run deployments.
- Configure secrets and environment variables via `gcloud run services update` or in the Cloud Run console.

Notes
- If you expect >500 concurrent students in a live lecture, integrate an SFU (mediasoup/Janus) or use a managed video service; Cloud Run alone cannot handle large-scale real-time video mixing.
- You can also deploy the frontend to a static host (Cloud Storage + CDN / Firebase Hosting) and point API calls to the backend Cloud Run URL.

CI / Automated deploy (GitHub Actions)

To enable the GitHub Actions workflow (`.github/workflows/gcloud-deploy.yml`) you must create a GCP service account, download its JSON key, and store it in your repository secrets.

Create service account & key (from Cloud Shell or gcloud CLI):

```powershell
gcloud iam service-accounts create github-deployer --display-name "GitHub Deployer"
gcloud projects add-iam-policy-binding YOUR_GCP_PROJECT_ID --member "serviceAccount:github-deployer@YOUR_GCP_PROJECT_ID.iam.gserviceaccount.com" --role "roles/run.admin"
gcloud projects add-iam-policy-binding YOUR_GCP_PROJECT_ID --member "serviceAccount:github-deployer@YOUR_GCP_PROJECT_ID.iam.gserviceaccount.com" --role "roles/storage.admin"
gcloud iam service-accounts keys create key.json --iam-account github-deployer@YOUR_GCP_PROJECT_ID.iam.gserviceaccount.com
```

Add the following repository secrets in GitHub (Settings → Secrets):
- `GCP_SA_KEY` — contents of `key.json` (as a single-line JSON string)
- `GCP_PROJECT_ID` — your GCP project id
- `GCP_REGION` — e.g. `us-central1`

After adding the secrets, push to `main` and the Actions workflow will build and deploy the backend and frontend to Cloud Run.

Local deploy scripts

You can also deploy from your workstation using the provided PowerShell scripts in `scripts/` (they require `gcloud` authenticated):

```powershell
cd "C:\Users\BOSS KING\New folder (2)"
.\scripts\deploy-backend.ps1 -ProjectId YOUR_GCP_PROJECT_ID -Region us-central1
.\scripts\deploy-frontend.ps1 -ProjectId YOUR_GCP_PROJECT_ID -Region us-central1
```


In-app Help

The frontend now includes a dedicated Help page accessible at `/help` (also available in the Dashboard nav). It shows quick-start instructions and API examples for Student, Lecturer and Admin roles.

One-command run helpers

If you have Node.js installed, you can run the provided PowerShell helper which installs deps, migrates & seeds the DB, and launches backend and frontend in separate windows:

```powershell
cd "C:\Users\BOSS KING\New folder (2)"
.\run-dev.ps1
```

If you prefer Docker, use docker-compose (make sure Docker Desktop is running):

```powershell
cd "C:\Users\BOSS KING\New folder (2)"
docker-compose up --build
```

Switching to Postgres (Cloud SQL) for production

The scaffold ships with SQLite for quick local development. For production you should run Postgres (Cloud SQL on GCP). High-level steps:

1. Create a Cloud SQL Postgres instance

```powershell
gcloud sql instances create edu-postgres --database-version=POSTGRES_15 --tier=db-f1-micro --region=us-central1
gcloud sql users set-password postgres --instance=edu-postgres --password="SOME_STRONG_PASSWORD"
gcloud sql databases create edu_db --instance=edu-postgres
```

2. Get the instance connection name

```powershell
gcloud sql instances describe edu-postgres --format="value(connectionName)"
# e.g. PROJECT:region:edu-postgres
```

3. Update Prisma to use Postgres

- In `backend/prisma/schema.prisma` change the datasource provider to `postgresql` and ensure the URL uses `env("DATABASE_URL")`.
- Example DATABASE_URL (connects via Cloud SQL unix socket):

```
postgresql://DB_USER:DB_PASSWORD@/DB_NAME?host=/cloudsql/PROJECT:REGION:INSTANCE
```

4. Configure Cloud Run to connect to Cloud SQL

- When deploying the backend to Cloud Run, attach the Cloud SQL instance and set the `DATABASE_URL` environment variable. Example:

```powershell
gcloud run deploy edu-backend \
	--image gcr.io/YOUR_GCP_PROJECT_ID/edu-backend:latest \
	--platform managed --region us-central1 --allow-unauthenticated --port 4000 \
	--add-cloudsql-instances=PROJECT:REGION:edu-postgres \
	--set-env-vars "DATABASE_URL=postgresql://postgres:YOUR_DB_PASSWORD@/edu_db?host=/cloudsql/PROJECT:REGION:edu-postgres"
```

Security note: avoid embedding DB passwords directly in command lines. Store credentials in Secret Manager and pass them as environment variables to Cloud Run (see below).

Running Prisma migrations in CI / before deploy

It's best to run `prisma migrate deploy` from a controlled environment (CI job or a one-off admin step) rather than letting every container attempt migrations at startup. Example GitHub Actions job step that runs migrations using the service account with access to your database:

```yaml
- name: Run Prisma migrations
	env:
		DATABASE_URL: ${{ secrets.DATABASE_URL }}
	run: |
		cd backend
		npx prisma migrate deploy
```

Store `DATABASE_URL` in GitHub Secrets or use a short-lived service account that can read secrets from Secret Manager.

Using Secret Manager for credentials

1. Store DB credentials or full DATABASE_URL in Secret Manager:

```powershell
echo -n "postgresql://postgres:YOUR_DB_PASSWORD@/edu_db?host=/cloudsql/PROJECT:REGION:edu-postgres" | gcloud secrets create DATABASE_URL --data-file=-
```

2. Grant the Cloud Run service account access to the secret and configure the secret as an environment variable in Cloud Run or fetch it at container startup.

Helpful `gcloud` commands

- Set an env var on an existing Cloud Run service from Secret Manager:

```powershell
gcloud run services update edu-backend --update-secrets DATABASE_URL=DATABASE_URL:latest --region us-central1
```

Troubleshooting tips
- If you see connection errors, ensure the service account used by Cloud Run has the Cloud SQL Client role and that the `--add-cloudsql-instances` flag was used at deploy time.
- For debugging, you can run a small container that has `psql` and attempt to connect through the Cloud SQL socket to validate networking and credentials.


