import { getAdminSession, clearSessionCookie } from "@/lib/session";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

// Tells the browser whether the visitor is the logged-in owner.
// Used only to show or hide the edit buttons; the real protection
// is the check inside each API route.
export async function GET() {
  const session = await getAdminSession();
  let isAdmin = Boolean(session);

  if (session) {
    try {
      await connectDB();
      const user = await User.findById(session.uid).select("_id");
      if (!user) {
        // Owner was deleted from MongoDB: end the stale session
        // gracefully instead of crashing pages that fetch stats.
        isAdmin = false;
        await clearSessionCookie();
      }
    } catch {
      isAdmin = false;
    }
  }

  return Response.json(
    { isAdmin },
    { headers: { "Cache-Control": "no-store" } }
  );
}
