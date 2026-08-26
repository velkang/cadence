import { programSummary } from "@/lib/programs";

export const dynamic = "force-static";

export async function GET() {
  return Response.json({ programs: programSummary() });
}
