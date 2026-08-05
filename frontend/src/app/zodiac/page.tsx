"use client";

import { useState } from "react";
import { ZODIACS } from "@/lib/zodiac-data";
import ZodiacCanvas from "@/components/zodiac/ZodiacCanvas";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import BorderGlow from "@/components/BorderGlow";

export default function ZodiacPage() {
  const [activeZodiac, setActiveZodiac] = useState(ZODIACS[0].id);

  return (
    <div className="w-screen h-screen bg-space-950 overflow-hidden relative flex flex-col md:flex-row">
      
      {/* 3D Canvas Background */}
      <div className="absolute inset-0 z-0">
        <ZodiacCanvas constellationId={activeZodiac} />
      </div>

      {/* Top Bar for Mobile / Navigation */}
      <div className="absolute top-0 left-0 w-full p-6 z-20 pointer-events-none flex justify-between">
        <Link 
          href="/" 
          className="pointer-events-auto inline-flex items-center gap-2 px-4 py-2 bg-black/40 backdrop-blur-md border border-white/10 rounded-full text-sm text-gray-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Home
        </Link>
      </div>

      {/* Sidebar for Selection */}
      <div className="relative z-10 w-full md:w-80 h-full bg-black/50 backdrop-blur-md border-r border-white/10 p-6 flex flex-col overflow-y-auto">
        <div className="mt-12 mb-8">
          <h1 className="font-heading text-3xl text-gold-400 mb-2">Zodiac Sky</h1>
          <p className="text-gray-400 text-sm">Select your zodiac sign to explore its stars. Click any glowing star to own it.</p>
        </div>

        <div className="flex flex-col gap-2">
          {ZODIACS.map((zodiac) => {
            const isActive = zodiac.id === activeZodiac;
            return (
              <button
                key={zodiac.id}
                onClick={() => setActiveZodiac(zodiac.id)}
                className={`text-left px-4 py-3 rounded-xl transition-all duration-300 relative overflow-hidden group ${
                  isActive 
                    ? "bg-white/10 text-gold-400 border border-gold-500/30 shadow-[0_0_15px_rgba(201,168,76,0.15)]" 
                    : "bg-transparent text-gray-400 hover:text-gray-200 hover:bg-white/5 border border-transparent"
                }`}
              >
                {isActive && (
                  <span className="absolute inset-0 bg-gradient-to-r from-gold-500/10 to-transparent"></span>
                )}
                <span className="relative z-10 font-medium tracking-wide">
                  {zodiac.name}
                </span>
                <span className="relative z-10 float-right opacity-50 text-xs mt-1">
                  {zodiac.id}
                </span>
              </button>
            );
          })}
        </div>
        
        <div className="mt-auto pt-8 pb-4">
          <BorderGlow borderRadius={8} glowColor="40 80% 60%" glowIntensity={1.2}>
            <Link 
              href="/explore" 
              className="block w-full text-center px-4 py-3 bg-space-900 text-gold-300 rounded-lg text-sm font-medium hover:text-gold-200 transition-colors"
            >
              Browse All Constellations
            </Link>
          </BorderGlow>
        </div>
      </div>

      {/* Instructions Overlay */}
      <div className="absolute bottom-8 left-0 w-full md:pl-80 z-10 pointer-events-none flex justify-center hidden sm:flex">
        <div className="bg-space-950/80 backdrop-blur-md border border-white/10 text-gray-400 text-[10px] uppercase tracking-widest px-6 py-3 rounded-full flex gap-6 shadow-[0_0_20px_rgba(0,0,0,0.5)]">
          <span><strong className="text-white">Left Click</strong> Rotate</span>
          <span><strong className="text-white">Right Click</strong> Pan</span>
          <span><strong className="text-white">Scroll</strong> Zoom</span>
          <span><strong className="text-gold-400">Click Star</strong> Buy</span>
        </div>
      </div>

      {/* Title Overlay on the right */}
      <div className="absolute bottom-28 right-10 z-10 pointer-events-none text-right hidden md:block">
        <h2 className="font-heading text-6xl text-white opacity-20 uppercase tracking-widest">
          {ZODIACS.find(z => z.id === activeZodiac)?.name}
        </h2>
      </div>

    </div>
  );
}
