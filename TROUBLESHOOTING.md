# Troubleshooting Guide

## Backend Connection Failed

If you're getting "Backend connection failed" errors, check the following:

### 1. Is the Backend Server Running?

Check if the backend is running on port 3001:
```bash
# Windows PowerShell
netstat -ano | findstr :3001

# Or check if Node process is running
Get-Process -Name node
```

**Solution:** Start the backend server:
```bash
npm run dev:backend
```

You should see:
```
✅ Connected to MongoDB
🚀 Backend server running on port 3001
```

### 2. Check Environment Variables

Make sure you have a `.env` file with:
```env
BACKEND_API_URL=http://localhost:3001
MONGODB_URI=mongodb://localhost:27017/countdown-timer-app
```

**Solution:** Copy `env.example` to `.env` and fill in the values:
```bash
cp env.example .env
```

### 3. MongoDB Connection

The backend needs MongoDB to be running.

**Check MongoDB:**
```bash
# Using Docker
docker ps | findstr mongo

# Or check if MongoDB service is running
```

**Solution:** Start MongoDB:
```bash
# Using Docker
docker run -d -p 27017:27017 --name mongodb mongo

# Or use MongoDB Atlas (cloud)
```

### 4. Port Conflicts

If port 3001 is already in use, change it in `.env`:
```env
PORT=3002
BACKEND_API_URL=http://localhost:3002
```

### 5. CORS Issues

If you see CORS errors, check `backend/server.js`:
```javascript
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true
}));
```

Make sure `FRONTEND_URL` in `.env` matches your frontend URL.

### 6. Network Connectivity

Test the backend directly:
```bash
# In browser or using curl
curl http://localhost:3001/health

# Should return:
# {"status":"ok","timestamp":"..."}
```

### Quick Fix Checklist

- [ ] Backend server is running (`npm run dev:backend`)
- [ ] MongoDB is running (local or Atlas)
- [ ] `.env` file exists with correct values
- [ ] `BACKEND_API_URL` is set in `.env`
- [ ] Port 3001 is not blocked by firewall
- [ ] Backend health check works: `http://localhost:3001/health`

### Running Both Servers

To run both frontend and backend together:
```bash
npm run dev:all
```

Or in separate terminals:
```bash
# Terminal 1
npm run dev:backend

# Terminal 2
npm run dev
```

