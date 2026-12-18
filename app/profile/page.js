"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import ProtectedRoute from "@/components/ProtectedRoute";

export default function Profile() {
 const [user, setUser] = useState(null);
 const [editMode, setEditMode] = useState(false);
 const [file, setFile] = useState(null);
 const [preview, setPreview] = useState("");
const [saving, setSaving] = useState(false);
 const [loadingProfile, setLoadingProfile] = useState(true);

 const [form, setForm] = useState({
 name: "",
 email: "",
 profileImage: "",
 });

 const handleFile = (e) => {
 const selected = e.target.files[0];
 if (!selected) return;

 setFile(selected); // ✅ THIS WAS MISSING

 if (!selected.type.startsWith("image/")) {
 toast.error("Only image files allowed");
 return;
 }

 const reader = new FileReader();

 reader.onloadend = () => {
 setPreview(reader.result);

 setForm((prev) => ({
 ...prev,
 profileImage: reader.result,
 }));
 };

 reader.readAsDataURL(selected);
 };

useEffect(() => {
 const stored = localStorage.getItem("user");

 if (!stored) { setLoadingProfile(false); return; }

 let parsed; try { parsed = JSON.parse(stored); } catch { localStorage.removeItem("user"); setLoadingProfile(false); return; }

 setUser(parsed);
 setForm(parsed);
 setLoadingProfile(false);
}, []);

 async function handleUpdate() {
 const noChanges =
 form.name === user.name &&
 form.email === user.email &&
 form.profileImage === user.profileImage

 if (noChanges) {
 toast("No changes made");
 setEditMode(false);
 return;
 }


if (saving) return;
setSaving(true);
if (file) {
  toast("Saving your profile — you can go back, it will update in a few moments.", { duration: 4000 });
}
 try {
 const res = await fetch("/api/user/update", {
 method: "PUT",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify({
 _id: user._id,
 name: form.name,
 email: form.email,
profileImage: file ? form.profileImage : undefined,
 }),
 });

 const text = await res.text(); // safer than res.json()
 const data = text ? JSON.parse(text) : {};

 if (!res.ok) {
 toast.error(data.message || "Update failed");
 return;
 }

 setUser(data.user);
 localStorage.setItem("user", JSON.stringify(data.user));
 setEditMode(false);

 toast.success("Profile updated");
 } catch (err) {
 console.error(err);
 toast.error("Something went wrong");
 } finally{
    setSaving(false);
 }
 }

 if (loadingProfile) return <div className="min-h-screen text-center flex items-center justify-center font-bold text-2xl bg-ivory text-ink">Loading profile...</div>;
 
 if (!user) return <div className="min-h-screen text-center flex items-center justify-center font-bold text-2xl bg-ivory text-ink">Not logged in</div>;

 return (
 <ProtectedRoute>

 <div className="relative overflow-hidden bg-ivory text-ink flex justify-center md:px-4 px-4 py-4 md:py-10 min-h-screen">
 {/* Background glow */}

<div className="relative z-10 w-full max-w-md border-2 border-ink bg-paper p-5 md:p-8 hard-shadow-oxblood h-fit">

<div className="relative mx-auto h-32 w-32 md:h-40 md:w-40">
 <div className="absolute inset-0 border-2 border-ink bg-oxblood-500 p-0.75">
 <div className="h-full w-full overflow-hidden bg-paper">
 <img
 src={preview || form.profileImage || "/default-avatar.jpg"}
 alt="Profile picture"
 className="h-full w-full object-cover"
 />
 </div>
 </div>
</div>

 {!editMode ? (
 <>
 
 <div className="text-left mt-4 md:mt-6 border-t-4 border-ink pt-4"><p className="index-label text-oxblood-500">Profile — Owner</p>
 <h2 className="font-display font-black uppercase md:text-4xl text-2xl mt-1">{user.name}</h2>
 <p className="md:text-[16px] text-sm text-stone mt-1 wrap-break-word">{user.email}</p>
</div>

 <button
 onClick={() => setEditMode(true)}
 className="md:mt-6 mt-3 w-full rounded-none bg-oxblood-500 hover:bg-oxblood-600 py-3 font-semibold text-ivory transition duration-300 hover:scale-[1.02] active:scale-95 cursor-pointer"
>
 Edit Profile
</button>
 </>
 ) : (
 <div className="mt-3 flex flex-col gap-2 w-full">
<div className="flex items-center mb-1 gap-2 md:mb-4">
 <button
 onClick={() => {
 setEditMode(false);
 setPreview("");
 setFile(null);

 // Restore original values
 setForm({
 name: user.name,
 email: user.email,
 profileImage: user.profileImage,
 });
 }}
 className="cursor-pointer transition duration-300 "
 >
 <Image
 src="/back.svg"
 alt="Back"
 width={24}
 height={24}
 />
 </button>

 <h2 className="font-bold text-xl text-center">Edit Profile</h2>
</div>
 <input
 value={form.name}
 onChange={(e) =>
 setForm({ ...form, name: e.target.value })
 }
 className="w-full rounded-none border border-ink bg-ink/5 py-2 px-4 md:py-3 text-ink placeholder:text-stone outline-none transition duration-300 focus:border-rosewood-400 focus:ring-2 focus:ring-rosewood-400/30"
 placeholder="Name"
 />
 <input
 value={form.email}
 onChange={(e) =>
 setForm({ ...form, email: e.target.value })
 }
 className="w-full rounded-none border border-ink bg-ink/5 px-4 py-2 md:py-3 text-ink placeholder:text-stone outline-none transition duration-300 focus:border-rosewood-400 focus:ring-2 focus:ring-rosewood-400/30"
 placeholder="Email"
 />
<div>
 <p className="index-label2 text-oxblood-500 mb-1">Choose profile picture </p>
 <div className="flex items-center gap-3">
 <label className="cursor-pointer text-ivory md:px-4 md:py-2 py-1 px-2 rounded-none bg-oxblood-500 hover:bg-oxblood-600 transition-all duration-300">
 Choose file (optional)
 <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
 </label>
 <span className="text-sm text-stone">
 {file ? file.name : "No file selected"}
 </span>
 </div>
</div>
 <button
  onClick={handleUpdate}
  disabled={saving}
  className="w-full rounded-none bg-oxblood-500 py-3 font-semibold transition duration-300 hover:bg-oxblood-600 text-ivory mt-2 md:mt-6 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100 cursor-pointer"
>
  {saving ? "Saving..." : "Save"}
</button>
 </div>
 )}
 </div>
 </div>
 </ProtectedRoute>
 );
}
