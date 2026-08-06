"use client";

import { useState } from "react";
import { Sparkles, X, Star, Palette, BookOpen, Loader2 } from "lucide-react";
import { api } from "@/lib/api";

type Step = "input" | "loading" | "result";

interface AIGiftConciergeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (constellation: string) => void;
}

export default function AIGiftConciergeModal({ isOpen, onClose, onApply }: AIGiftConciergeModalProps) {
  const [step, setStep] = useState<Step>("input");
  
  const [occasion, setOccasion] = useState("");
  const [recipient, setRecipient] = useState("");
  const [budget, setBudget] = useState("");
  const [vibe, setVibe] = useState("");
  
  const [result, setResult] = useState<{ constellation: string; theme_color: string; concept: string; explanation: string } | null>(null);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    if (!occasion || !recipient || !budget || !vibe) {
      setError("Please select all options to get the best suggestion.");
      return;
    }
    
    setError("");
    setStep("loading");
    
    try {
      const data = await api.ai.giftConcierge({ occasion, recipient, budget, vibe });
      setResult(data);
      setStep("result");
    } catch (err: any) {
      console.error(err);
      setError("Failed to generate suggestion. Please try again.");
      setStep("input");
    }
  };

  const handleApply = () => {
    if (result) {
      onApply(result.constellation);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-lg bg-space-900 border border-gold-500/30 rounded-2xl shadow-2xl shadow-gold-900/20 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-4 border-b border-white/10 flex justify-between items-center bg-gradient-to-r from-space-900 to-space-800">
          <div className="flex items-center gap-2 text-gold-400">
            <Sparkles className="w-5 h-5" />
            <h3 className="font-heading text-lg font-medium">AI Gift Concierge</h3>
          </div>
          <button 
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-white rounded-full hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
          {step === "input" && (
            <div className="space-y-6">
              <p className="text-gray-300 text-sm">
                Not sure which star to pick? Tell our AI a bit about your gift, and we'll suggest the perfect constellation and theme.
              </p>
              
              {/* Occasion */}
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                  What is the occasion?
                </label>
                <div className="flex flex-wrap gap-2">
                  {["Birthday", "Anniversary", "Memorial", "Graduation", "Valentine", "Just Because"].map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setOccasion(opt)}
                      className={`px-3 py-1.5 rounded-full text-sm transition-colors border ${
                        occasion === opt 
                          ? "bg-gold-500/20 border-gold-500 text-gold-300" 
                          : "border-white/10 text-gray-300 hover:border-white/30"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Recipient */}
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                  Who is this for?
                </label>
                <div className="flex flex-wrap gap-2">
                  {["Partner", "Parent", "Child", "Friend", "Colleague", "Myself"].map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setRecipient(opt)}
                      className={`px-3 py-1.5 rounded-full text-sm transition-colors border ${
                        recipient === opt 
                          ? "bg-gold-500/20 border-gold-500 text-gold-300" 
                          : "border-white/10 text-gray-300 hover:border-white/30"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Budget */}
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                  Budget Level
                </label>
                <div className="flex flex-wrap gap-2">
                  {["Standard (Visible Stars)", "Premium (Bright Stars)", "Luxury (Constellation Stars)"].map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setBudget(opt)}
                      className={`px-3 py-1.5 rounded-full text-sm transition-colors border ${
                        budget === opt 
                          ? "bg-gold-500/20 border-gold-500 text-gold-300" 
                          : "border-white/10 text-gray-300 hover:border-white/30"
                      }`}
                    >
                      {opt.split(" ")[0]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Vibe */}
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                  Vibe / Style
                </label>
                <div className="flex flex-wrap gap-2">
                  {["Romantic", "Inspirational", "Nostalgic", "Epic", "Peaceful", "Joyful"].map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setVibe(opt)}
                      className={`px-3 py-1.5 rounded-full text-sm transition-colors border ${
                        vibe === opt 
                          ? "bg-gold-500/20 border-gold-500 text-gold-300" 
                          : "border-white/10 text-gray-300 hover:border-white/30"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <p className="text-red-400 text-sm mt-2">{error}</p>
              )}

              <button
                onClick={handleGenerate}
                className="w-full mt-4 bg-gradient-to-r from-gold-600 to-gold-500 hover:from-gold-500 hover:to-gold-400 text-space-950 font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(212,175,55,0.3)] hover:shadow-[0_0_25px_rgba(212,175,55,0.5)]"
              >
                <Sparkles className="w-5 h-5" />
                Find My Perfect Star
              </button>
            </div>
          )}

          {step === "loading" && (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <div className="relative">
                <div className="absolute inset-0 rounded-full blur-xl bg-gold-500/20 animate-pulse"></div>
                <Loader2 className="w-12 h-12 text-gold-400 animate-spin relative z-10" />
              </div>
              <p className="text-gold-200 animate-pulse">Consulting the cosmos...</p>
            </div>
          )}

          {step === "result" && result && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="text-center space-y-2">
                <h4 className="text-2xl font-heading text-white">{result.concept}</h4>
                <p className="text-gold-300 font-medium">{result.constellation}</p>
              </div>

              <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-4">
                <p className="text-gray-200 text-sm leading-relaxed italic">
                  "{result.explanation}"
                </p>
                <div className="flex items-center gap-2 text-xs text-gray-400 pt-2 border-t border-white/10">
                  <Palette className="w-4 h-4" /> Theme Color: {result.theme_color}
                </div>
              </div>

              <div className="bg-blue-900/20 border border-blue-500/30 p-3 rounded-lg flex gap-3 text-xs text-blue-200">
                <BookOpen className="w-4 h-4 shrink-0 mt-0.5" />
                <p>
                  <strong>Disclaimer:</strong> This is a symbolic and poetic suggestion generated by AI for gift inspiration. It does not represent official astronomical facts.
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setStep("input")}
                  className="flex-1 py-2.5 rounded-lg border border-white/20 text-gray-300 hover:bg-white/5 transition-colors font-medium text-sm"
                >
                  Try Again
                </button>
                <button
                  onClick={handleApply}
                  className="flex-[2] py-2.5 rounded-lg bg-gold-500 hover:bg-gold-400 text-space-950 font-bold transition-colors shadow-[0_0_15px_rgba(212,175,55,0.2)] text-sm"
                >
                  Explore {result.constellation}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
