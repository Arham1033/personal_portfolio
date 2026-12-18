import React from 'react'
import Link from 'next/link'


const socials = [
  { name: "GitHub", href: "https://github.com/arham1033", path: "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/muhammad-arham-51a63a3aa/", path: "M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.55C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.72C24 .77 23.2 0 22.22 0z" },
];

const Footer = () => {
  return (
   <footer className="relative z-20 bg-ink text-ivory border-t-4 border-oxblood-500">
     <div className="max-w-7xl mx-auto px-4 md:px-8 pt-10 pb-6">
       <p className="index-label text-rosewood-300">Thank you for visiting</p>
       <p className="font-display font-black uppercase leading-[0.9] text-2xl sm:text-4xl lg:text-6xl mt-3">
         Muhammad<br /><span className="italic text-rosewood-300">Arham</span>
       </p>
       <div className="mt-8 flex flex-col md:flex-row md:items-end justify-between gap-6 border-t border-ivory/30 pt-6">
         <p className="text-sand max-w-sm">Connect with me — AI student and web developer building for the web.</p>
         <div className="flex flex-wrap gap-3">
           {socials.map((s) => (
             <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.name} title={s.name} className="index-label inline-flex items-center gap-2 border-2 border-ivory px-4 py-2 hover:bg-ivory hover:text-ink transition">
               <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true"><path d={s.path} /></svg>
               {s.name}
             </a>
           ))}
           <Link href="/contact" className="index-label border-2 border-oxblood-500 bg-oxblood-500 px-4 py-2 hover:bg-oxblood-600 transition">Contact</Link>
         </div>
       </div>
       <p className="index-label text-sand/70 border-t border-ivory/30 mt-6 pt-4">© 2025 My Portfolio. All rights reserved.</p>
     </div>
   </footer>
  )
}

export default Footer
