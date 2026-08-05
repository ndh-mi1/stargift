"use client";

import { useState } from "react";
import SkyMapCanvas from "@/components/SkyMapCanvas";
import Link from "next/link";
import { ArrowLeft, Search, Crosshair, Database, ShieldCheck, Activity } from "lucide-react";
import FullscreenButton from "@/components/ui/FullscreenButton";

export default function SkyMapClient() {
  const [filterMode, setFilterMode] = useState<"ALL" | "NAMED" | "AVAILABLE">("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="w-screen h-screen bg-space-950 overflow-hidden relative font-sans">
      {/* 3D Canvas */}
      <div className="absolute inset-0">
        <SkyMapCanvas filterMode={filterMode} searchQuery={searchQuery} />
      </div>

      {/* Atmospheric Scanlines & Vignette */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-[url('/noise.png')] opacity-[0.03] mix-blend-overlay"></div>
        <div className="absolute inset-0 shadow-[inset_0_0_150px_rgba(0,0,0,0.9)]"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-space-950/40 via-transparent to-space-950/40"></div>
      </div>

      {/* Top Telemetry Bar */}
      <div className="absolute top-0 left-0 w-full px-6 py-3 flex justify-between items-center pointer-events-none z-10 border-b border-white/5 bg-gradient-to-b from-black/60 to-transparent">
        <div className="flex items-center gap-4">
          <Link 
            href="/explore" 
            className="pointer-events-auto flex items-center gap-2 text-xs font-bold text-gold-400 hover:text-gold-300 tracking-widest uppercase transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Abort & Return
          </Link>
          <div className="h-4 w-px bg-white/20"></div>
          <div className="flex items-center gap-2 text-[10px] text-gray-500 font-mono uppercase tracking-widest">
            <Activity className="w-3 h-3 text-green-500 animate-pulse" />
            <span>Live Telemetry</span>
          </div>
        </div>
        <div className="text-[10px] text-gray-400 font-mono tracking-[0.3em] uppercase hidden sm:block">
          STARGIFT ORBITAL MAP v2.4
        </div>
      </div>

      {/* HUD Left Panel */}
      <div className="absolute top-20 left-6 w-80 pointer-events-none z-10 flex flex-col gap-4">
        
        {/* Search Box */}
        <div className="pointer-events-auto bg-black/40 backdrop-blur-md border border-white/10 rounded-xl p-4 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search HIP ID or Name..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-space-900/50 border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-gold-500/50 transition-colors font-mono"
            />
          </div>
        </div>

        {/* Legend & Filters */}
        <div className="pointer-events-auto bg-black/40 backdrop-blur-md border border-white/10 rounded-xl p-4 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
          <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
            <Database className="w-3 h-3" /> Catalog Filter
          </h3>
          
          <div className="flex flex-col gap-2">
            <button 
              onClick={() => setFilterMode("ALL")}
              className={\`flex items-center justify-between p-2.5 rounded-lg border \${filterMode === 'ALL' ? 'bg-white/10 border-white/20' : 'bg-transparent border-transparent hover:bg-white/5'} transition-all text-left\`}
            >
              <div className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-gray-400 shadow-[0_0_8px_rgba(156,163,175,0.5)]"></div>
                <span className="text-sm text-gray-300 font-medium">Complete Galaxy</span>
              </div>
            </button>

            <button 
              onClick={() => setFilterMode("NAMED")}
              className={\`flex items-center justify-between p-2.5 rounded-lg border \${filterMode === 'NAMED' ? 'bg-gold-500/10 border-gold-500/30' : 'bg-transparent border-transparent hover:bg-white/5'} transition-all text-left\`}
            >
              <div className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-gold-400 shadow-[0_0_10px_rgba(201,168,76,0.8)]"></div>
                <span className="text-sm text-gray-300 font-medium">Named Stars</span>
              </div>
              <ShieldCheck className="w-3.5 h-3.5 text-gold-500" />
            </button>

            <button 
              onClick={() => setFilterMode("AVAILABLE")}
              className={\`flex items-center justify-between p-2.5 rounded-lg border \${filterMode === 'AVAILABLE' ? 'bg-blue-500/10 border-blue-500/30' : 'bg-transparent border-transparent hover:bg-white/5'} transition-all text-left\`}
            >
              <div className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-blue-400 shadow-[0_0_10px_rgba(96,165,250,0.8)]"></div>
                <span className="text-sm text-gray-300 font-medium">Available Stars</span>
              </div>
            </button>
          </div>
        </div>

      </div>
      
      {/* Target Crosshair overlay (cosmetic) */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-0 opacity-[0.03]">
        <Crosshair className="w-96 h-96 text-white" strokeWidth={0.5} />
      </div>

      {/* Bottom UI */}
      <div className="absolute bottom-6 right-6 pointer-events-auto z-10">
        <FullscreenButton />
      </div>
    </div>
  );
}
