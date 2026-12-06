# AI Sensei / Manabi no Atelier

AI Sensei is a Japanese learning application for elementary school grades 5 and 6, covering mathematics and science. Lessons, interactive diagrams, practice exercises, and an AI teacher help learners explore questions, explain their reasoning, and build their own understanding. The [learning experience policy](docs/common/LEARNING_POLICY.md) guides content, interface, and AI support.

**Documentation language:** This root README is maintained in English. All other project documentation remains in Japanese.

## System Architecture and Deployment

```mermaid

flowchart TB
    subgraph DEV["Development Environment"]
        VS["Visual Studio Code"]
        GH["GitHub Repository"]
        VS -->|Git push| GH
    end

    subgraph RENDER["Render Cloud Platform"]
        subgraph DOCKER["Docker Container"]
            WEB["Next.js / React<br/>TypeScript<br/>User Interface & API Proxy"]
            API["FastAPI / Python<br/>Application Logic & Validation"]
            CONTENT[("JSON Learning Content")]
            MEMORY[("Temporary Session<br/>& Conversation Memory")]

            WEB <-->|Internal API| API
            WEB --> CONTENT
            API --> CONTENT
            API <--> MEMORY
        end
    end

    USER["Student / Web Browser"]
    GOOGLE["Google OAuth / OIDC<br/>Authentication"]
    AI["OpenAI API<br/>Text, Diagrams & Voice"]

    GH ==>|Build & Deploy| DOCKER
    USER <-->|HTTPS| WEB
    API <-->|Authentication| GOOGLE
    API <-->|AI Requests & Responses| AI

    classDef dev fill:#1e293b,stroke:#64748b,stroke-width:1.5px,color:#f1f5f9
    classDef frontend fill:#172554,stroke:#3b82f6,stroke-width:1.5px,color:#eff6ff
    classDef backend fill:#052e16,stroke:#22c55e,stroke-width:1.5px,color:#f0fdf4
    classDef storage fill:#451a03,stroke:#f59e0b,stroke-width:1.5px,color:#fffbeb
    classDef external fill:#2e1065,stroke:#a855f7,stroke-width:1.5px,color:#faf5ff

    class VS,GH,USER dev
    class WEB frontend
    class API backend
    class CONTENT,MEMORY storage
    class GOOGLE,AI external

    style DEV fill:#18202c,stroke:#475569,stroke-width:1.5px,color:#e2e8f0
    style RENDER fill:#0f172a,stroke:#334155,stroke-width:2px,color:#f8fafc
    style DOCKER fill:#1e293b,stroke:#64748b,stroke-width:1.5px,stroke-dasharray:6 4,color:#e2e8f0

```

## Current scope

- The home page provides grade selection. `/grade5` and `/grade6` each contain subject navigation and learning activities.
- Both grades offer mathematics and science lessons with practice and subject-specific AI support. Grade 6 also includes an integrated mathematics and science workbook; the Grade 5 workbook is a placeholder.
- The AI teacher supports text questions, voice transcription with user review before sending, and user-initiated reading of answers.
- Local development supports authentication-free access. Restricted deployment on Render uses Google sign-in and an email allowlist.
- Enrollment, grades, mastery records, and additional learner profiles are not maintained. Answers and progress are held in temporary UI state, with no persistent learning database.

Curriculum details and individual lesson specifications belong in [the documentation index](docs/README.md) and `docs/curriculum/`.

## Local setup

Use Node.js **22.23.4 or a later patch release in the 22.x series**, and Python **3.11 or later**. The repository enforces `>=22.23.4 <23`. See the [Node.js environment guide](docs/operations/NODE_SECURITY.md).

Run these commands in PowerShell from the repository root:

