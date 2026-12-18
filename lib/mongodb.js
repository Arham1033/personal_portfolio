import mongoose from "mongoose";

let cached = global.mongoose;

if (!cached) cached = global.mongoose = { conn: null, promise: null };

export async function connectDB() {
  if (cached.conn) return cached.conn;

  // Read at call time (not import time) so a missing URI becomes a
  // catchable JSON 500 in the route instead of crashing the whole
  // route module with an HTML error page.
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Missing MONGODB_URI");

  if (!cached.promise) {
    cached.promise = mongoose.connect(uri).catch((err) => {
      cached.promise = null; // allow retry on next request
      throw err;
    });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
