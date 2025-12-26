# Countdown Promo App - Shopify App

A Shopify app for creating and managing countdown timers with support for fixed and evergreen timers, product/collection targeting, and basic analytics.

## Features

- **Fixed Timers**: Create countdown timers with specific start and end dates
- **Evergreen Timers**: Session-based timers that reset per visitor (stored in localStorage)
- **Targeting**: Apply timers to all products, specific products, or specific collections
- **Customization**: Customize timer appearance (colors, position, text) to match your brand
- **Analytics**: Track impression counts for your timers
- **Visual Urgency**: Automatic visual cues when timers are close to expiring

## Architecture

### Technology Stack

- **Frontend**: React Router v7 (Shopify Admin Interface)
- **Backend**: Express.js (RESTful API)
- **Database**: MongoDB with Mongoose ODM
- **Frontend UI**: Shopify Polaris Web Components
- **Storefront Widget**: Vanilla JavaScript (lightweight, ~15KB target)
- **Extension Type**: Theme App Extension

### Architecture Overview

This app follows a **separated frontend/backend architecture**:

```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│   Frontend       │────────▶│   Backend        │────────▶│   MongoDB       │
│   (React Router) │  HTTP   │   (Express.js)  │  ODM    │   Database      │
│   Port: 3000     │         │   Port: 3001    │         │                 │
└─────────────────┘         └─────────────────┘         └─────────────────┘
```

### Data Architecture

The app uses MongoDB with Mongoose ODM with the following models:

- **Timer Model**: Stores timer configurations with multi-tenant isolation via `shop` field
- **TimerAnalytics Model**: Tracks individual timer impressions and views
- **Session Model**: Handles Shopify app authentication sessions (for MongoDB session storage)

### API Design

#### Backend API Routes (Express Server - Port 3001)

**Admin Routes (Authenticated via `X-Shopify-Shop-Domain` header):**
- `GET /api/timers` - List all timers for the authenticated shop
- `POST /api/timers` - Create a new timer
- `GET /api/timers/:id` - Get a specific timer
- `PUT /api/timers/:id` - Update a timer
- `DELETE /api/timers/:id` - Delete a timer

**Public Route (Unauthenticated):**
- `GET /api/timers/public?shop=example.myshopify.com&productId=...&collectionId=...` - Fetch active timers for storefront
  - Returns only active timers matching the product/collection context
  - Includes 5-minute cache headers for performance
  - Automatically increments impression counts
  - CORS enabled for cross-origin requests

#### Frontend Proxy Routes (React Router - Port 3000)

The frontend includes proxy routes that forward requests to the Express backend:
- `/app/api/timers` - Proxies to backend `/api/timers`
- `/app/api/timers/:id` - Proxies to backend `/api/timers/:id`

### Client-Side App (Admin)

The admin interface is built with:
- React Router for routing
- Shopify Polaris Web Components for UI
- App Bridge for Shopify integration
- Resource Picker for product/collection selection

**Routes:**
- `/app` - Dashboard showing all timers with status and analytics
- `/app/timers/new` - Create new timer form
- `/app/timers/:id/edit` - Edit existing timer

### Widget-Side App (Storefront)

The storefront widget is implemented as a Theme App Extension:

- **Location**: `extensions/countdown-timer/`
- **Technology**: Vanilla JavaScript (no framework dependencies for size optimization)
- **Size Target**: ~15KB gzipped
- **Features**:
  - Efficient caching (5-minute TTL)
  - Handles both fixed and evergreen timers
  - Evergreen timers use localStorage for session persistence
  - Automatic refresh every 5 minutes
  - Smooth countdown animation
  - Visual urgency indicators when < 1 hour remaining

**Usage**: Merchants add the "Countdown Timer" block to their theme sections via the theme editor.

### Backend Structure

```
backend/
├── server.js              # Express server entry point
├── models/                # Mongoose models
│   ├── Timer.js
│   ├── TimerAnalytics.js
│   └── Session.js
├── routes/                # Express routes
│   ├── timers.js          # Admin timer routes
│   └── publicTimers.js    # Public storefront route
└── middleware/
    └── auth.js            # Authentication middleware
```

