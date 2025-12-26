# Setup Guide

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables

Copy the example environment file:
```bash
cp env.example .env
```

Edit `.env` and fill in your credentials:
- **SHOPIFY_API_KEY** - From Shopify Partner Dashboard
- **SHOPIFY_API_SECRET** - From Shopify Partner Dashboard
- **SHOPIFY_APP_URL** - Your app's URL (e.g., `https://your-app.ngrok.io`)
- **MONGODB_URI** - MongoDB connection string
  - Local: `mongodb://localhost:27017/countdown-timer-app`
  - Atlas: `mongodb+srv://username:password@cluster.mongodb.net/database`

### 3. Start MongoDB

**Option A: Local MongoDB (Docker)**
```bash
docker run -d -p 27017:27017 --name mongodb mongo
```

**Option B: MongoDB Atlas (Cloud)**
1. Sign up at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free cluster
3. Get your connection string
4. Add it to `.env` as `MONGODB_URI`

### 4. Start the Application

**Option A: Run Both Servers Separately**

Terminal 1 - Backend:
```bash
npm run dev:backend
```

Terminal 2 - Frontend:
```bash
npm run dev
```

**Option B: Run Both Together**
```bash
npm run dev:all
```

### 5. Access the App

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- Backend Health Check: http://localhost:3001/health

## Environment Variables Reference

See `env.example` for all available environment variables and their descriptions.

## Troubleshooting

### MongoDB Connection Failed
- Check MongoDB is running: `docker ps` (if using Docker)
- Verify `MONGODB_URI` in `.env`
- For Atlas: Check network access and credentials

### Backend Not Starting
- Check if port 3001 is available
- Verify all environment variables are set
- Check MongoDB connection

### Frontend Can't Connect to Backend
- Verify `BACKEND_API_URL` in `.env` matches backend port
- Check CORS settings in `backend/server.js`
- Ensure backend is running before frontend

## Production Deployment

1. Set `NODE_ENV=production` in production environment
2. Use MongoDB Atlas (recommended) for database
3. Update `MONGODB_URI` with production connection string
4. Set `FRONTEND_URL` to production frontend URL
5. Configure proper CORS origins
6. Add rate limiting for production

