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
  const { payload, session, topic, shop } = await authenticate.webhook(request);

  console.log(`Received ${topic} webhook for ${shop}`);
  const current = payload.current;

  if (session) {
    await Session.findOneAndUpdate(
      { id: session.id },
      { scope: current.toString() },
      { new: true }
    );
  }

  return new Response();
};
