# Quick Start - Fix Backend Connection

## The Problem
"Backend connection failed" means the Express backend server isn't running.

## Quick Fix

### Step 1: Start the Backend Server

Open a **new terminal** and run:
```bash
npm run dev:backend
```

You should see:
```
✅ Connected to MongoDB
🚀 Backend server running on port 3001
```

### Step 2: Keep Both Terminals Running

**Terminal 1** (Backend):
```bash
npm run dev:backend
```

**Terminal 2** (Frontend):
```bash
npm run dev
```

### Step 3: Verify Backend is Running

Open in browser: http://localhost:3001/health

Should return: `{"status":"ok","timestamp":"..."}`

## Alternative: Run Both Together

```bash
npm run dev:all
```

This runs both backend and frontend in one command.

## Common Issues

### MongoDB Not Running
If you see MongoDB connection errors:
```bash
# Start MongoDB with Docker
docker run -d -p 27017:27017 --name mongodb mongo
```

### Port Already in Use
If port 3001 is busy, change it in `.env`:
```env
PORT=3002
BACKEND_API_URL=http://localhost:3002
```

### Missing .env File
Create `.env` from `env.example`:
```bash
cp env.example .env
```

Then edit `.env` and set:
- `MONGODB_URI` (your MongoDB connection string)
- `BACKEND_API_URL=http://localhost:3001`

## Check Status

```bash
# Check if backend is running
netstat -ano | findstr :3001

# Check MongoDB
docker ps | findstr mongo
```

