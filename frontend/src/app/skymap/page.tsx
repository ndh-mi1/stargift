import SkyMapCanvas from "@/components/SkyMapCanvas";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import FullscreenButton from "@/components/ui/FullscreenButton";

export const metadata = {
  title: "STARGIFT - Interactive 3D Sky Map",
  description: "Explore the galaxy and find your named stars.",
};

export default function SkyMapPage() {
  return (
    <div className="w-screen h-screen bg-space-950 overflow-hidden relative">
      {/* 3D Canvas */}
      <div className="absolute inset-0">
        <SkyMapCanvas />
      </div>

      {/* UI Overlay */}
      <div className="absolute top-0 left-0 w-full p-4 flex justify-between items-center pointer-events-none z-10">
        <Link 
          href="/explore" 
          className="pointer-events-auto inline-flex items-center gap-2 px-4 py-2 bg-black/40 backdrop-blur-md border border-white/10 rounded-full text-sm text-gray-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Catalog
        </Link>
        
        <div className="pointer-events-auto flex items-center gap-4">
          <div className="px-4 py-2 bg-black/40 backdrop-blur-md border border-white/10 rounded-full text-sm">
            <span className="w-2 h-2 inline-block rounded-full bg-gold-400 mr-2"></span>
            <span className="text-gray-300">Named Stars</span>
          </div>
          <div className="px-4 py-2 bg-black/40 backdrop-blur-md border border-white/10 rounded-full text-sm">
            <span className="w-2 h-2 inline-block rounded-full bg-white mr-2"></span>
            <span className="text-gray-300">Available Stars</span>
          </div>
        </div>
      </div>
      
      {/* Bottom UI */}
      <div className="absolute bottom-6 right-6 pointer-events-none z-10">
        <FullscreenButton />
      </div>
    </div>
  );
}
