"use client";

import useSWR from "swr";
import { api } from "@/lib/api";
import { CertificateData } from "@/types";
import { Loader2, Download, Share2, Award, Map, Calendar, Eye, Star, ArrowLeft } from "lucide-react";
import { STAR_COLORS } from "@/lib/star-utils";
import Link from "next/link";
import Galaxy from "@/components/Galaxy";
import BorderGlow from "@/components/BorderGlow";

export default function CertificatePage({ params }: { params: { code: string } }) {
  const { data: cert, error, isLoading } = useSWR<CertificateData>(
    ["certificate", params.code],
    () => api.certificates.getDetail(params.code)
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-space-950 flex justify-center items-center">
        <Loader2 className="w-12 h-12 text-gold-500 animate-spin" />
      </div>
    );
  }

  if (error || !cert) {
    return (
      <div className="min-h-screen bg-space-950 flex flex-col items-center justify-center text-center px-4">
        <div className="p-8 max-w-md w-full glass-panel border-red-500/20">
          <p className="text-red-400 mb-6">Certificate not found or invalid code.</p>
          <BorderGlow borderRadius={8} glowColor="0 0% 80%" glowIntensity={0.5}>
            <Link href="/" className="px-6 py-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors block w-full text-center">
              Return Home
            </Link>
          </BorderGlow>
        </div>
      </div>
    );
  }

  const colorConfig = STAR_COLORS[cert.star_color];
  const dateStr = new Date(cert.issued_at).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="min-h-screen bg-space-950 pt-24 pb-16 px-4 relative overflow-hidden">
      
      {/* Ethereal Galaxy Background */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <Galaxy />
      </div>

      <div className="max-w-5xl mx-auto relative z-10">
        
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-6 text-sm">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>

        {/* Header Actions */}
        <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
          <div>
            <h1 className="font-heading text-2xl text-white">Registry Record</h1>
            <p className="text-gold-500 font-mono text-sm tracking-widest">{cert.cert_code}</p>
          </div>
          <div className="flex gap-4">
            <BorderGlow borderRadius={8} glowColor="220 20% 50%" glowIntensity={0.6}>
              <button 
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({
                      title: `Star Certificate - ${cert.star_name}`,
                      url: window.location.href
                    });
                  } else {
                    navigator.clipboard.writeText(window.location.href);
                    alert("Link copied to clipboard!");
                  }
                }}
                className="px-4 py-2 h-full bg-space-900 border border-white/10 text-gray-300 rounded-lg hover:text-white hover:border-gold-500/50 transition-colors flex items-center justify-center gap-2"
              >
                <Share2 className="w-4 h-4" /> Share
              </button>
            </BorderGlow>

            <BorderGlow borderRadius={8} glowColor="40 80% 60%" glowIntensity={0.6}>
              <Link 
                href={`/dashboard/star/${cert.cert_code}`}
                className="px-5 py-2 h-full bg-space-900 border border-gold-500/30 text-gold-400 font-bold rounded-lg hover:text-gold-300 hover:bg-gold-500/10 hover:border-gold-500/60 transition-all flex items-center justify-center gap-2"
              >
                <Star className="w-4 h-4" /> View in Sky
              </Link>
            </BorderGlow>
            
            <BorderGlow borderRadius={8} glowColor="40 80% 60%" glowIntensity={1.5}>
              <a 
                href={cert.pdf_url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2 h-full bg-gradient-to-r from-gold-500 to-gold-400 text-space-950 font-bold rounded-lg hover:shadow-[0_0_15px_rgba(201,168,76,0.5)] transition-all flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" /> Download PDF
              </a>
            </BorderGlow>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left: Certificate Preview */}
          <div className="lg:col-span-7 flex flex-col relative pt-4">
            
            {/* Ambient Glow Behind Frame */}
            <div className="absolute inset-0 bg-gold-500/5 blur-[100px] pointer-events-none rounded-full top-10" />
            
            {/* The Premium Frame */}
            <div className="relative w-full p-3 md:p-5 rounded-[24px] bg-gradient-to-b from-space-800 to-[#050508] border border-white/10 shadow-[0_30px_60px_rgba(0,0,0,0.8),inset_0_2px_4px_rgba(255,255,255,0.05)]">
              
              {/* Inner Matting (Passepartout) */}
              <div className="w-full p-2 md:p-3 rounded-xl bg-space-950 border border-gold-500/30 shadow-[inset_0_4px_20px_rgba(0,0,0,0.8)]">
                
                {/* The Certificate Canvas */}
                <div className="w-full aspect-[2752/1536] bg-black rounded-lg overflow-hidden relative shadow-[0_0_20px_rgba(0,0,0,1)]">
                   {/* Scale up the iframe slightly to hide the browser's native PDF viewer padding/borders */}
                   <iframe 
                      src={`${cert.pdf_url}#view=Fit&toolbar=0&navpanes=0&scrollbar=0`} 
                      className="absolute inset-0 w-full h-full border-0 scale-[1.08] origin-center"
                      title="Star Certificate Preview"
                   />
                   
                   {/* Subtle Glass Reflection Overlay */}
                   <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-white/[0.05] via-transparent to-black/40" />
                   <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/[0.03] to-transparent pointer-events-none" />
                </div>
              </div>

              {/* Official Registry Label */}
              <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 z-20">
                <BorderGlow glowColor="201 168 76" glowIntensity={1} borderRadius={4} className="!inline-flex">
                  <div className="px-8 py-1.5 bg-gradient-to-r from-gold-500 via-gold-400 to-gold-500 rounded-sm flex items-center justify-center overflow-hidden relative shadow-lg">
                    <span className="absolute inset-0 shimmer opacity-50"></span>
                    
                    <span className="font-heading text-[10px] md:text-xs tracking-[0.25em] text-space-950 font-bold uppercase relative z-10">
                      Official Registry
                    </span>
                  </div>
                </BorderGlow>
              </div>
            </div>

            <div className="mt-12 text-center pb-2">
              <p className="text-gray-500 text-xs uppercase tracking-widest">If the preview doesn't load on your device, use the Download PDF button above.</p>
            </div>
          </div>

          {/* Right: Registry Details */}
          <div className="lg:col-span-5 space-y-6">
            <div className="glass-card p-6">
              <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-white/10 pb-3 mb-4">
                Star Identity
              </h2>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Designated Name</p>
                  <p className="font-heading text-2xl text-gold-300">{cert.star_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Dedicated To</p>
                  <p className="text-lg text-white">{cert.recipient_name}</p>
                </div>
                {cert.sender_name && (
                  <div>
                    <p className="text-sm text-gray-500">Gifted By</p>
                    <p className="text-lg text-white">{cert.sender_name}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="glass-card p-6">
              <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-white/10 pb-3 mb-4 flex items-center gap-2">
                <Map className="w-4 h-4" /> Astronomical Data
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500">Constellation</p>
                  <p className="text-white">{cert.constellation || "Unknown"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Star Type</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: colorConfig.hex }}></span>
                    <span className="text-white text-sm">{colorConfig.label}</span>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Right Ascension</p>
                  <p className="text-white font-mono text-sm">{cert.ra.toFixed(4)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Declination</p>
                  <p className="text-white font-mono text-sm">{cert.dec.toFixed(4)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Magnitude</p>
                  <p className="text-white font-mono text-sm">{cert.magnitude?.toFixed(2) || "N/A"}</p>
                </div>
              </div>
            </div>

            <div className="glass-card p-6">
              <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-white/10 pb-3 mb-4 flex items-center gap-2">
                <Calendar className="w-4 h-4" /> Registry Info
              </h2>
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-gray-500">Registration Date</p>
                  <p className="text-white">{dateStr}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Theme</p>
                  <p className="text-white capitalize">{cert.theme_name}</p>
                </div>
              </div>
            </div>
            
            <BorderGlow borderRadius={8} glowColor="40 80% 60%" glowIntensity={1.2}>
              <Link 
                href={`/star/${cert.star_id}`}
                className="w-full py-3 bg-space-900 border border-gold-500/50 text-gold-400 font-bold rounded-lg flex items-center justify-center gap-2 hover:bg-gold-500/10 transition-all"
              >
                <Eye className="w-5 h-5" /> View in 3D Galaxy
              </Link>
            </BorderGlow>

            <BorderGlow borderRadius={8} glowColor="220 80% 60%" glowIntensity={0.8}>
              <Link 
                href={`/unboxing/${cert.cert_code}`}
                className="w-full py-3 bg-space-900 border border-purple-500/40 text-purple-300 font-bold rounded-lg flex items-center justify-center gap-2 hover:bg-purple-500/10 transition-all"
              >
                <Award className="w-5 h-5" /> Replay Unboxing
              </Link>
            </BorderGlow>
          </div>

        </div>
      </div>
    </div>
  );
}
