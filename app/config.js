// Backend API configuration
// Server-side: uses process.env
// Client-side: uses window or import.meta.env

// In server-side code (React Router loaders/actions), process.env is available
// In client-side code, we use window or import.meta.env
let BACKEND_API_URL = 'https://477wqb22-3009.use.devtunnels.ms';

if (typeof process !== 'undefined' && process.env && process.env.BACKEND_API_URL) {
  // Server-side: use process.env
  BACKEND_API_URL = process.env.BACKEND_API_URL;
} else if (typeof window !== 'undefined' && window.BACKEND_API_URL) {
  // Client-side: use window variable
  BACKEND_API_URL = window.BACKEND_API_URL;
} else if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_BACKEND_API_URL) {
  // Client-side: use Vite env variable
  BACKEND_API_URL = import.meta.env.VITE_BACKEND_API_URL;
}

export { BACKEND_API_URL };
