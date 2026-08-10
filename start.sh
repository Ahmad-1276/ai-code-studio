#!/bin/bash
# AI Code Studio - One-Click Launcher
# Double-click this file to start everything automatically

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/backend"
FRONTEND_DIR="$SCRIPT_DIR/frontend"

echo -e "${BLUE}"
echo "╔══════════════════════════════════════════╗"
echo "║            Ah Codes Launcher             ║"
echo "║      Free AI-Powered Coding Assistant    ║"
echo "╚══════════════════════════════════════════╝"
echo -e "${NC}"

# Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check dependencies
echo -e "${YELLOW}Checking dependencies...${NC}"

if ! command_exists python3; then
    echo -e "${RED}Error: Python 3 is not installed${NC}"
    echo "Please install Python 3.10+ from https://python.org"
    exit 1
fi

if ! command_exists node; then
    echo -e "${RED}Error: Node.js is not installed${NC}"
    echo "Please install Node.js 18+ from https://nodejs.org"
    exit 1
fi

echo -e "${GREEN}✓ Dependencies OK${NC}"

# Check API keys
if [ ! -f "$BACKEND_DIR/.env" ]; then
    echo -e "${YELLOW}Warning: .env file not found${NC}"
    echo "Creating from template..."
    cp "$BACKEND_DIR/.env.example" "$BACKEND_DIR/.env"
    echo -e "${RED}Please add your API keys to backend/.env${NC}"
    echo ""
    echo "Get free API keys:"
    echo "  Groq: https://console.groq.com/keys"
    echo "  OpenRouter: https://openrouter.ai/keys"
    echo ""
    read -p "Press Enter to continue anyway (chat won't work without keys)..."
fi

# Kill any existing processes on our ports
echo -e "${YELLOW}Checking ports...${NC}"
if lsof -Pi :8000 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "Port 8000 is in use, stopping existing process..."
    lsof -Pi :8000 -sTCP:LISTEN -t | xargs kill -9 2>/dev/null || true
fi
if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "Port 3000 is in use, stopping existing process..."
    lsof -Pi :3000 -sTCP:LISTEN -t | xargs kill -9 2>/dev/null || true
fi
echo -e "${GREEN}✓ Ports available${NC}"

# Start Backend
echo ""
echo -e "${BLUE}Starting Backend (FastAPI)...${NC}"

if [ ! -d "$BACKEND_DIR/venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv "$BACKEND_DIR/venv"
fi

source "$BACKEND_DIR/venv/bin/activate"
pip install -q -r "$BACKEND_DIR/requirements.txt"

# Start backend in background
cd "$BACKEND_DIR"
uvicorn app.main:app --host 0.0.0.0 --port 8000 > /tmp/ai-studio-backend.log 2>&1 &
BACKEND_PID=$!
echo -e "${GREEN}✓ Backend started (PID: $BACKEND_PID)${NC}"

# Wait for backend to be ready
echo -n "Waiting for backend"
for i in {1..30}; do
    if curl -s http://localhost:8000/health > /dev/null 2>&1; then
        echo -e "\n${GREEN}✓ Backend ready${NC}"
        break
    fi
    echo -n "."
    sleep 1
done

# Start Frontend
echo ""
echo -e "${BLUE}Starting Frontend (Next.js)...${NC}"

cd "$FRONTEND_DIR"

if [ ! -d "$FRONTEND_DIR/node_modules" ]; then
    echo "Installing npm dependencies (this may take a few minutes)..."
    npm install
fi

# Start frontend in background
npm run dev > /tmp/ai-studio-frontend.log 2>&1 &
FRONTEND_PID=$!
echo -e "${GREEN}✓ Frontend started (PID: $FRONTEND_PID)${NC}"

# Wait for frontend to be ready
echo -n "Waiting for frontend"
for i in {1..30}; do
    if curl -s http://localhost:3000 > /dev/null 2>&1; then
        echo -e "\n${GREEN}✓ Frontend ready${NC}"
        break
    fi
    echo -n "."
    sleep 1
done

# All done!
echo ""
echo -e "${GREEN}══════════════════════════════════════════${NC}"
echo -e "${GREEN}  Ah Codes is running!                    ${NC}"
echo -e "${GREEN}══════════════════════════════════════════${NC}"
echo ""
echo -e "  Frontend:  ${BLUE}http://localhost:3000${NC}"
echo -e "  Backend:   ${BLUE}http://localhost:8000${NC}"
echo -e "  API Docs:  ${BLUE}http://localhost:8000/docs${NC}"
echo ""
echo -e "  Backend PID:  $BACKEND_PID"
echo -e "  Frontend PID: $FRONTEND_PID"
echo ""
echo -e "  Logs:"
echo -e "    Backend:  ${YELLOW}tail -f /tmp/ai-studio-backend.log${NC}"
echo -e "    Frontend: ${YELLOW}tail -f /tmp/ai-studio-frontend.log${NC}"
echo ""
echo -e "${YELLOW}Press Ctrl+C to stop both servers${NC}"
echo ""

# Open browser
if command_exists xdg-open; then
    xdg-open http://localhost:3000 2>/dev/null || true
elif command_exists open; then
    open http://localhost:3000 2>/dev/null || true
fi

# Trap Ctrl+C to cleanup
cleanup() {
    echo ""
    echo -e "${YELLOW}Shutting down...${NC}"
    kill $BACKEND_PID 2>/dev/null || true
    kill $FRONTEND_PID 2>/dev/null || true
    echo -e "${GREEN}Bye!${NC}"
    exit 0
}
trap cleanup INT TERM

# Keep script running
wait
