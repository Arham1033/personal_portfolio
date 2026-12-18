"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import React from "react";
import useAdmin from "@/hooks/useAdmin";
import Premium3D from "@/components/Premium3D";
import { readJson } from "@/lib/safeJson";

export default function Home() {
 const { isAdmin } = useAdmin();
const [skillFilter, setSkillFilter] = useState("all");
 const [skills, setskills] = useState([]);
 const [showBtn, setshowBtn] = useState(false);
 const [user, setUser] = useState(null);
 const [showInput, setshowInput] = useState(false);
 const [input, setinput] = useState("");
 const [editIndex, seteditIndex] = useState(null);
 const [skillCategory, setSkillCategory] = useState("Frontend");
 const [skillOrder, setSkillOrder] = useState("");
 const isDisabled = !input?.trim();
 const [loading, setLoading] = useState(true);
 const [projects, setProjects] = useState([]);
 const [projectFile, setProjectFile] = useState(null);
 const [skillSearch, setSkillSearch] = useState("");

 const [editProjectFile, setEditProjectFile] = useState(null);
const [projectPreview, setProjectPreview] = useState("");
 const [showForm, setShowForm] = useState(false);
 const [savingProject, setSavingProject] = useState(false);
 const [activities, setActivities] = useState([]);
 const [isMobile, setIsMobile] = useState(false);
 const [categoryFilter, setCategoryFilter] = useState("all");
 const [searchTerm, setSearchTerm] = useState("");

 // Project categories live ONLY here in code — there is no categories
 // collection in MongoDB. To add/rename a category, edit this list in
 // app/page.js and redeploy.
 const PROJECT_CATEGORIES = [
 "Web Development",
 "AI",
 "UI/UX",
 "Full Stack",
];

 const ALL_CATEGORIES = PROJECT_CATEGORIES;

 // Older projects were saved with a misspelled category name.
 const normalizeCategory = (c) =>
 c === "Web Developement" ? "Web Development" : c;

 const [filter, setFilter] = useState("all");
 const [addForm, setAddForm] = useState({
 title: "",
 link: "",
 description: "",
 image: "",
 category: "Web Development",
 featured: false,
 status: "ongoing",
});

const [editForm, setEditForm] = useState({
 title: "",
 link: "",
 description: "",
 image: "",
 category: "Web Development",
 featured: false,
 status: "ongoing",
});
 const [editingId, setEditingId] = useState(null);

 
 // Fetch projects
 useEffect(() => {
 fetchProjects();
 }, []);

 useEffect(() => {
 const stored = localStorage.getItem("user");
 
 if (stored) {
 const parsed = JSON.parse(stored);
 setUser(parsed);

 }
 }, []);
 
 useEffect(() => {
 const checkSize = () => {
 setIsMobile(window.innerWidth < 768);
 };
 
 checkSize();
 window.addEventListener("resize", checkSize);
 
 return () => window.removeEventListener("resize", checkSize);
 }, []);

 const filteredSkills = skills
 .filter((skill) => {
 if (skillFilter === "all") return true;
 return skill.category === skillFilter;
 })
 .filter((skill) =>
 skill.name.toLowerCase().includes(skillSearch.toLowerCase())
 );
 
 useEffect(() => {
 const saved = localStorage.getItem("activities");
 
 if (saved) {
 setActivities(JSON.parse(saved));
 }
}, []);

const addActivity = (text) => {
 const newActivity = {
 id: Date.now(),
 text,
 time: new Date().toLocaleString(),
 };

 setActivities((prev) => {
 const updated = [newActivity, ...prev].slice(0, 12);
 localStorage.setItem("activities", JSON.stringify(updated));
 return updated;
 });
};

const handleProjectFile = (e) => {
 const selected = e.target.files[0];
 if (!selected) return;
 
 setProjectFile(selected);

 const reader = new FileReader();
 
 reader.onloadend = () => {
 setProjectPreview(reader.result);
 
 setAddForm((prev) => ({
 ...prev,
 image: reader.result,
 }));
 };

 reader.readAsDataURL(selected);
};
 async function fetchProjects() {
 try {
 const res = await fetch("/api/projects");
 const data = await readJson(res);
 setProjects(Array.isArray(data) ? data : []);
 } catch {
 setProjects([]);
 }
 }



 // Handle submit
 async function handleAddProject() {
  if (!addForm.title.trim() || !addForm.link.trim() || !addForm.description.trim()) {
    toast.error("Enter details first");
    return;
  }
  if (savingProject) return;
  setSavingProject(true);
  toast("Please wait, adding project...", { duration: 4000 });
  try {
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(addForm),
    });
    if (!res.ok) throw new Error("Failed");
    toast.success("Project Added");
    addActivity(`Project "${addForm.title}" added`);
    resetProjectAdd();
    fetchProjects();
    localStorage.setItem("portfolio_sync", Date.now());
  } catch (err) {
    console.error(err);
    toast.error("Error adding project");
  } finally {
    setSavingProject(false);
  }
}

