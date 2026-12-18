"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import { clearAuthUser } from "@/lib/auth";
import { useRouter } from "next/navigation";
import useAdmin from "@/hooks/useAdmin";

export default function Sidebar({ isOpen, toggleSidebar }) {
 const router = useRouter();
 const [user, setUser] = useState(null);
 const { isAdmin } = useAdmin();

 useEffect(() => {
 const checkAuthUser = () => {
 const storedUser = localStorage.getItem("user");

 if (storedUser) {
 try {
 setUser(JSON.parse(storedUser));
 } catch (error) {
 console.error("Invalid user data:", error);
 setUser(null);
 }
 } else {
 setUser(null);
 }
 };

 // Check user when Sidebar loads
 checkAuthUser();

 // Check again whenever login/logout happens
 window.addEventListener("authChange", checkAuthUser);

 // Cleanup listener
 return () => {
 window.removeEventListener("authChange", checkAuthUser);
 };
}, []);

 const handleLogout = async () => {
 setUser(null);
 await clearAuthUser();
 router.push("/");
 };

 const itemCls =
 "block py-4 px-4 font-display text-2xl font-semibold uppercase text-ivory border-b border-ivory/25 hover:bg-oxblood-600 transition tracking-[0.1em]";
 return (
 <div className="md:hidden">
 <div
 onClick={toggleSidebar}
 className={`fixed inset-0 z-[60] bg-ink/40 transition-opacity duration-300 ${
 isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
 }`}
 />
 <aside
 aria-hidden={!isOpen}
 className={`fixed top-0 right-0 z-[70] h-dvh w-72 max-w-[85vw] bg-oxblood-500 border-l-4 border-ink transition-transform duration-300 ${
 isOpen ? "translate-x-0" : "translate-x-full"
 }`}
 >
 <div className="flex items-center justify-between px-5 py-4 border-b border-ivory/25">
 <span className="index-label text-rosewood-300">Menu</span>
 <button
 onClick={toggleSidebar}
 aria-label="Close menu"
 className="h-10 w-10 border-2 border-ivory text-ivory text-xl leading-none"
 >
 ×
 </button>
 </div>
 <ul className="p-3 space-y-1" onClick={toggleSidebar}>
 <li><Link className={itemCls} href="/">Home</Link></li>
 {user && isAdmin && (
 <li><Link className={itemCls} href="/profile">Profile</Link></li>
 )}
 <li><Link className={itemCls} href="/about">About</Link></li>
 <li><Link className={itemCls} href="/contact">Contact</Link></li>
 {user && isAdmin && (
 <li>
 <button
 onClick={handleLogout}
 className="w-full text-left py-4 px-4 font-display text-2xl font-semibold uppercase text-ivory"
 >
 Logout
 </button>
 </li>
 )}
 </ul>
 </aside>
 </div>
 );
}
