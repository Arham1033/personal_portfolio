// One-time helper to create the owner account (public Register was removed).
//
//   node --env-file=.env scripts/create-owner.mjs "Your Name" you@email.com "your-password"
//
// The email must match OWNER_EMAIL in your .env.

import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const [name, email, password] = process.argv.slice(2);

if (!name || !email || !password) {
  console.error('Usage: node --env-file=.env scripts/create-owner.mjs "Name" email password');
  process.exit(1);
}

if ((process.env.OWNER_EMAIL || "").trim().toLowerCase() !== email.trim().toLowerCase()) {
  console.error("That email does not match OWNER_EMAIL in .env. Fix one of them first.");
  process.exit(1);
}

if (!process.env.MONGODB_URI) {
  console.error("Missing MONGODB_URI in .env");
  process.exit(1);
}

await mongoose.connect(process.env.MONGODB_URI);

const User =
  mongoose.models.User ||
  mongoose.model(
    "User",
    new mongoose.Schema(
      {
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true },
        password: { type: String, required: true },
        profileImage: { type: String, default: "/default-avatar.jpg" },
        loginCount: { type: Number, default: 0 },
        lastLogin: { type: Date },
        profileViews: { type: Number, default: 0 },
      },
      { timestamps: true }
    )
  );

const existing = await User.findOne({ email });

if (existing) {
  existing.password = await bcrypt.hash(password, 10);
  existing.name = name;
  await existing.save();
  console.log("Owner already existed. Name and password updated.");
} else {
  await User.create({
    name,
    email,
    password: await bcrypt.hash(password, 10),
  });
  console.log("Owner account created.");
}

await mongoose.disconnect();
