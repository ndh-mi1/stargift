import Link from "next/link";
import { Sparkles, Globe, ShieldCheck } from "lucide-react";
import Galaxy from "@/components/Galaxy";
import BorderGlow from "@/components/BorderGlow";

export default function Home() {
  return (
    <div className="flex flex-col items-center">
      {/* Hero Section */}
      <section className="relative w-full min-h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Animated Galaxy Background */}
        <div className="absolute inset-0">
          <Galaxy 
            mouseInteraction={true}
            mouseRepulsion={true}
            density={1.2}
            glowIntensity={0.4}
            saturation={0.5}
            hueShift={220}
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-space-950 via-transparent to-transparent"></div>
        
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto mt-16">
          <h2 className="text-gold-500 font-bold tracking-[0.2em] uppercase text-sm mb-6 animate-fade-in">
            A Gift From The Cosmos
          </h2>
          <h1 className="font-heading text-5xl md:text-7xl lg:text-8xl text-white mb-8 leading-tight drop-shadow-2xl animate-fade-in" style={{ animationDelay: '0.2s' }}>
            Name a Star <br/>
            <span className="italic text-transparent bg-clip-text bg-gradient-to-r from-gold-300 via-gold-500 to-gold-700">
              in the Universe
            </span>
          </h1>
          <p className="text-lg md:text-xl text-gray-300 mb-10 max-w-[760px] mx-auto font-light leading-relaxed animate-fade-in text-balance" style={{ animationDelay: '0.4s' }}>
            A timeless and symbolic gift for the ones you love. 
            Claim a real star from the Hipparcos catalog and receive a luxury certificate of naming.
          </p>

          {/* Social proof */}
          <div className="flex flex-wrap items-center justify-center gap-4 md:gap-6 mb-10 animate-fade-in text-sm text-gray-400" style={{ animationDelay: '0.5s' }}>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>118,218 stars available</span>
            <span className="text-white/20 hidden md:block">·</span>
            <span>Official Hipparcos Catalog</span>
            <span className="text-white/20 hidden md:block">·</span>
            <span>Luxury PDF Certificate</span>
          </div>

          <div className="animate-fade-in" style={{ animationDelay: '0.6s' }}>
            <BorderGlow 
              className="!inline-grid group rounded-lg shadow-lg"
              glowColor="40 80 80"
              borderRadius={8}
              glowRadius={20}
              glowIntensity={1.5}
            >
              <Link 
                href="/explore" 
                className="relative inline-flex items-center justify-center gap-3 px-12 py-5 text-lg font-bold bg-gradient-to-r from-gold-500 to-gold-400 text-space-950 rounded-lg group overflow-hidden transition-all duration-300"
              >
                <span className="absolute inset-0 shimmer opacity-0 group-hover:opacity-100 transition-opacity duration-500"></span>
                <Sparkles className="w-5 h-5 relative z-10 group-hover:rotate-12 transition-transform duration-300" />
                <span className="relative z-10">Explore The Galaxy</span>
              </Link>
            </BorderGlow>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="w-full py-24 bg-space-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-heading text-3xl md:text-4xl text-white mb-4">How It Works</h2>
            <div className="h-px w-24 bg-gradient-to-r from-transparent via-gold-500 to-transparent mx-auto"></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {/* Feature 1 */}
            <BorderGlow 
              className="glass-panel p-8 text-center relative group"
              glowColor="40 80 80" 
              backgroundColor="rgba(255, 255, 255, 0.03)"
              borderRadius={16}
              fillOpacity={0}
            >
              <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
              <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-space-800 flex items-center justify-center border border-white/10 group-hover:border-gold-500/50 group-hover:shadow-[0_0_20px_rgba(201,168,76,0.2)] transition-all duration-300">
                <Globe className="w-8 h-8 text-cyan-400" />
              </div>
              <h3 className="font-heading text-xl text-gold-300 mb-4">1. Choose Your Star</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Explore our interactive 3D galaxy to find the perfect star based on color, brightness, and constellation.
              </p>
            </BorderGlow>
            
            {/* Feature 2 */}
            <BorderGlow 
              className="glass-panel p-8 text-center relative group"
              glowColor="40 80 80" 
              backgroundColor="rgba(255, 255, 255, 0.03)"
              borderRadius={16}
              fillOpacity={0}
            >
              <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
              <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-space-800 flex items-center justify-center border border-white/10 group-hover:border-gold-500/50 group-hover:shadow-[0_0_20px_rgba(201,168,76,0.2)] transition-all duration-300">
                <Sparkles className="w-8 h-8 text-gold-400" />
              </div>
              <h3 className="font-heading text-xl text-gold-300 mb-4">2. Personalize It</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Give your star a custom name, add a heartfelt message, and select the theme of your certificate.
              </p>
            </BorderGlow>
            
            {/* Feature 3 */}
            <BorderGlow 
              className="glass-panel p-8 text-center relative group"
              glowColor="40 80 80" 
              backgroundColor="rgba(255, 255, 255, 0.03)"
              borderRadius={16}
              fillOpacity={0}
            >
              <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
              <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-space-800 flex items-center justify-center border border-white/10 group-hover:border-gold-500/50 group-hover:shadow-[0_0_20px_rgba(201,168,76,0.2)] transition-all duration-300">
                <ShieldCheck className="w-8 h-8 text-purple-400" />
              </div>
              <h3 className="font-heading text-xl text-gold-300 mb-4">3. Receive Certificate</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Instantly receive your stunning digital certificate of naming, beautifully designed and ready to be gifted.
              </p>
            </BorderGlow>
          </div>
        </div>
      </section>
      
      {/* CTA Section */}
      <section className="w-full py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-space-900"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-gold-900/20 via-space-900 to-space-950"></div>
        {/* Subtle star field */}
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <Galaxy mouseInteraction={false} density={0.4} />
        </div>
        
        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
          <h2 className="font-heading text-4xl md:text-5xl text-white mb-4">Ready to make history?</h2>
          <p className="text-gray-300 mb-3 text-lg">Join thousands of others who have immortalized their moments in the stars.</p>
          <p className="text-gold-500/70 text-sm mb-10 tracking-widest uppercase">Every star is unique. Every name is forever.</p>
          <BorderGlow
            className="!inline-grid rounded-lg shadow-lg"
            glowColor="40 80 80"
            borderRadius={8}
            glowRadius={20}
            glowIntensity={1.5}
          >
            <Link 
              href="/explore" 
              className="relative inline-flex items-center justify-center gap-3 px-12 py-5 text-lg font-bold bg-space-950 text-gold-400 hover:text-white transition-all rounded-lg group overflow-hidden"
            >
              <span className="absolute inset-0 shimmer opacity-0 group-hover:opacity-100 transition-opacity duration-500"></span>
              <Sparkles className="w-5 h-5 relative z-10 group-hover:rotate-12 transition-transform" />
              <span className="relative z-10">Find A Star Now</span>
            </Link>
          </BorderGlow>
        </div>
      </section>
    </div>
  );
}
