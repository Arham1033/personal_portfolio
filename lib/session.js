import crypto from "crypto";
import { cookies } from "next/headers";

// Owner-only session. A signed, httpOnly cookie is issued by /api/login
// and checked by every route that creates, edits or deletes anything.
//
// Required in .env:
//   OWNER_EMAIL     the one email allowed to log in as the owner
//   SESSION_SECRET  a long random string (at least 16 characters)

export const SESSION_COOKIE = "admin_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days, in seconds

function getSecret() {
  const secret = process.env.SESSION_SECRET;

  if (!secret || secret.length < 16) {
    throw new Error("Missing SESSION_SECRET (use at least 16 characters)");
  }

  return secret;
}

function sign(payload) {
  return crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");
}

export function isOwnerEmail(email) {
  const owner = (process.env.OWNER_EMAIL || "").trim().toLowerCase();

  if (!owner || typeof email !== "string") return false;

  return email.trim().toLowerCase() === owner;
}

export function createSessionToken(user) {
  const payload = Buffer.from(
    JSON.stringify({
      uid: String(user._id),
      em: String(user.email).trim().toLowerCase(),
      exp: Date.now() + SESSION_MAX_AGE * 1000,
    })
  ).toString("base64url");

  return `${payload}.${sign(payload)}`;
}

function readSessionToken(token) {
  if (!token || typeof token !== "string") return null;

  const [payload, signature] = token.split(".");

  if (!payload || !signature) return null;

  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);

  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());

    if (!data.exp || data.exp < Date.now()) return null;
    if (!isOwnerEmail(data.em)) return null;

    return data;
  } catch {
    return null;
  }
}

export async function setSessionCookie(user) {
  const store = await cookies();

  store.set(SESSION_COOKIE, createSessionToken(user), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();

  store.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

// Returns the session data, or null when nobody (or a non-owner) is logged in.
export async function getAdminSession() {
  try {
    const store = await cookies();
    return readSessionToken(store.get(SESSION_COOKIE)?.value);
  } catch {
    return null;
  }
}

// Use at the top of any route that changes data:
//   const auth = await requireAdmin();
//   if (!auth.ok) return auth.response;
export async function requireAdmin() {
  const session = await getAdminSession();

  if (session) {
    // If the owner user was deleted from MongoDB, the cookie alone must
    // not keep working — treat it as logged out (401 JSON, no crash).
    try {
      const { connectDB } = await import("@/lib/mongodb");
      const { default: User } = await import("@/models/User");
      await connectDB();
      const user = await User.findById(session.uid).select("_id");
      if (!user) {
        return {
          ok: false,
          response: Response.json(
            { message: "Session expired. Please log in again." },
            { status: 401 }
          ),
        };
      }
    } catch {
      return {
        ok: false,
        response: Response.json(
          { message: "Server error" },
          { status: 500 }
        ),
      };
    }
  }

  if (!session) {
    return {
      ok: false,
      response: Response.json(
        { message: "Not authorized" },
        { status: 401 }
      ),
    };
  }

  return { ok: true, session };
}
