Instructions to publish this project to GitHub (PowerShell)

1. Install Git and GitHub CLI if you haven't already:

- Git: https://git-scm.com/download/win
- GitHub CLI (gh): https://github.com/cli/cli#installation

2. From PowerShell (run as normal user):

```powershell
cd "C:\Users\BOSS KING\New folder (2)"
# Initialize local repo
git init
git add .
git commit -m "Initial scaffold: edu platform starter"

# Create remote repo using GitHub CLI (you will be prompted to login if necessary)
# Replace "edu-platform-starter" with your preferred repo name
gh repo create YOUR_USERNAME/edu-platform-starter --public --source=. --remote=origin --push

# If you don't have gh, create the repo on github.com and then run:
# git remote add origin https://github.com/YOUR_USERNAME/edu-platform-starter.git
# git branch -M main
# git push -u origin main
```

3. After pushing
- The CI workflow runs on GitHub to install deps and attempt a build.
- To host the frontend as static site: build frontend locally or via CI and deploy to GitHub Pages, Netlify, or Vercel.

Notes:
- CI uses Node 22 and attempts to run `npm ci` in each package. If your environment needs Node LTS 18, update `.github/workflows/ci.yml` accordingly.
- If you plan to use Docker or cloud hosting for backend, add environment variables and secrets in the repository settings.
