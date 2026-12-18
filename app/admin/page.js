"use client";

import { useEffect, useState } from "react";
import { readJson } from "@/lib/safeJson";
import { useRouter } from "next/navigation";
import { setAuthUser } from "@/lib/auth";
import toast from "react-hot-toast";
import Image from "next/image";
import { useActivity } from "@/context/ActivityContext";
import useAdmin from "@/hooks/useAdmin";

export default function Admin() {
 const router = useRouter();
 const [email, setEmail] = useState("");
 const [password, setPassword] = useState("");
 const [showPassword, setShowPassword] = useState(false);
const { addActivity } = useActivity();
 const { isAdmin, checked } = useAdmin();
const [loggingIn, setLoggingIn] = useState(false);
 // Already logged in as the owner: nothing to do here.
 useEffect(() => {
 if (checked && isAdmin) {
 router.replace("/");
 }
 }, [checked, isAdmin, router]);

 const handleLogin = async () => {
  if (!email || !password) {
    toast.error("Fill form first");
    return;
  }
  if (loggingIn) return;
  setLoggingIn(true);
  toast.loading("Please wait, logging in...", { id: "login" });
  try {
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim(), password }),
    });
    const data = await readJson(res);
    if (res.ok) {
      setAuthUser(data.user);
      router.push("/");
      toast.success("Login successfully", { id: "login" });
      addActivity("User logged in");
    } else {
      toast.error("Invalid credentials", { id: "login" });
    }
  } catch (err) {
    toast.error("Something went wrong", { id: "login" });
  } finally {
    setLoggingIn(false);
  }
};

 const togglePassword = () => {
 setShowPassword(prev => !prev);
};

 return (
 <div className="relative flex flex-col gap-4 min-h-screen bg-ivory px-4">



 <div className="border-2 border-ink bg-paper hard-shadow-oxblood md:p-10 p-5 max-w-md mx-auto w-full md:mt-20 mt-8">

<p className="index-label text-oxblood-500">Admin — Restricted</p><h1 className="font-display font-black uppercase md:text-5xl text-3xl text-ink mb-2 mt-2">Welcome<br /><span className="italic font-light text-oxblood-500">Back</span></h1>

<p className="text-stone md:mb-8 mb-4 border-b-4 border-ink pb-4">
 Sign in to manage your portfolio.
</p>


<div className="flex flex-col md:gap-4 gap-2">
 <input className="w-full border border-ink rounded-none px-3 py-2 md:py-3 transition duration-300 focus:ring-2 outline-none text-ink placeholder:text-stone focus:border-rosewood-500 focus:ring-oxblood-500/30" type="email" autoComplete="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
<div className="flex gap-2">
 <input className="w-full border border-ink rounded-none px-3 py-2 md:py-3 transition duration-300 focus:ring-2 outline-none text-ink placeholder:text-stone focus:border-rosewood-500 focus:ring-oxblood-500/30" autoComplete="current-password" placeholder="Password" value={password}
type={showPassword ? "text" : "password"} onChange={(e) => setPassword(e.target.value)} />
 <button className="cursor-pointer bg-paper border border-ink rounded-full md:px-3.5 px-2.5" type="button" onClick={togglePassword}>
 {showPassword ? (
 <Image width={28} height={28} src="/eye-show.svg" alt="Hide password" />
 ) : (
 <Image width={28} height={28} src="/eye-off.svg" alt="Show password" />
 )}
 </button>
</div>

 <button
 className="
 rounded-none
 mx-auto
 px-6
 mt-3
 py-3
 font-semibold
 text-ivory
 transition-all
 duration-300
 hover:text-oxblood-500
 bg-oxblood-500
 hover:bg-paper
 hover:border-black
 border
 active:scale-95
 cursor-pointer  disabled:opacity-60 disabled:cursor-not-allowed"
 onClick={handleLogin} disabled={loggingIn}
>
{loggingIn ? "Logging in..." : "Login"}
</button>
 </div>
 
 </div>
 </div>
 );
}
