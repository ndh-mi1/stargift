import Link from "next/link";
import { StarItem } from "@/types";
import { STAR_COLORS, STAR_BRIGHTNESS } from "@/lib/star-utils";
import { Sparkles } from "lucide-react";
import BorderGlow from "@/components/BorderGlow";

interface StarCardProps {
  star: StarItem;
}

export default function StarCard({ star }: StarCardProps) {
  const colorConfig = STAR_COLORS[star.color];
  const brightnessConfig = STAR_BRIGHTNESS[star.brightness];

  return (
    <BorderGlow
      className="glass-card group h-full cursor-pointer"
      glowColor="40 80 80"
      backgroundColor="rgba(255, 255, 255, 0.03)"
      borderRadius={16}
      fillOpacity={0}
    >
      <Link 
        href={`/star/${star.id}`}
        className="p-5 flex flex-col h-full relative overflow-hidden block"
      >
        {/* Background glow effect based on star color */}
        <div 
          className="absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-10 group-hover:opacity-20 transition-opacity duration-500 pointer-events-none"
        style={{ backgroundColor: colorConfig.hex }}
      ></div>

      <div className="flex justify-between items-start mb-4 relative z-10">
        <div>
          <h3 className="font-heading text-lg text-white group-hover:text-gold-400 transition-colors">
            HIP {star.id}
          </h3>
          <p className="text-xs text-gray-400">
            {star.constellation || "Unknown Constellation"}
          </p>
        </div>
        <div className="text-right">
          <p className="font-bold text-gold-300">{star.base_price.toLocaleString()} VND</p>
        </div>
      </div>

      {/* Star Illustration */}
      <div className="flex-1 flex items-center justify-center my-2 py-4 relative z-0">
        <div className="relative w-20 h-20 flex items-center justify-center group-hover:scale-110 transition-transform duration-700">
           {/* Core */}
           <div className="w-1.5 h-1.5 rounded-full bg-white z-10" style={{ boxShadow: `0 0 15px 4px ${colorConfig.hex}` }}></div>
           
           {/* Cross rays */}
           <div className="absolute w-full h-[1px] opacity-60 group-hover:w-[120%] transition-all duration-700" style={{ background: `linear-gradient(90deg, transparent 0%, ${colorConfig.hex} 50%, transparent 100%)` }}></div>
           <div className="absolute h-full w-[1px] opacity-60 group-hover:h-[120%] transition-all duration-700" style={{ background: `linear-gradient(180deg, transparent 0%, ${colorConfig.hex} 50%, transparent 100%)` }}></div>
           
           {/* Diagonal small rays */}
           <div className="absolute w-8 h-[1px] opacity-40 rotate-45" style={{ background: `linear-gradient(90deg, transparent 0%, ${colorConfig.hex} 50%, transparent 100%)` }}></div>
           <div className="absolute w-8 h-[1px] opacity-40 -rotate-45" style={{ background: `linear-gradient(90deg, transparent 0%, ${colorConfig.hex} 50%, transparent 100%)` }}></div>

           {/* Soft pulse glow */}
           <div className="absolute w-12 h-12 rounded-full blur-lg opacity-30 animate-pulse-slow" style={{ backgroundColor: colorConfig.hex }}></div>
        </div>
      </div>

      <div className="mt-auto pt-4 space-y-2 relative z-10">
        {/* Badges */}
        <div className="flex flex-wrap gap-2">
          <span 
            className="inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs border bg-opacity-10 backdrop-blur-sm"
            style={{ 
              borderColor: `${colorConfig.hex}40`, 
              color: colorConfig.hex,
              backgroundColor: `${colorConfig.hex}10` 
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: colorConfig.hex, boxShadow: `0 0 4px ${colorConfig.hex}` }}></span>
            {colorConfig.label}
          </span>
          
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs border border-white/10 text-gray-300 bg-white/5">
            <Sparkles className="w-3 h-3 opacity-70" />
            {brightnessConfig.label}
          </span>
        </div>
      </div>
      
      {/* View Detail Overlay */}
      <div className="absolute inset-0 bg-space-950/80 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
        <span className="px-6 py-2 bg-gradient-to-r from-gold-500 to-gold-400 text-space-950 font-bold rounded shadow-[0_0_15px_rgba(201,168,76,0.5)] transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
          View Detail
        </span>
      </div>
      </Link>
    </BorderGlow>
  );
}
