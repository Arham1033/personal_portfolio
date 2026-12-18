"use client"
import React from 'react'
import { useState, useEffect, useRef } from 'react';
import { useActivity } from "@/context/ActivityContext";
import toast from 'react-hot-toast';
import useAdmin from "@/hooks/useAdmin";
import { motion, AnimatePresence } from "framer-motion";
import OrbitSkills from "@/components/OrbitSkills";
import { readJson } from "@/lib/safeJson";

const page = () => {
 
 const [aboutSections, setAboutSections] =
useState([]);
const [showForm, setShowForm] = useState(false);
const [showAddForm, setShowAddForm] = useState(false);
const { addActivity } = useActivity();
const { isAdmin } = useAdmin();
const rotatingWords = ["Developer", "AI Student", "Builder", "Creator"];
const [wordIndex, setWordIndex] = useState(0);
useEffect(() => {
  const id = setInterval(() => setWordIndex((i) => (i + 1) % rotatingWords.length), 2200);
  return () => clearInterval(id);
}, []);

const [form, setForm] = useState({
 title: "",
 content: ""
});

const [editId, setEditId] = useState(null);

async function fetchAbout() {
 const res = await fetch("/api/about");
 const data = await readJson(res);
 if (!Array.isArray(data)) { setAboutSections([]); return; }

 setAboutSections(data);
}


useEffect(() => {
 fetchAbout();
}, []);


 return (
 <>
 <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none"><img src="/about-bg.jpg" alt="" className="h-full w-full object-cover" /><div className="absolute inset-0 bg-ink/55" /><div className="absolute inset-0 bg-oxblood-700/30" /></div>
 <section className="relative z-10 bg-oxblood-500 text-ivory border-b-4 border-ink overflow-hidden">
  <div className="max-w-7xl mx-auto px-4 sm:pt-10 md:px-10 pt-7 md:pt-20 md:pb-10 pb-6 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
   <div>
    <p className="index-label text-rosewood-300">About — The person behind the work</p>
    <h1 className="font-display font-black uppercase leading-[0.9] text-3xl sm:text-5xl lg:text-6xl mt-4">
      About<br /><span className="text-rosewood-300 italic font-light">Me</span>
    </h1>
    <div className="mt-6 flex flex-col items-center justify-center text-center gap-1 text-2xl md:text-4xl font-display">
      <span>I am a</span>
      <span className="relative block w-full max-w-md h-[1.3em] overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.span key={wordIndex} initial={{ y: "110%" }} animate={{ y: 0 }} exit={{ y: "-110%" }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className="absolute inset-0 flex items-center justify-center text-center italic text-sand whitespace-nowrap">
            {rotatingWords[wordIndex]}
          </motion.span>
        </AnimatePresence>
      </span>
    </div>
    <p className="mt-6 text-sand max-w-2xl md:text-lg border-l-4 border-ivory pl-4">
      Learn more about my journey, experience, skills, and the projects I've built.
    </p>
   </div>

   {/* Right column: orbiting skills around portrait + quick facts */}
   <aside className="border-2 border-ivory bg-ink/25 backdrop-blur-sm p-4 md:p-5 hard-shadow">
     <OrbitSkills />
  
   </aside>
  </div>
  <div className="overflow-hidden border-t-2 border-ivory/30 py-2" aria-hidden="true">
    <div className="marquee-track index-label text-ivory">
      {[0,1].map((n) => (<span key={n} className="whitespace-nowrap pr-2">Journey ✦ Experience ✦ Skills ✦ Projects ✦ Education ✦&nbsp;</span>))}
    </div>
  </div>
</section>

 <div className="min-h-screen md:pt-3 pt-2 items-center md:py-2 md:px-10 relative
overflow-hidden
text-ink
px-4 pb-7
">

 <div className="relative z-10 mx-auto max-w-7xl w-full px-0 md:py-8 py-4">
 <div className="border-2 border-ink bg-ivory/80 backdrop-blur-md md:p-10 p-5 hard-shadow">
   <p className="index-label text-oxblood-500">Introduction</p>
   <h2 className="font-display font-black uppercase text-3xl md:text-5xl text-ink mt-2">Building for the <span className="italic font-light text-oxblood-500">web</span>, learning AI</h2>
   <p className="mt-4 text-stone leading-8 md:text-lg max-w-3xl">I am Muhammad Arham — a full-stack web developer and AI student. I build complete websites and web applications, from the interface you see to the database and logic behind it, and I keep exploring how artificial intelligence can make those products smarter.</p>
 </div>
 
{aboutSections.length === 0 ? (
 <>
 <div className="text-ink mt-6 font-semibold text-center border-2 border-ink bg-ivory/80 backdrop-blur-md p-6 hard-shadow">
 No information added yet. Add something about yourself.
 </div>
 </>
) : (
 aboutSections.map((item, sectionIndex) => (
 <motion.div
 key={item._id}
 initial={{ opacity: 0, y: 48 }}
 whileInView={{ opacity: 1, y: 0 }}
 viewport={{ once: true, margin: "-60px" }}
 transition={{ duration: 0.55, delay: (sectionIndex % 3) * 0.12, ease: [0.22, 1, 0.36, 1] }}
 className="group mt-6 border-2 border-ink bg-ivory/80 backdrop-blur-md md:p-8 p-4 hard-shadow"
>

 <h2 className="font-display font-black uppercase text-2xl md:text-4xl text-ink mt-1 border-b-4 border-ink pb-3 mb-4">{item.title}</h2>

 <p className="text-stone leading-8 md:text-lg">
 {item.content}
 </p>
 

 {isAdmin && (
 <div className="mt-3 flex flex-wrap gap-2">

 <button
 onClick={ async () => {
 setShowAddForm(false); 
 setEditId(item._id);
 setForm({
 title: item.title,
 content: item.content,
 });

 }}
 className="rounded-none border border-rosewood-400/20 bg-rosewood-500/80 px-2 md:px-4 py-2 text-ivory/80 transition-all duration-300 hover:bg-rosewood-500 hover:text-ivory cursor-pointer"
 >
 Edit
 </button>
 
<button
 onClick={async () => {
 if (!confirm("Are you sure you want to delete this section?")) {
 return;
 }

 await fetch(`/api/about/${item._id}`, {
 method: "DELETE",
 });

 toast.success("Section deleted");
 addActivity(`Deleted About section "${item.title}"`);

 await fetch("/api/notifications", {
 method: "POST",
 headers: {
 "Content-Type": "application/json",
 },
 body: JSON.stringify({
 message: `About section "${item.title}" deleted successfully`,
 type: "warning",
 }),
 });

 fetchAbout();
 }}
className="rounded-none border border-ink bg-oxblood-500 px-2 md:px-4 py-2 text-ivory/80 transition-all duration-300 hover:bg-oxblood-500 hover:text-ivory cursor-pointer"
>
 Delete
</button>


 </div>
 )}
 {editId === item._id && (
 <div className="mt-4 rounded-none border border-ink md:w-full mb-2 p-2
bg-ivory/90 backdrop-blur-md
transition duration-300 cursor-pointer
text-ink
focus:border-oxblood-400
outline-none ">
 
 <input
 className="w-full md:p-2 p-1 mb-2 rounded-none border border-ink text-ink focus:outline-none px-2 md:px-4 md:py-3 py-2 font-semibold text-lg
bg-ink/5
placeholder:text-stone
focus:border-oxblood-400
focus:ring-2
focus:ring-oxblood-500/30
outline-none
transition"
 placeholder="Topic (e.g. Education)"
 value={form.title}
 onChange={(e) =>
 setForm({ ...form, title: e.target.value })
 }
 />
 
 
 
 
 <textarea
 className="w-full md:p-2 p-1 mb-2 bordertext-lg rounded-none border border-ink text-ink focus:outline-none px-4 py-3
bg-ink/5
placeholder:text-stone
focus:border-oxblood-400
focus:ring-2
focus:ring-oxblood-500/30
outline-none
transition"
 placeholder="Information"
 value={form.content}
 onChange={(e) =>
 setForm({ ...form, content: e.target.value })
 }
 />
 
 <div className='flex gap-2'>

 <button className='bg-oxblood-500 px-2 py-1 hover:cursor-pointer transition duration-300 rounded-none font-semibold hover:bg-oxblood-500 
 active:scale-95 text-ivory'
 onClick={async () => {
 if (!form.title.trim() || !form.content.trim()) {
 toast.error("Title and content cannot be empty");
 return;
 }
 
 if (editId) {
 await fetch(`/api/about/${editId}`, {
 method: "PUT",
 headers: {
 "Content-Type": "application/json",
 },
 body: JSON.stringify(form),
 });
 
 toast.success("Section updated");
 } else {
 await fetch("/api/about", {
 method: "POST",
 headers: {
 "Content-Type": "application/json",
 },
 body: JSON.stringify(form),
 });
 
 toast.success("Section added");
 }
 
 fetchAbout();
 
 setForm({
 title: "",
 content: "",
 });
 
 setEditId(null);
 setShowAddForm(false);
}}
>
 Save
 </button>

 <button
 onClick={() => {
 setEditId(null);
 
 setForm({
 title: "",
 content: "",
 });
 }}
 className="bg-stone/30 px-2 md:px-3 py-1 rounded-none hover:bg-stone/50 ml-2 transition duration-300 cursor-pointer active:scale-95 font-semibold text-ink"
 >
 Cancel
 </button>
 </div>
 </div>
 )}
 
 </motion.div>

)))}

{isAdmin && (
<>
{showAddForm && (
 
 <div className="mt-4 p-4 rounded-none border border-ink md:w-full w-50 mb-2
bg-ivory/90 backdrop-blur-md
transition duration-300 cursor-pointer
text-ink
focus:border-oxblood-400
outline-none ">
 
 <input
 className="w-full md:p-2 p-1 mb-2 font-semibold text-lg bordertext-lg rounded-none border border-ink text-ink focus:outline-none px-4 py-3
bg-ink/5
placeholder:text-stone
focus:border-oxblood-400
focus:ring-2
focus:ring-oxblood-500/30
outline-none
transition"
 placeholder="Topic (e.g. Education)"
 value={form.title}
 onChange={(e) =>
 setForm({ ...form, title: e.target.value })
 }
 />
 
 
 
 
 <textarea
 className="w-full md:p-2 p-1 mb-2 border text-lg bordertext-lg rounded-none border-ink text-ink focus:outline-none px-4 py-3
bg-ink/5
placeholder:text-stone
focus:border-oxblood-400
focus:ring-2
focus:ring-oxblood-500/30
outline-none
transition"
 placeholder="Information"
 value={form.content}
 onChange={(e) =>
 setForm({ ...form, content: e.target.value })
 }
 />
 
 <button className='bg-oxblood-500 px-2 py-1 hover:cursor-pointer transition duration-300 rounded-none hover:bg-oxblood-500 
 active:scale-95 text-ivory font-semibold'
 onClick={async () => {
 if (!form.title.trim() || !form.content.trim()) {
 toast.error("Title and content cannot be empty");
 return;
 }
 
 if (editId) {
 await fetch(`/api/about/${editId}`, {
 method: "PUT",
 headers: {
 "Content-Type": "application/json",
 },
 body: JSON.stringify(form),
 });
 
 toast.success("Section updated");
 } else {
 await fetch("/api/about", {
 method: "POST",
 headers: {
 "Content-Type": "application/json",
 },
 body: JSON.stringify(form),
 });
 
 toast.success("Section added");
 }
 
 fetchAbout();
 
 setForm({
 title: "",
 content: "",
 });
 
 setEditId(null);
 setShowAddForm(false);
 }}
 >
 Save
 </button>

 <button
 onClick={() => {
 setShowAddForm(false);
 setEditId(null);
 setForm({
 title: "",
 content: "",
 });
 }}
 className="bg-stone/30 px-3 py-1 rounded-none hover:bg-stone/50 transition duration-300 cursor-pointer ml-2 active:scale-95 text-ink font-semibold"
 >
 Cancel
 </button>
 </div>
 
 
)}

<button
onClick={() => {
 setEditId(null);
 setForm({
 title: "",
 content: "",
 });
 setShowAddForm(true);
}}
className="bg-oxblood-500 hover:bg-oxblood-500 transition duration-300 cursor-pointer mb-3 mt-4 rounded-none bg-oxblood-500 hover:bg-oxblood-600 px-4 md:px-6 py-2 md:py-3 font-semibold text-ivory active:scale-95"
>
 Add Section
</button>
</>
)}



 </div>
 </div>
 </>

 )
}

export default page
