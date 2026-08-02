"use client";

import { useState, useEffect, useRef } from "react";
import { Volume2, VolumeX } from "lucide-react";

export default function AmbientAudio() {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Initialize the audio element
    audioRef.current = new Audio("/audio/ambient.mp3");
    audioRef.current.loop = true;
    audioRef.current.volume = 0.4; // Soft background volume

    // Cleanup on unmount
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const toggleAudio = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch((err) => {
        console.error("Audio playback failed (probably due to browser autoplay policy):", err);
      });
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100]">
      <button
        onClick={toggleAudio}
        className={`w-12 h-12 flex items-center justify-center rounded-full glass-panel border transition-all duration-500 group backdrop-blur-md ${
          isPlaying 
            ? "border-gold-500/50 shadow-[0_0_20px_rgba(201,168,76,0.3)] bg-space-950/80" 
            : "border-white/10 hover:border-gold-500/30 bg-black/40"
        }`}
        title={isPlaying ? "Mute Background Music" : "Play Background Music"}
      >
        {isPlaying ? (
          <div className="relative flex items-center justify-center w-full h-full">
            <Volume2 className="w-5 h-5 text-gold-400 group-hover:text-gold-300 transition-colors z-10" />
            {/* Pulsing ring effect when playing */}
            <div className="absolute inset-0 bg-gold-500/20 rounded-full animate-ping opacity-50" style={{ animationDuration: '3s' }}></div>
          </div>
        ) : (
          <VolumeX className="w-5 h-5 text-gray-500 group-hover:text-gray-300 transition-colors" />
        )}
      </button>
    </div>
  );
}
