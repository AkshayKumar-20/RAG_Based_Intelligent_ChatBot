# Project Overview & Tech Stack

## Project Overview

Build a full-stack AI-powered **RAG-Based College Chatbot** called **CampusAI** that allows students to ask questions about their college in natural language and receive accurate, context-aware answers grounded in official college documents.

The platform must allow administrators to upload and manage college documents such as admission guidelines, course information, fee structures, examination schedules, academic calendars, hostel rules, library information, placement policies, scholarship information, college notices, FAQs, and other official resources.

The system must process uploaded documents by extracting text, splitting the content into meaningful chunks, generating embeddings, and storing those embeddings in a vector database.

When a student asks a question, the system must convert the question into an embedding, perform semantic similarity search against the college knowledge base, retrieve the most relevant document chunks, provide those chunks as context to an LLM, and generate a grounded answer.

Every answer should display the relevant source documents used to generate the response. If the knowledge base does not contain sufficient information, the chatbot must clearly state that it does not have enough information instead of hallucinating an answer.

The application should provide a polished modern AI-chat experience with authentication, chat history, source citations, document management, multilingual support, feedback, analytics, and responsive design.

---

## Tech Stack

* **Frontend:** React 19, Vite, Tailwind CSS, Zustand, Axios, React Router, and lucide-react icons.
* **Backend:** Python, FastAPI, Pydantic, PyMongo/Motor, JSON Web Tokens, bcrypt/passlib, python-multipart, CORS, and structured error handling.
* **Database:** MongoDB Atlas for users, documents, conversations, messages, feedback, and application metadata.
* **Document Processing:** PyMuPDF/pdfplumber for PDF extraction, python-docx for DOCX extraction, and custom text cleaning/chunking utilities.
* **AI Integration:** Google Gemini API as the primary LLM provider, with OpenRouter as an optional fallback provider.
* **Embeddings:** Gemini embedding model through the configured AI provider.
* **Vector Database:** Pinecone for production semantic search, with a local ChromaDB fallback for development.
* **RAG Framework:** LangChain components may be used for document loading, chunking, retrieval, and prompt orchestration.
* **Authentication:** JWT-based authentication with bcrypt password hashing.
* **Deployment:** Vercel for frontend, Render for backend, MongoDB Atlas for database, Pinecone for vector storage, and GitHub for source control.

# Authentication, Chat, and RAG System

## Authentication

The authentication system must support registration, login, JWT-based session handling, protected routes, an `/api/auth/me` profile endpoint, role separation between student and admin, password hashing with bcrypt, and persistent authentication state through Zustand.

Students must only be able to access their own conversations and account information.

Administrators must have access to document-management and analytics functionality.

Protected backend endpoints must verify the user's JWT before allowing access to private resources.

## Chat Management

Students must be able to:

* Start a new conversation.
* Ask questions in natural language.
* Receive AI-generated answers.
* Ask follow-up questions.
* View previous conversations.
* Rename conversations.
* Delete conversations.
* View message timestamps.
* See loading states while answers are generated.
* View sources used for each answer.
* Give positive/negative feedback.
* Use suggested questions.
* Switch response language where supported.

Conversation context must be preserved so that follow-up questions can reference previous messages.

## RAG Pipeline

The application must implement a complete Retrieval-Augmented Generation pipeline:

**College Documents → Text Extraction → Cleaning → Chunking → Embeddings → Vector Database → Semantic Search → Retrieved Context → LLM → Answer + Sources**

The pipeline must work as follows:

1. Administrator uploads a document.
2. Backend validates the file.
3. Text is extracted from the document.
4. Extracted text is cleaned and normalized.
5. Text is split into meaningful chunks.
6. Each chunk receives metadata such as document ID, title, category, page number, and chunk index.
7. Embeddings are generated for each chunk.
8. Embeddings and metadata are stored in Pinecone.
9. Student submits a question.
10. The question is converted into an embedding.
11. Pinecone performs semantic similarity search.
12. The most relevant chunks are retrieved.
13. Retrieved chunks are passed to the LLM as context.
14. The LLM generates a grounded answer.
15. Source information is returned with the answer.
16. The question, answer, and sources are persisted in MongoDB.

