import { requireAdmin } from "@/lib/session";
import { connectDB } from "@/lib/mongodb";
import Skill from "@/models/Skill";

import { escapeRegExp } from "@/lib/escapeRegExp";

export async function GET() {
  try {
    await connectDB();
    const items = await Skill.find().sort({ order: 1, createdAt: -1 });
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
    const name = String(body.name || "").trim();
    if (!name) {
      return Response.json({ message: "Skill name is required" }, { status: 400 });
    }
    const duplicate = await Skill.findOne({
      name: { $regex: `^${escapeRegExp(name)}$`, $options: "i" },
    });
    if (duplicate) {
      return Response.json({ message: "Skill already added" }, { status: 409 });
    }
    const order = Number(body.order);
    const created = await Skill.create({
      name,
      category: String(body.category || "Frontend"),
      order: Number.isFinite(order) && order > 0 ? order : 999,
    });
    return Response.json(created);
  } catch (err) {
    console.error(err);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}
