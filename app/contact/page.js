"use client"
import { useEffect, useState } from "react";
import CharacterSpin from "@/components/CharacterSpin";
import LiveStatusCard from "@/components/LiveStatusCard";
import React from 'react'
import toast from "react-hot-toast";
import useAdmin from "@/hooks/useAdmin";
import { readJson } from "@/lib/safeJson";
const Page = () => {

const [contact, setContact] = useState(null);
const [loading, setLoading] = useState(true);
const [openFaq, setOpenFaq] = useState(null);
const { isAdmin } = useAdmin();
const [editingContact, setEditingContact] = useState(false);
const [contactForm, setContactForm] = useState(null);

useEffect(() => {
 fetchContact();
}, []);

async function fetchContact() {
 try {
 const res = await fetch("/api/contact");
 const data = await readJson(res);


 setContact(data);
 
 } catch (error) {
 console.error(error);
 } finally {
 setLoading(false);
 }
}

// Prefilled contact links: Email me opens the visitor's mail app ready to
// send; Call me opens WhatsApp with a ready message.
const emailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${contact?.email || "muhammadwhitearham@gmail.com"}&su=${encodeURIComponent("Project inquiry — from your portfolio")}&body=${encodeURIComponent("Assalam-o-Alaikum Muhammad,\n\nName: \nProject: \nBudget: \nTimeline: \n\nDetails:\n")}`;
const whatsappNumber = (contact?.phone || "923063787014").replace(/\D/g, "").replace(/^0/, "92");
const whatsappHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent("Assalam-o-Alaikum Muhammad, I saw your portfolio and want to discuss a project.")}`;

const CONTACT_FIELDS = [
 ["email", "Email"], ["phone", "Phone / WhatsApp"], ["location", "Location"],
 ["youtube", "YouTube link"], ["instagram", "Instagram link"], ["tiktok", "TikTok link"],
 ["github", "GitHub link"], ["linkedin", "LinkedIn link"], ["note", "Important note"],
];

async function saveContact() {
 try {
 const res = await fetch("/api/contact", {
 method: "POST",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify(contactForm),
 });
 const data = await readJson(res);
 if (!res.ok) throw new Error(data.message || "Could not save contact info");
 setContact(data);
 setEditingContact(false);
 setContactForm(null);
 toast.success("Contact information updated");
 } catch (err) {
 toast.error(err.message || "Could not save contact info");
 }
}

if (loading) {

 return (
 
 <div className="flex min-h-screen items-center justify-center bg-ivory text-ink z-10 relative overflow-hidden px-2 py-10">

 <div className="animate-pulse border-2 border-ink bg-paper md:px-8 md:py-6 px-4 py-3 index-label">
 Loading contact information...
 </div>
</div>
 
 );
}

if (!contact) {
 return (
 
 <div>No contact information available.</div>
 
 );
}

 return (
 
 <div
 className="relative min-h-screen overflow-hidden bg-ivory text-ink px-4 md:py-8 py-4 md:px-10"
>


 <div className="relative z-10 mx-auto max-w-5xl w-full">


<div className="border-2 border-ink bg-ink text-ivory md:p-10 p-5 hard-shadow-oxblood">
  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-5">
    <div className="min-w-0">
      <p className="index-label text-rosewood-300">Contact — Get in touch</p>
      <h1 className="font-display font-black uppercase leading-[0.9] text-3xl sm:text-5xl lg:text-6xl mt-4">Contact<br /><span className="italic font-light text-rosewood-300">Me</span></h1>
      <p className="mt-5 text-sand max-w-xl border-l-4 border-oxblood-500 pl-4">Feel free to reach out through any of the platforms below.</p>
    </div>
    <LiveStatusCard />
  </div>
</div>


{isAdmin && (
<div className="mt-6 border-2 border-ink bg-paper p-4 md:p-6 hard-shadow">
 <p className="index-label text-oxblood-500">Admin — Contact information</p>
 {!editingContact ? (
 <button type="button" onClick={() => { setContactForm({ ...contact }); setEditingContact(true); }} className="mt-3 bg-oxblood-500 hover:bg-oxblood-600 text-ivory border-2 border-oxblood-500 px-5 py-2 font-semibold cursor-pointer transition">Edit contact info</button>
 ) : (
 <div className="mt-4 grid sm:grid-cols-2 gap-3">
 {CONTACT_FIELDS.map(([field, label]) => (
 <label key={field} className={field === "note" ? "sm:col-span-2" : ""}>
 <span className="index-label text-oxblood-500">{label}</span>
 {field === "note" ? (
 <textarea value={contactForm?.[field] || ""} onChange={(e) => setContactForm({ ...contactForm, [field]: e.target.value })} className="mt-1 w-full border-2 border-ink bg-ivory px-3 py-2 text-ink outline-none focus:border-oxblood-400" rows={3} />
 ) : (
 <input value={contactForm?.[field] || ""} onChange={(e) => setContactForm({ ...contactForm, [field]: e.target.value })} className="mt-1 w-full border-2 border-ink bg-ivory px-3 py-2 text-ink outline-none focus:border-oxblood-400" />
 )}
 </label>
 ))}
 <div className="sm:col-span-2 flex flex-wrap gap-2">
 <button type="button" onClick={saveContact} className="bg-oxblood-500 hover:bg-oxblood-600 text-ivory border-2 border-oxblood-500 px-5 py-2 font-semibold cursor-pointer transition">Save contact info</button>
 <button type="button" onClick={() => { setEditingContact(false); setContactForm(null); }} className="bg-paper hover:bg-sand text-ink border-2 border-ink px-5 py-2 font-semibold cursor-pointer transition">Cancel</button>
 </div>
 </div>
 )}
</div>
)}

<div className="flex flex-col md:flex-row md:items-center justify-between gap-1 md:py-5 py-3 border-b-2 border-ink mt-6">
 <span className="index-label text-oxblood-500">Email</span>

<a href={emailHref} target="_blank" rel="noreferrer"  className="font-semibold text-ink break-all hover:text-oxblood-500 hover:underline transition">{contact.email}</a></div>

<div className="flex flex-col md:flex-row md:items-center justify-between md:py-4 py-2 border-b-2 border-ink"><span className="index-label text-oxblood-500">Phone</span>

<a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="font-semibold hover:text-oxblood-500 hover:underline transition">{contact.phone}</a></div>

<div className="flex flex-col md:flex-row md:items-center justify-between py-2 md:py-4 border-b-2 border-ink"><span  className="index-label text-oxblood-500">YouTube</span>

<span className="font-semibold">
 <a href={contact.youtube} target="_blank" rel="noopener noreferrer" className="
text-rosewood-500
hover:text-rosewood-500
hover:underline
transition
">Rexi Craft</a>
</span></div>

<div className="flex flex-col md:flex-row md:items-center justify-between md:py-4 py-2 border-b-2 border-ink"><span className="index-label text-oxblood-500">Instagram</span>
<span className="font-semibold">
 <a href={contact.instagram} target="_blank" rel="noopener noreferrer" className="
text-rosewood-500
hover:text-rosewood-500
hover:underline
transition
">@rexi_xj</a>
</span></div>

<div className="flex flex-col md:flex-row md:items-center justify-between md:py-4 py-2 border-b-2 border-ink"><span className="index-label text-oxblood-500">TikTok</span>
<span className="font-semibold">
 <a href={contact.tiktok} target="_blank" rel="noopener noreferrer" className="
text-rosewood-500
hover:text-rosewood-500
hover:underline
transition
">@rexi_xj</a>
</span></div>




{contact.location && (
<div className="flex flex-col md:flex-row md:items-center justify-between py-2 md:py-4 border-b-2 border-ink"><span className="index-label text-oxblood-500">Location</span>
<span className="font-semibold">{contact.location}</span></div>
)}
{contact.github && (
<div className="flex flex-col md:flex-row md:items-center justify-between py-2 md:py-4 border-b-2 border-ink"><span className="index-label text-oxblood-500">GitHub</span>
<span className="font-semibold"><a href={contact.github} target="_blank" rel="noopener noreferrer" className="text-rosewood-500 hover:underline transition">Arham1033</a></span></div>
)}
{contact.linkedin && (
<div className="flex flex-col md:flex-row md:items-center justify-between py-2 md:py-4 border-b-2 border-ink"><span className="index-label text-oxblood-500">LinkedIn</span>
<span className="font-semibold"><a href={contact.linkedin} target="_blank" rel="noopener noreferrer" className="text-rosewood-500 hover:underline transition">Muhammad Arham</a></span></div>
)}

<div className="mt-6 border-2 border-ink bg-paper md:p-6 p-4 hard-shadow flex flex-col md:flex-row md:items-center gap-4 justify-between">
  <div className="flex items-center gap-3 min-w-0">
    <span className="relative flex h-3 w-3 shrink-0"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-oxblood-400 opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-oxblood-500"></span></span>
    <p className="font-display font-black uppercase text-xl md:text-2xl">Available for freelance projects</p>
  </div>
  <div className="index-label text-stone flex flex-col sm:flex-row gap-2 sm:gap-6">
    <span>Usually replies within 24 hours</span>
    <span>Pakistan · PKT (GMT+5)</span>
  </div>
</div>

<p className="index-label text-oxblood-500 md:mt-12 mt-10">Services</p>
<h2 className="font-display font-black uppercase md:text-4xl text-2xl mt-1">What I can build for you</h2>
<div className="grid sm:grid-cols-2 gap-4 mt-5">
  {[
    ["Full-Stack Web Apps", "Complete applications with frontend, backend, database and admin panels."],
    ["E-commerce & Ordering Systems", "Online stores and food-ordering systems with payments and order management."],
    ["Portfolio & Business Websites", "Fast, premium websites that present your work and convert visitors into clients."],
    ["AI / ML Features", "Smart features powered by machine learning, added to your existing product."],
  ].map(([title, desc]) => (
    <div key={title} className="border-2 border-ink bg-paper p-5 hard-shadow min-w-0">
      <h3 className="font-display font-black uppercase text-lg md:text-xl break-words">{title}</h3>
      <p className="text-stone leading-7 mt-2">{desc}</p>
    </div>
  ))}
</div>

<p className="index-label text-oxblood-500 md:mt-12 mt-10">Questions</p>
<h2 className="font-display font-black uppercase md:text-4xl text-2xl mt-1">Frequently asked</h2>
<div className="mt-5 border-2 border-ink bg-paper hard-shadow divide-y-2 divide-ink">
  {[
    ["How do we start?", "Send me a message describing your project and what you want to achieve. We will discuss the scope, timeline and price before any work begins."],
    ["What do you need from me?", "Your content (text, images, logo if you have one), examples of websites you like, and any must-have features. I will guide you through the rest."],
    ["Do you work remotely?", "Yes — I work fully remotely with clients anywhere, and keep you updated throughout the project."],
    ["How long does a website take?", "It depends on the size: a portfolio or business website is usually much faster than a full web application. You will get a clear timeline before we start."],
  ].map(([q, a], i) => {
    const open = openFaq === i;
    return (
    <div key={q} className="p-5">
      <button type="button" onClick={() => setOpenFaq(open ? null : i)} aria-expanded={open} className="w-full text-left font-display font-black uppercase text-base md:text-lg cursor-pointer flex items-center justify-between gap-4">{q}<span className={`text-oxblood-500 text-2xl leading-none transition-transform duration-300 ${open ? "rotate-45" : ""}`}>+</span></button>
      <div className="faq-panel" data-open={open}><div className="overflow-hidden"><p className="text-stone leading-7 pt-3">{a}</p></div></div>
    </div>
    );
  })}
</div>

<p className="index-label text-oxblood-500 md:mt-12 mt-10">Please note</p><h2 className="font-display font-black uppercase md:text-4xl text-2xl">Important note:</h2>
{contact.note && <p className="md:mt-4 mt-3 border-2 border-ink bg-oxblood-500 md:p-6 p-4 text-ivory leading-8 font-medium hard-shadow">{contact.note}</p>}
<div className="relative mt-10 border-2 border-ink overflow-hidden hard-shadow-oxblood">
  <img src="/about-bg.jpg" alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />
  <div className="absolute inset-0 bg-ink/70" />
  <div className="relative md:p-12 p-6 text-center text-ivory">
    <p className="index-label text-rosewood-300">Let&apos;s work together</p>
    <h2 className="font-display font-black uppercase leading-[0.95] text-4xl sm:text-5xl lg:text-6xl mt-3">Have a project<br /><span className="italic font-light text-rosewood-300">in mind?</span></h2>
    <p className="mt-4 text-sand max-w-xl mx-auto leading-7">Tell me about it — I usually reply within 24 hours.</p>
    <div className="mt-7 flex flex-wrap justify-center gap-3">
      <a href={emailHref} target="_blank" rel="noreferrer"  className="index-label border-2 border-oxblood-500 bg-oxblood-500 px-6 py-3 hover:bg-oxblood-600 transition">Email me</a>
      <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="index-label border-2 border-ivory px-6 py-3 hover:bg-ivory hover:text-ink transition">Call me</a>
    </div>
  </div>
</div>

 </div>
 </div>
 
 )
}

export default Page
