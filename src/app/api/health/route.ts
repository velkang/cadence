import { connectDB } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { db } = await connectDB();
    if (!db) return Response.json({ ok: false }, { status: 503 });
    await db.command({ ping: 1 });
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Health check failed:", error instanceof Error ? error.name : "unknown error");
    return Response.json({ ok: false }, { status: 503 });
  }
}
