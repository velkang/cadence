import mongoose from "mongoose";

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

export async function connectDB(): Promise<mongoose.Connection> {
  const s = state();
  if (s.conn) return s.conn;
  if (!s.promise) {
    const uri = requireUri();
    const dbName = process.env.MONGODB_DB_NAME || "cadence";
    s.promise = mongoose
      .connect(uri, {
        dbName,
        serverSelectionTimeoutMS: 8000,
        connectTimeoutMS: 8000,
      })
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
