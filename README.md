# 🤖 Aura AI Chatbot 

[![FastAPI](https://img.shields.io/badge/Backend-Python%20FastAPI%20%7C%20Node.js-009688?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/Frontend-React%2018%20%7C%20Vite%20%7C%20Tailwind-61DAFB?style=for-the-badge&logo=react)](https://reactjs.org/)
[![AI Model](https://img.shields.io/badge/AI%20Engine-Google%20Gemini%202.5%20Flash-4285F4?style=for-the-badge&logo=google)](https://ai.google.dev/)
[![Security](https://img.shields.io/badge/Security-Google%20OAuth2.0%20%7C%20JWT%20%7C%20AES--256-FF5B22?style=for-the-badge)](https://jwt.io/)

**Aura AI** is a state-of-the-art, full-stack multimodal AI workspace engineered from scratch. It features real-time **Hands-Free Voice-to-Voice (V2V) Phone Call Synchronization**, **Image & Vision Analysis**, **ChatGPT-Style Thread Management**, **Google OAuth 2.0 Authentication**, and **Multi-Key API Failover**.

---

## 🖼️ Application Screenshots & Interface Showcase

### 1. Initial App Window
![Initial App Window](outputs/output1.png)

### 2. Registration Page
![Registration Page](outputs/output2.png)

### 3. Login Page
![Login Page](outputs/output3.png)

### 4. Oauth Google Sign In
![Oauth Google Sign In](outputs/output4.png)

### 5. Prompting 
![Conversation Mode](outputs/output5.png)

![Conversation Mode](outputs/output6.png)

### 6. Voice-to-Voice (V2V) Conversation

https://github.com/user-attachments/assets/360ff1de-ebb9-4079-9aff-15f4549c8fde



---

## 🌟 Key Features

### 🎙️ 1. Hands-Free Voice-to-Voice (V2V) Conversation HUD
* **Two-Way Phone Call Loop:** Continuous back-and-forth conversational turn-taking (User speaks → STT → Gemini LLM → TTS → AI speaks → Auto-listens).
* **Barge-in Speech Interruption:** Tapping **`[Stop AI]`** or speaking a new topic instantly halts AI speech playback (`window.speechSynthesis.cancel()`).
* **Acoustic Echo-Loop Prevention:** Mutes microphone during AI speech output with a 450ms room echo decay safety buffer to eliminate audio feedback loops.
* **Un-Synced Microphones:**
  - *Input Bar Mic:* Speech-to-Text dictation into the message box without triggering audio playback.
  - *Right Voice Panel Mic:* Dedicated hands-free Speech-to-Speech HUD.

### 🖼️ 2. Multimodal Vision Analysis
* Upload and analyze images (PNG, JPG, WEBP) alongside prompt queries.
* Base64 inline image processing via Google Gemini 2.5 Flash and OpenAI `gpt-4o-mini`.

### 📝 3. ChatGPT-Style Threading & Auto-Titling
* **Auto-Generated Titles:** Threads automatically generate descriptive titles on the first user query.
* **Markdown Engine:** Converts `##` headers, `---` horizontal dividers, `**bold**` text, code blocks with copy tools, and formatted lists into styled HTML.
* **Quick Transform Tools:** Instant text modification (Summarize, Simplify ELI5, Rewrite Professional, Translate).

### 🔒 4. Privacy-First Authentication & Storage
* **Google OAuth 2.0 Integration:** "Continue with Google" One-Tap Sign-In + JWT Session Tokens.
* **Guest Privacy Mode:** Unauthenticated guest sessions exist strictly in memory and are **never stored** on disk or in MongoDB.
* **Authenticated Database Storage:** Logged-in users' threads persist across logins and devices in MongoDB with AES-256 message encryption.

### ⚡ 5. Multi-Key Failover & Resiliency
* **Gemini API Key Rotation:** Automatically shifts to secondary API keys when rate limits (`HTTP 429 Resource Exhausted`) occur.
* **Instant Fallback Engine:** Built-in technical knowledge engine ensures continuous detailed answers for DBMS, SQL, Java, Python, and web development topics even during cloud outages.

---

## 🏗️ Technical Architecture & Workflow

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│                             REACT FRONTEND (Vite)                           │
│  ┌────────────────────┐   ┌─────────────────────┐   ┌────────────────────┐  │
│  │   Text Chat View   │   │ Input Bar Dictation │   │  Right V2V Panel   │  │
│  └─────────┬──────────┘   └──────────┬──────────┘   └─────────┬──────────┘  │
└────────────┼─────────────────────────┼────────────────────────┼─────────────┘
             │                         │                        │
             ▼                         ▼                        ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                    PYTHON FASTAPI / NODE.JS EXPRESS BACKEND                  │
│                                                                             │
│   ┌─────────────────────┐    ┌─────────────────────┐  ┌─────────────────┐   │
│   │   Auth & OAuth 2.0  │    │ Chat & Vision Route │  │ Session Manager │   │
│   └──────────┬──────────┘    └──────────┬──────────┘  └────────┬────────┘   │
└──────────────┼──────────────────────────┼──────────────────────┼────────────┘
               │                          │                      │
               ▼                          ▼                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                            DATABASE & CLOUD SERVICES                        │
│   ┌─────────────────────┐    ┌─────────────────────┐  ┌─────────────────┐   │
│   │  MongoDB Database   │    │ Google Gemini 2.5   │  │ OpenAI Engine   │   │
│   └─────────────────────┘    └─────────────────────┘  └─────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Step-by-Step Project Construction (Built from Scratch)

### Step 1: Database & Encryption Setup
* Configured MongoDB schemas for `User`, `ChatSession`, `ChatMessage`, and `TokenUsage`.
* Built AES-256-CBC payload encryption and SHA-256 tamper-detection hashes in `app/utils/crypto.py`.

### Step 2: Authentication System
* Created Argon2 / JWT password hashing and verification endpoints (`/api/auth/register`, `/api/auth/login`).
* Integrated Google OAuth 2.0 token verification using `httpx` (`/api/auth/google`).

### Step 3: LLM Engine & Failover
* Developed `app/services/llm_service.py` to communicate with Google Gemini API (`gemini-2.5-flash`, `gemini-1.5-flash`, `gemini-2.0-flash`).
* Implemented multi-API key rotation to handle free-tier rate limits seamlessly.

### Step 4: React Workspace Interface
* Designed a dark-mode 3-column layout (Left Sidebar Threads, Center Workspace, Right Voice Panel).
* Built `MessageCard.jsx` and `MessageBubble.jsx` using `marked.parse` for GFM parsing.

### Step 5: Full-Duplex Voice Engine
* Developed custom React hook `useVoiceEngine.js` with an explicit state machine (`idle` | `listening` | `processing` | `speaking` | `error`).
* Integrated Speech-to-Text and SpeechSynthesis with acoustic echo-loop cancellation.

---

## 📂 Directory Structure

```text
AI_Chatbot/
├── docs/assets/screenshots/    # README Image & Screenshot Assets
│   ├── chat_interface_main.png
│   ├── markdown_parsed_response.png
│   └── v2v_live_dialog.png
├── app/                        # Python FastAPI Backend
│   ├── main.py                 # FastAPI Application Entrypoint
│   ├── config.py               # Environment & API Key Configurations
│   ├── database.py             # MongoDB Motor Async Connection
│   ├── middleware/             # Auth & Rate Limiting Middlewares
│   ├── routers/                # API Route Controllers (auth, sessions, chat)
│   ├── services/               # Core Services (llm_service, auth_service, chat_service)
│   └── utils/                  # Encryption (crypto.py) & Logging (logger.py)
│
├── client/                     # React Vite Frontend Workspace
│   ├── index.html              # HTML Shell + Google Identity SDK
│   ├── src/
│   │   ├── App.jsx             # Main Application Container
│   │   ├── components/
│   │   │   ├── Chat/           # ChatStream, MessageCard, MessageBubble, CodeBlock
│   │   │   ├── Input/          # MessageInput & Multimodal File Attachments
│   │   │   ├── Modals/         # AuthModal (Login / Register / Google OAuth)
│   │   │   ├── Navigation/     # Navbar & Sidebar (Saved Threads)
│   │   │   └── Voice/          # RightVoicePanel (Voice HUD & Visualizer)
│   │   ├── hooks/              # useVoiceEngine & useDictationEngine
│   │   └── services/           # Frontend API Client (api.js)
│
├── .env                        # Environment Variables
├── test-backend.py             # Automated API Suite Verification Script
└── README.md                   # End-to-End Project Documentation
```

---

## 🚀 Getting Started

### 1. Environment Setup

Create a `.env` file in the root directory:

```env
PORT=5000
MONGODB_URI="mongodb://localhost:27017/AI_Chatbot"
JWT_SECRET="your-jwt-secret-key"
JWT_EXPIRES_IN=1d

LLM_PROVIDER="gemini"
GEMINI_API_KEY="your-primary-gemini-api-key"
GEMINI_API_KEYS="key1,key2,key3"
GEMINI_MODEL="gemini-2.5-flash"

GOOGLE_CLIENT_ID="your-google-oauth-client-id"
GOOGLE_CLIENT_SECRET="your-google-oauth-client-secret"
```

### 2. Start Python FastAPI Backend

```bash
# Install Python dependencies
pip install fastapi uvicorn httpx motor pymongo pyjwt passlib argon2-cffi python-dotenv

# Run Uvicorn server on port 5000
python -m uvicorn app.main:app --port 5000 --reload
```

### 3. Start React Frontend

```bash
cd client

# Install frontend dependencies
npm install

# Run Vite development server
npm run dev
```

---

## 📡 API Endpoint Reference

| Category | Method | Endpoint | Description |
| :--- | :--- | :--- | :--- |
| **Health** | `GET` | `/api/health` | Service health status & active LLM provider |
| **Auth** | `POST` | `/api/auth/register` | Register new user account |
| **Auth** | `POST` | `/api/auth/login` | Email/password login (returns JWT) |
| **Auth** | `POST` | `/api/auth/google` | Google OAuth 2.0 token authentication |
| **Sessions**| `POST` | `/api/sessions` | Create new chat thread |
| **Sessions**| `GET` | `/api/sessions` | Fetch user's saved chat threads |
| **Sessions**| `PATCH`| `/api/sessions/:id/title` | Update thread title |
| **Sessions**| `DELETE`| `/api/sessions/:id` | Delete chat thread |
| **Chat** | `POST` | `/api/chat/:id/message` | Send prompt to Gemini API |
| **Vision** | `POST` | `/api/chat/:id/vision` | Upload image for multimodal analysis |

---

## 🧪 Automated Testing

Run the included verification script to test all backend routes and Gemini API integrations:

```bash
python test-backend.py
```
