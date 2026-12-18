import { clearSessionCookie } from "@/lib/session";

export async function POST() {
  try {
    await clearSessionCookie();
  } catch {}
  return Response.json({ message: "Logged out" });
}
