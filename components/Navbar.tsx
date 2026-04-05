"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase";
import AuthModal from "@/components/AuthModal";
import type { User as SupabaseUser } from "@supabase/supabase-js";

export default function Navbar() {
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <>
      <header className="fixed top-0 w-full z-50 bg-slate-900/60 backdrop-blur-xl border-b border-blue-400/20 shadow-top-nav flex flex-row-reverse justify-between items-center px-6 py-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
            rocket_launch
          </span>
          <h1 className="text-xl font-bold bg-gradient-to-l from-blue-400 to-purple-400 bg-clip-text text-transparent font-headline">
            מנווט הכוכבים
          </h1>
        </Link>

        {/* Nav actions */}
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link href="/my-trips" className="text-sm text-on-surface-variant hover:text-primary transition-colors">
                הטיולים שלי
              </Link>
              <button
                onClick={signOut}
                className="text-sm text-on-surface-variant hover:text-primary transition-colors px-3 py-1 rounded-full border border-outline-variant/30 hover:border-primary/40"
              >
                יציאה
              </button>
            </>
          ) : (
            <button
              onClick={() => setAuthOpen(true)}
              className="text-sm px-4 py-2 rounded-full border border-primary/30 text-primary hover:bg-primary/10 transition-all"
            >
              כניסה
            </button>
          )}
        </div>
      </header>

      <AuthModal open={authOpen} onOpenChange={setAuthOpen} />
    </>
  );
}
