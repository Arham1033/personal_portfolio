import { Archivo, Fraunces, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import Footer from "@/components/Footer";
import { Toaster } from "react-hot-toast";
import Layout from "@/components/layout";
import { ActivityProvider } from "@/context/ActivityContext";
import SmoothScroll from "@/components/SmoothScroll";

const bodyFont = Archivo({
 variable: "--font-body",
 subsets: ["latin"],
});

const displayFont = Fraunces({
 variable: "--font-display-face",
 subsets: ["latin"],
 style: ["normal", "italic"],
});

const monoFont = IBM_Plex_Mono({
 variable: "--font-mono-face",
 subsets: ["latin"],
 weight: ["400", "500", "600"],
});

export const metadata = {
 title: {
 default: "Muhammad Arham | Portfolio",
 template: "%s | Muhammad Arham",
 },
 description:
 "Portfolio of Muhammad Arham, an AI student and web developer. Browse projects, skills and contact details.",
};

export default function RootLayout({ children }) {

 return (
 <html
 lang="en"
 className={`${bodyFont.variable} ${displayFont.variable} ${monoFont.variable} h-full antialiased`}
 >
 <body className="bg-ivory text-ink flex flex-col">
 
 
 <ActivityProvider>
<SmoothScroll>
 <Layout>
 {children}
 </Layout>
</SmoothScroll>

 </ActivityProvider>

 <Toaster
 position="top-right"
 toastOptions={{
 style: {
 background: "#16140F",
 color: "#F5F1E8",
 },
 }}
 />
 
 </body>
 </html>
 );
}
