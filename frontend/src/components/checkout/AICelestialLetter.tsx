import { useState } from "react";
import { Loader2, Sparkles, Wand2 } from "lucide-react";
import { api } from "@/lib/api";

interface AICelestialLetterProps {
  sender: string;
  recipient: string;
  messageDraft: string;
  onApplyMessage: (message: string) => void;
  onContextChange: (context: { occasion: string, tone: string, version: number }) => void;
}

export function AICelestialLetter({ sender, recipient, messageDraft, onApplyMessage, onContextChange }: AICelestialLetterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [occasion, setOccasion] = useState("");
  const [tone, setTone] = useState("Romantic");
  const [isLoading, setIsLoading] = useState(false);
  const [versions, setVersions] = useState<string[]>([]);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    if (!occasion) {
      setError("Please specify the occasion.");
      return;
    }
    setError("");
    setIsLoading(true);
    setVersions([]);
    try {
      const res = await api.ai.writeMessage({
        occasion,
        sender: sender || "Someone",
        recipient: recipient || "Someone special",
        tone,
        user_draft: messageDraft
      });
      setVersions(res.versions);
    } catch (err: any) {
      setError(err.message || "Failed to generate suggestions.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelect = (idx: number, text: string) => {
    onApplyMessage(text);
    onContextChange({ occasion, tone, version: idx + 1 });
    setIsOpen(false);
  };

  return (
    <div className="mt-4">
      {!isOpen ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 text-sm text-gold-400 hover:text-gold-300 transition-colors bg-gold-500/10 px-3 py-1.5 rounded-full border border-gold-500/20"
        >
          <Sparkles className="w-4 h-4" />
          <span>Need inspiration? AI Gift Concierge</span>
        </button>
      ) : (
        <div className="p-4 bg-space-900 border border-gold-500/30 rounded-xl space-y-4 animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-center justify-between mb-2">
            <h4 className="flex items-center gap-2 font-heading text-gold-400">
              <Wand2 className="w-4 h-4" /> AI Message Generator
            </h4>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-white text-sm"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">Occasion</label>
              <input
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                placeholder="e.g. 5th Anniversary, Birthday"
                className="w-full bg-space-950 border border-white/10 rounded-md px-3 py-2 text-sm text-white focus:border-gold-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">Tone</label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full bg-space-950 border border-white/10 rounded-md px-3 py-2 text-sm text-white focus:border-gold-500 outline-none appearance-none"
              >
                <option value="Romantic">Romantic</option>
                <option value="Memorial">Memorial / Remembrance</option>
                <option value="Inspirational">Inspirational</option>
                <option value="Humorous">Humorous</option>
                <option value="Poetic">Poetic</option>
              </select>
            </div>
          </div>

          {error && <p className="text-red-400 text-xs">{error}</p>}

          <button
            type="button"
            onClick={handleGenerate}
            disabled={isLoading || !occasion}
            className="w-full py-2 bg-white/5 hover:bg-white/10 border border-gold-500/50 text-gold-400 text-sm font-medium rounded-lg flex justify-center items-center gap-2 transition-all disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {isLoading ? "Consulting the stars..." : "Generate Variants"}
          </button>

          {versions.length > 0 && (
            <div className="space-y-3 pt-3 border-t border-white/10">
              <p className="text-xs text-gray-400">Select a suggestion to apply:</p>
              <div className="grid gap-2">
                {versions.map((v, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleSelect(i, v)}
                    className="text-left p-3 rounded-lg bg-space-950 border border-white/10 hover:border-gold-500/50 hover:bg-gold-500/5 transition-all text-sm text-gray-200"
                  >
                    "{v}"
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
