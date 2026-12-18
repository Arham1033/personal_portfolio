import { requireAdmin } from "@/lib/session";
import { connectDB } from "@/lib/mongodb";
import Contact from "@/models/Contact";

// Fallback shown until the owner saves contact info from the admin
// edit form on the Contact page (logged in -> "Edit contact info").
const DEFAULT_CONTACT = {
  email: "muhammadwhitearham@gmail.com",
  phone: "+92 306 3787014",
  location: "Chowk Azam, Punjab, Pakistan",
  youtube: "https://youtube.com/@rexi_craft",
  instagram: "https://instagram.com/rexi_xj",
  tiktok: "https://tiktok.com/@rexi_xj",
  github: "https://github.com/Arham1033",
  linkedin: "https://www.linkedin.com/in/muhammad-arham-ch/",
  note: "",
};

const FIELDS = Object.keys(DEFAULT_CONTACT);

export async function GET() {
  try {
    await connectDB();
    const contact = await Contact.findOne();
    return Response.json(contact || DEFAULT_CONTACT);
  } catch (err) {
    console.error(err);
    // Still JSON (never an HTML error page) so the page can render.
    return Response.json(DEFAULT_CONTACT);
  }
}

export async function POST(req) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    await connectDB();
    const body = await req.json();

    // Only known contact fields, always strings.
    const data = {};
    for (const field of FIELDS) {
      if (body[field] !== undefined) data[field] = String(body[field]).trim();
    }

    const exist = await Contact.findOne();
    if (exist) {
      const updated = await Contact.findByIdAndUpdate(exist._id, data, {
        returnDocument: "after"
      });
      return Response.json(updated);
    }

    const created = await Contact.create({ ...DEFAULT_CONTACT, ...data });
    return Response.json(created);
  } catch (err) {
    console.error(err);
    return Response.json({ message: "Server error" }, { status: 500 });
  }
}
