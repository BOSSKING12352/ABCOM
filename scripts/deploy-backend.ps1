# deploy-backend.ps1 - build and deploy backend to Google Cloud Run
# Requires gcloud CLI and authentication (gcloud auth login)
param(
  [string]$ProjectId = "YOUR_GCP_PROJECT_ID",
  [string]$Region = "us-central1"
)

gcloud config set project $ProjectId
gcloud config set run/region $Region

gcloud builds submit --tag gcr.io/$ProjectId/edu-backend:latest ./backend

gcloud run deploy edu-backend --image gcr.io/$ProjectId/edu-backend:latest --platform managed --allow-unauthenticated --port 4000
