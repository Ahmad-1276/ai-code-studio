# AI Code Studio

A free, open-source AI-powered coding assistant with a VS Code-like interface. Uses completely free LLM models from Groq and OpenRouter.

![AI Code Studio](https://img.shields.io/badge/AI-Code%20Studio-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Models](https://img.shields.io/badge/models-free-orange)

## Features

- **Monaco Editor** - Same editor engine as VS Code with syntax highlighting, minimap, and IntelliSense
- **AI Chat** - Chat with AI about your code with full file context awareness
- **Code Execution** - Run Python, JavaScript, TypeScript, and Bash code directly in the editor
- **Integrated Terminal** - Built-in terminal with xterm.js
- **File Explorer** - Create, edit, rename, and delete files and folders
- **File Search** - Quick file search with Ctrl+Shift+F
- **Model Selector** - Switch between multiple free AI models
- **Settings Panel** - Customize themes, font size, tab size, and more
- **Keyboard Shortcuts** - Full keyboard navigation support
- **Chat History** - Conversations persist across sessions
- **Free Models** - No paid API keys required

## Quick Start

### Option 1: One-Click Launcher (Recommended)

**Linux/macOS:**
```bash
# Make executable (first time only)
chmod +x start.sh

# Double-click start.sh or run:
./start.sh
```

**Windows:**
```
Double-click start.bat
```

The launcher will:
1. Check and install dependencies
2. Start the backend server (FastAPI on port 8000)
3. Start the frontend server (Next.js on port 3000)
4. Open your browser automatically

### Option 2: Manual Setup

#### Prerequisites
- Python 3.10+
- Node.js 18+

#### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Configure API keys
cp .env.example .env
# Edit .env and add your free API keys

# Start server
uvicorn app.main:app --reload --port 8000
```

#### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

#### Open Browser
Visit http://localhost:3000

## Getting Free API Keys

### Groq (Recommended - Fastest)
1. Go to https://console.groq.com/keys
2. Sign up for a free account
3. Create an API key
4. Add to `backend/.env`:
   ```
   GROQ_API_KEY=gsk_your_key_here
   ```

### OpenRouter (More model options)
1. Go to https://openrouter.ai/keys
2. Sign up for a free account
3. Create an API key
4. Add to `backend/.env`:
   ```
   OPENROUTER_API_KEY=sk_or_your_key_here
   ```

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl + N` | New File |
| `Ctrl + S` | Save File |
| `Ctrl + Shift + F` | Search Files |
| `Ctrl + B` | Toggle Sidebar |
| `Ctrl + J` | Toggle Terminal |
| `Ctrl + Shift + C` | Toggle Chat |
| `Ctrl + Enter` | Run Code |
| `Ctrl + ,` | Open Settings |
| `Ctrl + W` | Close Tab |

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (Next.js)                     │
│  ┌──────────┐  ┌──────────────┐  ┌───────────────────┐ │
│  │  Sidebar  │  │ Monaco Editor│  │    Chat Panel     │ │
│  │  (Files)  │  │  + Run Btn   │  │  + Model Select   │ │
│  └──────────┘  └──────────────┘  └───────────────────┘ │
│  ┌────────────────────────────────────────────────────┐ │
│  │              Terminal Panel (xterm.js)              │ │
│  └────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
                           │
                    HTTP / WebSocket
                           │
┌─────────────────────────────────────────────────────────┐
│                    Backend (FastAPI)                      │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────┐ │
│  │  /api/chat    │  │ /api/execute │  │ /api/complete │ │
│  └──────────────┘  └──────────────┘  └───────────────┘ │
│  ┌────────────────────────────────────────────────────┐ │
│  │              LLM Router                             │ │
│  │   ┌─────────┐    ┌──────────────┐                  │ │
│  │   │  Groq   │    │  OpenRouter  │                  │ │
│  │   │ Llama   │    │  Llama/Gemma │                  │ │
│  │   │ Mixtral │    │  (free tier) │                  │ │
│  │   └─────────┘    └──────────────┘                  │ │
│  └────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chat` | Send chat messages to AI |
| GET | `/api/models` | List available free models |
| POST | `/api/execute` | Execute code in sandbox |
| POST | `/api/complete` | Get AI code completion |
| GET | `/health` | Health check |

### Chat Request Example
```json
POST /api/chat
{
  "messages": [
    {"role": "user", "content": "Write a hello world in Python"}
  ],
  "model": "llama-3.1-70b-versatile",
  "temperature": 0.7,
  "max_tokens": 2048
}
```

### Execute Request Example
```json
POST /api/execute
{
  "code": "print('Hello World!')",
  "language": "python",
  "timeout": 10
}
```

## Configuration

### Environment Variables (`backend/.env`)
```env
# Get from https://console.groq.com/keys
GROQ_API_KEY=your_groq_key_here

# Get from https://openrouter.ai/keys
OPENROUTER_API_KEY=your_openrouter_key_here
```

### Editor Settings
Access via `Ctrl + ,` or Settings button:
- Theme: Dark / Light / System
- Font Size: Small (12px) / Medium (14px) / Large (16px)
- Tab Size: 2 / 4 / 8 spaces
- Word Wrap: On / Off
- Minimap: On / Off
- Line Numbers: On / Off
- Auto Save: On / Off

## Supported Languages

### Editing (Syntax Highlighting)
- JavaScript / TypeScript
- Python
- HTML / CSS
- JSON
- Markdown
- And 30+ more via Monaco Editor

### Execution
- Python 3
- JavaScript (Node.js)
- TypeScript (via ts-node)
- Bash/Shell

## Project Structure

```
ai-code-studio/
├── start.sh                    # One-click launcher (Linux/macOS)
├── start.bat                   # One-click launcher (Windows)
├── ai-code-studio.desktop      # Desktop entry (Linux)
├── README.md                   # This file
├── docker-compose.yml          # Docker setup
├── .gitignore
│
├── frontend/                   # Next.js Application
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx      # Root layout
│   │   │   ├── page.tsx        # Main editor page
│   │   │   └── globals.css     # Global styles
│   │   ├── components/
│   │   │   ├── Editor.tsx      # Monaco Editor + Run
│   │   │   ├── Sidebar.tsx     # File explorer
│   │   │   ├── ChatPanel.tsx   # AI chat
│   │   │   ├── Toolbar.tsx     # Top toolbar
│   │   │   ├── TerminalPanel.tsx # Terminal
│   │   │   ├── SettingsPanel.tsx # Settings
│   │   │   ├── FileSearch.tsx  # File search
│   │   │   └── ModelSelector.tsx # Model switcher
│   │   ├── hooks/
│   │   │   ├── useEditorStore.ts # State management
│   │   │   └── useKeyboardShortcuts.ts
│   │   └── lib/
│   │       └── api.ts          # API client
│   ├── package.json
│   ├── tailwind.config.ts
│   └── next.config.js
│
└── backend/                    # FastAPI Server
    └── app/
        ├── main.py             # FastAPI entry point
        ├── routers/
        │   └── chat.py         # Chat & execute endpoints
        ├── services/
        │   └── llm_router.py   # LLM provider routing
        └── models/
            └── schemas.py      # Pydantic schemas
```

## Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **Monaco Editor** - VS Code's editor engine
- **Tailwind CSS** - Utility-first CSS
- **Zustand** - Lightweight state management
- **xterm.js** - Terminal emulator
- **Lucide React** - Icon library

### Backend
- **FastAPI** - Modern Python web framework
- **Pydantic** - Data validation
- **HTTPX** - Async HTTP client
- **Uvicorn** - ASGI server

## Docker Deployment

```bash
# Build and run with Docker Compose
docker-compose up --build

# Or build individually
docker build -t ai-code-studio-backend ./backend
docker build -t ai-code-studio-frontend ./frontend
```

## Troubleshooting

### Port already in use
```bash
# Linux/macOS - Kill process on port
lsof -ti:8000 | xargs kill -9
lsof -ti:3000 | xargs kill -9

# Windows
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```

### Backend won't start
- Check Python version: `python3 --version` (need 3.10+)
- Check virtual environment is activated
- Check `backend/.env` has valid API keys

### Frontend won't start
- Check Node.js version: `node --version` (need 18+)
- Delete `node_modules` and run `npm install` again
- Check if port 3000 is available

### AI Chat not working
- Verify API keys in `backend/.env`
- Check backend logs: `tail -f /tmp/ai-studio-backend.log`
- Test API directly: `curl http://localhost:8000/api/models`

## License

MIT License - feel free to use, modify, and distribute.

## Contributing

Contributions welcome! Please open an issue or submit a pull request.

## Support

For issues and feature requests, please use the GitHub issue tracker.
