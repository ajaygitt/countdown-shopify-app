# Architecture Documentation

## Overview

This application follows a **separated frontend/backend architecture** with the following components:

- **Frontend**: React Router v7 (Shopify Admin Interface)
- **Backend**: Express.js RESTful API
- **Database**: MongoDB with Mongoose ODM

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    Shopify Storefront                        │
│  (Theme App Extension - countdown-timer.js)                 │
│  Calls: BACKEND_API_URL/api/timers/public                  │
└───────────────────────┬─────────────────────────────────────┘
                        │ HTTP
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                    Express Backend                           │
│  Port: 3001                                                 │
│  - /api/timers (Admin routes)                               │
│  - /api/timers/public (Public route)                        │
└───────────────┬───────────────────────┬─────────────────────┘
                │                       │
                │                       │
        ┌───────▼───────┐      ┌───────▼───────┐
        │   Frontend    │      │   MongoDB     │
        │  (React Router│      │   Database    │
        │   Port: 3000) │      │               │
        └───────┬───────┘      └───────────────┘
                │
                │ Proxy Routes
                │ /app/api/timers
                │
                └─────────────────┐
                                  │
                        ┌─────────▼─────────┐
                        │  Express Backend  │
                        │  (Same as above)  │
                        └───────────────────┘
```

## Data Flow

### 1. Admin Creates/Manages Timers

```
Admin UI (React Router)
  → /app/api/timers (Proxy Route)
    → Express Backend /api/timers
      → MongoDB (Save Timer)
```

### 2. Storefront Displays Timer

```
Storefront (Theme Extension)
  → Express Backend /api/timers/public
    → MongoDB (Query Active Timers)
    → Return JSON
  → JavaScript Widget (Display Countdown)
```

## File Structure

```
.
├── backend/                 # Express Backend
│   ├── server.js           # Entry point
│   ├── models/             # Mongoose models
│   │   ├── Timer.js
│   │   ├── TimerAnalytics.js
│   │   └── Session.js
│   ├── routes/             # Express routes
│   │   ├── timers.js       # Admin routes
│   │   └── publicTimers.js # Public route
│   └── middleware/
│       └── auth.js         # Auth middleware
│
├── app/                    # React Router Frontend
│   ├── routes/
│   │   ├── app._index.jsx  # Dashboard
│   │   ├── app.timers.new.jsx
│   │   ├── app.timers.$id.edit.jsx
│   │   ├── app.api.timers.jsx      # Proxy routes
│   │   └── app.api.timers.$id.jsx
│   └── config.js           # Backend URL config
│
└── extensions/            # Theme App Extension
    └── countdown-timer/
        ├── blocks/
        └── assets/
```

## API Endpoints

### Backend (Express - Port 3001)

#### Admin Routes
- `GET /api/timers` - List timers (requires `X-Shopify-Shop-Domain` header)
- `POST /api/timers` - Create timer
- `GET /api/timers/:id` - Get timer
- `PUT /api/timers/:id` - Update timer
- `DELETE /api/timers/:id` - Delete timer

#### Public Route
- `GET /api/timers/public?shop=...&productId=...&collectionId=...` - Get active timers

### Frontend Proxy Routes (React Router - Port 3000)

These routes proxy requests to the Express backend:
- `/app/api/timers` → `http://localhost:3001/api/timers`
- `/app/api/timers/:id` → `http://localhost:3001/api/timers/:id`

## Database Schema (MongoDB)

### Timer Collection
```javascript
{
  shop: String,              // Multi-tenant isolation
  name: String,
  type: 'fixed' | 'evergreen',
  startDate: Date,           // For fixed timers
  endDate: Date,             // For fixed timers
  duration: Number,          // For evergreen timers (seconds)
  targetType: 'all' | 'products' | 'collections',
  productIds: [String],
  collectionIds: [String],
  backgroundColor: String,
  textColor: String,
  position: 'top' | 'bottom' | 'inline',
  message: String,
  isActive: Boolean,
  impressions: Number,
  createdAt: Date,
  updatedAt: Date
}
```

### TimerAnalytics Collection
```javascript
{
  timerId: ObjectId,
  shop: String,
  productId: String,
  sessionId: String,
  createdAt: Date
}
```

## Authentication Flow

1. **Admin Access**: 
   - User authenticates via Shopify (handled by React Router)
   - Frontend receives session with `shop` domain
   - Frontend proxy routes add `X-Shopify-Shop-Domain` header
   - Backend validates shop domain

2. **Public Access**:
   - Storefront widget calls public endpoint
   - No authentication required
   - Shop domain passed as query parameter

## Environment Variables

### Backend (.env)
```env
PORT=3001
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/countdown-timer-app
FRONTEND_URL=http://localhost:3000
```

### Frontend
The frontend reads `BACKEND_API_URL` from:
1. `window.BACKEND_API_URL` (set in HTML)
2. `import.meta.env.VITE_BACKEND_API_URL` (Vite env var)
3. Default: `http://localhost:3001`

## Development Workflow

1. **Start MongoDB** (local or use Atlas)
2. **Start Backend**: `npm run dev:backend`
3. **Start Frontend**: `npm run dev` (in another terminal)
4. **Or both**: `npm run dev:all`

## Production Deployment

### Backend
- Deploy Express server to hosting (Heroku, Railway, Render, etc.)
- Set `MONGODB_URI` to production MongoDB
- Set `FRONTEND_URL` to production frontend URL

### Frontend
- Build: `npm run build`
- Deploy to hosting
- Set `BACKEND_API_URL` environment variable
- Or configure proxy in hosting platform

### Database
- Use MongoDB Atlas (recommended) or self-hosted MongoDB
- Ensure connection string is secure
- Set up indexes for performance

## Security Considerations

1. **Authentication**: Currently uses shop domain header. For production, implement JWT verification.
2. **CORS**: Configured for public API. Restrict in production.
3. **Rate Limiting**: Add express-rate-limit middleware for production.
4. **Input Validation**: All inputs are validated in routes.
5. **MongoDB**: Use connection string with authentication, enable SSL.

## Performance Optimizations

1. **Database Indexes**: 
   - `shop` + `isActive` (compound index)
   - `shop` + `createdAt` (for sorting)

2. **Caching**:
   - Public API: 5-minute HTTP cache
   - Client-side: 5-minute in-memory cache

3. **Connection Pooling**: Mongoose handles connection pooling automatically

