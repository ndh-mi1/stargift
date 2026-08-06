"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import AIGiftConciergeModal from "./AIGiftConciergeModal";
import { useRouter } from "next/navigation";

interface AIFloatingButtonProps {
  onApply?: (constellation: string) => void;
}

export default function AIFloatingButton({ onApply }: AIFloatingButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  const handleApply = (suggestedConstellation: string) => {
    if (onApply) {
      onApply(suggestedConstellation);
    } else {
      router.push(`/explore?constellation=${encodeURIComponent(suggestedConstellation)}`);
    }
    setIsOpen(false);
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-24 z-40 bg-space-950/80 backdrop-blur-md border-2 border-gold-400 text-gold-300 px-5 py-3 rounded-full font-bold shadow-[0_0_25px_rgba(212,175,55,0.6)] flex items-center gap-2 transition-transform hover:scale-105 hover:bg-gold-500/20 hover:shadow-[0_0_35px_rgba(212,175,55,0.8)]"
      >
        <Sparkles className="w-5 h-5 animate-pulse" />
        AI Gift Concierge
      </button>

      <AIGiftConciergeModal 
        isOpen={isOpen} 
        onClose={() => setIsOpen(false)} 
        onApply={handleApply}
      />
    </>
  );
}
