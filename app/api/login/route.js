import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { isOwnerEmail, setSessionCookie } from "@/lib/session";
import crypto from "crypto";

// Basic brute-force protection: 8 failed attempts per 15 minutes per IP.
// (In-memory, so it resets when the server restarts.)
const attempts = new Map();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS = 8;

function getIp(req) {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}

function isLocked(ip) {
  const entry = attempts.get(ip);

  if (!entry) return false;

  if (Date.now() - entry.first > WINDOW_MS) {
    attempts.delete(ip);
    return false;
  }

  return entry.count >= MAX_FAILS;
}

function recordFail(ip) {
  const entry = attempts.get(ip);

  if (!entry || Date.now() - entry.first > WINDOW_MS) {
    attempts.set(ip, { count: 1, first: Date.now() });
  } else {
    entry.count += 1;
  }
}


// Optional OWNER_PASSWORD in .env: if set, it is accepted as the owner
// login password and the database account is created/repaired to match.
// SESSION_SECRET is NOT a login password - it only signs the cookie.
function matchesOwnerPassword(password) {
  const expected = (process.env.OWNER_PASSWORD || "").trim();
  if (!expected) return false;
  const a = Buffer.from(password);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function POST(req) {
  try {
    const ip = getIp(req);

    if (isLocked(ip)) {
      return Response.json(
        { message: "Too many attempts. Try again later." },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "").trim();

    if (!email || !password) {
      return Response.json(
        { message: "Fill form first" },
        { status: 400 }
      )
    }

    // Server configuration must be complete before credentials are checked.
    const missing = [];
    if (!process.env.OWNER_EMAIL) missing.push("OWNER_EMAIL");
    if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.trim().length < 16) missing.push("SESSION_SECRET (16+ characters)");
    if (!process.env.MONGODB_URI) missing.push("MONGODB_URI");
    if (missing.length) {
      console.error("[login] Missing env:", missing.join(", "));
      return Response.json(
        { message: `Server not configured: missing ${missing.join(", ")} in .env` },
        { status: 500 }
      );
    }

    if (!isOwnerEmail(email)) {
      recordFail(ip);
      return Response.json(
        { message: "Wrong email: this is not the OWNER_EMAIL set in .env" },
        { status: 401 }
      );
    }

    await connectDB();

    // Case-insensitive lookup: the stored email may differ in capitalisation.
    let user = await User.findOne({
      email: { $regex: `^${escapeRegex(email)}$`, $options: "i" },
    });

    if (!user) {
      if (!matchesOwnerPassword(password)) {
        recordFail(ip);
        return Response.json(
          { message: "Owner account not created yet. Run scripts/create-owner.mjs, or set OWNER_PASSWORD in .env and log in with it." },
          { status: 401 }
        );
      }
      user = await User.create({
        name: "Muhammad Arham",
        email,
        password: await bcrypt.hash(password, 10),
      });
    } else {
      let isMatch = false;
      try {
        isMatch = await bcrypt.compare(password, user.password);
      } catch {
        isMatch = false;
      }
      if (!isMatch && matchesOwnerPassword(password)) {
        // OWNER_PASSWORD is the source of truth: repair the stored hash.
        user.password = await bcrypt.hash(password, 10);
        isMatch = true;
      }
      if (!isMatch) {
        recordFail(ip);
        return Response.json(
          { message: "Wrong password for the owner account (SESSION_SECRET is not the login password)" },
          { status: 401 }
        );
      }
    }

await user.save();

    await setSessionCookie(user);

    attempts.delete(ip);

    return Response.json({
      message: "Login successful",
      user: {
         _id: user._id,        // 🔥 REQUIRED
    name: user.name,
    email: user.email,
    profileImage: user.profileImage || "/default-avatar.jpg",
  createdAt: user.createdAt,
      }
    });
  } catch (error) {
    console.error("[login]", error);
    return Response.json(
      { message: "Server Error - check terminal logs (database connection?)" },
      { status: 500 }
    );
  }
}
