"use client";

import { useState, useEffect } from "react";
import useSWR from "swr";
import { api } from "@/lib/api";
import { CertificateData } from "@/types";
import { STAR_COLORS } from "@/lib/star-utils";
import { Loader2, ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";
import StarDetailSphere from "@/components/StarDetailSphere";
import Galaxy from "@/components/Galaxy";
import ZodiacCanvas from "@/components/zodiac/ZodiacCanvas";

export default function UnboxingPage({ params }: { params: { code: string } }) {
  const { data: cert, error, isLoading } = useSWR<CertificateData>(
    ["certificate", params.code],
    () => api.certificates.getDetail(params.code)
  );

  const [state, setState] = useState<"loading" | "init" | "warp" | "constellation" | "star_reveal" | "text_reveal">("loading");

  useEffect(() => {
    if (isLoading || !cert) return;
    
    // Bắt đầu sequence điện ảnh sau khi dữ liệu đã tải xong
    setState("init");
    
    const t1 = setTimeout(() => setState("warp"), 100);
    const t2 = setTimeout(() => setState("constellation"), 3500); // Sau 3.5s warp
    const t3 = setTimeout(() => setState("star_reveal"), 6000);   // Hiện ngôi sao
    const t4 = setTimeout(() => setState("text_reveal"), 8500);   // Hiện text

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [isLoading, cert]);

  if (isLoading || state === "loading") {
    return (
      <div className="min-h-screen bg-black flex justify-center items-center">
        <Loader2 className="w-12 h-12 text-gold-500 animate-spin" />
      </div>
    );
  }

  if (error || !cert) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center text-center px-4">
        <p className="text-red-400 mb-6">Gift not found or invalid code.</p>
        <Link href="/" className="px-6 py-2 bg-white/10 rounded">Return Home</Link>
      </div>
    );
  }

  const colorConfig = STAR_COLORS[cert.star_color];

  return (
    <div className="w-screen h-screen bg-black overflow-hidden relative font-sans">
      
      {/* PHASE 1: Cinematic Galaxy Background (luôn hiển thị) */}
      <div 
        className={`absolute inset-0 z-0 transition-transform duration-[15000ms] ease-out origin-center
          ${state === "init" ? "scale-100" : "scale-110"}
        `}
      >
        <Galaxy speed={1.2} starSpeed={1.5} density={1.5} disableAnimation={false} transparent={false} hueShift={200} />
      </div>

      {/* PHASE 2: Constellation (Lưới chòm sao hiện ra) */}
      <div 
        className={`absolute inset-0 pointer-events-none transition-opacity duration-[3000ms] ease-out z-10
          ${state === "init" || state === "warp" ? "opacity-0" : ""}
          ${state === "constellation" ? "opacity-100" : ""}
          ${state === "star_reveal" || state === "text_reveal" ? "opacity-30" : ""}
        `}
      >
        {(state !== "init" && state !== "warp") && (
          <ZodiacCanvas 
            constellationId={cert.constellation || "Orion"} 
            highlightStarId={cert.star_id} 
            highlightCustomName={cert.star_name}
            highlightStarColor={cert.star_color}
            unboxingMode={true} 
            hideBackground={true}
          />
        )}
      </div>

      {/* PHASE 3: Star Arrival (Quả cầu Plasma 3D) */}
      <div 
        className={`absolute inset-0 transition-opacity duration-[3000ms] ease-out z-20
          ${state === "init" || state === "warp" || state === "constellation" ? "opacity-0 pointer-events-none" : "opacity-100"}
        `}
      >
        {(state === "star_reveal" || state === "text_reveal") && (
          <StarDetailSphere colorHex={colorConfig.hex} warpIn={true} />
        )}
      </div>

      {/* PHASE 4: Text Reveal (Tên xuất hiện hùng tráng) */}
      <div 
        className={`absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none z-30 transition-all duration-[2000ms] ease-out
          ${state === "text_reveal" ? "opacity-100 translate-y-0" : "opacity-0 translate-y-20"}
        `}
      >
        {/* Gradient nền để làm nổi chữ */}
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black via-black/60 to-transparent"></div>
        
        <div className="relative z-10 mt-auto mb-16 md:mb-24 flex flex-col items-center px-4">
          <Sparkles className="w-6 h-6 text-gold-500 mb-4 animate-pulse" />
          
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-heading text-transparent bg-clip-text bg-gradient-to-r from-gold-300 via-gold-500 to-gold-300 mb-4 drop-shadow-[0_0_20px_rgba(201,168,76,0.6)] tracking-wider">
            {cert.star_name}
          </h1>
          
          <p className="text-lg md:text-2xl text-gray-300 font-light tracking-widest uppercase mb-10 max-w-2xl mx-auto drop-shadow-md">
            has officially joined the STARGIFT Registry
          </p>

          <Link 
            href={`/certificate/${cert.cert_code}`}
            className="pointer-events-auto group px-8 py-4 bg-gold-500 text-black font-bold tracking-widest uppercase rounded-full flex items-center gap-3 shadow-[0_0_20px_rgba(201,168,76,0.5)] hover:shadow-[0_0_40px_rgba(201,168,76,0.8)] hover:bg-gold-400 hover:scale-105 transition-all duration-300"
          >
            View Official Certificate 
            <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
          </Link>
        </div>
      </div>

      {/* Flash overlay trắng mờ giữa các cảnh chuyển */}
      <div 
        className={`absolute inset-0 bg-white pointer-events-none z-50 transition-opacity duration-[1500ms] ease-out mix-blend-screen
          ${state === "constellation" ? "opacity-10" : "opacity-0"}
        `} 
      />

    </div>
  );
}
