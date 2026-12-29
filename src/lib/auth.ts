import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import type { Connection } from "mongoose";
import { connectDB } from "./db";

// One per connection, because on Cloudflare each request has its own
const authByConnection = new WeakMap<Connection, ReturnType<typeof buildAuth>>();

function requireSecret(): string {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "BETTER_AUTH_SECRET is not set (or shorter than 32 chars). Generate one with `openssl rand -base64 32` and add it to .env.local.",
    );
  }
  return secret;
}

function buildAuth(conn: Connection) {
  const db = conn.db!;
  return betterAuth({
    database: mongodbAdapter(db),
    secret: requireSecret(),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 10,
    },
    session: {
      expiresIn: 60 * 60 * 24 * 30,
      updateAge: 60 * 60 * 24,
    },
    rateLimit: {
      enabled: true,
      window: 60,
      max: 20,
    },
    advanced: {
      cookiePrefix: "cadence",
    },
  });
}

export async function getAuth() {
  const conn = await connectDB();
  const existing = authByConnection.get(conn);
  if (existing) return existing;
  const auth = buildAuth(conn);
  authByConnection.set(conn, auth);
  return auth;
}
