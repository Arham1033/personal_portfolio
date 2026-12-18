"use client"
import React from 'react'
import { readJson } from "@/lib/safeJson";
import Link from 'next/link'
import Image from 'next/image'
import { useState, useRef, useEffect } from 'react'
import { clearAuthUser } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { useActivity } from "@/context/ActivityContext";
import useAdmin from "@/hooks/useAdmin";

const Navbar = ({ toggleSidebar }) => {
 const [notifications, setNotifications] = useState([]);
 const [showNotifications, setShowNotifications] = useState(false);
 const dropdownRef = useRef(null);
 const router = useRouter();
 const { addActivity } = useActivity();
 const notificationRef = useRef(null);
 const [user, setUser] = useState(null);
 const [active, setactive] = useState(false);
 const { isAdmin } = useAdmin();

 useEffect(() => {
 const storedUser = localStorage.getItem("user");

 if (!storedUser || storedUser === "undefined") {
 setUser(null);
 return;
 }

 try {
 setUser(JSON.parse(storedUser));
 } catch (err) {
 localStorage.removeItem("user");
 setUser(null);
 }
}, []);

const toggleDropdown = () => {
 setactive(prev => !prev);
};

useEffect(() => {
 const handleClickOutside = (event) => {
 if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
 setactive(false);
 }
 };

 document.addEventListener("mousedown", handleClickOutside);

 return () => {
 document.removeEventListener("mousedown", handleClickOutside);
 };
}, []);

const handleLogout = async () => {
 setNotifications([]);
 setShowNotifications(false);
 setUser(null);
 await clearAuthUser();
 router.push("/");
 addActivity("User logged out");
};

useEffect(() => {
 const syncUser = () => {
 const stored = localStorage.getItem("user");

 if (!stored || stored === "undefined") {
 setUser(null);
 return;
 }

 try {
 setUser(JSON.parse(stored));
 } catch {
 setUser(null);
 }
 };

 syncUser(); // initial load

 window.addEventListener("authChange", syncUser);

 return () => {
 window.removeEventListener("authChange", syncUser);
 };
}, []);



const fetchNotifications = async () => {
 // Only for the logged-in owner; a 401 here just means logged out,
 // which is normal — never throw or log it as an error.
 if (!localStorage.getItem("user")) {
 setNotifications([]);
 return;
 }
 try {
 const res = await fetch("/api/notifications");
 if (!res.ok) {
 setNotifications([]);
 return;
 }
 const data = await readJson(res);
 setNotifications(Array.isArray(data) ? data : []);
 } catch {
 setNotifications([]);
 }
};

useEffect(() => {
 if (isAdmin) fetchNotifications();
 else setNotifications([]);
}, [isAdmin]);


const markAllAsRead = async () => {
 try {
 await fetch("/api/notifications/read-all", {
 method: "PATCH",
 });

 setNotifications((prev) =>
 prev.map((notification) => ({
 ...notification,
 read: true,
 }))
 );
 } catch {}
};

useEffect(() => {
 const handleClickOutside = (event) => {
 if (
 notificationRef.current &&
 !notificationRef.current.contains(event.target)
 ) {
 setShowNotifications(false);
 }
 };

 document.addEventListener("mousedown", handleClickOutside);

 return () => {
 document.removeEventListener("mousedown", handleClickOutside);
 };
}, []);

const deleteNotification = async (id) => {
 try {
 await fetch(`/api/notifications/${id}`, {
 method: "DELETE",
 });

 setNotifications((prev) =>
 prev.filter((notification) => notification._id !== id)
 );
 } catch {}
};



