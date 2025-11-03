# run-dev.ps1 - Setup and start backend and frontend dev servers on Windows PowerShell
# Usage: right-click -> Run with PowerShell, or run: .\run-dev.ps1 from this folder
# NOTE: Requires Node.js (node & npm) installed and on PATH.

$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Running setup from: $root"

# Backend setup
Push-Location (Join-Path $root 'backend')
Write-Host "Installing backend dependencies..."
npm install
if ($LASTEXITCODE -ne 0) { Write-Error "npm install failed for backend"; exit 1 }

Write-Host "Generating Prisma client..."
npx prisma generate

Write-Host "Applying migrations (dev)..."
npx prisma migrate dev --name init --skip-seed

Write-Host "Seeding database..."
node prisma/seed.js

# Start backend in a new PowerShell window
Write-Host "Starting backend (new window)..."
Start-Process powershell -ArgumentList "-NoExit -Command cd `"$(Join-Path $root 'backend')`" ; node src/index.js" -WindowStyle Normal

Pop-Location

# Frontend setup
Push-Location (Join-Path $root 'frontend')
Write-Host "Installing frontend dependencies..."
npm install
if ($LASTEXITCODE -ne 0) { Write-Error "npm install failed for frontend"; exit 1 }

# Start frontend in a new PowerShell window (Vite will print URL)
Write-Host "Starting frontend (new window)..."
Start-Process powershell -ArgumentList "-NoExit -Command cd `"$(Join-Path $root 'frontend')`" ; npm run dev --silent" -WindowStyle Normal

Pop-Location

Write-Host "Started backend and frontend in new PowerShell windows. Backend: http://localhost:4000 ; Frontend: Vite URL printed in frontend window (usually http://localhost:5173)."
