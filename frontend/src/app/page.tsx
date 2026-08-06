import Link from "next/link";
import { Sparkles, Globe, ShieldCheck } from "lucide-react";
import dynamic from "next/dynamic";
import AIFloatingButton from "@/components/explore/AIFloatingButton";
import Galaxy from "@/components/Galaxy";
import BorderGlow from "@/components/BorderGlow";
import Image from "next/image";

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

      {/* Premium Certificate Preview Section */}
      <section className="w-full py-24 bg-[#050508] relative overflow-hidden">
        {/* Subtle glowing orb */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gold-900/10 rounded-full blur-[120px] pointer-events-none"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="order-2 lg:order-1 relative">
              <BorderGlow borderRadius={24} glowColor="201 168 76" glowIntensity={0.8} className="p-1">
                <div className="relative rounded-[20px] overflow-hidden bg-space-900 shadow-2xl">
                  <Image 
                    src="/images/premium-cert.jpg" 
                    alt="Luxurious Star Naming Certificate" 
                    width={800} 
                    height={800} 
                    className="w-full h-auto object-cover hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none"></div>
                </div>
              </BorderGlow>
            </div>
            
            <div className="order-1 lg:order-2">
              <h2 className="text-gold-500 font-bold tracking-[0.2em] uppercase text-sm mb-4">A Gift To Remember</h2>
              <h3 className="font-heading text-3xl md:text-5xl text-white mb-6 leading-tight">
                The Official Registry <br/>
                <span className="italic text-gray-400">Certificate</span>
              </h3>
              <p className="text-gray-300 mb-8 leading-relaxed text-lg">
                Every star you name comes with a stunning, high-resolution digital certificate. Designed with elegance and astronomical accuracy, it includes the exact coordinates, constellation data, and your personal dedication message.
              </p>
              
              <ul className="space-y-4 mb-10 text-gray-400">
                <li className="flex items-center gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-gold-500"></span>
                  Print-ready at maximum quality (300 DPI)
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-gold-500"></span>
                  Permanent QR code linking to the interactive 3D registry
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-gold-500"></span>
                  Choose between Gold, Midnight Blue, or Royal Purple themes
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="w-full py-24 bg-space-950 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-heading text-3xl md:text-4xl text-white mb-4">Stories from the Stars</h2>
            <div className="h-px w-24 bg-gradient-to-r from-transparent via-purple-500 to-transparent mx-auto"></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Review 1 */}
            <BorderGlow borderRadius={16} glowColor="120 40 180" glowIntensity={0.5} className="glass-panel p-8 text-left h-full flex flex-col">
              <div className="flex text-gold-400 mb-4">
                {[1,2,3,4,5].map(i => <Sparkles key={i} className="w-4 h-4 fill-current mr-1" />)}
              </div>
              <p className="text-gray-300 italic mb-6 leading-relaxed flex-grow">
                "I named a star for my parents' 50th anniversary. The certificate was absolutely breathtaking when printed and framed. They were moved to tears."
              </p>
              <div className="flex items-center gap-3 mt-auto">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold shrink-0">
                  S
                </div>
                <div>
                  <p className="text-white text-sm font-bold">Sarah Jenkins</p>
                  <p className="text-gray-500 text-xs">Gifted to: Arthur & Martha</p>
                </div>
              </div>
            </BorderGlow>

            {/* Review 2 */}
            <BorderGlow borderRadius={16} glowColor="201 168 76" glowIntensity={0.7} className="glass-panel p-8 text-left h-full flex flex-col">
              <div className="flex text-gold-400 mb-4">
                {[1,2,3,4,5].map(i => <Sparkles key={i} className="w-4 h-4 fill-current mr-1" />)}
              </div>
              <p className="text-gray-300 italic mb-6 leading-relaxed flex-grow">
                "The 3D interactive galaxy is mind-blowing. Being able to scan the QR code on the certificate and instantly fly to 'our' star on my phone is pure magic."
              </p>
              <div className="flex items-center gap-3 mt-auto">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gold-500 to-orange-500 flex items-center justify-center text-white font-bold shrink-0">
                  D
                </div>
                <div>
                  <p className="text-white text-sm font-bold">David Chen</p>
                  <p className="text-gray-500 text-xs">Gifted to: Emily</p>
                </div>
              </div>
            </BorderGlow>

            {/* Review 3 */}
            <BorderGlow borderRadius={16} glowColor="40 120 180" glowIntensity={0.5} className="glass-panel p-8 text-left h-full flex flex-col">
              <div className="flex text-gold-400 mb-4">
                {[1,2,3,4,5].map(i => <Sparkles key={i} className="w-4 h-4 fill-current mr-1" />)}
              </div>
              <p className="text-gray-300 italic mb-6 leading-relaxed flex-grow">
                "A truly meaningful memorial gift. The process was smooth, and the astronomical accuracy of the Hipparcos catalog makes it feel incredibly authentic."
              </p>
              <div className="flex items-center gap-3 mt-auto">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-bold shrink-0">
                  E
                </div>
                <div>
                  <p className="text-white text-sm font-bold">Elena Rodriguez</p>
                  <p className="text-gray-500 text-xs">Gifted to: In Memory of Leo</p>
                </div>
              </div>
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

      {/* Global AI Concierge Button on landing page */}
      <AIFloatingButton />
    </div>
  );
}
