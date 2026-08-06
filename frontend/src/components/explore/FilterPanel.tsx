import { STAR_COLORS, STAR_BRIGHTNESS, OCCASION_CONFIG, CONSTELLATIONS } from "@/lib/star-utils";

interface FilterPanelProps {
  constellation: string;
  setConstellation: (val: string) => void;
  color: string;
  setColor: (val: string) => void;
  brightness: string;
  setBrightness: (val: string) => void;
  activeOccasion: string;
  handleOccasionSelect: (val: string, clearConstellation?: boolean) => void;
}

export default function FilterPanel({
  constellation, setConstellation,
  color, setColor,
  brightness, setBrightness,
  activeOccasion, handleOccasionSelect
}: FilterPanelProps) {
  return (
    <div className="p-6 space-y-8">
      {/* Occasions (UI Only - Sets Constellation) */}
      <div>
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Gift Occasion</h3>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleOccasionSelect("", true)}
            className={`px-3 py-1.5 rounded-full text-xs transition-colors ${
              activeOccasion === "" 
                ? "bg-white/20 text-white border border-white/30" 
                : "bg-white/5 text-gray-400 hover:bg-white/10 border border-transparent"
            }`}
          >
            All
          </button>
          {Object.entries(OCCASION_CONFIG).map(([key, config]) => (
            <button
              key={key}
              onClick={() => handleOccasionSelect(key, true)}
              className={`px-3 py-1.5 rounded-full text-xs flex items-center gap-1.5 transition-colors border ${
                activeOccasion === key 
                  ? "bg-white/10 text-white border-white/30 shadow-[0_0_10px_rgba(255,255,255,0.1)]" 
                  : "bg-transparent text-gray-400 border-white/5 hover:border-white/20 hover:bg-white/5"
              }`}
              style={activeOccasion === key ? { borderColor: config.highlightColor } : {}}
            >
              <span>{config.emoji}</span>
              <span>{config.label}</span>
            </button>
          ))}
        </div>
      </div>

      <hr className="border-white/10" />

      {/* Constellation */}
      <div>
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Constellation</h3>
        <div className="relative group">
          <select 
            value={constellation}
            onChange={(e) => {
              setConstellation(e.target.value);
              handleOccasionSelect("", false); // Reset occasion but do NOT clear constellation
            }}
            className="w-full bg-space-950/80 border border-white/10 rounded-lg pl-4 pr-10 py-2.5 text-sm text-gray-200 appearance-none focus:outline-none focus:border-gold-500/50 focus:ring-1 focus:ring-gold-500/50 hover:bg-space-900 hover:border-white/20 transition-all cursor-pointer"
          >
            <option value="">✨ Any Constellation</option>
            {CONSTELLATIONS.map(c => (
              <option key={c} value={c} className="bg-space-950 text-gray-200 py-2">{c}</option>
            ))}
          </select>
          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 group-hover:text-gold-400 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          </div>
        </div>
        {activeOccasion && OCCASION_CONFIG[activeOccasion] && (
          <p className="mt-2 text-xs text-gold-400/80 italic">
            Recommended for {OCCASION_CONFIG[activeOccasion].label}
          </p>
        )}
      </div>

      {/* Star Color */}
      <div>
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Star Type</h3>
        <div className="space-y-2">
          <label className="flex items-center gap-3 cursor-pointer group">
            <input 
              type="radio" name="color" value="" 
              checked={color === ""} onChange={() => setColor("")}
              className="accent-gold-500 w-4 h-4"
            />
            <span className="text-sm text-gray-300 group-hover:text-white transition-colors">Any Type</span>
          </label>
          {Object.entries(STAR_COLORS).map(([key, config]) => (
            <label key={key} className="flex items-center gap-3 cursor-pointer group">
              <input 
                type="radio" name="color" value={key} 
                checked={color === key} onChange={() => setColor(key)}
                className="accent-gold-500 w-4 h-4"
              />
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full shadow-[0_0_5px_currentColor]" style={{ color: config.hex, backgroundColor: config.hex }}></span>
                <span className="text-sm text-gray-300 group-hover:text-white transition-colors">{config.label}</span>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Brightness */}
      <div>
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Brightness</h3>
        <div className="space-y-2">
          <label className="flex items-center gap-3 cursor-pointer group">
            <input 
              type="radio" name="brightness" value="" 
              checked={brightness === ""} onChange={() => setBrightness("")}
              className="accent-gold-500 w-4 h-4"
            />
            <span className="text-sm text-gray-300 group-hover:text-white transition-colors">Any Brightness</span>
          </label>
          {Object.entries(STAR_BRIGHTNESS).map(([key, config]) => (
            <label key={key} className="flex items-center gap-3 cursor-pointer group">
              <input 
                type="radio" name="brightness" value={key} 
                checked={brightness === key} onChange={() => setBrightness(key)}
                className="accent-gold-500 w-4 h-4"
              />
              <span className="text-sm text-gray-300 group-hover:text-white transition-colors">{config.label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
