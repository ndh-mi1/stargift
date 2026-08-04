import Link from "next/link";
import { Twitter, Instagram, Facebook, Sparkles } from "lucide-react";
import Logo from "../Logo";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full bg-space-950 border-t border-white/5 pt-16 pb-8 relative z-10 overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[1px] bg-gradient-to-r from-transparent via-gold-500/30 to-transparent"></div>
      
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Brand Col */}
          <div className="col-span-1 md:col-span-1 space-y-4">
            <Link href="/" className="inline-block">
              <Logo className="w-32" />
            </Link>
            <p className="text-gray-400 text-xs leading-relaxed max-w-xs">
              Give the ultimate gift of the cosmos. Dedicate a star and secure your legacy in the night sky.
            </p>
            <div className="flex items-center gap-4 pt-2">
              <a href="#" className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-gold-400 hover:border-gold-500/30 transition-all group">
                <Twitter className="w-4 h-4 group-hover:scale-110 transition-transform" />
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-gold-400 hover:border-gold-500/30 transition-all group">
                <Instagram className="w-4 h-4 group-hover:scale-110 transition-transform" />
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-gold-400 hover:border-gold-500/30 transition-all group">
                <Facebook className="w-4 h-4 group-hover:scale-110 transition-transform" />
              </a>
            </div>
          </div>

          {/* Links Col 1 */}
          <div>
            <h4 className="text-white font-bold uppercase tracking-widest text-xs mb-6">Explore</h4>
            <ul className="space-y-3">
              <li><Link href="/explore" className="text-gray-400 hover:text-gold-400 text-sm transition-colors">Star Registry</Link></li>
              <li><Link href="/search" className="text-gray-400 hover:text-gold-400 text-sm transition-colors">Find My Star</Link></li>
              <li><Link href="/about" className="text-gray-400 hover:text-gold-400 text-sm transition-colors">Our Story</Link></li>
              <li><Link href="/contact" className="text-gray-400 hover:text-gold-400 text-sm transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          {/* Links Col 2 */}
          <div>
            <h4 className="text-white font-bold uppercase tracking-widest text-xs mb-6">Legal</h4>
            <ul className="space-y-3">
              <li><Link href="/terms" className="text-gray-400 hover:text-gold-400 text-sm transition-colors">Terms of Service</Link></li>
              <li><Link href="/privacy" className="text-gray-400 hover:text-gold-400 text-sm transition-colors">Privacy Policy</Link></li>
              <li><Link href="/refund" className="text-gray-400 hover:text-gold-400 text-sm transition-colors">Refund Policy</Link></li>
              <li><Link href="/cookie" className="text-gray-400 hover:text-gold-400 text-sm transition-colors">Cookie Policy</Link></li>
            </ul>
          </div>

          {/* Badge Col */}
          <div>
            <h4 className="text-white font-bold uppercase tracking-widest text-xs mb-6">Our Promise</h4>
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-gold-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <Sparkles className="w-6 h-6 text-gold-400 mb-3" />
              <p className="text-xs text-gray-300 leading-relaxed relative z-10">
                Independent astronomical naming service. Perfect for gifts and dedications. We process transactions securely via Stripe.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-col items-center md:items-start gap-1">
            <p className="text-gray-500 text-xs">
              © {currentYear} Stargift Registry. All rights reserved.
            </p>
            <p className="text-gray-500 text-[10px]">
              Created by Nguyễn Đình Huy MI1 Hust
            </p>
          </div>
          <p className="text-gray-500 text-[10px] text-center md:text-right max-w-lg">
            DISCLAIMER: Stargift provides a novelty gift service. Star names assigned through our registry are recorded in our independent private database. They are not recognized by the International Astronomical Union (IAU) or used by professional astronomers.
          </p>
        </div>
      </div>
    </footer>
  );
}
