import { requireAdmin } from "@/lib/session";
import { connectDB } from "@/lib/mongodb";
import About from "@/models/About";

export async function PUT(req, context) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;
  try {
    await connectDB();
    const { id } = await context.params;
    const body = await req.json();
    const updated = await About.findByIdAndUpdate(id, body, { returnDocument: "after" });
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
    const deleted = await About.findByIdAndDelete(id);
    if (!deleted) return Response.json({ message: "Not found" }, { status: 404 });
    return Response.json({ message: "Deleted" });
  } catch (err) {
    console.error(err);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}
