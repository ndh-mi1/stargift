"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import useSWR from "swr";
import { api } from "@/lib/api";
import { CertificateData, OrderResponse } from "@/types";
import { Loader2, ArrowLeft, Star, Share2 } from "lucide-react";
import Link from "next/link";
import ZodiacCanvas from "@/components/zodiac/ZodiacCanvas";
import ShareButton from "@/components/ui/ShareButton";

export default function MyStarConstellationPage() {
  const params = useParams();
  const router = useRouter();
  const code = params.code as string;

  const { data: cert, error, isLoading } = useSWR<CertificateData>(
    ["certificate", code],
    () => api.certificates.getDetail(code)
  );

  const { data: myOrders } = useSWR<OrderResponse[]>(
    "myOrders",
    () => api.orders.getMyOrders()
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-space-950 flex flex-col justify-center items-center">
        <Loader2 className="w-12 h-12 text-gold-500 animate-spin mb-4" />
        <p className="text-gold-400 font-heading tracking-widest text-sm uppercase">Locating your star in the galaxy...</p>
      </div>
    );
  }

  if (error || !cert) {
    return (
      <div className="min-h-screen bg-space-950 flex flex-col items-center justify-center text-center px-4">
        <p className="text-red-400 mb-6 font-mono">ERR_STAR_NOT_FOUND</p>
        <h2 className="text-2xl text-white mb-6">Could not locate this star registry.</h2>
        <Link href="/dashboard" className="px-6 py-2 bg-white/10 text-white rounded hover:bg-white/20 transition-colors">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="w-screen h-screen bg-space-950 overflow-hidden relative font-sans">
      
      {/* 3D Canvas Background */}
      <div className="absolute inset-0">
        <ZodiacCanvas 
          constellationId={cert.constellation || "Orion"} 
          highlightStarId={cert.star_id}
          highlightCustomName={cert.star_name}
          highlightStarColor={cert.star_color}
          ownedStars={myOrders}
        />
      </div>

      {/* UI Overlay */}
      <div className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between p-6 md:p-8">
        
        {/* Top Bar */}
        <div className="flex justify-between items-start pointer-events-auto">
          <button 
            onClick={() => router.push('/dashboard')}
            className="flex items-center gap-2 px-4 py-2 bg-black/40 backdrop-blur-md border border-white/10 text-white hover:text-gold-300 hover:border-gold-500/30 rounded-full transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm font-medium">Back to Dashboard</span>
          </button>

          <ShareButton 
            url={`${typeof window !== 'undefined' ? window.location.origin : ''}/certificate/${code}`}
            title={`Check out my official star: ${cert.star_name} in the ${cert.constellation} constellation!`}
          />
        </div>

        {/* Bottom Details Panel */}
        <div className="w-full max-w-sm pointer-events-auto">
          <div className="bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl p-5 shadow-[0_0_40px_rgba(0,0,0,0.8)]">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-full bg-gold-500/20 border border-gold-500/50 flex items-center justify-center shadow-[0_0_15px_rgba(201,168,76,0.4)]">
                <Star className="w-4 h-4 text-gold-400" fill="currentColor" />
              </div>
              <div>
                <h1 className="font-heading text-xl text-white drop-shadow-md">{cert.star_name}</h1>
                <p className="text-gold-400 text-[10px] font-mono tracking-widest uppercase">Official Registry</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-5 border-t border-white/10 pt-5">
              <div>
                <p className="text-gray-500 text-[10px] uppercase tracking-wider mb-0.5">Constellation</p>
                <p className="text-gray-200 text-sm font-medium">{cert.constellation}</p>
              </div>
              <div>
                <p className="text-gray-500 text-[10px] uppercase tracking-wider mb-0.5">Star ID</p>
                <p className="text-gray-200 font-mono text-sm">HIP {cert.star_id}</p>
              </div>
              <div>
                <p className="text-gray-500 text-[10px] uppercase tracking-wider mb-0.5">Dedicated To</p>
                <p className="text-gray-200 text-sm font-medium">{cert.recipient_name}</p>
              </div>
              {cert.sender_name && (
                <div>
                  <p className="text-gray-500 text-[10px] uppercase tracking-wider mb-0.5">Gifted By</p>
                  <p className="text-gray-200 text-sm font-medium">{cert.sender_name}</p>
                </div>
              )}
            </div>

            <Link
              href={`/certificate/${code}`}
              className="mt-5 w-full py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-medium text-sm rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              View Official Certificate
            </Link>
          </div>
        </div>

      </div>

      {/* Instructions Overlay */}
      <div className="absolute bottom-8 left-0 w-full z-10 pointer-events-none hidden lg:flex justify-center">
        <div className="bg-space-950/80 backdrop-blur-md border border-white/10 text-gray-400 text-[10px] uppercase tracking-widest px-6 py-3 rounded-full flex gap-6 shadow-[0_0_20px_rgba(0,0,0,0.5)]">
          <span><strong className="text-white">Left Click</strong> Rotate</span>
          <span><strong className="text-white">Right Click</strong> Pan</span>
          <span><strong className="text-white">Scroll</strong> Zoom</span>
        </div>
      </div>

    </div>
  );
}
