import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { connectDB } from "./db";

const globalRef = globalThis as unknown as { __cadenceAuth?: ReturnType<typeof buildAuth> };

function requireSecret(): string {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "BETTER_AUTH_SECRET is not set (or shorter than 32 chars). Generate one with `openssl rand -base64 32` and add it to .env.local.",
    );
  }
  return secret;
}

async function buildAuth() {
  const conn = await connectDB();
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

export function getAuth() {
  if (!globalRef.__cadenceAuth) {
    globalRef.__cadenceAuth = buildAuth();
  }
  return globalRef.__cadenceAuth;
}
