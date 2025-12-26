import { authenticate } from "../shopify.server";
import Session from "../../backend/models/Session.js";
import mongoose from "mongoose";

// Ensure MongoDB connection
const ensureConnection = async () => {
  if (mongoose.connection.readyState === 0) {
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/countdown-timer-app';
    await mongoose.connect(MONGODB_URI);
  }
};

export const action = async ({ request }) => {
  await ensureConnection();
  const { shop, session, topic } = await authenticate.webhook(request);

  console.log(`Received ${topic} webhook for ${shop}`);

  // Webhook requests can trigger multiple times and after an app has already been uninstalled.
  // If this webhook already ran, the session may have been deleted previously.
  if (session) {
    await Session.deleteMany({ shop });
  }

  return new Response();
};
