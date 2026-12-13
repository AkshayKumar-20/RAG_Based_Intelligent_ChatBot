# CampusAI — RAG-Based Intelligent College Chatbot

CampusAI is a production-grade, full-stack Retrieval-Augmented Generation (RAG) platform designed specifically for higher education institutions. CampusAI enables students to ask natural language questions about admissions, fees, hostel regulations, examination schedules, grading policies, and placements, receiving accurate, factual answers grounded exclusively in verified college documents with full source citations.

---

## Key Features

- **Grounded Document Retrieval (RAG)**: Uses semantic vector search against official college PDFs, DOCX files, and notices. Every answer cites document titles, categories, page numbers, and preview snippets.
- **Zero-Hallucination Guardrails**: When a query is out-of-scope or information is missing in the college knowledge base, CampusAI transparently triggers an `INSUFFICIENT_KNOWLEDGE` response rather than inventing facts.
- **Document-Specific Chat**: Students and admins can select any document and choose _"Ask AI About This Document"_ to restrict answers solely to that document.
- **Multilingual Support**: Supports **English**, **Hindi (हिंदी)**, and **Telugu (తెలుగు)** with automatic translation and contextual preservation of official terminology, proper nouns, and fee numbers.
- **Document Management**: Administrators can upload PDF, DOCX, and TXT files, inspect processing statuses (`UPLOADED`, `PROCESSING`, `PROCESSED`, `FAILED`), reprocess, and delete documents with automatic vector cleanup.
- **Admin Telemetry & Analytics Dashboard**: Real-time tracking of questions asked, answer satisfaction ratings, top queried categories, and recent unanswered questions to highlight documentation gaps.
- **Flexible Dual-Engine Architecture**: Operates with cloud services (MongoDB Atlas, Pinecone, Google Gemini API, OpenRouter) or **out-of-the-box offline fallbacks** (local vector index, resilient local database) requiring zero external API keys for local development.

---

## Tech Stack

| Layer                   | Technologies                                                                          |
| :---------------------- | :------------------------------------------------------------------------------------ |
| **Frontend**            | React 19, Vite, Tailwind CSS, Zustand, React Router, Axios, Lucide Icons              |
| **Backend**             | Python 3.10+, FastAPI, Uvicorn, Pydantic v2, PyJWT, Passlib, Bcrypt, python-multipart |
| **Database**            | MongoDB Atlas via Motor / PyMongo (with resilient local JSON store fallback)          |
| **Document Processing** | PyMuPDF (`fitz`), python-docx, custom text cleaner & recursive character chunker      |
| **Vector Database**     | Pinecone (production) with high-performance local vector index fallback               |
| **AI Integration**      | Google Gemini API (`gemini-1.5-flash`, `text-embedding-004`), OpenRouter fallback     |

---

## Project Structure

```text
RAG-Based College Chatbot/
├── client/                     # React 19 Frontend
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   │   ├── AppShell/       # Navbar & responsive drawers
│   │   │   ├── Chat/           # ChatWindow, MessageBubble, SourceCard, Input, Suggestions
│   │   │   ├── Documents/      # DocumentList, DocumentCard, DocumentUpload, Status
│   │   │   └── Admin/          # AnalyticsCards, Charts, QueryTable
│   │   ├── pages/              # Home, Login, Register, Dashboard, Chat, Documents, Admin, Settings
│   │   ├── services/           # Axios API connectors
│   │   └── store/              # Zustand auth & chat stores
│   ├── package.json
│   └── vite.config.js
│
├── server/                     # FastAPI Backend
│   ├── app/
│   │   ├── main.py             # FastAPI entrypoint & lifespan
│   │   ├── config/             # Settings (pydantic-settings) & Database manager
│   │   ├── controllers/        # Thin REST controllers
│   │   ├── services/           # Auth, Chat, Documents, RAG, AI, Vector, Analytics
│   │   ├── rag/                # Extractor, Cleaner, Chunker, Embedding, Retriever, PromptBuilder
│   │   ├── models/             # Pydantic data schemas
│   │   ├── middleware/         # Auth, Admin role guards, Error handler
│   │   └── utils/              # Security (bcrypt, JWT) & File utilities
│   ├── sample_docs/            # Realistic pre-loaded college handbooks
│   ├── seed_documents.py       # Ingestion & vectorization script
│   ├── requirements.txt
│   └── pytest.ini
│
├── spec.md                     # Project specification & single source of truth
└── README.md                   # Local setup and usage guide
```

---

## Prerequisites

Ensure you have the following installed on your machine:

- **Node.js** (v18.0.0 or later) & **npm** (v9.0.0 or later)
- **Python** (v3.10 or later)
- **Git** (optional, for version control)