### Frontend Structure

```
app/
├── routes/                # React Router routes
│   ├── app._index.jsx     # Dashboard
│   ├── app.timers.new.jsx # Create timer
│   ├── app.timers.$id.edit.jsx # Edit timer
│   ├── app.api.timers.jsx # Proxy to backend
│   └── app.api.timers.$id.jsx # Proxy to backend
└── config.js              # Backend API URL configuration
```

### Caching Strategy

- **Public API**: 5-minute HTTP cache headers
- **Client-side**: In-memory cache with 5-minute TTL
- **Evergreen Timers**: localStorage-based session tracking

### Rate Limiting

The public API endpoint is designed to handle storefront traffic. For production, consider:
- Implementing rate limiting middleware (e.g., express-rate-limit)
- Using a CDN for static assets
- MongoDB connection pooling for high-traffic stores

### Multi-Tenant Isolation

All database queries are scoped by the `shop` field, ensuring complete data isolation between different Shopify stores using the app.

### Environment Variables

Create a `.env` file in the root directory:

```env
# Backend Server
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/countdown-timer-app
# For MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/countdown-timer-app

# Backend API URL (used by frontend)
BACKEND_API_URL=http://localhost:3001
```

### Running the Application

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start MongoDB** (if running locally):
   ```bash
   # Using Docker
   docker run -d -p 27017:27017 --name mongodb mongo
   
   # Or use MongoDB Atlas (cloud)
   ```

3. **Start the backend server:**
   ```bash
   npm run dev:backend
   ```

4. **Start the frontend (in another terminal):**
   ```bash
   npm run dev
   ```

5. **Or run both simultaneously:**
   ```bash
   npm run dev:all
   ```

## Quick Start

