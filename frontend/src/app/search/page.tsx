import Link from "next/link";
import { Search, Compass } from "lucide-react";
import Galaxy from "@/components/Galaxy";
import BorderGlow from "@/components/BorderGlow";

export const metadata = {
  title: "Find My Star | Stargift",
  description: "Look up your registered star in our database.",
};

export default function SearchPage() {
  return (
    <div className="min-h-screen bg-space-950 relative flex flex-col overflow-hidden text-gray-300 pt-32 pb-24">
      <div className="absolute inset-0 z-0">
        <Galaxy mouseInteraction={false} density={0.5} />
      </div>
      <div className="absolute inset-0 bg-space-950/70 backdrop-blur-sm z-0"></div>
      
      <div className="relative z-10 max-w-2xl mx-auto px-6 w-full flex-1 flex flex-col justify-center">
        <BorderGlow
          className="glass-panel w-full"
          glowColor="40 80 80"
          backgroundColor="rgba(5, 11, 24, 0.6)"
          borderRadius={24}
        >
          <div className="p-8 md:p-12 relative overflow-hidden flex flex-col items-center text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white/5 border border-white/10 mb-8">
          <Compass className="w-10 h-10 text-gold-400" />
        </div>
        
        <h1 className="text-3xl md:text-5xl font-bold text-white mb-6">
          Find Your Star
        </h1>
        <p className="text-gray-400 mb-12 leading-relaxed">
          The public star lookup feature is currently undergoing maintenance. 
          Soon, you will be able to search for any registered star using its unique certificate code.
        </p>

        <div className="relative max-w-md mx-auto opacity-50 cursor-not-allowed">
          <input 
            type="text" 
            placeholder="Enter your star certificate code..." 
            className="w-full bg-white/5 border border-white/10 rounded-full py-4 pl-6 pr-16 text-white outline-none pointer-events-none"
            disabled
          />
          <button 
            className="absolute right-2 top-2 bottom-2 w-12 flex items-center justify-center bg-gold-500 rounded-full text-space-950 pointer-events-none"
            disabled
          >
            <Search className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10">
          <p className="text-sm text-gray-500 mb-4">In the meantime, you can still view your star by logging into your dashboard.</p>
          <Link href="/dashboard" className="text-gold-400 hover:text-gold-300 font-medium text-sm transition-colors">
            Go to Dashboard &rarr;
          </Link>
        </div>
          </div>
        </BorderGlow>
      </div>
    </div>
  );
}