useEffect(() => {
 fetchSkills();
}, []);

async function fetchSkills() {
 try {
 const res = await fetch("/api/skills");
 const data = await readJson(res);
 const list = Array.isArray(data) ? data : [];
 // Smallest order first; skills without an order go last.
 list.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
 setskills(list);
 } catch (err) {
 console.error(err);
 } finally {
 setLoading(false);
 }
}

// Always start the skill form clean. Without this, editIndex from a
// previously opened (then cancelled) edit stayed set, so "Add Skill"
// overwrote that old skill instead of creating a new one.
const resetSkillForm = () => {
 seteditIndex(null);
 setinput("");
 setSkillCategory("Frontend");
 setSkillOrder("");
 setshowInput(false);
 setshowBtn(false);
};

const openMenu = () => {
 resetSkillForm();
 setshowInput(true);
 setshowBtn(true);
 };
 
const addskill = async () => {
 const name = input.trim();
 if (name === "") return;

 const duplicate = skills.some(
 (s) => s._id !== editIndex && s.name.trim().toLowerCase() === name.toLowerCase()
 );
 if (duplicate) {
 toast.error("Skill already added");
 return;
 }

 try {
 if (editIndex !== null) {
 const res = await fetch(`/api/skills/${editIndex}`, {
 method: "PUT",
 headers: {
 "Content-Type": "application/json",
 },
 body: JSON.stringify({
 name,
 category: skillCategory,
 order: Number(skillOrder) || 999,
 }),
 });

 if (!res.ok) { const d = await readJson(res); throw new Error(d.message || "Skill update failed"); }
 toast.success("Skill updated");
 addActivity(`Skill "${input}" updated`);
 await fetch("/api/notifications", {
 method: "POST",
 headers: {
 "Content-Type": "application/json",
 },
 body: JSON.stringify({
 message: `Skill "${input}" updated successfully`,
 type: "info",
 }),
});
 } else {
 const res = await fetch("/api/skills", {
 method: "POST",
 headers: {
 "Content-Type": "application/json",
 },
 body: JSON.stringify({
 name,
 category: skillCategory,
 order: Number(skillOrder) || 999,
 }),
 });

 if (!res.ok) { const d = await readJson(res); throw new Error(d.message || "Skill add failed"); }
 toast.success("Skill added");
 addActivity(`Skill "${input}" added`);
 await fetch("/api/notifications", {
 method: "POST",
 headers: {
 "Content-Type": "application/json",
 },
 body: JSON.stringify({
 message: `Skill "${input}" added successfully`,
 type: "success",
 }),
});
 }

 resetSkillForm();

 fetchSkills();

 } catch (err) {
 toast.error(err.message || "Could not save skill");
 }
};

const editSkill = (skill) => {
 seteditIndex(skill._id);
 setinput(skill.name);
 setSkillCategory(skill.category);
 setSkillOrder(skill.order && skill.order !== 999 ? skill.order : "");
 setshowInput(true);

 setshowBtn(true);
};


const deleteSkill = async (id) => {
 const confirmDelete = window.confirm(
 "Are you sure you want to delete this skill?"
 );

 if (!confirmDelete) return;

 try {
 await fetch(`/api/skills/${id}`, {
 method: "DELETE",
 });

 toast.success("Deleted Successfully");
 addActivity("Skill deleted");
 await fetch("/api/notifications", {
 method: "POST",
 headers: {
 "Content-Type": "application/json",
 },
 body: JSON.stringify({
 message: "Skill deleted successfully",
 type: "warning",
 }),
 });
 fetchSkills();
 } catch (err) {
 console.error(err);
 }
};


 
 function isValidUrl(string) {
 try {
 new URL(string);
 return true;
 } catch {
 return false;
 }
 }
 
 const handleEditProjectFile = (e) => {
 const selected = e.target.files[0];
 if (!selected) return;

 setEditProjectFile(selected);
 
 const reader = new FileReader();
 
 reader.onloadend = () => {
 setEditForm((prev) => ({
 ...prev,
 image: reader.result,
 }));
 };
 
 reader.readAsDataURL(selected);
};




const emptyProjectForm = {
 title: "",
 link: "",
 description: "",
 image: "",
 category: "Web Development",
 featured: false,
 status: "ongoing",
};

