import { requireAdmin } from "@/lib/session";
import { connectDB } from "@/lib/mongodb";
import Project from "@/models/project";
import Notification from "@/models/Notification";

export const runtime = "nodejs";

export async function DELETE(req, context) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;
  try {
    const { id } = await context.params;
    await connectDB();
    const deletedProject = await Project.findByIdAndDelete(id);
    if (!deletedProject) {
      return Response.json({ message: "Project not found" }, { status: 404 });
    }
    await Notification.create({
      message: `Project "${deletedProject.title}" deleted`,
      type: "warning",
    });
    return Response.json({ message: "Project deleted" });
  } catch (err) {
    console.error(err);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}

export async function PUT(req, context) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;
  try {
    const { id } = await context.params;
    await connectDB();
    const body = await req.json();
    const updatedProject = await Project.findByIdAndUpdate(id, body, {
      returnDocument: "after"
    });
    if (!updatedProject) {
      return Response.json({ message: "Project not found" }, { status: 404 });
    }
    await Notification.create({
      message: `Project "${updatedProject.title}" updated successfully`,
      type: "info",
    });
    return Response.json(updatedProject);
  } catch (err) {
    console.error(err);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}
