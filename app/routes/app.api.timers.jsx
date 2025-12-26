import { authenticate } from "../shopify.server";
import { BACKEND_API_URL } from "../config.js";

// Proxy route to forward requests to Express backend
export const loader = async ({ request }) => {
  await authenticate.admin(request);
  const { session } = await authenticate.admin(request);
  
  try {
    const response = await fetch(`${BACKEND_API_URL}/api/timers`, {
      headers: {
        'X-Shopify-Shop-Domain': session.shop,
      },
    });
    
    if (response.ok) {
      const data = await response.json();
      return data;
    }
    
    return Response.json({ error: 'Failed to fetch timers' }, { status: response.status });
  } catch (error) {
    console.error('Error proxying to backend:', error);
    return Response.json({ error: 'Backend connection failed' }, { status: 500 });
  }
};

export const action = async ({ request }) => {
  await authenticate.admin(request);
  const { session } = await authenticate.admin(request);
  
  const method = request.method;
  const url = new URL(request.url);
  const timerId = url.pathname.split('/').pop();
  
  let backendUrl = `${BACKEND_API_URL}/api/timers`;
  if (timerId && timerId !== 'timers') {
    backendUrl += `/${timerId}`;
  }
  
  try {
    const body = method !== 'GET' && method !== 'DELETE' 
      ? await request.json() 
      : undefined;
    
    const response = await fetch(backendUrl, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Shop-Domain': session.shop,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    
    const data = await response.json();
    
    if (response.ok) {
      return data;
    }
    
    return Response.json(data, { status: response.status });
  } catch (error) {
    console.error('Error proxying to backend:', error);
    return Response.json({ error: 'Backend connection failed' }, { status: 500 });
  }
};