const resetProjectEdit = () => {
 setEditingId(null);
 setEditProjectFile(null);
 setEditForm(emptyProjectForm);
};

const resetProjectAdd = () => {
 setShowForm(false);
 setProjectFile(null);
 setProjectPreview("");
 setAddForm(emptyProjectForm);
};

// Opening "Add Project" must never carry a stale editingId/edit form.
const openAddProject = () => {
 resetProjectEdit();
 resetProjectAdd();
 setShowForm(true);
};

function handleEdit(project) {
 setShowForm(false);
 setEditingId(project._id);

 setEditForm({
 title: project.title || "",
 link: project.link || "",
 description: project.description || "",
 image: project.image || "",
 category: normalizeCategory(project.category) || "Web Development",
 featured: project.featured ?? false,
 status: project.status || "ongoing",
 });
}

const currentUser =
 typeof window !== "undefined"
 ? JSON.parse(localStorage.getItem("user"))
 : null;


async function handleUpdateProject() {
 try {
 const res = await fetch(`/api/projects/${editingId}`, {
 method: "PUT",
 headers: {
 "Content-Type": "application/json",
 },
 body: JSON.stringify(editForm),
 });

 if (!res.ok) throw new Error("Update failed");
 
 toast.success("Updated Project");
 addActivity(`Project "${editForm.title}" updated`);
 resetProjectEdit();
 
 fetchProjects();

localStorage.setItem("portfolio_sync", Date.now());

 } catch (err) {
 console.error(err);
 }
}

async function handleDelete(id) {
 const confirmDelete = confirm(
 "Are you sure you want to delete this project?",
 );
 if (confirmDelete){
 toast.success("Deleted Project")
 addActivity(`Project deleted`);
 }
 if (!confirmDelete) return;
 
 try {
 const res = await fetch(`/api/projects/${id}`, {
 method: "DELETE",
 });
 
 if (!res.ok) {
 throw new Error("Delete failed");
 }
 
 fetchProjects();
localStorage.setItem("portfolio_sync", Date.now());
 } catch (error) {
 console.error(error);
 }
 }
 

const filteredProjects = projects
 .filter((p) =>
 p.title.toLowerCase().includes(searchTerm.toLowerCase())
 )
 .filter((p) => {
 if (filter === "all") return true;
 if (filter === "completed") return p.status === "completed";
 if (filter === "ongoing") return p.status === "ongoing";
 if (filter === "featured") return p.featured;
 return true;
 })
 .filter((p) => {
 if (categoryFilter === "all") return true;
 return normalizeCategory(p.category) === categoryFilter;
 });
const sortedProjects = [...filteredProjects];