This app is based on the [Shopify React Router app template](https://github.com/Shopify/shopify-app-template-react-router).

## Upgrading from Remix

If you have an existing Remix app that you want to upgrade to React Router, please follow the [upgrade guide](https://github.com/Shopify/shopify-app-template-react-router/wiki/Upgrading-from-Remix).  Otherwise, please follow the quick start guide below.

## Quick start

### Prerequisites

Before you begin, you'll need the following:

1. **Node.js**: [Download and install](https://nodejs.org/en/download/) it if you haven't already.
2. **Shopify Partner Account**: [Create an account](https://partners.shopify.com/signup) if you don't have one.
3. **Test Store**: Set up either a [development store](https://help.shopify.com/en/partners/dashboard/development-stores#create-a-development-store) or a [Shopify Plus sandbox store](https://help.shopify.com/en/partners/dashboard/managing-stores/plus-sandbox-store) for testing your app.
4. **Shopify CLI**: [Download and install](https://shopify.dev/docs/apps/tools/cli/getting-started) it if you haven't already.
```shell
npm install -g @shopify/cli@latest
```

### Setup

```shell
shopify app init --template=https://github.com/Shopify/shopify-app-template-react-router
```

### Local Development

```shell
shopify app dev
```

Press P to open the URL to your app. Once you click install, you can start development.

Local development is powered by [the Shopify CLI](https://shopify.dev/docs/apps/tools/cli). It logs into your partners account, connects to an app, provides environment variables, updates remote config, creates a tunnel and provides commands to generate extensions.

### Authenticating and querying data

To authenticate and query data you can use the `shopify` const that is exported from `/app/shopify.server.js`:

```js
export async function loader({ request }) {
  const { admin } = await shopify.authenticate.admin(request);

  const response = await admin.graphql(`
    {
      products(first: 25) {
        nodes {
          title
          description
        }
      }
    }`);

  const {
    data: {
      products: { nodes },
    },
  } = await response.json();

  return nodes;
}
```

This template comes pre-configured with examples of:

1. Setting up your Shopify app in [/app/shopify.server.ts](https://github.com/Shopify/shopify-app-template-react-router/blob/main/app/shopify.server.ts)
2. Querying data using Graphql. Please see: [/app/routes/app.\_index.tsx](https://github.com/Shopify/shopify-app-template-react-router/blob/main/app/routes/app._index.tsx).
3. Responding to webhooks. Please see [/app/routes/webhooks.tsx](https://github.com/Shopify/shopify-app-template-react-router/blob/main/app/routes/webhooks.app.uninstalled.tsx).

Please read the [documentation for @shopify/shopify-app-react-router](https://shopify.dev/docs/api/shopify-app-react-router) to see what other API's are available.

## Shopify Dev MCP

This template is configured with the Shopify Dev MCP. This instructs [Cursor](https://cursor.com/), [GitHub Copilot](https://github.com/features/copilot) and [Claude Code](https://claude.com/product/claude-code) and [Google Gemini CLI](https://github.com/google-gemini/gemini-cli) to use the Shopify Dev MCP.  

For more information on the Shopify Dev MCP please read [the  documentation](https://shopify.dev/docs/apps/build/devmcp).

## Deployment

### Application Storage

This app uses [MongoDB](https://www.mongodb.com/) with [Mongoose](https://mongoosejs.com/) ODM to store session data and timer configurations.

**Database Options:**
- **Local MongoDB**: Run MongoDB locally using Docker or a local installation
- **MongoDB Atlas** (Recommended): Free tier available at [MongoDB Atlas](https://www.mongodb.com/atlas/database)

The database connection string is configured via the `MONGODB_URI` environment variable. See `env.example` for configuration details.

### Build

Build the app by running the command below with the package manager of your choice:

Using yarn:

```shell
yarn build
```

Using npm:

```shell
npm run build
```

Using pnpm:

```shell
pnpm run build
```

## Hosting

When you're ready to set up your app in production, you can follow [our deployment documentation](https://shopify.dev/docs/apps/launch/deployment) to host it externally. From there, you have a few options:

- [Google Cloud Run](https://shopify.dev/docs/apps/launch/deployment/deploy-to-google-cloud-run): This tutorial is written specifically for this example repo, and is compatible with the extended steps included in the subsequent [**Build your app**](tutorial) in the **Getting started** docs. It is the most detailed tutorial for taking a React Router-based Shopify app and deploying it to production. It includes configuring permissions and secrets, setting up a production database, and even hosting your apps behind a load balancer across multiple regions. 
- [Fly.io](https://fly.io/docs/js/shopify/): Leverages the Fly.io CLI to quickly launch Shopify apps to a single machine. 
- [Render](https://render.com/docs/deploy-shopify-app): This tutorial guides you through using Docker to deploy and install apps on a Dev store. 
- [Manual deployment guide](https://shopify.dev/docs/apps/launch/deployment/deploy-to-hosting-service): This resource provides general guidance on the requirements of deployment including environment variables, secrets, and persistent data. 

When you reach the step for [setting up environment variables](https://shopify.dev/docs/apps/deployment/web#set-env-vars), you also need to set the variable `NODE_ENV=production`.

## Gotchas / Troubleshooting

### MongoDB Connection Issues

If you get a MongoDB connection error:

1. **Check MongoDB is running:**
   ```bash
   # Using Docker
   docker run -d -p 27017:27017 --name mongodb mongo
   ```

2. **Verify MONGODB_URI in .env file:**
   ```env
   MONGODB_URI=mongodb://localhost:27017/countdown-timer-app
   ```

3. **For MongoDB Atlas:** Ensure your connection string includes authentication credentials and network access is configured.

### Navigating/redirecting breaks an embedded app

Embedded apps must maintain the user session, which can be tricky inside an iFrame. To avoid issues:

1. Use `Link` from `react-router` or `@shopify/polaris`. Do not use `<a>`.
2. Use `redirect` returned from `authenticate.admin`. Do not use `redirect` from `react-router`
3. Use `useSubmit` from `react-router`.

This only applies if your app is embedded, which it will be by default.

### Webhooks: shop-specific webhook subscriptions aren't updated

If you are registering webhooks in the `afterAuth` hook, using `shopify.registerWebhooks`, you may find that your subscriptions aren't being updated.  

Instead of using the `afterAuth` hook declare app-specific webhooks in the `shopify.app.toml` file.  This approach is easier since Shopify will automatically sync changes every time you run `deploy` (e.g: `npm run deploy`).  Please read these guides to understand more:

1. [app-specific vs shop-specific webhooks](https://shopify.dev/docs/apps/build/webhooks/subscribe#app-specific-subscriptions)
2. [Create a subscription tutorial](https://shopify.dev/docs/apps/build/webhooks/subscribe/get-started?deliveryMethod=https)

If you do need shop-specific webhooks, keep in mind that the package calls `afterAuth` in 2 scenarios:

- After installing the app
- When an access token expires

During normal development, the app won't need to re-authenticate most of the time, so shop-specific subscriptions aren't updated. To force your app to update the subscriptions, uninstall and reinstall the app. Revisiting the app will call the `afterAuth` hook.

### Webhooks: Admin created webhook failing HMAC validation

Webhooks subscriptions created in the [Shopify admin](https://help.shopify.com/en/manual/orders/notifications/webhooks) will fail HMAC validation. This is because the webhook payload is not signed with your app's secret key.  

The recommended solution is to use [app-specific webhooks](https://shopify.dev/docs/apps/build/webhooks/subscribe#app-specific-subscriptions) defined in your toml file instead.  Test your webhooks by triggering events manually in the Shopify admin(e.g. Updating the product title to trigger a `PRODUCTS_UPDATE`).

### Webhooks: Admin object undefined on webhook events triggered by the CLI

When you trigger a webhook event using the Shopify CLI, the `admin` object will be `undefined`. This is because the CLI triggers an event with a valid, but non-existent, shop. The `admin` object is only available when the webhook is triggered by a shop that has installed the app.  This is expected.

Webhooks triggered by the CLI are intended for initial experimentation testing of your webhook configuration. For more information on how to test your webhooks, see the [Shopify CLI documentation](https://shopify.dev/docs/apps/tools/cli/commands#webhook-trigger).

### Incorrect GraphQL Hints

By default the [graphql.vscode-graphql](https://marketplace.visualstudio.com/items?itemName=GraphQL.vscode-graphql) extension for will assume that GraphQL queries or mutations are for the [Shopify Admin API](https://shopify.dev/docs/api/admin). This is a sensible default, but it may not be true if:

1. You use another Shopify API such as the storefront API.
2. You use a third party GraphQL API.

If so, please update [.graphqlrc.ts](https://github.com/Shopify/shopify-app-template-react-router/blob/main/.graphqlrc.ts).

### Using Defer & await for streaming responses

By default the CLI uses a cloudflare tunnel. Unfortunately  cloudflare tunnels wait for the Response stream to finish, then sends one chunk.  This will not affect production.

To test [streaming using await](https://reactrouter.com/api/components/Await#await) during local development we recommend [localhost based development](https://shopify.dev/docs/apps/build/cli-for-apps/networking-options#localhost-based-development).

### "nbf" claim timestamp check failed

This is because a JWT token is expired.  If you  are consistently getting this error, it could be that the clock on your machine is not in sync with the server.  To fix this ensure you have enabled "Set time and date automatically" in the "Date and Time" settings on your computer.

### MongoDB Connection Pooling

Mongoose automatically handles connection pooling. For production, ensure your MongoDB instance can handle the expected connection load. MongoDB Atlas provides connection pooling out of the box.

## Resources

React Router:

- [React Router docs](https://reactrouter.com/home)

Shopify:

- [Intro to Shopify apps](https://shopify.dev/docs/apps/getting-started)
- [Shopify App React Router docs](https://shopify.dev/docs/api/shopify-app-react-router)
- [Shopify CLI](https://shopify.dev/docs/apps/tools/cli)
- [Shopify App Bridge](https://shopify.dev/docs/api/app-bridge-library).
- [Polaris Web Components](https://shopify.dev/docs/api/app-home/polaris-web-components).
- [App extensions](https://shopify.dev/docs/apps/app-extensions/list)
- [Shopify Functions](https://shopify.dev/docs/api/functions)

Internationalization:

- [Internationalizing your app](https://shopify.dev/docs/apps/best-practices/internationalization/getting-started)
