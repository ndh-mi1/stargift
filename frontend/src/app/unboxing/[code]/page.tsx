"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import useSWR from "swr";
import { api } from "@/lib/api";
import { CertificateData } from "@/types";
import { STAR_COLORS } from "@/lib/star-utils";
import { Loader2, ArrowRight, Play, RotateCcw, FastForward, ArrowLeft } from "lucide-react";
import Link from "next/link";
import StarDetailSphere from "@/components/StarDetailSphere";
import Galaxy from "@/components/Galaxy";
import ZodiacCanvas from "@/components/zodiac/ZodiacCanvas";
import { useSFX } from "@/hooks/useSFX";

// Timeline constants in milliseconds
const PHASES = {
  warp: 0,
  constellation: 2500, // Shorter than before
  star_reveal: 5500,
  text_reveal: 8000,
};

type UnboxingState = "loading" | "consent" | "warp" | "constellation" | "star_reveal" | "text_reveal";

export default function UnboxingPage({ params }: { params: { code: string } }) {
  const { data: cert, error, isLoading } = useSWR<CertificateData>(
    ["certificate", params.code],
    () => api.certificates.getDetail(params.code)
  );

  const [state, setState] = useState<UnboxingState>("loading");
  const timersRef = useRef<NodeJS.Timeout[]>([]);
  const isSkippedRef = useRef(false);
  const { playWarp, playChime, playIgnite } = useSFX();

  // Clean up timers
  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return clearAllTimers;
  }, [clearAllTimers]);

  useEffect(() => {
    if (!isLoading && cert) {
      setState("consent"); // Require interaction for audio policy
    }
  }, [isLoading, cert]);

  const startSequence = () => {
    setState("warp");
    isSkippedRef.current = false;
    
    // SFX: Play Warp
    playWarp(); // Optional SFX integration point

    const t1 = setTimeout(() => {
      if (!isSkippedRef.current) {
        setState("constellation");
        playChime();
      }
    }, PHASES.constellation);

    const t2 = setTimeout(() => {
      if (!isSkippedRef.current) {
        setState("star_reveal");
        playIgnite();
      }
    }, PHASES.star_reveal);

    const t3 = setTimeout(() => {
      if (!isSkippedRef.current) {
        setState("text_reveal");
      }
    }, PHASES.text_reveal);

    timersRef.current = [t1, t2, t3];
  };

  const skipSequence = () => {
    isSkippedRef.current = true;
    clearAllTimers();
    setState("text_reveal");
  };

  const replaySequence = () => {
    clearAllTimers();
    startSequence();
  };

  if (isLoading || state === "loading") {
    return (
      <div className="min-h-screen bg-[#020205] flex justify-center items-center">
        <Loader2 className="w-12 h-12 text-gold-500 animate-spin" />
      </div>
    );
  }

  if (error || !cert) {
    return (
      <div className="min-h-screen bg-[#020205] flex flex-col items-center justify-center text-center px-4">
        <p className="text-red-400 mb-6">Gift not found or invalid code.</p>
        <Link href="/" className="px-6 py-2 border border-white/20 text-white rounded hover:bg-white/5 transition-colors tracking-widest uppercase text-sm">
          Return Home
        </Link>
      </div>
    );
  }

  const colorConfig = STAR_COLORS[cert.star_color];

  // Helper flags for rendering optimization
  const showGalaxy = state !== "consent";
  const galaxyActive = state === "warp" || state === "constellation";
  const showConstellation = state === "constellation" || state === "star_reveal" || state === "text_reveal";
  const constellationActive = state === "constellation"; // Stop R3F loop when not moving much
  const showStar = state === "star_reveal" || state === "text_reveal";
  const starActive = showStar;

  return (
    <div className="w-screen h-screen bg-[#020205] overflow-hidden relative font-sans text-white">
      
      {/* ── CONSENT SCREEN ── */}
      {state === "consent" && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm">
          <button 
            onClick={startSequence}
            className="group flex flex-col items-center gap-6 p-12 transition-all hover:scale-105"
            aria-label="Begin unboxing"
          >
            <div className="w-20 h-20 rounded-full border-2 border-gold-500/30 flex items-center justify-center bg-gold-500/10 group-hover:bg-gold-500/20 group-hover:border-gold-500/60 shadow-[0_0_30px_rgba(201,168,76,0.2)] group-hover:shadow-[0_0_50px_rgba(201,168,76,0.4)] transition-all">
              <Play className="w-8 h-8 text-gold-400 ml-1" fill="currentColor" />
            </div>
            <p className="font-heading text-gold-300 tracking-[0.3em] uppercase text-sm drop-shadow-md">
              Reveal Your Destiny
            </p>
          </button>
        </div>
      )}

      {/* ── RETURN BUTTON ── */}
      {showGalaxy && (
        <Link
          href="/dashboard"
          className="absolute top-8 left-8 z-50 flex items-center gap-2 text-white/50 hover:text-white transition-colors uppercase tracking-[0.2em] text-xs font-semibold backdrop-blur-md px-4 py-2 rounded-full border border-white/10 hover:border-white/30"
          aria-label="Return to Dashboard"
        >
          <ArrowLeft className="w-3 h-3" /> Dashboard
        </Link>
      )}

      {/* ── SKIP INTRO / REPLAY CONTROLS ── */}
      {(state === "warp" || state === "constellation" || state === "star_reveal") && (
        <button 
          onClick={skipSequence}
          className="absolute top-24 right-8 z-50 flex items-center gap-2 text-white/50 hover:text-white transition-colors uppercase tracking-[0.2em] text-xs font-semibold backdrop-blur-md px-4 py-2 rounded-full border border-white/10 hover:border-white/30"
          aria-label="Skip introduction"
        >
          Skip Intro <FastForward className="w-3 h-3" />
        </button>
      )}

      {state === "text_reveal" && (
        <button 
          onClick={replaySequence}
          className="absolute top-24 right-8 z-50 flex items-center gap-2 text-white/50 hover:text-white transition-colors uppercase tracking-[0.2em] text-xs font-semibold backdrop-blur-md px-4 py-2 rounded-full border border-white/10 hover:border-white/30"
          aria-label="Replay sequence"
        >
          Replay <RotateCcw className="w-3 h-3" />
        </button>
      )}

      {/* ── PHASE 1: GALAXY (Render immediately but control activity) ── */}
      <div 
        className={`absolute inset-0 z-0 transition-transform duration-[8000ms] ease-out origin-center
          ${state === "consent" ? "scale-100 opacity-30" : "scale-110 opacity-100"}
          ${!galaxyActive ? "opacity-20" : ""}
        `}
      >
        <Galaxy speed={1.2} starSpeed={1.5} density={1.5} disableAnimation={false} transparent={false} hueShift={200} active={galaxyActive} />
      </div>

      {/* ── PHASE 2: CONSTELLATION ── */}
      <div 
        className={`absolute inset-0 pointer-events-none transition-opacity duration-[2000ms] ease-out z-10
          ${showConstellation ? (state === "constellation" ? "opacity-100" : "opacity-30") : "opacity-0"}
        `}
      >
        <ZodiacCanvas 
          constellationId={cert.constellation || "Orion"} 
          highlightStarId={cert.star_id} 
          highlightCustomName={cert.star_name}
          highlightStarColor={cert.star_color}
          unboxingMode={true} 
          hideBackground={true}
          active={constellationActive}
        />
      </div>

      {/* ── PHASE 3: PLASMA STAR ── */}
      <div 
        className={`absolute inset-0 transition-opacity duration-[2000ms] ease-out z-20 pointer-events-none
          ${showStar ? "opacity-100 pointer-events-auto" : "opacity-0"}
        `}
      >
        <StarDetailSphere colorHex={colorConfig.hex} warpIn={true} active={starActive} />
      </div>

      {/* ── PHASE 4: ELEGANT TEXT REVEAL (LOWER-THIRD) ── */}
      <div 
        className={`absolute inset-0 pointer-events-none z-30 transition-all duration-[1500ms] ease-out flex items-end pb-12 md:pb-16
          ${state === "text_reveal" ? "opacity-100" : "opacity-0"}
        `}
      >
        {/* Cinematic atmospheric gradient block at the bottom */}
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#020205] via-[#020205]/80 to-transparent pointer-events-none"></div>
        
        <div className="relative w-full max-w-7xl mx-auto px-6 md:px-12 flex flex-col md:flex-row md:items-end justify-between gap-8 z-10 pointer-events-auto">
          
          {/* Left Block: Star Info */}
          <div className="flex-1 transform transition-all duration-[1500ms] delay-300 ease-out translate-y-0"
               style={{ transform: state === "text_reveal" ? "translateY(0)" : "translateY(20px)" }}
          >
            <div className="flex items-center gap-3 mb-2 opacity-80">
              <div className="w-8 h-[1px] bg-gold-500"></div>
              <p className="font-mono text-gold-400 text-[10px] tracking-[0.3em] uppercase">
                Official Registry
              </p>
            </div>
            
            <h1 className="font-heading text-4xl md:text-5xl lg:text-7xl font-light text-white mb-3 drop-shadow-[0_2px_20px_rgba(255,255,255,0.2)]">
              {cert.star_name}
            </h1>
            
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 font-mono text-xs text-white/50 uppercase tracking-widest">
              <span>HIP {cert.star_id}</span>
              <span className="hidden sm:inline text-white/20">•</span>
              <span>{cert.constellation}</span>
              <span className="hidden sm:inline text-white/20">•</span>
              <span>Dedicated to {cert.recipient_name}</span>
            </div>
          </div>

          {/* Right Block: CTA */}
          <div className="flex-shrink-0 transform transition-all duration-[1500ms] delay-700 ease-out translate-y-0"
               style={{ transform: state === "text_reveal" ? "translateY(0)" : "translateY(20px)" }}
          >
            <Link 
              href={`/certificate/${cert.cert_code}`}
              className="group relative px-8 py-4 bg-transparent text-white font-mono tracking-widest uppercase text-xs flex items-center gap-3 border border-white/20 hover:border-gold-500 transition-all duration-500 overflow-hidden"
            >
              <div className="absolute inset-0 bg-gold-500/10 -translate-x-full group-hover:translate-x-0 transition-transform duration-500 ease-out"></div>
              <span className="relative z-10 text-white group-hover:text-gold-400 transition-colors">Access Record</span>
              <ArrowRight className="w-4 h-4 relative z-10 text-white/50 group-hover:text-gold-400 group-hover:translate-x-1 transition-all" />
            </Link>
          </div>
          
        </div>
      </div>

      {/* ── TRANSITION FLASHES ── */}
      <div 
        className={`absolute inset-0 bg-gold-400 pointer-events-none z-50 transition-opacity duration-1000 ease-out mix-blend-screen
          ${state === "constellation" ? "opacity-10" : "opacity-0"}
        `} 
      />
      <div 
        className={`absolute inset-0 bg-white pointer-events-none z-50 transition-opacity duration-1000 ease-out mix-blend-overlay
          ${state === "star_reveal" ? "opacity-20" : "opacity-0"}
        `} 
      />

    </div>
  );
}
