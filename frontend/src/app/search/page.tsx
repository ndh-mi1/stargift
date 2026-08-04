import Link from "next/link";
import { Search, Telescope } from "lucide-react";

export const metadata = {
  title: "Find My Star | Stargift",
  description: "Look up your registered star in our database.",
};

export default function SearchPage() {
  return (
    <div className="min-h-screen pt-32 pb-20 px-6 flex flex-col items-center justify-center">
      <div className="max-w-xl w-full text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white/5 border border-white/10 mb-8">
          <Telescope className="w-10 h-10 text-gold-400" />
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
    </div>
  );
}
