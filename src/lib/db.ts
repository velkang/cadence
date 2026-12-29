import { getCloudflareContext } from "@opennextjs/cloudflare";
import mongoose from "mongoose";
import { after } from "next/server";

type MongoState = {
  conn: mongoose.Connection | null;
  promise: Promise<mongoose.Connection> | null;
};

const globalRef = globalThis as unknown as { __cadenceMongo?: MongoState };

function state(): MongoState {
  if (!globalRef.__cadenceMongo) {
    globalRef.__cadenceMongo = { conn: null, promise: null };
  }
  return globalRef.__cadenceMongo;
}

export function requireUri(): string {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "MONGODB_URI is not set. Cadence requires an external MongoDB instance — copy .env.example to .env.local and set MONGODB_URI (and optionally MONGODB_DB_NAME).",
    );
  }
  return uri;
}

function connectOptions() {
  return {
    dbName: process.env.MONGODB_DB_NAME || "cadence",
    serverSelectionTimeoutMS: 8000,
    connectTimeoutMS: 8000,
  };
}

/** The Cloudflare request being handled, or null anywhere else (dev server, tests, build). */
function cloudflareRequest(): object | null {
  try {
    return getCloudflareContext().ctx;
  } catch {
    return null;
  }
}

/** close() would keep the connection in mongoose's global list, leaking memory on every request. */
async function release(conn: mongoose.Connection): Promise<void> {
  try {
    await conn.destroy();
  } catch (error) {
    console.error("Closing the database connection failed:", error instanceof Error ? error.name : "unknown error");
  }
}

const requestConnections = new WeakMap<object, Promise<mongoose.Connection>>();

/**
 * Cloudflare cancels a request that uses a socket opened by another one, so each
 * request gets its own connection and closes it once the response is sent.
 */
function connectForRequest(request: object): Promise<mongoose.Connection> {
  const existing = requestConnections.get(request);
  if (existing) return existing;
  const conn = mongoose.createConnection(requireUri(), {
    ...connectOptions(),
    maxPoolSize: 3,
    // Checking collections and indexes on every request would slow each one down
    autoCreate: false,
    autoIndex: false,
  });
  const opening = conn.asPromise().then(
    () => conn,
    async (error) => {
      requestConnections.delete(request);
      await release(conn);
      throw error;
    },
  );
  requestConnections.set(request, opening);
  after(() => release(conn));
  return opening;
}

export async function connectDB(): Promise<mongoose.Connection> {
  const request = cloudflareRequest();
  return request ? connectForRequest(request) : connectShared();
}

async function connectShared(): Promise<mongoose.Connection> {
  const s = state();
  if (s.conn) return s.conn;
  if (!s.promise) {
    s.promise = mongoose
      .connect(requireUri(), connectOptions())
      .then(() => mongoose.connection)
      .catch((err) => {
        s.promise = null;
        throw err;
      });
  }
  s.conn = await s.promise;
  return s.conn;
}

export async function disconnectDB(): Promise<void> {
  const s = state();
  if (!s.promise) return;
  await s.promise.catch(() => {});
  await mongoose.disconnect();
  s.conn = null;
  s.promise = null;
}