---

## Step-by-Step Local Setup Instructions

### 1. Set Up the Backend Server (Windows PowerShell)

Follow these steps in **PowerShell**. The recommended workflow uses the virtual environment's Python executable (`.\venv\Scripts\python.exe`) directly. This approach is 100% reliable and avoids common Windows script execution policy restrictions.

#### Step 1: Open PowerShell & Navigate to the Server Directory

```powershell
cd "server"
```

#### Step 2: Verify Your Python Installation

```powershell
python --version
```

_(CampusAI requires Python 3.10 or later; tested and verified on Python 3.14.5)._

#### Step 3: Create the Python Virtual Environment

```powershell
python -m venv venv
```

#### Step 4: Verify the Virtual Environment

Verify that the virtual environment's Python was created properly:

```powershell
.\venv\Scripts\python.exe --version
```

#### Step 5: (Optional) Activate the Virtual Environment

> [!NOTE]
> **Activation is completely optional!**
> You do **not** need to activate the virtual environment to run CampusAI. You can skip activation entirely and run all commands using `.\venv\Scripts\python.exe` (detailed in the steps below).
>
> If you prefer an activated shell and PowerShell blocks `.\venv\Scripts\Activate.ps1` with a script execution error, you can optionally enable script execution for your current user without changing system-wide security settings:
>
> ```powershell
> Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
> .\venv\Scripts\Activate.ps1
> ```
>
> Or for just the current PowerShell window:
>
> ```powershell
> Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope Process
> .\venv\Scripts\Activate.ps1
> ```

#### Step 6: Upgrade Pip in the Virtual Environment

Use the direct virtual environment executable to safely upgrade pip:

```powershell
.\venv\Scripts\python.exe -m pip install --upgrade pip
```

#### Step 7: Install Backend Dependencies

Install all required libraries (FastAPI, Motor, PyMuPDF, python-docx, PyJWT, passlib, etc.):

```powershell
.\venv\Scripts\python.exe -m pip install -r requirements.txt
```

#### Step 8: Configure Environment Variables

Create your local `.env` configuration file from the template:

```powershell
Copy-Item .env.example .env
```

_(Note: All external API keys in `.env` are optional for local development. When left empty, CampusAI automatically runs with its built-in local vector index and local synthesis engine so everything works out of the box)._

#### Step 9: Ingest & Vectorize Sample College Documents

Run the automated ingestion script to parse, clean, chunk, embed, and index the sample college handbooks (Admissions, Fee Structures, Hostel Rules, Examination Regulations, and Placements):

```powershell
.\venv\Scripts\python.exe seed_documents.py
```

You should see:

```text
=======================================================
           CampusAI Sample Data Ingestion Script
=======================================================

[OK] Default student and admin accounts verified.
Ingesting [Admissions]: B.Tech & PG Admission Guidelines 2026...
  -> Successfully indexed with 3 chunks.
Ingesting [Fees]: Annual Tuition & Institutional Fee Structure 2026-2027...
  -> Successfully indexed with 3 chunks.
Ingesting [Hostel]: Hostel Rules, Curfew Timings & Accommodation 2026...
  -> Successfully indexed with 3 chunks.
Ingesting [Exams]: Academic Regulations, Attendance & Grading Policy...
  -> Successfully indexed with 3 chunks.
Ingesting [Placements]: Placement Eligibility, Internship Guidelines & CDPC Policy...
  -> Successfully indexed with 2 chunks.

=======================================================
All sample college documents ingested and vectorized!
Default Admin Login: admin@campusai.edu / Admin@123
Default Student Login: student@campusai.edu / Student@123
=======================================================
```

#### Step 10: Run the Test Suite

Confirm that the RAG pipeline, authentication, and document processing pass:

```powershell
.\venv\Scripts\python.exe -m pytest -v
```

#### Step 11: Start the FastAPI Server

Launch the backend server with live reload enabled:

```powershell
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

The backend server is now running at:

- **API Base**: `http://127.0.0.1:8000/api`
- **Interactive Swagger Docs**: `http://127.0.0.1:8000/docs`
- **Health Check**: `http://127.0.0.1:8000/api/health`

---

### Backend Setup for macOS / Linux Users

If you are setting up on macOS or Linux, the standard commands are:

```bash
cd server
python3 -m venv venv
source venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
cp .env.example .env
python seed_documents.py
pytest -v
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

---

### Backend Troubleshooting & Common Windows Fixes

#### 1. `Activate.ps1 cannot be loaded because running scripts is disabled on this system`

- **Cause**: Windows PowerShell restricts running `.ps1` scripts by default.
- **Fix**: You do **not** need to activate the virtual environment! Simply run the direct commands using `.\venv\Scripts\python.exe` (e.g., `.\venv\Scripts\python.exe -m pip install -r requirements.txt`).
- Alternatively, you can enable script execution for your user account without modifying system-wide settings:
  ```powershell
  Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
  ```

#### 2. `Unable to copy venvlauncher.exe` or Antivirus File Lock

- **Cause**: Windows Defender, Norton, or another background antivirus process momentarily locked the new binary files during `python -m venv venv`.
- **Fix**: Close any open terminal windows or IDE instances that might be accessing the directory, and re-run `python -m venv venv`.

#### 3. `Access to the path ... .pyd is denied`

- **Cause**: A Python process or Uvicorn server is still running in the background and holding a file lock on a compiled extension in `venv\Lib\site-packages`.
- **Fix**: Stop the running server (press `Ctrl+C` in the terminal). If the process is stuck, terminate Python processes using:
  ```powershell
  taskkill /F /IM python.exe
  ```

#### 4. How to Safely Recreate a Broken Virtual Environment

If your virtual environment was interrupted during installation or corrupted, you do **NOT** need to delete the project or reinstall Python. Follow these three steps:

1. Close any terminals or IDE tabs running Python and kill any lingering Python processes:
   ```powershell
   taskkill /F /IM python.exe
   ```
2. Delete only the `venv` folder cleanly:
   ```powershell
   cmd /c "rmdir /s /q venv"
   ```
3. Recreate the fresh virtual environment:
   ```powershell
   python -m venv venv
   .\venv\Scripts\python.exe -m pip install --upgrade pip
   .\venv\Scripts\python.exe -m pip install -r requirements.txt
   ```

---

### 2. Set Up the Frontend Client

Open a second terminal window or tab and navigate to the `client/` directory:

```bash
cd "client"
```

#### A. Install Node Dependencies

```powershell
npm install
```

_(Tip for Windows: If PowerShell restricts `npm.ps1`, run `npm.cmd install` instead)._

#### B. Verify Environment Configuration

Confirm `client/.env` points to your backend:

```ini
VITE_API_URL=http://localhost:8000/api
```

#### C. Start the Vite Development Server

```powershell
npm run dev
```

_(Or `npm.cmd run dev` if PowerShell blocks `.ps1` scripts)._

The frontend application is now live at:

- **Web App**: `http://localhost:5173/`

---

## Default Accounts for Testing

The seeding script automatically provisions two default accounts for instant local testing:

| Role              | Email                  | Password      | Access Rights                                                             |
| :---------------- | :--------------------- | :------------ | :------------------------------------------------------------------------ |
| **Administrator** | `admin@campusai.edu`   | `Admin@123`   | Document Uploads, Reprocessing, Vector Deletion, Full Analytics Dashboard |
| **Student**       | `student@campusai.edu` | `Student@123` | Natural Language Chat, Source Citations, Document-Specific Q&A, Feedback  |

_(Tip: On the `/login` page, you can click the **"Fill Admin"** or **"Fill Student"** quick buttons to automatically populate credentials)._

---

## Verifying the RAG Pipeline

### 1. Run Automated Tests

In the `server/` directory, execute the automated test suite directly using the virtual environment's Python:

```powershell
.\venv\Scripts\python.exe -m pytest -v
```

_(Or simply `pytest -v` if you chose to activate the virtual environment, or on macOS/Linux)._

All 10 automated unit and integration tests (auth, JWT, document extraction, recursive chunking, semantic retrieval, hallucination guardrails, and conversation history) will execute and pass.

### 2. Test On-Topic Questions (Grounded Retrieval)

Ask any of the following questions in the student chat (`/chat`):

- _"What is the minimum attendance requirement for semester examinations?"_
  - **Expected Answer**: 75% minimum aggregate attendance required. Medical condonation available between 65% and 74.9% with a fee of INR 1,500. Below 65% results in detention.
  - **Source Card**: Links to _Academic Regulations, Attendance & Grading Policy_ (Exams category, Page 1).
- _"What are the B.Tech CSE tuition fees?"_
  - **Expected Answer**: INR 1,25,000 per academic year.
  - **Source Card**: Links to _Annual Tuition & Institutional Fee Structure 2026-2027_ (Fees category).
- _"What are the hostel curfew rules?"_
  - **Expected Answer**: 9:00 PM on weekdays, 10:00 PM on weekends, with mandatory biometric facial scan attendance.

### 3. Test Hallucination Guardrail (Off-Topic Question)

Ask an unrelated question such as:

- _"Who won the 2022 FIFA World Cup in Qatar?"_ or _"What is the weather on Mars?"_
  - **Expected Answer**: CampusAI triggers the safety guardrail:
    > _"I apologize, but official college documents in our knowledge base do not contain enough information to answer this question accurately. Please contact the respective college department or administrative helpdesk."_
  - **Sources**: 0 sources returned.

### 4. Test Document-Specific Chat

1. Log in as Admin and navigate to `/documents`.
2. Click on **"Hostel Rules, Curfew Timings & Accommodation 2026"**.
3. Click **"Ask AI About This Document"**.
4. The chat interface activates document-filtering mode (`Currently asking about: Hostel Rules...`). Questions asked here are restricted exclusively to the selected document.

### 5. Test Multilingual Localization

In the chat input bar or `/settings`, switch the language dropdown from **English** to **हिंदी (Hindi)** or **తెలుగు (Telugu)**. Subsequent responses will be synthesized in your selected language while retaining exact figures and course codes.

---

## API Endpoints Reference

### Health & Authentication

- `GET /api/health` — System heartbeat and service status
- `POST /api/auth/register` — Register a new student account
- `POST /api/auth/login` — Authenticate user and issue JWT
- `GET /api/auth/me` — Fetch current user profile
- `POST /api/auth/logout` — Logout current session

### Conversations

- `GET /api/conversations` — List user's conversations
- `POST /api/conversations` — Create a new conversation
- `GET /api/conversations/:id` — Fetch conversation and message history
- `PUT /api/conversations/:id` — Rename/update conversation title
- `DELETE /api/conversations/:id` — Delete conversation
- `POST /api/conversations/:id/messages` — Submit question and execute RAG pipeline

### RAG Operations

- `POST /api/rag/query` — Full RAG pipeline execution
- `POST /api/rag/retrieve` — Semantic similarity retrieval without LLM synthesis
- `GET /api/rag/status` — AI provider and vector database telemetry
- `POST /api/rag/document/:id/query` — Document-restricted RAG query

### Document Management (Admin)

- `GET /api/documents` — List documents with category and keyword filters
- `POST /api/documents` — Upload PDF/DOCX/TXT document
- `GET /api/documents/:id` — Document details and chunk statistics
- `PUT /api/documents/:id` — Update document title, description, or category
- `POST /api/documents/:id/process` — Reprocess document and re-index vectors
- `DELETE /api/documents/:id` — Delete document and erase vector records

### Admin Dashboard & Feedback

- `GET /api/admin/dashboard` — Overview statistics (docs, queries, satisfaction %)
- `GET /api/admin/analytics` — Detailed category breakdowns and chart telemetry
- `GET /api/admin/unanswered` — List of queries that triggered the insufficient knowledge guardrail
- `POST /api/feedback` — Submit thumbs up/down rating with optional comments
- `GET /api/feedback` — View student answer feedback log

---

## Environment Variables Reference

| Variable               | Default                     | Purpose                                                          |
| :--------------------- | :-------------------------- | :--------------------------------------------------------------- |
| `PORT`                 | `8000`                      | Backend server port                                              |
| `FRONTEND_URL`         | `http://localhost:5173`     | Allowed CORS frontend origin                                     |
| `JWT_SECRET`           | _(Generated string)_        | Secret key for signing authentication tokens                     |
| `MONGODB_URI`          | `""` _(empty)_              | MongoDB Atlas connection string (local JSON store used if empty) |
| `GEMINI_API_KEY`       | `""` _(empty)_              | Google Gemini API key (local grounded fallback used if empty)    |
| `OPENROUTER_API_KEY`   | `""` _(empty)_              | OpenRouter fallback LLM key                                      |
| `PINECONE_API_KEY`     | `""` _(empty)_              | Pinecone vector DB key (local vector store used if empty)        |
| `PINECONE_INDEX`       | `campusai-index`            | Pinecone index identifier                                        |
| `SIMILARITY_THRESHOLD` | `0.15`                      | Minimum cosine similarity required to qualify chunks             |
| `TOP_K`                | `4`                         | Number of relevant chunks retrieved per query                    |
| `VITE_API_URL`         | `http://localhost:8000/api` | Frontend API connection URL                                      |

---

## License

MIT License. Designed and built strictly according to the specifications in `spec.md`.

Open two PowerShell terminals from the project folder.

Backend (terminal 1):

cd server
.\venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env # if .env doesn't already exist
.\venv\Scripts\python.exe seed_documents.py # first run only
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000

Frontend (terminal 2):

cd client
npm install # first run only
npm run dev

Open http://localhost:5173. The backend API runs at http://127.0.0.1:8000.