The chatbot must not operate as a simple direct LLM chatbot. Every college-specific answer must attempt retrieval from the knowledge base first.

## Retrieval Configuration

The retrieval service must support:

* Configurable top-K retrieval.
* Configurable similarity threshold.
* Metadata filtering.
* Category filtering.
* Document-specific retrieval.
* Duplicate context removal.
* Source metadata preservation.

The system should retrieve the most relevant chunks rather than passing complete documents to the LLM.

## Hallucination Prevention

The LLM system prompt must instruct the model to:

* Answer using retrieved college knowledge.
* Never invent college-specific facts.
* Clearly state when information is unavailable.
* Avoid presenting unsupported information as fact.
* Include source references when available.
* Use previous conversation context only where appropriate.
* Preserve factual details from retrieved documents.

If retrieval confidence is below the configured threshold, the system should return an `INSUFFICIENT_KNOWLEDGE` response instead of generating an unsupported answer.

# Document Management

## Document Upload

Administrators must be able to upload:

* PDF
* DOCX
* TXT

Each document must contain:

* Name
* Description
* Category
* File type
* File size
* Upload date
* Processing status
* Chunk count
* Uploaded by
* Version

Supported document categories should include:

* Admissions
* Courses
* Departments
* Fees
* Exams
* Academic Calendar
* Hostel
* Library
* Placements
* Scholarships
* Policies
* Events
* Notices
* FAQs
* General

## Document Processing

Document processing must support:

* File validation.
* Text extraction.
* Text cleaning.
* Chunking.
* Embedding generation.
* Vector insertion.
* MongoDB metadata persistence.
* Processing status updates.
* Error handling.

Document statuses:

* `UPLOADED`
* `PROCESSING`
* `PROCESSED`
* `FAILED`

A failed document must never appear as a fully searchable document.

## Document Administration

Administrators must be able to:

* Upload documents.
* Search documents.
* Filter documents by category.
* View document details.
* View processing status.
* Re-process documents.
* Update document metadata.
* Replace outdated documents.
* Delete documents.
* Remove associated vectors when a document is deleted.

# AI Answer Generation

## AI Provider Strategy

Gemini should be the primary LLM provider.

OpenRouter should be supported as an optional fallback.

The AI service must expose a common interface so that the RAG service does not depend directly on a particular LLM provider.

The application must use environment variables for all API keys.

## Source References

Each grounded answer should return source information including:

* Document title.
* Category.
* Page number when available.
* Relevant section.
* Chunk information.
* Similarity/relevance score where appropriate.

The frontend must display these sources in dedicated source cards beneath the AI answer.

The application must never fabricate source information.

# Advanced Features

## Document-Specific Chat

Students must be able to open a document and select:

**Ask AI About This Document**

Questions asked from this mode must retrieve information only from the selected document.

The interface should clearly display:

**Currently asking about: Academic Regulations 2026.pdf**

## Multilingual Support

The chatbot should support:

* English
* Telugu
* Hindi

The user should be able to select the response language.

The system should retrieve relevant English or available source material while generating the response in the selected language.

## Suggested Questions

The chat interface should provide suggested questions such as:

* What are the admission requirements?
* What is the CSE fee structure?
* What are the hostel fees?
* What is the minimum attendance requirement?
* What scholarships are available?
* When are the semester examinations?
* What are the placement eligibility requirements?

## Answer Feedback

Each assistant message should provide:

* 👍 Helpful
* 👎 Not Helpful

Optional feedback comments should be stored for administrator analysis.

# Admin Dashboard

The administrator dashboard must display:

* Total documents.
* Processed documents.
* Failed documents.
* Total students.
* Total conversations.
* Total questions.
* Answer feedback statistics.
* Most asked categories.
* Most frequently asked questions.
* Recent document uploads.
* Recent unanswered questions.

The dashboard should use cards, charts, tables, and status indicators.

# Frontend Pages

The application uses React with Vite and React Router.

