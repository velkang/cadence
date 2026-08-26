import { connectDB } from "@/lib/db";
import mongoose from "mongoose";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();
    return Response.json({ ok: mongoose.connection.readyState === 1 });
  } catch {
    return Response.json({ ok: false }, { status: 503 });
  }
}
