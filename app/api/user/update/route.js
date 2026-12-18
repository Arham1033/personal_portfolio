import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Notification from "@/models/Notification";
import { requireAdmin } from "@/lib/session";


export async function PUT(req) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    await connectDB();

    const body = await req.json();

    const {
      _id,
      name,
      profileImage,
    } = body;

    if (!_id) {
      return Response.json(
        { message: "Missing user id" },
        { status: 400 }
      );
    }

    if (String(_id) !== auth.session.uid) {
      return Response.json(
        { message: "Not authorized" },
        { status: 403 }
      );
    }

    const user = await User.findById(_id);

    if (!user) {
      return Response.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    user.name = name;
    if (profileImage) user.profileImage = profileImage;


    await user.save();

    await Notification.create({
  message: "Profile updated successfully",
  type: "info",
});

    return Response.json({
      message: "Profile updated",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        profileImage: user.profileImage,
  createdAt: user.createdAt,
      },
    });

  } catch (err) {
    console.error(err);

    return Response.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
