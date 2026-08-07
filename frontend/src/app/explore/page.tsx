"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import useSWR from "swr";
import { api } from "@/lib/api";
import { StarColor, Brightness, StarItem } from "@/types";
import { STAR_COLORS, STAR_BRIGHTNESS, OCCASION_CONFIG, CONSTELLATIONS } from "@/lib/star-utils";
import StarCard from "@/components/explore/StarCard";
import FilterPanel from "@/components/explore/FilterPanel";
import AIFloatingButton from "@/components/explore/AIFloatingButton";
import { Loader2 } from "lucide-react";
import Galaxy from "@/components/Galaxy";

function ExploreContent() {
  const searchParams = useSearchParams();
  const initialConstellation = searchParams.get("constellation") || "";

  const [constellation, setConstellation] = useState<string>(initialConstellation);
  const [color, setColor] = useState<string>("");
  const [brightness, setBrightness] = useState<string>("");
  const [activeOccasion, setActiveOccasion] = useState<string>("");

  // Handler khi click vào occasion tab
  const handleOccasionSelect = (occasionKey: string, clearConstellation: boolean = true) => {
    setActiveOccasion(occasionKey);
    if (occasionKey && OCCASION_CONFIG[occasionKey]) {
      setConstellation(OCCASION_CONFIG[occasionKey].constellationHint);
    } else if (clearConstellation) {
      setConstellation("");
    }
  };

  // Fetch data
  const { data: stars, error, isLoading } = useSWR<StarItem[]>(
    ["explore", constellation, color, brightness],
    () => api.stars.explore({ constellation, color, brightness, limit: 1000 })
  );

  return (
    <div className="pt-16 min-h-screen bg-space-950 flex flex-col md:flex-row">
      {/* Sidebar Filter */}
      <aside className="w-full md:w-80 border-r border-white/10 bg-space-900/50 backdrop-blur-xl h-auto md:h-[calc(100vh-64px)] overflow-y-auto z-10 hidden md:block">
        <FilterPanel 
          constellation={constellation}
          setConstellation={setConstellation}
          color={color}
          setColor={setColor}
          brightness={brightness}
          setBrightness={setBrightness}
          activeOccasion={activeOccasion}
          handleOccasionSelect={handleOccasionSelect}
        />
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 relative h-auto md:h-[calc(100vh-64px)] overflow-hidden flex flex-col">
        {/* 3D Galaxy View */}
        <div className="absolute inset-0 pointer-events-none opacity-60">
          <Galaxy 
            mouseInteraction={true}
            mouseRepulsion={true}
            density={0.8}
            glowIntensity={0.2}
            rotationSpeed={0.05}
            transparent={true}
          />
        </div>
        
        {/* Mobile Filter Toggle (for later) */}
        <div className="md:hidden p-4 border-b border-white/10">
           <p className="text-gray-400 text-sm">Filters are available on desktop for now.</p>
        </div>

        {/* Results */}
        <div className="relative z-10 flex-1 overflow-y-auto overflow-x-hidden p-6 scroll-smooth">
          <div className="mb-6 flex justify-between items-end">
            <div>
              <h1 className="font-heading text-3xl text-white mb-2">Explore the Galaxy</h1>
              <p className="text-gray-400 text-sm">
                {isLoading ? "Searching catalog..." : `Found ${stars?.length || 0} visible stars`}
              </p>
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="w-8 h-8 text-gold-500 animate-spin" />
            </div>
          ) : error ? (
            <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg">
              Failed to load stars. Please try again.
            </div>
          ) : stars?.length === 0 ? (
            <div className="p-8 text-center border border-white/10 rounded-xl glass-panel">
              <p className="text-gray-400">No stars found matching these criteria.</p>
              <button 
                onClick={() => { setConstellation(""); setColor(""); setBrightness(""); setActiveOccasion(""); }}
                className="mt-4 text-gold-400 hover:text-gold-300 underline text-sm"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {stars?.map(star => (
                <StarCard key={star.id} star={star} />
              ))}
            </div>
          )}
        </div>
      </div>
      
      <AIFloatingButton 
        onApply={(suggestedConstellation) => {
          setConstellation(suggestedConstellation);
        }}
      />
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-space-950 flex items-center justify-center"><Loader2 className="w-8 h-8 text-gold-500 animate-spin" /></div>}>
      <ExploreContent />
    </Suspense>
  );
}