* `/` – Landing page featuring CampusAI introduction, RAG explanation, features, demo question examples, and login/register CTAs.
* `/login` – Student/admin login form with validation and authentication handling.
* `/register` – Student registration form with validation.
* `/dashboard` – Student dashboard with recent conversations, suggested questions, knowledge-base statistics, and quick actions.
* `/chat` – Main chatbot interface with conversation sidebar, messages, input area, source cards, suggested questions, language selection, and loading states.
* `/chat/:id` – Individual conversation page with full message history and follow-up questions.
* `/documents` – Admin document management page with upload, search, filtering, processing status, and actions.
* `/documents/:id` – Document details page with metadata, processing status, chunk count, and document-specific chat.
* `/admin` – Admin analytics dashboard.
* `/settings` – Profile, security, language, theme, and logout settings.

# Backend Architecture & Database Collections

## Backend Architecture

* **Routes:** Handles API routing and endpoint definitions.
* **Controllers:** Handles request parsing and response formatting.
* **Services:** Contains authentication, document, chat, RAG, AI, embedding, and analytics business logic.
* **RAG Layer:** Handles extraction, cleaning, chunking, embeddings, retrieval, context construction, and answer generation.
* **AI Layer:** Provides Gemini and OpenRouter abstraction.
* **Vector Layer:** Provides Pinecone and ChromaDB abstraction.
* **Middleware:** Handles authentication, authorization, validation, CORS, and error handling.
* **Models:** Defines MongoDB data models.
* **Config:** Centralizes environment variables and external service configuration.

## Database Collections

### Users

Stores:

* `name`
* `email`
* `password`
* `role: student | admin`
* `lastLogin`
* `createdAt`
* `updatedAt`

### Documents

Stores:

* `name`
* `description`
* `category`
* `fileType`
* `fileSize`
* `status`
* `chunkCount`
* `uploadedBy`
* `version`
* `createdAt`
* `updatedAt`

### DocumentChunks

Stores:

* `documentId`
* `chunkIndex`
* `text`
* `pageNumber`
* `vectorId`
* `metadata`
* `createdAt`

### Conversations

Stores:

* `userId`
* `title`
* `createdAt`
* `updatedAt`

### Messages

Stores:

* `conversationId`
* `userId`
* `role`
* `content`
* `sources`
* `retrievalMetadata`
* `language`
* `createdAt`

### Feedback

Stores:

* `userId`
* `conversationId`
* `messageId`
* `rating`
* `comment`
* `createdAt`

### QueryAnalytics

Stores:

* `userId`
* `question`
* `category`
* `retrievedDocuments`
* `retrievalScore`
* `wasAnswered`
* `createdAt`

# API Endpoints

## Health and Authentication

* `GET /api/health` – System heartbeat and service status.
* `POST /api/auth/register` – Register a new student account.
* `POST /api/auth/login` – Authenticate user and issue JWT.
* `GET /api/auth/me` – Fetch current user profile.
* `POST /api/auth/logout` – Logout current session.

## Conversations

* `GET /api/conversations` – List user's conversations.
* `POST /api/conversations` – Create a new conversation.
* `GET /api/conversations/:id` – Fetch conversation and messages.
* `PUT /api/conversations/:id` – Rename/update conversation.
* `DELETE /api/conversations/:id` – Delete conversation.
* `POST /api/conversations/:id/messages` – Submit question and generate RAG response.

## RAG

* `POST /api/rag/query` – Execute complete RAG pipeline.
* `POST /api/rag/retrieve` – Retrieve relevant knowledge chunks.
* `GET /api/rag/status` – Check AI and vector database status.
* `POST /api/rag/document/:id/query` – Ask a question restricted to a specific document.

## Documents

* `GET /api/documents` – List documents.
* `POST /api/documents` – Upload document.
* `GET /api/documents/:id` – Get document details.
* `PUT /api/documents/:id` – Update document metadata.
* `POST /api/documents/:id/process` – Process/re-process document.
* `GET /api/documents/:id/status` – Get processing status.
* `DELETE /api/documents/:id` – Delete document and associated vectors.

## Admin

* `GET /api/admin/dashboard` – Get admin dashboard statistics.
* `GET /api/admin/analytics` – Get chatbot and knowledge-base analytics.
* `GET /api/admin/unanswered` – Get frequently unanswered questions.