```powershell
npm ci --prefix apps/web
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r apps/api/requirements.txt
$env:PYTHON = (Resolve-Path .\.venv\Scripts\python.exe).Path
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). The web application runs on port 3000 and the Python API on port 8000. Stop both with Ctrl+C in the launching terminal. Set `PYTHON` to use a different Python executable.

### AI configuration

Configure the root `.env` using [.env.example](.env.example) as a reference. Preserve any existing settings. For live AI responses, set:

```dotenv
AI_MODE=openai
OPENAI_API_KEY=your-api-key
```

Live requests incur API charges. `OPENAI_MODEL_CHAT` selects the chat model; the application default is `gpt-4.1-mini`. API keys remain on the server.

For UI development without live AI calls, explicitly set `AI_MODE=mock` and restart. Missing keys or authentication failures do not automatically switch the application to mock mode. Voice features are disabled in mock mode. Microphone access requires HTTPS or localhost and browser permission.

See the [AI teacher guide](docs/common/AI_TEACHER.md) for voice configuration, conversation limits, supported features, and evaluation procedures.

## Architecture and data handling

The application uses Next.js and React for the web interface and API proxy, and FastAPI for backend services, calculations, and AI requests. The web application and API share versioned learning content from `content/`.

AI conversations are isolated by authenticated user, content grade, and subject. Authentication information is used for access control and is not sent to the AI. Conversations are temporary, expire after 30 minutes of inactivity, and are not restored after a page reload. Reset, logout, session expiry, or server restart clears the corresponding temporary conversation state. Conversations are not used to build learner profiles or learning records.

Optional encrypted evaluation logging stores confirmed questions and answers in Google Cloud Storage when configured. These logs are separate from temporary conversations, are not read back into AI memory, and are not deleted by conversation reset or logout. See the [evaluation log operations guide](docs/operations/CHAT_LOGS_GCS.md) for configuration, retention, and delivery limitations.

Secrets in `.env` are excluded from Git. Share only secret-free configuration examples, and keep dependency lockfiles under version control.

## Validation

From the repository root:

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s apps/api/tests
npm run build
```

The build includes web type checking and a production build. Feature-specific browser checks and live AI evaluation procedures are documented in the relevant guides under `docs/`. Mock tests do not establish live AI or real-device voice quality.

GitHub Actions runs web tests, API tests, a production web build, and a Docker build for pull requests targeting `main` and pushes to `main`. It does not deploy the application. See the [CI setup guide](docs/operations/CI.md) for GitHub permissions, required checks, and Render settings.

## Deployment

Restricted deployment uses a single Render Docker web service with Google sign-in and an email allowlist. Next.js serves the public port, while the Python API listens inside the container. The deployment uses one instance and one Python worker because sessions and conversations are held in memory; restarting the service clears them.

Follow the [Render deployment guide](docs/operations/RENDER_DEPLOY.md) for authentication, environment variables, startup, and deployment checks.

## Repository and documentation

| Path | Purpose |
| --- | --- |
| `apps/web/` | Next.js interface, grade-specific screens, shared components, and API proxy |
| `apps/api/` | FastAPI services, AI integration, and backend tests |
| `content/` | Versioned course and workbook content shared by the web application and API |
| `scripts/` | Development and deployment startup, validation, and evaluation tools |
| `docs/common/` | Shared learning, content, interface, architecture, and AI specifications |
| `docs/curriculum/` | Grade- and subject-specific curriculum and lesson documentation |
| `docs/workbook/` | Integrated workbook specifications |
| `docs/operations/` | Deployment, runtime configuration, and evaluation log operations |
| `docs/references/` | Curriculum source materials |
| `docs/verification/` | Test and evaluation records for their documented versions |

Start with the [documentation index](docs/README.md). For project-wide work, consult the [site structure](docs/common/SITE_STRUCTURE.md), [system design](docs/common/SYSTEM_DESIGN.md), [content organization](docs/common/CONTENT_STRUCTURE.md), [curriculum format](docs/common/CURRICULUM_FORMAT.md), and [lesson UI format](docs/common/LESSON_UI_FORMAT.md). Keep shared specifications in `docs/common/` and lesson-specific details in the appropriate curriculum documents.


