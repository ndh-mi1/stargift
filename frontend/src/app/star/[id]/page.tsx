"use client";

import { useState } from "react";
import useSWR from "swr";
import { api } from "@/lib/api";
import { StarDetail } from "@/types";
import { STAR_COLORS, STAR_BRIGHTNESS } from "@/lib/star-utils";
import { Loader2, ArrowLeft, ArrowRight, ShieldCheck, Sparkles, Map } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import StarDetailSphere from "@/components/StarDetailSphere";
import BorderGlow from "@/components/BorderGlow";

export default function StarDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { user } = useAuth();
  const { data: star, error, isLoading } = useSWR<StarDetail>(
    ["starDetail", params.id],
    () => api.stars.getDetail(parseInt(params.id))
  );

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 bg-space-950 flex justify-center items-center">
        <Loader2 className="w-12 h-12 text-gold-500 animate-spin" />
      </div>
    );
  }

  if (error || !star) {
    return (
      <div className="min-h-screen pt-24 bg-space-950 flex flex-col items-center justify-center text-center px-4">
        <div className="p-8 max-w-md w-full glass-panel border-red-500/20">
          <p className="text-red-400 mb-6">Error loading star data. It may not exist or the server is down.</p>
          <button onClick={() => router.push("/explore")} className="px-6 py-2 bg-white/10 rounded hover:bg-white/20 transition-colors">
            Back to Explore
          </button>
        </div>
      </div>
    );
  }

  const colorConfig = STAR_COLORS[star.color];
  const brightnessConfig = STAR_BRIGHTNESS[star.brightness];
  
  const isAvailable = star.status === "AVAILABLE";

  return (
    <div className="min-h-screen bg-space-950 pt-20">
      {/* Back button */}
      <div className="max-w-7xl mx-auto px-4 py-4">
        <Link href="/explore" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm">
          <ArrowLeft className="w-4 h-4" />
          Back to Catalog
        </Link>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-2 gap-12">
        
        {/* Left Column: 3D Preview */}
        <div className="relative aspect-square w-full rounded-2xl overflow-hidden glass-panel border-gold-500/20 flex flex-col items-center justify-center bg-black/40">
          <StarDetailSphere colorHex={colorConfig.hex} />
        </div>

        {/* Right Column: Star Details */}
        <div className="flex flex-col justify-center">
          <div className="mb-4 inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold border border-gold-500/30 text-gold-300 bg-gold-500/10">
             <ShieldCheck className="w-4 h-4" />
             Official Hipparcos Data
          </div>
          
          <h1 className="font-heading text-4xl md:text-5xl text-white mb-2">
            HIP {star.id}
          </h1>
          <p className="text-xl text-gray-400 mb-8 font-light">
            In the constellation of <span className="text-white font-normal">{star.constellation || "Unknown"}</span>
          </p>

          <div className="grid grid-cols-2 gap-4 mb-10">
            {/* Properties */}
            <div className="glass-card p-4">
              <div className="flex items-center gap-2 text-gray-400 mb-2">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colorConfig.hex }}></div>
                <span className="text-xs uppercase tracking-wider">Star Type</span>
              </div>
              <p className="text-lg text-white">{colorConfig.label}</p>
              <p className="text-xs text-gray-500 mt-1">{colorConfig.description}</p>
            </div>
            
            <div className="glass-card p-4">
              <div className="flex items-center gap-2 text-gray-400 mb-2">
                <Sparkles className="w-3 h-3" />
                <span className="text-xs uppercase tracking-wider">Brightness</span>
              </div>
              <p className="text-lg text-white">{brightnessConfig.label}</p>
              <p className="text-xs text-gray-500 mt-1">{brightnessConfig.description}</p>
            </div>

            <div className="glass-card p-4">
              <div className="flex items-center gap-2 text-gray-400 mb-2">
                <Map className="w-3 h-3" />
                <span className="text-xs uppercase tracking-wider">Coordinates</span>
              </div>
              <p className="text-white text-sm font-mono">
                RA: {star.ra.toFixed(4)}<br/>
                DEC: {star.dec.toFixed(4)}
              </p>
            </div>

            <div className="glass-card p-4">
              <div className="flex items-center gap-2 text-gray-400 mb-2">
                <span className="text-xs uppercase tracking-wider">Status</span>
              </div>
              <p className={`text-lg font-bold ${isAvailable ? 'text-green-400' : 'text-red-400'}`}>
                {isAvailable ? "Available" : star.status}
              </p>
            </div>
          </div>

          <div className="p-6 bg-space-900 border border-white/10 rounded-xl mb-8 flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-1">Naming Fee</p>
              <p className="text-3xl font-bold text-gold-400">{star.base_price.toLocaleString()} VND</p>
            </div>
            {isAvailable ? (
              <BorderGlow borderRadius={4} glowColor="40 80% 60%" glowIntensity={1.5} className="flex">
                <Link
                  href={user ? `/checkout?star_id=${star.id}` : `/auth?redirect=/checkout?star_id=${star.id}`}
                  className="px-8 py-4 bg-gradient-to-r from-gold-500 to-gold-400 text-space-950 font-bold rounded flex items-center gap-2 hover:shadow-[0_0_20px_rgba(201,168,76,0.5)] transition-all"
                >
                  Name This Star <ArrowRight className="w-5 h-5" />
                </Link>
              </BorderGlow>
            ) : (
              <button disabled className="px-8 py-4 bg-gray-800 text-gray-500 font-bold rounded cursor-not-allowed border border-gray-700">
                Not Available
              </button>
            )}
          </div>
          
          <p className="text-xs text-gray-500 text-center">
            Includes luxury PDF certificate, 3D star viewer access, and permanent registry entry.
          </p>

        </div>
      </div>
    </div>
  );
}
