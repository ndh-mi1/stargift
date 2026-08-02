import Link from "next/link";
import { Star } from "lucide-react";
import Logo from "@/components/Logo";

export default function Footer() {
  return (
    <footer className="bg-space-950 border-t border-space-800 py-12 text-center text-sm text-gray-500">
      <div className="max-w-7xl mx-auto px-4 flex flex-col items-center">
        <Link href="/" className="flex items-center gap-2 mb-6 opacity-70 hover:opacity-100 transition-opacity">
          <Logo className="w-6 h-6 text-gold-500" />
          <span className="font-heading tracking-widest text-gold-300 uppercase mt-0.5">
            StarGift
          </span>
        </Link>
        <p className="mb-4 max-w-lg mx-auto leading-relaxed">
          STARGIFT is a symbolic and emotional keepsake service. Star naming on STARGIFT 
          is not officially recognized by the International Astronomical Union (IAU) or any scientific organization.
        </p>
        <p className="mb-1">
          © {new Date().getFullYear()} STARGIFT. All rights reserved.
        </p>
        <p className="text-gray-400 font-medium">
          Developed by Nguyễn Đình Huy MI1
        </p>
      </div>
    </footer>
  );
}