if (filter === "newest") {
 sortedProjects.sort(
 (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
 );
}

if (filter === "oldest") {
 sortedProjects.sort(
 (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
 );
}



const visibleActivities = activities.slice(
 0,
 isMobile ? 6 : 12
);

if (loading) {
 return <div className="flex h-screen items-center justify-center bg-ink text-ivory"><p className="index-label">Loading</p></div>;
}

 return (
 <>


 <div className="
relative
min-h-screen
overflow-hidden
bg-ivory
text-ink
flex
flex-col
justify-center
px-2
md:px-8
">




 <div
className="relative z-10 w-full max-w-7xl mx-auto md:py-10 py-4 flex flex-col"
>

<section className="relative w-full border-2 border-ink bg-ink text-ivory hard-shadow-oxblood">
 <div className="flex items-center justify-between border-b border-ivory/30 px-4 md:px-10 py-3">
   <p className="index-label text-rosewood-300">Welcome to my portfolio</p>
   <p className="index-label text-sand hidden sm:block">Pakistan</p>
 </div>
 <div className="grid md:grid-cols-12">
  <div className="md:col-span-7 px-4 md:px-10 pt-10 pb-8 md:py-16 text-left">
    <p className="index-label text-rosewood-300 mb-5">AI Student × Web Developer</p>
    <h1 className="font-display font-black uppercase leading-[0.88] text-2xl sm:text-3xl lg:text-6xl wrap-break-word">
      Muhammad<br /><span className="italic font-light text-rosewood-300">Arham</span>
    </h1>
    <p className="mt-6 text-sand md:text-lg max-w-md border-l-4 border-oxblood-500 pl-4">
      AI student and web developer. Browse the skills I have built and the projects I have shipped.
    </p>
    <div className="mt-8 flex flex-wrap gap-3">
      <a href="#projects" className="index-label bg-oxblood-500 border-2 border-oxblood-500 px-6 py-3 text-ivory transition hover:bg-oxblood-600">View projects ↓</a>
      <a href="#skills" className="index-label border-2 border-ivory px-6 py-3 text-ivory transition hover:bg-ivory hover:text-ink">My skills</a>
    </div>
  </div>
  <div className="md:col-span-5 relative border-t-2 md:border-t-0 md:border-l-2 border-ivory/30 bg-sand px-2 py-5">
    <p className="index-label text-oxblood-500 mb-2"> Have fun</p>
    <Premium3D className="h-80 md:h-110 w-full max-w-md" />
  </div>
 </div>
 <div className="overflow-hidden border-t-2 border-ivory/30 bg-oxblood-500 py-2" aria-hidden="true">
   <div className="marquee-track index-label text-ivory">
     {[0,1].map((n) => (
       <span key={n} className="whitespace-nowrap pr-2">Next.js ✦ React ✦ Node.js ✦ MongoDB ✦ Tailwind CSS ✦ Artificial Intelligence ✦ Full-Stack Development ✦&nbsp;</span>
     ))}
   </div>
 </div>
</section>

<div className="mt-10 md:mt-14 w-full">
 <div>

 <div className="flex items-baseline gap-4 border-ink pb-3 mb-0"><h2 className="font-display font-black uppercase text-2xl md:text-5xl">At a glance</h2></div>

 <div className="grid grid-cols-2 lg:grid-cols-4 border-2 border-t border-ink bg-paper">

 {/* TOTAL PROJECTS */}
 <div className="p-4 md:p-6 border-t-2 lg:border-t-0 border-ink">
 <p className="index-label text-stone">
Total Projects
</p>
 <div className="font-display font-black text-5xl md:text-6xl text-oxblood-500 mt-2">
{projects.length}
</div>
 </div>

 {/* FEATURED PROJECTS */}
 <div className="p-4 md:p-6 border-t-2 lg:border-t-0 border-ink">
 <p className="index-label text-stone">
Featured Projects
</p>
 <div className="font-display font-black text-5xl md:text-6xl text-oxblood-500 mt-2">
 {projects.filter(p => p.featured).length}
 </div>
 </div>

 {/* SKILLS */}
 <div className="p-4 md:p-6 border-t-2 lg:border-t-0 border-ink">
 <p className="index-label text-stone">
Skills
</p>
 <div className="font-display font-black text-5xl md:text-6xl text-oxblood-500 mt-2">{skills.length}</div>
 </div>

 {/* COMPLETED PROJECTS */}
 <div className="p-4 md:p-6 border-t-2 lg:border-t-0 border-ink">
 <p className="index-label text-stone">
 Completed Projects
</p>
 <div className="font-display font-black text-5xl md:text-6xl text-oxblood-500 mt-2">
 {projects.filter(p => p.status === "completed").length}
 </div>
 </div>
</div>

 </div>
 </div>
 </div>

{isAdmin && (
<div
className="w-full border-2 border-ink bg-sand md:p-5 p-2 my-5 md:my-12"
>
 <p className="index-label text-oxblood-500">Admin log</p><h2 className="font-display font-black uppercase md:text-4xl text-2xl md:mb-6 mb-4 text-ink">Recent Activities</h2>

 {visibleActivities.length === 0 ? (
 <p className="text-stone text-center py-6">No activity yet</p>
 ) : (
 <ul className="grid md:grid-cols-3 sm:grid-cols-2 gap-2 md:gap-5 frid-cols-1">
 {visibleActivities.map((act) => (
 <li
key={act.id}
className="
group
lg:w-70
w-50
rounded-none
border
border-ink
bg-paper
p-2 m:p-3
transition-all
duration-300
hover:border-rosewood-400
"
>
 <div className="font-semibold text-ink truncate">{act.text}</div>
 <div className="text-sm text-stone mt-2">{act.time}</div>
 </li>
 ))}
 </ul>
 )}
</div>
)}

 <div
className="w-full border-2 border-ink bg-paper md:p-8 p-4 mt-5 md:mt-12"
>
 <div className="flex items-baseline gap-4 border-b-4 border-ink pb-3"><h2 id="skills" className="font-display scroll-mt-24 font-black uppercase md:text-5xl text-3xl">Skills</h2></div>
<div className="flex flex-col">

<input
 type="text"
 placeholder="Search skills..."
 value={skillSearch}
 onChange={(e) => setSkillSearch(e.target.value)}
 className="
xl:w-130
rounded-none
border-2
border-ink
bg-paper
px-4
py-2 md:py-3
my-4
text-ink
placeholder:text-stone
focus:border-oxblood-400
focus:ring-2
focus:ring-oxblood-500/30
outline-none
transition
"
/>

<select
 value={skillFilter}
 onChange={(e) => setSkillFilter(e.target.value)}
 className="
rounded-none
border-2
border-ink
bg-paper
px-4
w-fit
py-2 md:py-3
text-ink
focus:border-oxblood-400
outline-none
"
>
 <option className="bg-paper text-ink" value="all">
 All Skills
</option>

<option className="bg-paper text-ink" value="Frontend">
 Frontend
</option>

<option className="bg-paper text-ink" value="Backend">
 Backend
</option>

<option className="bg-paper text-ink" value="Database">
 Database
</option>

<option className="bg-paper text-ink" value="Tools">
 Tools
</option>
</select>
 </div>

 {filteredSkills.length === 0 ? (
 <p className="text-stone mb-2 md:mb-4 font-semibold text-center">
 No skills added yet.
 </p>
 ) : (
 
 <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4 mt-4 md:mt-6">
 {filteredSkills.map((skill) => (
 
 <li
key={skill._id}
className="
group
flex
flex-col
items-start
gap-2
min-w-0
rounded-none
border-2
border-ink
bg-ivory
p-4 md:p-5
transition-all
duration-300

hover:border-oxblood-400

"
>
 <span className="font-display text-xl md:text-2xl font-bold text-ink wrap-break-word">{skill.name}</span><span className="index-label text-oxblood-500">{skill.category}</span>
 <div className="flex gap-1 md:gap-2 items-center">
 {isAdmin && (
 <>
 {/* EDIT */}
 <img
 src="/pencil.svg"
 alt="Edit skill"
 className="
 w-7
h-7
p-1
invert
cursor-pointer
opacity-70
transition-all
duration-300
hover:opacity-100
bg-[#B5FBFB] hover:bg-[#B5FBFB]
rounded-full
 text-ivory"
 onClick={() => editSkill(skill)}
 />
 {/* DELETE */}
 <img
 src="/delete.svg"
 alt="Delete skill"
 className="
w-7
h-7
p-1
cursor-pointer
opacity-70
transition-all
duration-300
hover:opacity-100
bg-[#B5FBFB] hover:bg-[#B5FBFB]
invert
rounded-full
 text-ivory"
 onClick={() => deleteSkill(skill._id)}
 />
 </>
 )}
 </div>
 </li>
 ))}
 </ul>
 )}

 {isAdmin && (
 <>
 <div className="flex gap-2 md:gap-4 my-4">
 <button
 onClick={() => {
 openMenu();
 }}
 className="
rounded-none
bg-oxblood-500 hover:bg-oxblood-600
cursor-pointer
px-4 md:px-6
py-2 md:py-3
font-semibold
transition-all
duration-300


 text-ivory"
 >
 Add Skill
 </button>
 </div>

 {showInput && (
 
 <div
className="
mt-4 md:mt-8
rounded-none
border
border-ink
bg-paper
p-1 md:p-2
flex
flex-col
md:flex-row
items-center
gap-2 md:gap-4
"
>
 <input
 onChange={(e) => setinput(e.target.value)}
 type="text"
 value={input}
 placeholder="Enter new skill"
 className="
flex-1
rounded-none
border-2
border-ink
bg-paper
px-4
py-2
text-ink
placeholder:text-stone
outline-none
focus:border-oxblood-400
"
 />

<div className="flex gap-3">

 <select
 value={skillCategory}
 onChange={(e) => setSkillCategory(e.target.value)}
 className="
 rounded-none
 border-2
 border-ink
 bg-paper
 px-4
 w-fit
 py-2
 text-ink
 focus:border-oxblood-400
 outline-none
 "
>
 <option className="bg-paper text-ink" value="all">
 All Skills
</option>

<option className="bg-paper text-ink" value="Frontend">
 Frontend
</option>

<option className="bg-paper text-ink" value="Backend">
 Backend
</option>

<option className="bg-paper text-ink" value="Database">
 Database
</option>

<option className="bg-paper text-ink" value="Tools">
 Tools
</option>
</select>
<label className="flex items-center gap-2 text-sm font-semibold">Order (1 = first)
<input type="number" min="1" value={skillOrder} onChange={(e) => setSkillOrder(e.target.value)} placeholder="e.g. 10" className="w-24 border-2 border-ink bg-paper px-3 py-2 text-ink outline-none focus:border-oxblood-400" />
</label>
  </div>


<div className="flex justify-center items-center gap-2">

 <button
 onClick={() => {
   addskill();
  }}
  disabled={isDisabled}
  className={`
    rounded-none
    px-4 md:px-6
    py-2
    font-semibold
    transition-all
    duration-300
    ${
isDisabled
? "bg-stone text-ivory cursor-not-allowed"
: "bg-oxblood-500 hover:bg-oxblood-600 text-ivory cursor-pointer"
}
`}
 >
 {editIndex !== null ? "Update Skill" : "Add Skill"}
 </button>

 <button
 onClick={resetSkillForm}
 className="cursor-pointer transition duration-300"
 >
 <img
 src="/back.svg"
 alt="Cancel"
 className="w-7 h-7 cursor-pointer transition-all duration-300 "
 />
 </button>
 </div>

 </div>
 )}
 </>
 )}
 </div>


 <div
className="w-full md:my-12 my-8 border-2 border-ink bg-paper p-4 md:p-8 hard-shadow-oxblood"
>
 <div className="flex items-baseline gap-4 border-b-4 border-ink pb-3 mb-6"><h3 id="projects" className="font-display scroll-mt-24 font-black uppercase text-3xl md:text-5xl">Projects</h3></div>

<div className="flex md:flex-row flex-col gap-2 md:gap-5 mb-4">
 <input
 type="text"
 placeholder="Search projects..."
 value={searchTerm}
 onChange={(e) => setSearchTerm(e.target.value)}
 className="
w-full
max-w-xl
mx-auto
rounded-none
border-2
border-ink
bg-paper
px-4
py-2 md:py-3
text-ink
placeholder:text-stone
focus:border-rosewood-400
focus:ring-2
focus:ring-rosewood-500/30
outline-none
"
/>



 </div>


<div className="flex md:flex-row flex-col items-center gap-3 justify-center my-3 md:my-6">

 

<div className="flex flex-wrap justify-center md:gap-3 gap-2 w-full">
<select
 value={filter}
 onChange={(e) => setFilter(e.target.value)}
 className=" rounded-none py-1 md:py-2 md:px-3 px-0 sm:px-1 ml-2
border
border-ink
bg-ink/10
transition duration-300
w-fit cursor-pointer
text-ink
focus:border-oxblood-400
outline-none "
>


 <option className="bg-paper text-ink" value="all">All Projects</option>
 <option className="bg-paper text-ink" value="completed">Completed</option>
 <option className="bg-paper text-ink" value="featured">Featured</option>
 <option className="bg-paper text-ink" value="ongoing">Ongoing</option>
<option className="bg-paper text-ink" value="oldest">Oldest First</option>
</select>


<select 
 value={categoryFilter}
 onChange={(e) => setCategoryFilter(e.target.value)}
 className="rounded-none md:p-2 sm:p-1 md:w-fit w-30 opacity-90 transition-all
duration-300
border
border-ink
bg-ink/10
px-0 md:px-2
cursor-pointer
py-2
text-ink
focus:border-oxblood-400
outline-none "
>
 <option className="bg-paper text-ink" value="all">All Categories</option>

 {ALL_CATEGORIES.map((cat) => (
 <option key={cat} value={cat} className="bg-paper text-ink">
 {cat}
 </option>
))}
</select>
 </div>



 </div>
 <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6 my-6">
 {sortedProjects.length === 0 ? (
 <div className="text-stone text-center">No Projects Found.</div>
 ) : (
 sortedProjects.map((p, projectIndex) => (
 <React.Fragment key={p._id}>

 <div
className="
group
relative
min-w-0
overflow-hidden
rounded-none
border-2
border-ink
bg-ivory
from-ink/5
to-ink/2
p-2 md:p-3
transition-all
duration-500
hover:border-rosewood-400
"
>
 {p.image ? (
 <img
 src={p.image}
 alt={p.title}
 className="
w-full
aspect-video
object-cover
rounded-none
transition-transform
duration-500
group-
"
 onError={(e) => {
 e.target.src = "/fallback.png";
 }}
 />
 ) : (
 <div className="w-full h-40 flex items-center justify-center bg-oxblood-300 rounded-none mb-4 text-stone font-medium">
 No image added
 </div>
 )}
 <p className="index-label text-oxblood-500 mt-4">{normalizeCategory(p.category) || "Project"}</p><div className="font-display text-2xl md:text-3xl font-black uppercase text-ink mt-1 wrap-break-word">{p.title}</div>
 {isValidUrl(p.link) ? (
 <a
 href={p.link}
 target="_blank"
 rel="noopener noreferrer"
 className="text-rosewood-600 hover:underline hover:text-rosewood-700 font-bold transition duration-300"
 >
 (Link)
 </a>
 ) : (
 <span className="text-stone ">(Invalid link)</span>
 )}
 <div className="text-stone leading-7 wrap-break-word">
{p.description}
</div>
 
 <div className="text-sm text-stone">
 Created: {new Date(p.createdAt).toLocaleDateString()}
</div>

 {isAdmin && (
 <div className="flex gap-2 mt-4">
 <button
 onClick={() => handleEdit(p)}
 className="
rounded-none
bg-ink hover:bg-oxblood-600
border-2 border-ink
text-ivory
px-4
py-2
cursor-pointer
font-semibold
transition-all
duration-300

active:scale-95
"
 >
 Update
 </button>

 <button
 onClick={() => handleDelete(p._id)}
 className="
rounded-none
bg-oxblood-500 hover:bg-oxblood-600
px-4
py-2
cursor-pointer
font-semibold
transition-all
duration-300

active:scale-95
 text-ivory"
 >
 Delete
 </button>

 </div>
 )}
 </div>

 {editingId === p._id && (
 <div
className="
rounded-none
border
border-ink
bg-paper
p-1 md:p-3
"
>

 <input
 type="text"
 placeholder="Title"
 value={editForm.title}
 onChange={(e) =>
 setEditForm({ ...editForm, title: e.target.value })
 }
 className="
w-full
rounded-none
border
bg-ink/5
px-4
py-2
border-ink
text-ink
placeholder:text-stone
focus:border-oxblood-400
focus:ring-2
focus:ring-oxblood-500/30
outline-none
transition
"
 />

 <input
 type="text"
 placeholder="Project Link"
 value={editForm.link}
 onChange={(e) =>
 setEditForm({ ...editForm, link: e.target.value })
 }
 className="
w-full
rounded-none
border
bg-ink/5
px-4
py-2
text-ink
border-ink
placeholder:text-stone
focus:border-oxblood-400
focus:ring-2
focus:ring-oxblood-500/30
outline-none
transition
my-2
"
 />

 <div className="flex items-center gap-3 mb-2">
 <label className="
cursor-pointer
rounded-none
bg-oxblood-500 hover:bg-oxblood-600
px-3
py-2
transition-all
duration-300
text-ivory">
 Choose Image

 <input
 type="file"
 accept="image/*"
 onChange={handleEditProjectFile}
 className="hidden"
 />
 </label>

 <span className="text-sm">
 {editProjectFile?.name || "No file selected"}
 </span>
</div>


 <textarea
 placeholder="Description"
 value={editForm.description}
 onChange={(e) =>
 setEditForm({ ...editForm, description: e.target.value })
 }
 className="
w-full
rounded-none
border
bg-ink/5
px-4
py-2
text-ink
border-ink
placeholder:text-stone
focus:border-oxblood-400
focus:ring-2
focus:ring-oxblood-500/30
outline-none
transition
"
 />

 <div className="flex md:flex-row flex-col gap-2 pt-2 pb-3 items-center border
border-ink
bg-ink/10 rounded-none
px-1">
 <div>Select Category type:</div>
 <select className="font-semibold border rounded-none py-2 border-ink
bg-ink/10
transition duration-300
w-fit cursor-pointer
text-ink
focus:border-oxblood-400
outline-none "
 value={editForm.category}
 onChange={(e) =>
 setEditForm({
 ...editForm,
 category: e.target.value,
 })
 }
 >
 {ALL_CATEGORIES.map((cat) => (
 <option key={cat} value={cat} className="bg-paper text-ink">
 {cat}
</option>
))}
 </select>
 </div>

 {/* FEATURED */}
 <label className="flex items-center gap-2 my-2">
 <input
 type="checkbox"
 checked={editForm.featured}
 onChange={(e) =>
 setEditForm({
 ...editForm,
 featured: e.target.checked,
 })
 }
 />
 Featured Project
 </label>

 {/* STATUS */}
 <select
 value={editForm.status}
 onChange={(e) =>
 setEditForm({ ...editForm, status: e.target.value })
 }
 className="md:w-full w-50 mb-2 border rounded-none p-2 border-ink
bg-ink/10
transition duration-300 cursor-pointer
text-ink
focus:border-oxblood-400
outline-none "
 >
 <option className="bg-paper text-ink" value="ongoing">Ongoing</option>
 <option className="bg-paper text-ink" value="completed">Completed</option>
 </select>

 <button
 onClick={handleUpdateProject}
 className="bg-oxblood-500 text-ivory px-4 py-2 rounded-none 
active:scale-95 transition duration-300 hover:cursor-pointer font-semibold hover:bg-oxblood-600/80"
 >
 Update Project
 </button>
 <img
 src="/back.svg"
 alt="Cancel"
 className="w-6 h-6 cursor-pointer transition duration-300 mt-2 "
 onClick={resetProjectEdit}
 />
 </div>
)}
 </React.Fragment>
 
 ))
 )}
 
 
 </div>
{isAdmin && (
<>
{showForm && (
 <div
className="
mt-3 md:mt-4
md:mx-0 mx-3
rounded-none
border
border-ink
bg-paper
p-2 md:p-6
"
>
 <img
 src="/back.svg"
 alt="Cancel"
 className=" w-6 h-6 cursor-pointer transition duration-300 mb-2"
 onClick={resetProjectAdd}
 />

 <input
 type="text"
 placeholder="Title"
 value={addForm.title}
 onChange={(e) =>
 setAddForm({ ...addForm, title: e.target.value })
 }
 className="
 w-full
rounded-none
border-2
border-ink
bg-paper
px-4
py-2
text-ink
placeholder:text-stone
focus:border-oxblood-400
focus:ring-2
focus:ring-oxblood-500/30
outline-none
transition
"
 />

 <input
 type="text"
 placeholder="Project Link"
 value={addForm.link}
 onChange={(e) =>
 setAddForm({ ...addForm, link: e.target.value })
 }
 className="
 w-full
 rounded-none
 border-2
border-ink
bg-paper
px-4
py-2
text-ink
placeholder:text-stone
focus:border-oxblood-400
focus:ring-2
focus:ring-oxblood-500/30
outline-none
transition
my-2
"
 />
<div className="flex items-center gap-3 mb-2">
 <label className="
cursor-pointer
rounded-none
bg-oxblood-500 hover:bg-oxblood-600
px-2 md:px-3
py-2
transition-all
duration-300
text-ivory">
 Choose Image

 <input
 type="file"
 accept="image/*"
 onChange={handleProjectFile}
 className="hidden"
 />
 </label>

 <span className="text-sm">
 {projectFile?.name || "No file selected"}
 </span>
</div>

 <textarea
 placeholder="Description"
 value={addForm.description}
 onChange={(e) =>
 setAddForm({ ...addForm, description: e.target.value })
 }
 className="
 w-full
 rounded-none
 border-2
border-ink
bg-paper
px-4
py-2
text-ink
placeholder:text-stone
focus:border-oxblood-400
focus:ring-2
focus:ring-oxblood-500/30
outline-none
transition
"
 />

 <div className="flex md:flex-row flex-col gap-2 pt-2 pb-3 items-center border
border-ink
bg-ink/10 rounded-none
px-1">
 <div className="">Select Category type:</div>
 <select
 value={addForm.category}
 onChange={(e) =>
 setAddForm({ ...addForm, category: e.target.value })
 }
 className="font-semibold border rounded-none p-1 md:p-2 border-ink
 bg-ink/10
 transition duration-300
 w-fit cursor-pointer
 text-ink
 focus:border-oxblood-400
 outline-none "
>
 {ALL_CATEGORIES.map((cat) => (
 <option key={cat} value={cat} className="bg-paper text-ink">
 {cat}
 </option>
))}
</select>
 </div>

 {/* FEATURED */}
 <label className="flex items-center gap-2 my-2">
 <input
 type="checkbox"
 checked={addForm.featured}
 onChange={(e) =>
 setAddForm({
 ...addForm,
 featured: e.target.checked,
 })
 }
 />
 Featured Project
 </label>

 {/* STATUS */}
 <select
 value={addForm.status}
 onChange={(e) =>
 setAddForm({ ...addForm, status: e.target.value })
 }
 className="md:w-full mb-2 border rounded-none p-2 font-semibold border-ink
bg-ink/10
transition duration-300
w-fit cursor-pointer
text-ink
focus:border-oxblood-400
outline-none "
 >
 <option className="text-ink bg-paper" value="ongoing">Ongoing</option>
 <option className="text-ink bg-paper" value="completed">Completed</option>
 </select>

<div>
 <button onClick={handleAddProject} disabled={savingProject} className="bg-oxblood-500 text-ivory px-4 py-2 rounded-none cursor-pointer hover:bg-oxblood-600/80 transition duration-300 disabled:opacity-60 disabled:cursor-not-allowed">
  {savingProject ? "Saving... Please wait" : "Save Project"}
</button>
 </div>

 </div>
)}

<div className="flex gap-4 my-4">

 <button
 onClick={() => {
 if (showForm) resetProjectAdd();
 else openAddProject();
 }}
 className="
 rounded-none
mx-auto
px-4 md:px-6
py-2 md:py-3
font-semibold
border-2 border-oxblood-500
bg-oxblood-500 hover:bg-oxblood-600
text-ivory
transition-all
duration-300
active:scale-95
cursor-pointer"
>
 Add Project
 </button>
 </div>
</>
)}
 </div>
 </div>

 </>
 );
}