## Feedback

* `POST /api/feedback` – Submit answer feedback.
* `GET /api/feedback` – Get feedback statistics for admins.

# Folder Structure & Development Phases

## Frontend Structure

```text
client/
└── src/
    ├── components/
    │   ├── AppShell/
    │   ├── ProtectedRoute/
    │   ├── Navbar/
    │   ├── Sidebar/
    │   ├── Chat/
    │   │   ├── ChatWindow/
    │   │   ├── MessageBubble/
    │   │   ├── ChatInput/
    │   │   ├── ConversationSidebar/
    │   │   ├── SourceCard/
    │   │   ├── SuggestedQuestions/
    │   │   └── LanguageSelector/
    │   ├── Dashboard/
    │   ├── Documents/
    │   │   ├── DocumentUpload/
    │   │   ├── DocumentList/
    │   │   ├── DocumentCard/
    │   │   └── DocumentStatus/
    │   └── Admin/
    │       ├── AnalyticsCards/
    │       ├── Charts/
    │       └── QueryTable/
    │
    ├── pages/
    │   ├── Home.jsx
    │   ├── Login.jsx
    │   ├── Register.jsx
    │   ├── Dashboard.jsx
    │   ├── Chat.jsx
    │   ├── Conversation.jsx
    │   ├── Documents.jsx
    │   ├── DocumentDetails.jsx
    │   ├── Admin.jsx
    │   └── Settings.jsx
    │
    ├── store/
    │   ├── authStore.js
    │   └── chatStore.js
    │
    ├── services/
    │   ├── api.js
    │   ├── authService.js
    │   └── chatService.js
    │
    ├── App.jsx
    └── main.jsx
```

## Backend Structure

```text
server/
└── app/
    ├── main.py
    │
    ├── config/
    │   ├── settings.py
    │   └── database.py
    │
    ├── routes/
    │   ├── auth.py
    │   ├── conversations.py
    │   ├── rag.py
    │   ├── documents.py
    │   ├── admin.py
    │   └── feedback.py
    │
    ├── controllers/
    │   ├── auth_controller.py
    │   ├── conversation_controller.py
    │   ├── rag_controller.py
    │   ├── document_controller.py
    │   ├── admin_controller.py
    │   └── feedback_controller.py
    │
    ├── services/
    │   ├── auth_service.py
    │   ├── conversation_service.py
    │   ├── document_service.py
    │   ├── rag_service.py
    │   ├── ai_service.py
    │   ├── embedding_service.py
    │   ├── vector_service.py
    │   └── analytics_service.py
    │
    ├── rag/
    │   ├── document_loader.py
    │   ├── text_extractor.py
    │   ├── text_cleaner.py
    │   ├── text_chunker.py
    │   ├── embedding_generator.py
    │   ├── retriever.py
    │   ├── prompt_builder.py
    │   ├── answer_generator.py
    │   └── source_formatter.py
    │
    ├── models/
    │   ├── user.py
    │   ├── document.py
    │   ├── document_chunk.py
    │   ├── conversation.py
    │   ├── message.py
    │   ├── feedback.py
    │   └── analytics.py
    │
    ├── middleware/
    │   ├── auth.py
    │   ├── admin.py
    │   └── error_handler.py
    │
    └── utils/
        ├── security.py
        └── file_utils.py
```

# Development Phases

* **Phase 1:** Project setup, React/Vite frontend, FastAPI backend, MongoDB connection, environment configuration, authentication, protected routes, and application layout.

* **Phase 2:** Admin document management, file upload, document metadata, document extraction, cleaning, chunking, and processing status.

* **Phase 3:** Embedding generation, Pinecone vector storage, metadata management, semantic similarity retrieval, similarity thresholds, and document deletion cleanup.

* **Phase 4:** Complete RAG pipeline with question embedding, retrieval, context construction, Gemini/OpenRouter integration, grounded answer generation, source references, and unknown-question handling.

* **Phase 5:** Complete chat experience with conversations, message history, follow-up context, source cards, suggested questions, feedback, multilingual responses, and document-specific chat.

