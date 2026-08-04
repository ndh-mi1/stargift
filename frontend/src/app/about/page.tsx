import Link from "next/link";
import { Sparkles, Telescope, Globe } from "lucide-react";

export const metadata = {
  title: "Our Story | Stargift",
  description: "The story behind Stargift - Bringing the cosmos closer to you.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen pt-32 pb-20 px-6">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 text-center">
          Our <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold-400 to-gold-600">Story</span>
        </h1>
        
        <div className="prose prose-invert prose-gold max-w-none space-y-8 mt-12">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-8 backdrop-blur-sm text-center">
            <Telescope className="w-12 h-12 text-gold-400 mx-auto mb-4" />
            <p className="text-gray-300 text-lg leading-relaxed">
              Stargift was born out of a simple idea: the universe is vast, beautiful, and meant to be shared. We wanted to create a meaningful way for people to connect their most precious memories, milestones, and loved ones to the timeless wonder of the night sky.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
              <Sparkles className="w-8 h-8 text-gold-400 mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">A Symbolic Connection</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                While we cannot physically own a star, we can own the feeling it brings. Our service provides a symbolic registration, offering a unique and emotional gift experience that transcends traditional presents.
              </p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
              <Globe className="w-8 h-8 text-gold-400 mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">Global Registry</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                We maintain an independent, secure database of all named stars. Every dedication is permanently recorded in our system, complete with a unique certificate and a digital view of your star's constellation.
              </p>
            </div>
          </div>

          <div className="text-center mt-12">
            <p className="text-gray-400 mb-6">Ready to dedicate a piece of the cosmos?</p>
            <Link href="/explore" className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white text-space-950 font-bold hover:bg-gold-400 transition-colors">
              Explore the Galaxy
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
