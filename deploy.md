# CampusAI — Production Deployment Guide
**End-to-End Deployment Walkthrough for FastAPI, React/Vite, MongoDB Atlas & Google Gemini**

This guide provides step-by-step instructions to take the **CampusAI RAG-Based College Chatbot** from your local development environment to production.

---

## Architecture & Production URL Concept

Before beginning, understand the distinction between your local environment and your cloud deployment:

| Layer | Local Development | Cloud Production |
| :--- | :--- | :--- |
| **Frontend UI** | `http://localhost:5173` (or `5174`) | `https://YOUR-FRONTEND.vercel.app` (Vercel) |
| **Backend API** | `http://localhost:8000` (or `127.0.0.1:8000`) | `https://YOUR-BACKEND.onrender.com` (Render) |
| **Database** | Local JSON Fallback / Cloud Atlas | **MongoDB Atlas Cloud Database** |
| **AI Synthesis** | Local Mock / Google Gemini | **Google Gemini API (`gemini-2.5-flash`)** |

* **Localhost** (`http://localhost:...`) only exists on your individual machine. External users or cloud servers cannot access it.
* **Production URLs** (`.onrender.com` and `.vercel.app`) are publicly addressable HTTPS endpoints accessible over the Internet.
* In production, the React frontend hosted on Vercel sends HTTP requests across the Internet to the FastAPI backend on Render, which queries MongoDB Atlas and the Google Gemini API.

```
┌──────────────────────────────────────┐       ┌──────────────────────────────────────┐
│       Vercel (React + Vite)          │       │        Render (FastAPI + RAG)        │
│  https://YOUR-FRONTEND.vercel.app    │ ────> │   https://YOUR-BACKEND.onrender.com  │
└──────────────────────────────────────┘       └──────────────────┬───────────────────┘
                                                                  │
                                            ┌─────────────────────┴───────────────────┐
                                            ▼                                         ▼
                             ┌──────────────────────────────┐        ┌──────────────────────────────┐
                             │        MongoDB Atlas         │        │      Google Gemini API       │
                             │  (Users, Chats, Feedback)    │        │  (Embeddings & Synthesis)    │
                             └──────────────────────────────┘        └──────────────────────────────┘
```

---

## Phase 1: Git & GitHub Repository Setup

### Step 1: Verify `.gitignore` Files
The repository includes three `.gitignore` files to ensure credentials, virtual environments, node modules, and local databases are **never** tracked:

1. **Root `.gitignore`** ([`.gitignore`](file:///c:/Users/poorn/OneDrive/Desktop/RAG-Based%20College%20Chatbot/.gitignore)): Protects the repository top-level.
2. **Server `.gitignore`** ([`server/.gitignore`](file:///c:/Users/poorn/OneDrive/Desktop/RAG-Based%20College%20Chatbot/server/.gitignore)): Ignores `server/.env`, `venv/`, `__pycache__/`, `.pytest_cache/`, `data/`, and `uploads/`.
3. **Client `.gitignore`** ([`client/.gitignore`](file:///c:/Users/poorn/OneDrive/Desktop/RAG-Based%20College%20Chatbot/client/.gitignore)): Ignores `client/.env`, `node_modules/`, `dist/`, and `.local`.

> [!CAUTION]
> **NEVER commit or push `.env` files.** Your real API keys and database passwords must remain exclusively in your local `.env` and be entered manually into the Render/Vercel web dashboards.

### Step 2: Check for Secrets Before First Commit
Run this check in your terminal to ensure no `.env` files will be tracked:
```powershell
# Open terminal at the project root:
cd "c:\Users\poorn\OneDrive\Desktop\RAG-Based College Chatbot"

# Verify that .env is ignored and only .env.example files exist for git
Get-ChildItem -Recurse -Filter "*.env*" | Select-Object FullName
```
You should see that `server/.env` and `client/.env` are ignored by git, while `server/.env.example` and `client/.env.example` remain trackable.

### Step 3: Install Git (If Not Already Installed)
If `git` is not yet recognized in your PowerShell terminal, install it using Windows Package Manager:
```powershell
winget install --id Git.Git -e --source winget
```
*After installation completes, close and reopen your PowerShell terminal so `git` is in your system PATH.*

### Step 4: Initialize Git & Commit Files
From the project root directory, run:
```powershell
# 1. Initialize git repository
git init

# 2. Stage all files (respecting .gitignore)
git add .

# 3. Verify staged files do NOT contain .env, venv, or node_modules
git status

# 4. Create your initial commit
git commit -m "Initial commit: CampusAI RAG college chatbot ready for deployment"
```

### Step 5: Create a GitHub Repository
1. Log into your account at [GitHub](https://github.com/).
2. Click the **+** (New repository) icon in the top-right corner.
3. Set the repository name (e.g., `campusai-college-chatbot`).
4. Choose **Public** or **Private** based on your preference.
5. **Do not** check "Add a README file", "Add .gitignore", or "Choose a license" (we already have them locally).
6. Click **Create repository**.

### Step 6: Connect and Push to GitHub
Copy the commands provided on your new GitHub repository page:
```powershell
# Replace YOUR_USERNAME and YOUR_REPO with your actual GitHub details:
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/campusai-college-chatbot.git
git push -u origin main
```
Confirm on GitHub that your repository contains `server/`, `client/`, `README.md`, `deploy.md`, and `.gitignore`, and that **no `.env` file appears**.

---

## Phase 2: Deploy Backend to Render

[Render](https://render.com/) provides free-tier hosting for Python web services with native support for FastAPI and Uvicorn.

### Step 7: Create a New Web Service on Render
1. Sign in or create a free account at [render.com](https://render.com/).
2. Click **New +** in the top navigation and select **Web Service**.
3. Choose **Build and deploy from a Git repository**.
4. Connect your GitHub account and select your `campusai-college-chatbot` repository.

### Step 8: Configure the Render Web Service
Fill in the deployment configuration fields with the exact values below:

| Setting | Recommended Value | Explanation |
| :--- | :--- | :--- |
| **Name** | `campusai-backend` (or your chosen name) | This forms your URL: `https://YOUR-BACKEND.onrender.com` |
| **Region** | Singapore or Oregon (choose closest to you) | Data center location |
| **Branch** | `main` | Production Git branch |
| **Root Directory** | `server` | **IMPORTANT**: Tells Render the backend lives in `/server` |
| **Runtime** | `Python 3` | Python runtime environment |
| **Build Command** | `pip install -r requirements.txt` | Installs all FastAPI, PyMongo, PyMuPDF, and AI libraries |
| **Start Command** | `uvicorn app.main:app --host 0.0.0.0 --port $PORT` | Starts the production ASGI server on Render's assigned port |
| **Instance Type** | `Free` | Free tier instance |

### Step 9: Configure Backend Environment Variables on Render
Click on **Advanced** or navigate to the **Environment** tab on Render. Add each environment variable individually:

| Key | Value / Instructions |
| :--- | :--- |
| `ENVIRONMENT` | `production` |
| `PORT` | `8000` *(Render overrides this automatically with its dynamic `$PORT`)* |
| `FRONTEND_URL` | `http://localhost:5173` *(Temporary placeholder; you will update this in Phase 4 once your Vercel URL is ready)* |
| `JWT_SECRET` | Generate a secure 32-character string (e.g., `campusai_prod_secret_token_987654321`) |
| `JWT_ALGORITHM` | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `1440` |
| `MONGODB_URI` | Your full MongoDB Atlas connection string *(from your local `server/.env`)* |
| `MONGODB_DB_NAME` | `campusai` |
| `GEMINI_API_KEY` | Your Google Gemini API Key *(from your local `server/.env` or Google AI Studio)* |
| `GEMINI_MODEL` | `gemini-2.5-flash` |
| `SIMILARITY_THRESHOLD` | `0.15` |
| `TOP_K` | `4` |
| `DEFAULT_LANGUAGE` | `English` |

> [!IMPORTANT]
> **MongoDB Atlas Network Whitelist Requirement**:
> Make sure your MongoDB Atlas cluster allows incoming connections from Render:
> 1. In MongoDB Atlas, go to **Network Access** under Security.
> 2. Click **Add IP Address**.
> 3. Select **Allow Access from Anywhere** (`0.0.0.0/0`) and click **Confirm**. Without this, Render will not be able to connect to Atlas.

### Step 10: Deploy & Verify Backend Health
1. Click **Create Web Service**.
2. Render will clone your repository, run `pip install -r requirements.txt`, and start Uvicorn.
3. Once the logs display `Application startup complete` and `CampusAI backend successfully initialized`, copy your Render URL:
   `https://YOUR-BACKEND.onrender.com`
4. Open the health endpoint in your browser:
   ```
   https://YOUR-BACKEND.onrender.com/api/health
   ```
   You should receive a JSON response confirming status:
   ```json
   {
     "status": "healthy",
     "database": "mongodb",
     "version": "1.0.0",
     "environment": "production"
   }
   ```

### Step 11: Seed Official Documents to MongoDB Atlas
Your backend is connected to MongoDB Atlas. To populate the knowledge base with the official college documents (Admissions, Fees, Hostel, Exams, Placements):
1. In the Render Dashboard for your service, click the **Shell** tab on the left.
2. Run:
   ```bash
   python seed_documents.py
   ```
3. The script will load all 5 official handbooks, generate embeddings, and index them into MongoDB Atlas.

---

## Phase 3: Deploy Frontend to Vercel

[Vercel](https://vercel.com/) provides high-speed global CDN hosting for React/Vite single-page applications.

### Step 12: Import Repository into Vercel
1. Sign in or create a free account at [vercel.com](https://vercel.com/).
2. Click **Add New...** -> **Project**.
3. Select your `campusai-college-chatbot` GitHub repository and click **Import**.

### Step 13: Configure Vercel Project Settings
Under the **Configure Project** screen, set:

| Setting | Value |
| :--- | :--- |
| **Project Name** | `campusai-college-chatbot` (or your preferred name) |
| **Framework Preset** | `Vite` |
| **Root Directory** | Click **Edit**, select `client`, and click **Continue** |
| **Build Command** | `npm run build` (default) |
| **Output Directory** | `dist` (default) |
| **Install Command** | `npm install` (default) |

### Step 14: Set the Production API URL on Vercel
In the **Environment Variables** section on Vercel, add:

* **Name**: `VITE_API_URL`
* **Value**: `https://YOUR-BACKEND.onrender.com/api`

> [!NOTE]
> Make sure to replace `YOUR-BACKEND` with your actual Render service name, and ensure `/api` is included at the end (e.g. `https://campusai-backend.onrender.com/api`).

### Step 15: Single Page Application Routing (`vercel.json`)
The project includes [`client/vercel.json`](file:///c:/Users/poorn/OneDrive/Desktop/RAG-Based%20College%20Chatbot/client/vercel.json):
```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```
This ensures that direct navigation or refreshing on routes like `/chat`, `/dashboard`, `/settings`, or `/admin` routes correctly to `index.html` instead of giving a Vercel 404 error.

### Step 16: Deploy Frontend
1. Click **Deploy**.
2. Vercel will build the React bundle and deploy it to a global edge network in ~30 seconds.
3. Once complete, copy your production frontend URL:
   `https://YOUR-FRONTEND.vercel.app`

---

## Phase 4: Connect Services & Update CORS

Now that your frontend has a live production URL, link it back to your Render backend to complete the security handshake.

### Step 17: Update `FRONTEND_URL` on Render
1. Go back to your [Render Dashboard](https://dashboard.render.com/).
2. Select your `campusai-backend` service and open the **Environment** tab.
3. Locate `FRONTEND_URL`.
4. Update its value from the local placeholder to your actual Vercel production URL:
   ```
   FRONTEND_URL = https://YOUR-FRONTEND.vercel.app
   ```
   *(Do NOT include a trailing slash)*
5. Click **Save Changes**.
6. Render will automatically initiate a quick redeploy with the updated CORS configuration.

---

## Phase 5: Production Verification & Testing Checklist

Once both services are active, perform a complete walkthrough of the live application at `https://YOUR-FRONTEND.vercel.app`:

### 1. Connection & Authentication
- [ ] Open `https://YOUR-FRONTEND.vercel.app/login`.
- [ ] Log in with the default administrator account:
  - **Email**: `admin@campusai.edu`
  - **Password**: `Admin@123`
- [ ] Verify you are redirected to the **Dashboard** and that your name and role appear correctly.
- [ ] Log out, navigate to `/register`, create a new student account, and verify successful login.

### 2. MongoDB Atlas Persistence
- [ ] Refresh the page while logged in. Verify your session persists via JWT stored in `localStorage`.
- [ ] Open the **Settings** page (`/settings`).
- [ ] Update your Full Name (e.g., to "Alex Morgan"). Save changes and refresh the page to verify the update persists in MongoDB Atlas.
- [ ] Confirm your Campus Role is locked as **Read Only** with the institutional verification badge.

### 3. Grounded RAG Chat & Official Citations
- [ ] Navigate to the **Chat Assistant** (`/chat`).
- [ ] Verify the clean landing layout:
  - Header: **CampusAI**
  - Informational cards: **Document Ingestion**, **Hallucination Guardrails**, and **Verified Sources**.
  - 5 Suggested Topics.
- [ ] Click a suggested topic: *"What is the annual tuition fee for AI & Data Science?"*
- [ ] Verify the response:
  - Formatted cleanly with bold figures (e.g. `INR 1,25,000`).
  - No raw Markdown symbols (`###`, `*`).
  - Displays verified source citations with document name and page number.
- [ ] Click **Read Aloud** to test browser speech synthesis.

### 4. Hallucination Guardrail Check
- [ ] Ask an out-of-domain question:
  *"What is the recipe for chocolate chip cookies?"*
- [ ] Verify the guardrail triggers: CampusAI clearly states that official college records do not contain this information rather than inventing answers.

### 5. Multilingual RAG Verification
- [ ] In the Chat input bar, toggle the language to **हिंदी**.
- [ ] Ask: *"छात्रावास की फीस क्या है?"*
- [ ] Verify the answer is delivered in natural Devanagari Hindi while preserving numbers and course codes.
- [ ] Toggle the language to **తెలుగు**.
- [ ] Ask: *"B.Tech ఫీజు ఎంత?"*
- [ ] Verify the answer is delivered in natural Telugu script.

### 6. Document-Specific Chat
- [ ] Navigate to **Documents** (`/documents`).
- [ ] Click **Ask AI About This** on the *Hostel Rules & Curfew* card.
- [ ] Verify you are taken to `/chat` with an active filter pill restricting questions exclusively to that document.

### 7. Admin Analytics & Knowledge Management
- [ ] Log back in as `admin@campusai.edu`.
- [ ] Click **Analytics / Admin** in the sidebar (`/admin`).
- [ ] Verify the analytics dashboard shows Total Queries, Document Count, Vector Store Status, and User Feedback metrics.
- [ ] Open the **History** drawer in `/chat` and verify conversations can be renamed, searched, and deleted.

---

## Troubleshooting Production Issues

### Problem: Render Free Tier "Cold Start" Delay
* **Symptom**: The first API call takes 30-50 seconds to respond after a period of inactivity.
* **Cause**: Render's free tier spins down web services after 15 minutes of inactivity to conserve resources.
* **Solution**: This is expected behavior on Render's free tier. Subsequent requests will be fast. For continuous uptime without spin-downs, upgrade the Render instance to "Starter" ($7/month).

### Problem: CORS Error in Browser Console (`Network Error` / `Blocked by CORS policy`)
* **Symptom**: Login or chat fails with `Access to XMLHttpRequest at '...' from origin '...' has been blocked by CORS policy`.
* **Fix**:
  1. Check your Render Environment tab.
  2. Make sure `FRONTEND_URL` matches your exact Vercel domain (e.g., `https://YOUR-FRONTEND.vercel.app`) with **no trailing slash**.
  3. Trigger **Manual Deploy -> Clear build cache & deploy** on Render.

### Problem: React Router 404 on Refresh (e.g. `/chat` or `/dashboard`)
* **Symptom**: Navigating inside the app works, but refreshing `https://YOUR-FRONTEND.vercel.app/chat` produces a Vercel 404 page.
* **Fix**: Ensure [`client/vercel.json`](file:///c:/Users/poorn/OneDrive/Desktop/RAG-Based%20College%20Chatbot/client/vercel.json) is present in your repository with the SPA rewrite rule.

### Problem: MongoDB Connection Timeout (`ServerSelectionTimeoutError`)
* **Symptom**: Render build succeeds, but logs show MongoDB connection failures.
* **Fix**:
  1. Open [cloud.mongodb.com](https://cloud.mongodb.com/).
  2. Go to **Network Access**.
  3. Ensure IP Whitelist includes `0.0.0.0/0` (Allow access from anywhere).
  4. Verify your database username and password in `MONGODB_URI` do not have unencoded special characters (e.g., replace `@` with `%40` if inside the password).

---

## Summary of Exact Git Commands to Run Next

To push all deployment files to your GitHub repository, open PowerShell in the project directory and run:

```powershell
# 1. Check git status
git status

# 2. Stage all updated deployment files (.gitignore, .env.example, vercel.json, deploy.md)
git add .

# 3. Create commit
git commit -m "Configure production deployment: gitignores, env examples, vercel routing, and deploy guide"

# 4. Push to GitHub (if remote is already linked)
git push origin main
```
