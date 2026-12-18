import { requireAdmin } from "@/lib/session";
import { connectDB } from "@/lib/mongodb";
import project from "@/models/project";
import Notification from "@/models/Notification";

export async function GET() {
  try {
    await connectDB();
    const projects = await project.find().sort({ createdAt: -1 });
    return Response.json(projects);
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
    const newProject = await project.create(body);
    await Notification.create({
      message: `Project "${newProject.title}" created successfully`,
      type: "success",
    });
    return Response.json(newProject);
  } catch (err) {
    console.error(err);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}
