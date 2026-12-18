import { requireAdmin } from "@/lib/session";
import { connectDB } from "@/lib/mongodb";
import About from "@/models/About";

export async function GET() {
  try {
    await connectDB();
    const items = await About.find().sort({ createdAt: 1 });
    return Response.json(items);
  } catch (err) {
    console.error(err);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}

export async function POST(req) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;
  try {
    await connectDB();
    const body = await req.json();
    const created = await About.create(body);
    return Response.json(created);
  } catch (err) {
    console.error(err);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}
