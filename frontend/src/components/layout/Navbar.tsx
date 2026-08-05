"use client";

import Link from "next/link";
import { LogOut, User as UserIcon } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import BorderGlow from "@/components/BorderGlow";
import Logo from "@/components/Logo";

export default function Navbar() {
  const { user, signOut } = useAuth();
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-panel border-x-0 border-t-0 rounded-none bg-space-900/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link href="/" className="flex items-center gap-2 group">
              <Logo className="w-8 h-8 text-gold-500 group-hover:text-gold-400 transition-colors drop-shadow-[0_0_10px_rgba(201,168,76,0.5)]" />
              <span className="font-heading text-xl tracking-widest text-gold-300 group-hover:text-gold-400 transition-colors uppercase mt-1">
                StarGift
              </span>
            </Link>
          </div>

          {/* Nav Links */}
          <div className="hidden sm:flex sm:items-center sm:space-x-8">
            <Link 
              href="/explore" 
              className="text-sm font-heading tracking-widest uppercase text-cyan-400 hover:text-cyan-300 transition-colors flex items-center gap-1.5"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]"></span>
              Explore Galaxy
            </Link>
            <Link 
              href="/skymap" 
              className="text-sm font-heading tracking-widest uppercase text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-1.5"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.8)]"></span>
              3D Sky Map
            </Link>
            <Link 
              href="/zodiac" 
              className="text-sm font-heading tracking-widest uppercase text-purple-400 hover:text-purple-300 transition-colors flex items-center gap-1.5"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400 shadow-[0_0_8px_rgba(192,132,252,0.8)]"></span>
              Zodiacs
            </Link>
            {user && (
              <Link 
                href="/dashboard" 
                className="text-sm font-heading tracking-widest uppercase text-gold-400 hover:text-gold-300 transition-colors flex items-center gap-1.5"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-gold-400 shadow-[0_0_8px_rgba(201,168,76,0.8)]"></span>
                My Stars
              </Link>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-sm text-gray-300 bg-space-950 px-3 py-1.5 rounded-full border border-white/10">
                  <UserIcon className="w-4 h-4 text-gold-400" />
                  <span className="hidden sm:inline">{user.email?.split('@')[0]}</span>
                </div>
                <button
                  onClick={() => signOut()}
                  className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link 
                href="/auth" 
                className="text-sm font-medium text-gray-300 hover:text-white transition-colors mr-2"
              >
                Sign In
              </Link>
            )}
            
            <BorderGlow borderRadius={4} glowColor="40 80% 60%" glowIntensity={1.5} className="flex">
              <Link 
                href="/explore" 
                className="px-5 py-2 text-sm font-bold bg-gradient-to-r from-gold-500 to-gold-400 text-space-950 rounded hover:from-gold-400 hover:to-gold-300 transition-all shadow-[0_0_15px_rgba(201,168,76,0.3)] hover:shadow-[0_0_25px_rgba(201,168,76,0.5)]"
              >
                Name a Star
              </Link>
            </BorderGlow>
          </div>
          
        </div>
      </div>
    </nav>
  );
}
