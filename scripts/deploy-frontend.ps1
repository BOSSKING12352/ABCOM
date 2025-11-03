# deploy-frontend.ps1 - build and deploy frontend to Google Cloud Run
param(
  [string]$ProjectId = "YOUR_GCP_PROJECT_ID",
  [string]$Region = "us-central1"
)

gcloud config set project $ProjectId
gcloud config set run/region $Region

gcloud builds submit --tag gcr.io/$ProjectId/edu-frontend:latest ./frontend

gcloud run deploy edu-frontend --image gcr.io/$ProjectId/edu-frontend:latest --platform managed --allow-unauthenticated --port 80
