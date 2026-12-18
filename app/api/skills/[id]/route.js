import { requireAdmin } from "@/lib/session";
import { connectDB } from "@/lib/mongodb";
import Skill from "@/models/Skill";
import { escapeRegExp } from "@/lib/escapeRegExp";

export async function PUT(req, context) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;
  try {
    await connectDB();
    const { id } = await context.params;
    const body = await req.json();
    const name = String(body.name || "").trim();
    if (!name) {
      return Response.json({ message: "Skill name is required" }, { status: 400 });
    }
    const duplicate = await Skill.findOne({
      _id: { $ne: id },
      name: { $regex: `^${escapeRegExp(name)}$`, $options: "i" },
    });
    if (duplicate) {
      return Response.json({ message: "Skill already added" }, { status: 409 });
    }
    const order = Number(body.order);
    const updated = await Skill.findByIdAndUpdate(
      id,
      {
        name,
        category: String(body.category || "Frontend"),
        order: Number.isFinite(order) && order > 0 ? order : 999,
      },
       { returnDocument: "after" }
    );
    if (!updated) return Response.json({ message: "Not found" }, { status: 404 });
    return Response.json(updated);
  } catch (err) {
    console.error(err);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}

export async function DELETE(req, context) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;
  try {
    await connectDB();
    const { id } = await context.params;
    const deleted = await Skill.findByIdAndDelete(id);
    if (!deleted) return Response.json({ message: "Not found" }, { status: 404 });
    return Response.json({ message: "Deleted" });
  } catch (err) {
    console.error(err);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}