const unreadCount = Array.isArray(notifications)
 ? notifications.filter((notification) => !notification.read).length
 : 0;

 return (
 <div className="sticky top-0 z-50">
 <nav className="bg-ivory border-b-2 border-ink text-ink md:px-8 px-3 md:py-4 py-3">
 <div className="max-w-7xl mx-auto flex items-center justify-between">

 <Link
 
 href="/"
 className="flex items-baseline gap-2"
 >
 
 <span className="font-display text-2xl md:text-4xl font-black leading-none">My <span className="italic font-light text-oxblood-500">Portfolio</span></span>
 </Link>
 

 <div className="Links flex flex-row items-center md:gap-3 gap-2">
 <div className='hidden md:flex md:gap-2 gap-1'>

 <Link href="/about" className="index-label px-3 py-2 border-2 border-transparent hover:border-ink transition">About</Link>
 <Link href="/contact" className="index-label px-4 py-2 border-2 border-ink bg-ink text-ivory hover:bg-oxblood-500 hover:border-oxblood-500 transition">Contact</Link>
 </div>

{user && isAdmin ? (
 <>
 <div className='flex md:gap-2 gap-2 relative items-center'>

 <div ref={notificationRef}
 className="relative inline-block md:mr-2 mr-2"
onClick={async () => {
 const opening = !showNotifications;

 if (opening) {
 await fetchNotifications();
 await markAllAsRead();
 await fetchNotifications();
 }

 setShowNotifications(opening);
}}
>
 <img className="w-6 md:w-7 h-6 md:h-7 opacity-80 hover:opacity-100 transition cursor-pointer" src="/bell.svg" alt="Notifications" />

 {unreadCount > 0 && (
 <span className="absolute -top-2 -right-2 bg-oxblood-500 ring-1 ring-rosewood-500 text-ivory rounded-full text-xs w-5 h-5 flex items-center justify-center">
 {unreadCount}
 </span>
 )}

 {showNotifications && (
<div
 className="fixed left-3 sm:left-65 right-3 top-20 md:absolute md:left-auto md:right-0 md:top-auto mt-3 md:w-96 md:max-h-125 max-h-[60vh] overflow-y-auto sm:w-[60vw] overscroll-contain custom-scrollbar rounded-none border-2 border-ink hard-shadow bg-paper text-ink p-4 scroll-smooth"
 onClick={(e) => e.stopPropagation()}
 onWheel={(e) => e.stopPropagation()}
>
 <h3 className="md:text-lg font-semibold border-b border-ink md:pb-3 pb-2 md:mb-3">Notifications</h3>

 {notifications.length === 0 ? (
 <p>No notifications</p>
 ) : (
 notifications.map((notification) => (
 <div
 key={notification._id}
 className="flex justify-between items-start md:py-3 py-2 border-b border-ink hover:bg-ink/5 rounded-none md:px-2 transition"
>
 <div>
 <p>{notification.message}</p>

 <small className="text-stone">
 {new Date(notification.createdAt).toLocaleString()}
 </small>
 </div>

 <img
 src="/delete.svg"
 alt="Delete notification"
 onClick={(e) => {
 e.stopPropagation();
 deleteNotification(notification._id);
 }}
 className="md:w-6 md:h-6 w-5 h-5 opacity-90 hover:opacity-100 cursor-pointer transition bg-oxblood-500/10 rounded-full p-1"
/>
 
 
</div>
 ))
 )}
 </div>
)}
</div>

 <Link className='hidden md:flex items-center border-2 border-ink bg-paper hover:bg-sand transition px-2 py-1' href="/profile">
 <img
 width={40}
 height={30}
 src={user.profileImage || "/default-avatar.png"}
 alt="profile pic"
 className="md:h-9 h-8 w-9 object-cover border-2 border-ink"
/>
 <span className="hidden lg:block ml-2 font-medium text-stone hover:text-ink">
 {user.name}
</span>
 </Link>

 <button
 onClick={handleLogout}
 className="hidden md:block index-label px-4 py-2 cursor-pointer border-2 border-oxblood-500 bg-oxblood-500 text-ivory hover:bg-oxblood-600 transition"
 >
 Logout
 </button>
 </div>
 </>
) : null}


 <button
 type="button"
 onClick={toggleSidebar}
 aria-label="Open menu"
 className="md:hidden flex flex-col justify-center gap-1.5 h-11 w-11 items-center border-2 border-ink bg-oxblood-500 active:scale-95 transition"
 >
 <span className="block h-0.5 w-5 bg-ivory"></span>
 <span className="block h-0.5 w-5 bg-ivory"></span>
 <span className="block h-0.5 w-3 bg-ivory self-start ml-3"></span>
 </button>
 </div>
 </div>
 </nav>
 </div>
 )
}

export default Navbar
