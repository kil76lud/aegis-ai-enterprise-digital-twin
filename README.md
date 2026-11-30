# AEGIS AI — Enterprise Digital Twin

## Estructura del proyecto
- `backend/`: API en FastAPI con Python (`.venv`).
- `frontend/`: Interfaz web en React + Vite + React Three Fiber.

## Ejecución en local (Git Bash)

### 1. Backend (Puerto 8000)
cd backend
source .venv/Scripts/activate
py -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000

### 2. Frontend (Puerto 5173)
cd frontend
npm install
npm run dev
