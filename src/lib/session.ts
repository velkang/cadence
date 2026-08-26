import { getAuth } from "./auth";

export function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

export async function apiUserId(request: Request): Promise<string | null> {
  const auth = await getAuth();
  const session = await auth.api.getSession({ headers: request.headers });
  return session?.user.id ?? null;
}
