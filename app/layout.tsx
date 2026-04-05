import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "sonner";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "מנווט הכוכבים - תכנון טיולים",
  description: "תכנן את הטיול המושלם עם AI - מסלולים, טיסות, ומפות",
  openGraph: {
    title: "מנווט הכוכבים",
    description: "תכנן את הטיול המושלם עם AI",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Manrope:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#0c0c1d] text-on-surface star-field nebula-bg antialiased">
        <Navbar />
        <main className="pb-20">{children}</main>
        <Toaster richColors position="top-center" dir="rtl" />
      </body>
    </html>
  );
}