* **Phase 6:** Admin analytics, security hardening, responsive UI polish, error handling, testing, production configuration, GitHub repository, deployment, and final verification.

# UI, Security, Outcome, and AI Agent Instructions

## UI and UX Requirements

The UI must use a modern, premium AI-product aesthetic rather than looking like a basic college CRUD application.

The design should include:

* Responsive desktop/mobile layouts.
* Modern sidebar navigation.
* Clean chat interface.
* Animated message loading states.
* Skeleton loaders.
* Source cards.
* Document status badges.
* Admin analytics cards.
* Charts and data tables.
* Toast notifications.
* Empty states.
* Error states.
* Suggested questions.
* Language selector.
* Dark/light theme.
* Smooth transitions.
* Accessible buttons and forms.
* Consistent iconography using lucide-react.

The main chatbot interface should feel similar to a modern AI assistant while maintaining a college-specific visual identity.

## Security Requirements

The application must:

* Hash passwords using bcrypt.
* Sign and verify JWTs using `JWT_SECRET`.
* Protect private API endpoints.
* Enforce student/admin role authorization.
* Prevent users from accessing other users' conversations.
* Validate uploaded file types and sizes.
* Validate API request bodies using Pydantic.
* Never expose API keys to the frontend.
* Store secrets only in environment variables.
* Never commit `.env` files.
* Apply CORS restrictions.
* Apply appropriate security headers.
* Rate-limit authentication and expensive AI endpoints where appropriate.
* Never log API keys or sensitive credentials.
* Validate document ownership/admin permissions before operations.

## Environment Variables

The application must use environment variables similar to:

```text
MONGODB_URI=
JWT_SECRET=

GEMINI_API_KEY=
OPENROUTER_API_KEY=

PINECONE_API_KEY=
PINECONE_INDEX=

FRONTEND_URL=
VITE_API_URL=
```

No real credentials may be committed to GitHub.

# Final Expected Outcome

The completed **CampusAI** platform must allow:

**Admin → Upload College Documents → Extract Text → Chunk → Generate Embeddings → Store in Vector Database**

and:

**Student → Ask Question → Generate Query Embedding → Semantic Search → Retrieve Relevant Chunks → Build Context → LLM → Grounded Answer → Display Sources → Save Conversation**

The final product should provide:

* Working authentication.
* Student chatbot.
* Persistent conversation history.
* Real document ingestion.
* Real embeddings.
* Real vector database retrieval.
* Grounded LLM answers.
* Source references.
* Unknown-question handling.
* Document-specific chat.
* Multilingual responses.
* Admin document management.
* Admin analytics.
* Answer feedback.
* Responsive modern UI.
* Production deployment.

The application must be a genuine RAG system and not merely an LLM chatbot.

# Codex & AI Agent Implementation Instructions

The AI coding agent must build the application phase by phase and verify each phase before proceeding.

The agent must:

* Treat this specification as the project's source of truth.
* Follow the folder structure unless a technical reason requires a documented change.
* Keep controllers thin.
* Keep business logic inside services.
* Keep RAG logic inside the RAG/service layers.
* Keep AI-provider logic separate from retrieval logic.
* Keep vector database operations behind `vector_service.py`.
* Never access MongoDB directly from controllers.
* Never expose secrets in frontend code.
* Store all credentials in environment variables.
* Implement the actual document → chunk → embedding → vector database → retrieval → LLM pipeline.
* Never fake embeddings or retrieval in production mode.
* Never fabricate source references.
* Never allow unsupported college information to be presented as verified information.
* Enforce authentication and role authorization.
* Delete vectors when their source document is deleted.
* Provide meaningful error messages.
* Maintain loading, empty, and error states throughout the UI.
* Test every API endpoint.
* Test the complete RAG pipeline with real sample college documents.
* Verify that unrelated questions trigger the insufficient-knowledge response.
* Verify that source references correspond to actual retrieved documents.
* Verify that document-specific chat cannot retrieve unrelated documents.
* Report files created or modified after every development phase.
* Report known issues and incomplete features after every phase.
* Do not remove mandatory RAG functionality merely to make the application run.
* Prioritize working core functionality over unnecessary complexity.
* Keep the application deployable and production-ready.
